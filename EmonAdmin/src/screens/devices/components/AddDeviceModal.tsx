import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { styles } from '../styles/styles';

export default function AddDeviceModal({
  visible,
  onClose,
  onSubmit,
  creating,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (serial: string, name?: string) => Promise<void> | void;
  creating?: boolean;
}) {
  const [serial, setSerial] = useState('');
  const [name, setName] = useState('');

  const onRegister = async () => {
    const s = serial.trim();
    if (!s) {
      Alert.alert('Missing serial', 'Please enter the device serial number.');
      return;
    }
    try {
      await onSubmit(s, name.trim() || undefined);
      setSerial('');
      setName('');
      onClose();
      Alert.alert('Device registered', `Device ${s} has been added.`);
    } catch (e: any) {
      Alert.alert('Failed to register', e?.message || 'Unknown error');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, width: '100%' }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827' }}>Register New Device</Text>
          <Text style={[styles.cardSub, { marginTop: 4 }]}>Enter the device details below.</Text>

          <TextInput
            value={serial}
            onChangeText={setSerial}
            placeholder="Serial number"
            placeholderTextColor="#9CA3AF"
            style={[styles.input, { marginTop: 12 }]}
          />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name (optional)"
            placeholderTextColor="#9CA3AF"
            style={[styles.input, { marginTop: 8 }]}
          />

          <View style={[styles.row, styles.between, { marginTop: 16 }]}> 
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: '#374151', fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={creating}
              onPress={onRegister}
              style={{
                height: 40,
                paddingHorizontal: 16,
                borderRadius: 10,
                backgroundColor: creating ? '#9CA3AF' : '#111827',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>{creating ? 'Registering…' : 'Register'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
