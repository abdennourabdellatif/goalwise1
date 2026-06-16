
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Home, 
  Wallet, 
  Receipt, 
  Target, 
  Plus,
  Settings as SettingsIcon,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Flag,
  Save,
  Coins,
  Landmark,
  History as HistoryIcon,
  RotateCcw,
  Zap,
  CheckCircle2,
  Loader2,
  Crown
} from 'lucide-react';
import { Income, Expense, Goal, AppView, Language, Theme, SavingTransaction, FinancialHistoryRecord, IncomeType, AppSettings } from './types';
import { translations } from './translations';
import Dashboard from './components/Dashboard';
import IncomeView from './components/IncomeView';
import ExpenseView from './components/ExpenseView';
import GoalsView from './components/GoalsView';
import SettingsView from './components/SettingsView';
import SavingsView from './components/SavingsView';
import HistoryView from './components/HistoryView';
import Onboarding from './components/Onboarding';
import SubscriptionView from './components/SubscriptionView';
import { requestNotificationPermission, sendNotification, triggerBudgetAlert, triggerGoalReached } from './services/notificationService';
import { detectRegionInfo } from './services/geminiService';

const TRANSACTION_LIMIT = 12;

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [shouldOpenAddForm, setShouldOpenAddForm] = useState(false);
  const [isFabMenuOpen, setIsFabMenuOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('goalwise_language') as Language) || 'ar';
  });
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('goalwise_theme') as Theme) || 'light';
  });
  const [isDetectingRegion, setIsDetectingRegion] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState<boolean>(() => {
    return localStorage.getItem('goalwise_setup_v1') === 'true';
  });

  const [isPro, setIsPro] = useState<boolean>(true);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.view) {
        setCurrentView(event.state.view);
        setShouldOpenAddForm(event.state.openAddForm || false);
      } else {
        setCurrentView('dashboard');
        setShouldOpenAddForm(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    
    // Set initial state
    if (!window.history.state) {
      window.history.replaceState({ view: 'dashboard', openAddForm: false }, '');
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [incomes, setIncomes] = useState<Income[]>(() => {
    const saved = localStorage.getItem('goalwise_incomes');
    return saved ? JSON.parse(saved) : [];
  });
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('goalwise_expenses');
    return saved ? JSON.parse(saved) : [];
  });
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('goalwise_goals');
    return saved ? JSON.parse(saved) : [];
  });
  const [savingsTransactions, setSavingsTransactions] = useState<SavingTransaction[]>(() => {
    const saved = localStorage.getItem('goalwise_savings_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [emergencyFundTotal, setEmergencyFundTotal] = useState<number>(() => {
    const saved = localStorage.getItem('goalwise_emergency_fund');
    return saved ? parseFloat(saved) : 0;
  });
  const [historyRecords, setHistoryRecords] = useState<FinancialHistoryRecord[]>(() => {
    const saved = localStorage.getItem('goalwise_history');
    return saved ? JSON.parse(saved) : [];
  });

  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';

  const [isSkipped, setIsSkipped] = useState(false);

  const transactionCount = useMemo(() => incomes.length + expenses.length, [incomes, expenses]);
  
  const limitReached = useMemo(() => {
    if (isPro || isSkipped) return false;
    return transactionCount >= TRANSACTION_LIMIT;
  }, [isPro, isSkipped, transactionCount]);

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('goalwise_settings');
    return saved ? JSON.parse(saved) : {
      currency: 'DZD',
      savings: {
        defaultRate: 20,
        autoSave: false,
        priority: 'after',
        emergencyFundEnabled: true,
        emergencyFundRate: 10,
      },
      notifications: {
        expenseReminder: true,
        reminderTime: '20:00',
        budgetAlert: true,
        savingsReminder: true,
        goalProgress: true,
        eomAlert: true,
        incomeReceived: true,
      },
      security: {
        lockType: 'none',
        backupEnabled: true,
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('goalwise_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('goalwise_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('goalwise_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('goalwise_incomes', JSON.stringify(incomes));
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem('goalwise_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('goalwise_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('goalwise_savings_transactions', JSON.stringify(savingsTransactions));
  }, [savingsTransactions]);

  useEffect(() => {
    localStorage.setItem('goalwise_emergency_fund', emergencyFundTotal.toString());
  }, [emergencyFundTotal]);

  useEffect(() => {
    localStorage.setItem('goalwise_history', JSON.stringify(historyRecords));
  }, [historyRecords]);

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [language, theme, isRtl]);

  // Initial Permission Request and Region Detection
  useEffect(() => {
    const initializeApp = async () => {
      if (!isSetupComplete) {
        setIsDetectingRegion(true);
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const info = await detectRegionInfo(position.coords.latitude, position.coords.longitude);
              if (info) {
                setSettings(prev => ({ ...prev, currency: info.currency }));
                setLanguage(info.language as Language);
              }
              setIsDetectingRegion(false);
            },
            () => setIsDetectingRegion(false),
            { timeout: 10000 }
          );
        } else {
          setIsDetectingRegion(false);
        }
      }
    };
    initializeApp();
  }, [isSetupComplete]);

  // Automatic Recurring Income Processor
  useEffect(() => {
    const processRecurringIncomes = () => {
      const now = new Date();
      const currentDay = now.getDate();
      const currentMonthYear = `${now.getFullYear()}-${now.getMonth() + 1}`;
      const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      
      let incomesAdded = false;

      const generatedIncomes: Income[] = [];
      const newIncomes = incomes.map(income => {
        if (income.isRecurring && income.lastAppliedMonthYear !== currentMonthYear) {
          let shouldApply = false;
          
          if (income.payoutDay === 'EOM') {
            if (currentDay === lastDayOfMonth) shouldApply = true;
          } else {
            const dayNum = parseInt(income.payoutDay);
            if (currentDay >= dayNum) shouldApply = true;
          }

          if (shouldApply) {
            incomesAdded = true;
            generatedIncomes.push({
              ...income,
              id: 'instance-' + Math.random().toString(36).substr(2, 9),
              isRecurring: false,
              date: new Date().toISOString().split('T')[0],
              lastAppliedMonthYear: currentMonthYear
            });
            return { ...income, lastAppliedMonthYear: currentMonthYear };
          }
        }
        return income;
      });

      if (incomesAdded) {
        setIncomes([...newIncomes, ...generatedIncomes]);
        if (settings.notifications.incomeReceived) {
          sendNotification(
            isRtl ? "✅ استلام دخل تلقائي" : "✅ Auto-Income Received",
            isRtl ? "تم تفعيل دخلك المجدول لهذا اليوم بنجاح." : "Your scheduled income for today has been activated successfully."
          );
        }
      }
    };

    const timer = setTimeout(processRecurringIncomes, 1500);
    return () => clearTimeout(timer);
  }, [incomes.length]);

  // Expense Reminder Notification Logic
  useEffect(() => {
    if (!settings.notifications.expenseReminder) return;

    const checkReminder = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const today = now.toISOString().split('T')[0];
      const lastReminderDate = localStorage.getItem('goalwise_last_reminder_date');

      if (currentTime === settings.notifications.reminderTime && lastReminderDate !== today) {
        sendNotification(
          isRtl ? "📝 تذكير تسجيل المصروفات" : "📝 Expense Record Reminder",
          isRtl ? "هل قمت بتسجيل مصروفاتك اليوم؟ لا تنسَ إضافتها الآن!" : "Did you record your expenses today? Don't forget to add them now!"
        );
        localStorage.setItem('goalwise_last_reminder_date', today);
      }
    };

    const interval = setInterval(checkReminder, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [settings.notifications.expenseReminder, settings.notifications.reminderTime, isRtl]);

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonthYear = `${now.getFullYear()}-${now.getMonth() + 1}`;

    const totalIncome = incomes.reduce((sum, i) => {
      if (!i.isRecurring) return sum + i.amount;
      return sum;
    }, 0);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalDeductedSavings = savingsTransactions
      .filter(s => s.shouldDeduct)
      .reduce((sum, s) => sum + s.amount, 0);
    const totalSavedEver = savingsTransactions.reduce((sum, s) => sum + s.amount, 0);
    const availableBalance = totalIncome - totalExpenses - totalDeductedSavings;
    
    return { 
      totalIncome, 
      totalExpenses, 
      totalSavings: availableBalance, 
      emergencyFund: emergencyFundTotal,
      totalSavedEver: totalSavedEver
    };
  }, [incomes, expenses, savingsTransactions, emergencyFundTotal]);

  const sortedGoals = useMemo(() => {
    return [...goals].sort((a, b) => a.priority - b.priority);
  }, [goals]);

  const showFab = ['dashboard', 'income', 'expenses', 'goals', 'savings'].includes(currentView) && (!limitReached || isSkipped) && !shouldOpenAddForm;

  const handleSetupComplete = (startingBalance: number) => {
    if (startingBalance > 0) {
      const initialIncome: Income = {
        id: 'starting-capital-' + Date.now(),
        amount: startingBalance,
        description: isRtl ? 'رأس المال الافتتاحي' : 'Starting Capital',
        type: IncomeType.FIXED,
        date: new Date().toISOString().split('T')[0],
        payoutDay: '1',
        isRecurring: false
      };
      setIncomes([initialIncome]);
    }
    setIsSetupComplete(true);
    localStorage.setItem('goalwise_setup_v1', 'true');
  };

  const handleSubscribe = () => {
    setIsPro(true);
    localStorage.setItem('goalwise_is_pro', 'true');
    setCurrentView('dashboard');
  };

  const addIncome = (income: Income) => {
    if (transactionCount >= TRANSACTION_LIMIT && !isPro) {
      setIsSkipped(false);
      return;
    }
    const now = new Date();
    const currentDay = now.getDate();
    const currentMonthYear = `${now.getFullYear()}-${now.getMonth() + 1}`;
    
    if (income.isRecurring) {
        const dayNum = income.payoutDay === 'EOM' ? 31 : parseInt(income.payoutDay);
        const shouldApplyNow = currentDay >= dayNum;
        
        const template = { 
          ...income, 
          lastAppliedMonthYear: shouldApplyNow ? currentMonthYear : '' 
        };
        
        if (shouldApplyNow) {
          const instance: Income = {
            ...income,
            id: 'instance-' + Math.random().toString(36).substr(2, 9),
            isRecurring: false,
            date: now.toISOString().split('T')[0],
            lastAppliedMonthYear: currentMonthYear
          };
          setIncomes([...incomes, template, instance]);
          
          if (settings.notifications.incomeReceived) {
            sendNotification(
              isRtl ? "💰 استلام دخل" : "💰 Income Received",
              isRtl ? `تمت إضافة مبلغ ${income.amount} ${settings.currency} إلى رصيدك.` : `Added ${income.amount} ${settings.currency} to your balance.`
            );
          }
        } else {
          setIncomes([...incomes, template]);
        }
    } else {
        setIncomes([...incomes, income]);
        if (settings.notifications.incomeReceived) {
          sendNotification(
            isRtl ? "💰 استلام دخل" : "💰 Income Received",
            isRtl ? `تمت إضافة مبلغ ${income.amount} ${settings.currency} إلى رصيدك.` : `Added ${income.amount} ${settings.currency} to your balance.`
          );
        }
    }
  };

  const addExpense = (expense: Expense) => {
    if (transactionCount >= TRANSACTION_LIMIT && !isPro) {
      setIsSkipped(false);
      return;
    }
    const newExpenses = [...expenses, expense];
    setExpenses(newExpenses);
    const totalExp = newExpenses.reduce((s, e) => s + e.amount, 0);
    const totalInc = stats.totalIncome;
    triggerBudgetAlert(totalExp, totalInc, settings, language);
  };

  const deleteIncome = (id: string) => setIncomes(incomes.filter(i => i.id !== id));
  const deleteExpense = (id: string) => setExpenses(expenses.filter(e => e.id !== id));
  const addGoal = (goal: Goal) => {
    if (!isPro) {
      if (transactionCount >= TRANSACTION_LIMIT) {
        setIsSkipped(false);
        return;
      }
      
      const goalType = goal.type || 'goal';
      const count = goals.filter(g => (g.type || 'goal') === goalType).length;
      if (count >= 3) {
        alert(isRtl 
          ? `عذراً، يمكنك إضافة 3 ${goalType === 'goal' ? 'أهداف' : 'ديون'} فقط في النسخة المجانية. يرجى الترقية للحصول على عدد غير محدود.` 
          : `Sorry, you can only add 3 ${goalType === 'goal' ? 'goals' : 'debts'} in the free version. Please upgrade for unlimited access.`
        );
        handleNavigate('subscription');
        return;
      }
    }
    setGoals([...goals, { ...goal, priority: goals.length }]);
  };
  const deleteGoal = (id: string) => setGoals(goals.filter(g => g.id !== id));
  
  const reorderGoal = (id: string, direction: 'up' | 'down') => {
    const goalToMove = goals.find(g => g.id === id);
    if (!goalToMove) return;
    
    const sameTypeGoals = goals
      .filter(g => (g.type || 'goal') === (goalToMove.type || 'goal'))
      .sort((a, b) => a.priority - b.priority);
      
    const index = sameTypeGoals.findIndex(g => g.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= sameTypeGoals.length) return;
    
    const itemA = sameTypeGoals[index];
    const itemB = sameTypeGoals[newIndex];
    
    // Swap priorities
    const tempPriority = itemA.priority;
    itemA.priority = itemB.priority;
    itemB.priority = tempPriority;
    
    setGoals([...goals]);
  };

  const deleteHistoryRecord = (id: string) => setHistoryRecords(historyRecords.filter(r => r.id !== id));
  
  const addSaving = (transaction: SavingTransaction) => {
    if (transactionCount >= TRANSACTION_LIMIT && !isPro) {
      setIsSkipped(false);
      return;
    }
    setSavingsTransactions([...savingsTransactions, transaction]);
    if (transaction.type === 'emergency') {
      setEmergencyFundTotal(prev => prev + transaction.amount);
    } else if (transaction.type === 'goal' && transaction.goalId) {
      setGoals(goals.map(g => {
        if (g.id === transaction.goalId) {
          const newSaved = g.savedAmount + transaction.amount;
          if (newSaved >= g.targetAmount && g.savedAmount < g.targetAmount && settings.notifications.goalProgress) {
            triggerGoalReached(g.title, language);
          }
          return { ...g, savedAmount: newSaved };
        }
        return g;
      }));
    }
    setIsFabMenuOpen(false);
  };

  const handleNavigate = (view: AppView, openAddForm: boolean = false) => {
    if (openAddForm && transactionCount >= TRANSACTION_LIMIT && !isPro) {
      setIsSkipped(false);
      return;
    }
    if (view !== currentView || openAddForm !== shouldOpenAddForm) {
      window.history.pushState({ view, openAddForm }, '');
    }
    setCurrentView(view);
    setShouldOpenAddForm(openAddForm);
    setIsFabMenuOpen(false);
  };

  const handleFabClick = () => {
    if (['dashboard', 'savings', 'history'].includes(currentView)) {
      setIsFabMenuOpen(!isFabMenuOpen);
    } else {
      handleNavigate(currentView, true);
    }
  };

  const handleFormClose = () => {
    if (shouldOpenAddForm) {
      window.history.back();
    }
  };

  const handleResetClick = () => {
    if (incomes.length === 0 && expenses.length === 0) {
      alert(isRtl ? "لا توجد بيانات حالياً لحفظها." : "No data to save currently.");
      return;
    }
    setIsResetModalOpen(true);
  };

  const confirmReset = (mode: 'full' | 'totals' | 'keep') => {
    const newRecord: FinancialHistoryRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      totalIncome: stats.totalIncome,
      totalExpenses: stats.totalExpenses,
      totalSavings: savingsTransactions.reduce((sum, s) => sum + s.amount, 0),
      goalsCount: goals.length,
      details: {
        incomes: incomes.filter(i => !i.isRecurring || i.lastAppliedMonthYear === `${new Date().getFullYear()}-${new Date().getMonth() + 1}`),
        expenses: [...expenses],
        savings: [...savingsTransactions],
        goals: [...goals]
      }
    };
    setHistoryRecords([newRecord, ...historyRecords]);
    if (mode === 'full') {
      setIncomes(incomes.filter(i => i.isRecurring));
      setExpenses([]);
      setSavingsTransactions([]);
      setEmergencyFundTotal(0);
      setGoals(goals.map(g => ({ ...g, savedAmount: 0 })));
    } else if (mode === 'totals') {
      const currentBalance = stats.totalSavings;
      setExpenses([]);
      setSavingsTransactions([]);
      const carryOverIncome: Income = {
        id: 'carry-over-' + Date.now(),
        amount: currentBalance,
        description: isRtl ? 'رصيد منقول من الفترة السابقة' : 'Balance carried over',
        type: IncomeType.FIXED,
        date: new Date().toISOString().split('T')[0],
        payoutDay: '1',
        isRecurring: false,
        lastAppliedMonthYear: `${new Date().getFullYear()}-${new Date().getMonth() + 1}`
      };
      setIncomes([...incomes.filter(i => i.isRecurring), carryOverIncome]);
    }
    setIsResetModalOpen(false);
    setIsSkipped(false);
    setCurrentView('dashboard');
  };

  if (isDetectingRegion) {
    return (
      <div className="fixed inset-0 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 space-y-4">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
        <p className="text-slate-500 font-bold text-center">
          {isRtl ? 'جاري الكشف عن منطقتك وتخصيص العملة واللغة...' : 'Detecting your region and setting currency & language...'}
        </p>
      </div>
    );
  }

  if (!isSetupComplete) {
    return <Onboarding onComplete={handleSetupComplete} language={language} currency={settings.currency} />;
  }

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: Home },
    { id: 'income', label: t.income, icon: Wallet },
    { id: 'expenses', label: t.expenses, icon: Receipt },
    { id: 'goals', label: t.goals, icon: Target },
    { id: 'savings', label: t.savings, icon: Landmark },
  ];

  const renderContent = () => {
    if (limitReached && !isPro) {
      return <SubscriptionView onSubscribe={handleSubscribe} onSkip={() => setIsSkipped(true)} language={language} />;
    }

    if (currentView.startsWith('settings')) {
      return <SettingsView 
        language={language} 
        setLanguage={setLanguage} 
        theme={theme} 
        setTheme={setTheme} 
        settings={settings} 
        setSettings={setSettings}
        activeSubView={currentView}
        onNavigate={handleNavigate}
        isPro={isPro}
        transactionCount={transactionCount}
        limit={TRANSACTION_LIMIT}
      />;
    }

    switch (currentView) {
      case 'dashboard': return <Dashboard stats={stats} incomes={incomes} expenses={expenses} goals={sortedGoals} onNavigate={handleNavigate} language={language} currency={settings.currency} settings={settings} />;
      case 'income': return <IncomeView incomes={incomes} onAddIncome={addIncome} onDeleteIncome={deleteIncome} autoOpen={shouldOpenAddForm} onFormClose={handleFormClose} language={language} currency={settings.currency} />;
      case 'expenses': return <ExpenseView expenses={expenses} onAddExpense={addExpense} onDeleteExpense={deleteExpense} autoOpen={shouldOpenAddForm} onFormClose={handleFormClose} language={language} currency={settings.currency} />;
      case 'goals': return <GoalsView goals={sortedGoals} incomes={incomes} expenses={expenses} onAddGoal={addGoal} onDeleteGoal={deleteGoal} onUpdateProgress={(id, amt) => setGoals(goals.map(g => g.id === id ? { ...g, savedAmount: g.savedAmount + amt } : g))} onReorder={reorderGoal} autoOpen={shouldOpenAddForm} onFormClose={handleFormClose} language={language} currency={settings.currency} isPro={isPro} onNavigate={handleNavigate} />;
      case 'savings': return <SavingsView stats={stats} goals={sortedGoals} onAddSaving={addSaving} language={language} autoOpen={shouldOpenAddForm} onFormClose={handleFormClose} currency={settings.currency} />;
      case 'history': 
        if (!isPro) {
          handleNavigate('subscription');
          return null;
        }
        return <HistoryView records={historyRecords} onDeleteRecord={deleteHistoryRecord} language={language} currency={settings.currency} />;
      case 'subscription': return <SubscriptionView onSubscribe={handleSubscribe} onSkip={() => handleNavigate('dashboard')} language={language} />;
      default: return null;
    }
  };

  return (
    <div className={`flex flex-col h-screen overflow-hidden font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="px-6 pt-6 pb-2 flex justify-between items-center z-40">
        <div className="flex items-center gap-2">
           <button 
            onClick={() => {
              if (isPro) {
                handleResetClick();
              } else {
                alert(isRtl ? "هذه الميزة متوفرة في النسخة المدفوعة فقط." : "This feature is only available in the paid version.");
                handleNavigate('subscription');
              }
            }} 
            className={`px-4 py-2.5 rounded-2xl shadow-sm border flex items-center gap-2 active:scale-90 transition-all relative ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-emerald-400' : 'bg-white border-slate-100 text-emerald-600'}`}
           >
             <Save size={18} /> <span className="text-xs font-bold">{t.reset_period}</span>
             {!isPro && <Crown size={10} className="absolute -top-1 -right-1 text-amber-500" />}
           </button>
           <button 
            onClick={() => {
              if (isPro) {
                currentView === 'history' ? window.history.back() : handleNavigate('history');
              } else {
                alert(isRtl ? "هذه الميزة متوفرة في النسخة المدفوعة فقط." : "This feature is only available in the paid version.");
                handleNavigate('subscription');
              }
            }} 
            className={`p-2.5 rounded-2xl shadow-sm border active:scale-90 transition-all relative ${currentView === 'history' ? (theme === 'dark' ? 'bg-emerald-900/20 border-emerald-800 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-600') : (theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-100 text-slate-600')}`}
           >
             <HistoryIcon size={20} />
             {!isPro && <Crown size={10} className="absolute -top-1 -right-1 text-amber-500" />}
           </button>
        </div>
        <div className="flex items-center gap-2">
           {isPro ? (
             <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-3 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase">
               <Crown size={14} /> {isRtl ? 'برو' : 'Pro'}
             </div>
           ) : (
             <button 
               onClick={() => handleNavigate('subscription')}
               className="bg-slate-100 dark:bg-slate-800 text-slate-400 px-3 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase hover:bg-emerald-50 hover:text-emerald-600 transition-all active:scale-95"
             >
               <Crown size={14} /> {isRtl ? 'ترقية' : 'Upgrade'}
             </button>
           )}
           <button onClick={() => currentView.startsWith('settings') ? window.history.back() : handleNavigate('settings')} className={`p-2.5 rounded-2xl shadow-sm border active:scale-90 transition-all ${currentView.startsWith('settings') ? (theme === 'dark' ? 'bg-emerald-900/20 border-emerald-800 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-600') : (theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-white border-slate-100 text-slate-600')}`}>
             <SettingsIcon size={22} />
           </button>
        </div>
      </header>

      {isResetModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl space-y-6">
            <div className="text-center">
               <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-full flex items-center justify-center mb-4 mx-auto"><CheckCircle2 size={32} /></div>
               <h3 className="text-xl font-black">{isRtl ? 'تم الحفظ!' : 'Saved!'}</h3>
               <p className="text-sm text-slate-400 font-bold mt-2">{t.confirm_reset}</p>
            </div>
            <div className="space-y-3">
              <button onClick={() => confirmReset('full')} className="w-full flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-800 rounded-2xl transition-all"><div className="flex items-center gap-3"><RotateCcw size={18} className="text-rose-600" /><span className="text-sm font-black text-rose-600">{t.reset_option_full}</span></div></button>
              <button onClick={() => confirmReset('totals')} className="w-full flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-2xl transition-all"><div className="flex items-center gap-3"><Zap size={18} className="text-emerald-600" /><span className="text-sm font-black text-emerald-600">{t.reset_option_totals}</span></div></button>
              <button onClick={() => confirmReset('keep')} className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl transition-all"><div className="flex items-center gap-3"><CheckCircle2 size={18} className="text-slate-400" /><span className="text-sm font-black text-slate-600 dark:text-slate-300">{t.reset_option_keep}</span></div></button>
            </div>
            <button onClick={() => setIsResetModalOpen(false)} className="w-full py-3 text-slate-400 font-bold text-sm">{t.cancel}</button>
          </div>
        </div>
      )}

      {isFabMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex flex-col justify-end items-end p-6 pb-40 animate-in fade-in duration-300">
          <div className="flex flex-col gap-4 items-end">
            {['dashboard', 'income', 'history'].includes(currentView) && <button onClick={() => handleNavigate('income', true)} className="flex items-center gap-3 bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-xl"><span className="font-bold">{t.add_income}</span><div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center"><ArrowUpRight size={20}/></div></button>}
            {['dashboard', 'expenses', 'history'].includes(currentView) && <button onClick={() => handleNavigate('expenses', true)} className="flex items-center gap-3 bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-xl"><span className="font-bold">{t.add_expense}</span><div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center"><ArrowDownLeft size={20}/></div></button>}
            {['dashboard', 'goals', 'history'].includes(currentView) && <button onClick={() => handleNavigate('goals', true)} className="flex items-center gap-3 bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-xl"><span className="font-bold">{t.add_goal}</span><div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Flag size={20}/></div></button>}
            {['dashboard', 'savings', 'history'].includes(currentView) && <button onClick={() => handleNavigate('savings', true)} className="flex items-center gap-3 bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-xl"><span className="font-bold">{isRtl ? 'إضافة ادخار' : 'Add Saving'}</span><div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center"><Coins size={20}/></div></button>}
          </div>
          <div className="absolute inset-0 -z-10" onClick={() => setIsFabMenuOpen(false)}></div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto pb-36 px-4"><div className="max-w-md mx-auto">{renderContent()}</div></main>

      {!limitReached || isPro ? (
        <nav className={`fixed bottom-0 left-0 right-0 border-t px-6 pt-4 pb-8 flex justify-between items-center z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] transition-colors ${theme === 'dark' ? 'bg-slate-900/90 border-slate-800 backdrop-blur-xl' : 'bg-white/90 border-slate-100 backdrop-blur-xl'}`}>
          {navItems.map((item) => (
            <button key={item.id} onClick={() => handleNavigate(item.id as AppView)} className={`flex flex-col items-center gap-1.5 transition-all ${currentView === item.id ? 'text-emerald-500' : 'text-slate-500'}`}>
              <item.icon size={22} strokeWidth={currentView === item.id ? 2.5 : 2} />
              <span className={`text-[10px] font-bold ${currentView === item.id ? 'opacity-100 text-emerald-500' : 'opacity-60'}`}>{item.label}</span>
            </button>
          ))}
        </nav>
      ) : null}

      {showFab && <button onClick={handleFabClick} className={`fixed bottom-28 ${isRtl ? 'left-6' : 'right-6'} w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center z-[60] active:scale-95 transition-all duration-300 ${isFabMenuOpen ? 'bg-slate-800 dark:bg-slate-700 rotate-45' : 'bg-emerald-600 dark:bg-emerald-500'} text-white`}>{isFabMenuOpen ? <X size={28} /> : <Plus size={28} />}</button>}
    </div>
  );
};

export default App;
