import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import type { UsersStackParamList } from '../../navigation/types';
import { useUserDetailsManager } from './managers';
import { styles } from './styles/styles';

export default function UserDetailsScreen() {
  const route = useRoute<RouteProp<UsersStackParamList, 'UserDetails'>>();
  const { userId } = route.params;
  const { loading, profile, devices, appliances } = useUserDetailsManager(userId);
  const fullNameResolved = (profile?.fullName || `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim()) || undefined;

  const [piOpen, setPiOpen] = useState(true);
  const [devOpen, setDevOpen] = useState(true);
  const [appOpen, setAppOpen] = useState(false);

  if (loading && !profile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }] }>
        <ActivityIndicator />
      </View>
    );
  }

  // Secondary screens should not add header subtitles; main tabs handle two-line headers.

  return (
    <View style={[styles.container, { padding: 16 }] }>
      <View style={[styles.card, { padding: 16 }] }>
        <Text style={[styles.cardTitle, { fontSize: 18 }]}>{`${((fullNameResolved || profile?.displayName || profile?.email || 'User')) + "'s Details"}`}</Text>
        <Text style={[styles.cardSub, { marginBottom: 12 }]}>{fullNameResolved || profile?.displayName || profile?.email || '-'}</Text>

        {/* Personal Information */}
        <TouchableOpacity onPress={() => setPiOpen((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ fontWeight: '600', fontSize: 16 }}>Personal Information</Text>
          <Text style={{ marginLeft: 'auto', color: '#6B7280' }}>{piOpen ? '▾' : '▸'}</Text>
        </TouchableOpacity>
        {piOpen && (
          <View style={{ paddingVertical: 8, gap: 8 }}>
            <Row label="Username" value={profile?.displayName || '-'} />
            <Row label="Full Name" value={fullNameResolved || '—'} />
            <Row label="Email" value={profile?.email || '-'} />
            <Row label="Role" value={profile?.role || 'user'} />
            <Row label="Status" value={profile?.status || 'active'} />
            <Row label="Created At" value={profile?.createdAt || '-'} />
            <Row label="Last Login" value={profile?.lastLogin || '—'} />
          </View>
        )}

        {/* Devices */}
        <TouchableOpacity onPress={() => setDevOpen((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, marginTop: 8 }}>
          <Text style={{ fontWeight: '600', fontSize: 16 }}>Devices ({devices.length})</Text>
          <Text style={{ marginLeft: 'auto', color: '#6B7280' }}>{devOpen ? '▾' : '▸'}</Text>
        </TouchableOpacity>
        {devOpen && (
          devices.length === 0 ? (
            <Text style={[styles.cardSub, { paddingVertical: 8 }]}>No devices found</Text>
          ) : (
            <FlatList
              data={devices}
              keyExtractor={(d) => d.id}
              renderItem={({ item }) => (
                <View style={[styles.card, { marginBottom: 8 }] }>
                  <Text style={styles.cardTitle}>{item.name || item.id}</Text>
                  {item.model ? <Text style={styles.cardSub}>{item.model}</Text> : null}
                </View>
              )}
            />
          )
        )}

        {/* Appliances */}
        <TouchableOpacity onPress={() => setAppOpen((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, marginTop: 8 }}>
          <Text style={{ fontWeight: '600', fontSize: 16 }}>Appliances ({appliances.length})</Text>
          <Text style={{ marginLeft: 'auto', color: '#6B7280' }}>{appOpen ? '▾' : '▸'}</Text>
        </TouchableOpacity>
        {appOpen && (
          appliances.length === 0 ? (
            <Text style={[styles.cardSub, { paddingVertical: 8 }]}>No appliances found</Text>
          ) : (
            <FlatList
              data={appliances}
              keyExtractor={(a) => a.id}
              renderItem={({ item }) => (
                <View style={[styles.card, { marginBottom: 8 }]}>
                  <Text style={styles.cardTitle}>{item.name || item.id}</Text>
                  {item.type ? <Text style={styles.cardSub}>{item.type}</Text> : null}
                </View>
              )}
            />
          )
        )}
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Text style={[{ width: 120, color: '#6B7280' }]}>{label}</Text>
      <Text style={{ flex: 1, color: '#111827' }}>{value}</Text>
    </View>
  );
}
