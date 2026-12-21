// Offline CLI runner for headless inspection and smoke testing
import {
  sha256Hex,
  crc32Hex,
  toBase64Url,
  fromBase64Url,
  convertTimestamp,
  signJwtHs256,
  verifyJwtHs256,
  describeCron,
  nextCronRuns,
  evaluateRegex,
  inspectCidr,
  parseUrlDetails,
  diffJsonValues
} from '../index.js';


export function runCliCommand(argv = []) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    return {
      ok: true,
      output: [
        'DevPocket CLI commands:',
        '  hash <text>             Compute SHA-256 and CRC-32',
        '  b64u <enc|dec> <text>   Base64URL encode or decode UTF-8 text',
        '  time <epoch|iso>        Convert Unix timestamps and ISO UTC strings',
        '  jwt-sign <subJson> <sec> Sign an HS256 JWT token',
        '  jwt-verify <tok> [sec]  Decode and verify JWT claims/signature',
        '  cron <expr> [count]     Describe cron and list next UTC runs',
        '  regex <pat> <flags> <txt> Match regex with capture details',
        '  cidr <ip/prefix>        Compute IPv4 network/broadcast/hosts',
        '  url <url>               Inspect parsed URL and query params',
        '  diff <jsonA> <jsonB>    Compute structural JSON diff'
      ].join('\n')
    };
  }

  try {
    if (cmd === 'hash') {
      const text = rest.join(' ');
      return { ok: true, output: JSON.stringify({ sha256: sha256Hex(text), crc32: crc32Hex(text) }, null, 2) };
    }
    if (cmd === 'b64u') {
      const [mode, ...payload] = rest;
      const joined = payload.join(' ');
      return { ok: true, output: mode === 'dec' ? fromBase64Url(joined) : toBase64Url(joined) };
    }
    if (cmd === 'time') {
      return { ok: true, output: JSON.stringify(convertTimestamp(rest[0] || String(Math.floor(Date.now() / 1000))), null, 2) };
    }
    if (cmd === 'jwt-sign') {
      return { ok: true, output: signJwtHs256(JSON.parse(rest[0] || '{}'), rest[1] || 'dev-secret') };
    }
    if (cmd === 'jwt-verify') {
      const secret = rest[1] !== undefined ? rest[1] : null;
      return { ok: true, output: JSON.stringify(verifyJwtHs256(rest[0] || '', secret), null, 2) };
    }
    if (cmd === 'cron') {
      const expr = rest[0] || '@daily';
      const count = Number.parseInt(rest[1] || '5', 10) || 5;
      return { ok: true, output: JSON.stringify({ description: describeCron(expr), runs: nextCronRuns(expr, count) }, null, 2) };
    }
    if (cmd === 'regex') {
      const [pat = '', flags = 'g', ...txt] = rest;
      return { ok: true, output: JSON.stringify(evaluateRegex(pat, flags, txt.join(' ')), null, 2) };
    }
    if (cmd === 'cidr') {
      return { ok: true, output: JSON.stringify(inspectCidr(rest[0] || ''), null, 2) };
    }
    if (cmd === 'url') {
      return { ok: true, output: JSON.stringify(parseUrlDetails(rest[0] || ''), null, 2) };
    }
    if (cmd === 'diff') {
      return { ok: true, output: JSON.stringify(diffJsonValues(JSON.parse(rest[0] || '{}'), JSON.parse(rest[1] || '{}')), null, 2) };
    }
    return { ok: false, output: `Unknown command '${cmd}'` };
  } catch (err) {
    return { ok: false, output: `CLI Error: ${err.message}` };
  }
}
