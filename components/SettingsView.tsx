import React from 'react';
import { 
  Bell, 
  Shield, 
  Globe, 
  Moon, 
  Sun, 
  Coins, 
  Target, 
  Lock, 
  Database,
  ChevronRight,
  ArrowLeft,
  ChevronDown,
  Info,
  Crown,
  UserCheck
} from 'lucide-react';
import { Language, Theme, AppSettings, AppView } from '../types';
import { translations } from '../translations';
import { requestNotificationPermission, sendNotification } from '../services/notificationService';

interface SettingsViewProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  activeSubView: AppView;
  onNavigate: (view: AppView) => void;
  isPro: boolean;
  transactionCount: number;
  limit: number;
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  language, setLanguage, theme, setTheme, settings, setSettings, activeSubView, onNavigate, isPro, transactionCount, limit 
}) => {
  const t = translations[language] || translations['en'];
  const isRtl = language === 'ar' || language === 'ur';

  const updateSettings = (path: string, value: any) => {
    const keys = path.split('.');
    setSettings((prev: any) => {
      const next = { ...prev };
      let current = next;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleTestNotification = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      sendNotification(
        isRtl ? "✅ الإشعارات مفعلة" : "✅ Notifications Active",
        isRtl ? "هذا إشعار تجريبي للتأكد من وصول التنبيهات في وقتها." : "This is a test notification to ensure alerts arrive on time."
      );
    } else {
      alert(isRtl ? "يرجى تفعيل إذن الإشعارات من إعدادات المتصفح." : "Please enable notification permissions in your browser settings.");
    }
  };

  const currencies = [
    'DZD', 'USD', 'EUR', 'GBP', 'SAR', 'AED', 
    'EGP', 'QAR', 'KWD', 'JPY', 'CNY', 'TRY', 
    'MAD', 'TND', 'BHD', 'OMR', 'JOD', 'CAD',
    'AUD', 'CHF', 'INR', 'RUB', 'BRL', 'MXN', 'IDR',
    'ZAR', 'PLN', 'SEK', 'NOK', 'SGD', 'MYR', 'BDT', 'PKR', 'KES'
  ];

  const languages: { code: Language; name: string }[] = [
    { code: 'ar', name: 'العربية' },
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'tr', name: 'Türkçe' },
    { code: 'ru', name: 'Русский' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'zh', name: '中文 (简体)' },
    { code: 'uk', name: 'Українська' },
    { code: 'fa', name: 'فارسی' },
    { code: 'ur', name: 'اردو' },
    { code: 'ja', name: '日本語' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'id', name: 'Bahasa Indonesia' },
    { code: 'sw', name: 'Kiswahili' }
  ];

  const SubViewHeader = ({ title }: { title: string }) => (
    <div className="flex items-center gap-4 mb-8">
      <button 
        onClick={() => window.history.back()}
        className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-slate-500 active:scale-95 transition-all"
      >
        <ArrowLeft size={20} className={isRtl ? 'rotate-180' : ''} />
      </button>
      <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">{title}</h1>
    </div>
  );

  if (activeSubView === 'settings_savings') {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-28">
        <SubViewHeader title={t.savings_settings} />
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
          <div>
            <div className="flex justify-between mb-4">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.default_rate}</span>
              <span className="text-sm font-black text-emerald-600">{settings.savings.defaultRate}%</span>
            </div>
            <input 
              type="range" min="0" max="100" step="5"
              value={settings.savings.defaultRate}
              onChange={(e) => updateSettings('savings.defaultRate', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
               <span className="text-sm font-bold block text-slate-800 dark:text-slate-100">{t.auto_save}</span>
               <p className="text-[10px] text-slate-400 font-medium">{isRtl ? 'خصم تلقائي من الراتب عند الإدخال' : 'Automatic deduction'}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={settings.savings.autoSave} onChange={(e) => updateSettings('savings.autoSave', e.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </label>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{t.savings_priority}</span>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => updateSettings('savings.priority', 'before')}
                className={`py-4 rounded-2xl text-xs font-bold border transition-all ${settings.savings.priority === 'before' ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/20' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-slate-400'}`}
              >
                {t.before_expenses}
              </button>
              <button 
                onClick={() => updateSettings('savings.priority', 'after')}
                className={`py-4 rounded-2xl text-xs font-bold border transition-all ${settings.savings.priority === 'after' ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/20' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-700 text-slate-400'}`}
              >
                {t.after_expenses}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-50 dark:border-slate-800 space-y-6">
             <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.emergency_fund_active}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={settings.savings.emergencyFundEnabled} onChange={(e) => updateSettings('savings.emergencyFundEnabled', e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
             </div>
             {settings.savings.emergencyFundEnabled && (
                <div className="animate-in slide-in-from-top-4 duration-300">
                  <div className="flex justify-between mb-4">
                    <span className="text-xs font-bold text-slate-400">{t.emergency_fund_rate}</span>
                    <span className="text-xs font-black text-blue-600">{settings.savings.emergencyFundRate}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="50" step="1"
                    value={settings.savings.emergencyFundRate}
                    onChange={(e) => updateSettings('savings.emergencyFundRate', parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
             )}
          </div>
        </div>
      </div>
    );
  }

  if (activeSubView === 'settings_notifications') {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-28">
        <SubViewHeader title={t.notifications_settings} />
        
        <div className="bg-emerald-50 dark:bg-emerald-900/10 p-5 rounded-3xl border border-emerald-100 dark:border-emerald-800 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-800 text-emerald-600 rounded-xl flex items-center justify-center">
               <Info size={20} />
             </div>
             <div>
                <p className="text-xs font-black text-emerald-800 dark:text-emerald-400">{isRtl ? 'حالة الإشعارات' : 'Notification Status'}</p>
                <p className="text-[10px] text-emerald-600/70 font-bold uppercase">{typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'Not Supported'}</p>
             </div>
          </div>
          <button 
            onClick={handleTestNotification}
            className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black rounded-xl shadow-sm active:scale-95 transition-all"
          >
            {isRtl ? 'اختبار الإشعار' : 'Test Alert'}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
          {[
            { key: 'expenseReminder', label: t.expense_reminder, desc: isRtl ? 'تذكير عند عدم تسجيل مصاريفك' : 'Log reminder' },
            { key: 'budgetAlert', label: t.budget_alert, desc: isRtl ? 'تنبيه عند اقتراب تجاوز الميزانية' : 'Budget warning' },
            { key: 'savingsReminder', label: t.savings_reminder, desc: isRtl ? 'تشجيع على الادخار الدوري' : 'Save reminder' },
            { key: 'goalProgress', label: t.goal_progress, desc: isRtl ? 'إشعار عند الوصول لمحطات مهمة' : 'Goal updates' },
            { key: 'eomAlert', label: t.eom_alert, desc: isRtl ? 'ملخص الأداء نهاية كل شهر' : 'Month summary' },
            { key: 'incomeReceived', label: t.income_received, desc: isRtl ? 'تأكيد عند إضافة أي دخل' : 'Income received' },
          ].map((item) => (
            <div key={item.key} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block">{item.label}</span>
                  <p className="text-[10px] text-slate-400 font-medium">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={(settings.notifications as any)[item.key]} 
                    onChange={async (e) => {
                      const val = e.target.checked;
                      if (val && item.key === 'expenseReminder') {
                        const granted = await requestNotificationPermission();
                        if (!granted) {
                          alert(isRtl ? "يرجى تفعيل إذن الإشعارات من إعدادات المتصفح لتلقي التذكيرات." : "Please enable notification permissions in your browser settings to receive reminders.");
                          return;
                        }
                      }
                      updateSettings(`notifications.${item.key}`, val);
                    }} 
                    className="sr-only peer" 
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:bg-rose-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                </label>
              </div>
              
              {item.key === 'expenseReminder' && settings.notifications.expenseReminder && (
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isRtl ? 'وقت التذكير' : 'Reminder Time'}</span>
                  <input 
                    type="time" 
                    value={settings.notifications.reminderTime}
                    onChange={(e) => updateSettings('notifications.reminderTime', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold outline-none text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Info size={14} />
            {isRtl ? 'لماذا لا تصلني الإشعارات؟' : 'Why am I not receiving alerts?'}
          </h4>
          <ul className="text-[10px] text-slate-500 dark:text-slate-400 font-bold space-y-2 list-disc list-inside">
            <li>{isRtl ? 'تأكد من منح الإذن للمتصفح (اضغط على زر الاختبار أعلاه)' : 'Ensure browser permission is granted (use test button above)'}</li>
            <li>{isRtl ? 'بعض المتصفحات تعطل الإشعارات في وضع التصفح الخفي' : 'Some browsers disable notifications in Incognito mode'}</li>
            <li>{isRtl ? 'على الهواتف، قد تحتاج لإضافة التطبيق للشاشة الرئيسية (PWA)' : 'On mobile, you may need to add the app to Home Screen (PWA)'}</li>
            <li>{isRtl ? 'تأكد من عدم تفعيل وضع "عدم الإزعاج" في جهازك' : 'Check if "Do Not Disturb" mode is active on your device'}</li>
          </ul>
        </div>
      </div>
    );
  }

  if (activeSubView === 'settings_security') {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-28">
        <SubViewHeader title={t.security} />
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400">
                <Lock size={24} />
              </div>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.lock_app}</span>
            </div>
            <select 
              value={settings.security.lockType}
              onChange={(e) => updateSettings('security.lockType', e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-xs font-bold outline-none text-slate-900 dark:text-slate-100"
            >
              <option value="none" className="dark:bg-slate-800">{t.none}</option>
              <option value="pin" className="dark:bg-slate-800">{t.pin}</option>
              <option value="fingerprint" className="dark:bg-slate-800">{t.fingerprint}</option>
            </select>
          </div>

          <div className="pt-8 border-t border-slate-50 dark:border-slate-800">
             <div className="flex items-center justify-between p-6 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-3xl border border-emerald-100/50 dark:border-emerald-800/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <Database size={24} />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 block">{t.backup}</span>
                    <p className="text-[10px] text-emerald-600/60 dark:text-emerald-400/50 font-bold uppercase">{isRtl ? 'يتم الحفظ تلقائياً' : 'Always Synced'}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={settings.security.backupEnabled} onChange={(e) => updateSettings('security.backupEnabled', e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
             </div>
             <p className="text-[10px] text-slate-400 font-bold px-4 mt-4 text-center">
               {isRtl ? 'بياناتك مشفرة ومؤمنة في جهازك السحابي الخاص' : 'Encrypted cloud backup'}
             </p>
          </div>
        </div>
      </div>
    );
  }

  // --- Main Menu ---

  const MenuItem = ({ icon: Icon, label, onClick, color = 'slate' }: any) => (
    <button 
      onClick={onClick}
      className="w-full p-5 flex items-center justify-between bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm active:bg-slate-50 dark:active:bg-slate-800 transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600 dark:text-${color}-400 group-active:scale-90 transition-transform`}>
          <Icon size={24} />
        </div>
        <span className="font-bold text-slate-800 dark:text-slate-100">{label}</span>
      </div>
      <ChevronRight size={18} className={`text-slate-300 ${isRtl ? 'rotate-180' : ''}`} />
    </button>
  );

  const usagePercent = Math.min((transactionCount / limit) * 100, 100);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-28">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100">{t.settings}</h1>
        <p className="text-xs text-slate-400 font-black uppercase tracking-[0.2em] mt-1">GoalWise v3.0</p>
      </div>

      {/* Account Type Section */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{t.account_type}</h3>
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isPro ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}>
                {isPro ? <Crown size={24} /> : <UserCheck size={24} />}
              </div>
              <span className="font-black text-slate-800 dark:text-slate-100">
                {isPro ? t.pro_account : t.free_account}
              </span>
            </div>
            {!isPro && (
               <button 
                onClick={() => onNavigate('subscription')}
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black rounded-xl"
               >
                 {t.upgrade_pro}
               </button>
            )}
          </div>

          {!isPro && (
            <div className="pt-4 border-t border-slate-50 dark:border-slate-800 space-y-3">
               <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-slate-400">
                 <span>{t.usage_limit}</span>
                 <span className={usagePercent > 80 ? 'text-rose-500' : 'text-emerald-500'}>
                   {transactionCount} / {limit} {t.transactions_used}
                 </span>
               </div>
               <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                 <div 
                  className={`h-full transition-all duration-1000 ${usagePercent > 80 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${usagePercent}%` }}
                 />
               </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories Menu */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{t.general}</h3>
        <div className="space-y-3">
          <MenuItem icon={Target} label={t.savings_settings} color="emerald" onClick={() => onNavigate('settings_savings')} />
          <MenuItem icon={Bell} label={t.notifications_settings} color="rose" onClick={() => onNavigate('settings_notifications')} />
          <MenuItem icon={Shield} label={t.security} color="blue" onClick={() => onNavigate('settings_security')} />
        </div>
      </section>

      {/* Appearance & Language */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{isRtl ? 'التفضيلات الشخصية' : 'Preferences'}</h3>
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center">
                <Coins size={24} />
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-100">{t.currency}</span>
            </div>
            <div className="relative">
              <select 
                value={settings.currency}
                onChange={(e) => updateSettings('currency', e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-none rounded-2xl pl-5 pr-10 py-3 text-sm font-black outline-none appearance-none text-slate-900 dark:text-slate-100"
              >
                {currencies.map(c => <option key={c} value={c} className="dark:bg-slate-800">{c}</option>)}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown size={16} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center">
                <Globe size={24} />
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-100">{t.language}</span>
            </div>
            <div className="relative">
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-slate-50 dark:bg-slate-800 border-none rounded-2xl pl-5 pr-10 py-3 text-sm font-black outline-none appearance-none text-slate-900 dark:text-slate-100"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code} className="dark:bg-slate-800">
                    {lang.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown size={16} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-amber-900/20 text-amber-500' : 'bg-amber-50 text-amber-500'}`}>
                {theme === 'dark' ? <Moon size={24} /> : <Sun size={24} />}
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-100">{t.appearance}</span>
            </div>
            <div className="flex bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl">
              <button onClick={() => setTheme('light')} className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${theme === 'light' ? 'bg-white dark:bg-slate-700 shadow-md text-emerald-600' : 'text-slate-400'}`}>{t.light_mode}</button>
              <button onClick={() => setTheme('dark')} className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${theme === 'dark' ? 'bg-white dark:bg-slate-700 shadow-md text-emerald-600' : 'text-slate-400'}`}>{t.dark_mode}</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsView;