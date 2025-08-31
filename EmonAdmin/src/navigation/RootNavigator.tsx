import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MainTabNavigator from './MainTabNavigator';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import LoginScreen from '../screens/auth/Login/LoginScreen';
import SignupScreen from '../screens/auth/Signup/SignupScreen';
import { useAuth } from '../context/AuthContext';
import RNBootSplash from 'react-native-bootsplash';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  Notifications: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#FFFFFF',
  },
};

export default function RootNavigator() {
  const { user, initializing } = useAuth();
  const [navReady, setNavReady] = useState(false);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (navReady && !initializing) {
      // Give the splash a brief moment so users can actually see it on fast devices
      t = setTimeout(() => {
        RNBootSplash.hide({ fade: true }).catch(() => {});
      }, 400);
    }
    return () => {
      if (t) clearTimeout(t);
    };
  }, [navReady, initializing]);

  return (
    <NavigationContainer theme={navTheme} onReady={() => setNavReady(true)}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {initializing ? (
          // Keep splash/loading inside navigator to avoid flicker
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        ) : !user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ headerShown: true, title: 'Notifications' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
