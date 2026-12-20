import test from 'node:test';
import assert from 'node:assert/strict';
import {
  utf8ToBytes,
  bytesToUtf8,
  crc32Hex,
  bytesToHex,
  hexToBytes,
  toBase64,
  fromBase64,
  toBase64Url,
  fromBase64Url,
  formatJsonText,
  diffJsonValues,
  convertTimestamp
} from '../src/core/codec.js';


test('utf8 and hex encoding roundtrip', () => {
  const bytes = utf8ToBytes('DevPocket-v1');
  assert.equal(bytesToUtf8(bytes), 'DevPocket-v1');
  assert.equal(bytesToHex(new Uint8Array([0, 15, 255])), '000fff');
  assert.deepEqual(Array.from(hexToBytes('0xde ad be ef')), [0xde, 0xad, 0xbe, 0xef]);
  assert.throws(() => hexToBytes('xyz'), /Invalid hexadecimal/);
});

test('crc32 matches standard IEEE 802.3 vector', () => {
  assert.equal(crc32Hex('123456789'), 'cbf43926');
  assert.equal(crc32Hex(''), '00000000');
});


test('base64 and unpadded base64url roundtrip cleanly', () => {
  const sample = '{"alg":"HS256","typ":"JWT"}';
  assert.equal(fromBase64(toBase64(sample)), sample);
  const enc = toBase64Url(sample);
  assert.equal(enc.includes('='), false);
  assert.equal(fromBase64Url(enc), sample);
  assert.equal(fromBase64Url(toBase64Url('>>>???')), '>>>???');
  assert.equal(fromBase64Url('YQ'), 'a');
  assert.equal(fromBase64Url('YWI'), 'ab');
});

test('formatJsonText and convertTimestamp handle valid and broken values', () => {
  const okRes = formatJsonText('{"b":2,"a":1}');
  assert.equal(okRes.ok, true);
  assert.equal(formatJsonText('{broken').ok, false);

  const ts = convertTimestamp('1700000000');
  assert.equal(ts.epochSec, 1700000000);
  assert.equal(ts.isoUtc, '2023-11-14T22:13:20.000Z');
  assert.throws(() => convertTimestamp('not-a-date'), /Invalid date/);
});

test('diffJsonValues detects nested added, removed, and changed keys', () => {
  const left = { env: 'dev', db: { port: 5432, ssl: false }, legacy: true };
  const right = { env: 'prod', db: { port: 5433, ssl: false, pool: 8 } };
  const diffs = diffJsonValues(left, right);
  assert.deepEqual(diffs.map((d) => `${d.kind}:${d.path}`), [
    'added:db.pool',
    'changed:db.port',
    'changed:env',
    'removed:legacy'
  ]);
});
