// Zero-dependency UTF-8, CRC32 and hex codec utilities
const IEEE_CRC_POLY = 0xedb88320;
const CRC_TABLE = new Uint32Array(256);
for (let idx = 0; idx < 256; idx++) {
  let rem = idx;
  for (let bit = 0; bit < 8; bit++) {
    rem = (rem & 1) ? (IEEE_CRC_POLY ^ (rem >>> 1)) : (rem >>> 1);
  }
  CRC_TABLE[idx] = rem >>> 0;
}

const textEnc = new TextEncoder();
const textDec = new TextDecoder();

export function utf8ToBytes(str) {
  return textEnc.encode(String(str));
}

export function bytesToUtf8(bytes) {
  return textDec.decode(bytes);
}

export function crc32Hex(input) {
  const payload = typeof input === 'string' ? utf8ToBytes(input) : input;
  let state = 0xffffffff;
  for (let pos = 0; pos < payload.length; pos++) {
    state = CRC_TABLE[(state ^ payload[pos]) & 0xff] ^ (state >>> 8);
  }
  return ((state ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function bytesToHex(bytes, sep = '') {
  const hexChunks = [];
  for (let offset = 0; offset < bytes.length; offset++) {
    hexChunks.push(bytes[offset].toString(16).padStart(2, '0'));
  }
  return hexChunks.join(sep);
}
