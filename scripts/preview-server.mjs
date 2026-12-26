#!/usr/bin/env node
/**
 * Tiny static server for the built site (.vercel/output/static).
 *
 * The @astrojs/vercel adapter does not support `astro preview`, so the
 * accessibility checks, link checks and screenshots run against this server.
 * It serves static files only; /api/jonaki is not available here — use
 * `npm run dev` for the live chatbot and evals.
 *
 * CLI: node scripts/preview-server.mjs [port]
 */
import http from 'node:http';
import { gzipSync } from 'node:zlib';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_ROOT = join(ROOT, '.vercel', 'output', 'static');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function fileExists(path) {
  try {
    const s = await stat(path);
    return s.isFile();
  } catch {
    return false;
  }
}

async function resolveFile(root, pathname) {
  const rel = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
  const full = resolve(root, rel);
  if (full !== root && !full.startsWith(root + sep)) return null;
  const candidates = [];
  if (pathname.endsWith('/')) candidates.push(join(full, 'index.html'));
  else {
    candidates.push(full);
    candidates.push(full + '.html');
    candidates.push(join(full, 'index.html'));
  }
  for (const candidate of candidates) {
    if (await fileExists(candidate)) return candidate;
  }
  return null;
}

export async function startPreview({ root = DEFAULT_ROOT, port = 0 } = {}) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const file = await resolveFile(root, url.pathname);
      if (file) {
        let body = await readFile(file);
        const type = MIME[extname(file)] || 'application/octet-stream';
        // Vercel compresses text responses, so the size and speed checks must see them compressed too.
        const zip = /^(text|application\/json|image\/svg)/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '');
        if (zip) body = gzipSync(body);
        res.writeHead(200, {
          'Content-Type': type,
          ...(zip && { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }),
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(body);
        return;
      }
      const notFound = await readFile(join(root, '404.html')).catch(() => Buffer.from('Not found'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFound);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Server error');
    }
  });

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(port, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;
  const baseUrl = `http://127.0.0.1:${actualPort}`;
  return {
    baseUrl,
    port: actualPort,
    stop: () =>
      new Promise((resolveStop) => {
        server.close(() => resolveStop());
        server.closeAllConnections?.();
      }),
  };
}

function isMain() {
  if (!process.argv[1]) return false;
  return pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
}

if (isMain()) {
  const port = Number(process.argv[2] || 4321);
  const s = await startPreview({ port });
  console.log(`Serving .vercel/output/static at ${s.baseUrl} (Ctrl+C to stop)`);
}
