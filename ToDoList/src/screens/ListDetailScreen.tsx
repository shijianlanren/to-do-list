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

type TodoItem = {
  id: number;
  listId: number;
  userId: number;
  title: string;
  description?: string;
  isCompleted: boolean;
  isStarred?: boolean;
  priority: number;
  dueDate?: string;
  completedAt?: string;
  createdAt: string;
  tags?: Tag[];
};

type ListDetailScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  listId: number;
  listName: string;
  listIcon: string;
  listColor: string;
  isSystemDefault?: boolean;
  onBack: () => void;
  onAddTodo: () => void;
  onEditTodo?: (todo: TodoItem) => void;
  onDelete?: () => void;
  refreshTrigger?: number;
};

export function ListDetailScreen({
  user,
  backendBaseUrl,
  listId,
  listName,
  listIcon,
  listColor,
  isSystemDefault = false,
  onBack,
  onAddTodo,
  onEditTodo,
  onDelete,
  refreshTrigger,
}: ListDetailScreenProps) {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTodos = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      let url = '';
      if (listId === -1) {
        url = `${backendBaseUrl}/api/todos/all/user/${user.id}`;
      } else if (listId === -2) {
        url = `${backendBaseUrl}/api/todos/completed/user/${user.id}`;
      } else {
        url = `${backendBaseUrl}/api/todos/list/${listId}/user/${user.id}`;
      }
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        const todosWithTags = await Promise.all(
          data.map(async (todo: TodoItem) => {
            const tagsResponse = await fetch(
              `${backendBaseUrl}/api/tags/todo/${todo.id}`,
            );
            if (tagsResponse.ok) {
              const tags = await tagsResponse.json();
              return { ...todo, tags };
            }
            return todo;
          }),
        );
        setTodos(todosWithTags);
        setFilteredTodos(todosWithTags);
      }
    } catch (e: any) {
      console.error('Error fetching todos:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.id, listId, backendBaseUrl]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos, refreshTrigger]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredTodos(todos);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const filtered = todos.filter((todo) => {
      const titleMatch = todo.title.toLowerCase().includes(query);
      const descriptionMatch = todo.description?.toLowerCase().includes(query) || false;
      const tagMatch = todo.tags?.some((tag) => tag.name.toLowerCase().includes(query)) || false;
      return titleMatch || descriptionMatch || tagMatch;
    });
    setFilteredTodos(filtered);
  }, [searchQuery, todos]);

  const handleToggleComplete = async (todo: TodoItem) => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/todos/${todo.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            isCompleted: !todo.isCompleted,
          }),
        },
      );

      if (response.ok) {
        fetchTodos();
      } else {
        Alert.alert('Error', 'Failed to update todo');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleToggleStar = async (todo: TodoItem) => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/todos/${todo.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            isStarred: !todo.isStarred,
          }),
        },
      );

      if (response.ok) {
        fetchTodos();
      } else {
        Alert.alert('Error', 'Failed to update todo');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Network error');
    }
  };

  const handleDelete = async (todoId: number) => {
    if (!user?.id) return;
    Alert.alert('Delete Todo', 'Are you sure you want to delete this todo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(
              `${backendBaseUrl}/api/todos/${todoId}/user/${user.id}`,
              {
                method: 'DELETE',
              },
            );

            if (response.ok) {
              fetchTodos();
            } else {
              Alert.alert('Error', 'Failed to delete todo');
            }
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Network error');
          }
        },
      },
    ]);
  };

  const renderIcon = (icon: string) => {
    const isEmoji = /[\u{1F300}-\u{1F9FF}]/u.test(icon);
    if (isEmoji) {
      return <Text style={styles.iconEmoji}>{icon}</Text>;
    }
    return (
      <Text style={styles.iconText}>
        {icon === 'inbox'
          ? '📥'
          : icon === 'megaphone'
          ? '📢'
          : icon === 'building'
          ? '🏢'
          : icon === 'book'
          ? '📖'
          : icon === 'film'
          ? '🎬'
          : icon === 'cart'
          ? '🛒'
          : '📁'}
      </Text>
    );
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hours = date.getHours();
      const minutes = date.getMinutes();
      if (hours === 0 && minutes === 0) {
        return `${month}月${day}日`;
      }
      return `${month}月${day}日 ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } catch {
      return '';
    }
  };

  const getPriorityLabel = (priority: number) => {
    if (priority === 3) return 'High';
    if (priority === 2) return 'Medium';
    if (priority === 1) return 'Low';
    return 'Normal';
  };

  const getPriorityColor = (priority: number) => {
    if (priority === 3) return '#dc2626';
    if (priority === 2) return '#f59e0b';
    if (priority === 1) return '#6b7280';
    return '#9ca3af';
  };

  const uncompletedTodos = filteredTodos.filter((t) => !t.isCompleted);
  const completedTodos = filteredTodos.filter((t) => t.isCompleted);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: listColor }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          {renderIcon(listIcon)}
          <Text style={styles.headerTitle}>{listName}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.headerCount}>
            {completedTodos.length}/{filteredTodos.length}
          </Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, description, or tag..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        {uncompletedTodos.length > 0 && (
          <View style={styles.section}>
            {uncompletedTodos.map((todo) => (
              <View key={todo.id} style={styles.todoItem}>
                <TouchableOpacity
                  style={styles.todoLeft}
                  onPress={() => handleToggleComplete(todo)}>
                  <View
                    style={[
                      styles.todoCircle,
                      { borderColor: listColor, borderWidth: 2 },
                    ]}>
                    {todo.isCompleted && (
                      <View
                        style={[
                          styles.todoCircleFilled,
                          { backgroundColor: listColor },
                        ]}>
                        <Text style={styles.checkmark}>✓</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.todoContent}>
                    <View style={styles.todoTitleRow}>
                      <Text style={styles.todoTitle}>{todo.title}</Text>
                      {todo.priority !== undefined && todo.priority > 0 && (
                        <View
                          style={[
                            styles.priorityBadge,
                            {
                              backgroundColor: getPriorityColor(todo.priority) + '20',
                              borderColor: getPriorityColor(todo.priority),
                            },
                          ]}>
                          <Text
                            style={[
                              styles.priorityBadgeText,
                              { color: getPriorityColor(todo.priority) },
                            ]}>
                            {getPriorityLabel(todo.priority)}
                          </Text>
                        </View>
                      )}
                    </View>
                    {todo.description && (
                      <Text style={styles.todoDescription}>
                        {todo.description}
                      </Text>
                    )}
                    {todo.tags && todo.tags.length > 0 && (
                      <View style={styles.tagsContainer}>
                        {todo.tags.map((tag) => (
                          <View
                            key={tag.id}
                            style={[
                              styles.tagChip,
                              { backgroundColor: tag.color + '20', borderColor: tag.color },
                            ]}>
                            <Text style={[styles.tagChipText, { color: tag.color }]}>
                              {tag.name}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {todo.dueDate && (
                      <Text style={styles.todoDate}>
                        {formatDate(todo.dueDate)}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
                <View style={styles.todoRight}>
                  <TouchableOpacity
                    onPress={() => handleToggleStar(todo)}
                    style={styles.starButton}
                    activeOpacity={0.7}>
                    <Text style={[
                      styles.starIcon,
                      todo.isStarred && styles.starIconActive
                    ]}>
                      ★
                    </Text>
                  </TouchableOpacity>
                  {onEditTodo && (
                    <TouchableOpacity
                      onPress={() => onEditTodo(todo)}
                      style={styles.editButton}>
                      <Text style={styles.editButtonText}>✎</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => handleDelete(todo.id)}
                    style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {completedTodos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed</Text>
            {completedTodos.map((todo) => (
              <View key={todo.id} style={styles.todoItem}>
                <TouchableOpacity
                  style={styles.todoLeft}
                  onPress={() => handleToggleComplete(todo)}>
                  <View
                    style={[
                      styles.todoCircle,
                      { backgroundColor: listColor },
                    ]}>
                    <Text style={styles.checkmark}>✓</Text>
                  </View>
                  <View style={styles.todoContent}>
                    <View style={styles.todoTitleRow}>
                      <Text style={[styles.todoTitle, styles.todoTitleCompleted]}>
                        {todo.title}
                      </Text>
                      {todo.priority !== undefined && todo.priority > 0 && (
                        <View
                          style={[
                            styles.priorityBadge,
                            {
                              backgroundColor: getPriorityColor(todo.priority) + '20',
                              borderColor: getPriorityColor(todo.priority),
                            },
                          ]}>
                          <Text
                            style={[
                              styles.priorityBadgeText,
                              { color: getPriorityColor(todo.priority) },
                            ]}>
                            {getPriorityLabel(todo.priority)}
                          </Text>
                        </View>
                      )}
                    </View>
                    {todo.description && (
                      <Text style={styles.todoDescription}>
                        {todo.description}
                      </Text>
                    )}
                    {todo.tags && todo.tags.length > 0 && (
                      <View style={styles.tagsContainer}>
                        {todo.tags.map((tag) => (
                          <View
                            key={tag.id}
                            style={[
                              styles.tagChip,
                              { backgroundColor: tag.color + '20', borderColor: tag.color },
                            ]}>
                            <Text style={[styles.tagChipText, { color: tag.color }]}>
                              {tag.name}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {todo.dueDate && (
                      <Text style={styles.todoDate}>
                        {formatDate(todo.dueDate)}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
                <View style={styles.todoRight}>
                  <TouchableOpacity
                    onPress={() => handleToggleStar(todo)}
                    style={styles.starButton}
                    activeOpacity={0.7}>
                    <Text style={[
                      styles.starIcon,
                      todo.isStarred && styles.starIconActive
                    ]}>
                      ★
                    </Text>
                  </TouchableOpacity>
                  {onEditTodo && (
                    <TouchableOpacity
                      onPress={() => onEditTodo(todo)}
                      style={styles.editButton}>
                      <Text style={styles.editButtonText}>✎</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => handleDelete(todo.id)}
                    style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {filteredTodos.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery.trim() ? 'No todos found' : 'No todos yet'}
            </Text>
            {!searchQuery.trim() && (
              <Text style={styles.emptySubtext}>
                Tap the button below to add your first todo
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {!isSystemDefault && onDelete && (
        <TouchableOpacity
          style={styles.deleteListButton}
          onPress={() => {
            Alert.alert(
              'Delete List',
              'Are you sure you want to delete this list? All todos in this list will be deleted.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    if (!user?.id) return;
                    try {
                      const response = await fetch(
                        `${backendBaseUrl}/api/lists/${listId}/user/${user.id}`,
                        {
                          method: 'DELETE',
                        },
                      );
                      if (response.ok) {
                        Alert.alert('Success', 'List deleted successfully');
                        onDelete();
                      } else {
                        const text = await response.text();
                        Alert.alert('Error', text || 'Failed to delete list');
                      }
                    } catch (e: any) {
                      Alert.alert('Error', e?.message || 'Network error');
                    }
                  },
                },
              ],
            );
          }}
          activeOpacity={0.8}>
          <Text style={styles.deleteListButtonText}>Delete List</Text>
        </TouchableOpacity>
      )}
      {listId !== -1 && listId !== -2 && (
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: listColor }]}
          onPress={onAddTodo}
          activeOpacity={0.8}>
          <Text style={styles.addButtonText}>+ Add Todo</Text>
        </TouchableOpacity>
      )}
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  iconText: {
    fontSize: 24,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  headerRight: {
    width: 44,
    alignItems: 'flex-end',
  },
  headerCount: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInput: {
    height: 40,
    backgroundColor: '#f5f7fa',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1a1a1a',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  todoLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  todoCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
    backgroundColor: '#fff',
  },
  todoCircleFilled: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  todoContent: {
    flex: 1,
  },
  todoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  todoTitle: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  todoTitleCompleted: {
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
  todoDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  todoDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  todoRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  starButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starIcon: {
    fontSize: 18,
    color: '#ccc',
  },
  starIconActive: {
    color: '#FFD700',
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
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 11,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  deleteListButton: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  deleteListButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    margin: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

