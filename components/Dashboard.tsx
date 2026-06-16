
import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Target, Wallet, ChevronLeft, Receipt, Vault, PieChart as PieChartIcon, LineChart as LineChartIcon } from 'lucide-react';
import { Income, Expense, Goal, AppView, Language, AppSettings } from '../types';
import { translations } from '../translations';
import { requestNotificationPermission } from '../services/notificationService';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';

interface DashboardProps {
  stats: {
    totalIncome: number;
    totalExpenses: number;
    totalSavings: number;
  };
  incomes: Income[];
  expenses: Expense[];
  goals: Goal[];
  onNavigate: (view: AppView, openAddForm?: boolean) => void;
  language: Language;
  currency: string;
  settings: AppSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, incomes, expenses, goals, onNavigate, language, currency, settings }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';

  // Prepare data for Pie Chart (Expense Categories)
  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  // Prepare data for Line Chart (Spending Trend)
  const trendData = useMemo(() => {
    const daily: Record<string, number> = {};
    // Get last 7 days of expenses
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      daily[dateStr] = 0;
    }

    expenses.forEach(e => {
      if (daily[e.date] !== undefined) {
        daily[e.date] += e.amount;
      }
    });

    return Object.entries(daily).map(([date, amount]) => ({
      date: date.split('-').slice(1).join('/'), // MM/DD
      amount
    }));
  }, [expenses]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const hasNotificationPermission = typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
  const needsPermission = settings.notifications.expenseReminder && !hasNotificationPermission;

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      window.location.reload(); // Refresh to update UI state
    }
  };

  const getCategoryConfig = (cat: string) => {
    const configs: Record<string, { icon: string, bg: string }> = {
      'Food': { icon: '🍔', bg: 'bg-orange-50 dark:bg-orange-900/20' },
      'Transport': { icon: '🚗', bg: 'bg-blue-50 dark:bg-blue-900/20' },
      'Housing': { icon: '🏠', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
      'Bills': { icon: '💡', bg: 'bg-amber-50 dark:bg-amber-900/20' },
      'Education': { icon: '📚', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
      'Entertainment': { icon: '🎮', bg: 'bg-purple-50 dark:bg-purple-900/20' },
      'Health': { icon: '🏥', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    };
    return configs[cat] || { icon: '💳', bg: 'bg-slate-50 dark:bg-slate-800' };
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-10">
      {needsPermission && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 p-4 rounded-3xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-800 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
              <TrendingUp size={20} className="rotate-45" />
            </div>
            <p className="text-[11px] font-bold text-amber-800 dark:text-amber-400 leading-tight">
              {isRtl 
                ? 'الإشعارات معطلة! يرجى تفعيلها لتلقي تذكيرات تسجيل المصروفات.' 
                : 'Notifications are disabled! Please enable them to receive expense reminders.'}
            </p>
          </div>
          <button 
            onClick={handleRequestPermission}
            className="px-4 py-2 bg-amber-600 text-white text-[10px] font-black rounded-xl shadow-sm whitespace-nowrap active:scale-95 transition-all"
          >
            {isRtl ? 'تفعيل الآن' : 'Enable Now'}
          </button>
        </div>
      )}

      {/* Wallet Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-900 dark:to-black p-6 rounded-[2.5rem] text-white shadow-2xl shadow-slate-200 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-10">
          <Vault size={120} />
        </div>
        <div className="relative z-10">
          <p className="text-slate-400 text-xs font-bold mb-1">{t.balance}</p>
          <h2 className="text-4xl font-black mb-6">{stats.totalSavings.toLocaleString()} {currency}</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                  <TrendingUp size={12} className="text-white" />
                </div>
                <span className="text-[10px] text-slate-300 font-bold">{t.income}</span>
              </div>
              <p className="text-sm font-bold">{stats.totalIncome.toLocaleString()} {currency}</p>
            </div>
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-5 h-5 rounded-full bg-rose-500 flex items-center justify-center">
                  <TrendingDown size={12} className="text-white" />
                </div>
                <span className="text-[10px] text-slate-300 font-bold">{t.expenses}</span>
              </div>
              <p className="text-sm font-bold">{stats.totalExpenses.toLocaleString()} {currency}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4">
         {[
           { id: 'income', icon: Wallet, label: t.add_income, color: 'emerald' },
           { id: 'expenses', icon: Receipt, label: t.add_expense, color: 'rose' },
           { id: 'goals', icon: Target, label: t.add_goal, color: 'blue' },
         ].map(item => (
           <button 
             key={item.id}
             onClick={() => onNavigate(item.id as AppView, true)}
             className="flex flex-col items-center gap-2"
           >
             <div className={`w-full aspect-square bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] flex items-center justify-center text-${item.color}-600 dark:text-${item.color}-400 shadow-sm active:bg-slate-50 dark:active:bg-slate-800 transition-all active:scale-95`}>
               <item.icon size={28} />
             </div>
             <span className="text-[11px] font-black text-slate-600 dark:text-slate-400 tracking-tight">{item.label}</span>
           </button>
         ))}
      </div>

      {/* Analytics Section */}
      <section className="space-y-4">
        <h3 className="text-lg font-black px-1 flex items-center gap-2">
          <PieChartIcon size={20} className="text-emerald-500" />
          {isRtl ? 'تحليلات المصاريف' : 'Expense Analytics'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pie Chart Card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">{isRtl ? 'توزيع المصاريف' : 'Expense Distribution'}</h4>
            <div className="h-[200px] w-full">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-300 text-xs font-bold">
                  {isRtl ? 'لا توجد بيانات كافية' : 'Not enough data'}
                </div>
              )}
            </div>
            {categoryData.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categoryData.slice(0, 4).map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-[10px] font-bold text-slate-500 truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Line Chart Card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2">
              <LineChartIcon size={14} />
              {isRtl ? 'منحنى الإنفاق الأسبوعي' : 'Weekly Spending Trend'}
            </h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} 
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#10b981" 
                    strokeWidth={4} 
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Goals Section */}
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-lg font-black">{t.goals}</h3>
          <button onClick={() => onNavigate('goals')} className="text-emerald-500 text-xs font-bold flex items-center gap-1">
            {isRtl ? 'عرض الكل' : 'View All'} 
            <ChevronLeft size={14} className={!isRtl ? 'rotate-180' : ''} />
          </button>
        </div>
        {goals.filter(g => g.savedAmount < g.targetAmount).length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800 text-center">
             <p className="text-xs font-bold text-slate-400 dark:text-slate-600">{isRtl ? 'لا توجد أهداف نشطة' : 'No active goals'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.filter(g => g.savedAmount < g.targetAmount).slice(0, 2).map(goal => (
              <div key={goal.id} className="bg-white dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{goal.title}</p>
                  <p className={`text-xs font-black ${goal.type === 'debt' ? 'text-red-500' : 'text-emerald-500'}`}>{((goal.savedAmount / goal.targetAmount) * 100).toFixed(0)}%</p>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className={`h-full transition-all duration-1000 ${goal.type === 'debt' ? 'bg-red-600' : 'bg-emerald-500'}`} style={{ width: `${(goal.savedAmount / goal.targetAmount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity */}
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-lg font-black">{t.recent_activity}</h3>
          <button onClick={() => onNavigate('expenses')} className="text-slate-400 text-xs font-bold">{isRtl ? 'السجل' : 'History'}</button>
        </div>
        {expenses.length === 0 ? (
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 text-center">
              <p className="text-xs font-bold text-slate-300 dark:text-slate-700">No transactions yet</p>
           </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm divide-y divide-slate-50 dark:divide-slate-800 overflow-hidden">
            {expenses.slice(-3).reverse().map(expense => {
              const config = getCategoryConfig(expense.category);
              return (
                <div key={expense.id} className="p-4 flex items-center justify-between active:bg-slate-50 dark:active:bg-slate-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center text-xl`}>
                      {config.icon}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{expense.description}</p>
                      <p className="text-[10px] text-slate-400">{expense.date}</p>
                    </div>
                  </div>
                  <p className="text-sm font-black text-rose-600 dark:text-rose-400">-{expense.amount.toLocaleString()} {currency}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
