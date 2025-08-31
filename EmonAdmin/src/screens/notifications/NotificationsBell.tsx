import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import useNotifications from './useNotifications';

export default function NotificationsBell() {
  const navigation = useNavigation<any>();
  const { totalUnread } = useNotifications();

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Notifications' as never)}
      style={{ paddingHorizontal: 12, paddingVertical: 6 }}
    >
      <View>
        <Icon name="bell" size={20} color="#111827" />
        {totalUnread > 0 && (
          <View
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              backgroundColor: '#EF4444',
              borderRadius: 999,
              paddingHorizontal: 6,
              paddingVertical: 1,
              minWidth: 18,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: 'white', fontSize: 11, fontWeight: '800' }} numberOfLines={1}>
              {totalUnread > 99 ? '99+' : String(totalUnread)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
