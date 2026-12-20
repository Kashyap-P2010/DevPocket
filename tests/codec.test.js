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
  convertTimestamp
} from '../src/core/codec.js';


test('utf8 and hex encoding roundtrip', () => {
  const bytes = utf8ToBytes('DevPocket-v1');
  assert.equal(bytesToUtf8(bytes), 'DevPocket-v1');
  assert.equal(bytesToHex(new Uint8Array([0, 15, 255])), '000fff');
});

test('crc32 matches standard IEEE 802.3 vector', () => {
  assert.equal(crc32Hex('123456789'), 'cbf43926');
  assert.equal(crc32Hex(''), '00000000');
});

test('base64 roundtrips UTF-8 text cleanly', () => {
  const sample = 'token=abc&scope=read:all';
  assert.equal(fromBase64(toBase64(sample)), sample);
});


test('base64url handles JWT headers without padding', () => {
  const hdr = '{"alg":"HS256","typ":"JWT"}';
  const enc = toBase64Url(hdr);
  assert.equal(enc.includes('='), false);
  assert.equal(fromBase64Url(enc), hdr);
  assert.equal(fromBase64Url(toBase64Url('>>>???')), '>>>???');
  assert.equal(fromBase64Url('YWI'), 'ab');
  assert.equal(fromBase64Url('YQ'), 'a');
});

test('hexToBytes rejects malformed hex and decodes valid hex', () => {
  assert.deepEqual(Array.from(hexToBytes('0xde ad be ef')), [0xde, 0xad, 0xbe, 0xef]);
  assert.throws(() => hexToBytes('abc'), /Invalid hexadecimal/);
});

test('formatJsonText and convertTimestamp parse valid and invalid inputs', () => {
  const okRes = formatJsonText('{"b":2,"a":1}');
  assert.equal(okRes.ok, true);
  assert.match(okRes.formatted, /"b": 2/);
  assert.equal(formatJsonText('{bad').ok, false);

  const ts = convertTimestamp('1700000000');
  assert.equal(ts.epochSec, 1700000000);
  assert.equal(ts.isoUtc, '2023-11-14T22:13:20.000Z');
});
