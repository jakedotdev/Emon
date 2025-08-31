import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, collectionGroup, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { firestore } from '../../../services/firebase/firebaseConfig';

export type DashboardKpis = {
  totalUsers: number;
  devicesOnline: number;
  activatedDevices: number;
  openReports: number;
};

export type DashboardSeries = {
  usersThisMonth: number[]; // per-day counts for current month
  devicesOnlineThisMonth: number[]; // flat series using current online count
  activatedDevicesThisMonth: number[]; // per-day activations if available, else flat
  reportsThisMonth: number[]; // per-day created reports for current month
};

export type RecentUser = { id: string; name?: string; email?: string; createdAt?: any };
export type RecentDevice = { id: string; name?: string; isActivated?: boolean; isConnected?: boolean; updatedAt?: any };
export type RecentRating = { id: string; app?: string; rating?: number; feedback?: string; createdAt?: any; userId?: string; fullName?: string; photoURL?: string };

export default function useDashboardData() {
  const [loading, setLoading] = useState(false);
  const [kpis, setKpis] = useState<DashboardKpis>({ totalUsers: 0, devicesOnline: 0, activatedDevices: 0, openReports: 0 });
  const [series, setSeries] = useState<DashboardSeries>({ usersThisMonth: [], devicesOnlineThisMonth: [], activatedDevicesThisMonth: [], reportsThisMonth: [] });
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentDevices, setRecentDevices] = useState<RecentDevice[]>([]);
  const [recentRatings, setRecentRatings] = useState<RecentRating[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch users + admins
      const [uSnap, aSnap] = await Promise.all([
        getDocs(collection(firestore, 'users')),
        getDocs(collection(firestore, 'admins')),
      ]);
      const ids = new Set<string>();
      const rUsers: RecentUser[] = [];
      // Prepare current month boundaries
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth(); // 0-11
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const usersPerDay = Array.from({ length: daysInMonth }, () => 0);
      uSnap.forEach((d) => {
        ids.add(d.id);
        const data = d.data() as any;
        rUsers.push({ id: d.id, name: data?.displayName || data?.fullName || data?.name, email: data?.email, createdAt: (data as any)?.createdAt });
        // Count user createdAt if within current month
        try {
          const ca = (data as any)?.createdAt;
          let cdate: Date | undefined;
          if (ca?.toDate) cdate = ca.toDate();
          else if (typeof ca?.seconds === 'number') cdate = new Date(ca.seconds * 1000);
          if (cdate && cdate.getFullYear() === year && cdate.getMonth() === month) {
            const idx = cdate.getDate() - 1;
            if (idx >= 0 && idx < daysInMonth) usersPerDay[idx] += 1;
          }
        } catch {}
      });
      aSnap.forEach((d) => {
        ids.add(d.id);
      });

      // Fetch devices and compute counts
      const devSnap = await getDocs(collection(firestore, 'devices'));
      let online = 0;
      let activated = 0;
      const rDevices: RecentDevice[] = [];
      // Attempt to derive activation counts per day if activatedAt exists
      const activatedPerDay = Array.from({ length: daysInMonth }, () => 0);
      devSnap.forEach((d) => {
        const data = d.data() as any;
        if (data?.isConnected) online += 1;
        if (data?.isActivated) activated += 1;
        rDevices.push({ id: d.id, name: data?.name || data?.deviceName || d.id, isActivated: !!data?.isActivated, isConnected: !!data?.isConnected, updatedAt: (data as any)?.updatedAt });
        try {
          const aa = (data as any)?.activatedAt;
          let adate: Date | undefined;
          if (aa?.toDate) adate = aa.toDate();
          else if (typeof aa?.seconds === 'number') adate = new Date(aa.seconds * 1000);
          if (adate && adate.getFullYear() === year && adate.getMonth() === month) {
            const idx = adate.getDate() - 1;
            if (idx >= 0 && idx < daysInMonth) activatedPerDay[idx] += 1;
          }
        } catch {}
      });

      // Fetch reports counts using collectionGroup('reports')
      let openReports = 0;
      const reportsPerDay = Array.from({ length: daysInMonth }, () => 0);
      try {
        const repCg = collectionGroup(firestore, 'reports');
        const repSnap = await getDocs(repCg);
        repSnap.forEach((d) => {
          const data = d.data() as any;
          const st = (data?.status || '').toLowerCase().trim();
          // Consider open unless explicitly closed
          const closed = st === 'reviewed' || st === 'approved' || st === 'rejected' || st === 'closed' || st === 'resolved';
          if (!closed) openReports += 1;
          // createdAt per-day for this month
          try {
            const ca = (data as any)?.createdAt;
            let cdate: Date | undefined;
            if (ca?.toDate) cdate = ca.toDate();
            else if (typeof ca?.seconds === 'number') cdate = new Date(ca.seconds * 1000);
            if (cdate && cdate.getFullYear() === year && cdate.getMonth() === month) {
              const idx = cdate.getDate() - 1;
              if (idx >= 0 && idx < daysInMonth) reportsPerDay[idx] += 1;
            }
          } catch {}
        });
      } catch {}

      // Sort recents by timestamp fallback to id
      const usersSorted = rUsers
        .slice()
        .sort((a, b) => {
          const ta = (a.createdAt?.toMillis?.() ?? 0) as number;
          const tb = (b.createdAt?.toMillis?.() ?? 0) as number;
          if (tb !== ta) return tb - ta;
          return (b.id > a.id ? 1 : -1);
        })
        .slice(0, 3);

      const devicesSorted = rDevices
        .slice()
        .sort((a, b) => {
          const ta = (a.updatedAt?.toMillis?.() ?? 0) as number;
          const tb = (b.updatedAt?.toMillis?.() ?? 0) as number;
          if (tb !== ta) return tb - ta;
          return (b.id > a.id ? 1 : -1);
        })
        .slice(0, 3);

      // Fetch recent ratings via collectionGroup under userFeedback/*/feedback
      try {
        const APP_NAME = 'EMON User App';

        async function getFromSubcollection(subName: string, withAppFilter: boolean, ordered: boolean) {
          const cg = collectionGroup(firestore, subName);
          try {
            const base = withAppFilter ? query(cg, where('app', '==', APP_NAME)) : cg;
            const qy = ordered ? query(base, orderBy('createdAt', 'desc'), limit(3)) : (withAppFilter ? query(cg, where('app', '==', APP_NAME)) : cg);
            const snap = await getDocs(ordered ? qy : (withAppFilter ? qy : query(cg)));
            const arr: RecentRating[] = [];
            snap.forEach((d) => {
              const data = d.data() as any;
              const userId = (d.ref.parent.parent as any)?.id as string | undefined;
              arr.push({ id: d.id, app: data?.app, rating: data?.rating, feedback: data?.feedback, createdAt: data?.createdAt, userId });
            });
            return arr;
          } catch (err) {
            console.debug(`Query failed for subcollection=${subName}, withAppFilter=${withAppFilter}, ordered=${ordered}:`, err);
            return [] as RecentRating[];
          }
        }

        // Strategy: try ordered with filter -> unordered with filter -> unordered without filter
        let ratings: RecentRating[] = await getFromSubcollection('feedback', true, true);
        if (ratings.length === 0) ratings = await getFromSubcollection('feedback', true, false);
        if (ratings.length === 0) ratings = await getFromSubcollection('feedback', false, false);
        // Try alternate subcollection name 'feedbacks'
        if (ratings.length === 0) ratings = await getFromSubcollection('feedbacks', true, true);
        if (ratings.length === 0) ratings = await getFromSubcollection('feedbacks', true, false);
        if (ratings.length === 0) ratings = await getFromSubcollection('feedbacks', false, false);

        // Sort and trim
        ratings.sort((a, b) => {
          const ta = (a.createdAt?.toMillis?.() ?? 0) as number;
          const tb = (b.createdAt?.toMillis?.() ?? 0) as number;
          if (tb !== ta) return tb - ta;
          return (b.id > a.id ? 1 : -1);
        });
        const top = ratings.slice(0, 3);

        // hydrate user profiles for the ones we keep
        const uids = Array.from(new Set(top.map(r => r.userId).filter(Boolean))) as string[];
        if (uids.length) {
          await Promise.all(uids.map(async (uid) => {
            try {
              const usnap = await getDoc(doc(firestore, 'users', uid));
              if (usnap.exists()) {
                const u = usnap.data() as any;
                const fullName = u?.displayName || (u?.firstName && u?.lastName ? `${u.firstName} ${u.lastName}` : undefined) || u?.name || u?.email || uid;
                const photoURL = u?.photoURL || u?.avatarUrl;
                top.forEach(r => { if (r.userId === uid) { r.fullName = fullName; r.photoURL = photoURL; } });
              }
            } catch {}
          }));
        }
        console.debug('Recent ratings fetched count:', top.length);
        setRecentRatings(top);
      } catch (e) {
        console.warn('Fetching feedback failed:', e);
      }

      setKpis({ totalUsers: ids.size, devicesOnline: online, activatedDevices: activated, openReports });
      // Build series: users per day (from createdAt), devices online flat line, activated devices per day if available else flat
      const devicesOnlineSeries = Array.from({ length: daysInMonth }, () => online);
      const hasAnyActivatedAt = activatedPerDay.some((x) => x > 0);
      const activatedSeries = hasAnyActivatedAt ? activatedPerDay : Array.from({ length: daysInMonth }, () => activated);
      setSeries({ usersThisMonth: usersPerDay, devicesOnlineThisMonth: devicesOnlineSeries, activatedDevicesThisMonth: activatedSeries, reportsThisMonth: reportsPerDay });
      setRecentUsers(usersSorted);
      setRecentDevices(devicesSorted);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { loading, kpis, series, recentUsers, recentDevices, recentRatings, reload: load };
}
