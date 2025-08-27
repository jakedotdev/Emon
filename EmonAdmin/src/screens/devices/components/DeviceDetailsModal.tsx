import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';
import type { DeviceItem } from './DevicesList';
import { database } from '../../../services/firebase/firebaseConfig';
import { ref as dbRef, get as dbGet } from 'firebase/database';

export default function DeviceDetailsModal({
  visible,
  device,
  onClose,
}: {
  visible: boolean;
  device?: DeviceItem | null;
  onClose: () => void;
}) {
  const [sensorKey, setSensorKey] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function resolveSensorKey() {
      if (!visible || !device?.serialNumber) { if (mounted) setSensorKey(null); return; }
      try {
        const rootSnap = await dbGet(dbRef(database));
        if (!rootSnap.exists()) { if (mounted) setSensorKey(null); return; }
        const rootVal = rootSnap.val() as Record<string, any>;
        let found: string | null = null;
        for (const k of Object.keys(rootVal)) {
          if (/^SensorReadings(?:_\d+)?$/.test(k)) {
            if (rootVal[k]?.serialNumber === device.serialNumber) { found = k; break; }
          }
        }
        if (mounted) setSensorKey(found);
      } catch {
        if (mounted) setSensorKey(null);
      }
    }
    resolveSensorKey();
    return () => { mounted = false; };
  }, [visible, device?.serialNumber]);

  if (!device) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, width: '100%' }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827' }}>Device Details</Text>
          <View style={{ marginTop: 12 }}>
            <Row label="Name" value={device.name || '—'} />
            <Row label="Owner" value={device.ownerName || device.ownerEmail || 'Unassigned'} />
            <Row label="Status" value={device.status || (device.assignedTo ? 'activated' : 'unassigned')} />
            <Row label="Online" value={device.online ? 'Yes' : 'No'} />
            <Row label="Serial" value={device.serialNumber || '—'} />
            <Row label="Sensor Node" value={sensorKey || '—'} />
            <Row label="Device ID" value={device.id} />
          </View>
          <View style={[styles.row, { marginTop: 16, justifyContent: 'flex-end' }]}>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: '#111827', fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <View style={[styles.row, { marginTop: 6 }]}> 
      <Text style={{ width: 110, color: '#6B7280' }}>{label}</Text>
      <Text style={{ flex: 1, color: '#111827', fontWeight: '600' }} numberOfLines={2}>{value || '—'}</Text>
    </View>
  );
}
