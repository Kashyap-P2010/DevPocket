// Offline URL query inspector/builder and IPv4 CIDR subnet calculator


export function parseUrlDetails(rawUrl) {
  const text = String(rawUrl || '').trim();
  if (!text) throw new Error('URL string cannot be empty');
  let parsed;
  try {
    parsed = new URL(text);
  } catch (err) {
    throw new Error(`Invalid URL: ${err.message}`);
  }
  const params = [];
  for (const [key, value] of parsed.searchParams.entries()) {
    params.push({ key, value });
  }
  return {
    protocol: parsed.protocol.replace(/:$/, ''),
    host: parsed.hostname,
    port: parsed.port || '',
    pathname: parsed.pathname,
    hash: parsed.hash || '',
    params
  };
}


export function buildUrlWithParams(baseUrl, pairs = []) {
  const parsed = new URL(String(baseUrl || '').trim());
  for (const item of pairs) {
    if (!item || !item.key) continue;
    parsed.searchParams.set(String(item.key), String(item.value ?? ''));
  }
  return parsed.toString();
}


export function ipv4ToInt(ip) {
  const parts = String(ip || '').trim().split('.');
  if (parts.length !== 4) throw new Error('IPv4 address must have 4 octets');
  let val = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) throw new Error(`Invalid octet '${part}'`);
    const n = Number.parseInt(part, 10);
    if (n < 0 || n > 255) throw new Error(`Octet ${n} out of range 0..255`);
    val = ((val << 8) | n) >>> 0;
  }
  return val;
}

export function intToIpv4(num) {
  const n = num >>> 0;
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff
  ].join('.');
}


export function inspectCidr(cidr) {
  const raw = String(cidr || '').trim();
  const slashIdx = raw.indexOf('/');
  if (slashIdx <= 0) throw new Error('CIDR must look like a.b.c.d/prefix');
  const ipText = raw.slice(0, slashIdx).trim();
  const prefixText = raw.slice(slashIdx + 1).trim();
  if (!/^\d+$/.test(prefixText)) throw new Error('CIDR prefix must be an integer');
  const prefix = Number.parseInt(prefixText, 10);
  if (prefix < 0 || prefix > 32) throw new Error('CIDR prefix must be between 0 and 32');

  const ipInt = ipv4ToInt(ipText);
  if (prefix === 0) {
    return {
      input: `${ipText}/${prefix}`,
      network: '0.0.0.0',
      broadcast: '255.255.255.255',
      netmask: '0.0.0.0',
      firstHost: '0.0.0.1',
      lastHost: '255.255.255.254',
      totalHosts: 4294967296,
      usableHosts: 4294967294
    };
  }
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const networkInt = (ipInt & mask) >>> 0;
  const invMask = (~mask) >>> 0;
  const broadcastInt = (networkInt | invMask) >>> 0;
  const totalHosts = 2 ** (32 - prefix);

  let usableHosts = Math.max(0, totalHosts - 2);
  let firstHostInt = networkInt + 1;
  let lastHostInt = broadcastInt - 1;
  if (prefix === 32) {
    usableHosts = 1;
    firstHostInt = networkInt;
    lastHostInt = networkInt;
  } else if (prefix === 31) {
    usableHosts = 2;
    firstHostInt = networkInt;
    lastHostInt = broadcastInt;
  }

  return {
    input: `${intToIpv4(ipInt)}/${prefix}`,
    network: intToIpv4(networkInt),
    broadcast: intToIpv4(broadcastInt),
    netmask: intToIpv4(mask),
    firstHost: intToIpv4(firstHostInt),
    lastHost: intToIpv4(lastHostInt),
    totalHosts,
    usableHosts
  };
}
