import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, firestore } from '../firebase/firebaseConfig';

export async function signInWithEmailPassword(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signOutFirebase() {
  await signOut(auth);
}

export async function getAdminStatus(uid: string): Promise<boolean> {
  // First: explicit admins collection
  try {
    const adminRef = doc(firestore, 'admins', uid);
    const adminSnap = await getDoc(adminRef);
    if (adminSnap.exists()) return true;
  } catch {}

  // Second: users collection with role flags
  try {
    const ref = doc(firestore, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    const data = snap.data() as any;
    if (typeof data?.role === 'string') return data.role.toLowerCase() === 'admin';
    if (Array.isArray(data?.roles)) return data.roles.map((r: string) => String(r).toLowerCase()).includes('admin');
    if (data?.isAdmin === true) return true;
  } catch {}
  return false;
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName?: string,
  firstName?: string,
  lastName?: string,
  preferredTimezone?: string
) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    try { await updateProfile(cred.user, { displayName }); } catch {}
  }
  // Create a baseline user document (non-admin by default)
  const ref = doc(firestore, 'users', cred.user.uid);
  await setDoc(
    ref,
    {
      email,
      displayName: displayName ?? cred.user.displayName ?? null,
      firstName: firstName ?? null,
      lastName: lastName ?? null,
      createdAt: Date.now(),
      isAdmin: false,
      preferredTimezone: preferredTimezone ?? null,
    },
    { merge: true }
  );
}
