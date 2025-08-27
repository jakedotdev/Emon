import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { UsersScreen, UserDetailsScreen } from '../screens/users';
import type { UsersStackParamList } from './types';

const Stack = createStackNavigator<UsersStackParamList>();

export default function UsersNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="UsersHome" component={UsersScreen} options={{ headerShown: false }} />
      <Stack.Screen name="UserDetails" component={UserDetailsScreen} options={{ title: 'User Details' }} />
    </Stack.Navigator>
  );
}
