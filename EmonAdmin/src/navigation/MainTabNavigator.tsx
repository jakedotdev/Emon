import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { View, Text } from 'react-native';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import ReportsNavigator, { ReportsStackParamList } from './ReportsNavigator';
import SettingsNavigator from './SettingsNavigator';
import UsersNavigator from './UsersNavigator';
import DevicesScreen from '../screens/devices/DevicesScreen';
import Icon from 'react-native-vector-icons/Feather';
// Notifications screen is presented via Reports stack, not as a tab.


export type MainTabParamList = {
  Dashboard: undefined;
  Users: undefined;
  Devices: undefined;
  Analytics: undefined;
  Reports: NavigatorScreenParams<ReportsStackParamList> | undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerTitleAlign: 'left',
        headerStyle: {
          height: 104,
          backgroundColor: '#FFFFFF',
        },
        headerTitleContainerStyle: {
          paddingVertical: 12,
        },
        tabBarActiveTintColor: '#111827',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: {
          height: 84,
          paddingTop: 16,
          paddingBottom: 10,
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          backgroundColor: '#FFFFFF',
        },
        tabBarIcon: ({ color, size }) => {
          const s = size ?? 20;
          switch (route.name) {
            case 'Dashboard':
              return <Icon name="home" size={s} color={color} />;
            case 'Users':
              return <Icon name="users" size={s} color={color} />;
            case 'Devices':
              return <Icon name="cpu" size={s} color={color} />;
            case 'Reports':
              return <Icon name="file-text" size={s} color={color} />;
            case 'Analytics':
              return <Icon name="bar-chart-2" size={s} color={color} />;
            case 'Settings':
              return <Icon name="settings" size={s} color={color} />;
            default:
              return <Icon name="circle" size={s} color={color} />;
          }
        },
        headerTitle: () => {
          let title = '';
          let subtitle = '';
          switch (route.name) {
            case 'Dashboard':
              title = 'Dashboard';
              subtitle = 'Overview and insights';
              break;
            case 'Users':
              title = 'User Management';
              subtitle = 'Manage and monitor clients and admins';
              break;
            case 'Devices':
              title = 'Devices';
              subtitle = 'Manage connected devices';
              break;
            case 'Reports':
              title = 'Reports and Feedbacks';
              subtitle = 'Review issues and learn from user ratings';
              break;
            case 'Analytics':
              title = 'Analytics';
              subtitle = 'Usage trends and metrics';
              break;
            case 'Settings':
              title = 'Settings';
              subtitle = 'Configure application preferences';
              break;
          }
          return (
            <View style={{ paddingTop: 4 }}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: '#1F2937', marginBottom: 6 }}>{title}</Text>
              {subtitle ? <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{subtitle}</Text> : null}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Users" component={UsersNavigator} options={{ tabBarLabel: 'Users' }} />
      <Tab.Screen name="Devices" component={DevicesScreen} />
      <Tab.Screen name="Reports" component={ReportsNavigator} />
      <Tab.Screen name="Settings" component={SettingsNavigator} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
}
