#!/usr/bin/env node
/**
 * 零依赖静态服务器。index.html 要 fetch site-manifest.json，必须走 HTTP，不能直接双击打开。
 * 用法：node tools/serve.js [端口]        默认 8000
 * 退出：Ctrl+C
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2]) || 8000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

/** 把 URL 路径解析成 ROOT 内的真实路径；越界或非法则返回 null。 */
function resolveSafe(rawPath) {
  let p;
  try {
    p = decodeURIComponent(rawPath.split('?')[0]);
  } catch (_) {
    return null; // 非法百分号编码
  }
  if (p === '/' || p === '') p = '/index.html';
  const target = path.join(ROOT, p);
  const rel = path.relative(ROOT, target);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return target;
}

const server = http.createServer((req, res) => {
  let target = resolveSafe(req.url || '/');
  if (!target) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('400 Bad Request');
  }

  // 目录请求补 index.html
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }

  if (!fs.existsSync(target)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 Not Found: ' + req.url);
  }

  const type = MIME[path.extname(target).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(target)
    .on('error', () => {
      res.destroy();
    })
    .pipe(res);
});

server.listen(PORT, () => {
  console.log('知乎笔记库 本地预览：http://localhost:' + PORT);
  console.log('根目录：' + ROOT);
  console.log('按 Ctrl+C 停止。');
});