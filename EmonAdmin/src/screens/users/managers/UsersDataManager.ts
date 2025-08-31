import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { firestore } from '../../../services/firebase/firebaseConfig';
import type { UserItem } from '../components/UsersList';
import { getProfileImageURL } from '../../../services/storage/profileImageService';

export default function UsersDataManager() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch regular users and admins in parallel
      const [usersSnap, adminsSnap] = await Promise.all([
        getDocs(collection(firestore, 'users')),
        getDocs(collection(firestore, 'admins')),
      ]);

      const usersList: UserItem[] = [];

      // Process admins FIRST
      adminsSnap.forEach((d) => {
        const data = d.data() as any;
        const displayName = data?.displayName || data?.fullName || `${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim() || undefined;
        const directPhoto = (typeof data?.photoURL === 'string' && data.photoURL.length > 0)
          ? data.photoURL
          : (typeof data?.profileImage === 'string' && data.profileImage.length > 0 ? data.profileImage : undefined);
        usersList.push({
          id: d.id,
          email: data?.email,
          displayName,
          role: 'admin',
          profileImageUrl: directPhoto,
        });
      });

      // Then process regular users to override with richer profile fields
      usersSnap.forEach((d) => {
        const data = d.data() as any;
        const displayName = data?.displayName || data?.fullName || `${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim() || undefined;
        const directPhoto = (typeof data?.photoURL === 'string' && data.photoURL.length > 0)
          ? data.photoURL
          : (typeof data?.profileImage === 'string' && data.profileImage.length > 0 ? data.profileImage : undefined);
        usersList.push({
          id: d.id,
          email: data?.email,
          displayName,
          role: (data?.role as string) || 'user',
          profileImageUrl: directPhoto,
        });
      });

      // Deduplicate by id (admins first, then users enrich). Avoid overwriting with undefined/empty.
      const dedupMap = new Map<string, UserItem>();
      for (const u of usersList) {
        const prev = dedupMap.get(u.id);
        if (!prev) {
          dedupMap.set(u.id, u);
          continue;
        }
        dedupMap.set(u.id, {
          id: u.id,
          email: u.email ?? prev.email,
          displayName: u.displayName ?? prev.displayName,
          role: (prev.role === 'admin' || u.role === 'admin') ? 'admin' : (u.role ?? prev.role),
          profileImageUrl: u.profileImageUrl ?? prev.profileImageUrl,
        });
      }
      const merged = Array.from(dedupMap.values());

      // Attempt to resolve Storage URLs for users without profileImageUrl
      const withImages = await Promise.all(
        merged.map(async (u) => {
          if (u.profileImageUrl && typeof u.profileImageUrl === 'string' && u.profileImageUrl.length > 0) {
            return u;
          }
          const url = await getProfileImageURL(u.id);
          return { ...u, profileImageUrl: url || undefined } as UserItem;
        })
      );

      // Sort by displayName/email
      withImages.sort((a, b) => (a.displayName || a.email || a.id).localeCompare(b.displayName || b.email || b.id));

      setUsers(withImages);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deleteAccount = useCallback(async (user: UserItem) => {
    const coll = user.role?.toLowerCase?.() === 'admin' ? 'admins' : 'users';
    await deleteDoc(doc(firestore, coll, user.id));
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
  }, []);

  return { users, loading, reload: load, deleteAccount };
}
