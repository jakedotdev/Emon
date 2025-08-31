import React from 'react';
import { View, ViewStyle } from 'react-native';
import styles from '../styles/dashboardStyles';

export default function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.card as any, style]}>{children}</View>;
}
