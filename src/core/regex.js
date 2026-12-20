// Regex compiler and matcher
export function evaluateRegex(pattern, flagsStr, sampleText, maxMatches = 200) {
  const text = String(sampleText ?? '');
  if (!pattern) return { ok: true, matches: [], count: 0, pattern: '', flags: flagsStr || '' };
  let rx;
  try {
    rx = new RegExp(pattern, flagsStr || '');
  } catch (err) {
    return { ok: false, error: err.message, matches: [], count: 0 };
  }
  const matches = [];
  const m = rx.exec(text);
  if (m) {
    matches.push({ index: m.index, end: m.index + m[0].length, match: m[0], groups: m.slice(1), named: null });
  }
  return { ok: true, count: matches.length, matches, pattern, flags: flagsStr || '' };
}
