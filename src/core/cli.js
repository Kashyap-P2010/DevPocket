// Offline CLI runner for headless inspection and smoke testing
import {
  sha256Hex,
  crc32Hex,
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

  if (cmd === 'hash') {
    const text = rest.join(' ');
    return {
      ok: true,
      output: JSON.stringify({ sha256: sha256Hex(text), crc32: crc32Hex(text) }, null, 2)
    };
  }

  if (cmd === 'jwt-sign') {
    const payload = JSON.parse(rest[0] || '{}');
    const secret = rest[1] || 'dev-secret';
    return { ok: true, output: signJwtHs256(payload, secret) };
  }

  if (cmd === 'jwt-verify') {
    const secret = rest[1] !== undefined ? rest[1] : null;
    return { ok: true, output: JSON.stringify(verifyJwtHs256(rest[0] || '', secret), null, 2) };
  }

  if (cmd === 'cron') {
    const expr = rest[0] || '@daily';
    const count = Number.parseInt(rest[1] || '5', 10) || 5;
    return {
      ok: true,
      output: JSON.stringify({ description: describeCron(expr), runs: nextCronRuns(expr, count) }, null, 2)
    };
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
    const a = JSON.parse(rest[0] || '{}');
    const b = JSON.parse(rest[1] || '{}');
    return { ok: true, output: JSON.stringify(diffJsonValues(a, b), null, 2) };
  }

  return { ok: false, output: `Unknown command '${cmd}'` };
}
