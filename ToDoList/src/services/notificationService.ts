import notifee, {
  AuthorizationStatus,
  TimestampTrigger,
  TriggerType,
  Notification,
  AndroidImportance,
  AndroidNotificationSetting,
} from '@notifee/react-native';
import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class NotificationService {
  private static instance: NotificationService;
  private channelId = 'todo-reminder-channel';
  private STORAGE_KEY = 'SCHEDULED_NOTIFICATIONS';

  private constructor() {
    this.init();
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /** 初始化: 创建 Android Channel */
  private async init() {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: this.channelId,
        name: 'Todo Reminders',
        description: 'Notifications for todo reminders',
        importance: AndroidImportance.HIGH, // HIGH Importance
        sound: 'default',
      });
    }
  }

  /** 请求权限 */
  async requestPermissions(): Promise<boolean> {
    const settings = await notifee.requestPermission();
    return (
      settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
      settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
    );
  }

  /** 检查权限 */
  async checkPermissions(): Promise<boolean> {
    const settings = await notifee.getNotificationSettings();
      if (settings.android.alarm !== AndroidNotificationSetting.ENABLED) {
        await notifee.openAlarmPermissionSettings();
      }
    return (
      settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
      settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
    );
  }

  /** 计划通知 */
  async scheduleNotification(
    id: string,
    title: string,
    message: string,
    date: Date,
    data?: any
  ) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: date.getTime(),
      alarmManager: true,
    };
    console.log(trigger);

    // await notifee.displayNotification({
    //   title: 'Yesterday\'s Screen Time Summary',
    //   body: `xxxxx`,
    //   android: {
    //     channelId: this.channelId,
    //     importance: AndroidImportance.HIGH,
    //   },
    // });

    
    await notifee.createTriggerNotification(
      {
        id,
        title,
        body: message,
        android: {
          channelId: this.channelId,
        },
        data,
      },
      trigger
    );

    console.log('done')

    // 保存到本地存储
    await this.saveScheduledNotification({
      id,
      title,
      message,
      date: date.toISOString(),
      data,
    });
  }

  /** 取消某个通知 */
  async cancelNotification(id: string) {
    await notifee.cancelNotification(id);
    await this.removeScheduledNotification(id);
  }

  /** 取消所有通知 */
  async cancelAllNotifications() {
    await notifee.cancelAllNotifications();
    await AsyncStorage.removeItem(this.STORAGE_KEY);
  }

  /** 获取已计划通知（Notifee 不提供 API，只能从本地存储拿） */
  async getScheduledNotifications(): Promise<any[]> {
    const result = await AsyncStorage.getItem(this.STORAGE_KEY);
    return result ? JSON.parse(result) : [];
  }

  // --- Storage Helpers ---

  private async saveScheduledNotification(notification: any) {
    const list = await this.getScheduledNotifications();
    list.push(notification);
    await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
  }

  private async removeScheduledNotification(id: string) {
    const list = await this.getScheduledNotifications();
    const newList = list.filter((n) => n.id !== id);
    await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(newList));
  }
}

export default NotificationService.getInstance();
