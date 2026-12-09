import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css',
  svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp',
  woff: 'font/woff', woff2: 'font/woff2', webmanifest: 'application/manifest+json'
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const route = pathname === '/' || pathname === '/app' || pathname === '/app/'
    ? '/index.html' : pathname;
  if (!/^\/(?:assets\/)?[\w-]+\.[\w]+$/.test(route) || !types[route.split('.').at(-1)]) {
    response.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(new URL('.' + route, root));
    response.writeHead(200, { 'Content-Type': types[route.split('.').at(-1)] }).end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(8796, '127.0.0.1', () => console.log('http://127.0.0.1:8796/'));
