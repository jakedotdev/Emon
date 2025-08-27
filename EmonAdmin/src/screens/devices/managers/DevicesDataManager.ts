import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, doc, getDoc, getDocs, query, where, writeBatch, serverTimestamp, setDoc } from 'firebase/firestore';
import { ref as dbRef, set as dbSet, get as dbGet } from 'firebase/database';
import { firestore, database } from '../../../services/firebase/firebaseConfig';
import type { DeviceItem } from '../components/DevicesList';

export default function DevicesDataManager() {
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'activated' | 'unassigned'>('all');
  const [onlineFilter, setOnlineFilter] = useState<'all' | 'online' | 'offline'>('all');
  // assignment flow state
  const [emailQuery, setEmailQuery] = useState('');
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [userResults, setUserResults] = useState<Array<{ id: string; email: string; displayName?: string }>>([]);
  const [selectedUser, setSelectedUser] = useState<{ id: string; email: string; displayName?: string } | null>(null);
  const [availableDevices, setAvailableDevices] = useState<DeviceItem[]>([]);
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<Set<string>>(new Set());
  const [activating, setActivating] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [usersWithoutDevicesCount, setUsersWithoutDevicesCount] = useState<number>(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(firestore, 'devices'));
      const items: DeviceItem[] = [];
      const ownerIds: Set<string> = new Set();
      snap.forEach((docu) => {
        const data = docu.data() as any;
        const uid = data?.userId ?? null;
        if (uid) ownerIds.add(uid);
        items.push({
          id: docu.id,
          name: data?.name || data?.deviceName || docu.id,
          status: data?.isActivated ? 'activated' : 'unassigned',
          online: !!data?.isConnected,
          assignedTo: uid,
          serialNumber: data?.serialNumber,
        } as DeviceItem);
      });
      // enrich owner names/emails
      const ownerMap = new Map<string, { name?: string; email?: string }>();
      await Promise.all(
        Array.from(ownerIds).map(async (uid) => {
          try {
            const uref = doc(firestore, 'users', uid);
            const usnap = await getDoc(uref);
            if (usnap.exists()) {
              const udata = usnap.data() as any;
              ownerMap.set(uid, { name: udata?.displayName || udata?.name || udata?.fullName, email: udata?.email });
            }
          } catch {}
        })
      );
      items.forEach((it) => {
        if (it.assignedTo) {
          const meta = ownerMap.get(it.assignedTo);
          (it as any).ownerName = meta?.name || null;
          (it as any).ownerEmail = meta?.email || null;
        } else {
          (it as any).ownerName = null;
          (it as any).ownerEmail = null;
        }
      });
      setDevices(items);
      setLoading(false);

      // update count of users without activated devices
      try {
        const activatedUserIds = new Set<string>(
          items.filter((d) => d.status === 'activated' && d.assignedTo).map((d) => d.assignedTo!)
        );
        const uSnap = await getDocs(collection(firestore, 'users'));
        let without = 0;
        uSnap.forEach((u) => { if (!activatedUserIds.has(u.id)) without += 1; });
        setUsersWithoutDevicesCount(without);
      } catch {}
    } catch (e) {
      setLoading(false);
    }
  }, []);

  // Close the results section
  const closeSearchResults = useCallback(() => {
    setEmailQuery('');
    setUserResults([]);
    setSelectedUser(null);
    setAvailableDevices([]);
    setSelectedDeviceIds(new Set());
    setAssignError(null);
  }, []);

  // Populate SearchResults with users who do not have an activated device
  const showUsersWithoutActivated = useCallback(async () => {
    setSearchingUsers(true);
    setAssignError(null);
    setEmailQuery('');
    try {
      // ensure we have latest devices
      const devSnap = await getDocs(collection(firestore, 'devices'));
      const activatedUserIds = new Set<string>();
      devSnap.forEach((d) => {
        const data = d.data() as any;
        if (data?.isActivated && data?.userId) activatedUserIds.add(data.userId as string);
      });
      const usersCol = collection(firestore, 'users');
      const uSnap = await getDocs(usersCol);
      const list: Array<{ id: string; email: string; displayName?: string }> = [];
      uSnap.forEach((u) => {
        if (!activatedUserIds.has(u.id)) {
          const ud = u.data() as any;
          list.push({ id: u.id, email: ud?.email || '', displayName: ud?.displayName || ud?.name });
        }
      });
      setUserResults(list);
    } catch (e: any) {
      setAssignError(e?.message || 'Failed to load users');
    } finally {
      setSearchingUsers(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter((d) => {
      const matchesSearch = q
        ? (d.name || '').toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || (d as any).serialNumber?.toLowerCase?.().includes(q)
        : true;
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'activated'
          ? (d as any)?.assignedTo
          : !(d as any)?.assignedTo;
      const matchesOnline =
        onlineFilter === 'all'
          ? true
          : onlineFilter === 'online'
          ? (d as any)?.online
          : !(d as any)?.online;
      return matchesSearch && matchesStatus && matchesOnline;
    });
  }, [devices, search, statusFilter, onlineFilter]);

  // Assignment flow functions
  const searchUsers = useCallback(async (email: string) => {
    const cleaned = email.trim();
    setEmailQuery(cleaned);
    setSearchingUsers(true);
    setAssignError(null);
    setSelectedUser(null);
    setAvailableDevices([]);
    setSelectedDeviceIds(new Set());
    try {
      const usersCol = collection(firestore, 'users');
      const q1 = query(usersCol, where('email', '==', cleaned));
      const snap1 = await getDocs(q1);
      const results: Array<{ id: string; email: string; displayName?: string }> = [];
      snap1.forEach((d) => {
        const data = d.data() as any;
        results.push({ id: d.id, email: data?.email || '', displayName: data?.displayName || data?.name });
      });
      if (results.length === 0) {
        const lower = cleaned.toLowerCase();
        // exact lowercase match
        const q2 = query(usersCol, where('emailLower', '==', lower));
        const snap2 = await getDocs(q2);
        snap2.forEach((d) => {
          const data = d.data() as any;
          results.push({ id: d.id, email: data?.email || data?.emailLower || '', displayName: data?.displayName || data?.name });
        });
        // prefix search for partial matches (requires index on users.emailLower)
        if (results.length === 0 && lower.length >= 2) {
          const q3 = query(
            usersCol,
            where('emailLower', '>=', lower),
            where('emailLower', '<=', lower + '\uf8ff')
          );
          const snap3 = await getDocs(q3);
          snap3.forEach((d) => {
            const data = d.data() as any;
            results.push({ id: d.id, email: data?.email || data?.emailLower || '', displayName: data?.displayName || data?.name });
          });
        }
      }
      setUserResults(results);
    } catch (e: any) {
      setAssignError(e?.message || 'Failed to search users');
    } finally {
      setSearchingUsers(false);
    }
  }, []);

  const selectUserForActivation = useCallback(async (user: { id: string; email: string; displayName?: string }) => {
    setSelectedUser(user);
    setSelectedDeviceIds(new Set());
    // load available devices: not activated and no userId assigned
    try {
      const devCol = collection(firestore, 'devices');
      const q1 = query(devCol, where('isActivated', '==', false));
      const snap = await getDocs(q1);
      const items: DeviceItem[] = [];
      snap.forEach((d) => {
        const data = d.data() as any;
        if (data?.userId == null) {
          items.push({
            id: d.id,
            name: data?.name || data?.deviceName || d.id,
            status: 'unassigned',
            online: !!data?.isConnected,
            assignedTo: null,
            serialNumber: data?.serialNumber,
          });
        }
      });
      setAvailableDevices(items);
    } catch (e: any) {
      setAssignError(e?.message || 'Failed to load available devices');
    }
  }, []);

  const toggleSelectDevice = useCallback((deviceId: string) => {
    setSelectedDeviceIds((prev) => {
      const next = new Set(prev);
      if (next.has(deviceId)) next.delete(deviceId);
      else next.add(deviceId);
      return next;
    });
  }, []);

  const activateSelected = useCallback(async () => {
    if (!selectedUser || selectedDeviceIds.size === 0) return;
    setActivating(true);
    setAssignError(null);
    try {
      const batch = writeBatch(firestore);
      selectedDeviceIds.forEach((id) => {
        const ref = doc(firestore, 'devices', id);
        batch.update(ref, {
          userId: selectedUser.id,
          isActivated: true,
          activatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      // refresh devices and available list
      await load();
      // reset assignment UI so sections are hidden
      setSelectedUser(null);
      setUserResults([]);
      setEmailQuery('');
      setAvailableDevices([]);
      setSelectedDeviceIds(new Set());
    } catch (e: any) {
      setAssignError(e?.message || 'Failed to activate devices');
    } finally {
      setActivating(false);
    }
  }, [load, selectedDeviceIds, selectedUser, selectUserForActivation]);

  const closeAssignment = useCallback(() => {
    setSelectedUser(null);
    setUserResults([]);
    setEmailQuery('');
    setAvailableDevices([]);
    setSelectedDeviceIds(new Set());
    setAssignError(null);
  }, []);

  const createDevice = useCallback(async (serial: string, name?: string) => {
    const cleaned = (serial || '').trim();
    if (!cleaned) throw new Error('Serial number is required');
    setCreating(true);
    try {
      // determine default name if not provided: Device <next number>
      let finalName = (name?.trim() || '');
      if (!finalName) {
        let maxN = 0;
        const re = /^Device\s*(\d+)$/i;
        devices.forEach((d) => {
          const m = (d.name || '').match(re);
          if (m) {
            const n = parseInt(m[1], 10);
            if (!isNaN(n)) maxN = Math.max(maxN, n);
          }
        });
        finalName = `Device ${maxN + 1}`;
      }
      // ensure serial is unique among devices
      const devCol = collection(firestore, 'devices');
      const existsQ = query(devCol, where('serialNumber', '==', cleaned));
      const existsSnap = await getDocs(existsQ);
      if (!existsSnap.empty) throw new Error('A device with this serial already exists');
      // create new device with auto-generated id
      // determine next SensorReadings_N key for RTDB seeding
      const rootSnap = await dbGet(dbRef(database));
      const rootVal = rootSnap.exists() ? (rootSnap.val() as Record<string, any>) : {};
      let maxN = 0;
      Object.keys(rootVal).forEach((k) => {
        const m = k.match(/^SensorReadings(?:_(\d+))?$/);
        if (m) {
          const n = m[1] ? parseInt(m[1], 10) : 1;
          if (!isNaN(n)) maxN = Math.max(maxN, n);
        }
      });
      const nextN = maxN + 1;
      const sensorKey = nextN === 1 ? 'SensorReadings' : `SensorReadings_${nextN}`;
      // create Firestore device (do not persist sensorNodeKey; we'll resolve it on demand)
      const ref = doc(devCol);
      await setDoc(ref, {
        serialNumber: cleaned,
        name: finalName,
        isActivated: false,
        isConnected: false,
        userId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      // seed Realtime Database under computed node with initial values
      await dbSet(dbRef(database, sensorKey), {
        applianceState: true,
        current: 0,
        energy: 0,
        power: 0,
        resetEnergy: false,
        resetInProgress: false,
        runtimehr: 0,
        runtimemin: 0,
        runtimesec: 0,
        serialNumber: cleaned,
        timestamp: Date.now(),
        voltage: 0,
      });
      await load();
    } finally {
      setCreating(false);
    }
  }, [devices, load]);

  const renameDevice = useCallback(async (deviceId: string, newName: string) => {
    const ref = doc(firestore, 'devices', deviceId);
    const batch = writeBatch(firestore);
    batch.update(ref, { name: newName, updatedAt: serverTimestamp() });
    await batch.commit();
    await load();
  }, [load]);

  const deactivateDevice = useCallback(async (deviceId: string) => {
    const ref = doc(firestore, 'devices', deviceId);
    const batch = writeBatch(firestore);
    batch.update(ref, { isActivated: false, userId: null, updatedAt: serverTimestamp() });
    await batch.commit();
    await load();
  }, [load]);

  const transferDeviceByEmail = useCallback(async (deviceId: string, email: string) => {
    const usersCol = collection(firestore, 'users');
    const cleaned = email.trim();
    const lower = cleaned.toLowerCase();
    const q = query(usersCol, where('emailLower', '==', lower));
    const snap = await getDocs(q);
    if (snap.empty) throw new Error('User not found');
    const userDoc = snap.docs[0];
    const ref = doc(firestore, 'devices', deviceId);
    const batch = writeBatch(firestore);
    batch.update(ref, { userId: userDoc.id, isActivated: true, updatedAt: serverTimestamp() });
    await batch.commit();
    await load();
  }, [load]);

  const unregisterDevice = useCallback(async (deviceId: string) => {
    const ref = doc(firestore, 'devices', deviceId);
    const batch = writeBatch(firestore);
    batch.delete(ref);
    await batch.commit();
    await load();
  }, [load]);

  // One-off utility: backfill RTDB SensorReadings_N nodes and sensorNodeKey for legacy devices
  const backfillSensorNodes = useCallback(async () => {
    // Reload latest devices
    await load();
    const missing = devices.filter((d) => !('sensorNodeKey' in (d as any)) || !(d as any).sensorNodeKey);
    if (missing.length === 0) return { updated: 0, skipped: 0 };

    // Read RTDB root once to build current map and compute max N
    const rootSnap = await dbGet(dbRef(database));
    const rootVal = rootSnap.exists() ? (rootSnap.val() as Record<string, any>) : {};
    const sensorEntries: Array<{ key: string; serial?: string }> = [];
    let maxN = 0;
    Object.keys(rootVal).forEach((k) => {
      const m = k.match(/^SensorReadings(?:_(\d+))?$/);
      if (m) {
        const n = m[1] ? parseInt(m[1], 10) : 1;
        if (!isNaN(n)) maxN = Math.max(maxN, n);
        const serial = rootVal[k]?.serialNumber as string | undefined;
        sensorEntries.push({ key: k, serial });
      }
    });

    const serialToKey = new Map<string, string>();
    sensorEntries.forEach((e) => {
      if (e.serial) serialToKey.set(e.serial, e.key);
    });

    let updated = 0;
    let skipped = 0;
    for (const d of missing) {
      const serial = (d as any).serialNumber as string | undefined;
      if (!serial) { skipped++; continue; }
      // If a node already exists with this serial, link it
      const existingKey = serialToKey.get(serial);
      if (existingKey) {
        const refDev = doc(firestore, 'devices', d.id);
        const b = writeBatch(firestore);
        b.update(refDev, { sensorNodeKey: existingKey, updatedAt: serverTimestamp() });
        await b.commit();
        updated++;
        continue;
      }
      // Otherwise, create next SensorReadings_N
      maxN += 1;
      const sensorKey = maxN === 1 ? 'SensorReadings' : `SensorReadings_${maxN}`;
      await dbSet(dbRef(database, sensorKey), {
        applianceState: true,
        current: 0,
        energy: 0,
        power: 0,
        resetEnergy: false,
        resetInProgress: false,
        runtimehr: 0,
        runtimemin: 0,
        runtimesec: 0,
        serialNumber: serial,
        timestamp: Date.now(),
        voltage: 0,
      });
      const refDev = doc(firestore, 'devices', d.id);
      const b = writeBatch(firestore);
      b.update(refDev, { sensorNodeKey: sensorKey, updatedAt: serverTimestamp() });
      await b.commit();
      serialToKey.set(serial, sensorKey);
      updated++;
    }

    await load();
    return { updated, skipped };
  }, [database, devices, load]);

  return {
    // data
    devices,
    filteredDevices,
    loading,
    // assignment
    emailQuery,
    searchingUsers,
    userResults,
    selectedUser,
    availableDevices,
    selectedDeviceIds,
    activating,
    assignError,
    creating,
    // controls
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    onlineFilter,
    setOnlineFilter,
    // assignment actions
    searchUsers,
    selectUserForActivation,
    toggleSelectDevice,
    activateSelected,
    closeAssignment,
    createDevice,
    renameDevice,
    deactivateDevice,
    transferDeviceByEmail,
    unregisterDevice,
    usersWithoutDevicesCount,
    showUsersWithoutActivated,
    closeSearchResults,
    backfillSensorNodes,
    // actions
    reload: load,
  };
}
