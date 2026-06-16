import React, { useState, useEffect, useMemo } from 'react';
import { Wallet, Calendar, X, Trash2, Clock, ChevronDown, ChevronRight } from 'lucide-react';
import { Income, IncomeType, Language } from '../types';
import { translations } from '../translations';

interface IncomeViewProps {
  incomes: Income[];
  onAddIncome: (income: Income) => void;
  onDeleteIncome: (id: string) => void;
  autoOpen?: boolean;
  onFormClose?: () => void;
  language: Language;
  currency: string;
}

const IncomeView: React.FC<IncomeViewProps> = ({ incomes, onAddIncome, onDeleteIncome, autoOpen, onFormClose, language, currency }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  
  const [isAdding, setIsAdding] = useState(false);
  const [showScheduled, setShowScheduled] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    type: IncomeType.FIXED,
    description: '',
    date: new Date().toISOString().split('T')[0],
    payoutDay: '1',
    isRecurring: false
  });

  useEffect(() => {
    if (autoOpen) {
      setIsAdding(true);
    }
  }, [autoOpen]);

  const handleClose = () => {
    setIsAdding(false);
    if (onFormClose) onFormClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount) return;

    onAddIncome({
      id: Math.random().toString(36).substr(2, 9),
      amount: parseFloat(formData.amount),
      type: formData.type,
      description: formData.description || (isRtl ? 'دخل جديد' : 'New Income'),
      date: formData.date,
      payoutDay: formData.payoutDay,
      isRecurring: formData.isRecurring
    });
    handleClose();
    setFormData({ amount: '', type: IncomeType.FIXED, description: '', date: new Date().toISOString().split('T')[0], payoutDay: '1', isRecurring: false });
  };

  const currentMonthYear = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}`;
  }, []);

  // Split incomes into "Active/Applied" and "Future/Scheduled"
  const { appliedIncomes, scheduledIncomes } = useMemo(() => {
    const applied: Income[] = [];
    const scheduled: Income[] = [];

    incomes.forEach(income => {
      if (!income.isRecurring) {
        applied.push(income);
      } else {
        scheduled.push(income);
      }
    });

    return { 
      appliedIncomes: applied.reverse(), 
      scheduledIncomes: scheduled 
    };
  }, [incomes, currentMonthYear]);

  const payoutDays = Array.from({ length: 28 }, (_, i) => (i + 1).toString());
  payoutDays.push('EOM');

  return (
    <div className="space-y-6 animate-in slide-in-from-left-4 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.income}</h1>
      </div>

      {isAdding ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 overflow-y-auto">
           <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">{t.add_income}</h2>
            <button onClick={handleClose} className="p-3 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-200"><X size={24}/></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto pb-10">
            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? `المبلغ (${currency})` : `Amount (${currency})`}</label>
              <input 
                autoFocus
                required
                type="number" 
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
                className="w-full text-5xl font-black bg-transparent text-slate-900 dark:text-white outline-none border-b-2 border-slate-100 dark:border-slate-800 focus:border-emerald-500 pb-2 transition-colors placeholder:text-slate-200 dark:placeholder:text-slate-700"
                placeholder="0.00"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'النوع' : 'Type'}</label>
                <div className="relative">
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as IncomeType})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none appearance-none ring-1 ring-slate-100 dark:ring-slate-800 focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {Object.values(IncomeType).map(t => <option key={t} value={t} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{t}</option>)}
                  </select>
                  <ChevronDown className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-4' : 'right-4'} text-slate-400`} size={16} />
                </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl ring-1 ring-slate-100 dark:ring-slate-800">
                <input 
                  type="checkbox" 
                  id="recurring"
                  checked={formData.isRecurring}
                  onChange={e => setFormData({...formData, isRecurring: e.target.checked})}
                  className="w-6 h-6 accent-emerald-600 rounded-lg cursor-pointer"
                />
                <label htmlFor="recurring" className="text-sm font-bold text-slate-600 dark:text-slate-400 cursor-pointer">{isRtl ? 'دخل شهري متكرر' : 'Recurring monthly'}</label>
              </div>
            </div>

            {formData.isRecurring && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2 block uppercase">{isRtl ? 'يوم الاستلام المحدد من كل شهر' : 'Scheduled Monthly Payout Day'}</label>
                <div className="relative">
                  <select 
                    value={formData.payoutDay}
                    onChange={e => setFormData({...formData, payoutDay: e.target.value})}
                    className="w-full bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800 border rounded-2xl p-4 text-sm font-black text-emerald-900 dark:text-emerald-100 outline-none appearance-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {payoutDays.map(day => (
                      <option key={day} value={day} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        {day === 'EOM' ? (isRtl ? 'نهاية الشهر' : 'End of Month') : `${isRtl ? 'يوم' : 'Day'} ${day}`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-4' : 'right-4'} text-emerald-400`} size={16} />
                </div>
                <p className="text-[10px] text-emerald-600/60 font-bold mt-2 px-1">
                  {isRtl ? 'سيظهر المبلغ في رصيدك فقط عند حلول اليوم المختار.' : 'Amount will appear in balance only when the day arrives.'}
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'الوصف' : 'Description'}</label>
              <input 
                type="text" 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none ring-1 ring-slate-100 dark:ring-slate-800 focus:ring-2 focus:ring-emerald-500/20 placeholder:text-slate-300 dark:placeholder:text-slate-700"
                placeholder={isRtl ? 'مثلاً: راتب الشركة' : 'e.g. Monthly Salary'}
              />
            </div>

            <button type="submit" className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black shadow-xl shadow-emerald-100 dark:shadow-none active:scale-95 transition-transform">
              {t.save}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section 1: Active Incomes (Current balance) */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{isRtl ? 'سجل المعاملات' : 'Transaction History'}</h3>
            {appliedIncomes.length === 0 ? (
              <div className="py-10 flex flex-col items-center text-center opacity-40 bg-white dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                <Wallet size={32} className="mb-2 text-slate-300 dark:text-slate-700" />
                <p className="font-bold text-slate-400 dark:text-slate-600 text-[10px]">{isRtl ? 'لا توجد مبالغ مستلمة بعد.' : 'No incomes received yet.'}</p>
              </div>
            ) : (
              appliedIncomes.map(income => (
                <div key={income.id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-50 dark:border-slate-800 shadow-sm flex items-center justify-between group animate-in fade-in duration-300">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100">{income.description}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-bold">
                        <span className="flex items-center gap-1"><Calendar size={12} /> {income.date}</span>
                        {income.isRecurring && (
                          <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                            <Clock size={10} /> {isRtl ? 'متكرر' : 'Recurring'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">+{income.amount.toLocaleString()} {currency}</p>
                    <button 
                      onClick={() => onDeleteIncome(income.id)}
                      className="p-2 text-rose-500 hover:text-rose-600 active:scale-90 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Section 2: Recurring Templates */}
          {scheduledIncomes.length > 0 && (
            <div className="space-y-4 pt-4">
               <button 
                onClick={() => setShowScheduled(!showScheduled)}
                className="w-full flex items-center justify-between px-2 text-xs font-black text-slate-400 hover:text-slate-600 transition-colors"
               >
                 <span className="uppercase tracking-widest">{isRtl ? 'إعدادات الدخل المتكرر' : 'Recurring Income Setup'}</span>
                 <div className="flex items-center gap-1">
                   <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{scheduledIncomes.length}</span>
                   {showScheduled ? <ChevronDown size={14} /> : <ChevronRight size={14} className={isRtl ? 'rotate-180' : ''} />}
                 </div>
               </button>

               {showScheduled && (
                 <div className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                   <p className="text-[10px] text-amber-600 font-bold px-2 italic">
                     {isRtl ? '* هذه القوالب تنشئ معاملات تلقائية في اليوم المحدد من كل شهر.' : '* These templates create automatic transactions on the set day each month.'}
                   </p>
                   {scheduledIncomes.map(income => (
                    <div key={income.id} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center justify-between group opacity-75">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-xl">
                          <Clock size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">{income.description}</h4>
                          <p className="text-[10px] text-slate-400 font-bold">
                            {isRtl ? 'يوم' : 'Day'} {income.payoutDay === 'EOM' ? (isRtl ? 'نهاية الشهر' : 'End of Month') : income.payoutDay}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-slate-400">{income.amount.toLocaleString()} {currency}</p>
                        <button 
                          onClick={() => onDeleteIncome(income.id)}
                          className="p-2 text-rose-400 hover:text-rose-600 active:scale-90 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                   ))}
                 </div>
               )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IncomeView;