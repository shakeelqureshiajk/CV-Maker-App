import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { generateGoogleDocCV } from './server/googleDocsEngine.ts';

const app = express();
const PORT = 3000;

// Increase payload limit for base64 image uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// In-memory temporary image storage
interface TempImage {
  buffer: Buffer;
  mimeType: string;
  createdAt: number;
}
const temporaryImageStore = new Map<string, TempImage>();

// Periodic cleanup of images older than 2 hours
setInterval(() => {
  const now = Date.now();
  for (const [id, item] of temporaryImageStore.entries()) {
    if (now - item.createdAt > 2 * 60 * 60 * 1000) {
      temporaryImageStore.delete(id);
    }
  }
}, 15 * 60 * 1000);

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Temporary Image Upload Endpoint
app.post('/api/upload-image', (req, res) => {
  try {
    const { base64Data, mimeType = 'image/png' } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: 'Missing base64Data in request body' });
    }

    // Clean base64 header if present
    const base64String = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64String, 'base64');
    const imageId = crypto.randomUUID();

    temporaryImageStore.set(imageId, {
      buffer,
      mimeType,
      createdAt: Date.now(),
    });

    const host = req.get('host') || `localhost:${PORT}`;
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const imageUrl = `${protocol}://${host}/api/images/${imageId}`;

    return res.json({
      success: true,
      imageId,
      imageUrl,
    });
  } catch (error: any) {
    console.error('Error uploading image:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// 3. Serve Temporary Image
app.get('/api/images/:id', (req, res) => {
  const imageId = req.params.id;
  const item = temporaryImageStore.get(imageId);

  if (!item) {
    return res.status(404).send('Image not found or expired');
  }

  res.setHeader('Content-Type', item.mimeType);
  res.setHeader('Cache-Control', 'public, max-age=7200');
  res.setHeader('Access-Control-Allow-Origin', '*');
  return res.send(item.buffer);
});

// 4. Google Docs CV Generation Endpoint
app.post('/api/generate-doc', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : null;

    const { cvData, accessToken, profileImageUrl, templateId, layoutId } = req.body;
    const token = tokenFromHeader || accessToken;

    if (!token) {
      return res.status(401).json({
        error: 'Missing Google OAuth access token. Please sign in with Google.',
      });
    }

    if (!cvData || !cvData.personalInfo) {
      return res.status(400).json({
        error: 'Invalid CV data provided in request body.',
      });
    }

    const effectiveTemplateId = templateId || cvData.templateId;
    const effectiveLayoutId = layoutId || cvData.layoutId;
    const result = await generateGoogleDocCV(
      cvData,
      token,
      profileImageUrl,
      effectiveTemplateId,
      effectiveLayoutId
    );
    return res.json(result);
  } catch (error: any) {
    console.error('Error generating Google Doc CV:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate Google Doc CV',
    });
  }
});

// Vite Middleware for SPA development & production
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
