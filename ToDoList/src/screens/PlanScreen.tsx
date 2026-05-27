import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StoredUser } from '../utils/storage';
import notificationService from '../services/notificationService';
import dailyNotificationService from '../services/dailyNotificationService';
import { EditReminderScreen } from './EditReminderScreen';

type Reminder = {
  id: number;
  userId: number;
  title: string;
  description?: string;
  reminderTime: string;
  isCompleted: boolean;
  priority?: number;
  notificationId?: string;
  createdAt: string;
  updatedAt: string;
};

type UserSettings = {
  id: number;
  userId: number;
  dailyNotificationEnabled: boolean;
  dailyNotificationTime: string;
  updatedAt: string;
};

type TodoItem = {
  id: number;
  listId: number;
  userId: number;
  title: string;
  description?: string;
  isCompleted: boolean;
  dueDate?: string;
  priority?: number;
};

type PlanScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
};

export function PlanScreen({ user, backendBaseUrl }: PlanScreenProps) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [_settings, setSettings] = useState<UserSettings | null>(null);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditReminder, setShowEditReminder] = useState(false);
  const [showTodoSelector, setShowTodoSelector] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [todos, setTodos] = useState<TodoItem[]>([]);

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDescription, setReminderDescription] = useState('');
  const [reminderTime, setReminderTime] = useState(new Date());
  const [reminderPriority, setReminderPriority] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [dailyNotificationEnabled, setDailyNotificationEnabled] = useState(true);
  const [dailyNotificationTime, setDailyNotificationTime] = useState('08:00');
  const [showTimePickerForSettings, setShowTimePickerForSettings] = useState(false);

  const fetchReminders = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/reminders/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setReminders(data);
      }
    } catch (e: any) {
      console.error('Error fetching reminders:', e);
    }
  }, [user?.id, backendBaseUrl]);

  const fetchUpcomingReminders = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/reminders/user/${user.id}/upcoming`,
      );
      if (response.ok) {
        const data = await response.json();
        setUpcomingReminders(data);
      }
    } catch (e: any) {
      console.error('Error fetching upcoming reminders:', e);
    }
  }, [user?.id, backendBaseUrl]);

  const fetchSettings = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/settings/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
        setDailyNotificationEnabled(data.dailyNotificationEnabled);
        const timeStr = data.dailyNotificationTime || '08:00:00';
        setDailyNotificationTime(timeStr.substring(0, 5));
      }
    } catch (e: any) {
      console.error('Error fetching settings:', e);
    }
  }, [user?.id, backendBaseUrl]);

  const fetchTodos = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/todos/all/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        const activeTodos = data.filter((todo: TodoItem) => !todo.isCompleted);
        setTodos(activeTodos);
      }
    } catch (e: any) {
      console.error('Error fetching todos:', e);
    }
  }, [user?.id, backendBaseUrl]);

  useEffect(() => {
    fetchReminders();
    fetchUpcomingReminders();
    fetchSettings();
    fetchTodos();
  }, [fetchReminders, fetchUpcomingReminders, fetchSettings, fetchTodos]);

  const handleCreateReminder = async () => {
    if (!user?.id || !reminderTitle.trim()) {
      Alert.alert('Error', 'Please enter a reminder title');
      return;
    }

    const year = reminderTime.getFullYear();
    const month = String(reminderTime.getMonth() + 1).padStart(2, '0');
    const day = String(reminderTime.getDate()).padStart(2, '0');
    const hours = String(reminderTime.getHours()).padStart(2, '0');
    const minutes = String(reminderTime.getMinutes()).padStart(2, '0');
    const reminderTimeStr = `${year}-${month}-${day} ${hours}:${minutes}`;

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/reminders/user/${user.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: reminderTitle.trim(),
            description: reminderDescription.trim() || null,
            reminderTime: reminderTimeStr,
            priority: reminderPriority,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to create reminder');
        return;
      }

      const created = await response.json();
      
      notificationService.scheduleNotification(
        `reminder_${created.id}`,
        created.title,
        created.description || 'Reminder',
        new Date(created.reminderTime),
        { reminderId: created.id },
      );

      Alert.alert('Success', 'Reminder created successfully');
      setReminderTitle('');
      setReminderDescription('');
      setReminderTime(new Date());
      setReminderPriority(0);
      setShowAddReminder(false);
      fetchReminders();
      fetchUpcomingReminders();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleToggleComplete = async (reminder: Reminder) => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/reminders/${reminder.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            isCompleted: !reminder.isCompleted,
          }),
        },
      );

      if (response.ok) {
        if (!reminder.isCompleted && reminder.notificationId) {
          notificationService.cancelNotification(`reminder_${reminder.id}`);
        }
        fetchReminders();
        fetchUpcomingReminders();
      } else {
        Alert.alert('Error', 'Failed to update reminder');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleDeleteReminder = async (reminderId: number) => {
    if (!user?.id) return;
    Alert.alert('Delete Reminder', 'Are you sure you want to delete this reminder?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(
              `${backendBaseUrl}/api/reminders/${reminderId}/user/${user.id}`,
              {
                method: 'DELETE',
              },
            );

            if (response.ok) {
              notificationService.cancelNotification(`reminder_${reminderId}`);
              fetchReminders();
              fetchUpcomingReminders();
            } else {
              Alert.alert('Error', 'Failed to delete reminder');
            }
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Network error');
          }
        },
      },
    ]);
  };

  const handleCreateFromTodo = async (todo: TodoItem) => {
    if (!user?.id) return;
    
    setReminderTitle(todo.title);
    setReminderDescription(todo.description || '');
    setReminderPriority(todo.priority || 0);
    if (todo.dueDate) {
      setReminderTime(new Date(todo.dueDate));
    }
    setShowTodoSelector(false);
    setShowAddReminder(true);
  };

  const handleUpdateSettings = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/settings/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dailyNotificationEnabled: dailyNotificationEnabled,
            dailyNotificationTime: dailyNotificationTime + ':00',
          }),
        },
      );

      if (response.ok) {
        Alert.alert('Success', 'Settings updated successfully');
        setShowSettings(false);
        fetchSettings();
        await dailyNotificationService.scheduleDailyNotification(
          backendBaseUrl,
          user.id,
          dailyNotificationEnabled,
          dailyNotificationTime,
        );
      } else {
        Alert.alert('Error', 'Failed to update settings');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const formatDateTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hours = date.getHours();
      const minutes = date.getMinutes();
      return `${month}月${day}日 ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } catch {
      return dateStr;
    }
  };

  const getPriorityLabel = (priority?: number) => {
    if (!priority) return 'Normal';
    if (priority === 3) return 'High';
    if (priority === 2) return 'Medium';
    if (priority === 1) return 'Low';
    return 'Normal';
  };

  const getPriorityColor = (priority?: number) => {
    if (!priority) return '#9ca3af';
    if (priority === 3) return '#dc2626';
    if (priority === 2) return '#f59e0b';
    if (priority === 1) return '#6b7280';
    return '#9ca3af';
  };

  const activeReminders = reminders.filter((r) => !r.isCompleted);
  const completedReminders = reminders.filter((r) => r.isCompleted);

  if (showEditReminder && editingReminder) {
    return (
      <EditReminderScreen
        user={user}
        backendBaseUrl={backendBaseUrl}
        reminder={editingReminder}
        onBack={() => {
          setShowEditReminder(false);
          setEditingReminder(null);
        }}
        onSuccess={() => {
          setShowEditReminder(false);
          setEditingReminder(null);
          fetchReminders();
          fetchUpcomingReminders();
        }}
      />
    );
  }

  if (showTodoSelector) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setShowTodoSelector(false)}
            style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Todo</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}>
          {todos.length === 0 ? (
            <Text style={styles.emptyText}>No active todos available</Text>
          ) : (
            todos.map((todo) => (
              <TouchableOpacity
                key={todo.id}
                style={styles.todoItem}
                onPress={() => handleCreateFromTodo(todo)}
                activeOpacity={0.7}>
                <View style={styles.todoContent}>
                  <Text style={styles.todoTitle}>{todo.title}</Text>
                  {todo.description && (
                    <Text style={styles.todoDescription}>{todo.description}</Text>
                  )}
                  {todo.dueDate && (
                    <Text style={styles.todoDate}>
                      Due: {new Date(todo.dueDate).toLocaleString()}
                    </Text>
                  )}
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    );
  }

  if (showAddReminder) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setShowAddReminder(false)}
            style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Reminder</Text>
          <TouchableOpacity
            onPress={handleCreateReminder}
            style={styles.confirmButton}
            disabled={!reminderTitle.trim()}>
            <Text
              style={[
                styles.confirmButtonText,
                !reminderTitle.trim() && styles.confirmButtonTextDisabled,
              ]}>
              ✓
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          <TextInput
            style={styles.input}
            placeholder="Reminder Title"
            placeholderTextColor="#999"
            value={reminderTitle}
            onChangeText={setReminderTitle}
            autoFocus
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description (optional)"
            placeholderTextColor="#999"
            value={reminderDescription}
            onChangeText={setReminderDescription}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>
              Date: {reminderTime.toLocaleDateString()}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowTimePicker(true)}>
            <Text style={styles.dateButtonText}>
              Time: {reminderTime.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={reminderTime}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setReminderTime(selectedDate);
                }
              }}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={reminderTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowTimePicker(Platform.OS === 'ios');
                if (selectedTime) {
                  setReminderTime(selectedTime);
                }
              }}
            />
          )}

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Priority</Text>
            <View style={styles.priorityContainer}>
              {[
                { value: 0, label: 'Normal' },
                { value: 1, label: 'Low' },
                { value: 2, label: 'Medium' },
                { value: 3, label: 'High' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.priorityButton,
                    reminderPriority === item.value && styles.priorityButtonSelected,
                    reminderPriority === 3 && reminderPriority === item.value && { backgroundColor: '#dc2626' },
                    reminderPriority === 2 && reminderPriority === item.value && { backgroundColor: '#f59e0b' },
                    reminderPriority === 1 && reminderPriority === item.value && { backgroundColor: '#6b7280' },
                    reminderPriority === 0 && reminderPriority === item.value && { backgroundColor: '#9ca3af' },
                  ]}
                  onPress={() => setReminderPriority(item.value)}>
                  <Text
                    style={[
                      styles.priorityButtonText,
                      reminderPriority === item.value && styles.priorityButtonTextSelected,
                    ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (showSettings) {
    const [timeHours, timeMinutes] = dailyNotificationTime.split(':');
    const timeDate = new Date();
    timeDate.setHours(parseInt(timeHours, 10));
    timeDate.setMinutes(parseInt(timeMinutes, 10));

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => setShowSettings(false)}
            style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <TouchableOpacity onPress={handleUpdateSettings} style={styles.confirmButton}>
            <Text style={styles.confirmButtonText}>✓</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Daily Notification</Text>
            <Switch
              value={dailyNotificationEnabled}
              onValueChange={setDailyNotificationEnabled}
            />
          </View>
          {dailyNotificationEnabled && (
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowTimePickerForSettings(true)}>
              <Text style={styles.dateButtonText}>
                Notification Time: {dailyNotificationTime}
              </Text>
            </TouchableOpacity>
          )}

          {showTimePickerForSettings && (
            <DateTimePicker
              value={timeDate}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowTimePickerForSettings(Platform.OS === 'ios');
                if (selectedTime) {
                  const h = selectedTime.getHours().toString().padStart(2, '0');
                  const m = selectedTime.getMinutes().toString().padStart(2, '0');
                  setDailyNotificationTime(`${h}:${m}`);
                }
              }}
            />
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Plan</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => setShowSettings(true)}
            style={styles.iconButton}>
            <Text style={styles.iconButtonText}>⚙️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setReminderTitle('');
              setReminderDescription('');
              setReminderTime(new Date());
              setReminderPriority(0);
              setShowAddReminder(true);
            }}
            style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              fetchTodos();
              setShowTodoSelector(true);
            }}
            style={styles.addButton}>
            <Text style={styles.addButtonText}>📋</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        {upcomingReminders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming (24h)</Text>
            {upcomingReminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <TouchableOpacity
                  style={styles.reminderLeft}
                  onPress={() => handleToggleComplete(reminder)}>
                  <View
                    style={[
                      styles.checkbox,
                      reminder.isCompleted && styles.checkboxChecked,
                    ]}>
                    {reminder.isCompleted && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={styles.reminderContent}>
                    <View style={styles.reminderTitleRow}>
                      <Text
                        style={[
                          styles.reminderTitle,
                          reminder.isCompleted && styles.reminderTitleCompleted,
                        ]}>
                        {reminder.title}
                      </Text>
                      {reminder.priority !== undefined && reminder.priority > 0 && (
                        <View
                          style={[
                            styles.priorityBadge,
                            {
                              backgroundColor: getPriorityColor(reminder.priority) + '20',
                              borderColor: getPriorityColor(reminder.priority),
                            },
                          ]}>
                          <Text
                            style={[
                              styles.priorityBadgeText,
                              { color: getPriorityColor(reminder.priority) },
                            ]}>
                            {getPriorityLabel(reminder.priority)}
                          </Text>
                        </View>
                      )}
                    </View>
                    {reminder.description && (
                      <Text style={styles.reminderDescription}>
                        {reminder.description}
                      </Text>
                    )}
                    <Text style={styles.reminderTime}>
                      {formatDateTime(reminder.reminderTime)}
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.reminderRight}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditingReminder(reminder);
                      setShowEditReminder(true);
                    }}
                    style={styles.editButton}>
                    <Text style={styles.editButtonText}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteReminder(reminder.id)}
                    style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Reminders</Text>
          {activeReminders.length > 0 ? (
            activeReminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <TouchableOpacity
                  style={styles.reminderLeft}
                  onPress={() => handleToggleComplete(reminder)}>
                  <View style={styles.checkbox}>
                    {reminder.isCompleted && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={styles.reminderContent}>
                    <Text style={styles.reminderTitle}>{reminder.title}</Text>
                    {reminder.description && (
                      <Text style={styles.reminderDescription}>
                        {reminder.description}
                      </Text>
                    )}
                    <Text style={styles.reminderTime}>
                      {formatDateTime(reminder.reminderTime)}
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.reminderRight}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditingReminder(reminder);
                      setShowEditReminder(true);
                    }}
                    style={styles.editButton}>
                    <Text style={styles.editButtonText}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteReminder(reminder.id)}
                    style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No active reminders</Text>
          )}
        </View>

        {completedReminders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed</Text>
            {completedReminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <TouchableOpacity
                  style={styles.reminderLeft}
                  onPress={() => handleToggleComplete(reminder)}>
                  <View style={[styles.checkbox, styles.checkboxChecked]}>
                    <Text style={styles.checkmark}>✓</Text>
                  </View>
                  <View style={styles.reminderContent}>
                    <Text style={[styles.reminderTitle, styles.reminderTitleCompleted]}>
                      {reminder.title}
                    </Text>
                    {reminder.description && (
                      <Text style={styles.reminderDescription}>
                        {reminder.description}
                      </Text>
                    )}
                    <Text style={styles.reminderTime}>
                      {formatDateTime(reminder.reminderTime)}
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.reminderRight}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditingReminder(reminder);
                      setShowEditReminder(true);
                    }}
                    style={styles.editButton}>
                    <Text style={styles.editButtonText}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteReminder(reminder.id)}
                    style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  placeholder: {
    width: 44,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    fontSize: 20,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '600',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
  },
  confirmButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    fontSize: 24,
    color: '#007AFF',
    fontWeight: '600',
  },
  confirmButtonTextDisabled: {
    color: '#ccc',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  input: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  dateButton: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  dateButtonText: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  reminderTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
  },
  priorityBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  reminderDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  reminderTime: {
    fontSize: 12,
    color: '#999',
  },
  reminderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f5f7fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '600',
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f5f7fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 20,
    color: '#FF3B30',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  todoContent: {
    flex: 1,
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  todoDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  todoDate: {
    fontSize: 12,
    color: '#999',
  },
  arrow: {
    fontSize: 20,
    color: '#999',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  settingLabel: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityButtonSelected: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  priorityButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  priorityButtonTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
});

