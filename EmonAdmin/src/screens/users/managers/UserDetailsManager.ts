import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { firestore } from '../../../services/firebase/firebaseConfig';

export type UserProfile = {
  id: string;
  email?: string;
  displayName?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  photoURL?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  lastLogin?: string;
};

export type DeviceItem = { id: string; name?: string; model?: string };
export type ApplianceItem = { id: string; name?: string; type?: string };

export default function useUserDetailsManager(userId: string) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [appliances, setAppliances] = useState<ApplianceItem[]>([]);

  function formatTimestamp(value: any): string {
    if (!value) return '-';
    try {
      // Firestore Timestamp
      if (typeof value?.toDate === 'function') {
        const d: Date = value.toDate();
        return d.toLocaleString();
      }
      // seconds/nanoseconds object
      if (typeof value?.seconds === 'number') {
        const d = new Date(value.seconds * 1000);
        return d.toLocaleString();
      }
      // ISO string or Date
      if (value instanceof Date) return value.toLocaleString();
      if (typeof value === 'string') return value;
    } catch {}
    return String(value);
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        // Profile from both collections, users takes precedence, then admins
        const [userDoc, adminDoc] = await Promise.all([
          getDoc(doc(firestore, 'users', userId)),
          getDoc(doc(firestore, 'admins', userId)),
        ]);

        const dataUsers = userDoc.exists() ? (userDoc.data() as any) : null;
        const dataAdmins = adminDoc.exists() ? (adminDoc.data() as any) : null;
        // Merge so that users overrides admins, but missing fields fall back to admins
        const src = { ...(dataAdmins ?? {}), ...(dataUsers ?? {}) } as any;

        if (!mounted) return;

        // Derive names
        const derivedDisplay = src?.displayName ?? undefined;
        const derivedFull = (src?.fullName || `${src?.firstName ?? ''} ${src?.lastName ?? ''}`.trim()) || undefined;

        setProfile({
          id: userId,
          email: src?.email ?? dataAdmins?.email ?? dataUsers?.email,
          displayName: derivedDisplay,
          fullName: derivedFull,
          firstName: src?.firstName ?? dataAdmins?.firstName,
          lastName: src?.lastName ?? dataAdmins?.lastName,
          photoURL: src?.photoURL ?? dataAdmins?.photoURL,
          role: (src?.role as string) || (dataAdmins ? 'admin' : 'user'),
          status: src?.status ?? 'active',
          createdAt: formatTimestamp(src?.createdAt),
          lastLogin: formatTimestamp(src?.lastLogin) || '—',
        });

        // Devices (by ownerId/userId)
        try {
          const q1 = query(collection(firestore, 'devices'), where('ownerId', '==', userId));
          const snap1 = await getDocs(q1);
          const list1: DeviceItem[] = [];
          snap1.forEach((doc) => {
            const d = doc.data() as any;
            list1.push({ id: doc.id, name: d?.name, model: d?.model });
          });
          if (mounted) setDevices(list1);
        } catch {
          if (mounted) setDevices([]);
        }

        // Appliances (by userId)
        try {
          const q2 = query(collection(firestore, 'appliances'), where('userId', '==', userId));
          const snap2 = await getDocs(q2);
          const list2: ApplianceItem[] = [];
          snap2.forEach((doc) => {
            const d = doc.data() as any;
            list2.push({ id: doc.id, name: d?.name, type: d?.type });
          });
          if (mounted) setAppliances(list2);
        } catch {
          if (mounted) setAppliances([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [userId]);

  return { loading, profile, devices, appliances };
}
