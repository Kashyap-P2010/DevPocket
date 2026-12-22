// Zero-dependency local HTTP preview server for DevPocket web/mobile testing
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

export function createPreviewServer(rootDir = process.cwd()) {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    const safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, '');
    const cand = safePath === path.sep || safePath === '/'
      ? path.join(rootDir, 'public', 'index.html')
      : safePath.startsWith(`${path.sep}src${path.sep}`) || safePath.startsWith('/src/')
        ? path.join(rootDir, safePath.replace(/^[\/\\]/, ''))
        : path.join(rootDir, 'public', safePath.replace(/^[\/\\]/, ''));

    if (!fs.existsSync(cand) || fs.statSync(cand).isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(cand).toLowerCase();
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(cand).pipe(res);
  });

  return {
    listen(port = 4173, host = '127.0.0.1') {
      return new Promise((resolve) => {
        server.listen(port, host, () => resolve(server.address()));
      });
    },
    close() {
      return new Promise((resolve) => server.close(resolve));
    }
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isMain) {
  const srv = createPreviewServer(process.cwd());
  const addr = await srv.listen(4173, '127.0.0.1');
  process.stdout.write(`DevPocket preview running at http://${addr.address}:${addr.port}/\n`);
}
