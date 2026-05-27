import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StoredUser } from '../utils/storage';
import notificationService from '../services/notificationService';

type Reminder = {
  id: number;
  userId: number;
  title: string;
  description?: string;
  reminderTime: string;
  isCompleted: boolean;
  priority?: number;
  notificationId?: string;
};

type EditReminderScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  reminder: Reminder;
  onBack: () => void;
  onSuccess: () => void;
};

export function EditReminderScreen({
  user,
  backendBaseUrl,
  reminder,
  onBack,
  onSuccess,
}: EditReminderScreenProps) {
  const [title, setTitle] = useState(reminder.title);
  const [description, setDescription] = useState(reminder.description || '');
  const [priority, setPriority] = useState(reminder.priority || 0);
  const [reminderTime, setReminderTime] = useState(
    reminder.reminderTime ? new Date(reminder.reminderTime) : new Date(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleUpdate = async () => {
    if (!user?.id || !title.trim()) {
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
        `${backendBaseUrl}/api/reminders/${reminder.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            reminderTime: reminderTimeStr,
            priority: priority,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to update reminder');
        return;
      }

      const updated = await response.json();
      
      if (reminder.notificationId) {
        notificationService.cancelNotification(`reminder_${reminder.id}`);
      }
      
      notificationService.scheduleNotification(
        `reminder_${updated.id}`,
        updated.title,
        updated.description || 'Reminder',
        new Date(updated.reminderTime),
        { reminderId: updated.id },
      );

      Alert.alert('Success', 'Reminder updated successfully');
      onSuccess();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Reminder</Text>
        <TouchableOpacity
          onPress={handleUpdate}
          style={styles.confirmButton}
          disabled={!title.trim()}>
          <Text
            style={[
              styles.confirmButtonText,
              !title.trim() && styles.confirmButtonTextDisabled,
            ]}>
            ✓
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Reminder Title"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
            autoFocus
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description (optional)"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Reminder Time</Text>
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
        </View>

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
                  priority === item.value && styles.priorityButtonSelected,
                  priority === 3 && priority === item.value && { backgroundColor: '#dc2626' },
                  priority === 2 && priority === item.value && { backgroundColor: '#f59e0b' },
                  priority === 1 && priority === item.value && { backgroundColor: '#6b7280' },
                  priority === 0 && priority === item.value && { backgroundColor: '#9ca3af' },
                ]}
                onPress={() => setPriority(item.value)}>
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === item.value && styles.priorityButtonTextSelected,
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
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
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  input: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    paddingBottom: 12,
  },
  dateButton: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12,
  },
  dateButtonText: {
    fontSize: 17,
    color: '#1a1a1a',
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

