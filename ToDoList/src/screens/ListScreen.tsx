import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StoredUser } from '../utils/storage';
import { TagManageScreen } from './TagManageScreen';

type ListItem = {
  id: number;
  name: string;
  icon: string;
  color: string;
  userId: number | null;
  isSystemDefault: boolean;
  todoCount?: number;
};

type ListScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onAddList: () => void;
  onListDetail?: (listId: number, listName: string, listIcon: string, listColor: string, isSystemDefault: boolean) => void;
  refreshTrigger?: number;
};

type ViewMode = 'list' | 'tagManage';

export function ListScreen({
  user,
  backendBaseUrl,
  onAddList,
  onListDetail,
  refreshTrigger,
}: ListScreenProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [lists, setLists] = useState<ListItem[]>([]);
  const [allCount, setAllCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [smartListsExpanded, setSmartListsExpanded] = useState(true);
  const [myListsExpanded, setMyListsExpanded] = useState(true);
  const [tagsExpanded, setTagsExpanded] = useState(true);
  const [tagRefreshTrigger, setTagRefreshTrigger] = useState(0);
  const [tags, setTags] = useState<Array<{ id: number; name: string; color: string }>>([]);

  const fetchLists = useCallback(async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/lists/user/${user.id}`,
      );
      if (response.ok) {
        const data = await response.json();
        const uniqueLists = data.filter(
          (list: ListItem, index: number, self: ListItem[]) =>
            index === self.findIndex((l: ListItem) => l.id === list.id),
        );
        const listsWithCounts = await Promise.all(
          uniqueLists.map(async (list: ListItem) => {
            const countResponse = await fetch(
              `${backendBaseUrl}/api/lists/${list.id}/user/${user.id}/count`,
            );
            if (countResponse.ok) {
              const countData = await countResponse.json();
              return {
                ...list,
                todoCount: countData.total || 0,
                completedCount: countData.completed || 0,
              };
            }
            return { ...list, todoCount: 0, completedCount: 0 };
          }),
        );
        setLists(listsWithCounts);

        const allTodos = listsWithCounts.reduce(
          (sum: number, list: ListItem & { completedCount?: number }) =>
            sum + (list.todoCount || 0),
          0,
        );
        setAllCount(allTodos);

        const completedTodos = listsWithCounts.reduce(
          (sum: number, list: ListItem & { completedCount?: number }) =>
            sum + (list.completedCount || 0),
          0,
        );
        setCompletedCount(completedTodos);
      }
    } catch (e: any) {
      console.error('Error fetching lists:', e);
    }
  }, [user?.id, backendBaseUrl]);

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
    if (user?.id) {
      fetchLists();
      fetchTags();
    }
  }, [user?.id, fetchLists, fetchTags, refreshTrigger, tagRefreshTrigger]);


  const renderIcon = (iconName: string, color: string) => {
    const isEmoji = /[\u{1F300}-\u{1F9FF}]/u.test(iconName);
    const iconDisplay = isEmoji
      ? iconName
      : iconName === 'inbox'
      ? '📥'
      : iconName === 'megaphone'
      ? '📢'
      : iconName === 'building'
      ? '🏢'
      : iconName === 'book'
      ? '📖'
      : iconName === 'film'
      ? '🎬'
      : iconName === 'cart'
      ? '🛒'
      : '📁';
    return (
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Text style={[styles.iconText, { color: isEmoji ? undefined : color }]}>
          {iconDisplay}
        </Text>
      </View>
    );
  };

  const renderListItem = (item: ListItem, onPress?: () => void) => {
    return (
      <TouchableOpacity
        style={styles.listItem}
        onPress={onPress}
        activeOpacity={0.7}>
        {renderIcon(item.icon, item.color)}
        <Text style={styles.listItemName}>{item.name}</Text>
        <Text style={styles.listItemCount}>{item.todoCount || 0}</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    );
  };

  const systemLists = lists.filter((list) => list.isSystemDefault);
  const customLists = lists.filter((list) => !list.isSystemDefault);

  if (viewMode === 'tagManage') {
    return (
      <TagManageScreen
        user={user}
        backendBaseUrl={backendBaseUrl}
        onBack={() => setViewMode('list')}
        onRefresh={() => setTagRefreshTrigger((prev) => prev + 1)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>List</Text>
        <TouchableOpacity
          style={styles.tagManageButton}
          onPress={() => setViewMode('tagManage')}>
          <Text style={styles.tagManageButtonText}>Tags</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setSmartListsExpanded(!smartListsExpanded)}
            activeOpacity={0.7}>
            <Text style={styles.sectionTitle}>
              Smart Lists {smartListsExpanded ? '▼' : '▶'}
            </Text>
          </TouchableOpacity>
          {smartListsExpanded && (
            <View style={styles.listGroup}>
              <TouchableOpacity
                style={styles.listItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (onListDetail) {
                    onListDetail(-1, 'All', 'document', '#007AFF', true);
                  }
                }}>
                {renderIcon('document', '#007AFF')}
                <Text style={styles.listItemName}>All</Text>
                <Text style={styles.listItemCount}>{allCount}</Text>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.listItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (onListDetail) {
                    onListDetail(-2, 'Completed', 'checkmark', '#666', true);
                  }
                }}>
                {renderIcon('checkmark', '#666')}
                <Text style={styles.listItemName}>Completed</Text>
                <Text style={styles.listItemCount}>{completedCount}</Text>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TouchableOpacity
              style={styles.sectionHeaderLeft}
              onPress={() => setMyListsExpanded(!myListsExpanded)}
              activeOpacity={0.7}>
              <Text style={styles.sectionTitle}>
                My Lists {myListsExpanded ? '▼' : '▶'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={onAddList}>
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>
          {myListsExpanded && (
            <View style={styles.listGroup}>
              {systemLists.map((list) => (
                <React.Fragment key={list.id}>
                  {renderListItem(list, () => {
                    if (onListDetail) {
                      onListDetail(list.id, list.name, list.icon, list.color, list.isSystemDefault);
                    }
                  })}
                </React.Fragment>
              ))}
              {customLists.map((list) => (
                <React.Fragment key={list.id}>
                  {renderListItem(list, () => {
                    if (onListDetail) {
                      onListDetail(list.id, list.name, list.icon, list.color, list.isSystemDefault);
                    }
                  })}
                </React.Fragment>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setTagsExpanded(!tagsExpanded)}
            activeOpacity={0.7}>
            <Text style={styles.sectionTitle}>
              Tags {tagsExpanded ? '▼' : '▶'}
            </Text>
          </TouchableOpacity>
          {tagsExpanded && (
            <View style={styles.listGroup}>
              {tags.length === 0 ? (
                <View style={styles.emptyTagContainer}>
                  <Text style={styles.emptyTagText}>No tags yet</Text>
                  <TouchableOpacity
                    style={styles.manageTagButton}
                    onPress={() => setViewMode('tagManage')}>
                    <Text style={styles.manageTagButtonText}>Manage Tags</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                tags.map((tag) => (
                  <View key={tag.id} style={styles.tagItem}>
                    <View style={[styles.tagColorDot, { backgroundColor: tag.color }]} />
                    <Text style={styles.tagName}>{tag.name}</Text>
                    <TouchableOpacity
                      style={styles.manageTagButton}
                      onPress={() => setViewMode('tagManage')}>
                      <Text style={styles.manageTagButtonText}>Manage</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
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
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  tagManageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  tagManageButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f7fa',
  },
  tagColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  tagName: {
    flex: 1,
    fontSize: 17,
    color: '#1a1a1a',
    fontWeight: '400',
  },
  emptyTagContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyTagText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 12,
  },
  manageTagButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#007AFF',
    borderRadius: 6,
  },
  manageTagButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
  },
  listGroup: {
    backgroundColor: '#f5f7fa',
    borderRadius: 12,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f7fa',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  listItemName: {
    flex: 1,
    fontSize: 17,
    color: '#1a1a1a',
    fontWeight: '400',
  },
  listItemCount: {
    fontSize: 17,
    color: '#666',
    marginRight: 8,
  },
  arrow: {
    fontSize: 20,
    color: '#999',
  },
});

