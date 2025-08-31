import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ReportsScreen from '../screens/reports/ReportsScreen';
import UserReportsScreen from '../screens/reports/UserReportsScreen';
import UserFeedbackScreen from '../screens/reports/UserFeedbackScreen';

export type ReportsStackParamList = {
  ReportsHome: undefined;
  UserReports: { user: { id: string; email?: string; displayName?: string } };
  UserFeedback: { user: { id: string; email?: string; displayName?: string } };
};

const Stack = createStackNavigator<ReportsStackParamList>();

export default function ReportsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="ReportsHome">
      <Stack.Screen name="ReportsHome" component={ReportsScreen} />
      <Stack.Screen name="UserReports" component={UserReportsScreen} />
      <Stack.Screen name="UserFeedback" component={UserFeedbackScreen} />
    </Stack.Navigator>
  );
}
