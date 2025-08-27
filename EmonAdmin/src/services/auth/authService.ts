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
  // Expect a Firestore doc like: collection "users" or "admins". We'll use "users" with role field.
  const ref = doc(firestore, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return false;
  const data = snap.data() as any;
  // Role can be 'admin' or include roles array
  if (typeof data?.role === 'string') return data.role.toLowerCase() === 'admin';
  if (Array.isArray(data?.roles)) return data.roles.map((r: string) => r.toLowerCase()).includes('admin');
  return Boolean(data?.isAdmin === true);
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName?: string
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
      createdAt: Date.now(),
      isAdmin: false,
    },
    { merge: true }
  );
}
