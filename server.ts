import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { convertInputToProduct } from './server/productBot.ts';
import {
  createCloudinaryUploadSignature,
  getCloudinaryConfigStatus,
} from './server/cloudinary.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/media/cloudinary-signature', (_req, res) => {
    res.status(200).json(getCloudinaryConfigStatus());
  });

  app.post('/api/media/cloudinary-signature', (req, res) => {
    try {
      const signed = createCloudinaryUploadSignature(req.body || {});
      res.status(200).json(signed);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create Cloudinary signature.';
      res.status(503).json({
        error: message,
        code: 'CLOUDINARY_UNCONFIGURED',
      });
    }
  });

  app.post('/api/bot/convert-product', async (req, res) => {
    try {
      const draft = await convertInputToProduct(req.body || {});
      res.status(200).json({ productDraft: draft });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to convert product.';
      const status =
        message.includes('Please upload at least one image') ? 400 : 500;
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Unitworld server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
