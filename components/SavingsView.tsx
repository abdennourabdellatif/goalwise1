
import React, { useState, useEffect } from 'react';
import { Coins, TrendingUp, ShieldCheck, Landmark, X, Target, Info } from 'lucide-react';
import { Goal, Language, SavingTransaction } from '../types';
import { translations } from '../translations';

// Added currency to SavingsViewProps interface
interface SavingsViewProps {
  stats: {
    totalIncome: number;
    totalExpenses: number;
    totalSavings: number;
    emergencyFund: number;
    totalSavedEver: number;
  };
  goals: Goal[];
  onAddSaving: (transaction: SavingTransaction) => void;
  language: Language;
  autoOpen?: boolean;
  onFormClose?: () => void;
  currency: string;
}

const SavingsView: React.FC<SavingsViewProps> = ({ stats, goals, onAddSaving, language, autoOpen, onFormClose, currency }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  
  const [isAdding, setIsAdding] = useState(false);
  const [savingType, setSavingType] = useState<'emergency' | 'goal' | 'general' | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    goalId: 'AUTO', // Default to auto order
    shouldDeduct: true
  });

  useEffect(() => {
    if (autoOpen) {
      setIsAdding(true);
      setSavingType(null);
    }
  }, [autoOpen]);

  const handleClose = () => {
    setIsAdding(false);
    setSavingType(null);
    if (onFormClose) onFormClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(formData.amount);
    if (!amt || amt <= 0) return;
    
    if (formData.shouldDeduct && amt > stats.totalSavings) {
      alert(isRtl ? 'الرصيد المتاح غير كافٍ للخصم!' : 'Insufficient available balance for deduction!');
      return;
    }

    let targetGoalId = formData.goalId;
    if (savingType === 'goal' && formData.goalId === 'AUTO') {
      const firstIncompleteGoal = goals.find(g => g.savedAmount < g.targetAmount) || goals[0];
      if (firstIncompleteGoal) {
        targetGoalId = firstIncompleteGoal.id;
      } else {
        // If no goals, fall back to general saving or alert
        // The user wants freedom, so let's just make it general if no goal
        onAddSaving({
          id: Math.random().toString(36).substr(2, 9),
          amount: amt,
          type: 'general',
          date: new Date().toISOString().split('T')[0],
          shouldDeduct: formData.shouldDeduct
        });
        handleClose();
        return;
      }
    }

    onAddSaving({
      id: Math.random().toString(36).substr(2, 9),
      amount: amt,
      type: savingType!,
      goalId: savingType === 'goal' ? targetGoalId : undefined,
      date: new Date().toISOString().split('T')[0],
      shouldDeduct: formData.shouldDeduct
    });
    
    handleClose();
    setFormData({ amount: '', goalId: 'AUTO', shouldDeduct: true });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.savings}</h1>

      {isAdding && !savingType ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 flex flex-col items-center justify-center">
          <button onClick={handleClose} className="absolute top-6 right-6 p-3 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-200"><X size={24}/></button>
          <h2 className="text-2xl font-black mb-10 text-center">{isRtl ? 'ماذا تود أن تدخر؟' : 'What do you want to save?'}</h2>
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
            <button 
              onClick={() => setSavingType('general')}
              className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 active:scale-95 transition-all group"
            >
              <div className="w-12 h-12 bg-slate-800 text-white rounded-2xl flex items-center justify-center shadow-lg"><Coins size={24}/></div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                 <h3 className="font-black text-slate-900 dark:text-slate-100">{isRtl ? 'ادخار عام' : 'General Savings'}</h3>
                 <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'بدون هدف محدد' : 'No specific goal'}</p>
              </div>
            </button>
            <button 
              onClick={() => setSavingType('emergency')}
              className="flex items-center gap-4 bg-blue-50 dark:bg-blue-900/20 p-5 rounded-[2rem] border border-blue-100 dark:border-blue-800 active:scale-95 transition-all group"
            >
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-none"><ShieldCheck size={24}/></div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                 <h3 className="font-black text-blue-900 dark:text-blue-100">{t.emergency_fund}</h3>
                 <p className="text-[10px] text-blue-400 font-bold uppercase">{isRtl ? 'تأمين للمستقبل' : 'Future Security'}</p>
              </div>
            </button>
            <button 
              onClick={() => setSavingType('goal')}
              className="flex items-center gap-4 bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-[2rem] border border-emerald-100 dark:border-emerald-800 active:scale-95 transition-all group"
            >
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-none"><Target size={24}/></div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                 <h3 className="font-black text-emerald-900 dark:text-emerald-100">{isRtl ? 'الادخار للأهداف' : 'Goal Savings'}</h3>
                 <p className="text-[10px] text-emerald-400 font-bold uppercase">{isRtl ? 'تحقيق أحلامك' : 'Achieve Dreams'}</p>
              </div>
            </button>
          </div>
        </div>
      ) : isAdding && savingType ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 overflow-y-auto">
           <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
              {savingType === 'emergency' ? t.emergency_fund : savingType === 'goal' ? t.goal_savings : (isRtl ? 'ادخار عام' : 'General Savings')}
            </h2>
            <button onClick={() => setSavingType(null)} className="p-3 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-200 text-white"><X size={24}/></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto pb-20">
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl mb-4 border border-slate-100 dark:border-slate-800">
               <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{isRtl ? 'الرصيد المتاح للخصم' : 'Available for deduction'}</p>
               <p className="text-xl font-black text-emerald-600">{stats.totalSavings.toLocaleString()} {currency}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? `المبلغ المراد ادخاره (${currency})` : `Amount to Save (${currency})`}</label>
              <input 
                autoFocus
                required
                type="number" 
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
                className="w-full text-5xl font-black bg-transparent text-slate-900 dark:text-white outline-none border-b-2 border-slate-100 dark:border-slate-800 focus:border-emerald-500 pb-2 transition-colors placeholder:text-slate-200"
                placeholder="0.00"
              />
            </div>

            {savingType === 'goal' && (
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'اختر الهدف' : 'Select Goal'}</label>
                <select 
                  required
                  value={formData.goalId}
                  onChange={e => setFormData({...formData, goalId: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none appearance-none"
                >
                  <option value="AUTO" className="text-emerald-600 font-bold">{t.by_priority}</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id} className="text-slate-900 dark:text-white">{g.title} ({(g.targetAmount - g.savedAmount).toLocaleString()} {currency} {isRtl ? 'متبقي' : 'left'})</option>
                  ))}
                </select>
              </div>
            )}

            <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${formData.shouldDeduct ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                    <Coins size={20} />
                  </div>
                  <div>
                    <label htmlFor="deduct-toggle" className="text-sm font-bold text-slate-700 dark:text-slate-200 block">{t.deduct_from_balance}</label>
                    <p className="text-[10px] text-slate-400 font-bold">{isRtl ? 'سيقل رصيدك المتاح بهذا المبلغ' : 'This will lower your liquid balance'}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    id="deduct-toggle"
                    type="checkbox" 
                    checked={formData.shouldDeduct}
                    onChange={e => setFormData({...formData, shouldDeduct: e.target.checked})}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-600"></div>
                </label>
              </div>
              
              {!formData.shouldDeduct && (
                <div className="flex items-start gap-2 text-[10px] text-amber-600 dark:text-amber-400 font-bold p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl">
                  <Info size={14} className="shrink-0 mt-0.5" />
                  <p>{isRtl ? 'عند عدم التفعيل، سيتم تحديث التقدم في الهدف أو صندوق الطوارئ دون تغيير رصيدك المتاح.' : 'When disabled, goal or emergency progress updates but your liquid balance stays same.'}</p>
                </div>
              )}
            </div>

            <button type="submit" className="w-full bg-slate-900 dark:bg-emerald-600 text-white py-5 rounded-[2rem] font-black shadow-xl active:scale-95 transition-transform">
              {isRtl ? 'تأكيد عملية الادخار' : 'Confirm Saving'}
            </button>
          </form>
        </div>
      ) : null}

      <div className="bg-slate-900 dark:bg-slate-900 p-6 rounded-[2.5rem] text-white shadow-xl shadow-slate-200 dark:shadow-none border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-5">
           <Landmark size={120} />
        </div>
        <div className="relative z-10">
          <p className="text-slate-400 text-xs font-bold mb-1">{isRtl ? 'الرصيد المتاح حالياً' : 'Current Liquid Balance'}</p>
          <h2 className="text-4xl font-black mb-4">{stats.totalSavings.toLocaleString()} {currency}</h2>
          <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-bold">
            <TrendingUp size={14} />
            <span>{isRtl ? 'الرصيد الجاهز للاستخدام أو الادخار' : 'Liquid balance ready for use or saving'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-3">
            <ShieldCheck size={20} />
          </div>
          <p className="text-slate-400 text-[10px] font-bold uppercase">{t.emergency_fund}</p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-100">{stats.emergencyFund.toLocaleString()} {currency}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-3">
            <Landmark size={20} />
          </div>
          <p className="text-slate-400 text-[10px] font-bold uppercase">{isRtl ? 'إجمالي المدخرات' : 'Total Allocated'}</p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-100">{stats.totalSavedEver.toLocaleString()} {currency}</p>
        </div>
      </div>

      <section>
        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-4 px-1">{isRtl ? 'تقدم الأهداف (حسب الأولوية)' : 'Goal Progress (by Priority)'}</h3>
        <div className="space-y-3">
          {goals.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl text-center border border-slate-100 dark:border-slate-800 border-dashed">
              <p className="text-xs text-slate-400 font-bold">{isRtl ? 'لا توجد أهداف نشطة' : 'No active goals'}</p>
            </div>
          ) : (
            goals.map(goal => (
              <div key={goal.id} className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-50 dark:border-slate-800 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xl">
                    {goal.priority === 0 ? '🔥' : goal.priority === 1 ? '🎯' : '🌱'}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{goal.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold">{goal.savedAmount.toLocaleString()} / {goal.targetAmount.toLocaleString()} {currency}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 mb-1">{Math.min(((goal.savedAmount / goal.targetAmount) * 100), 100).toFixed(0)}%</p>
                  <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-1000" style={{width: `${Math.min((goal.savedAmount / goal.targetAmount) * 100, 100)}%`}}></div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default SavingsView;
