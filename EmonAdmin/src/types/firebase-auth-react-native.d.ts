declare module 'firebase/auth/react-native' {
  import type { Persistence } from 'firebase/auth';
  // Minimal typing shim for RN persistence
  export function getReactNativePersistence(storage: unknown): Persistence;
}
