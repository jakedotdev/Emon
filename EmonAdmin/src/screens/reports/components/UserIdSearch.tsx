import React from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

export default function UserIdSearch({ value, onChange, onRefresh, placeholder }:{ value:string; onChange:(v:string)=>void; onRefresh:()=>void; placeholder?:string }){
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 12 }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder || 'Search user ID'}
        style={{ flex: 1, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, padding: 10 }}
      />
      <TouchableOpacity onPress={onRefresh} style={{ marginLeft: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: '#EFF6FF' }}>
        <Text style={{ fontWeight: '700', color: '#1E3A8A' }}>↻</Text>
      </TouchableOpacity>
    </View>
  );
}
