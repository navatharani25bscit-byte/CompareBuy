// Vite configuration for CompareBuy
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apkDir = path.resolve(__dirname, '..', 'apk');

function findLatestApk() {
  try {
    if (!fs.existsSync(apkDir)) return null;
    const files = fs
      .readdirSync(apkDir)
      .filter((file) => file.toLowerCase().endsWith('.apk'))
      .map((file) => {
        const fullPath = path.join(apkDir, file);
        const stat = fs.statSync(fullPath);
        return { file, fullPath, sizeBytes: stat.size, mtimeMs: stat.mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
    return files[0] || null;
  } catch {
    return null;
  }
}

function attachApkMiddleware(middlewares) {
  middlewares.use((req, res, next) => {
    const reqPath = (req.url || '').split('?')[0];

    if (reqPath === '/api/apk-status') {
      const apk = findLatestApk();
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify(
          apk
            ? {
                available: true,
                filename: apk.file,
                sizeBytes: apk.sizeBytes,
                downloadUrl: `/downloads/${encodeURIComponent(apk.file)}`,
              }
            : {
                available: false,
                filename: 'comparebuy-legal-awareness.apk',
                sizeBytes: 0,
                downloadUrl: '/downloads/comparebuy-legal-awareness.apk',
              }
        )
      );
      return;
    }

    if (reqPath.startsWith('/downloads/')) {
      const requestedName = decodeURIComponent(reqPath.slice('/downloads/'.length));
      const apk = findLatestApk();
      if (apk && (requestedName === apk.file || requestedName === 'comparebuy-legal-awareness.apk')) {
        res.setHeader('Content-Type', 'application/vnd.android.package-archive');
        res.setHeader('Content-Disposition', `attachment; filename="${apk.file}"`);
        res.setHeader('Content-Length', String(apk.sizeBytes));
        fs.createReadStream(apk.fullPath).pipe(res);
        return;
      }

      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(
        'No Android .apk build found in Common-Template-main/apk/. Build or copy an .apk file into apk/ to enable direct download.'
      );
      return;
    }

    next();
  });
}

function apkDownloadPlugin() {
  return {
    name: 'comparebuy-apk-download',
    configureServer(server) {
      attachApkMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachApkMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), apkDownloadPlugin()],
  server: {
    host: 'localhost',
    port: 5173,
    open: false,
  },
  preview: {
    host: 'localhost',
    port: 4173,
  },
});
