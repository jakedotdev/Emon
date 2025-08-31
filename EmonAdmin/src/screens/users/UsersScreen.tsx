import React, { useMemo, useState } from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { styles } from './styles/styles';
import UsersList from './components/UsersList';
import UsersDataManager from './managers/UsersDataManager';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { UsersStackParamList } from '../../navigation/types';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../../context/AuthContext';

export default function UsersScreen() {
  const manager = UsersDataManager();
  const nav = useNavigation<StackNavigationProp<UsersStackParamList>>();
  const route = useRoute<any>();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'clients' | 'admins'>('all');
  const highlightUserId = route?.params?.highlightUserId as string | undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manager.users.filter((u) => {
      const inRole =
        roleFilter === 'all' ||
        (roleFilter === 'admins' && (u.role?.toLowerCase?.() === 'admin')) ||
        (roleFilter === 'clients' && (u.role?.toLowerCase?.() !== 'admin'));
      if (!q) return inRole;
      const text = `${u.displayName || ''} ${u.email || ''}`.toLowerCase();
      return inRole && text.includes(q);
    });
  }, [manager.users, query, roleFilter]);

  return (
    <View style={styles.container}>
      <View style={{ padding: 16 }}>
        <TextInput
          style={styles.search}
          placeholder="Search users..."
          value={query}
          onChangeText={setQuery}
          placeholderTextColor="#9CA3AF"
        />
        <View style={styles.tabsRow}>
          <TabButton title="All Users" active={roleFilter === 'all'} onPress={() => setRoleFilter('all')} />
          <TabButton title="Clients" active={roleFilter === 'clients'} onPress={() => setRoleFilter('clients')} />
          <TabButton title="Admins" active={roleFilter === 'admins'} onPress={() => setRoleFilter('admins')} />
        </View>
      </View>
      <UsersList
        users={filtered}
        loading={manager.loading}
        reload={manager.reload}
        currentUserId={user?.uid}
        highlightId={highlightUserId}
        onSelect={(user) => nav.push('UserDetails', { userId: user.id })}
        onDelete={manager.deleteAccount}
      />
    </View>
  );
}

function TabButton({ title, active, onPress }: { title: string; active?: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.tab, active ? styles.tabActive : undefined]}>
      <Text style={[styles.tabText, active ? styles.tabTextActive : undefined]}>{title}</Text>
    </TouchableOpacity>
  );
}
