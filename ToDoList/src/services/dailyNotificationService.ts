import notificationService from './notificationService';
import { storage } from '../utils/storage';

class DailyNotificationService {
  private static instance: DailyNotificationService;
  private scheduled = false;

  static getInstance(): DailyNotificationService {
    if (!DailyNotificationService.instance) {
      DailyNotificationService.instance = new DailyNotificationService();
    }
    return DailyNotificationService.instance;
  }

  async scheduleDailyNotification(
    backendBaseUrl: string,
    userId: number,
    enabled: boolean,
    time: string,
  ) {
    if (!enabled) {
      notificationService.cancelNotification('daily_todo_notification');
      return;
    }

    const [hours, minutes] = time.split(':');
    const now = new Date();
    const notificationTime = new Date();
    notificationTime.setHours(parseInt(hours, 10));
    notificationTime.setMinutes(parseInt(minutes, 10));
    notificationTime.setSeconds(0);
    notificationTime.setMilliseconds(0);

    if (notificationTime <= now) {
      notificationTime.setDate(notificationTime.getDate() + 1);
    }

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/todos/all/user/${userId}`,
      );
      if (response.ok) {
        const todos = await response.json();
        const uncompletedTodos = todos.filter((todo: any) => !todo.isCompleted);
        const count = uncompletedTodos.length;

        if (count > 0) {
          notificationService.scheduleNotification(
            'daily_todo_notification',
            'Daily Todo Reminder',
            `You have ${count} uncompleted todo${count > 1 ? 's' : ''} today`,
            notificationTime,
            { type: 'daily', userId },
          );
        }
      }
    } catch (e) {
      console.error('Error scheduling daily notification:', e);
    }
  }

  async checkAndScheduleUpcomingReminders(
    backendBaseUrl: string,
    userId: number,
  ) {
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/reminders/user/${userId}/upcoming`,
      );
      if (response.ok) {
        const reminders = await response.json();
        reminders.forEach((reminder: any) => {
          const reminderTime = new Date(reminder.reminderTime);
          if (reminderTime > new Date() && !reminder.isCompleted) {
            notificationService.scheduleNotification(
              `reminder_${reminder.id}`,
              reminder.title,
              reminder.description || 'Reminder',
              reminderTime,
              { reminderId: reminder.id },
            );
          }
        });
      }
    } catch (e) {
      console.error('Error checking upcoming reminders:', e);
    }
  }

  async initialize(backendBaseUrl: string) {
    if (this.scheduled) return;
    
    const user = await storage.getUser();
    if (!user?.id) return;

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/settings/user/${user.id}`,
      );
      if (response.ok) {
        const settings = await response.json();
        if (settings.dailyNotificationEnabled) {
          const timeStr = settings.dailyNotificationTime || '08:00:00';
          await this.scheduleDailyNotification(
            backendBaseUrl,
            user.id,
            true,
            timeStr.substring(0, 5),
          );
        }
      }

      await this.checkAndScheduleUpcomingReminders(backendBaseUrl, user.id);
      this.scheduled = true;
    } catch (e) {
      console.error('Error initializing notifications:', e);
    }
  }
}

export default DailyNotificationService.getInstance();

