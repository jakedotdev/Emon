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

      usersSnap.forEach((d) => {
        const data = d.data() as any;
        usersList.push({
          id: d.id,
          email: data?.email,
          displayName: data?.displayName || data?.fullName || `${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim() || undefined,
          role: (data?.role as string) || 'user',
          profileImageUrl: typeof data?.profileImage === 'string' && data.profileImage.length > 0 ? data.profileImage : undefined,
        });
      });

      adminsSnap.forEach((d) => {
        const data = d.data() as any;
        usersList.push({
          id: d.id,
          email: data?.email,
          displayName: data?.displayName || `${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim() || undefined,
          role: 'admin',
          profileImageUrl: typeof data?.profileImage === 'string' && data.profileImage.length > 0 ? data.profileImage : undefined,
        });
      });

      // Deduplicate by id (in case a uid exists in both collections)
      const dedupMap = new Map<string, UserItem>();
      for (const u of usersList) {
        dedupMap.set(u.id, { ...dedupMap.get(u.id), ...u });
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
