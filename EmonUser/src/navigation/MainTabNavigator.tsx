import React, { useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Animated, Pressable, Platform, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DashboardStackNavigator from './DashboardStackNavigator';
import AppliancesScreen from '../screens/appliances/AppliancesScreen';
import AnalyticsScreenRefactored from '../screens/analytics/AnalyticsScreenRefactored';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingsStackNavigator from './SettingsStackNavigator';

const Tab = createBottomTabNavigator();

const ACTIVE_COLOR = '#5B934E';
const INACTIVE_COLOR = '#9CC39C';

// Animated icon component
const AnimatedTabIcon = ({ icon, focused }: { icon: string; focused: boolean }) => {
  const anim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
  }, [focused, anim]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  const color = focused ? ACTIVE_COLOR : INACTIVE_COLOR;

  return (
    <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
      <Icon name={icon} size={26} color={color} />
    </Animated.View>
  );
};

// Center dashboard custom button
const CenterTabButton = ({ onPress, accessibilityState }: any) => {
  const focused = accessibilityState?.selected;
  const anim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
  }, [focused, anim]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const bg = focused ? ACTIVE_COLOR : '#D3E6BF';
  const iconColor = focused ? '#FFFFFF' : '#467933';

  return (
    <Pressable onPress={onPress} style={styles.centerButtonWrapper} android_ripple={{ color: '#b9d6b3' }}>
      <Animated.View style={[styles.centerButton, { backgroundColor: bg, transform: [{ translateY }, { scale }] }]}>
        <Icon name="view-dashboard" size={28} color={iconColor} />
      </Animated.View>
      <Text style={[styles.centerLabel, { color: focused ? ACTIVE_COLOR : INACTIVE_COLOR }]}>Dashboard</Text>
    </Pressable>
  );
};

const MainTabNavigator = () => (
  <Tab.Navigator
    initialRouteName="Dashboard"
    screenOptions={{
      tabBarActiveTintColor: ACTIVE_COLOR,
      tabBarInactiveTintColor: INACTIVE_COLOR,
      tabBarStyle: styles.tabBar,
      headerShown: false,
      tabBarShowLabel: true,
      tabBarLabelStyle: styles.tabLabel,
    }}
  >
    <Tab.Screen
      name="Appliances"
      component={AppliancesScreen}
      options={{
        tabBarLabel: 'Appliances',
        tabBarIcon: ({ focused }) => <AnimatedTabIcon icon="power-plug" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Analytics"
      component={AnalyticsScreenRefactored}
      options={{
        tabBarLabel: 'Analytics',
        tabBarIcon: ({ focused }) => <AnimatedTabIcon icon="chart-line-variant" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Dashboard"
      component={DashboardStackNavigator}
      options={{
        tabBarButton: (props) => <CenterTabButton {...props} />,
        tabBarLabel: 'Dashboard', // label rendered by custom component
      }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Profile',
        tabBarIcon: ({ focused }) => <AnimatedTabIcon icon="account-circle" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Settings"
      component={SettingsStackNavigator}
      options={{
        tabBarLabel: 'Settings',
        tabBarIcon: ({ focused }) => <AnimatedTabIcon icon="cog" focused={focused} />,
      }}
    />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#D3E6BF',
    borderTopWidth: 1,
    height: 72,
    paddingBottom: Platform.select({ ios: 22, android: 14 }),
    paddingTop: 10,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: -2,
  },
  centerButtonWrapper: {
    top: -18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  centerLabel: {
    fontSize: 11,
    marginTop: 6,
  },
});

export default MainTabNavigator;
