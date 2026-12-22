import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { buildWebBundle } from '../scripts/prepare_apk.mjs';
import { createPreviewServer } from '../scripts/preview_server.mjs';


function httpGet(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on('error', reject);
  });
}


test('buildWebBundle copies public and src assets for Capacitor APK', () => {
  const outDir = buildWebBundle();
  try {
    assert.equal(fs.existsSync(path.join(outDir, 'index.html')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'styles.css')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'src', 'app.js')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'src', 'core', 'jwt.js')), true);
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('createPreviewServer serves UI bundle and rejects traversal paths', async () => {
  const srv = createPreviewServer(process.cwd());
  const addr = await srv.listen(0, '127.0.0.1');
  try {
    const base = `http://127.0.0.1:${addr.port}`;
    const home = await httpGet(`${base}/`);
    assert.equal(home.status, 200);
    assert.match(home.body, /<div id="app">/);

    const css = await httpGet(`${base}/styles.css`);
    assert.equal(css.status, 200);
    assert.match(css.headers['content-type'], /text\/css/);

    const mod = await httpGet(`${base}/src/app.js`);
    assert.equal(mod.status, 200);
    assert.match(mod.body, /mountApp/);

    const miss = await httpGet(`${base}/does-not-exist.js`);
    assert.equal(miss.status, 404);

    const trav = await httpGet(`${base}/../package.json`);
    assert.equal(trav.status, 404);
  } finally {
    await srv.close();
  }
});
