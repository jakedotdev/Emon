import React from 'react';
import { View, Text, Image } from 'react-native';
import Card from './Card';
import NotificationsBell from '../../notifications/NotificationsBell';

export default function GreetingHeader({
  name,
  role,
  dateStr,
  photoUrl,
}: {
  name?: string;
  role?: string;
  dateStr: string;
  photoUrl?: string;
}) {
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={{ width: 44, height: 44, borderRadius: 22, marginRight: 12 }} />
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#6B7280' }}>Welcome back !</Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#111827' }} numberOfLines={1}>{name || 'Admin'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, backgroundColor: '#EEF2FF', borderRadius: 999 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#3730A3' }} numberOfLines={1}>
                  {role || 'User'}
                </Text>
              </View>
              <Text style={{ fontSize: 12, color: '#6B7280', marginLeft: 8 }}>since  {dateStr}</Text>
            </View>
          </View>
        </View>
        <NotificationsBell />
      </View>
    </Card>
  );
}
