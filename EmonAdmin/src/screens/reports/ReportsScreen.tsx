import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { styles } from './styles/styles';
import ReportsDataManager from './managers/ReportsDataManager';
import ReportsTabs from './components/ReportsTabs';
import UsersSearch from './components/UsersSearch';
import UsersList from './components/UsersList';
// lists rendered in dedicated screens
import { useNavigation, useRoute } from '@react-navigation/native';

export default function ReportsScreen() {
  const m = ReportsDataManager();
  const route = useRoute<any>();
  const initialTab: 'reports' | 'feedback' | undefined = route?.params?.initialTab;
  const highlightUserId: string | undefined = route?.params?.highlightUserId;
  const [tab, setTab] = useState<'reports'|'feedback'>(initialTab === 'feedback' ? 'feedback' : 'reports');
  const nav = useNavigation<any>();

  useEffect(() => {
    if (initialTab && (initialTab === 'reports' || initialTab === 'feedback')) {
      setTab(initialTab);
    }
  }, [initialTab]);

  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: 16 }}>
        <ReportsTabs tab={tab} setTab={setTab} />

        {tab === 'reports' ? (
          <>
            <View style={[styles.card]}>
              <Text style={styles.cardTitle}>Reports</Text>
              <Text style={styles.cardSub}>Search by email or name. Tap a user to view their reports.</Text>
              <UsersSearch value={m.queryTextReports} onChange={m.setQueryTextReports} onRefresh={m.refresh} />
              <UsersList
                loading={m.loadingUsers}
                users={m.filteredUsersReports}
                selectedId={tab === 'reports' ? highlightUserId : undefined}
                onSelect={(u)=> nav.navigate('UserReports', { user: u })}
              />
            </View>
          </>
        ) : (
          <>
            <View style={[styles.card]}>
              <Text style={styles.cardTitle}>Users Feedback</Text>
              <Text style={styles.cardSub}>Search by email or name. Tap a user to view their feedback.</Text>
              <UsersSearch value={m.queryTextFeedback} onChange={m.setQueryTextFeedback} onRefresh={m.refresh} />
              <UsersList
                loading={m.loadingUsers}
                users={m.filteredUsersFeedback}
                selectedId={tab === 'feedback' ? highlightUserId : undefined}
                onSelect={(u)=> nav.navigate('UserFeedback', { user: u })}
              />
            </View>
          </>
        )}
      </View>
    </View>
  );
}
