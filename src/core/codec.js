// Zero-dependency encoding, CRC32, JSON formatter, and time converters
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let b = 0; b < 8; b++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

export function utf8ToBytes(str) {
  return enc.encode(String(str));
}

export function bytesToUtf8(bytes) {
  return dec.decode(bytes);
}

export function crc32Hex(input) {
  const buf = typeof input === 'string' ? utf8ToBytes(input) : input;
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function bytesToHex(bytes, sep = '') {
  const hexChunks = [];
  for (let offset = 0; offset < bytes.length; offset++) {
    hexChunks.push(bytes[offset].toString(16).padStart(2, '0'));
  }
  return hexChunks.join(sep);
}

export function toBase64(str) {
  const bytes = utf8ToBytes(str);
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function fromBase64(b64) {
  const clean = String(b64).trim();
  if (typeof Buffer !== 'undefined') {
    return bytesToUtf8(Buffer.from(clean, 'base64'));
  }
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return bytesToUtf8(out);
}

export function toBase64Url(str) {
  return toBase64(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(input) {
  const s = String(input).replace(/-/g, '+').replace(/_/g, '/');
  const pad = (4 - (s.length % 4)) % 4;
  return fromBase64(s + '='.repeat(pad));
}

export function hexToBytes(hex) {
  const clean = String(hex).trim().replace(/^0x/i, '').replace(/\s+/g, '');
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    throw new Error('Invalid hexadecimal string');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function formatJsonText(raw, spaces = 2) {
  try {
    const parsed = JSON.parse(raw);
    return { ok: true, formatted: JSON.stringify(parsed, null, spaces), parsed };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function convertTimestamp(raw) {
  const text = String(raw).trim();
  if (!text) throw new Error('Empty timestamp value');
  if (/^-?\d+(\.\d+)?$/.test(text)) {
    const num = Number(text);
    const ms = Math.abs(num) < 1e11 ? num * 1000 : num;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) throw new Error('Timestamp out of range');
    return { epochSec: Math.floor(ms / 1000), epochMs: Math.round(ms), isoUtc: d.toISOString() };
  }
  const parsed = Date.parse(text);
  if (Number.isNaN(parsed)) throw new Error('Invalid date/epoch string');
  return { epochSec: Math.floor(parsed / 1000), epochMs: parsed, isoUtc: new Date(parsed).toISOString() };
}


export function diffJsonValues(leftObj, rightObj, prefix = '') {
  const diffs = [];
  if (leftObj === rightObj) return diffs;
  const isObj = (v) => v !== null && typeof v === 'object';
  if (!isObj(leftObj) || !isObj(rightObj) || Array.isArray(leftObj) !== Array.isArray(rightObj)) {
    diffs.push({ path: prefix || '$', kind: 'changed', before: leftObj, after: rightObj });
    return diffs;
  }
  const keys = new Set([...Object.keys(leftObj), ...Object.keys(rightObj)]);
  for (const k of Array.from(keys).sort()) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (!Object.hasOwn(leftObj, k)) {
      diffs.push({ path: p, kind: 'added', before: undefined, after: rightObj[k] });
    } else if (!Object.hasOwn(rightObj, k)) {
      diffs.push({ path: p, kind: 'removed', before: leftObj[k], after: undefined });
    } else {
      diffs.push(...diffJsonValues(leftObj[k], rightObj[k], p));
    }
  }
  return diffs;
}
