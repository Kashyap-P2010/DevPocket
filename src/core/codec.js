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
