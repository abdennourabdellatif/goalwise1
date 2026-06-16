import React, { useState } from 'react';
import { Download, ChevronDown, ChevronUp, ReceiptText, Calendar, Wallet, Receipt, Target, Coins, Trash2 } from 'lucide-react';
import { FinancialHistoryRecord, Language } from '../types';
import { translations } from '../translations';

interface HistoryViewProps {
  records: FinancialHistoryRecord[];
  onDeleteRecord: (id: string) => void;
  language: Language;
  currency: string;
}

const HistoryView: React.FC<HistoryViewProps> = ({ records, onDeleteRecord, language, currency }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const downloadCSV = (record: FinancialHistoryRecord) => {
    const headers = ["Type", "Description", "Category", "Amount", "Date"];
    const incomes = record.details.incomes.map(i => ["Income", i.description, "Income", i.amount, i.date]);
    const expenses = record.details.expenses.map(e => ["Expense", e.description, e.category, e.amount, e.date]);
    const savings = record.details.savings.map(s => ["Saving", s.type, s.goalId || 'Emergency', s.amount, s.date]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + [...incomes, ...expenses, ...savings].map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `financial_period_${record.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.history}</h1>
      </div>

      <div className="space-y-4">
        {records.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center opacity-40">
            <ReceiptText size={64} className="mb-4 text-slate-300 dark:text-slate-700" />
            <p className="font-bold text-slate-400 dark:text-slate-600 text-sm">
              {isRtl ? 'لا توجد محفوظات حتى الآن. سيتم أرشفة الفترات هنا عند تصفيرها.' : 'No archived history yet.'}
            </p>
          </div>
        ) : (
          records.map((record) => (
            <div key={record.id} className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-300">
              {/* Header / Clickable Card */}
              <div className="flex items-center">
                <button 
                  onClick={() => toggleExpand(record.id)}
                  className="flex-1 p-5 flex items-center justify-between active:bg-slate-50 dark:active:bg-slate-800/50 transition-colors text-right"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
                      <Calendar size={24} />
                    </div>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{record.date}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? 'فترة مؤرشفة' : 'Archived Period'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="hidden sm:block text-right">
                        <p className="text-xs font-black text-emerald-600">+{record.totalIncome.toLocaleString()} {currency}</p>
                        <p className="text-xs font-black text-rose-600">-{record.totalExpenses.toLocaleString()} {currency}</p>
                     </div>
                     {expandedId === record.id ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                  </div>
                </button>
              </div>

              {/* Expanded Data */}
              {expandedId === record.id && (
                <div className="p-6 border-t border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 animate-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                       <div className="flex items-center gap-2 mb-1">
                          <Wallet size={14} className="text-emerald-500" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? 'الدخل' : 'Income'}</span>
                       </div>
                       <p className="text-lg font-black text-slate-900 dark:text-white">{record.totalIncome.toLocaleString()} {currency}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                       <div className="flex items-center gap-2 mb-1">
                          <Receipt size={14} className="text-rose-500" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? 'المصروفات' : 'Expenses'}</span>
                       </div>
                       <p className="text-lg font-black text-slate-900 dark:text-white">{record.totalExpenses.toLocaleString()} {currency}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                       <div className="flex items-center gap-2 mb-1">
                          <Coins size={14} className="text-blue-500" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? 'الادخار' : 'Savings'}</span>
                       </div>
                       <p className="text-lg font-black text-slate-900 dark:text-white">{record.totalSavings.toLocaleString()} {currency}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                       <div className="flex items-center gap-2 mb-1">
                          <Target size={14} className="text-amber-500" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{isRtl ? 'الأهداف' : 'Goals'}</span>
                       </div>
                       <p className="text-lg font-black text-slate-900 dark:text-white">{record.goalsCount}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => downloadCSV(record)}
                      className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white py-3 rounded-2xl text-xs font-bold active:scale-95 transition-all shadow-lg"
                    >
                      <Download size={14} />
                      {t.download_csv}
                    </button>
                    <button 
                      onClick={() => onDeleteRecord(record.id)}
                      className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800 rounded-2xl active:scale-95 transition-all"
                      aria-label="Delete Record"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;