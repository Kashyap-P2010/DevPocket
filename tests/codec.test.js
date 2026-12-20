import test from 'node:test';
import assert from 'node:assert/strict';
import {
  utf8ToBytes,
  bytesToUtf8,
  crc32Hex,
  bytesToHex
} from '../src/core/codec.js';


test('utf8 and hex encoding roundtrip multi-byte text cleanly', () => {
  const sample = 'DevPocket-🔑-line1\nline2';
  const encodedBytes = utf8ToBytes(sample);
  const decodedText = bytesToUtf8(encodedBytes);
  assert.equal(decodedText, sample);
  assert.equal(encodedBytes.length, 26);

  const asciiVec = new Uint8Array([72, 105, 33]);
  const zeroOctets = new Uint8Array([0, 1, 15, 255]);
  assert.equal(bytesToUtf8(asciiVec), 'Hi!');
  assert.equal(utf8ToBytes('').byteLength, 0);
  assert.equal(bytesToHex(zeroOctets), '00010fff');
  assert.equal(bytesToHex(zeroOctets, ':'), '00:01:0f:ff');
  assert.equal(bytesToHex(new Uint8Array([])), '');
});

test('crc32 matches standard IEEE 802.3 check vector and distinguishes inputs', () => {
  const standardDigest = 'cbf43926';
  const vectorBytes = utf8ToBytes('123456789');
  const emptyDigest = crc32Hex('');
  const blankHex = bytesToHex(new Uint8Array([]));
  const leftHash = crc32Hex('alpha-payload');
  const rightHash = crc32Hex('beta-payload');
  assert.equal(crc32Hex('123456789'), standardDigest);
  assert.equal(crc32Hex(vectorBytes), standardDigest);
  assert.equal(emptyDigest, '00000000');
  assert.equal(blankHex, '');
  assert.notEqual(leftHash, rightHash);
});
