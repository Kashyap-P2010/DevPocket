const ALIASES = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *'
};

const MONTH_NAMES = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const DOW_NAMES = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

function expandAlias(expr) {
  const trimmed = String(expr || '').trim();
  return ALIASES[trimmed.toLowerCase()] || trimmed;
}

function parseToken(tok, minVal, maxVal, names) {
  const low = tok.toLowerCase();
  if (names && Object.hasOwn(names, low)) return names[low];
  const v = Number.parseInt(tok, 10);
  if (Number.isNaN(v)) throw new Error(`Invalid cron token '${tok}'`);
  if (v < minVal || v > maxVal) throw new Error(`Cron value ${v} out of range [${minVal}..${maxVal}]`);
  return v;
}

function parseField(field, minVal, maxVal, names = null) {
  const out = new Set();
  for (const part of field.split(',')) {
    const [rangePart, stepPart] = part.split('/');
    const step = stepPart !== undefined ? Number.parseInt(stepPart, 10) : 1;
    if (Number.isNaN(step) || step <= 0) throw new Error(`Invalid cron step '${stepPart}'`);
    let lo = minVal;
    let hi = maxVal;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-');
        lo = parseToken(a, minVal, maxVal, names);
        hi = parseToken(b, minVal, maxVal, names);
        if (lo > hi) throw new Error(`Inverted cron range '${part}'`);
      } else {
        lo = parseToken(rangePart, minVal, maxVal, names);
        hi = stepPart !== undefined ? maxVal : lo;
      }
    }
    for (let v = lo; v <= hi; v += step) out.add(v);
  }
  return out;
}

export function parseCron(expr) {
  const raw = expandAlias(expr).split(/\s+/).filter(Boolean);
  if (raw.length !== 5) throw new Error('Cron expression must have 5 or 6 fields');
  const [mF, hF, domF, monF, dowF] = raw;
  return {
    seconds: new Set([0]),
    minutes: parseField(mF, 0, 59),
    hours: parseField(hF, 0, 23),
    dom: parseField(domF, 1, 31),
    months: parseField(monF, 1, 12, MONTH_NAMES),
    dow: parseField(dowF, 0, 6, DOW_NAMES),
    domWild: domF === '*',
    dowWild: dowF === '*',
    hasSeconds: false
  };
}

export function nextCronRuns(expr, count = 5, startDate = new Date()) {
  const spec = parseCron(expr);
  const targetCount = Math.max(1, Math.min(50, count));
  const cur = new Date(startDate.getTime());
  cur.setUTCSeconds(0, 0);
  cur.setUTCMinutes(cur.getUTCMinutes() + 1);
  const out = [];
  for (let i = 0; i < 525600 && out.length < targetCount; i++) {
    const matchMain =
      spec.minutes.has(cur.getUTCMinutes()) &&
      spec.hours.has(cur.getUTCHours()) &&
      spec.months.has(cur.getUTCMonth() + 1);
    if (matchMain) {
      const domHit = spec.dom.has(cur.getUTCDate());
      const dowHit = spec.dow.has(cur.getUTCDay());
      const dayOk = (spec.domWild || spec.dowWild) ? (domHit && dowHit) : (domHit || dowHit);
      if (dayOk) out.push(cur.toISOString());
    }
    cur.setTime(cur.getTime() + 60000);
  }
  return out;
}
