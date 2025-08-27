import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from '../styles/styles';

export type UserLite = { id: string; email: string; displayName?: string };

export default function SearchResults({
  results,
  loading,
  selectedUserId,
  onSelect,
  error,
  query,
  onClose,
}: {
  results: UserLite[];
  loading: boolean;
  selectedUserId?: string | null;
  onSelect: (u: UserLite) => void;
  error?: string | null;
  query?: string;
  onClose?: () => void;
}) {
  if (loading) {
    return (
      <View style={[styles.section, styles.card]}> 
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.section, styles.card]}>
        <Text style={[styles.cardTitle]}>Search error</Text>
        <Text style={[styles.cardSub, { color: '#B91C1C' }]}>{error}</Text>
      </View>
    );
  }

  if (!results?.length) {
    if (!query) return null;
    return (
      <View style={[styles.section, styles.card]}>
        <Text style={styles.cardTitle}>No users found</Text>
        <Text style={styles.cardSub}>No accounts match "{query}"</Text>
      </View>
    );
  }

  return (
    <View style={[styles.section, styles.card]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>Results</Text>
        {onClose ? (
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close results">
            <Text style={{ fontSize: 18, color: '#111827', paddingHorizontal: 4 }}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {results.map((u) => {
        const active = selectedUserId === u.id;
        return (
          <TouchableOpacity
            key={u.id}
            onPress={() => onSelect(u)}
            style={{ paddingVertical: 10, flexDirection: 'row', alignItems: 'center' }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: active ? '700' : '600', color: '#111827' }}>{u.displayName || u.email}</Text>
              {u.displayName ? <Text style={styles.cardSub}>{u.email}</Text> : null}
            </View>
            {active ? (
              <View style={[styles.badge, styles.badgeInfoSoft]}>
                <Text style={[styles.badgeText, styles.badgeTextInfo]}>Selected</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
