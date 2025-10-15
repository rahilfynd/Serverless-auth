// server/server.js (ESM)
import express from 'express';
import fs from 'fs';
import path, { dirname, resolve, join, extname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Determine frontend build directory (default to Vite dist)
const buildDirSetting = process.env.REACT_BUILD_DIR || '../client/dist';
const frontendDir = resolve(__dirname, buildDirSetting);

if (!fs.existsSync(frontendDir)) {
  console.error(
    `Static directory not found: ${frontendDir}.\n` +
      `Build the client (npm run build in client) or set REACT_BUILD_DIR correctly in server/.env.\n` +
      `Example:\nREACT_BUILD_DIR=../client/dist\nPORT=3000`
  );
  process.exit(1);
}

console.log(`Serving static files from: ${frontendDir}`);

// Health check
app.get('/healthz', (_req, res) => {
  res.status(200).send('ok');
});

// Serve static assets
app.use(
  express.static(frontendDir, {
    index: 'index.html',
    extensions: ['html'],
    maxAge: '1y',
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// SPA fallback (Express 5 compatible catch-all)
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  if (extname(req.path)) return next();
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(join(frontendDir, 'index.html'));
});

// Final 404 for non-matched routes (e.g., APIs)
app.use((req, res) => {
  res.status(404).send('Not found');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});