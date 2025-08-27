import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';
import type { DeviceItem } from './DevicesList';

export default function DeviceActionsModal({
  visible,
  device,
  onClose,
  onEdit,
  onDeactivate,
  onTransfer,
  onUnregister,
}: {
  visible: boolean;
  device?: DeviceItem | null;
  onClose: () => void;
  onEdit: () => void;
  onDeactivate: () => void;
  onTransfer: () => void;
  onUnregister: () => void;
}) {
  if (!device) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 8, width: '100%' }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#111827', padding: 8 }}>Device Actions</Text>
          <Action label="Edit" onPress={onEdit} />
          <Action label="Deactivate" onPress={onDeactivate} />
          <Action label="Transfer" onPress={onTransfer} />
          <Action label="Unregister" onPress={onUnregister} destructive />
          <View style={[styles.row, { justifyContent: 'flex-end', padding: 8 }]}> 
            <TouchableOpacity onPress={onClose}><Text style={{ color: '#111827', fontWeight: '700' }}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Action({ label, onPress, destructive }: { label: string; onPress: () => void; destructive?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingVertical: 12, paddingHorizontal: 12 }}>
      <Text style={{ color: destructive ? '#B91C1C' : '#111827', fontWeight: '600' }}>{label}</Text>
    </TouchableOpacity>
  );
}
