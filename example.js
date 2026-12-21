// End-to-end offline DevPocket demonstration script (no network calls)
import {
  DEVPOCKET_TOOLS,
  sha256Hex,
  crc32Hex,
  convertTimestamp,
  signJwtHs256,
  verifyJwtHs256,
  describeCron,
  nextCronRuns,
  evaluateRegex,
  inspectCidr,
  parseUrlDetails,
  diffJsonValues,
  HistoryStore
} from './src/index.js';
import { runCliCommand } from './src/core/cli.js';


function runDemo() {
  const token = signJwtHs256({ sub: 'pocket_user', scope: ['read', 'sign'], exp: 4102444800 }, 'local-secret');
  const verified = verifyJwtHs256(token, 'local-secret', 1700000000);
  const cronDesc = describeCron('*/15 9-17 * * MON-FRI');
  const cronNext = nextCronRuns('*/15 9-17 * * MON-FRI', 3, new Date('2026-06-01T08:50:00Z'));
  const rx = evaluateRegex('(?<key>[a-z]+)=(\\d+)', 'gi', 'port=8080 retries=3');
  const cidr = inspectCidr('10.20.30.40/24');
  const urlInfo = parseUrlDetails('https://api.devpocket.local/check?mode=offline&v=1');
  const jsonDiff = diffJsonValues({ port: 8080, tls: false }, { port: 8443, tls: true });
  const tsInfo = convertTimestamp('1700000000');

  const hist = new HistoryStore();
  hist.save('jwt', 'Demo token', token);
  const cliHash = runCliCommand(['hash', 'devpocket-offline']);

  process.stdout.write([
    `Workbench tools     : ${DEVPOCKET_TOOLS.join(', ')}`,
    `SHA-256('devpocket'): ${sha256Hex('devpocket')}`,
    `CRC32('devpocket')  : ${crc32Hex('devpocket')}`,
    `Timestamp 1700000000: ${tsInfo.isoUtc}`,
    `JWT verified        : ${verified.signatureValid} (active=${verified.active})`,
    `Cron summary        : ${cronDesc} -> next[0]=${cronNext[0]}`,
    `Regex matches       : ${rx.count}`,
    `CIDR 10.20.30.40/24 : net=${cidr.network}, bcast=${cidr.broadcast}, usable=${cidr.usableHosts}`,
    `URL params          : ${urlInfo.params.map((p) => `${p.key}=${p.value}`).join(', ')}`,
    `JSON diff paths     : ${jsonDiff.map((d) => d.path).join(', ')}`,
    `History entries     : ${hist.list().length}`,
    `CLI hash output ok  : ${cliHash.ok}`
  ].join('\n') + '\n');
}

runDemo();
