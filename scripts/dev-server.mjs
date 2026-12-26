#!/usr/bin/env node
/**
 * Tiny zero-dependency static server for local development.
 * Serves ./public with an SPA fallback and no-store headers so edits show up
 * on the next refresh.
 *
 *   npm run dev            → http://localhost:4173
 *   npm run dev -- 8080    → http://localhost:8080
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicDir = join(rootDir, 'public');
const port = Number(process.argv[2] || process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Type': 'text/plain; charset=utf-8',
    ...headers,
  });
  res.end(body);
}

function resolveFile(pathname) {
  const target = normalize(join(publicDir, pathname));
  if (target !== publicDir && !target.startsWith(publicDir + sep)) return null;
  try {
    return statSync(target);
  } catch {
    return null;
  }
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    send(res, 400, 'Bad Request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';

  let filePath = normalize(join(publicDir, pathname));
  let stat = resolveFile(pathname);

  // Unknown extension-less paths are app routes (the app uses hash routing, so
  // this is mostly for future-proofing); missing assets stay a real 404.
  if ((!stat || stat.isDirectory()) && extname(pathname) === '' && (req.headers.accept || '').includes('text/html')) {
    filePath = join(publicDir, 'index.html');
    stat = resolveFile('/index.html');
  }

  if (!stat || !stat.isFile()) {
    send(res, 404, `404 — Not found: ${pathname}`);
    return;
  }

  const type = MIME_TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, {
    'Cache-Control': 'no-store',
    'Content-Length': stat.size,
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(filePath).on('error', () => res.destroy()).pipe(res);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Try: npm run dev -- ${port + 1}`);
    process.exit(1);
  }
  throw error;
});

if (!existsSync(join(publicDir, 'index.html'))) {
  console.error('Could not find public/index.html — run this script from the project.');
  process.exit(1);
}

server.listen(port, host, () => {
  const shownHost = host === '127.0.0.1' ? 'localhost' : host;
  console.log(`\n  Charade Club dev server → http://${shownHost}:${port}\n  Serving ./public with no-store headers. Press Ctrl+C to stop.\n`);
});
