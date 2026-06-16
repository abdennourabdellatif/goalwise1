
import { GoogleGenAI, Type } from "@google/genai";
import { Income, Expense, Goal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getFinancialAdvice(incomes: Income[], expenses: Expense[], goals: Goal[]) {
  const model = 'gemini-3-flash-preview';
  
  const summary = {
    totalIncome: incomes.reduce((sum, i) => sum + i.amount, 0),
    totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
    goals: goals.map(g => ({ title: g.title, type: g.type || 'goal', progress: (g.savedAmount / g.targetAmount) * 100 })),
    topExpenses: expenses.slice(0, 5).map(e => ({ cat: e.category, amt: e.amount }))
  };

  const prompt = `
    As a personal finance expert, analyze the following financial data:
    Summary: ${JSON.stringify(summary)}
    Recent Expenses: ${JSON.stringify(expenses.slice(-10))}
    
    Provide a list of 3-5 concise, actionable financial tips. 
    Focus on:
    1. Reducing luxury spending if high.
    2. How to reach the goals or pay off debts faster.
    3. Emergency fund status.
    4. Predicting if the user will meet their goals or clear debts based on current spending.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: "You are a friendly but professional financial advisor. Keep responses concise and use bullet points. Use Arabic or English based on the input context if possible, but default to English for clarity unless asked otherwise.",
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I couldn't analyze your data right now. Please try again later.";
  }
}

export async function predictBudgetStatus(incomes: Income[], expenses: Expense[]) {
    const incomeVal = incomes.reduce((s, i) => s + i.amount, 0);
    const expenseVal = expenses.reduce((s, e) => s + e.amount, 0);

    const prompt = `Based on a monthly income of ${incomeVal} and spending of ${expenseVal}, will I have a surplus at the end of the month? Provide a one-sentence prediction.`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt
        });
        return response.text;
    } catch {
        return "Not enough data to predict.";
    }
}

/**
 * Uses Gemini to detect the most likely currency and language for a given geolocation.
 */
export async function detectRegionInfo(lat: number, lng: number) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user is located at latitude ${lat} and longitude ${lng}. 
      Based on this location, what is the ISO 4217 currency code (e.g., DZD, USD) and the most appropriate 2-letter language code (e.g., ar, en, fr) for this region? 
      Return the result in valid JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            currency: { type: Type.STRING, description: "ISO 4217 Currency Code" },
            language: { type: Type.STRING, description: "2-letter ISO Language Code" }
          },
          required: ["currency", "language"]
        }
      }
    });
    
    const data = JSON.parse(response.text || "{}");
    return data as { currency: string, language: string };
  } catch (error) {
    console.error("Region Detection Error:", error);
    return null;
  }
}
