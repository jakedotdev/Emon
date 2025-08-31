import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text } from 'react-native';
import SettingsScreen from '../screens/settings/SettingsScreen';
import AboutScreen from '../screens/settings/support/AboutScreen';
import HelpFaqScreen from '../screens/settings/support/HelpFaqScreen';
import ContactSupportScreen from '../screens/settings/support/ContactSupportScreen';
import PrivacyPolicyScreen from '../screens/settings/support/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../screens/settings/support/TermsOfServiceScreen';

export type SettingsStackParamList = {
  SettingsHome: undefined;
  About: undefined;
  HelpFAQ: undefined;
  ContactSupport: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
};

const Stack = createStackNavigator<SettingsStackParamList>();

export default function SettingsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerTitleAlign: 'left',
        headerStyle: {
          height: 104,
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#111827',
        headerTitle: () => {
          let title = '';
          let subtitle = '';
          switch (route.name) {
            case 'SettingsHome':
              title = 'Settings';
              subtitle = 'Configure application preferences';
              break;
            case 'About':
              title = 'About';
              break;
            case 'HelpFAQ':
              title = 'Help & FAQ';
              break;
            case 'ContactSupport':
              title = 'Contact Support';
              break;
            case 'PrivacyPolicy':
              title = 'Privacy Policy';
              break;
            case 'TermsOfService':
              title = 'Terms of Service';
              break;
          }
          return (
            <View style={{ paddingTop: 4 }}>
              <Text style={{ fontSize: 22, fontWeight: '700', color: '#1F2937', marginBottom: subtitle ? 6 : 0 }}>{title}</Text>
              {subtitle ? <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{subtitle}</Text> : null}
            </View>
          );
        },
      })}
    >
      <Stack.Screen name="SettingsHome" component={SettingsScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="HelpFAQ" component={HelpFaqScreen} />
      <Stack.Screen name="ContactSupport" component={ContactSupportScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
    </Stack.Navigator>
  );
}
