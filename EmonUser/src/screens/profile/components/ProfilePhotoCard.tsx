import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { UserProfile } from '../../../services/user/userService';
import { getInitials } from '../utils/profileUtils';

interface Props {
  profile: UserProfile;
  editedProfile: UserProfile;
  isEditing: boolean;
  uploadingImage: boolean;
  imageVersion: number;
  onPressPhoto: () => void;
  onToggleEdit: () => void;
}

const ProfilePhotoCard: React.FC<Props> = ({
  profile,
  editedProfile,
  isEditing,
  uploadingImage,
  imageVersion,
  onPressPhoto,
  onToggleEdit,
}) => {
  const base = editedProfile.profileImage || profile.profileImage;
  const isDataUrl = !!base && base.startsWith('data:');
  const finalUri = isDataUrl
    ? base
    : base
      ? base + (base.includes('?') ? `&v=${imageVersion}` : `?v=${imageVersion}`)
      : undefined;

  return (
    <View style={styles.profilePictureSection}>
      <TouchableOpacity style={styles.profilePictureContainer} onPress={onPressPhoto} disabled={uploadingImage}>
        {finalUri ? (
          <Image
            key={`${isDataUrl ? 'data-url' : finalUri}-${imageVersion}`}
            source={{ uri: finalUri as string }}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.profilePicture}>
            <Text style={styles.profileInitials}>{getInitials(editedProfile.fullName || profile.fullName)}</Text>
          </View>
        )}
        <View style={styles.editImageOverlay}>
          {uploadingImage ? (
            <Text style={styles.editImageText}>Uploading...</Text>
          ) : (
            <Text style={styles.cameraIcon}>📷</Text>
          )}
        </View>
      </TouchableOpacity>
      <Text style={styles.profileName}>{profile.fullName}</Text>
      <Text style={styles.profileEmail}>{profile.email}</Text>
      <TouchableOpacity style={styles.editProfileButton} onPress={onToggleEdit}>
        <Text style={styles.editProfileButtonText}>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  profilePictureSection: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profilePicture: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#5B934E',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 15,
  },
  editImageOverlay: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(91, 147, 78, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  editImageText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cameraIcon: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  editProfileButton: {
    backgroundColor: '#5B934E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  editProfileButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  profileInitials: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
  },
});

export default ProfilePhotoCard;
