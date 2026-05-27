import React, { useCallback, useEffect, useState } from 'react';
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

type Tag = {
  id: number;
  userId: number;
  name: string;
  color: string;
};

type AddTodoScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  listId: number;
  listName: string;
  listColor: string;
  onBack: () => void;
  onSuccess: () => void;
};

export function AddTodoScreen({
  user,
  backendBaseUrl,
  listId,
  listName,
  listColor,
  onBack,
  onSuccess,
}: AddTodoScreenProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [priority, setPriority] = useState(0);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);

  const fetchTags = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/tags/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setTags(data);
      }
    } catch (e: any) {
      console.error('Error fetching tags:', e);
    }
  }, [user?.id, backendBaseUrl]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const handleCreate = async () => {
    if (!user?.id || !title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    let finalDueDate = '';
    if (dueDate) {
      const year = dueDate.getFullYear();
      const month = String(dueDate.getMonth() + 1).padStart(2, '0');
      const day = String(dueDate.getDate()).padStart(2, '0');
      const hours = String(dueDate.getHours()).padStart(2, '0');
      const minutes = String(dueDate.getMinutes()).padStart(2, '0');
      finalDueDate = `${year}-${month}-${day} ${hours}:${minutes}`;
    }

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/todos/list/${listId}/user/${user.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            priority: priority,
            dueDate: finalDueDate || null,
            tagIds: selectedTagIds.length > 0 ? selectedTagIds : null,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to create todo');
        return;
      }

      Alert.alert('Success', 'Todo created successfully');
      onSuccess();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: listColor }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Todo</Text>
        <TouchableOpacity
          onPress={handleCreate}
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
        <View style={styles.listInfo}>
          <Text style={styles.listInfoLabel}>List</Text>
          <Text style={[styles.listInfoValue, { color: listColor }]}>
            {listName}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter todo title"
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
            placeholder="Enter description (optional)"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Due Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>
              {dueDate
                ? `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')} ${String(dueDate.getHours()).padStart(2, '0')}:${String(dueDate.getMinutes()).padStart(2, '0')}`
                : 'Select date and time'}
            </Text>
          </TouchableOpacity>
          {dueDate && (
            <TouchableOpacity
              style={styles.clearDateButton}
              onPress={() => setDueDate(null)}>
              <Text style={styles.clearDateButtonText}>Clear</Text>
            </TouchableOpacity>
          )}
          {showDatePicker && (
            <DateTimePicker
              value={dueDate || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  if (dueDate) {
                    const newDate = new Date(selectedDate);
                    newDate.setHours(dueDate.getHours());
                    newDate.setMinutes(dueDate.getMinutes());
                    setDueDate(newDate);
                  } else {
                    setDueDate(selectedDate);
                  }
                  if (Platform.OS === 'android') {
                    setTimeout(() => setShowTimePicker(true), 100);
                  } else {
                    setShowTimePicker(true);
                  }
                }
              }}
            />
          )}
          {showTimePicker && Platform.OS === 'ios' && (
            <View style={styles.timePickerContainer}>
              <DateTimePicker
                value={dueDate || new Date()}
                mode="time"
                display="spinner"
                onChange={(event, selectedTime) => {
                  if (selectedTime && dueDate) {
                    const newDate = new Date(dueDate);
                    newDate.setHours(selectedTime.getHours());
                    newDate.setMinutes(selectedTime.getMinutes());
                    setDueDate(newDate);
                  }
                }}
              />
              <TouchableOpacity
                style={styles.timePickerDoneButton}
                onPress={() => setShowTimePicker(false)}>
                <Text style={styles.timePickerDoneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
          {showTimePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={dueDate || new Date()}
              mode="time"
              display="default"
              onChange={(event, selectedTime) => {
                setShowTimePicker(false);
                if (selectedTime && dueDate) {
                  const newDate = new Date(dueDate);
                  newDate.setHours(selectedTime.getHours());
                  newDate.setMinutes(selectedTime.getMinutes());
                  setDueDate(newDate);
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

        {tags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Tags</Text>
            <View style={styles.tagsContainer}>
              {tags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <TouchableOpacity
                    key={tag.id}
                    style={[
                      styles.tagChip,
                      { backgroundColor: tag.color + '20', borderColor: tag.color },
                      isSelected && { backgroundColor: tag.color },
                    ]}
                    onPress={() => {
                      if (isSelected) {
                        setSelectedTagIds(selectedTagIds.filter((id) => id !== tag.id));
                      } else {
                        setSelectedTagIds([...selectedTagIds, tag.id]);
                      }
                    }}>
                    <Text
                      style={[
                        styles.tagChipText,
                        { color: tag.color },
                        isSelected && styles.tagChipTextSelected,
                      ]}>
                      {tag.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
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
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  confirmButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    fontSize: 24,
    color: '#fff',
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
  listInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  listInfoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  listInfoValue: {
    fontSize: 18,
    fontWeight: '600',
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
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: {
    height: 120,
    paddingTop: 12,
    paddingBottom: 12,
  },
  dateButton: {
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  dateButtonText: {
    fontSize: 17,
    color: '#1a1a1a',
  },
  clearDateButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  clearDateButtonText: {
    fontSize: 14,
    color: '#FF3B30',
  },
  timePickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  timePickerDoneButton: {
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  timePickerDoneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tagChipTextSelected: {
    color: '#fff',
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

