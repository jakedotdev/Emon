import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, getDocs, orderBy, query, doc, updateDoc, deleteDoc, collectionGroup, getDoc } from 'firebase/firestore';
import { firestore } from '../../../services/firebase/firebaseConfig';

export type ReportStatus = 'all' | 'to_review' | 'reviewed' | 'approved' | 'rejected';
export type ReportDoc = {
  id: string;
  title?: string;
  description?: string;
  type?: string;
  baseType?: string;
  status?: string;
  response?: string;
  createdAt?: any;
  updatedAt?: any;
};

export type FeedbackDoc = {
  id: string;
  feedback?: string;
  rating?: number;
  app?: string;
  createdAt?: any;
};

export default function ReportsDataManager() {
  // users discovery
  type UserLite = { id: string; email?: string; displayName?: string; reportCount?: number; feedbackCount?: number };
  const [users, setUsers] = useState<UserLite[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Reports section state
  const [selectedUserReports, setSelectedUserReports] = useState<UserLite | null>(null);
  const [queryTextReports, setQueryTextReports] = useState('');
  const [loadingReports, setLoadingReports] = useState(false);

  // reports
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [reportFilter, setReportFilter] = useState<ReportStatus>('all');
  const [reportSort, setReportSort] = useState<'newest' | 'oldest'>('newest');

  // feedback
  const [feedback, setFeedback] = useState<FeedbackDoc[]>([]);
  const [feedbackSort, setFeedbackSort] = useState<'newest' | 'oldest'>('newest');
  const [selectedUserFeedback, setSelectedUserFeedback] = useState<UserLite | null>(null);
  const [queryTextFeedback, setQueryTextFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const reportsUid = selectedUserReports?.id || '';
  const feedbackUid = selectedUserFeedback?.id || '';

  const loadReports = useCallback(async () => {
    if (!reportsUid) { setReports([]); return; }
    setLoadingReports(true);
    try {
      const base = collection(firestore, 'BugReports', reportsUid, 'reports');
      const q = query(base, orderBy('createdAt', reportSort === 'newest' ? 'desc' : 'asc'));
      const snap = await getDocs(q);
      let rows = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as ReportDoc[];
      if (reportFilter !== 'all') {
        rows = rows.filter(r => {
          const st = (r.status || '').toLowerCase();
          switch (reportFilter) {
            case 'to_review': return st === 'to review' || st === 'pending' || st === '';
            case 'reviewed': return st === 'reviewed';
            case 'approved': return st === 'approved';
            case 'rejected': return st === 'rejected';
            default: return true;
          }
        });
      }
      setReports(rows);
    } finally { setLoadingReports(false); }
  }, [reportsUid, firestore, reportSort, reportFilter]);

  const loadFeedback = useCallback(async () => {
    if (!feedbackUid) { setFeedback([]); return; }
    setLoadingFeedback(true);
    try {
      const base = collection(firestore, 'userFeedback', feedbackUid, 'feedback');
      const q = query(base, orderBy('createdAt', feedbackSort === 'newest' ? 'desc' : 'asc'));
      const snap = await getDocs(q);
      const rows = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as FeedbackDoc[];
      setFeedback(rows);
    } finally { setLoadingFeedback(false); }
  }, [feedbackUid, firestore, feedbackSort]);

  // Load distinct users who have reports/feedback and hydrate from users collection
  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const idsCount: Record<string, { reports: number; feedback: number }> = {};
      // collectionGroup over 'reports'
      const repSnap = await getDocs(query(collectionGroup(firestore, 'reports')));
      repSnap.forEach((d) => {
        const parts = d.ref.path.split('/'); // BugReports/{uid}/reports/{docId}
        if (parts.length >= 4) {
          const uid = parts[1];
          idsCount[uid] = idsCount[uid] || { reports: 0, feedback: 0 };
          idsCount[uid].reports += 1;
        }
      });
      // collectionGroup over 'feedback'
      const fbSnap = await getDocs(query(collectionGroup(firestore, 'feedback')));
      fbSnap.forEach((d) => {
        const parts = d.ref.path.split('/'); // userFeedback/{uid}/feedback/{docId}
        if (parts.length >= 4) {
          const uid = parts[1];
          idsCount[uid] = idsCount[uid] || { reports: 0, feedback: 0 };
          idsCount[uid].feedback += 1;
        }
      });

      const ids = Object.keys(idsCount);
      const hydrated: UserLite[] = [];
      // Fetch user docs one by one (client SDK lacks batch by IDs)
      for (const id of ids) {
        try {
          const uref = doc(firestore, 'users', id);
          const usnap = await getDoc(uref);
          const data = (usnap.exists() ? (usnap.data() as any) : {}) as any;
          hydrated.push({
            id,
            email: data?.email,
            displayName: data?.displayName || data?.name,
            reportCount: idsCount[id]?.reports || 0,
            feedbackCount: idsCount[id]?.feedback || 0,
          });
        } catch {}
      }
      setUsers(hydrated.sort((a, b) => (b.reportCount! + b.feedbackCount!) - (a.reportCount! + a.feedbackCount!)));
    } finally { setLoadingUsers(false); }
  }, []);

  const refresh = useCallback(async () => {
    await loadUsers();
    await Promise.all([loadReports(), loadFeedback()]);
  }, [loadReports, loadFeedback, loadUsers]);

  useEffect(() => { loadReports(); }, [reportFilter, reportSort, reportsUid]);
  useEffect(() => { loadFeedback(); }, [feedbackSort, feedbackUid]);

  // actions
  const markReviewed = useCallback(async (id: string) => {
    if (!reportsUid) return;
    const ref = doc(firestore, 'BugReports', reportsUid, 'reports', id);
    await updateDoc(ref, { status: 'reviewed' });
    await loadReports();
  }, [reportsUid, loadReports]);

  const deleteReport = useCallback(async (id: string) => {
    if (!reportsUid) return;
    const ref = doc(firestore, 'BugReports', reportsUid, 'reports', id);
    await deleteDoc(ref);
    await loadReports();
  }, [reportsUid, loadReports]);

  const deleteFeedback = useCallback(async (id: string) => {
    if (!feedbackUid) return;
    const ref = doc(firestore, 'userFeedback', feedbackUid, 'feedback', id);
    await deleteDoc(ref);
    await loadFeedback();
  }, [feedbackUid, loadFeedback]);

  return {
    // users
    users,
    loadingUsers,
    // reports section
    selectedUserReports, setSelectedUserReports,
    queryTextReports, setQueryTextReports,
    reports,
    reportFilter, setReportFilter,
    reportSort, setReportSort,
    loadingReports,
    feedback,
    feedbackSort, setFeedbackSort,
    // feedback section
    selectedUserFeedback, setSelectedUserFeedback,
    queryTextFeedback, setQueryTextFeedback,
    loadingFeedback,
    // derived
    filteredUsersReports: users.filter(u => {
      if ((u.reportCount || 0) <= 0) return false;
      const q = queryTextReports.trim().toLowerCase();
      if (!q) return true;
      return (
        (u.email || '').toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    }),
    filteredUsersFeedback: users.filter(u => {
      if ((u.feedbackCount || 0) <= 0) return false;
      const q = queryTextFeedback.trim().toLowerCase();
      if (!q) return true;
      return (
        (u.email || '').toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    }),
    // ops
    refresh,
    markReviewed,
    deleteReport,
    deleteFeedback,
  };
}
