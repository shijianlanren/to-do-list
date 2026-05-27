import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StoredUser } from '../utils/storage';

type AddListScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onBack: () => void;
  onSuccess: () => void;
};

const COLORS = [
  { name: 'Blue', value: '#007AFF' },
  { name: 'Brown', value: '#A2845E' },
  { name: 'Orange', value: '#FF9500' },
  { name: 'Green', value: '#34C759' },
  { name: 'Teal', value: '#5AC8FA' },
  { name: 'Red', value: '#FF3B30' },
  { name: 'Purple', value: '#AF52DE' },
];

const ICONS = [
  '📋',
  '📥',
  '💪',
  '🧘',
  '🏃',
  '⚾',
  '🏀',
  '🎾',
  '🏆',
  '📖',
  '🔖',
  '🎁',
  '🎂',
  '👜',
  '🎓',
  '✨',
  '✏️',
  '⚠️',
  '📄',
  '⚗️',
  '✂️',
  '📁',
  '🏅',
  '☕',
  '💊',
  '🧠',
  '🏠',
  '🏢',
  '🏛️',
  '💻',
  '🎵',
  '🎮',
  '🐟',
  '🚗',
  '🏈',
  '🚚',
  '✈️',
  '🚂',
  '🚲',
  '⛵',
  '☀️',
];

export function AddListScreen({
  user,
  backendBaseUrl,
  onBack,
  onSuccess,
}: AddListScreenProps) {
  const [listName, setListName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0].value);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[1]);

  const handleCreate = async () => {
    if (!user?.id || !listName.trim()) {
      Alert.alert('Error', 'Please enter a list name');
      return;
    }
    try {
      const response = await fetch(`${backendBaseUrl}/api/lists/user/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: listName.trim(),
          icon: selectedIcon,
          color: selectedColor,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to create list');
        return;
      }

      Alert.alert('Success', 'List created successfully');
      onSuccess();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <View style={styles.backIcon}>
            <Text style={styles.backIconText}>⬇</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add List</Text>
        <TouchableOpacity
          onPress={handleCreate}
          style={styles.confirmButton}
          disabled={!listName.trim()}>
          <Text
            style={[
              styles.confirmButtonText,
              !listName.trim() && styles.confirmButtonTextDisabled,
            ]}>
            ✓
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.listDetailsCard}>
          <View style={styles.iconPreview}>
            <View
              style={[
                styles.iconPreviewContainer,
                { backgroundColor: selectedColor + '20' },
              ]}>
              <Text style={styles.iconPreviewText}>{selectedIcon}</Text>
            </View>
          </View>

          <TextInput
            style={styles.nameInput}
            placeholder="List Name"
            placeholderTextColor="#999"
            value={listName}
            onChangeText={setListName}
            autoFocus
          />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>List Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color.value}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: color.value },
                    selectedColor === color.value && styles.colorCircleSelected,
                  ]}
                  onPress={() => setSelectedColor(color.value)}>
                  {selectedColor === color.value && (
                    <View style={styles.colorSelectedIndicator} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>List Icon</Text>
            <View style={styles.iconGrid}>
              {ICONS.map((icon, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.iconItem,
                    selectedIcon === icon && styles.iconItemSelected,
                  ]}
                  onPress={() => setSelectedIcon(icon)}>
                  <Text style={styles.iconText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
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
  backIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f7fa',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  backIconText: {
    fontSize: 20,
    color: '#007AFF',
    transform: [{ rotate: '90deg' }],
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 20,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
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
  listDetailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconPreview: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconPreviewContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPreviewText: {
    fontSize: 40,
  },
  nameInput: {
    height: 48,
    backgroundColor: '#f5f7fa',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 17,
    color: '#1a1a1a',
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorCircleSelected: {
    borderColor: '#007AFF',
  },
  colorSelectedIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  iconItem: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
  },
  iconItemSelected: {
    backgroundColor: '#007AFF20',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  iconText: {
    fontSize: 28,
  },
});

