
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Bot, RefreshCw, Zap } from 'lucide-react';
import { Income, Expense, Goal } from '../types';
import { getFinancialAdvice } from '../services/geminiService';

interface AssistantViewProps {
  incomes: Income[];
  expenses: Expense[];
  goals: Goal[];
}

const AssistantView: React.FC<AssistantViewProps> = ({ incomes, expenses, goals }) => {
  const [messages, setMessages] = useState<{role: 'ai' | 'user', text: string}[]>([
    { role: 'ai', text: 'مرحباً أحمد! أنا مساعدك المالي الذكي. قمت بتحليل ميزانيتك لهذا الشهر، هل تود الحصول على بعض النصائح لتحقيق أهدافك بشكل أسرع؟' }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchAdvice = async () => {
    setLoading(true);
    const result = await getFinancialAdvice(incomes, expenses, goals);
    if (result) {
      setMessages(prev => [...prev, { role: 'ai', text: result }]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
             <Zap size={16} />
           </div>
           <h1 className="text-xl font-black text-slate-900">المساعد المالي</h1>
        </div>
        <button 
          onClick={fetchAdvice}
          className="p-2 text-emerald-600 bg-emerald-50 rounded-xl"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-bl-none' 
                : 'bg-white border border-slate-100 text-slate-800 shadow-sm rounded-br-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 p-4 rounded-3xl rounded-br-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="mt-auto pt-4 border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          placeholder="اسألني أي شيء عن ميزانيتك..."
          className="flex-1 bg-white border border-slate-100 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button className="bg-slate-900 text-white p-3 rounded-2xl shadow-lg active:scale-95 transition-transform">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default AssistantView;
