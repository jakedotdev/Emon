// Cloudinary client-side upload service for React Native
// Uses unsigned uploads. You must create an unsigned upload preset in Cloudinary dashboard
// and set CLOUD_NAME and UPLOAD_PRESET below.

const CLOUD_NAME = 'djdrxt5c8'; 
const UPLOAD_PRESET = 'emon-cloud'; 

type UploadResult = { url: string; publicId: string };

class CloudinaryService {
  private ensureConfigured() {
    if (!CLOUD_NAME || CLOUD_NAME.startsWith('<') || !UPLOAD_PRESET || UPLOAD_PRESET.startsWith('<')) {
      throw new Error('Cloudinary not configured. Set CLOUD_NAME and UPLOAD_PRESET in cloudinaryService.ts');
    }
  }

  // Note: Prefer RN FormData file object ({ uri, name, type }) to avoid Blob issues on Android

  // Upload a local image to Cloudinary. Returns the hosted URL.
  async uploadProfileImage(userId: string, imageUri: string, contentType?: string): Promise<UploadResult> {
    this.ensureConfigured();
    const form = new FormData();
    const fileName = 'profile.jpg';
    // @ts-ignore RN FormData file object
    form.append('file', { uri: imageUri, name: fileName, type: contentType || 'image/jpeg' } as any);
    form.append('upload_preset', UPLOAD_PRESET);
    // Generate a unique public_id each time to avoid needing overwrite in unsigned uploads
    const ts = Date.now();
    form.append('public_id', `${userId}/profile_${ts}`);
    form.append('folder', 'profile-images');
    if (contentType) {
      // Cloudinary detects type automatically; we still pass it via blob/file above.
    }

    const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
    let res: Response;
    try {
      res = await fetch(url, { method: 'POST', body: form });
    } catch (e: any) {
      console.error('Cloudinary network error', { url, message: e?.message });
      throw new Error('Network request failed while uploading to Cloudinary');
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cloudinary upload failed: ${res.status} ${res.statusText} - ${text}`);
    }
    const json = await res.json();
    const secureUrl: string | undefined = json.secure_url;
    const publicId: string | undefined = json.public_id;
    if (!secureUrl) {
      throw new Error('Cloudinary upload did not return secure_url');
    }
    return { url: secureUrl, publicId: publicId || '' };
  }

  // Client-side delete is not safe with unsigned uploads; no-op here.
  // Consider implementing server-side deletion if needed.
  async deleteProfileImage(_userId: string): Promise<void> {
    // No-op. Old assets may remain in your Cloudinary account unless you add a backend to destroy them.
  }
}

export const cloudinaryService = new CloudinaryService();
