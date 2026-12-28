import { fetchVideoBlobFromDb, MAX_VIDEO_SIZE_BYTES } from '../firebase';

/**
 * Cloudinary-first Media Storage & Client Cache Utility
 * - Compresses photos in-browser and uploads directly to Cloudinary CDN (tiny HTTPS URLs in Firestore)
 * - Enforces 2MB max video limit and uploads directly to Cloudinary CDN (stops storing video chunks in Firestore)
 * - Supports both server-signed direct uploads (/api/media/cloudinary-signature) and optional unsigned presets
 * - Still resolves legacy fs:video: / idb: URLs and provides 1-click migration helpers to move them to Cloudinary
 */

const DB_NAME = 'unitworld_media_vault_v2';
const DB_VERSION = 1;
const STORE_MEDIA = 'media_files';

let dbInstance: IDBDatabase | null = null;
const blobUrlCache = new Map<string, string>();
const inFlightVideoFetches = new Map<string, Promise<string>>();
const failedVideoUris = new Set<string>();

export { MAX_VIDEO_SIZE_BYTES };

export const STORE_VIDEO_SECTIONS = [
  { key: 'hero', label: 'Hero Showcase Banner' },
  { key: 'automobiles', label: 'Automobiles & Heavy Motors Showroom' },
  { key: 'everyday', label: 'Everyday Essentials & Home Appliances' },
  { key: 'hair', label: 'Luxury Human Hair & Wigs Collection' },
  { key: 'fashion', label: 'Fashion Hub (All Clothes ₦25,000)' },
  { key: 'groceries', label: 'Supermarket & Farm Raw Foods' },
] as const;

export type CloudinaryFolder =
  | 'unitworld/products'
  | 'unitworld/videos'
  | 'unitworld/sections'
  | 'unitworld/brand';

export interface CloudinaryStatus {
  configured: boolean;
  mode: 'signed' | 'unsigned' | 'unconfigured';
  cloudName?: string;
  missing: string[];
}

export function isInlineDatabaseMedia(uri?: string | null): boolean {
  if (!uri || typeof uri !== 'string') return false;
  return (
    uri.startsWith('data:image/') ||
    uri.startsWith('data:video/') ||
    uri.startsWith('fs:video:') ||
    uri.startsWith('idb:')
  );
}

export function optimizeCloudinaryImageUrl(secureUrl: string): string {
  if (!secureUrl || !secureUrl.includes('res.cloudinary.com/') || !secureUrl.includes('/image/upload/')) {
    return secureUrl;
  }
  if (secureUrl.includes('/image/upload/f_auto') || secureUrl.includes('/image/upload/q_auto')) {
    return secureUrl;
  }
  return secureUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

function getUnsignedCloudinaryConfig(): { cloudName: string; uploadPreset: string } | null {
  const env = (import.meta as any).env || {};
  const uploadPreset = String(env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
  const cloudName = String(env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  if (uploadPreset && cloudName && uploadPreset !== 'MY_UNSIGNED_UPLOAD_PRESET') {
    return { cloudName, uploadPreset };
  }
  return null;
}

export async function checkCloudinaryStatus(): Promise<CloudinaryStatus> {
  try {
    const res = await fetch('/api/media/cloudinary-signature', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      if (data?.configured) {
        return {
          configured: true,
          mode: 'signed',
          cloudName: data.cloudName,
          missing: [],
        };
      }
      const unsigned = getUnsignedCloudinaryConfig();
      if (unsigned) {
        return {
          configured: true,
          mode: 'unsigned',
          cloudName: unsigned.cloudName,
          missing: [],
        };
      }
      return {
        configured: false,
        mode: 'unconfigured',
        cloudName: data?.cloudName,
        missing: Array.isArray(data?.missing)
          ? data.missing
          : ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
      };
    }
  } catch {
    // Fall through to unsigned check
  }

  const unsigned = getUnsignedCloudinaryConfig();
  if (unsigned) {
    return {
      configured: true,
      mode: 'unsigned',
      cloudName: unsigned.cloudName,
      missing: [],
    };
  }

  return {
    configured: false,
    mode: 'unconfigured',
    missing: ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
  };
}

/**
 * Uploads an image or video Blob/File directly to Cloudinary CDN.
 * Prefers server-signed uploads (/api/media/cloudinary-signature), falling back to an
 * optional unsigned preset (VITE_CLOUDINARY_UPLOAD_PRESET + VITE_CLOUDINARY_CLOUD_NAME).
 */
export async function uploadBlobToCloudinary(
  blob: Blob,
  options: {
    resourceType: 'image' | 'video';
    folder?: CloudinaryFolder;
    filename?: string;
  }
): Promise<string> {
  const { resourceType, filename } = options;
  const folder: CloudinaryFolder =
    options.folder || (resourceType === 'video' ? 'unitworld/videos' : 'unitworld/products');

  if (resourceType === 'video' && blob.size > MAX_VIDEO_SIZE_BYTES) {
    throw new Error(
      `Video${filename ? ` "${filename}"` : ''} is ${(blob.size / (1024 * 1024)).toFixed(2)}MB. Maximum allowed video size is 2MB.`
    );
  }

  const formData = new FormData();
  formData.append('file', blob, filename || (resourceType === 'video' ? 'video.mp4' : 'image.jpg'));

  let cloudName = '';
  let usedSigned = false;

  // 1. Try server-signed direct upload
  try {
    const sigRes = await fetch('/api/media/cloudinary-signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType, folder }),
    });
    if (sigRes.ok) {
      const sig = await sigRes.json();
      cloudName = sig.cloudName;
      formData.append('api_key', sig.apiKey);
      formData.append('timestamp', String(sig.timestamp));
      formData.append('signature', sig.signature);
      formData.append('folder', sig.folder);
      usedSigned = true;
    } else if (sigRes.status !== 503 && sigRes.status !== 404) {
      const errBody = await sigRes.json().catch(() => null);
      throw new Error(errBody?.error || 'Could not authorize Cloudinary upload.');
    }
  } catch (err: any) {
    if (err?.message === 'Could not authorize Cloudinary upload.') {
      throw err;
    }
  }

  // 2. Fallback to optional unsigned upload preset if server signing is not configured
  if (!usedSigned) {
    const unsigned = getUnsignedCloudinaryConfig();
    if (!unsigned) {
      throw new Error(
        'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in AI Studio Secrets (and Vercel Environment Variables) so uploads go straight to Cloudinary instead of Firestore.'
      );
    }
    cloudName = unsigned.cloudName;
    formData.append('upload_preset', unsigned.uploadPreset);
    formData.append('folder', folder);
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
  const uploadRes = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  if (!uploadRes.ok) {
    const errPayload = await uploadRes.json().catch(() => null);
    const detail = errPayload?.error?.message || uploadRes.statusText || 'Upload failed';
    throw new Error(`Cloudinary upload failed: ${detail}`);
  }

  const result = await uploadRes.json();
  const secureUrl: string = result?.secure_url || result?.url || '';
  if (!secureUrl) {
    throw new Error('Cloudinary did not return a media URL.');
  }

  return resourceType === 'image' ? optimizeCloudinaryImageUrl(secureUrl) : secureUrl;
}

/**
 * Initializes or returns the native IndexedDB instance (used to cache legacy videos)
 */
export async function getMediaDb(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

/**
 * Compresses an image file in-browser to a compact, crisp JPEG data URL
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1400,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };

      img.onerror = () => reject(new Error('Failed to load image for compression'));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error('FileReader error on image'));
    reader.readAsDataURL(file);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

/**
 * Re-compresses an existing image data URL to a smaller dimension/quality
 */
export async function recompressDataUrl(
  dataUrl: string,
  maxDimension = 900,
  quality = 0.65
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      const smaller = canvas.toDataURL('image/jpeg', quality);
      resolve(smaller.length < dataUrl.length ? smaller : dataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function cacheBlobInIndexedDb(id: string, blob: Blob, filename: string): Promise<void> {
  try {
    const db = await getMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_MEDIA], 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      const req = store.put({
        id,
        blob,
        filename,
        type: blob.type || 'video/mp4',
        size: blob.size,
        createdAt: new Date().toISOString(),
      });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore IndexedDB quota/privacy issues
  }
}

async function readBlobFromIndexedDb(id: string): Promise<Blob | null> {
  try {
    const db = await getMediaDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction([STORE_MEDIA], 'readonly');
      const store = tx.objectStore(STORE_MEDIA);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

/**
 * Validates 2MB max limit and uploads video directly to Cloudinary CDN (never Firestore chunks)
 */
export async function storeVideoFile(
  file: File,
  folder: CloudinaryFolder = 'unitworld/videos'
): Promise<{ uri: string; objectUrl: string; size: number }> {
  if (file.size <= 0) {
    throw new Error(`Video "${file.name}" is empty (0 bytes). Please choose a valid video file.`);
  }
  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    throw new Error(
      `Video "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(2)}MB, exceeding the 2MB maximum video limit.`
    );
  }

  const secureUrl = await uploadBlobToCloudinary(file, {
    resourceType: 'video',
    folder,
    filename: file.name,
  });

  return { uri: secureUrl, objectUrl: secureUrl, size: file.size };
}

/**
 * Uploads any legacy inline media (data:image/..., data:video/..., fs:video:..., idb:...)
 * straight to Cloudinary and returns the new lightweight HTTPS URL.
 */
export async function migrateStoredMediaUrlToCloudinary(
  uri: string,
  kind: 'image' | 'video',
  folder?: CloudinaryFolder
): Promise<string> {
  if (!uri || !isInlineDatabaseMedia(uri)) {
    return uri;
  }

  let blob: Blob | null = null;
  if (uri.startsWith('data:')) {
    blob = await dataUrlToBlob(uri);
  } else if (uri.startsWith('idb:') || uri.startsWith('fs:video:')) {
    blob = await readBlobFromIndexedDb(uri);
    if (!blob && uri.startsWith('fs:video:')) {
      const videoId = uri.slice('fs:video:'.length);
      blob = await fetchVideoBlobFromDb(videoId);
    }
  }

  if (!blob) {
    throw new Error(`Could not load legacy media (${uri.slice(0, 32)}...) for migration.`);
  }

  return uploadBlobToCloudinary(blob, {
    resourceType: kind,
    folder: folder || (kind === 'video' ? 'unitworld/videos' : 'unitworld/products'),
    filename: kind === 'video' ? 'migrated-video.mp4' : 'migrated-image.jpg',
  });
}

/**
 * Resolves any media string (Cloudinary CDN URL, legacy Firestore video URI, IndexedDB URI, Data URL)
 */
export async function resolveMediaUrl(uri: string): Promise<string> {
  if (!uri) return '';
  if (!uri.startsWith('idb:') && !uri.startsWith('fs:video:')) return uri;

  if (blobUrlCache.has(uri)) {
    return blobUrlCache.get(uri)!;
  }

  if (failedVideoUris.has(uri)) {
    return '';
  }

  const pending = inFlightVideoFetches.get(uri);
  if (pending) {
    return pending;
  }

  const task = (async () => {
    const cachedBlob = await readBlobFromIndexedDb(uri);
    if (cachedBlob) {
      const url = URL.createObjectURL(cachedBlob);
      blobUrlCache.set(uri, url);
      return url;
    }

    if (uri.startsWith('fs:video:')) {
      const videoId = uri.slice('fs:video:'.length);
      const remoteBlob = await fetchVideoBlobFromDb(videoId);
      if (remoteBlob) {
        await cacheBlobInIndexedDb(uri, remoteBlob, videoId);
        const url = URL.createObjectURL(remoteBlob);
        blobUrlCache.set(uri, url);
        return url;
      }
      failedVideoUris.add(uri);
    }

    return '';
  })();

  inFlightVideoFetches.set(uri, task);
  try {
    return await task;
  } finally {
    inFlightVideoFetches.delete(uri);
  }
}

export interface ProcessedMediaItem {
  id: string;
  url: string;
  displayUrl: string;
  isVideo: boolean;
  filename: string;
  size: number;
}

/**
 * Universal media processor: compresses photos & uploads both images and <=2MB videos straight to Cloudinary CDN
 * so Firestore only stores tiny HTTPS URLs.
 */
export async function processMediaFile(
  file: File,
  folder?: CloudinaryFolder
): Promise<ProcessedMediaItem> {
  const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi)$/i.test(file.name);

  if (isVideo) {
    const stored = await storeVideoFile(file, folder || 'unitworld/videos');
    return {
      id: stored.uri,
      url: stored.uri,
      displayUrl: stored.objectUrl,
      isVideo: true,
      filename: file.name,
      size: stored.size,
    };
  }

  const compressedDataUrl = await compressImageToDataUrl(file);
  const blob = await dataUrlToBlob(compressedDataUrl);
  const secureUrl = await uploadBlobToCloudinary(blob, {
    resourceType: 'image',
    folder: folder || 'unitworld/products',
    filename: file.name.replace(/\.[^.]+$/, '.jpg'),
  });

  return {
    id: secureUrl,
    url: secureUrl,
    displayUrl: secureUrl,
    isVideo: false,
    filename: file.name,
    size: blob.size,
  };
}

/**
 * Legacy wrapper for compatibility with existing components
 */
export async function uploadMediaFile(
  file: File
): Promise<{ url: string; isVideo: boolean; name: string }> {
  const res = await processMediaFile(file);
  return {
    url: res.url,
    isVideo: res.isVideo,
    name: res.filename,
  };
}
