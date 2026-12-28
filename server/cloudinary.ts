import { createHash } from 'node:crypto';
import process from 'node:process';

export type CloudinaryResourceType = 'image' | 'video';

export interface CloudinarySignatureResult {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  resourceType: CloudinaryResourceType;
}

const ALLOWED_FOLDERS = new Set([
  'unitworld/products',
  'unitworld/videos',
  'unitworld/sections',
  'unitworld/brand',
]);

const DEFAULT_PUBLIC_CLOUD_NAME = 'dgc6ootad';

function resolveCloudName(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === 'MY_CLOUDINARY_CLOUD_NAME') {
    return DEFAULT_PUBLIC_CLOUD_NAME;
  }
  // If user accidentally entered a display name containing spaces (e.g. "unit sarl"), use verified slug
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return DEFAULT_PUBLIC_CLOUD_NAME;
  }
  return trimmed;
}

export function getCloudinaryConfigStatus() {
  const cloudName = resolveCloudName(
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME
  );
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  const hasValidCloud = Boolean(cloudName);
  const hasValidKey = Boolean(apiKey && apiKey !== 'MY_CLOUDINARY_API_KEY');
  const hasValidSecret = Boolean(apiSecret && apiSecret !== 'MY_CLOUDINARY_API_SECRET');

  return {
    configured: hasValidCloud && hasValidKey && hasValidSecret,
    cloudName: hasValidCloud ? cloudName : undefined,
    missing: [
      !hasValidCloud ? 'CLOUDINARY_CLOUD_NAME' : null,
      !hasValidKey ? 'CLOUDINARY_API_KEY' : null,
      !hasValidSecret ? 'CLOUDINARY_API_SECRET' : null,
    ].filter(Boolean) as string[],
  };
}

export function createCloudinaryUploadSignature(input?: {
  folder?: string;
  resourceType?: string;
}): CloudinarySignatureResult {
  const cloudName = resolveCloudName(
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME
  );
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  if (
    !cloudName ||
    !apiKey ||
    apiKey === 'MY_CLOUDINARY_API_KEY' ||
    !apiSecret ||
    apiSecret === 'MY_CLOUDINARY_API_SECRET'
  ) {
    throw new Error(
      'Cloudinary server credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Secrets / Vercel Environment Variables.'
    );
  }

  const rawType = String(input?.resourceType || 'image').toLowerCase();
  const resourceType: CloudinaryResourceType = rawType === 'video' ? 'video' : 'image';

  const defaultFolder = resourceType === 'video' ? 'unitworld/videos' : 'unitworld/products';
  const requestedFolder = String(input?.folder || defaultFolder).trim();
  const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : defaultFolder;

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash('sha1').update(paramsToSign).digest('hex');

  return {
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
    resourceType,
  };
}
