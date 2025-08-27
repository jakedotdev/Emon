import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { styles } from '../styles/styles';
import type { DeviceItem } from './DevicesList';

export default function DeviceCard({ device, onPress, onMore }: {
  device: DeviceItem;
  onPress?: (device: DeviceItem) => void;
  onMore?: (device: DeviceItem) => void;
}) {
  const online = !!device.online;
  const assigned = !!device.assignedTo || device.status === 'activated';

  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {device.name || 'Unnamed Device'}
          </Text>
          <Text style={styles.cardSub} numberOfLines={1}>
            {device.ownerName || device.ownerEmail || 'Unassigned'}
          </Text>
        </View>
        <View style={{ marginLeft: 'auto', flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity accessibilityLabel="View device" onPress={() => onPress?.(device)}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="eye" size={18} color="#374151" />
          </TouchableOpacity>
          <TouchableOpacity accessibilityLabel="More actions" onPress={() => onMore?.(device)}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="more-vertical" size={18} color="#374151" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <View style={[styles.badge, assigned ? styles.badgeSuccessSoft : styles.badgeWarningSoft]}>
          <Text style={[styles.badgeText, assigned ? styles.badgeTextSuccess : styles.badgeTextWarning]}>
            {assigned ? 'Activated' : 'Unassigned'}
          </Text>
        </View>
        <View style={[styles.badge, online ? styles.badgeInfoSoft : styles.badgeMutedSoft]}>
          <Text style={[styles.badgeText, online ? styles.badgeTextInfo : styles.badgeTextMuted]}>
            {online ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>
    </View>
  );
}
