import React, { useState } from 'react';
import { Home, Wallet, Receipt, Target, ArrowRight, ArrowLeft, CheckCircle2, Coins } from 'lucide-react';
import { Language } from '../types';

interface OnboardingProps {
  onComplete: (startingBalance: number) => void;
  language: Language;
  currency: string;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, language, currency }) => {
  const [step, setStep] = useState(0);
  const [balance, setBalance] = useState('');
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';

  const slides = [
    {
      title: isRtl ? 'مرحباً بك في GoalWise' : 'Welcome to GoalWise',
      description: isRtl ? 'لوحة تحكم ذكية لمراقبة رصيدك المتاح، دخلك ومصروفاتك في مكان واحد.' : 'A smart dashboard to monitor your available balance, income, and expenses in one place.',
      icon: Home,
      color: 'bg-emerald-500'
    },
    {
      title: isRtl ? 'إدارة الدخل الذكي' : 'Smart Income Management',
      description: isRtl ? 'حدد يوم استلام الراتب، وسيقوم التطبيق بإضافته تلقائياً كل شهر.' : 'Set your payday, and the app will automatically add it every month.',
      icon: Wallet,
      color: 'bg-blue-500'
    },
    {
      title: isRtl ? 'تتبع دقيق للمصاريف' : 'Precise Expense Tracking',
      description: isRtl ? 'صنف مصاريفك حسب الأهمية (ضروري، ثانوي، ترفيه) للتحكم في ميزانيتك.' : 'Categorize your expenses by necessity (Mandatory, Secondary, Luxury) to control your budget.',
      icon: Receipt,
      color: 'bg-rose-500'
    },
    {
      title: isRtl ? 'تحقيق الأهداف المالية' : 'Achieve Financial Goals',
      description: isRtl ? 'أنشئ أهدافاً، وخصص مبالغ ادخارية شهرية للوصول لأحلامك بمساعدة الذكاء الاصطناعي.' : 'Create goals and allocate monthly savings to reach your dreams with AI assistance.',
      icon: Target,
      color: 'bg-amber-500'
    }
  ];

  const handleNext = () => {
    if (step < slides.length) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(parseFloat(balance) || 0);
  };

  return (
    <div className="fixed inset-0 bg-white dark:bg-slate-950 z-[200] flex flex-col items-center justify-center p-6 transition-all duration-500" dir={isRtl ? 'rtl' : 'ltr'}>
      {step < slides.length ? (
        <div className="w-full max-w-sm space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className={`w-24 h-24 ${slides[step].color} text-white rounded-[2rem] shadow-2xl flex items-center justify-center animate-pulse`}>
              {/* Fix: Use React.createElement to dynamically render the component reference to avoid JSX name errors */}
              {React.createElement(slides[step].icon, { size: 48 })}
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl font-black text-slate-900 dark:text-white">{slides[step].title}</h1>
              <p className="text-slate-400 dark:text-slate-500 font-bold leading-relaxed">{slides[step].description}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6">
            <div className="flex gap-2">
              {slides.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-slate-900 dark:bg-white' : 'w-2 bg-slate-200 dark:bg-slate-800'}`} />
              ))}
            </div>
            
            <div className="flex w-full gap-3">
              {step > 0 && (
                <button onClick={handleBack} className="flex-1 py-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 text-slate-400 font-black flex items-center justify-center gap-2 active:scale-95 transition-all">
                  <ArrowLeft size={20} className={isRtl ? 'rotate-180' : ''} />
                  {isRtl ? 'السابق' : 'Back'}
                </button>
              )}
              <button onClick={handleNext} className="flex-[2] bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-[2rem] font-black flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl">
                {step === slides.length - 1 ? (isRtl ? 'ابدأ الآن' : 'Get Started') : (isRtl ? 'التالي' : 'Next')}
                <ArrowRight size={20} className={isRtl ? 'rotate-180' : ''} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-8 animate-in zoom-in-95 fade-in duration-500">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center">
              <Coins size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">{isRtl ? 'رأس المال الافتتاحي' : 'Starting Capital'}</h2>
              <p className="text-sm text-slate-400 font-bold">{isRtl ? 'أدخل المبلغ الموجود في محفظتك أو حسابك البنكي حالياً للبدء' : 'Enter the amount in your wallet or bank account to begin'}</p>
            </div>
          </div>

          <form onSubmit={handleStart} className="space-y-8">
            <div className="relative">
               <input 
                autoFocus
                type="number"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="0.00"
                className="w-full text-5xl font-black bg-transparent text-center text-slate-900 dark:text-white outline-none border-b-4 border-slate-100 dark:border-slate-800 focus:border-emerald-500 pb-4 transition-all placeholder:text-slate-100 dark:placeholder:text-slate-800"
              />
              <span className="absolute bottom-6 right-0 text-xl font-black text-slate-300">{currency}</span>
            </div>

            <button type="submit" className="w-full bg-emerald-600 text-white py-5 rounded-[2.5rem] font-black flex items-center justify-center gap-3 shadow-2xl shadow-emerald-100 dark:shadow-none active:scale-95 transition-all">
              <CheckCircle2 size={24} />
              {isRtl ? 'تأكيد ودخول التطبيق' : 'Confirm & Start App'}
            </button>
          </form>
          
          <button onClick={() => onComplete(0)} className="w-full py-2 text-slate-300 dark:text-slate-600 text-sm font-bold">
            {isRtl ? 'تخطي، سأضيف الدخل لاحقاً' : 'Skip, I will add income later'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Onboarding;