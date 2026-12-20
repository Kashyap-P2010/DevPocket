import { fromBase64Url } from './codec.js';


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

  if (typeof payload.exp === 'number') {
    const delta = payload.exp - nowSec;
    if (delta <= 0) {
      return { active: false, expired: true, notYetValid: false, remainingSec: delta };
    }
    return { active: true, expired: false, notYetValid: false, remainingSec: delta };
  }
  return { active: true, expired: false, notYetValid: false, remainingSec: null };
}
