import React from 'react';
import { View, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import styles from '../styles/dashboardStyles';

export default function ListItem({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: string }) {
  return (
    <View style={styles.listItem}>
      <View style={styles.listIcon}>{icon ? <Icon name={icon as any} size={16} color="#6B7280" /> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.listTitle}>{title}</Text>
        {subtitle ? <Text style={styles.listSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
