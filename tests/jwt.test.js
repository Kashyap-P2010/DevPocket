import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeJwt, evaluateJwtClaims, verifyJwtHs256, signJwtHs256 } from '../src/core/jwt.js';


test('decodeJwt rejects malformed token segments', () => {
  assert.throws(() => decodeJwt('only.two'), /3 dot-separated/);
});

test('evaluateJwtClaims enforces nbf and exp timestamps', () => {
  const early = evaluateJwtClaims({ nbf: 1800, exp: 3000 }, 1500);
  assert.equal(early.active, false);
  assert.equal(early.notYetValid, true);
  assert.equal(early.remainingSec, 300);

  const live = evaluateJwtClaims({ nbf: 1000, exp: 2000 }, 1500);
  assert.equal(live.active, true);
  assert.equal(live.expired, false);
});
test('verifyJwtHs256 rejects alg none and unsigned placeholders', () => {
  const noneRes = verifyJwtHs256('eyJhbGciOiJub25lIn0.eyJzdWIiOiJ1MSJ9.sig', 'sec', 100);
  assert.equal(noneRes.signatureValid, false);
  assert.match(noneRes.algError, /Unsupported alg/);

  const noSec = verifyJwtHs256('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSJ9.sig', null, 100);
  assert.equal(noSec.signatureValid, null);
  assert.equal(noSec.payload.sub, 'u1');
});

test('signJwtHs256 signs tokens that verify cleanly offline', () => {
  const tok = signJwtHs256({ sub: 'pocket', exp: 5000 }, 'my-secret', { kid: 'k1' });
  const ok = verifyJwtHs256(tok, 'my-secret', 4000);
  assert.equal(ok.signatureValid, true);
  assert.equal(ok.active, true);
  assert.equal(ok.header.kid, 'k1');

  const wrong = verifyJwtHs256(tok, 'wrong-secret', 4000);
  assert.equal(wrong.signatureValid, false);

  const noneTok = tok.replace(/^[^.]+/, 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0');
  const noneRes = verifyJwtHs256(noneTok, 'my-secret', 4000);
  assert.equal(noneRes.signatureValid, false);
  assert.match(noneRes.algError, /Unsupported alg/);
});
