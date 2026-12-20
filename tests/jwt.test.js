import test from 'node:test';
import assert from 'node:assert/strict';
import { toBase64Url } from '../src/core/codec.js';
import { decodeJwt, evaluateJwtClaims } from '../src/core/jwt.js';


test('decodeJwt parses standard 3-part tokens and rejects malformed strings', () => {
  const tok = `${toBase64Url('{"alg":"HS256","typ":"JWT"}')}.${toBase64Url('{"sub":"u1","exp":2000}')}.sig`;
  const dec = decodeJwt(tok);
  assert.equal(dec.header.alg, 'HS256');
  assert.equal(dec.payload.sub, 'u1');
  assert.throws(() => decodeJwt('not.a.valid.jwt.parts'), /3 dot-separated/);
});

test('evaluateJwtClaims flags expired and active timestamps', () => {
  const active = evaluateJwtClaims({ exp: 2000 }, 1500);
  assert.equal(active.active, true);
  assert.equal(active.remainingSec, 500);

  const expired = evaluateJwtClaims({ exp: 1400 }, 1500);
  assert.equal(expired.active, false);
  assert.equal(expired.expired, true);
});
