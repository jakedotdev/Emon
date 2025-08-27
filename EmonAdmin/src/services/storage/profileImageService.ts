import { getDownloadURL, ref } from 'firebase/storage';
import { storage } from '../firebase/firebaseConfig';

export async function getProfileImageURL(userId: string): Promise<string | null> {
  try {
    const imageRef = ref(storage, `profile-images/${userId}/profile.jpg`);
    const url = await getDownloadURL(imageRef);
    return url;
  } catch (e) {
    return null;
  }
}
