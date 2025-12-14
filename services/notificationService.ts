export const NotificationService = {
  requestPermission: async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      console.log("This browser does not support desktop notification");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  },

  send: (title: string, options?: NotificationOptions) => {
    if (Notification.permission === "granted") {
      new Notification(title, {
        icon: 'https://cdn-icons-png.flaticon.com/512/9329/9329260.png', // Generic checkmark icon
        badge: 'https://cdn-icons-png.flaticon.com/512/9329/9329260.png',
        ...options
      });
    }
  },

  checkDailyReminder: (
    targetTime: string, 
    lastRunDate: string | null
  ): boolean => {
    if (!targetTime) return false;
    
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    // If already ran today, don't run again
    if (lastRunDate === today) return false;

    const [hours, minutes] = targetTime.split(':').map(Number);
    const target = new Date();
    target.setHours(hours, minutes, 0, 0);

    // If current time is past target time (within a reasonable buffer, e.g., 5 mins)
    const diff = now.getTime() - target.getTime();
    
    // Trigger if it's time (within last 60 seconds to ensure we catch it)
    return diff >= 0 && diff < 60000;
  }
};