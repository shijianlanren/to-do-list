import React, { useCallback, useEffect, useState } from 'react';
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

type Tag = {
  id: number;
  userId: number;
  name: string;
  color: string;
};

type TagManageScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onBack: () => void;
  onRefresh?: () => void;
};

const COLORS = [
  '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#5AC8FA',
  '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#FF6B9D',
  '#C7C7CC', '#8E8E93', '#A2845E', '#32D74B', '#64D2FF',
];

export function TagManageScreen({
  user,
  backendBaseUrl,
  onBack,
  onRefresh,
}: TagManageScreenProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [tagName, setTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [loading, setLoading] = useState(true);

  const fetchTags = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const response = await fetch(
        `${backendBaseUrl}/api/tags/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        setTags(data);
      }
    } catch (e: any) {
      console.error('Error fetching tags:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.id, backendBaseUrl]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const handleCreate = async () => {
    if (!user?.id || !tagName.trim()) {
      Alert.alert('Error', 'Please enter a tag name');
      return;
    }

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/tags/user/${user.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: tagName.trim(),
            color: selectedColor,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to create tag');
        return;
      }

      setTagName('');
      setSelectedColor(COLORS[0]);
      fetchTags();
      if (onRefresh) {
        onRefresh();
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleUpdate = async () => {
    if (!user?.id || !editingTag || !tagName.trim()) {
      return;
    }

    try {
      const response = await fetch(
        `${backendBaseUrl}/api/tags/${editingTag.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: tagName.trim(),
            color: selectedColor,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        Alert.alert('Error', text || 'Failed to update tag');
        return;
      }

      setEditingTag(null);
      setTagName('');
      setSelectedColor(COLORS[0]);
      fetchTags();
      if (onRefresh) {
        onRefresh();
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleDelete = async (tag: Tag) => {
    if (!user?.id) return;

    Alert.alert(
      'Delete Tag',
      `Are you sure you want to delete "${tag.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `${backendBaseUrl}/api/tags/${tag.id}/user/${user.id}`,
                {
                  method: 'DELETE',
                },
              );

              if (!response.ok) {
                const text = await response.text();
                Alert.alert('Error', text || 'Failed to delete tag');
                return;
              }

              fetchTags();
              if (onRefresh) {
                onRefresh();
              }
            } catch (e: any) {
              Alert.alert('Error', e?.message || 'Network error');
            }
          },
        },
      ],
    );
  };

  const startEdit = (tag: Tag) => {
    setEditingTag(tag);
    setTagName(tag.name);
    setSelectedColor(tag.color);
  };

  const cancelEdit = () => {
    setEditingTag(null);
    setTagName('');
    setSelectedColor(COLORS[0]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Tags</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>
            {editingTag ? 'Edit Tag' : 'Create Tag'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tag name"
            placeholderTextColor="#999"
            value={tagName}
            onChangeText={setTagName}
          />
          <Text style={styles.colorLabel}>Tag Color</Text>
          <View style={styles.colorRow}>
            {COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorCircle,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorCircleSelected,
                ]}
                onPress={() => setSelectedColor(color)}
              />
            ))}
          </View>
          <View style={styles.buttonRow}>
            {editingTag && (
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={cancelEdit}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={editingTag ? handleUpdate : handleCreate}>
              <Text style={styles.submitButtonText}>
                {editingTag ? 'Update' : 'Create'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tagsSection}>
          <Text style={styles.sectionTitle}>My Tags</Text>
          {loading ? (
            <Text style={styles.loadingText}>Loading...</Text>
          ) : tags.length === 0 ? (
            <Text style={styles.emptyText}>No tags yet</Text>
          ) : (
            tags.map((tag) => (
              <View key={tag.id} style={styles.tagItem}>
                <View style={[styles.tagColor, { backgroundColor: tag.color }]} />
                <Text style={styles.tagName}>{tag.name}</Text>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => startEdit(tag)}>
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(tag)}>
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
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
  backButton: {
    width: 40,
  },
  backButtonText: {
    fontSize: 24,
    color: '#1a1a1a',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  formSection: {
    marginBottom: 32,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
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
    marginBottom: 16,
  },
  colorLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  colorCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleSelected: {
    borderColor: '#1a1a1a',
    borderWidth: 3,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  submitButton: {
    backgroundColor: '#007AFF',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  tagsSection: {
    marginBottom: 32,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    marginBottom: 12,
  },
  tagColor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
  },
  tagName: {
    flex: 1,
    fontSize: 17,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    marginRight: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FF3B30',
    borderRadius: 6,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
});

