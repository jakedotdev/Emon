import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Popover from 'react-native-popover-view';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { styles } from './styles/styles';
import FeedbackList from './components/FeedbackList';
import type { ReportsStackParamList } from '../../navigation/ReportsNavigator';
import { firestore } from '../../services/firebase/firebaseConfig';
import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, limit, startAfter, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import type { FeedbackDoc } from './managers/ReportsDataManager';

type RouteT = RouteProp<ReportsStackParamList, 'UserFeedback'>;

export default function UserFeedbackScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteT>();
  const user = params.user;

  const [feedback, setFeedback] = useState<FeedbackDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedbackSort, setFeedbackSort] = useState<'newest' | 'oldest'>('newest');
  const [fullName, setFullName] = useState<string | undefined>(user.displayName);
  const [photoURL, setPhotoURL] = useState<string | undefined>(undefined);
  const [showTitleTip, setShowTitleTip] = useState(false);
  const [showSubTip, setShowSubTip] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const PAGE_SIZE = 20;

  const loadFeedback = useCallback(async ({ refresh = false, loadMore = false }: { refresh?: boolean; loadMore?: boolean } = {}) => {
    if (loading || refreshing || loadingMore) return;
    if (loadMore && (!hasMore || !lastDoc && feedback.length > 0)) return;
    refresh ? setRefreshing(true) : loadMore ? setLoadingMore(true) : setLoading(true);
    try {
      const base = collection(firestore, 'userFeedback', user.id, 'feedback');
      let qref: any = query(base, orderBy('createdAt', feedbackSort === 'newest' ? 'desc' : 'asc'), limit(PAGE_SIZE));
      if (loadMore && lastDoc) {
        qref = query(base, orderBy('createdAt', feedbackSort === 'newest' ? 'desc' : 'asc'), startAfter(lastDoc), limit(PAGE_SIZE));
      }
      let snap = await getDocs(qref);
      let rows = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as FeedbackDoc[];
      // Fallback: if first page is empty with createdAt ordering, try without orderBy (likely missing createdAt field)
      if ((refresh || feedback.length === 0) && !loadMore && rows.length === 0) {
        try {
          const snap2 = await getDocs(query(base, limit(Math.max(PAGE_SIZE, 20))));
          const rows2 = snap2.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as FeedbackDoc[];
          if (rows2.length > 0) {
            console.warn('[UserFeedback] Using fallback fetch without createdAt ordering. Pagination disabled for this session.');
            rows = rows2;
            setHasMore(false);
            setLastDoc(null);
          }
        } catch (e) {
          console.error('[UserFeedback] Fallback fetch failed', e);
        }
      }
      const nextAll = refresh ? rows : [...feedback, ...rows];
      setFeedback(nextAll);
      const newLast = snap.docs.length ? snap.docs[snap.docs.length - 1] : null;
      if (newLast) setLastDoc(newLast as any);
      setHasMore(rows.length === PAGE_SIZE && !!newLast && hasMore);
    } catch (e) {
      console.error('[UserFeedback] Failed to load feedback', e);
    } finally {
      refresh ? setRefreshing(false) : loadMore ? setLoadingMore(false) : setLoading(false);
    }
  }, [firestore, user.id, feedbackSort, feedback, hasMore, lastDoc, loading, refreshing, loadingMore]);

  // initial load (run once)
  useEffect(() => {
    setFeedback([]); setLastDoc(null); setHasMore(true);
    loadFeedback({ refresh: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // re-load on sort change
  useEffect(() => {
    setFeedback([]); setLastDoc(null); setHasMore(true);
    loadFeedback({ refresh: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedbackSort]);

  // hydrate user profile photo and full name
  useEffect(() => {
    (async () => {
      try {
        const uref = doc(firestore, 'users', user.id);
        const usnap = await getDoc(uref);
        if (usnap.exists()) {
          const data = usnap.data() as any;
          const composedName = data?.displayName || (data?.firstName && data?.lastName ? `${data.firstName} ${data.lastName}` : undefined) || data?.name;
          setFullName(composedName || user.displayName || user.email || user.id);
          setPhotoURL(data?.photoURL || data?.avatarUrl);
        } else {
          setFullName(user.displayName || user.email || user.id);
        }
      } catch {
        setFullName(user.displayName || user.email || user.id);
      }
    })();
  }, [firestore, user.id]);

  const onDelete = useCallback(async (id: string) => {
    const ref = doc(firestore, 'userFeedback', user.id, 'feedback', id);
    await deleteDoc(ref);
    await loadFeedback();
  }, [user.id, loadFeedback]);

  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: 16, flex: 1 }}>
        <View style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}> 
          <TouchableOpacity onPress={() => nav.goBack()} style={{ marginRight: 8 }}>
            <Icon name="chevron-left" size={22} color="#111827" />
          </TouchableOpacity>
          {photoURL ? (
            <Image source={{ uri: photoURL }} style={{ width: 36, height: 36, borderRadius: 18, marginRight: 10 }} />
          ) : (
            <View style={{ width: 36, height: 36, borderRadius: 18, marginRight: 10, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="user" size={18} color="#6B7280" />
            </View>
          )}
          <View style={{ flexShrink: 1 }}>
            <Popover
              isVisible={showTitleTip}
              onRequestClose={() => setShowTitleTip(false)}
              from={(
                <Text
                  style={styles.cardTitle}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  onLongPress={() => setShowTitleTip(true)}
                >
                  {`${fullName || user.displayName || user.email || user.id}'s Feedbacks`}
                </Text>
              )}
            >
              <View style={{ padding: 8 }}>
                <Text style={{ fontSize: 12 }}>{`${fullName || user.displayName || user.email || user.id}'s Feedbacks`}</Text>
              </View>
            </Popover>
            <Popover
              isVisible={showSubTip}
              onRequestClose={() => setShowSubTip(false)}
              from={(
                <Text
                  style={styles.cardSub}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  onLongPress={() => setShowSubTip(true)}
                >
                  {fullName || user.displayName || user.email || user.id}
                </Text>
              )}
            >
              <View style={{ padding: 8 }}>
                <Text style={{ fontSize: 12 }}>{fullName || user.displayName || user.email || user.id}</Text>
              </View>
            </Popover>
          </View>
        </View>

        <View style={[styles.card, { flex: 1 }]}>
          <FeedbackList
            loading={loading}
            feedback={feedback}
            sort={feedbackSort}
            setSort={setFeedbackSort}
            onDelete={onDelete}
            refreshing={refreshing}
            onRefresh={() => { setLastDoc(null); setHasMore(true); loadFeedback({ refresh: true }); }}
            onEndReached={() => loadFeedback({ loadMore: true })}
            loadingMore={loadingMore}
          />
        </View>
      </View>
    </View>
  );
}
