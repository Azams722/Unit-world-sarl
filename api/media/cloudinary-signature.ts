import { createHash } from 'node:crypto';
import process from 'node:process';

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
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return DEFAULT_PUBLIC_CLOUD_NAME;
  }
  return trimmed;
}

export default function handler(req: any, res: any) {
  const cloudName = resolveCloudName(
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME
  );
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  if (req.method === 'GET') {
    const hasCloud = Boolean(cloudName);
    const hasKey = Boolean(apiKey && apiKey !== 'MY_CLOUDINARY_API_KEY');
    const hasSecret = Boolean(apiSecret && apiSecret !== 'MY_CLOUDINARY_API_SECRET');
    return res.status(200).json({
      configured: hasCloud && hasKey && hasSecret,
      cloudName: hasCloud ? cloudName : undefined,
      missing: [
        !hasCloud ? 'CLOUDINARY_CLOUD_NAME' : null,
        !hasKey ? 'CLOUDINARY_API_KEY' : null,
        !hasSecret ? 'CLOUDINARY_API_SECRET' : null,
      ].filter(Boolean),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (
    !cloudName ||
    !apiKey ||
    apiKey === 'MY_CLOUDINARY_API_KEY' ||
    !apiSecret ||
    apiSecret === 'MY_CLOUDINARY_API_SECRET'
  ) {
    return res.status(503).json({
      error:
        'Cloudinary server credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel Environment Variables.',
      code: 'CLOUDINARY_UNCONFIGURED',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  const resourceType = String(body.resourceType || 'image').toLowerCase() === 'video' ? 'video' : 'image';
  const defaultFolder = resourceType === 'video' ? 'unitworld/videos' : 'unitworld/products';
  const requestedFolder = String(body.folder || defaultFolder).trim();
  const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : defaultFolder;

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');

  return res.status(200).json({
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
    resourceType,
  });
}
