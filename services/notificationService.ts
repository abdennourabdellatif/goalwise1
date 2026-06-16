import { AppSettings, Language } from "../types";
import { translations } from "../translations";

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  
  const permission = await Notification.requestPermission();
  return permission === "granted";
};

export const sendNotification = async (title: string, body: string, icon: string = "/favicon.ico") => {
  if (!("Notification" in window)) {
    console.warn("Notifications not supported in this browser");
    return;
  }

  if (Notification.permission !== "granted") {
    console.warn("Notification permission not granted");
    return;
  }

  try {
    // Try Service Worker first (required for many mobile browsers)
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.showNotification) {
        await registration.showNotification(title, {
          body,
          icon,
          badge: icon,
        });
        return;
      }
    }

    // Fallback to standard Notification API
    new Notification(title, {
      body,
      icon,
      badge: icon,
    });
  } catch (e) {
    console.error("Notification error:", e);
  }
};

export const checkAndNotify = (
  type: keyof AppSettings["notifications"],
  settings: AppSettings,
  language: Language,
  data: { title?: string, body?: string, customTitle?: string }
) => {
  if (!settings.notifications[type]) return;

  const t = translations[language];
  let finalTitle = data.customTitle || t.dashboard;
  let finalBody = data.body || "";

  sendNotification(finalTitle, finalBody);
};

// Logic for specialized alerts
export const triggerBudgetAlert = (expenses: number, income: number, settings: AppSettings, language: Language) => {
  if (!settings.notifications.budgetAlert || income <= 0) return;
  
  const percentage = (expenses / income) * 100;
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';

  if (percentage >= 80 && percentage < 100) {
    sendNotification(
      isRtl ? "⚠️ تنبيه الميزانية" : "⚠️ Budget Warning",
      isRtl ? "لقد استهلكت 80% من دخلك لهذا الشهر!" : "You've spent 80% of your income this month!"
    );
  } else if (percentage >= 100) {
    sendNotification(
      isRtl ? "🚨 عجز مالي" : "🚨 Budget Exceeded",
      isRtl ? "لقد تجاوزت مصروفاتك إجمالي دخلك!" : "Your expenses have exceeded your total income!"
    );
  }
};

export const triggerGoalReached = (goalTitle: string, language: Language) => {
  const isRtl = language === 'ar' || language === 'ur' || language === 'fa';
  sendNotification(
    isRtl ? "🎉 مبروك! تم تحقيق الهدف" : "🎉 Goal Achieved!",
    isRtl ? `لقد وفرت المبلغ الكامل لـ ${goalTitle}` : `You've saved the full amount for ${goalTitle}`
  );
};