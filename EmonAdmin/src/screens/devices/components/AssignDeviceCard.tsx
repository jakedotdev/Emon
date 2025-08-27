import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { styles } from '../styles/styles';

export default function AssignDeviceCard({ onSearch }: { onSearch?: (email: string) => void }) {
  const [email, setEmail] = useState('');

  return (
    <View style={[styles.section, styles.card]}> 
      <Text style={styles.cardTitle}>Assign and Activate Device</Text>
      <Text style={styles.cardSub}>Search a user by email, then select an available device to assign.</Text>

      <View style={[styles.row, styles.between, { gap: 8, marginTop: 12 }]}> 
        <View style={{ flex: 1 }}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="User email"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
        </View>
        <TouchableOpacity
          onPress={() => onSearch?.(email.trim())}
          style={{ height: 44, paddingHorizontal: 16, backgroundColor: '#111827', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>Search</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
