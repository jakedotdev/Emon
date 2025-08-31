import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, FlatList, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import GreetingHeader from './components/GreetingHeader';
import KpiCard from './components/KpiCard';
import SectionHeader from './components/SectionHeader';
import ListItem from './components/ListItem';
import StarRating from './components/StarRating';
import styles from './styles/dashboardStyles';
import useDashboardViewModel from './viewmodels/useDashboardViewModel';

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const [refreshing, setRefreshing] = useState(false);
  const { now, kpis, recentUsersView, recentDevicesView, recentRatingsView, adminName, adminPhoto, adminRoleLabel, adminSince, reload } = useDashboardViewModel();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F9FAFB' }}
      contentContainerStyle={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Greeting with admin profile */}
      <GreetingHeader name={adminName} role={adminRoleLabel} dateStr={adminSince} photoUrl={adminPhoto} />

      {/* KPIs Grid */}
      <View style={styles.kpiGrid}>
        {kpis.map((k, i) => (
          <View key={i} style={{ flexBasis: '48%', marginBottom: 12 }}>
            <KpiCard kpi={k} />
          </View>
        ))}
      </View>

      {/* Recent Activity */}
      <View style={styles.card}>
        <SectionHeader title="Recent Users" actionLabel="View all" onAction={() => navigation.navigate('Users')} />
        <View>
          {recentUsersView.map((u, i) => (
            <View key={`${u.title}-${i}`} style={i ? styles.dividerTop : undefined}>
              <ListItem title={u.title} subtitle={u.subtitle} icon="user" />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <SectionHeader title="Recent Devices" actionLabel="View devices" onAction={() => navigation.navigate('Devices')} />
        <View>
          {recentDevicesView.map((d, i) => (
            <View key={`${d.title}-${i}`} style={i ? styles.dividerTop : undefined}>
              <ListItem title={d.title} subtitle={d.subtitle} icon="cpu" />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <SectionHeader title="Latest User Feedback" actionLabel="View all" onAction={() => navigation.navigate('Reports')} />
        <FlatList
          data={recentRatingsView}
          scrollEnabled={false}
          keyExtractor={(item, index) => `${item.id || 'rating'}-${index}`}
          ItemSeparatorComponent={() => <View style={styles.dividerTop} />}
          renderItem={({ item }) => {
            const subtitle = (item.feedback || '').slice(0, 100);
            return (
              <View style={styles.listItem}>
                {item.photoURL ? (
                  <Image source={{ uri: item.photoURL }} style={{ width: 28, height: 28, borderRadius: 14, marginRight: 10 }} />
                ) : (
                  <View style={styles.listIcon}><Icon name="user" size={16} color="#6B7280" /></View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle} numberOfLines={1}>{item.fullName || 'User'}</Text>
                  <View style={{ marginTop: 4 }}>
                    <StarRating value={item.rating ?? 0} />
                  </View>
                  {subtitle ? <Text style={[styles.listSubtitle, { marginTop: 6 }]} numberOfLines={2}>{subtitle}</Text> : null}
                </View>
              </View>
            );
          }}
          initialNumToRender={3}
          ListFooterComponent={() => {
            const count = recentRatingsView.length;
            if (count >= 3) return null;
            const placeholders = new Array(3 - count).fill(0);
            return (
              <View>
                {placeholders.map((_, idx) => (
                  <View key={`sk-${idx}`} style={[styles.listItem, idx === 0 && count > 0 ? styles.dividerTop : undefined]}>
                    <View style={[styles.listIcon, { backgroundColor: '#F3F4F6' }]} />
                    <View style={{ flex: 1 }}>
                      <View style={{ height: 12, backgroundColor: '#F3F4F6', borderRadius: 6, width: '40%' }} />
                      <View style={{ height: 10, backgroundColor: '#F3F4F6', borderRadius: 6, width: '70%', marginTop: 8 }} />
                    </View>
                  </View>
                ))}
              </View>
            );
          }}
          ListEmptyComponent={<Text style={[styles.listSubtitle, { paddingVertical: 8 }]}>No feedback yet</Text>}
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={[styles.actionTile, { backgroundColor: '#EEF2FF' }]} onPress={() => navigation.navigate('Users')}>
            <Icon name="user-plus" size={20} color="#3730A3" />
            <Text style={[styles.actionTileText, { color: '#3730A3' }]}>Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionTile, { backgroundColor: '#ECFDF5' }]} onPress={() => navigation.navigate('Devices')}>
            <Icon name="cpu" size={20} color="#065F46" />
            <Text style={[styles.actionTileText, { color: '#065F46' }]}>Devices</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionTile, { backgroundColor: '#FFF7ED' }]} onPress={() => navigation.navigate('Reports')}>
            <Icon name="file-text" size={20} color="#9A3412" />
            <Text style={[styles.actionTileText, { color: '#9A3412' }]}>Reports</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionTile, { backgroundColor: '#FDF2F8' }]} onPress={() => navigation.navigate('Settings')}>
            <Icon name="settings" size={20} color="#9D174D" />
            <Text style={[styles.actionTileText, { color: '#9D174D' }]}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
