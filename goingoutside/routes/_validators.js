// Tiny input-validation helpers used by the profile route. Exported separately
// so the unit suite can cover them without going through HTTP.

const num = (v, min, max, fallback) => {
  // Treat null/undefined as "no value provided" so they hit the fallback
  // rather than coercing to 0 and clamping to the minimum.
  if (v == null) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const str = (v, max, fallback) =>
  typeof v === 'string' ? v.trim().slice(0, max) : fallback;

// Clean an array of tags: strings only, trimmed, deduped (case-insensitive),
// capped at 30 chars per item and 20 items total.
const tags = (v, fallback) => {
  if (!Array.isArray(v)) return fallback;
  const seen = new Set();
  const out = [];
  for (const t of v) {
    if (typeof t !== 'string') continue;
    const s = t.trim().slice(0, 30);
    const key = s.toLowerCase();
    if (s && !seen.has(key)) { seen.add(key); out.push(s); }
    if (out.length >= 20) break;
  }
  return out;
};

module.exports = { num, str, tags };
