import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const root = process.cwd();
const port = Number(process.env.PORT || 8787);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    // 防目录穿越
    const safe = normalize(path).replace(/^(\.\.[/\\])+/, '');
    let file = join(root, safe);
    let s;
    try { s = await stat(file); } catch { res.writeHead(404); res.end('not found'); return; }
    if (s.isDirectory()) { file = join(file, 'index.html'); }
    const body = await readFile(file);
    const ext = extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      // PWA 外壳由 Service Worker 管缓存；HTTP 层一律 no-cache，避免浏览器
      // 长期缓存住旧 app.js 导致 SW 版本更新后仍加载 stale 外壳。
      'Cache-Control': 'no-cache',
      // 注意：Service Worker 要求 localhost 或 HTTPS，本机 localhost 满足安全上下文
    });
    res.end(body);
  } catch (e) {
    res.writeHead(500); res.end(String(e));
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`星谕 PWA → http://127.0.0.1:${port}/`);
  console.log('Service Worker 需 localhost 或 HTTPS；本机 localhost 可用。');
});
