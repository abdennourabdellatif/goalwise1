import React, { useState, useEffect, useMemo } from 'react';
import { Plus, X, Search, Filter, ReceiptText, Trash2, ChevronDown } from 'lucide-react';
import { Expense, ExpenseCategory, NecessityLevel, Language } from '../types';
import { translations } from '../translations';

interface ExpenseViewProps {
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  autoOpen?: boolean;
  onFormClose?: () => void;
  language: Language;
  currency: string;
}

const ExpenseView: React.FC<ExpenseViewProps> = ({ expenses, onAddExpense, onDeleteExpense, autoOpen, onFormClose, language, currency }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur';

  // State for adding expense
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    category: ExpenseCategory.FOOD as string,
    customCategory: '',
    necessity: NecessityLevel.MANDATORY,
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // State for search and filter
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('ALL');

  // Category Icon & Translation Mappings with Colors
  const categoryConfig: Record<string, { icon: string, label: string, color: string, bg: string, border: string }> = {
    [ExpenseCategory.FOOD]: { icon: '🍔', label: t.cat_food, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-100 dark:border-orange-800' },
    [ExpenseCategory.TRANSPORT]: { icon: '🚗', label: t.cat_transport, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-100 dark:border-blue-800' },
    [ExpenseCategory.HOUSING]: { icon: '🏠', label: t.cat_housing, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-100 dark:border-indigo-800' },
    [ExpenseCategory.BILLS]: { icon: '💡', label: t.cat_bills, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-100 dark:border-amber-800' },
    [ExpenseCategory.EDUCATION]: { icon: '📚', label: t.cat_education, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-100 dark:border-emerald-800' },
    [ExpenseCategory.ENTERTAINMENT]: { icon: '🎮', label: t.cat_entertainment, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-100 dark:border-purple-800' },
    [ExpenseCategory.HEALTH]: { icon: '🏥', label: t.cat_health, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20', border: 'border-rose-100 dark:border-rose-800' },
  };

  const getCategoryLabel = (cat: string) => categoryConfig[cat]?.label || cat;
  const getCategoryIcon = (cat: string) => categoryConfig[cat]?.icon || '💳';
  const getCategoryColors = (cat: string) => categoryConfig[cat] || { color: 'text-slate-600', bg: 'bg-slate-50 dark:bg-slate-900', border: 'border-slate-100 dark:border-slate-800' };

  // Derive unique categories from existing expenses for filter
  const availableCategories = useMemo(() => {
    const defaultCats = (Object.values(ExpenseCategory) as any[]).filter(c => c !== ExpenseCategory.ADD);
    const usedCats = Array.from(new Set(expenses.map(e => e.category))).filter(c => !defaultCats.includes(c));
    return [...defaultCats, ...usedCats];
  }, [expenses]);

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

    const finalCategory = formData.category === ExpenseCategory.ADD 
      ? formData.customCategory.trim() || (isRtl ? 'تصنيف مخصص' : 'Custom')
      : formData.category;

    onAddExpense({
      id: Math.random().toString(36).substr(2, 9),
      amount: parseFloat(formData.amount),
      category: finalCategory,
      necessity: formData.necessity,
      description: formData.description || (isRtl ? 'مصروف' : 'expense'),
      date: formData.date
    });
    handleClose();
    setFormData({
      amount: '',
      category: ExpenseCategory.FOOD,
      customCategory: '',
      necessity: NecessityLevel.MANDATORY,
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           getCategoryLabel(e.category).toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedFilterCategory === 'ALL' || e.category === selectedFilterCategory;
      return matchesSearch && matchesCategory;
    }).reverse();
  }, [expenses, searchQuery, selectedFilterCategory, language]);

  return (
    <div className="space-y-6 animate-in slide-in-from-left-4 duration-500 pb-10">
      {/* Header with Search and Filter Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{t.expenses}</h1>
          <div className="flex gap-2">
            <button 
              onClick={() => {
                setIsSearchOpen(!isSearchOpen);
                if (isSearchOpen) setSearchQuery('');
              }}
              className={`p-2 rounded-xl shadow-sm transition-all border ${isSearchOpen ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'}`}
            >
              <Search size={18} />
            </button>
            <div className="relative group">
              <select 
                value={selectedFilterCategory}
                onChange={(e) => setSelectedFilterCategory(e.target.value)}
                className={`appearance-none py-2 ${isRtl ? 'pl-8 pr-3' : 'pr-8 pl-3'} bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm text-xs font-bold text-slate-600 dark:text-slate-400 outline-none min-w-[80px] transition-all focus:ring-2 focus:ring-emerald-500/10`}
              >
                <option value="ALL">{t.filter_all}</option>
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                ))}
              </select>
              <div className={`absolute pointer-events-none top-1/2 -translate-y-1/2 ${isRtl ? 'left-2.5' : 'right-2.5'} text-slate-400`}>
                <ChevronDown size={14} />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar Animation */}
        {isSearchOpen && (
          <div className="animate-in slide-in-from-top-2 fade-in duration-300">
            <input 
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.search_placeholder}
              className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl shadow-sm outline-none text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      {isAdding ? (
        <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[60] p-6 animate-in slide-in-from-bottom-full duration-500 overflow-y-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">{t.add_expense}</h2>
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
                className="w-full text-5xl font-black bg-transparent text-slate-900 dark:text-white outline-none border-b-2 border-slate-100 dark:border-slate-800 focus:border-rose-500 pb-2 transition-colors placeholder:text-slate-200 dark:placeholder:text-slate-700"
                placeholder="0.00"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'التصنيف' : 'Category'}</label>
                <div className="relative">
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none ring-1 ring-slate-100 dark:ring-slate-800 focus:ring-2 focus:ring-rose-500/20"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {Object.values(ExpenseCategory).map(c => (
                      <option key={c} value={c} className="text-slate-900 dark:bg-slate-800">
                        {c === ExpenseCategory.ADD ? t.add_custom_category : getCategoryLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'الأهمية' : 'Necessity'}</label>
                <div className="relative">
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none ring-1 ring-slate-100 dark:ring-slate-800 focus:ring-2 focus:ring-rose-500/20"
                    value={formData.necessity}
                    onChange={e => setFormData({...formData, necessity: e.target.value as NecessityLevel})}
                  >
                    {Object.values(NecessityLevel).map(l => (
                      <option key={l} value={l} className="text-slate-900 dark:bg-slate-800">{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {formData.category === ExpenseCategory.ADD && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'اسم التصنيف الجديد' : 'New Category Name'}</label>
                <input 
                  autoFocus
                  type="text"
                  placeholder={t.custom_category_placeholder}
                  className="w-full bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800 border rounded-2xl p-4 text-sm font-bold text-emerald-900 dark:text-emerald-100 outline-none"
                  value={formData.customCategory}
                  onChange={e => setFormData({...formData, customCategory: e.target.value})}
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-400 mb-2 block uppercase">{isRtl ? 'الوصف' : 'Description'}</label>
              <input 
                type="text"
                placeholder={isRtl ? 'ماذا اشتريت؟' : 'What did you buy?'}
                className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 text-sm font-bold text-slate-900 dark:text-white outline-none ring-1 ring-slate-100 dark:ring-slate-800 placeholder:text-slate-300 dark:placeholder:text-slate-700 focus:ring-2 focus:ring-rose-500/20"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <button type="submit" className="w-full bg-rose-600 text-white py-5 rounded-[2rem] font-black shadow-xl shadow-rose-100 dark:shadow-none active:scale-95 transition-transform">
              {t.save}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredExpenses.length === 0 && (
            <div className="py-20 flex flex-col items-center text-center opacity-40">
              <ReceiptText size={64} className="mb-4 text-slate-300 dark:text-slate-700" />
              <p className="font-bold text-slate-400 dark:text-slate-600 text-sm">
                {searchQuery || selectedFilterCategory !== 'ALL' ? (isRtl ? 'لا توجد نتائج مطابقة' : 'No matching results') : (isRtl ? 'لا توجد سجلات' : 'No records found')}
              </p>
            </div>
          )}

          {filteredExpenses.map(expense => {
            const config = getCategoryColors(expense.category);
            return (
              <div key={expense.id} className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-50 dark:border-slate-800 shadow-sm flex items-center justify-between group animate-in fade-in duration-300">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${config.bg} rounded-2xl flex items-center justify-center text-2xl`}>
                    {getCategoryIcon(expense.category)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100">{expense.description}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400">{expense.date}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                        expense.necessity === NecessityLevel.MANDATORY ? 'bg-rose-50 text-rose-500 dark:bg-rose-900/20 dark:text-rose-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {expense.necessity}
                      </span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full ${config.bg} ${config.color} font-bold`}>
                        {getCategoryLabel(expense.category)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-black text-rose-600 dark:text-rose-400">-{expense.amount.toLocaleString()} {currency}</p>
                  <button 
                    onClick={() => onDeleteExpense(expense.id)}
                    className="p-2 text-rose-400 hover:text-rose-600 active:scale-90 transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExpenseView;