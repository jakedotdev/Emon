import React from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';

export default function DevicesFilters({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onlineFilter,
  setOnlineFilter,
  onPressAdd,
  usersWithoutDevicesCount,
  onPressShowUsersWithoutActivated,
}: {
  search: string;
  setSearch: (v: string) => void;
  statusFilter: 'all' | 'activated' | 'unassigned';
  setStatusFilter: (v: 'all' | 'activated' | 'unassigned') => void;
  onlineFilter: 'all' | 'online' | 'offline';
  setOnlineFilter: (v: 'all' | 'online' | 'offline') => void;
  onPressAdd?: () => void;
  usersWithoutDevicesCount?: number;
  onPressShowUsersWithoutActivated?: () => void;
}) {
  const Chip = ({
    label,
    active,
    onPress,
  }: { label: string; active: boolean; onPress: () => void }) => (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}> 
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.section}>
      <View style={[styles.row, { alignItems: 'center', gap: 8 }]}>
        <View style={{ flex: 1 }}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search serial or name"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>
        <TouchableOpacity
          onPress={onPressShowUsersWithoutActivated}
          accessibilityLabel="Show users without activated devices"
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: '#E5E7EB',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <Text style={{ fontSize: 18, color: '#111827' }}>👤</Text>
          {!!usersWithoutDevicesCount && usersWithoutDevicesCount > 0 ? (
            <View
              style={{
                position: 'absolute',
                top: -6,
                right: -6,
                backgroundColor: '#111827',
                borderRadius: 999,
                paddingHorizontal: 6,
                paddingVertical: 2,
                minWidth: 18,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{usersWithoutDevicesCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onPressAdd}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: '#E5E7EB',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 24, lineHeight: 24, color: '#111827', fontWeight: '700' }}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.row, { gap: 8, marginTop: 12, flexWrap: 'wrap' }]}>
        <Chip label="All" active={statusFilter === 'all'} onPress={() => setStatusFilter('all')} />
        <Chip label="Activated" active={statusFilter === 'activated'} onPress={() => setStatusFilter('activated')} />
        <Chip label="Unassigned" active={statusFilter === 'unassigned'} onPress={() => setStatusFilter('unassigned')} />
      </View>

      <View style={{ marginTop: 8, marginBottom: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: '#E5E7EB',
            borderRadius: 12,
            padding: 4,
          }}
        >
          <TouchableOpacity
            onPress={() => setOnlineFilter(onlineFilter === 'online' ? 'all' : 'online')}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: onlineFilter === 'online' ? '#111827' : 'transparent',
            }}
          >
            <Text style={{ color: onlineFilter === 'online' ? '#fff' : '#111827', fontWeight: '700' }}>Online</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setOnlineFilter(onlineFilter === 'offline' ? 'all' : 'offline')}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: onlineFilter === 'offline' ? '#111827' : 'transparent',
              marginLeft: 4,
            }}
          >
            <Text style={{ color: onlineFilter === 'offline' ? '#fff' : '#111827', fontWeight: '700' }}>Offline</Text>
          </TouchableOpacity>
        </View>
        {(onlineFilter !== 'all' || statusFilter !== 'all') && (
          <View style={{ marginTop: 8 }}>
            <TouchableOpacity onPress={() => { setOnlineFilter('all'); setStatusFilter('all'); }}>
              <Text style={{ color: '#374151', fontWeight: '600' }}>Clear filters</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
