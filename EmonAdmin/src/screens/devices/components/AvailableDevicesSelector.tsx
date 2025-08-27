import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { styles } from '../styles/styles';
import type { DeviceItem } from './DevicesList';

export default function AvailableDevicesSelector({
  devices,
  selectedIds,
  onToggle,
  onActivate,
  activating,
  selectedUser,
  onClose,
}: {
  devices: DeviceItem[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onActivate: () => void;
  activating?: boolean;
  selectedUser?: { id: string; email: string; displayName?: string } | null;
  onClose?: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const count = selectedIds.size;
  const selectedList = useMemo(() => devices.filter(d => selectedIds.has(d.id)), [devices, selectedIds]);

  if (!devices?.length) return (
    <View style={[styles.section, styles.card]}>
      <Text style={styles.cardSub}>No available unassigned devices.</Text>
    </View>
  );

  return (
    <View style={[styles.section, styles.card]}>
      <TouchableOpacity onPress={() => setExpanded((e) => !e)} style={[styles.row, styles.between]}> 
        <Text style={styles.cardTitle}>Available Devices</Text>
        <Text style={styles.cardSub}>{devices.length} devices</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={{ marginTop: 8 }}>
          {devices.map((d) => {
            const selected = selectedIds.has(d.id);
            return (
              <TouchableOpacity key={d.id} onPress={() => onToggle(d.id)} style={[styles.row, { paddingVertical: 10 }]}> 
                <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: selected ? '#111827' : '#D1D5DB', marginRight: 10, backgroundColor: selected ? '#111827' : 'transparent' }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: '#111827' }}>{d.serialNumber || d.id} {d.name ? `• ${d.name}` : ''}</Text>
                  <Text style={styles.cardSub}>{d.online ? 'Online' : 'Offline'}</Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            disabled={!count || activating}
            onPress={() => {
              if (!count) return;
              const lines = selectedList.slice(0, 5).map(d => `• ${d.serialNumber || d.id}${d.name ? ` • ${d.name}` : ''}`).join('\n');
              const more = count > 5 ? `\n…and ${count - 5} more` : '';
              const userLabel = selectedUser?.displayName ? `${selectedUser.displayName} <${selectedUser.email}>` : (selectedUser?.email || 'selected user');
              Alert.alert(
                'Confirm Activation',
                `Activate ${count} device${count>1?'s':''} for ${userLabel}?\n\n${lines}${more}`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Activate', style: 'destructive', onPress: onActivate },
                ]
              );
            }}
            style={{
              marginTop: 8,
              height: 44,
              borderRadius: 10,
              backgroundColor: !count || activating ? '#9CA3AF' : '#111827',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700' }}>
              {activating ? 'Activating…' : `Activate${count ? ` (${count})` : ''}`}
            </Text>
          </TouchableOpacity>
          {!!onClose && (
            <TouchableOpacity onPress={onClose} style={{ marginTop: 8, alignSelf: 'flex-start' }}>
              <Text style={{ color: '#374151', fontWeight: '600' }}>Close</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}
