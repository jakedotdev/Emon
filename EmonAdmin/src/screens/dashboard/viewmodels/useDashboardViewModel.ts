import { useMemo, useState, useEffect, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import useDashboardData from '../managers/DashboardDataManager';
import { firestore } from '../../../services/firebase/firebaseConfig';
import { KPI } from '../components/KpiCard';

export default function useDashboardViewModel() {
  const [now] = useState(new Date());
  const { user, isAdmin, initializing } = useAuth();
  const { loading, kpis: dataKpis, series, recentUsers, recentDevices, recentRatings, reload } = useDashboardData();

  const [adminName, setAdminName] = useState<string | undefined>(undefined);
  const [adminPhoto, setAdminPhoto] = useState<string | undefined>(undefined);
  const [adminRole, setAdminRole] = useState<string>('');
  const [adminSince, setAdminSince] = useState<string>('');

  useEffect(() => {
    (async () => {
      if (!user?.uid) { setAdminName(undefined); setAdminPhoto(undefined); setAdminRole(''); return; }
      try {
        const uref = doc(firestore, 'users', user.uid);
        const usnap = await getDoc(uref);
        const data = usnap.exists() ? (usnap.data() as any) : {};
        const fullName = data?.displayName || (data?.firstName && data?.lastName ? `${data.firstName} ${data.lastName}` : undefined) || user.displayName || user.email || 'Admin';
        const photoURL = data?.photoURL || data?.avatarUrl || user.photoURL || undefined;
        const roleFromDoc: string | undefined = typeof data?.role === 'string' ? data.role : (Array.isArray(data?.roles) ? (data.roles[0] as string) : undefined);
        const role = roleFromDoc || (isAdmin ? 'Admin' : 'User');
        setAdminName(fullName);
        setAdminPhoto(photoURL);
        setAdminRole(role);

        // Resolve account creation date
        let createdDate: Date | undefined = undefined;
        try {
          const createdAt = (data as any)?.createdAt;
          if (createdAt?.toDate) {
            createdDate = createdAt.toDate();
          } else if (typeof createdAt?.seconds === 'number') {
            createdDate = new Date(createdAt.seconds * 1000);
          }
        } catch {}
        if (!createdDate) {
          const ct = (user as any)?.metadata?.creationTime as string | undefined;
          if (ct) {
            const d = new Date(ct);
            if (!isNaN(d.getTime())) createdDate = d;
          }
        }
        if (createdDate) {
          setAdminSince(createdDate.toLocaleDateString());
        } else {
          setAdminSince('');
        }
      } catch {
        setAdminName(user?.displayName || user?.email || 'Admin');
        setAdminPhoto(user?.photoURL || undefined);
        setAdminRole(isAdmin ? 'Admin' : 'User');
        const ct = (user as any)?.metadata?.creationTime as string | undefined;
        if (ct) {
          const d = new Date(ct);
          setAdminSince(!isNaN(d.getTime()) ? d.toLocaleDateString() : '');
        } else {
          setAdminSince('');
        }
      }
    })();
  }, [user?.uid, isAdmin]);

  const kpis: KPI[] = useMemo(() => {
    const lastN = (arr: number[] | undefined, n: number) => {
      if (!arr || arr.length === 0) return [] as number[];
      return arr.slice(Math.max(0, arr.length - n));
    };
    const lastNLabels = (arr: number[] | undefined, n: number) => {
      if (!arr || arr.length === 0) return [] as string[];
      const totalDays = arr.length;
      const start = Math.max(0, totalDays - n);
      const year = now.getFullYear();
      const month = now.getMonth();
      const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const labels: string[] = [];
      for (let i = start; i < totalDays; i++) {
        const day = i + 1; // index 0 => day 1
        labels.push(fmt(new Date(year, month, day)));
      }
      return labels;
    };
    return [
      { label: 'Total Users', value: dataKpis.totalUsers, icon: 'users', spark: lastN(series?.usersThisMonth, 7), sparkLabels: lastNLabels(series?.usersThisMonth, 7), route: 'Users' },
      { label: 'Devices Online', value: dataKpis.devicesOnline, icon: 'cpu', spark: lastN(series?.devicesOnlineThisMonth, 7), sparkLabels: lastNLabels(series?.devicesOnlineThisMonth, 7), route: 'Devices' },
      { label: 'Activated Devices', value: dataKpis.activatedDevices, icon: 'toggle-right', spark: lastN(series?.activatedDevicesThisMonth, 7), sparkLabels: lastNLabels(series?.activatedDevicesThisMonth, 7), route: 'Devices' },
      { label: 'Open Reports', value: dataKpis.openReports, icon: 'alert-circle', spark: lastN(series?.reportsThisMonth, 7), sparkLabels: lastNLabels(series?.reportsThisMonth, 7), route: 'Reports' },
    ];
  }, [dataKpis, series, now]);

  const recentUsersView = useMemo(() => {
    return recentUsers.map((u) => ({
      title: u.name || u.email || u.id,
      subtitle: u.email || 'New user',
    }));
  }, [recentUsers]);

  const recentDevicesView = useMemo(() => {
    return recentDevices.map((d) => ({
      title: d.name || d.id,
      subtitle: `${d.isConnected ? 'Online' : 'Offline'} · ${d.isActivated ? 'Activated' : 'Unassigned'}`,
    }));
  }, [recentDevices]);

  const recentRatingsView = useMemo(() => {
    return recentRatings.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      photoURL: r.photoURL,
      rating: r.rating ?? 0,
      app: r.app,
      feedback: r.feedback,
    }));
  }, [recentRatings]);

  const getRoleLabel = useCallback(() => {
    if (initializing) return '...';
    const roleRaw = adminRole || (isAdmin ? 'Admin' : 'User');
    return typeof roleRaw === 'string' ? (roleRaw.charAt(0).toUpperCase() + roleRaw.slice(1)) : 'User';
  }, [initializing, adminRole, isAdmin]);

  return {
    loading,
    now,
    kpis,
    recentUsersView,
    recentDevicesView,
    recentRatingsView,
    adminName,
    adminPhoto,
    adminRoleLabel: getRoleLabel(),
    adminSince,
    reload,
  };
}
