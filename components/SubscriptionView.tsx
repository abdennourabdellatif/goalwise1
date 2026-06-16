import React, { useState } from 'react';
import { Crown, CheckCircle2, Rocket } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface SubscriptionViewProps {
  onSubscribe: () => void;
  onSkip?: () => void;
  language: Language;
}

const STRIPE_PUBLISHABLE_KEY =
  'pk_test_51T4p60CxXi6MuS6N4epS3pdjz71LNFg02G58UGJHNDg67795snOmlkNOG4S7YDbluavoTSg9ABgvHUx6l1Dicji400Fk6bxO1h';

const STRIPE_PRODUCT_IDS = {
  monthly: 'prod_U3dOncTdN65iHm',
  yearly: 'prod_U3dPEEI4eSFB6s',
} as const;

const SubscriptionView: React.FC<SubscriptionViewProps> = ({ onSubscribe, onSkip, language }) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [isLoading, setIsLoading] = useState(false);

  const handleStripeSubscribe = async () => {
    if (isLoading) return;

    setIsLoading(true);

    const productId = STRIPE_PRODUCT_IDS[selectedPlan];

    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          plan: selectedPlan,
          stripePublishableKey: STRIPE_PUBLISHABLE_KEY,
          successUrl: `${window.location.origin}/?stripe=success`,
          cancelUrl: `${window.location.origin}/?stripe=cancel`,
        }),
      });

      if (!res.ok) {
        throw new Error(`Stripe session creation failed (${res.status})`);
      }

      const data = (await res.json()) as { url?: string };

      if (!data.url) {
        throw new Error('Stripe checkout URL missing from server response');
      }

      window.location.href = data.url;
      return;
    } catch (error) {
      console.error('Stripe checkout unavailable, applying local subscribe fallback:', error);
      // Keep existing app behavior if backend endpoint is not ready yet.
      onSubscribe();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center p-6 space-y-8 animate-in fade-in zoom-in-95 duration-700 pb-12">
      <div className="relative mt-4">
        <div className="absolute -inset-4 bg-amber-500/20 blur-2xl rounded-full animate-pulse"></div>
        <div className="w-20 h-20 bg-gradient-to-tr from-amber-600 to-amber-400 text-white rounded-[2rem] shadow-2xl flex items-center justify-center relative">
          <Crown size={40} />
        </div>
      </div>

      <div className="text-center space-y-2">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t.trial_ended}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-bold leading-relaxed max-w-xs mx-auto">
          {t.subscription_desc}
        </p>
      </div>

      {/* Pricing Plans */}
      <div className="w-full max-w-sm flex flex-col gap-4">
        <button
          onClick={() => setSelectedPlan('monthly')}
          className={`relative p-5 rounded-[2rem] border-2 transition-all flex flex-col gap-1 items-start text-right ${
            selectedPlan === 'monthly'
              ? 'bg-white dark:bg-slate-900 border-emerald-500 shadow-lg'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800'
          }`}
        >
          <div className="flex justify-between items-center w-full">
            <span className={`text-sm font-black ${selectedPlan === 'monthly' ? 'text-emerald-600' : 'text-slate-500'}`}>
              {t.monthly_plan}
            </span>
            {selectedPlan === 'monthly' && <CheckCircle2 size={18} className="text-emerald-500" />}
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white">{t.monthly_price}</span>
        </button>

        <button
          onClick={() => setSelectedPlan('yearly')}
          className={`relative p-5 rounded-[2rem] border-2 transition-all flex flex-col gap-1 items-start text-right ${
            selectedPlan === 'yearly'
              ? 'bg-white dark:bg-slate-900 border-amber-500 shadow-xl'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800'
          }`}
        >
          <div className="absolute -top-3 left-6 px-3 py-1 bg-amber-500 text-white text-[9px] font-black rounded-full uppercase tracking-widest shadow-lg">
            {t.best_value}
          </div>
          <div className="flex justify-between items-center w-full">
            <span className={`text-sm font-black ${selectedPlan === 'yearly' ? 'text-amber-600' : 'text-slate-500'}`}>
              {t.yearly_plan}
            </span>
            <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-600 px-2 py-0.5 rounded-full font-black">
              {t.save_percentage}
            </span>
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white">{t.yearly_price}</span>
          {selectedPlan === 'yearly' && (
            <div className="absolute top-5 left-5 text-amber-500">
              <Rocket size={20} />
            </div>
          )}
        </button>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <button
          onClick={handleStripeSubscribe}
          disabled={isLoading}
          className={`w-full py-5 rounded-[2.5rem] font-black flex items-center justify-center gap-3 shadow-2xl active:scale-95 transition-all ${
            selectedPlan === 'yearly' ? 'bg-amber-500 text-white' : 'bg-slate-900 dark:bg-emerald-600 text-white'
          } ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          <CheckCircle2 size={24} />
          {isLoading ? (isRtl ? 'جارٍ التحويل...' : 'Redirecting...') : t.subscribe_now}
        </button>
        {onSkip && (
          <button
            onClick={onSkip}
            className="w-full py-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-black text-xs uppercase tracking-widest transition-colors"
          >
            {isRtl ? 'تخطي الآن' : 'Skip for now'}
          </button>
        )}
        <p className="text-[10px] text-slate-400 text-center font-bold uppercase tracking-widest">
          {isRtl ? 'يمكنك الإلغاء في أي وقت من إعدادات المتجر' : 'Cancel anytime from store settings'}
        </p>
      </div>
    </div>
  );
};

export default SubscriptionView;
