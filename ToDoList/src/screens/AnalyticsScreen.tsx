import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { StoredUser } from '../utils/storage';

type TodoItem = {
  id: number;
  listId: number;
  userId: number;
  title: string;
  isCompleted: boolean;
};

type ListItem = {
  id: number;
  name: string;
  icon: string;
  color: string;
  userId: number | null;
  isSystemDefault: boolean;
};

type AnalyticsScreenProps = {
  user: StoredUser | null;
  backendBaseUrl: string;
  onBack: () => void;
};

const screenWidth = Dimensions.get('window').width;

export function AnalyticsScreen({
  user,
  backendBaseUrl,
  onBack,
}: AnalyticsScreenProps) {
  const [allTodos, setAllTodos] = useState<TodoItem[]>([]);
  const [lists, setLists] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      
      const listsResponse = await fetch(
        `${backendBaseUrl}/api/lists/user/${user.id}`,
      );
      if (listsResponse.ok) {
        const listsData = await listsResponse.json();
        setLists(listsData);
      }

      const todosResponse = await fetch(
        `${backendBaseUrl}/api/todos/all/user/${user.id}`,
      );
      if (todosResponse.ok) {
        const todosData = await todosResponse.json();
        setAllTodos(todosData);
      }
    } catch (e: any) {
      console.error('Error fetching analytics data:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.id, backendBaseUrl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusDistribution = () => {
    const completed = allTodos.filter((t) => t.isCompleted).length;
    const pending = allTodos.filter((t) => !t.isCompleted).length;
    return [
      {
        name: 'Completed',
        population: completed,
        color: '#4CAF50',
        legendFontColor: '#7F7F7F',
        legendFontSize: 14,
      },
      {
        name: 'Pending',
        population: pending,
        color: '#FF9800',
        legendFontColor: '#7F7F7F',
        legendFontSize: 14,
      },
    ];
  };

  const getListTodoCounts = () => {
    const listCounts: { [key: number]: number } = {};
    
    allTodos.forEach((todo) => {
      listCounts[todo.listId] = (listCounts[todo.listId] || 0) + 1;
    });

    const listData = lists
      .map((list) => ({
        name: list.name,
        todos: listCounts[list.id] || 0,
      }))
      .filter((item) => item.todos > 0)
      .sort((a, b) => b.todos - a.todos);

    return listData;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.backButton} onPress={onBack}>
            ←
          </Text>
          <Text style={styles.headerTitle}>Analytics</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  const statusData = getStatusDistribution();
  const listData = getListTodoCounts();

  const pieData = statusData.filter((item) => item.population > 0);
  const barData = {
    labels: listData.map((item) => item.name),
    datasets: [
      {
        data: listData.map((item) => item.todos),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.backButton} onPress={onBack}>
          ←
        </Text>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Todo Status Distribution</Text>
          {pieData.length > 0 ? (
            <View style={styles.chartContainer}>
              <PieChart
                data={pieData}
                width={screenWidth - 64}
                height={220}
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No data available</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Todos by Category</Text>
          {listData.length > 0 ? (
            <View style={styles.chartContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                contentContainerStyle={styles.barChartScrollContent}>
                <BarChart
                  data={barData}
                  width={Math.max(screenWidth - 64, listData.length * 80)}
                  height={220}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(74, 144, 226, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16,
                    },
                    barPercentage: 0.7,
                  }}
                  verticalLabelRotation={0}
                  showValuesOnTopOfBars
                  fromZero
                />
              </ScrollView>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No data available</Text>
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
  backButton: {
    fontSize: 24,
    color: '#1a1a1a',
    width: 40,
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  chartContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    overflow: 'hidden',
  },
  barChartScrollContent: {
    paddingRight: 16,
  },
  emptyContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});

