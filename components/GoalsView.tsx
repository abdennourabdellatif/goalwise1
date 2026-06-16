
import React, { useState, useEffect } from 'react';
import { Target, X, Calendar, Flag, Sparkles, Vault, RefreshCw, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { Goal, Income, Expense, Language } from '../types';
import { getFinancialAdvice } from '../services/geminiService';
import { translations } from '../translations';

// Added currency to GoalsViewProps interface
interface GoalsViewProps {
  goals: Goal[];
  incomes: Income[];
  expenses: Expense[];
  onAddGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateProgress: (id: string, amount: number) => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
  autoOpen?: boolean;
  onFormClose?: () => void;
  language: Language;
  currency: string;
  isPro: boolean;
  onNavigate: (view: any) => void;
}

const GoalsView: React.FC<GoalsViewProps> = ({ goals, incomes, expenses, onAddGoal, onDeleteGoal, onUpdateProgress, onReorder, autoOpen, onFormClose, language, currency, isPro, onNavigate }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  
  const [isAdding, setIsAdding] = useState(false);
  const [selectionType, setSelectionType] = useState<'goal' | 'debt' | null>(null);
  const [activeTab, setActiveTab] = useState<'goal' | 'debt'>('goal');
  const [showCompleted, setShowCompleted] = useState(false);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    category: 'General',
    type: 'goal' as 'goal' | 'debt',
    deadline: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (autoOpen) {
      setIsAdding(true);
      setSelectionType(null);
    }
  }, [autoOpen]);

  const handleClose = () => {
    setIsAdding(false);
    setSelectionType(null);
    if (onFormClose) onFormClose();
  };

  const fetchAdvice = async () => {
    setLoadingAdvice(true);
    const result = await getFinancialAdvice(incomes, expenses, goals);
    setAdvice(result || (isRtl ? "لا توجد نصائح حالياً." : "No advice at the moment."));
    setLoadingAdvice(false);
  };

  const handleTypeSelection = (type: 'goal' | 'debt') => {
    if (!isPro) {
      const count = goals.filter(g => (g.type || 'goal') === type).length;
      if (count >= 3) {
        onNavigate('subscription');
        return;
      }
    }
    setSelectionType(type);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!formData.title || !formData.targetAmount) return;
    onAddGoal({
      id: Math.random().toString(36).substr(2, 9),
      title: formData.title,
      targetAmount: parseFloat(formData.targetAmount),
      savedAmount: 0,
      category: formData.category,
      deadline: formData.deadline,
      priority: goals.length,
      type: selectionType || formData.type
    });
    handleClose();
    setFormData({ title: '', targetAmount: '', category: 'General', type: 'goal', deadline: new Date().toISOString().split('T')[0] });
  };

  const filteredGoals = goals.filter(g => {
    const matchesTab = (g.type || 'goal') === activeTab;
    const isCompleted = g.savedAmount >= g.targetAmount;
    return matchesTab && (showCompleted ? true : !isCompleted);
  });

  const completedCount = goals.filter(g => (g.type || 'goal') === activeTab && g.savedAmount >= g.targetAmount).length;

  return (
    <div className="space-y-6 animate-in slide-in-from-left-4 duration-500 pb-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{isRtl ? 'الأهداف والديون' : 'Goals & Debts'}</h1>
        <button 
          onClick={fetchAdvice}
          disabled={loadingAdvice}
          className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-2 text-xs font-bold active:scale-95 transition-all disabled:opacity-50"
        >
          {loadingAdvice ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {isRtl ? 'حلل أهدافي' : 'Analyze Goals'}
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="space-y-4">
        <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
          <button 
            onClick={() => setActiveTab('goal')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'goal' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-sm' : 'text-slate-400'}`}
          >
            {t.goals}
          </button>
          <button 
            onClick={() => setActiveTab('debt')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'debt' ? 'bg-white dark:bg-slate-800 text-rose-600 shadow-sm' : 'text-slate-400'}`}
          >
            {t.debts}
          </button>
        </div>

        {completedCount > 0 && (
          <div className="flex justify-end px-2">
            <button 
              onClick={() => setShowCompleted(!showCompleted)}
              className="text-[10px] font-bold text-slate-400 hover:text-emerald-500 transition-colors flex items-center gap-1"
            >
              {showCompleted 
                ? (isRtl ? 'إخفاء المكتملة' : 'Hide Completed') 
                : (isRtl ? `عرض المكتملة (${completedCount})` : `Show Completed (${completedCount})`)}
            </button>
          </div>
        )}
      </div>

      {isAdding && !selectionType ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 flex flex-col items-center justify-center">
          <button onClick={handleClose} className="absolute top-6 right-6 p-3 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-200"><X size={24}/></button>
          <h2 className="text-2xl font-black mb-10 text-center">{isRtl ? 'ماذا تود أن تضيف؟' : 'What do you want to add?'}</h2>
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
            <button 
              onClick={() => handleTypeSelection('goal')}
              className="flex items-center gap-4 bg-blue-50 dark:bg-blue-900/20 p-5 rounded-[2rem] border border-blue-100 dark:border-blue-800 active:scale-95 transition-all group"
            >
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><Target size={24}/></div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                 <h3 className="font-black text-blue-900 dark:text-blue-100">{t.add_goal}</h3>
                 <p className="text-[10px] text-blue-400 font-bold uppercase">{isRtl ? 'تحديد هدف مالي' : 'Set a financial goal'}</p>
              </div>
            </button>
            <button 
              onClick={() => handleTypeSelection('debt')}
              className="flex items-center gap-4 bg-rose-50 dark:bg-rose-900/20 p-5 rounded-[2rem] border border-rose-100 dark:border-rose-800 active:scale-95 transition-all group"
            >
              <div className="w-12 h-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200 dark:shadow-none"><Flag size={24}/></div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                 <h3 className="font-black text-rose-900 dark:text-rose-100">{t.add_debt}</h3>
                 <p className="text-[10px] text-rose-400 font-bold uppercase">{isRtl ? 'تسجيل ديونك' : 'Record your debts'}</p>
              </div>
            </button>
          </div>
        </div>
      ) : isAdding && selectionType ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 overflow-y-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">{selectionType === 'goal' ? t.add_goal : t.add_debt}</h2>
            <button onClick={() => setSelectionType(null)} className="p-3 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-200"><X size={24}/></button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto pb-10">
            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? `المبلغ المطلوب (${currency})` : `Target Amount (${currency})`}</label>
              <input 
                autoFocus
                type="number" 
                value={formData.targetAmount}
                onChange={e => setFormData({...formData, targetAmount: e.target.value})}
                className="w-full text-5xl font-black bg-transparent text-slate-900 dark:text-white outline-none border-b-2 border-slate-100 dark:border-slate-800 focus:border-blue-500 pb-2 transition-colors placeholder:text-slate-200"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{selectionType === 'goal' ? t.goal_title : t.debt_title}</label>
              <input 
                type="text"
                placeholder={selectionType === 'goal' ? (isRtl ? 'مثلاً: شراء سيارة' : 'e.g. New Car') : (isRtl ? 'مثلاً: سداد قرض' : 'e.g. Loan Repayment')}
                className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none placeholder:text-slate-300"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className={`grid ${selectionType === 'goal' ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
               <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase text-slate-400">{isRtl ? 'الموعد النهائي' : 'Deadline'}</label>
                <input 
                  type="date"
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none"
                  value={formData.deadline}
                  onChange={e => setFormData({...formData, deadline: e.target.value})}
                />
              </div>
              {selectionType === 'goal' && (
                <div>
                  <label className="text-xs font-bold text-slate-400 mb-2 block uppercase text-slate-400">{isRtl ? 'التصنيف' : 'Category'}</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="سفر">{isRtl ? 'سفر' : 'Travel'}</option>
                    <option value="منزل">{isRtl ? 'منزل' : 'Home'}</option>
                    <option value="إلكترونيات">{isRtl ? 'إلكترونيات' : 'Electronics'}</option>
                    <option value="تعليم">{isRtl ? 'تعليم' : 'Education'}</option>
                    <option value="أخرى">{isRtl ? 'أخرى' : 'Other'}</option>
                  </select>
                </div>
              )}
            </div>

            <button type="submit" className={`w-full text-white py-5 rounded-[2rem] font-black shadow-xl active:scale-95 transition-transform ${selectionType === 'goal' ? 'bg-blue-600 shadow-blue-100' : 'bg-rose-600 shadow-rose-100'}`}>
              {t.save}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGoals.length === 0 && (
            <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto">
                <Target className="text-slate-200" size={40} />
              </div>
              <p className="text-slate-400 font-bold">{isRtl ? (activeTab === 'goal' ? 'لا توجد أهداف حالياً' : 'لا توجد ديون حالياً') : (activeTab === 'goal' ? 'No goals yet' : 'No debts yet')}</p>
            </div>
          )}
          {filteredGoals.map((goal, idx) => (
            <div key={goal.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 relative group">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <button 
                      onClick={() => onReorder(goal.id, 'up')}
                      disabled={idx === 0}
                      className="p-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:scale-110 rounded-lg disabled:opacity-20 transition-transform"
                    >
                      <ChevronUp size={20} />
                    </button>
                    <button 
                      onClick={() => onReorder(goal.id, 'down')}
                      disabled={idx === filteredGoals.length - 1}
                      className="p-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 hover:scale-110 rounded-lg disabled:opacity-20 transition-transform"
                    >
                      <ChevronDown size={20} />
                    </button>
                  </div>
                  <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-xl">
                    <Flag className={goal.type === 'debt' ? "text-rose-500" : "text-blue-500"} size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100">{goal.title}</h3>
                    <p className="text-[10px] text-slate-400 font-bold">{goal.deadline}</p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <button 
                    onClick={() => onDeleteGoal(goal.id)}
                    className="p-1 mb-1 text-slate-300 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <p className="text-sm font-black text-slate-900 dark:text-white">{goal.targetAmount.toLocaleString()} {currency}</p>
                  <p className="text-[10px] text-slate-400">{isRtl ? (goal.type === 'debt' ? 'المبلغ الإجمالي' : 'المبلغ المطلوب') : (goal.type === 'debt' ? 'Total Debt' : 'Target')}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className={goal.type === 'debt' ? "text-rose-600 dark:text-rose-400" : "text-blue-600 dark:text-blue-400"}>
                    {isRtl ? (goal.type === 'debt' ? 'تم سداد:' : 'تم توفير:') : (goal.type === 'debt' ? 'Paid:' : 'Saved:')} {goal.savedAmount.toLocaleString()} {currency}
                  </span>
                  <span className="text-slate-400">{((goal.savedAmount / goal.targetAmount) * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-50 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${goal.type === 'debt' ? 'bg-red-600' : 'bg-blue-600'}`} style={{ width: `${Math.min((goal.savedAmount / goal.targetAmount) * 100, 100)}%` }}></div>
                </div>
              </div>

              {/* Progress Update Input (Only for Debts) */}
              {goal.type === 'debt' && (
                <div className="pt-2 flex items-center gap-2">
                  <input 
                    type="number"
                    placeholder={isRtl ? 'مبلغ السداد...' : 'Payment amount...'}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-1 focus:ring-slate-200 dark:focus:ring-slate-700"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = parseFloat((e.target as HTMLInputElement).value);
                        if (val > 0) {
                          onUpdateProgress(goal.id, val);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                      const val = parseFloat(input.value);
                      if (val > 0) {
                        onUpdateProgress(goal.id, val);
                        input.value = '';
                      }
                    }}
                    className="px-4 py-2 rounded-xl text-[10px] font-black text-white transition-all active:scale-95 bg-red-600 shadow-lg shadow-red-100 dark:shadow-none"
                  >
                    {isRtl ? 'سداد' : 'Pay'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GoalsView;
