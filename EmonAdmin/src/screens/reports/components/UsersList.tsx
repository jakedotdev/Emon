import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';

type UserLite = { id: string; email?: string; displayName?: string; reportCount?: number; feedbackCount?: number };

export default function UsersList({
  loading,
  users,
  selectedId,
  onSelect,
}: {
  loading: boolean;
  users: UserLite[];
  selectedId?: string | null;
  onSelect: (u: UserLite) => void;
}) {
  if (loading && (!users || users.length === 0)) return <ActivityIndicator />;

  return (
    <View>
      {users.map((u) => {
        const active = selectedId === u.id;
        return (
          <TouchableOpacity
            key={u.id}
            onPress={() => onSelect(u)}
            style={{
              backgroundColor: active ? '#FEF3C7' : '#fff',
              borderRadius: 10,
              padding: 12,
              borderWidth: 1,
              borderColor: active ? '#F59E0B' : '#E5E7EB',
              marginBottom: 12,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontWeight: active ? '800' : '700', color: '#111827' }}>{u.displayName || u.email || u.id}</Text>
                <Text style={{ color: '#6B7280', marginTop: 4 }}>{u.id}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: '#1F2937', fontWeight: '700' }}>{u.reportCount || 0} report(s)</Text>
                <Text style={{ color: '#6B7280', marginTop: 2 }}>{u.feedbackCount || 0} feedback(s)</Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
      {(!users || users.length === 0) && !loading && (
        <Text style={{ color: '#6B7280' }}>No users found.</Text>
      )}
    </View>
  );
}
