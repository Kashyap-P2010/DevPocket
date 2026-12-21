// Offline CLI runner for headless inspection and smoke testing
import {
  sha256Hex,
  crc32Hex,
  signJwtHs256,
  verifyJwtHs256,
  describeCron,
  nextCronRuns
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
        '  cron <expr> [count]     Describe cron and list next UTC runs'
      ].join('\n')
    };
  }

  if (cmd === 'hash') {
    const text = rest.join(' ');
    return { ok: true, output: JSON.stringify({ sha256: sha256Hex(text), crc32: crc32Hex(text) }, null, 2) };
  }

  if (cmd === 'jwt-sign') {
    return { ok: true, output: signJwtHs256(JSON.parse(rest[0] || '{}'), rest[1] || 'dev-secret') };
  }

  if (cmd === 'jwt-verify') {
    return { ok: true, output: JSON.stringify(verifyJwtHs256(rest[0] || '', rest[1] ?? null), null, 2) };
  }

  if (cmd === 'cron') {
    const expr = rest[0] || '@daily';
    const count = Number.parseInt(rest[1] || '5', 10) || 5;
    return { ok: true, output: JSON.stringify({ description: describeCron(expr), runs: nextCronRuns(expr, count) }, null, 2) };
  }

  return { ok: false, output: `Unknown command '${cmd}'` };
}
