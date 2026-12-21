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
