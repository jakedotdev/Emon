import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View, Text, ActivityIndicator, RefreshControl, TouchableOpacity, Image, Modal, TextInput } from 'react-native';
import { styles } from '../styles/styles';
import { SUPER_ADMIN_CODE } from '@env';

export type UserItem = { id: string; email?: string; displayName?: string; role?: string; profileImageUrl?: string };

export default function UsersList({
  users,
  loading,
  reload,
  onSelect,
  onDelete,
  currentUserId,
  highlightId,
}: {
  users: UserItem[];
  loading: boolean;
  reload: () => void;
  onSelect?: (u: UserItem) => void;
  onDelete?: (u: UserItem) => Promise<void> | void;
  currentUserId?: string;
  highlightId?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [target, setTarget] = useState<UserItem | null>(null);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const listRef = useRef<FlatList<UserItem>>(null);
  const [flashId, setFlashId] = useState<string | undefined>(undefined);

  const requestDelete = (u: UserItem) => {
    setTarget(u);
    setCode('');
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!target || !onDelete) {
      setConfirmOpen(false);
      return;
    }
    // For admin deletion, require Super Admin Code
    const isAdmin = target.role?.toLowerCase?.() === 'admin';
    if (isAdmin) {
      if (!code || code !== SUPER_ADMIN_CODE) {
        // Keep modal open and show inline error by shaking input via border color
        setSubmitting(false);
        return;
      }
    }
    try {
      setSubmitting(true);
      await onDelete(target);
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!highlightId) return;
    const idx = users.findIndex((u) => u.id === highlightId);
    if (idx >= 0) {
      // scroll and flash
      setTimeout(() => {
        listRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 });
        setFlashId(highlightId);
        setTimeout(() => setFlashId(undefined), 1600);
      }, 200);
    }
  }, [highlightId, users]);

  if (loading && users.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[
            styles.card,
            item.id === flashId ? { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' } : undefined,
          ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {item.profileImageUrl ? (
                <Image source={{ uri: item.profileImageUrl }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{getInitials(item.displayName || item.email || '')}</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <Text style={styles.cardTitle}>{item.displayName || item.email || item.id}</Text>
                {item.id === currentUserId ? (
                  <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 }}>
                    <Text style={{ color: '#166534', fontSize: 12, fontWeight: '700' }}>You</Text>
                  </View>
                ) : null}
              </View>
              {item.email ? <Text style={styles.cardSub}>{item.email}</Text> : null}
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {item.role ? (
                <View style={{ backgroundColor: '#EEF2FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 }}>
                  <Text style={{ color: '#3730A3', fontSize: 12 }}>{item.role}</Text>
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              {onSelect ? (
                <TouchableOpacity onPress={() => onSelect(item)}>
                  <Text style={{ color: '#2563EB', fontWeight: '600' }}>View</Text>
                </TouchableOpacity>
              ) : null}
              {onDelete ? (
                <TouchableOpacity onPress={() => requestDelete(item)}>
                  <Text style={{ color: '#DC2626', fontWeight: '600' }}>Delete</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      )}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      contentContainerStyle={{ padding: 16 }}
    />

      <Modal visible={confirmOpen} transparent animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#111827' }}>Confirm Delete</Text>
            <Text style={{ color: '#6B7280', marginTop: 8 }}>
              {target?.role?.toLowerCase?.() === 'admin'
                ? `You're deleting an admin account (${target?.displayName || target?.email || target?.id}). Enter the Super Admin Code to proceed.`
                : `Delete user ${target?.displayName || target?.email || target?.id}? This action cannot be undone.`}
            </Text>
            {target?.role?.toLowerCase?.() === 'admin' ? (
              <TextInput
                value={code}
                onChangeText={setCode}
                placeholder="Enter Super Admin Code"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                style={{
                  marginTop: 12,
                  borderWidth: 1,
                  borderColor: !code || code !== SUPER_ADMIN_CODE ? '#FCA5A5' : '#E5E7EB',
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  height: 44,
                  color: '#111827',
                  backgroundColor: '#F9FAFB',
                }}
              />
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <TouchableOpacity disabled={submitting} onPress={() => setConfirmOpen(false)}>
                <Text style={{ color: '#374151', fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={submitting} onPress={confirmDelete}>
                <Text style={{ color: '#DC2626', fontWeight: '700' }}>{submitting ? 'Deleting...' : 'Delete'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getInitials(nameOrEmail: string): string {
  const name = nameOrEmail.split('@')[0];
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0]?.toUpperCase() ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0]?.toUpperCase() ?? '' : '';
  return (first + last) || first || '?';
}
