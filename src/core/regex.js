// Regex compiler, safe global matcher, and group inspector
export function evaluateRegex(pattern, flagsStr, sampleText, maxMatches = 200) {
  const text = String(sampleText ?? '');
  if (!pattern) {
    return { ok: true, matches: [], count: 0, pattern: '', flags: flagsStr || '' };
  }
  const cleanFlags = Array.from(new Set(String(flagsStr || '').replace(/[^gimsuyd]/g, '').split(''))).join('');
  let rx;
  try {
    rx = new RegExp(pattern, cleanFlags);
  } catch (err) {
    return { ok: false, error: err.message, matches: [], count: 0 };
  }

  const matches = [];
  if (cleanFlags.includes('g')) {
    let m;
    while ((m = rx.exec(text)) !== null && matches.length < maxMatches) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        match: m[0],
        groups: m.slice(1),
        named: m.groups ? { ...m.groups } : null
      });
      if (m[0].length === 0) rx.lastIndex += 1;
    }
  } else {
    const m = rx.exec(text);
    if (m) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        match: m[0],
        groups: m.slice(1),
        named: m.groups ? { ...m.groups } : null
      });
    }
  }
  return { ok: true, count: matches.length, matches, pattern, flags: cleanFlags };
}
