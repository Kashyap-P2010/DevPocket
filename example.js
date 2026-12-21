// Quick offline DevPocket core smoke check
import {
  sha256Hex,
  signJwtHs256,
  verifyJwtHs256,
  describeCron,
  nextCronRuns
} from './src/index.js';


const token = signJwtHs256({ sub: 'pocket_user', exp: 4102444800 }, 'local-secret');
const verified = verifyJwtHs256(token, 'local-secret', 1700000000);
const cronNext = nextCronRuns('*/15 9-17 * * MON-FRI', 2, new Date('2026-06-01T08:50:00Z'));

process.stdout.write([
  `SHA-256('devpocket'): ${sha256Hex('devpocket')}`,
  `JWT verified        : ${verified.signatureValid}`,
  `Cron (${describeCron('*/15 9-17 * * MON-FRI')}): ${cronNext[0]}`
].join('\n') + '\n');
