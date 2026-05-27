import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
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

type ListItem = {
  id: number;
  name: string;
  icon: string;
  color: string;
  userId: number | null;
  isSystemDefault: boolean;
  todos?: TodoItem[];
  completedCount?: number;
  totalCount?: number;
};

type HomeMainScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onAddTodo: (list: ListItem) => void;
  onListDetail: (list: ListItem) => void;
  onAnalytics: () => void;
  refreshTrigger?: number;
};

export function HomeMainScreen({
  user,
  backendBaseUrl,
  onAddTodo,
  onListDetail,
  onAnalytics,
  refreshTrigger,
}: HomeMainScreenProps) {
  const [lists, setLists] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchListsWithTodos = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const response = await fetch(
        `${backendBaseUrl}/api/lists/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        const listsWithTodos = await Promise.all(
          data.map(async (list: ListItem) => {
            const todosResponse = await fetch(
              `${backendBaseUrl}/api/todos/list/${list.id}/user/${user.id}`,
            );
            let todos: TodoItem[] = [];
            if (todosResponse.ok) {
              todos = await todosResponse.json();
              todos = await Promise.all(
                todos.map(async (todo: TodoItem) => {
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
            }
            const completedCount = todos.filter((t) => t.isCompleted).length;
            const totalCount = todos.length;
            const uncompletedTodos = todos
              .filter((t) => !t.isCompleted)
              .slice(0, 5);
            const completedTodos = todos
              .filter((t) => t.isCompleted)
              .slice(0, 2);
            return {
              ...list,
              todos: [...uncompletedTodos, ...completedTodos],
              completedCount,
              totalCount,
            };
          }),
        );
        setLists(listsWithTodos);
      }
    } catch (e: any) {
      console.error('Error fetching lists:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.id, backendBaseUrl]);

  useEffect(() => {
    if (user?.id) {
      fetchListsWithTodos();
    }
  }, [user?.id, fetchListsWithTodos, refreshTrigger]);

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

  const renderTodoItem = (todo: TodoItem, listColor: string) => {
    return (
      <View key={todo.id} style={styles.todoItem}>
        <View
          style={[
            styles.todoCircle,
            todo.isCompleted && { backgroundColor: listColor },
            !todo.isCompleted && { borderColor: listColor, borderWidth: 2 },
          ]}>
          {todo.isCompleted && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <View style={styles.todoContent}>
          <View style={styles.todoTitleRow}>
            <Text
              style={[
                styles.todoTitle,
                todo.isCompleted && styles.todoTitleCompleted,
              ]}>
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
            <Text style={styles.todoDescription}>{todo.description}</Text>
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
          <View style={styles.todoMeta}>
            {todo.dueDate && (
              <Text style={styles.todoDate}>{formatDate(todo.dueDate)}</Text>
            )}
          </View>
        </View>
        {todo.isStarred && (
          <Text style={styles.starIcon}>★</Text>
        )}
      </View>
    );
  };

  const renderListCard = (list: ListItem) => {
    return (
      <View
        key={list.id}
        style={[styles.listCard, { borderTopColor: list.color }]}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => onListDetail(list)}
          activeOpacity={0.7}>
          <View style={styles.cardHeaderLeft}>
            {renderIcon(list.icon)}
            <Text style={styles.cardTitle}>{list.name}</Text>
          </View>
          <Text style={styles.cardCount}>
            {list.completedCount || 0}/{list.totalCount || 0}
          </Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <View style={styles.cardContent}>
          {list.todos && list.todos.length > 0 ? (
            list.todos.map((todo) => renderTodoItem(todo, list.color))
          ) : (
            <Text style={styles.emptyTodos}>No todos yet</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.addTodoButton, { backgroundColor: list.color }]}
          onPress={() => onAddTodo(list)}
          activeOpacity={0.8}>
          <Text style={styles.addTodoButtonText}>+ Add Todo</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Todo List</Text>
        <TouchableOpacity onPress={onAnalytics} activeOpacity={0.7}>
          <Text style={styles.analyticsIcon}>📊</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.listGrid}>
          {lists.map((list) => renderListCard(list))}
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
  },
  analyticsIcon: {
    fontSize: 24,
    color: '#1a1a1a',
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  menuIcon: {
    fontSize: 24,
    color: '#1a1a1a',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  listGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  listCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    paddingBottom: 8,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  iconText: {
    fontSize: 20,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  cardCount: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
  arrow: {
    fontSize: 18,
    color: '#999',
  },
  cardContent: {
    paddingHorizontal: 12,
    paddingBottom: 8,
    minHeight: 100,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  todoCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 2,
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  todoContent: {
    flex: 1,
  },
  todoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
    flexWrap: 'wrap',
  },
  todoTitle: {
    fontSize: 14,
    color: '#1a1a1a',
  },
  todoTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
  },
  priorityBadgeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  todoDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  todoMeta: {
    flexDirection: 'row',
    marginTop: 4,
  },
  todoDate: {
    fontSize: 11,
    color: '#999',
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
  starIcon: {
    fontSize: 16,
    color: '#FFD700',
    marginLeft: 4,
  },
  emptyTodos: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  addTodoButton: {
    margin: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  addTodoButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
});

