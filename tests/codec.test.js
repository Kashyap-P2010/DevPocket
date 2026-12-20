import test from 'node:test';
import assert from 'node:assert/strict';
import {
  utf8ToBytes,
  bytesToUtf8,
  crc32Hex,
  bytesToHex,
  toBase64,
  fromBase64
} from '../src/core/codec.js';


test('utf8 and hex encoding roundtrip', () => {
  const bytes = utf8ToBytes('DevPocket-🔑');
  assert.equal(bytesToUtf8(bytes), 'DevPocket-🔑');
  assert.equal(bytes.length, 14);
  assert.equal(bytesToHex(new Uint8Array([0, 1, 15, 255])), '00010fff');
  assert.equal(bytesToHex(new Uint8Array([])), '');
});

test('crc32 matches standard IEEE 802.3 vector and distinguishes payloads', () => {
  assert.equal(crc32Hex('123456789'), 'cbf43926');
  assert.equal(crc32Hex(utf8ToBytes('123456789')), 'cbf43926');
  assert.equal(crc32Hex(''), '00000000');
  assert.notEqual(crc32Hex('alpha-key'), crc32Hex('alpha-val'));
});

test('base64 roundtrips UTF-8, padding, and whitespace trimming', () => {
  const sample = 'token=abc&scope=read:all&lang=ja';
  assert.equal(fromBase64(toBase64(sample)), sample);
  assert.equal(fromBase64(`  ${toBase64('pad-a')}  `), 'pad-a');
  assert.equal(fromBase64(toBase64('ab')), 'ab');
  const multiline = 'host=localhost\nmode=offline\nflag=✓';
  assert.equal(fromBase64(toBase64(multiline)), multiline);
});
