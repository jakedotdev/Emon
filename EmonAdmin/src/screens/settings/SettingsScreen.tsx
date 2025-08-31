import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, Text, Switch, TouchableOpacity, Image, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { SettingsStackParamList } from '../../navigation/SettingsNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary, ImageLibraryOptions } from 'react-native-image-picker';
import { useAuth } from '../../context/AuthContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firestore, storage } from '../../services/firebase/firebaseConfig';
import { updateProfile } from 'firebase/auth';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getProfileImageURL } from '../../services/storage/profileImageService';

const Row = ({ label, value, onChange }:{ label:string; value:boolean; onChange:(v:boolean)=>void }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
    <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>{label}</Text>
    <Switch value={value} onValueChange={onChange} trackColor={{ true: '#111827', false: '#9CA3AF' }} thumbColor={value ? '#111827' : '#F3F4F6'} />
  </View>
);

const Section = ({ children }:{ title?:string; children:React.ReactNode }) => (
  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 }}>
    {children}
  </View>
);

export default function SettingsScreen() {
  const navigation = useNavigation<StackNavigationProp<SettingsStackParamList>>();
  const { user, signOut } = useAuth();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState<string>('');
  const [profileEmail, setProfileEmail] = useState<string>('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const initials = useMemo(() => {
    const name = profileName?.trim() || '';
    const parts = name.split(' ').filter(Boolean);
    return (parts[0]?.[0] || 'A') + (parts[1]?.[0] || 'D');
  }, [profileName]);

  // Load cached profile first for instant UI
  useEffect(() => {
    (async () => {
      try {
        const json = await AsyncStorage.getItem('admin_profile');
        if (json) {
          const data = JSON.parse(json) as { name?: string; email?: string; avatarUri?: string | null };
          if (data.name) setProfileName(data.name);
          if (data.email) setProfileEmail(data.email);
          if (typeof data.avatarUri !== 'undefined') setAvatarUri(data.avatarUri);
        }
      } catch {}
    })();
  }, []);

  // Load real admin data from Firebase
  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        // Build final profile snapshot to avoid caching stale state
        let nextName = user.displayName ?? profileName;
        let nextEmail = user.email ?? profileEmail;
        let nextAvatar = user.photoURL ?? avatarUri;

        // Firestore overrides from users and admins collections
        try {
          const [userRefSnap, adminRefSnap] = await Promise.all([
            getDoc(doc(firestore, 'users', user.uid)),
            getDoc(doc(firestore, 'admins', user.uid)),
          ]);
          const userData = userRefSnap.exists() ? (userRefSnap.data() as any) : null;
          const adminData = adminRefSnap.exists() ? (adminRefSnap.data() as any) : null;
          const data = userData ?? adminData ?? null;
          if (data) {
            if (data.displayName || data.fullName || data.firstName || data.lastName) {
              const dn = data.displayName || data.fullName || `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim();
              if (dn && dn.length > 0) nextName = String(dn);
            }
            if (data?.email) nextEmail = String(data.email);
            if (data?.photoURL) nextAvatar = String(data.photoURL);
          }
        } catch {}

        // Storage image overrides
        try {
          const url = await getProfileImageURL(user.uid);
          if (url) nextAvatar = url;
        } catch {}

        // Friendly fallbacks
        if (!nextName || nextName.trim().length === 0) {
          const username = (nextEmail || '').split('@')[0] || '';
          const fullname = username.replace(/[._-]+/g, ' ').trim();
          nextName = fullname || username || 'User';
        }

        // Apply state once
        setProfileName(nextName ?? '');
        setProfileEmail(nextEmail ?? '');
        setAvatarUri(nextAvatar ?? null);

        // Cache exactly what we applied
        try {
          await AsyncStorage.setItem('admin_profile', JSON.stringify({ name: nextName, email: nextEmail, avatarUri: nextAvatar ?? null }));
        } catch {}
      } catch {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const saveProfile = async () => {
    try {
      // Cache
      await AsyncStorage.setItem('admin_profile', JSON.stringify({ name: profileName, email: profileEmail, avatarUri }));
      // Persist to Auth and Firestore if logged in
      if (user) {
        try { await updateProfile(user, { displayName: profileName, photoURL: avatarUri ?? undefined }); } catch {}
        const refUser = doc(firestore, 'users', user.uid);
        const refAdmin = doc(firestore, 'admins', user.uid);
        const payload = { displayName: profileName, email: profileEmail, photoURL: avatarUri ?? null };
        await Promise.all([
          setDoc(refUser, payload, { merge: true }),
          setDoc(refAdmin, payload, { merge: true }),
        ]);
      }
    } catch (e) {
      // noop
    }
  };

  const onPickAvatar = async () => {
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      selectionLimit: 1,
      quality: 0.8,
    };
    const res = await launchImageLibrary(options);
    if (res.didCancel) return;
    const uri = res.assets && res.assets.length > 0 ? res.assets[0].uri : undefined;
    if (!uri) return;
    // If logged in, upload to Firebase Storage and use download URL
    if (user) {
      try {
        const response = await fetch(uri);
        const blob = await response.blob();
        const key = `profile-images/${user.uid}/profile.jpg`;
        const ref = storageRef(storage, key);
        await uploadBytes(ref, blob);
        const url = await getDownloadURL(ref);
        setAvatarUri(url);
        // Update cache, Auth, Firestore
        await AsyncStorage.setItem('admin_profile', JSON.stringify({ name: profileName, email: profileEmail, avatarUri: url }));
        try { await updateProfile(user, { photoURL: url }); } catch {}
        try {
          const userRef = doc(firestore, 'users', user.uid);
          const adminRef = doc(firestore, 'admins', user.uid);
          await Promise.all([
            setDoc(userRef, { photoURL: url }, { merge: true }),
            setDoc(adminRef, { photoURL: url }, { merge: true }),
          ]);
        } catch {}
        return;
      } catch {
        // fall through to local cache if upload fails
      }
    }
    // Fallback: cache local uri
    setAvatarUri(uri);
    try { await AsyncStorage.setItem('admin_profile', JSON.stringify({ name: profileName, email: profileEmail, avatarUri: uri })); } catch {}
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F3F4F6', padding: 12 }} contentContainerStyle={{ paddingBottom: 20 }}>
      {/* Profile */}
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={onPickAvatar} activeOpacity={0.7} style={{ marginRight: 12 }}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#E5E7EB' }} />
            ) : (
              <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#111827', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{initials}</Text>
              </View>
            )}
            <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 6 }}>Change photo</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            {editingProfile ? (
              <>
                <TextInput
                  value={profileName}
                  onChangeText={setProfileName}
                  placeholder="Full name"
                  style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 8 }}
                />
                <TextInput
                  value={profileEmail}
                  onChangeText={setProfileEmail}
                  placeholder="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 }}
                />
              </>
            ) : (
              <>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#111827' }}>{profileName}</Text>
                <Text style={{ color: '#6B7280' }}>{profileEmail}</Text>
              </>
            )}
          </View>
          <View>
            {editingProfile ? (
              <TouchableOpacity
                onPress={async () => {
                  await saveProfile();
                  setEditingProfile(false);
                }}
                style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#111827', borderRadius: 8 }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Save</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => setEditingProfile(true)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderColor: '#111827', borderWidth: 1, borderRadius: 8 }}>
                <Text style={{ color: '#111827', fontWeight: '700' }}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <Section title="Support">
        <TouchableOpacity onPress={() => navigation.navigate('About')} style={{ paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
          <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>About</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('HelpFAQ')} style={{ paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
          <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>Help & FAQ</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('ContactSupport')} style={{ paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
          <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>Contact Support</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('PrivacyPolicy')} style={{ paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
          <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>Privacy Policy</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('TermsOfService')} style={{ paddingVertical: 14, paddingHorizontal: 16 }}>
          <Text style={{ fontSize: 16, color: '#111827', fontWeight: '600' }}>Terms of Service</Text>
        </TouchableOpacity>
      </Section>

      {/* Account */}
      <Section title="Account">
        <TouchableOpacity
          onPress={async () => { try { await signOut(); } catch {} }}
          style={{ paddingVertical: 16, paddingHorizontal: 16 }}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#DC2626', textAlign: 'center' }}>Log out</Text>
        </TouchableOpacity>
      </Section>
    </ScrollView>
  );
}
