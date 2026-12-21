import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUrlDetails, buildUrlWithParams } from '../src/core/url.js';


test('parseUrlDetails extracts protocol, path, and repeated query pairs', () => {
  const parsed = parseUrlDetails('https://api.example.com:8443/v1/keys?tag=a&tag=b#top');
  assert.equal(parsed.protocol, 'https');
  assert.equal(parsed.host, 'api.example.com');
  assert.equal(parsed.port, '8443');
  assert.deepEqual(parsed.params, [{ key: 'tag', value: 'a' }, { key: 'tag', value: 'b' }]);
  assert.throws(() => parseUrlDetails(''), /empty/);
});

test('buildUrlWithParams appends and replaces query values safely', () => {
  const built = buildUrlWithParams('https://devpocket.local/check?page=1', [
    { key: 'page', value: '2' },
    { key: 'mode', value: 'offline' }
  ]);
  assert.equal(built, 'https://devpocket.local/check?page=2&mode=offline');
});
