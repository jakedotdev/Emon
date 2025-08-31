import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function ReportsTabs({ tab, setTab }: { tab: 'reports'|'feedback'; setTab: (t:'reports'|'feedback')=>void }) {
  const btn = (label: string, active: boolean, onPress: () => void) => (
    <TouchableOpacity onPress={onPress} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: active ? '#E5E7EB' : '#F9FAFB', marginRight: 8 }}>
      <Text style={{ fontWeight: '700', color: '#111827' }}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flexDirection: 'row', marginTop: 8, marginBottom: 12 }}>
      {btn('Reports', tab === 'reports', () => setTab('reports'))}
      {btn('Users Feedback', tab === 'feedback', () => setTab('feedback'))}
    </View>
  );
}
