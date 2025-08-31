import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import type { FeedbackDoc } from '../managers/ReportsDataManager';

export default function FeedbackList({ loading, feedback, sort, setSort, onDelete, refreshing, onRefresh, onEndReached, loadingMore }:{
  loading: boolean;
  feedback: FeedbackDoc[];
  sort: 'newest'|'oldest';
  setSort: (s: 'newest'|'oldest')=>void;
  onDelete: (id:string)=>void;
  refreshing: boolean;
  onRefresh: ()=>void;
  onEndReached: ()=>void;
  loadingMore?: boolean;
}){
  const Chip = ({ label, active, onPress }:{ label:string; active:boolean; onPress:()=>void }) => (
    <TouchableOpacity onPress={onPress} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: active ? '#111827' : '#FFFFFF', marginRight: 8, marginBottom: 8, borderWidth: active ? 0 : 1, borderColor: '#E5E7EB' }}>
      <Text style={{ fontWeight: '800', color: active ? '#FFFFFF' : '#111827' }}>{label}</Text>
    </TouchableOpacity>
  );

  const Stars = ({ rating }:{ rating?: number }) => {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {[0,1,2,3,4].map(i => (
          <Icon key={i} name="star" size={16} color={i < r ? '#F59E0B' : '#E5E7EB'} style={{ marginRight: 2 }} />
        ))}
      </View>
    );
  };

  const Header = () => (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Chip label="Newest" active={sort==='newest'} onPress={() => setSort('newest')} />
        <Chip label="Oldest" active={sort==='oldest'} onPress={() => setSort('oldest')} />
      </View>
      {loading ? <ActivityIndicator /> : null}
    </View>
  );

  return (
    <FlatList
      data={feedback}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Header />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      onEndReachedThreshold={0.3}
      onEndReached={onEndReached}
      renderItem={({ item: f }) => (
        <View style={{ backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Stars rating={typeof f.rating === 'number' ? f.rating : undefined} />
            <Text style={{ color: '#6B7280' }}>{f.createdAt?.toDate ? f.createdAt.toDate().toLocaleString() : ''}</Text>
          </View>
          {f.feedback ? <Text style={{ color: '#111827', marginTop: 6 }}>{f.feedback}</Text> : null}
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <TouchableOpacity onPress={() => onDelete(f.id)}><Text style={{ color: '#991B1B', fontWeight: '700' }}>Delete</Text></TouchableOpacity>
          </View>
        </View>
      )}
      ListEmptyComponent={!loading ? (
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 32, color: '#D1D5DB' }}>💬</Text>
          <Text style={{ color: '#6B7280', marginTop: 6 }}>No feedback found.</Text>
        </View>
      ) : null}
      ListFooterComponent={loadingMore ? (
        <View style={{ paddingVertical: 12 }}>
          <ActivityIndicator />
        </View>
      ) : null}
    />
  );
}
