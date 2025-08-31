import { useCallback, useEffect, useState } from 'react';
import { collection, collectionGroup, getDocs, query, where } from 'firebase/firestore';
import { firestore } from '../../services/firebase/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationItem = {
  id: string;
  type: 'new_user_no_device' | 'bug_report' | 'user_feedback';
  title: string;
  subtitle?: string;
  createdAt?: any;
  payload?: any;
};

export default function useNotifications() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const STORAGE_KEYS = {
    read: 'notifications_read_ids',
    dismissed: 'notifications_dismissed_ids',
  } as const;

  const loadPersisted = useCallback(async () => {
    try {
      const [r, d] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.read),
        AsyncStorage.getItem(STORAGE_KEYS.dismissed),
      ]);
      if (r) setReadIds(new Set(JSON.parse(r)));
      if (d) setDismissedIds(new Set(JSON.parse(d)));
    } catch {}
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const results: NotificationItem[] = [];

      // 1) New users with no activated devices yet
      try {
        const usersSnap = await getDocs(collection(firestore, 'users'));
        const devicesSnap = await getDocs(collection(firestore, 'devices'));
        const userHasActivated: Record<string, boolean> = {};
        devicesSnap.forEach((d) => {
          const data = d.data() as any;
          const uid = data?.userId || data?.ownerId;
          if (uid && data?.isActivated) userHasActivated[uid] = true;
        });
        usersSnap.forEach((u) => {
          const data = u.data() as any;
          const name = data?.displayName || data?.name || data?.email || u.id;
          if (!userHasActivated[u.id]) {
            results.push({
              id: `nu-${u.id}`,
              type: 'new_user_no_device',
              title: `New user: ${name}`,
              subtitle: 'No activated device yet',
              createdAt: (data as any)?.createdAt,
              payload: { userId: u.id, email: data?.email, name },
            });
          }
        });
      } catch {}

      // 2) New bug reports (TO BE REVIEWED)
      try {
        const pendingStatuses = ['TO BE REVIEWED', 'to_be_reviewed', 'pending'];
        const reportsSnap = await getDocs(collection(firestore, 'BugReports'));
        reportsSnap.forEach((r) => {
          const data = r.data() as any;
          const status = String(data?.status || '').trim();
          if (pendingStatuses.includes(status)) {
            results.push({
              id: `br-${r.id}`,
              type: 'bug_report',
              title: 'New bug report',
              subtitle: data?.title || data?.summary || 'Pending review',
              createdAt: (data as any)?.createdAt,
              payload: { reportId: r.id },
            });
          }
        });
      } catch {}

      // 3) New user feedbacks (latest few)
      try {
        const cg = collectionGroup(firestore, 'feedback');
        const snap = await getDocs(query(cg, where('app', '==', 'EMON User App')));
        snap.forEach((d) => {
          const data = d.data() as any;
          results.push({
            id: `fb-${d.id}`,
            type: 'user_feedback',
            title: `Feedback: ${typeof data?.rating === 'number' ? `${data.rating}/5` : 'New feedback'}`,
            subtitle: (data?.feedback || '').slice(0, 80),
            createdAt: data?.createdAt,
            payload: { feedbackId: d.id, userId: (d.ref.parent.parent as any)?.id },
          });
        });
      } catch {}

      // Sort by createdAt desc when possible
      results.sort((a, b) => {
        const ta = (a.createdAt?.toMillis?.() ?? 0) as number;
        const tb = (b.createdAt?.toMillis?.() ?? 0) as number;
        if (tb !== ta) return tb - ta;
        return a.id > b.id ? -1 : 1;
      });

      // apply dismiss filter
      const filtered = results.filter((it) => !dismissedIds.has(it.id));
      setItems(filtered);
    } finally {
      setLoading(false);
    }
  }, [dismissedIds]);

  useEffect(() => { loadPersisted(); }, [loadPersisted]);
  useEffect(() => { load(); }, [load]);

  // persistors
  const persistRead = useCallback(async (set: Set<string>) => {
    try { await AsyncStorage.setItem(STORAGE_KEYS.read, JSON.stringify(Array.from(set))); } catch {}
  }, []);
  const persistDismissed = useCallback(async (set: Set<string>) => {
    try { await AsyncStorage.setItem(STORAGE_KEYS.dismissed, JSON.stringify(Array.from(set))); } catch {}
  }, []);

  const markAsRead = useCallback((id: string) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistRead(next);
      return next;
    });
  }, [persistRead]);

  const markAllAsRead = useCallback(() => {
    setReadIds((prev) => {
      const next = new Set(prev);
      items.forEach((it) => next.add(it.id));
      persistRead(next);
      return next;
    });
  }, [items, persistRead]);

  const dismiss = useCallback((id: string) => {
    setDismissedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistDismissed(next);
      return next;
    });
    // also remove from current list immediately
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, [persistDismissed]);

  const totalUnread = items.reduce((acc, it) => acc + (readIds.has(it.id) ? 0 : 1), 0);
  const isRead = useCallback((id: string) => readIds.has(id), [readIds]);

  return { loading, items, totalUnread, reload: load, markAsRead, markAllAsRead, dismiss, isRead };
}
