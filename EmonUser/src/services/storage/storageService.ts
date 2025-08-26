import { getStorage, ref, getDownloadURL, deleteObject, uploadString } from 'firebase/storage';
import app from '../firebase/firebaseConfig';

class StorageService {
  private storage = getStorage(app);

  // Convert local URI (content:// or file://) to Blob in React Native
  private async uriToBlob(uri: string): Promise<Blob> {
    // Prefer XMLHttpRequest for RN reliability
    return await new Promise<Blob>((resolve, reject) => {
      try {
        const xhr = new XMLHttpRequest();
        xhr.onload = function () {
          // @ts-ignore - RN sets responseType to blob
          resolve(xhr.response as Blob);
        };
        xhr.onerror = function () {
          reject(new Error('uriToBlob: Failed to fetch blob via XMLHttpRequest'));
        };
        xhr.responseType = 'blob';
        xhr.open('GET', uri, true);
        xhr.send(null);
      } catch (e) {
        reject(e as Error);
      }
    });
  }

  private async blobToDataURL(blob: Blob): Promise<string> {
    const anyBlob = blob as any;
    if (typeof anyBlob.arrayBuffer === 'function') {
      // Build data URL manually if type known; fallback to FileReader for simplicity
    }
    return await new Promise<string>((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('blobToDataURL: FileReader failed'));
        reader.readAsDataURL(blob);
      } catch (e) {
        reject(e as Error);
      }
    });
  }

  // No need for Uint8Array path when using uploadString

  // Upload profile image to Firebase Storage
  async uploadProfileImage(userId: string, imageUri: string, contentType?: string, base64?: string): Promise<string> {
    try {
      // Create a reference to the profile image location (fixed path to overwrite)
      const imageRef = ref(this.storage, `profile-images/${userId}/profile.jpg`);

      // Prefer base64 direct upload to avoid Blob/ArrayBuffer issues in RN
      if (base64 && typeof base64 === 'string') {
        const ct = contentType || 'image/jpeg';
        console.log('Uploading profile image (base64->data_url)', { userId, hasBase64: true, contentType: ct });
        const dataUrlFromBase64 = `data:${ct};base64,${base64}`;
        await uploadString(imageRef, dataUrlFromBase64, 'data_url', { contentType: ct });
      } else {
        // Fallback: convert URI -> Blob -> data URL and upload
        console.log('Uploading profile image (data_url fallback)', { userId, uri: imageUri, contentType: contentType || 'image/jpeg' });
        const blob = await this.uriToBlob(imageUri);
        const dataUrl = await this.blobToDataURL(blob);
        await uploadString(imageRef, dataUrl, 'data_url', { contentType: contentType || 'image/jpeg' });
      }

      // Get the download URL
      const downloadURL = await getDownloadURL(imageRef);
      return downloadURL;
    } catch (err) {
      const anyErr = err as any;
      console.error('Error uploading profile image:', { message: anyErr?.message || String(anyErr), uri: imageUri });
      throw new Error('Failed to upload profile image');
    }
  }

  // Delete profile image from Firebase Storage
  async deleteProfileImage(userId: string): Promise<void> {
    try {
      const imageRef = ref(this.storage, `profile-images/${userId}/profile.jpg`);
      await deleteObject(imageRef);
    } catch (err) {
      console.error('Error deleting profile image:', err);
      // Don't throw error if image doesn't exist
      if (err instanceof Error && !err.message.includes('object-not-found')) {
        throw new Error('Failed to delete profile image');
      }
    }
  }

  // Get profile image URL
  async getProfileImageURL(userId: string): Promise<string | null> {
    try {
      const imageRef = ref(this.storage, `profile-images/${userId}/profile.jpg`);
      const downloadURL = await getDownloadURL(imageRef);
      return downloadURL;
    } catch (err) {
      console.error('Error getting profile image URL:', err);
      return null;
    }
  }
}

export const storageService = new StorageService();
