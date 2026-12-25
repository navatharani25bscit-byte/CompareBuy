const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

function findLatestApk(apkDir) {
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

function sendFile(res, filePath, contentType) {
  res.setHeader('Content-Type', contentType);
  fs.createReadStream(filePath).pipe(res);
}

function createServer({ distDir, apkDir }) {
  return http.createServer((req, res) => {
    let reqPath;
    try {
      reqPath = decodeURIComponent((req.url || '').split('?')[0]);
    } catch {
      reqPath = (req.url || '').split('?')[0];
    }

    if (reqPath === '/api/apk-status') {
      const apk = findLatestApk(apkDir);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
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
      const requestedName = reqPath.slice('/downloads/'.length);
      const apk = findLatestApk(apkDir);
      if (
        apk &&
        (requestedName === apk.file || requestedName === 'comparebuy-legal-awareness.apk')
      ) {
        res.setHeader('Content-Type', 'application/vnd.android.package-archive');
        res.setHeader('Content-Disposition', `attachment; filename="${apk.file}"`);
        res.setHeader('Content-Length', String(apk.sizeBytes));
        fs.createReadStream(apk.fullPath).pipe(res);
        return;
      }

      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('No Android .apk build found. Place an .apk file in apk/ to enable direct download.');
      return;
    }

    const root = path.resolve(distDir);
    const relative = reqPath === '/' ? '/index.html' : reqPath;
    const target = path.resolve(root, `.${relative}`);
    if (target !== root && !target.startsWith(root + path.sep)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    fs.stat(target, (err, stat) => {
      if (err || !stat.isFile()) {
        sendFile(res, path.join(root, 'index.html'), MIME_TYPES['.html']);
        return;
      }
      sendFile(
        res,
        target,
        MIME_TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream'
      );
    });
  });
}

module.exports = { createServer };
