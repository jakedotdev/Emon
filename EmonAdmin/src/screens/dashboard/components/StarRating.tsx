import React from 'react';
import { View, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

export default function StarRating({ value = 0 }: { value?: number }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {stars.map((s) => (
        <Icon key={s} name={s <= Math.round(value) ? 'star' : 'star'} size={14} color={s <= Math.round(value) ? '#F59E0B' : '#D1D5DB'} style={{ marginRight: 2 }} />
      ))}
      <Text style={{ fontSize: 12, color: '#6B7280', marginLeft: 4 }}>{value ? value.toFixed(1) : '-'} / 5</Text>
    </View>
  );
}
