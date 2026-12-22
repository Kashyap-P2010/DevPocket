import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { buildWebBundle } from '../scripts/prepare_apk.mjs';
import { createPreviewServer } from '../scripts/preview_server.mjs';

import { DEVPOCKET_TOOLS } from '../src/index.js';
import { runCliCommand } from '../src/core/cli.js';

test('runCliCommand handles all offline developer subcommands cleanly', () => {
  assert.equal(runCliCommand(['--help']).ok, true);
  const hashed = JSON.parse(runCliCommand(['hash', 'abc']).output);
  assert.equal(hashed.sha256, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');

  const tok = runCliCommand(['jwt-sign', '{"sub":"cli","exp":4102444800}', 'sec']).output;
  const ver = JSON.parse(runCliCommand(['jwt-verify', tok, 'sec']).output);
  assert.equal(ver.signatureValid, true);

  const cronOut = JSON.parse(runCliCommand(['cron', '@daily', '2']).output);
  assert.equal(cronOut.runs.length, 2);

  const rxOut = JSON.parse(runCliCommand(['regex', '\\d+', 'g', 'a1b22']).output);
  assert.equal(rxOut.count, 2);

  const cidrOut = JSON.parse(runCliCommand(['cidr', '10.0.0.5/24']).output);
  assert.equal(cidrOut.network, '10.0.0.0');

  const urlOut = JSON.parse(runCliCommand(['url', 'https://example.org/?k=1']).output);
  assert.equal(urlOut.host, 'example.org');

  const diffOut = JSON.parse(runCliCommand(['diff', '{"a":1}', '{"a":2}']).output);
  assert.equal(diffOut[0].kind, 'changed');
  assert.equal(runCliCommand(['bogus-cmd']).ok, false);
  const b64uEnc = runCliCommand(['b64u', 'enc', 'dev>ok?']).output;
  assert.equal(runCliCommand(['b64u', 'dec', b64uEnc]).output, 'dev>ok?');
  const tOut = JSON.parse(runCliCommand(['time', '1700000000']).output);
  assert.equal(tOut.epochSec, 1700000000);
  assert.equal(runCliCommand(['diff', '{broken', '{}']).ok, false);
  assert.equal(DEVPOCKET_TOOLS.includes('url'), true);
});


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
