import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBzZotbO7QzJETNeV8Sl_N-IEi-v-hVpTo",
  authDomain: "emoniot-fb5ce.firebaseapp.com",
  databaseURL: "https://emoniot-fb5ce-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "emoniot-fb5ce",
  storageBucket: "emoniot-fb5ce.appspot.com",
  messagingSenderId: "434793832350",
  appId: "1:434793832350:android:c0b9d1c4eee126eb0e808f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const database = getDatabase(app);
// Enable persistent auth for React Native using AsyncStorage
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const firestore = getFirestore(app);
export const storage = getStorage(app);

export default app;
