import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity } from 'react-native';

export type HomeTab = 'home' | 'plan' | 'list' | 'settings';

export const tabIcons: Record<
  HomeTab,
  { inactive: ImageSourcePropType; active: ImageSourcePropType }
> = {
  home: {
    inactive: require('../assets/images/home.png'),
    active: require('../assets/images/home-active.png'),
  },
  plan: {
    inactive: require('../assets/images/plan.png'),
    active: require('../assets/images/plan-active.png'),
  },
  list: {
    inactive: require('../assets/images/list.png'),
    active: require('../assets/images/list-active.png'),
  },
  settings: {
    inactive: require('../assets/images/settings.png'),
    active: require('../assets/images/settings-active.png'),
  },
};

type TabItemProps = {
  tab: HomeTab;
  label: string;
  active: boolean;
  onPress: () => void;
};

export function TabItem({ tab, label, active, onPress }: TabItemProps) {
  const iconSource = active ? tabIcons[tab].active : tabIcons[tab].inactive;

  return (
    <TouchableOpacity
      style={[styles.tabItem, active && styles.tabItemActive]}
      onPress={onPress}>
      <Image source={iconSource} style={styles.tabIcon} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  tabItemActive: {
    borderTopWidth: 2,
    borderTopColor: '#007AFF',
  },
  tabIcon: {
    width: 24,
    height: 24,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 11,
    color: '#666',
  },
  tabLabelActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
});

