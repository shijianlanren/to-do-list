import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StoredUser } from '../utils/storage';
import { TabItem, HomeTab } from '../components/TabItem';
import { SettingsScreen } from './SettingsScreen';
import { HomeTabScreen } from './HomeTabScreen';
import { ListScreen } from './ListScreen';
import { AddListScreen } from './AddListScreen';
import { HomeMainScreen } from './HomeMainScreen';
import { ListDetailScreen } from './ListDetailScreen';
import { AddTodoScreen } from './AddTodoScreen';
import { EditTodoScreen } from './EditTodoScreen';
import { PlanScreen } from './PlanScreen';
import { AnalyticsScreen } from './AnalyticsScreen';

type HomeProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onLogout: () => void;
  onUserUpdate: (user: StoredUser) => void;
};

type ListView = 'list' | 'addList';
type HomeView = 'main' | 'listDetail' | 'addTodo' | 'editTodo' | 'analytics';

function HomeScreen({
  user,
  backendBaseUrl,
  onLogout,
  onUserUpdate,
}: HomeProps) {
  const [tab, setTab] = useState<HomeTab>('home');
  const [listView, setListView] = useState<ListView>('list');
  const [homeView, setHomeView] = useState<HomeView>('main');
  const [previousHomeView, setPreviousHomeView] = useState<HomeView>('main');
  const [listRefreshTrigger, setListRefreshTrigger] = useState(0);
  const [homeRefreshTrigger, setHomeRefreshTrigger] = useState(0);
  const [selectedList, setSelectedList] = useState<{
    id: number;
    name: string;
    icon: string;
    color: string;
    isSystemDefault?: boolean;
  } | null>(null);
  const [selectedTodo, setSelectedTodo] = useState<{
    id: number;
    listId: number;
    userId: number;
    title: string;
    description?: string;
    isCompleted: boolean;
    isStarred?: boolean;
    priority: number;
    dueDate?: string;
    tags?: Array<{ id: number; name: string; color: string }>;
  } | null>(null);
  const [listDetailFromTab, setListDetailFromTab] = useState<HomeTab | null>(null);

  const handleListSuccess = () => {
    setListView('list');
    setListRefreshTrigger((prev) => prev + 1);
  };

  const handleHomeRefresh = () => {
    setHomeRefreshTrigger((prev) => prev + 1);
  };

  const renderContent = () => {
    if (tab === 'list') {
      if (listView === 'addList') {
        return (
          <AddListScreen
            user={user}
            backendBaseUrl={backendBaseUrl}
            onBack={() => setListView('list')}
            onSuccess={handleListSuccess}
          />
        );
      }
      return (
        <ListScreen
          user={user}
          backendBaseUrl={backendBaseUrl}
          onAddList={() => setListView('addList')}
          onListDetail={(listId, listName, listIcon, listColor, isSystemDefault) => {
            setSelectedList({
              id: listId,
              name: listName,
              icon: listIcon,
              color: listColor,
              isSystemDefault: isSystemDefault,
            });
            setListDetailFromTab('list');
            setTab('home');
            setHomeView('listDetail');
          }}
          refreshTrigger={listRefreshTrigger}
        />
      );
    }

    switch (tab) {
      case 'home':
        if (homeView === 'listDetail' && selectedList) {
          const isSystemDefault = selectedList.isSystemDefault ?? (selectedList.id === -1 || selectedList.id === -2);
          return (
            <ListDetailScreen
              user={user}
              backendBaseUrl={backendBaseUrl}
              listId={selectedList.id}
              listName={selectedList.name}
              listIcon={selectedList.icon}
              listColor={selectedList.color}
              isSystemDefault={isSystemDefault}
              onBack={() => {
                if (listDetailFromTab === 'list') {
                  setTab('list');
                }
                setHomeView('main');
                setSelectedList(null);
                setListDetailFromTab(null);
              }}
              onAddTodo={() => {
                setPreviousHomeView('listDetail');
                setHomeView('addTodo');
              }}
              onEditTodo={(todo) => {
                setSelectedTodo(todo);
                setPreviousHomeView('listDetail');
                setHomeView('editTodo');
              }}
              onDelete={() => {
                setHomeView('main');
                setSelectedList(null);
                setListRefreshTrigger((prev) => prev + 1);
                setHomeRefreshTrigger((prev) => prev + 1);
              }}
              refreshTrigger={homeRefreshTrigger}
            />
          );
        }
        if (homeView === 'addTodo' && selectedList) {
          return (
            <AddTodoScreen
              user={user}
              backendBaseUrl={backendBaseUrl}
              listId={selectedList.id}
              listName={selectedList.name}
              listColor={selectedList.color}
              onBack={() => {
                setHomeView(previousHomeView);
                if (previousHomeView === 'main') {
                  setSelectedList(null);
                }
              }}
              onSuccess={() => {
                handleHomeRefresh();
                setHomeView(previousHomeView);
                if (previousHomeView === 'main') {
                  setSelectedList(null);
                }
              }}
            />
          );
        }
        if (homeView === 'editTodo' && selectedList && selectedTodo) {
          return (
            <EditTodoScreen
              user={user}
              backendBaseUrl={backendBaseUrl}
              todo={selectedTodo}
              listName={selectedList.name}
              listColor={selectedList.color}
              onBack={() => {
                setHomeView(previousHomeView);
                setSelectedTodo(null);
              }}
              onSuccess={() => {
                handleHomeRefresh();
                setHomeView(previousHomeView);
                setSelectedTodo(null);
              }}
            />
          );
        }
        if (homeView === 'analytics') {
          return (
            <AnalyticsScreen
              user={user}
              backendBaseUrl={backendBaseUrl}
              onBack={() => setHomeView('main')}
            />
          );
        }
        return (
          <HomeMainScreen
            user={user}
            backendBaseUrl={backendBaseUrl}
            onAddTodo={(list) => {
              setSelectedList({
                id: list.id,
                name: list.name,
                icon: list.icon,
                color: list.color,
              });
              setPreviousHomeView('main');
              setHomeView('addTodo');
            }}
            onListDetail={(list) => {
              setSelectedList({
                id: list.id,
                name: list.name,
                icon: list.icon,
                color: list.color,
                isSystemDefault: list.isSystemDefault,
              });
              setListDetailFromTab('home');
              setHomeView('listDetail');
            }}
            onAnalytics={() => setHomeView('analytics')}
            refreshTrigger={homeRefreshTrigger}
          />
        );
      case 'plan':
        return (
          <PlanScreen
            user={user}
            backendBaseUrl={backendBaseUrl}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            user={user}
            backendBaseUrl={backendBaseUrl}
            onLogout={onLogout}
            onUserUpdate={onUserUpdate}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.homeContainer}>
      <View style={styles.homeContent}>{renderContent()}</View>
      <View style={styles.tabBar}>
        <TabItem
          tab="home"
          label="Home"
          active={tab === 'home'}
          onPress={() => setTab('home')}
        />
        <TabItem
          tab="plan"
          label="Plan"
          active={tab === 'plan'}
          onPress={() => setTab('plan')}
        />
        <TabItem
          tab="list"
          label="List"
          active={tab === 'list'}
          onPress={() => setTab('list')}
        />
        <TabItem
          tab="settings"
          label="Settings"
          active={tab === 'settings'}
          onPress={() => setTab('settings')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  homeContainer: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  homeContent: {
    flex: 1,
  },
  tabBar: {
    height: 64,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
    paddingBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default HomeScreen;


