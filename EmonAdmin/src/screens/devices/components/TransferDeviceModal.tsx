import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';

export default function TransferDeviceModal({
  visible,
  onClose,
  onSubmit,
  saving,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (email: string) => Promise<void> | void;
  saving?: boolean;
}) {
  const [email, setEmail] = useState('');
  useEffect(() => {
    if (!visible) setEmail('');
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, width: '100%' }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827' }}>Transfer Device</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Recipient email"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            keyboardType="email-address"
            style={[styles.input, { marginTop: 12 }]}
          />
          <View style={[styles.row, styles.between, { marginTop: 16 }]}> 
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: '#374151', fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={saving}
              onPress={() => onSubmit(email.trim())}
              style={{
                height: 40,
                paddingHorizontal: 16,
                borderRadius: 10,
                backgroundColor: saving ? '#9CA3AF' : '#111827',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Transferring…' : 'Transfer'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
