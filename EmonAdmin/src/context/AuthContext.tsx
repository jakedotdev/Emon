import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../services/firebase/firebaseConfig';
import { getAdminStatus, signInWithEmailPassword, signOutFirebase, signUpWithEmailPassword } from '../services/auth/authService';

export type AuthState = {
  user: User | null;
  isAdmin: boolean;
  initializing: boolean;
  error?: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName?: string,
    firstName?: string,
    lastName?: string,
    preferredTimezone?: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [initializing, setInitializing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const admin = await getAdminStatus(firebaseUser.uid);
          setIsAdmin(admin);
        } catch (e: any) {
          setError(e?.message ?? String(e));
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setInitializing(false);
    });
    return () => unsub();
  }, []);

  const signIn = async (email: string, password: string) => {
    setError(null);
    await signInWithEmailPassword(email, password);
    // onAuthStateChanged will update user and isAdmin
  };

  const signUp = async (
    email: string,
    password: string,
    displayName?: string,
    firstName?: string,
    lastName?: string,
    preferredTimezone?: string
  ) => {
    setError(null);
    await signUpWithEmailPassword(email, password, displayName, firstName, lastName, preferredTimezone);
    // onAuthStateChanged will update user and isAdmin
  };

  const signOut = async () => {
    setError(null);
    await signOutFirebase();
  };

  const value = useMemo(
    () => ({ user, isAdmin, initializing, error, signIn, signUp, signOut }),
    [user, isAdmin, initializing, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
