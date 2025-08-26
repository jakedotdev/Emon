import { getAuth, updateProfile as fbUpdateProfile, User } from 'firebase/auth';
import { userService, UserProfile } from '../../../services/user/userService';
import { storageService } from '../../../services/storage/storageService';
import { authService } from '../../../services/auth/authService';

/**
 * ProfileDataManager encapsulates all business logic for the Profile screen.
 * It handles loading/saving profile data, image upload/removal, and sign out.
 */
export class ProfileDataManager {
  private get currentUser(): User | null {
    return getAuth().currentUser;
  }

  /**
   * Upload profile image to storage and return the download URL without
   * persisting it to Firestore. Useful while user is in edit mode.
   */
  async uploadProfileImageDryRun(localUri: string, contentType?: string, base64?: string): Promise<string> {
    const cu = this.currentUser;
    if (!cu) throw new Error('No authenticated user');

    // If base64 is supplied, prefer embedding as data URL (Firestore-only, no Storage)
    if (base64) {
      const ct = contentType || 'image/jpeg';
      return `data:${ct};base64,${base64}`;
    }

    // Otherwise, upload to Firebase Storage under a fixed path; each upload overwrites the same object
    const downloadURL = await storageService.uploadProfileImage(cu.uid, localUri, contentType);
    return downloadURL;
  }

  async loadProfile(): Promise<UserProfile> {
    const cu = this.currentUser;
    if (!cu) throw new Error('No authenticated user');

    let profile = await userService.getUserProfile(cu.uid);
    if (!profile) {
      profile = {
        id: cu.uid,
        fullName: cu.displayName || 'User',
        email: cu.email || '',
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
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await userService.createUserProfile(cu.uid, profile);
    }
    return profile;
  }

  async saveProfile(updated: UserProfile): Promise<void> {
    const cu = this.currentUser;
    if (!cu) throw new Error('No authenticated user');

    if (updated.fullName !== cu.displayName) {
      await fbUpdateProfile(cu, { displayName: updated.fullName });
    }

    await userService.updateUserProfile(cu.uid, updated);
  }

  async uploadProfileImage(localUri: string, baseProfile: UserProfile, contentType?: string, base64?: string): Promise<UserProfile> {
    const cu = this.currentUser;
    if (!cu) throw new Error('No authenticated user');

    // If base64 is supplied, store as data URL directly in profile
    let imageUrl: string;
    if (base64) {
      const ct = contentType || 'image/jpeg';
      imageUrl = `data:${ct};base64,${base64}`;
    } else {
      imageUrl = await storageService.uploadProfileImage(cu.uid, localUri, contentType);
    }

    const updated = { ...baseProfile, profileImage: imageUrl };
    await userService.updateUserProfile(cu.uid, updated);
    return updated;
  }

  async removeProfileImage(baseProfile: UserProfile): Promise<UserProfile> {
    const cu = this.currentUser;
    if (!cu) throw new Error('No authenticated user');

    // If current image is an embedded data URL, no Storage deletion needed
    const isDataUrl = baseProfile.profileImage && baseProfile.profileImage.startsWith('data:');
    if (!isDataUrl) {
      // Delete from Firebase Storage at the fixed path (legacy path)
      await storageService.deleteProfileImage(cu.uid);
    }
    const updated = { ...baseProfile, profileImage: '' };
    await userService.updateUserProfile(cu.uid, updated);
    return updated;
  }

  async signOut(): Promise<void> {
    await authService.signOut();
  }
}

export const profileDataManager = new ProfileDataManager();
