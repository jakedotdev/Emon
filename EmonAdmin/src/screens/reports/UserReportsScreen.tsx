import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, Modal, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import Popover from 'react-native-popover-view';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { styles } from './styles/styles';
import ReportsList from './components/ReportsList';
import type { ReportsStackParamList } from '../../navigation/ReportsNavigator';
import { firestore } from '../../services/firebase/firebaseConfig';
import { collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc, limit, startAfter, QueryDocumentSnapshot, DocumentData, getDoc } from 'firebase/firestore';

export type ReportDoc = {
  id: string;
  type?: string;
  baseType?: string;
  description?: string;
  status?: string;
  approved?: boolean;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
  response?: string;
  createdAt?: any;
};
export type ReportStatus = 'all' | 'to_review' | 'reviewed' | 'approved' | 'rejected';

type RouteT = RouteProp<ReportsStackParamList, 'UserReports'>;

export default function UserReportsScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteT>();
  const user = params.user;

  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [loading, setLoading] = useState(false);
  // New filtering model: reviewFilter (single) + decisionFilters (multi)
  const [reviewFilter, setReviewFilter] = useState<'all' | 'to_review' | 'reviewed'>('all');
  const [decisionFilters, setDecisionFilters] = useState<{ pending: boolean; approved: boolean; rejected: boolean }>({ pending: true, approved: true, rejected: true });
  const [reportSort, setReportSort] = useState<'newest' | 'oldest'>('newest');
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [fullName, setFullName] = useState<string | undefined>(user.displayName);
  const [photoURL, setPhotoURL] = useState<string | undefined>(undefined);
  const [showTitleTip, setShowTitleTip] = useState(false);
  const [showSubTip, setShowSubTip] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selected, setSelected] = useState<ReportDoc | null>(null);
  const [responseText, setResponseText] = useState('');
  const [decision, setDecision] = useState<'approved' | 'rejected' | null>(null);

  const PAGE_SIZE = 20;

  const applyFilter = useCallback((rows: ReportDoc[]) => {
    return rows.filter(r => {
      const st = (r.status || '').toLowerCase();
      const ap = (r.approvalStatus || '').toLowerCase();
      const hasDecision = ap === 'approved' || ap === 'rejected' || typeof r.approved === 'boolean';
      const isApproved = ap === 'approved' || (st === 'reviewed' && r.approved === true);
      const isRejected = ap === 'rejected' || (st === 'reviewed' && r.approved === false);
      const isPendingDecision = ap === 'pending' || (!hasDecision);

      // Review filter gate (mutually exclusive by status)
      const reviewPass =
        reviewFilter === 'all' ? true :
        reviewFilter === 'to_review' ? st !== 'reviewed' :
        /* reviewed */ st === 'reviewed';

      // Decision multi-select gate (independent of review status)
      const decisionPass = (
        (decisionFilters.pending && isPendingDecision) ||
        (decisionFilters.approved && isApproved) ||
        (decisionFilters.rejected && isRejected)
      );

      return reviewPass && decisionPass;
    });
  }, [reviewFilter, decisionFilters]);

  const loadReports = useCallback(async ({ refresh = false, loadMore = false }: { refresh?: boolean; loadMore?: boolean } = {}) => {
    if (loading || refreshing || loadingMore) return;
    if (loadMore && (!hasMore || !lastDoc && reports.length > 0)) return;
    refresh ? setRefreshing(true) : loadMore ? setLoadingMore(true) : setLoading(true);
    try {
      const base = collection(firestore, 'BugReports', user.id, 'reports');
      let qref: any = query(base, orderBy('createdAt', reportSort === 'newest' ? 'desc' : 'asc'), limit(PAGE_SIZE));
      if (loadMore && lastDoc) {
        qref = query(base, orderBy('createdAt', reportSort === 'newest' ? 'desc' : 'asc'), startAfter(lastDoc), limit(PAGE_SIZE));
      }
      let snap = await getDocs(qref);
      let rows = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as ReportDoc[];
      // Fallback: if first page is empty with createdAt ordering, try without orderBy (likely missing createdAt field)
      if ((refresh || reports.length === 0) && !loadMore && rows.length === 0) {
        try {
          const snap2 = await getDocs(query(base, limit(Math.max(PAGE_SIZE, 20))));
          const rows2 = snap2.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as ReportDoc[];
          if (rows2.length > 0) {
            console.warn('[UserReports] Using fallback fetch without createdAt ordering. Pagination disabled for this session.');
            rows = rows2;
            // disable further pagination since we have no deterministic order
            setHasMore(false);
            setLastDoc(null);
          }
        } catch (e) {
          console.error('[UserReports] Fallback fetch failed', e);
        }
      }
      // Merge and de-duplicate by id to avoid duplicate keys in FlatList
      const nextAll = refresh ? rows : [...reports, ...rows];
      const uniq = Array.from(new Map(nextAll.map(r => [r.id, r])).values());
      setReports(uniq);
      const newLast = snap.docs.length ? snap.docs[snap.docs.length - 1] : null;
      if (newLast) setLastDoc(newLast as any);
      setHasMore(rows.length === PAGE_SIZE && !!newLast && hasMore);
    } catch (e) {
      console.error('[UserReports] Failed to load reports', e);
    } finally {
      refresh ? setRefreshing(false) : loadMore ? setLoadingMore(false) : setLoading(false);
    }
  }, [firestore, user.id, reportSort, reports, hasMore, lastDoc, loading, refreshing, loadingMore]);

  // initial load (run once)
  useEffect(() => {
    setReports([]); setLastDoc(null); setHasMore(true);
    loadReports({ refresh: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // re-load on sort change
  useEffect(() => {
    setReports([]); setLastDoc(null); setHasMore(true);
    loadReports({ refresh: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportSort]);

  const onMarkReviewed = useCallback(async (id: string) => {
    const ref = doc(firestore, 'BugReports', user.id, 'reports', id);
    await updateDoc(ref, { status: 'reviewed' });
    await loadReports();
  }, [user.id, loadReports]);

  const onDelete = useCallback(async (id: string) => {
    const ref = doc(firestore, 'BugReports', user.id, 'reports', id);
    await deleteDoc(ref);
    await loadReports();
  }, [user.id, loadReports]);

  const onApprove = useCallback((id: string) => {
    const rep = reports.find(r => r.id === id) || null;
    setSelected(rep);
    setDecision('approved');
    setResponseText('');
    setDetailsOpen(true);
  }, [reports]);

  const onReject = useCallback((id: string) => {
    const rep = reports.find(r => r.id === id) || null;
    setSelected(rep);
    setDecision('rejected');
    setResponseText('');
    setDetailsOpen(true);
  }, [reports]);

  const onOpen = useCallback((r: ReportDoc) => {
    setSelected(r);
    setResponseText('');
    setDecision(null);
    setDetailsOpen(true);
  }, []);

  // hydrate user's full name for header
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
                  {`${fullName || user.displayName || user.email || user.id}'s Reports`}
                </Text>
              )}
            >
              <View style={{ padding: 8 }}>
                <Text style={{ fontSize: 12 }}>{`${fullName || user.displayName || user.email || user.id}'s Reports`}</Text>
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
      <View style={[styles.card, { flex: 1 }] }>
        <ReportsList
          loading={loading}
          reports={applyFilter(reports)}
          reviewFilter={reviewFilter}
          setReviewFilter={setReviewFilter}
          decisionFilters={decisionFilters}
          setDecisionFilters={setDecisionFilters}
          sort={reportSort}
          setSort={setReportSort}
          onMarkReviewed={onMarkReviewed}
          onDelete={onDelete}
          refreshing={refreshing}
          onRefresh={() => { setLastDoc(null); setHasMore(true); loadReports({ refresh: true }); }}
          onEndReached={() => loadReports({ loadMore: true })}
          loadingMore={loadingMore}
          onApprove={onApprove}
          onReject={onReject}
          onOpen={(r) => { setSelected(r); setDetailsOpen(true); setDecision(null); setResponseText(r.response || ''); }}
        />
      </View>
      {/* Details / Respond Modal */}
      <Modal visible={detailsOpen} transparent animationType="fade" onRequestClose={() => { setDetailsOpen(false); setDecision(null); }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 16 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
            <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, alignSelf: 'center', width: '100%', maxHeight: '92%' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#111827' }}>Report details</Text>
              {selected ? (
                <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
                  <View style={{ marginTop: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '700', color: '#111827' }}>{selected?.type || selected?.baseType || 'Issue'}</Text>
                  <Text style={{ color: '#6B7280' }}>{selected?.createdAt?.toDate ? selected?.createdAt.toDate().toLocaleString() : ''}</Text>
                </View>
                {selected?.description ? <Text style={{ color: '#111827', marginTop: 6 }}>{selected?.description}</Text> : null}
                {/* Status: Pending/Approved/Rejected */}
                {(() => {
                  const ap = (selected.approvalStatus || '').toLowerCase();
                  const hasDecision = ap === 'approved' || ap === 'rejected' || typeof selected.approved === 'boolean';
                  const isApproved = ap === 'approved' || (typeof selected.approved === 'boolean' && selected.approved === true);
                  const isRejected = ap === 'rejected' || (typeof selected.approved === 'boolean' && selected.approved === false);
                  const pending = !hasDecision;
                  const label = pending ? 'Pending' : (isApproved ? 'Approved' : 'Rejected');
                  const color = pending ? '#6B7280' : (isApproved ? '#065F46' : '#991B1B');
                  const bg = pending ? '#F3F4F6' : (isApproved ? '#ECFDF5' : '#FEE2E2');
                  return (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                      <Text style={{ color: '#6B7280', marginRight: 6 }}>Status:</Text>
                      <View style={{ backgroundColor: bg, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999 }}>
                        <Text style={{ color, fontWeight: '800' }}>{label}</Text>
                      </View>
                    </View>
                  );
                })()}
                {/* Approval Section (only when pending, no decision yet) */}
                {(() => {
                  if (!selected) return null;
                  const ap = (selected.approvalStatus || '').toLowerCase();
                  const hasDecision = ap === 'approved' || ap === 'rejected' || typeof selected.approved === 'boolean';
                  if (!hasDecision && decision === null) {
                    return (
                      <>
                        <Text style={{ marginTop: 12, color: '#111827', fontWeight: '700' }}>Approval</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>
                          <TouchableOpacity onPress={() => { setDecision('approved'); setResponseText(''); }} style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#065F46', borderRadius: 8, marginRight: 8 }}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>Approve</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => { setDecision('rejected'); setResponseText(''); }} style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#991B1B', borderRadius: 8 }}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>Reject</Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    );
                  }
                  return null;
                })()}
                {/* Add response section (always visible) */}
                  <Text style={{ marginTop: 12, color: '#111827', fontWeight: '700' }}>Add a response</Text>
                  <TextInput
                    placeholder="Type your response (optional)..."
                    value={responseText}
                    onChangeText={setResponseText}
                    multiline
                    style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 10, minHeight: 80, textAlignVertical: 'top', marginTop: 6 }}
                  />
                  <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14 }}>
                    <TouchableOpacity
                      onPress={async () => {
                        if (!selected) return;
                        const ref = doc(firestore, 'BugReports', user.id, 'reports', selected.id);
                        const st = (selected.status || '').toLowerCase();
                        const isPending = st === '' || st === 'to review' || st === 'to be reviewed' || st === 'pending';
                        // For pending reports, require a decision before confirm; for reviewed, allow response-only saves
                        if (isPending && !decision) return;
                        const payload: any = {};
                        // Always ensure status stays reviewed after confirm
                        payload.status = 'reviewed';
                        // If a decision is chosen (should only be possible when pending), apply it
                        if (decision) {
                          payload.approved = (decision === 'approved');
                          payload.approvalStatus = decision === 'approved' ? 'Approved' : 'Rejected';
                        } else {
                          // No new decision: keep existing approval fields if present
                          if (typeof selected.approved === 'boolean') payload.approved = selected.approved;
                          if (selected.approvalStatus) payload.approvalStatus = selected.approvalStatus;
                        }
                        if (responseText?.trim()) payload.response = responseText.trim();
                        await updateDoc(ref, payload);
                        setDetailsOpen(false);
                        setSelected(null);
                        setResponseText('');
                        setDecision(null);
                        await loadReports();
                      }}
                      style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: ((() => { const st2 = (selected?.status || '').toLowerCase(); const isPending2 = st2 === '' || st2 === 'to review' || st2 === 'pending'; return isPending2 && !decision; })()) ? '#9CA3AF' : '#1E3A8A', borderRadius: 8, marginRight: 8 }}
                    >
                      <Text style={{ color: '#fff', fontWeight: '700' }}>Confirm</Text>
                    </TouchableOpacity>
                    {(decision !== null) ? (
                      <TouchableOpacity onPress={() => { setDecision(null); }} style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#6B7280', borderRadius: 8, marginRight: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '700' }}>Back</Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity onPress={() => { setDetailsOpen(false); setDecision(null); }} style={{ paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#111827', borderRadius: 8 }}>
                      <Text style={{ color: '#fff', fontWeight: '700' }}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
                ) : null}
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </View>
    </View>
  );
}
