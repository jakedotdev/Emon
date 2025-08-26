import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, Alert, ActionSheetIOS, Platform } from 'react-native';
import { PermissionsAndroid, type Permission } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { UserProfile as UserProfileType } from '../../services/user/userService';
import { getAuth } from 'firebase/auth';
import { profileDataManager } from './managers/ProfileDataManager';
import ProfileHeader from './components/ProfileHeader';
import ProfilePhotoCard from './components/ProfilePhotoCard';
import PersonalInfoSection from './components/PersonalInfoSection';
import EditButtons from './components/EditButtons';
import SignOutButton from './components/SignOutButton';

type UserProfile = UserProfileType;

const ProfileScreen: React.FC = () => {
  const auth = getAuth();
  const currentUser = auth.currentUser;
  const navigation = useNavigation<any>();
  
  const [profile, setProfile] = useState<UserProfile>({
    id: currentUser?.uid || '',
    fullName: currentUser?.displayName || 'User',
    email: currentUser?.email || '',
    phone: '',
    address: '',
    profileImage: '',
    preferredTimezone: 'Asia/Manila',
    preferences: {
      notifications: true,
      energyAlerts: true,
      darkMode: false,
      language: 'English',
    },
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile);
  const [uploadingImage, setUploadingImage] = useState(false);
  // Used to bust Image cache after uploads/removals
  const [imageVersion, setImageVersion] = useState(0);

  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
    }
  }, [currentUser]);

  const loadUserProfile = async () => {
    if (!currentUser) return;
    try {
      const userProfile = await profileDataManager.loadProfile();
      setProfile(userProfile);
      setEditedProfile(userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    }
  };

  // Removed device loading; not part of Profile screen responsibilities

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    
    try {
      // Persist via manager (includes updating Firebase Auth display name)
      await profileDataManager.saveProfile(editedProfile);
      
      setProfile(editedProfile);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const showImagePicker = () => {
    const options = [
      'Take Photo',
      'Choose from Library',
      'Remove Photo',
      'Cancel'
    ];

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: 3,
          destructiveButtonIndex: 2,
        },
        (buttonIndex) => {
          handleImagePickerResponse(buttonIndex);
        }
      );
    } else {
      // For Android, we'll use Alert
      Alert.alert(
        'Profile Photo',
        'Choose an option',
        [
          { text: 'Take Photo', onPress: () => handleImagePickerResponse(0) },
          { text: 'Choose from Library', onPress: () => handleImagePickerResponse(1) },
          { text: 'Remove Photo', onPress: () => handleImagePickerResponse(2), style: 'destructive' },
          { text: 'Cancel', onPress: () => handleImagePickerResponse(3), style: 'cancel' },
        ]
      );
    }
  };

  const requestAndroidPermissionsIfNeeded = async (useCamera: boolean) => {
    if (Platform.OS !== 'android') return true;
    try {
      const perms: Permission[] = [];
      if (useCamera) perms.push(PermissionsAndroid.PERMISSIONS.CAMERA as Permission);
      // Android 13+
      if ((PermissionsAndroid as any).PERMISSIONS.READ_MEDIA_IMAGES) {
        perms.push((PermissionsAndroid as any).PERMISSIONS.READ_MEDIA_IMAGES as Permission);
      } else {
        // Older Android
        perms.push(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission);
      }
      const results = await PermissionsAndroid.requestMultiple(perms);
      const allGranted = perms.every((p) => results[p] === PermissionsAndroid.RESULTS.GRANTED);
      if (!allGranted) {
        Alert.alert('Permission required', 'Please grant camera/photos permission to continue.');
      }
      return allGranted;
    } catch (e) {
      return false;
    }
  };

  const handleImagePickerResponse = async (buttonIndex: number) => {
    switch (buttonIndex) {
      case 0: // Take Photo
        if (!(await requestAndroidPermissionsIfNeeded(true))) return;
        launchCamera(
          {
            mediaType: 'photo' as MediaType,
            quality: 0.8,
            maxWidth: 800,
            maxHeight: 800,
            includeBase64: true,
          } as any,
          handleImageResponse
        );
        break;
      case 1: // Choose from Library
        if (!(await requestAndroidPermissionsIfNeeded(false))) return;
        launchImageLibrary(
          {
            mediaType: 'photo' as MediaType,
            quality: 0.8,
            maxWidth: 800,
            maxHeight: 800,
            includeBase64: true,
          } as any,
          handleImageResponse
        );
        break;
      case 2: // Remove Photo
        handleRemovePhoto();
        break;
      case 3: // Cancel
        console.log('Photo selection cancelled');
        break;
      default:
        // Handle any other cases (like when user dismisses without selecting)
        console.log('Photo selection dismissed');
        break;
    }
  };

  const handleImageResponse = (response: ImagePickerResponse) => {
    if (response.didCancel || response.errorMessage) {
      return;
    }

    if (response.assets && response.assets[0]) {
      const asset = response.assets[0];
      if (asset.uri) {
        const base64 = (asset as any).base64 as string | undefined;
        uploadProfileImage(asset.uri, asset.type, base64);
      }
    }
  };

  const uploadProfileImage = async (imageUri: string, contentType?: string, base64?: string) => {
    if (!currentUser) return;

    setUploadingImage(true);
    try {
      if (isEditing) {
        // Upload but do not persist until Save
        const downloadURL = await profileDataManager.uploadProfileImageDryRun(imageUri, contentType, base64);
        const updatedProfile = { ...editedProfile, profileImage: downloadURL } as UserProfile;
        setEditedProfile(updatedProfile);
      } else {
        // Upload and persist immediately
        const updated = await profileDataManager.uploadProfileImage(imageUri, profile, contentType, base64);
        setProfile(updated);
        setEditedProfile(updated);
        Alert.alert('Success', 'Profile photo updated successfully');
      }
      // Force refresh of Image component by changing query string
      setImageVersion((v) => v + 1);
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload profile photo');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!currentUser) return;

    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setUploadingImage(true);
            try {
              if (isEditing) {
                // Only update local edit state
                const updatedProfile = { ...editedProfile, profileImage: '' } as UserProfile;
                setEditedProfile(updatedProfile);
              } else {
                const updated = await profileDataManager.removeProfileImage(profile);
                setProfile(updated);
                setEditedProfile(updated);
                Alert.alert('Success', 'Profile photo removed successfully');
              }
              setImageVersion((v) => v + 1);
            } catch (error) {
              console.error('Error removing image:', error);
              Alert.alert('Error', 'Failed to remove profile photo');
            } finally {
              setUploadingImage(false);
            }
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await profileDataManager.signOut();
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  // UI rendering delegated to modular components; no local field/toggle renderers needed.

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <ProfileHeader />

      {/* Profile Photo Card */}
      <ProfilePhotoCard
        profile={profile}
        editedProfile={editedProfile}
        isEditing={isEditing}
        uploadingImage={uploadingImage}
        imageVersion={imageVersion}
        onPressPhoto={showImagePicker}
        onToggleEdit={() => setIsEditing(!isEditing)}
      />

      {/* Personal Information */}
      <PersonalInfoSection
        profile={profile}
        editedProfile={editedProfile}
        isEditing={isEditing}
        onChange={setEditedProfile}
        onPressTimezone={() => navigation.navigate('Settings', { screen: 'Time' })}
      />

      {/* Save/Cancel Buttons */}
      {isEditing && (
        <EditButtons onCancel={handleCancelEdit} onSave={handleSaveProfile} />
      )}

      {/* Sign Out */}
      <SignOutButton onPress={handleSignOut} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  // Styling for this screen is minimal since child components own their styles.
  
});

export default ProfileScreen;
