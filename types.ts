export enum IncomeType {
  FIXED = 'Fixed',
  VARIABLE = 'Variable',
  BONUS = 'Bonus',
  SEASONAL = 'Seasonal'
}

export enum ExpenseCategory {
  FOOD = 'Food',
  TRANSPORT = 'Transport',
  HOUSING = 'Housing',
  BILLS = 'Bills',
  EDUCATION = 'Education',
  ENTERTAINMENT = 'Entertainment',
  HEALTH = 'Health',
  ADD = 'ADD_NEW'
}

export enum NecessityLevel {
  MANDATORY = 'Mandatory',
  SECONDARY = 'Secondary',
  LUXURY = 'Luxury'
}

export interface Income {
  id: string;
  amount: number;
  type: IncomeType;
  date: string;
  payoutDay: string;
  isRecurring: boolean;
  description: string;
  lastAppliedMonthYear?: string; // New: To track auto-processing (e.g., "2023-10")
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  necessity: NecessityLevel;
  date: string;
  description: string;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
  category: string;
  priority: number;
  type?: 'goal' | 'debt';
}

export interface SavingTransaction {
  id: string;
  amount: number;
  type: 'emergency' | 'goal' | 'general';
  goalId?: string;
  date: string;
  shouldDeduct: boolean;
}

export interface FinancialHistoryRecord {
  id: string;
  date: string;
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  goalsCount: number;
  details: {
    incomes: Income[];
    expenses: Expense[];
    savings: SavingTransaction[];
    goals: Goal[];
  };
}

export interface AppSettings {
  currency: string;
  savings: {
    defaultRate: number;
    autoSave: boolean;
    priority: 'before' | 'after';
    emergencyFundEnabled: boolean;
    emergencyFundRate: number;
  };
  notifications: {
    expenseReminder: boolean;
    reminderTime: string; // New: HH:mm format
    budgetAlert: boolean;
    savingsReminder: boolean;
    goalProgress: boolean;
    eomAlert: boolean;
    incomeReceived: boolean;
  };
  security: {
    lockType: 'pin' | 'fingerprint' | 'none';
    backupEnabled: boolean;
  };
}

export type AppView = 'dashboard' | 'income' | 'expenses' | 'goals' | 'settings' | 'savings' | 'history' | 'subscription' | 'settings_savings' | 'settings_notifications' | 'settings_security';
export type Language = 'ar' | 'en' | 'fr' | 'es' | 'de' | 'it' | 'pt' | 'tr' | 'zh' | 'hi' | 'ru' | 'bn' | 'ur' | 'id' | 'ja' | 'sw' | 'uk' | 'fa';
export type Theme = 'light' | 'dark';