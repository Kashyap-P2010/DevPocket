import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256Hex, hmacSha256Hex, constantTimeEqualBytes } from '../src/core/hash.js';
import { utf8ToBytes } from '../src/core/codec.js';


test('sha256 matches NIST FIPS 180-4 test vectors', () => {
  assert.equal(sha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('hmacSha256Hex matches RFC 4231 test cases', () => {
  const key1 = new Uint8Array(20).fill(0x0b);
  assert.equal(
    hmacSha256Hex(key1, 'Hi There'),
    'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7'
  );
  assert.equal(
    hmacSha256Hex('Jefe', 'what do ya want for nothing?'),
    '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'
  );
  const longKey = new Uint8Array(131).fill(0xaa);
  assert.equal(hmacSha256Hex(longKey, 'long-key-check').length, 64);
});

test('constantTimeEqualBytes rejects mismatched lengths and differing bytes', () => {
  assert.equal(constantTimeEqualBytes(utf8ToBytes('abcd'), utf8ToBytes('abcd')), true);
  assert.equal(constantTimeEqualBytes(utf8ToBytes('abcd'), utf8ToBytes('xbcd')), false);
  assert.equal(constantTimeEqualBytes(utf8ToBytes('abcd'), utf8ToBytes('abce')), false);
  assert.equal(constantTimeEqualBytes(utf8ToBytes('abc'), utf8ToBytes('abcd')), false);
});
