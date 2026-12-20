import { fromBase64Url, toBase64Url, utf8ToBytes } from './codec.js';
import { hmacSha256, constantTimeEqualBytes } from './hash.js';


export function decodeJwt(token) {
  const parts = String(token || '').trim().split('.');
  if (parts.length !== 3) {
    throw new Error('JWT must contain exactly 3 dot-separated segments');
  }
  const header = JSON.parse(fromBase64Url(parts[0]));
  const payload = JSON.parse(fromBase64Url(parts[1]));
  return {
    header,
    payload,
    signature: parts[2],
    signingInput: `${parts[0]}.${parts[1]}`
  };
}

export function evaluateJwtClaims(payload, nowSec = Math.floor(Date.now() / 1000)) {
  if (!payload || typeof payload !== 'object') {
    return { active: false, expired: false, notYetValid: false, remainingSec: null };
  }
  if (typeof payload.nbf === 'number' && nowSec < payload.nbf) {
    return { active: false, expired: false, notYetValid: true, remainingSec: payload.nbf - nowSec };
  }
  if (typeof payload.exp === 'number') {
    const delta = payload.exp - nowSec;
    if (delta <= 0) {
      return { active: false, expired: true, notYetValid: false, remainingSec: delta };
    }
    return { active: true, expired: false, notYetValid: false, remainingSec: delta };
  }
  return { active: true, expired: false, notYetValid: false, remainingSec: null };
}

export function verifyJwtHs256(token, secret, nowSec = Math.floor(Date.now() / 1000)) {
  const decoded = decodeJwt(token);
  const status = evaluateJwtClaims(decoded.payload, nowSec);
  if (!secret && secret !== '') {
    return { ...decoded, ...status, signatureValid: null };
  }
  if (decoded.header.alg !== 'HS256') {
    return { ...decoded, ...status, signatureValid: false, algError: `Unsupported alg: ${decoded.header.alg}` };
  }
  const mac = hmacSha256(String(secret), decoded.signingInput);
  const b64 = (typeof Buffer !== 'undefined')
    ? Buffer.from(mac).toString('base64')
    : btoa(String.fromCharCode(...mac));
  const expectedSig = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const signatureValid = constantTimeEqualBytes(utf8ToBytes(expectedSig), utf8ToBytes(decoded.signature));
  return { ...decoded, ...status, signatureValid };
}

export function signJwtHs256(payload, secret, headerExtra = {}) {
  const hdr = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT', ...headerExtra }));
  const body = toBase64Url(JSON.stringify(payload));
  const signingInput = `${hdr}.${body}`;
  const mac = hmacSha256(String(secret), signingInput);
  const b64 = (typeof Buffer !== 'undefined')
    ? Buffer.from(mac).toString('base64')
    : btoa(String.fromCharCode(...mac));
  const sig = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${signingInput}.${sig}`;
}
