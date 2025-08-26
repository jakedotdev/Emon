declare module 'firebase/auth/react-native' {
  import type { Persistence } from 'firebase/auth';
  // Minimal type declaration to satisfy TS when using React Native persistence
  export function getReactNativePersistence(storage: any): Persistence;
}
