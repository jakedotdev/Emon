import React from 'react';
import { FlatList, View, Text, ActivityIndicator, RefreshControl } from 'react-native';
import { styles } from '../styles/styles';
import DeviceCard from './DeviceCard';

export type DeviceItem = {
  id: string;
  name?: string;
  status?: string; // 'activated' | 'unassigned' or custom
  online?: boolean;
  assignedTo?: string | null;
  serialNumber?: string;
  ownerName?: string | null;
  ownerEmail?: string | null;
  sensorNodeKey?: string | null;
};

export default function DevicesList({
  devices,
  loading,
  reload,
  onPress,
  onMore,
  header,
}: {
  devices: DeviceItem[];
  loading: boolean;
  reload: () => void;
  onPress?: (device: DeviceItem) => void;
  onMore?: (device: DeviceItem) => void;
  header?: React.ReactNode;
}) {
  if (loading && devices.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      data={devices}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <DeviceCard device={item} onPress={onPress} onMore={onMore} />
      )}
      ListHeaderComponent={header as any}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      contentContainerStyle={styles.listContent}
    />
  );
}
