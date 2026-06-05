// One-off: re-fetches only the trails that timed out / got rate-limited in
// the first pass of fetch-osm-trails.js, with longer pacing. Merges into the
// existing osm-trails.json cache.

const fs = require('fs');
const path = require('path');

const OVERPASS = 'https://overpass-api.de/api/interpreter';
const RADIUS_M = 800;
const OUT = path.join(__dirname, 'osm-trails.json');

const cache = JSON.parse(fs.readFileSync(OUT, 'utf8'));

const os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-rf-fetch-'));
process.env.GO_DB_PATH = path.join(tmp, 'db.json');
process.env.GO_UPLOADS_DIR = path.join(tmp, 'uploads');
fs.mkdirSync(process.env.GO_UPLOADS_DIR, { recursive: true });
const store = require('../../data/store.js');

const missing = store.getTrails().filter((t) => !cache[t.id]);

const buildQuery = (lat, lng) => `[out:json][timeout:30];
(
  way["highway"~"path|footway|track|bridleway"](around:${RADIUS_M},${lat},${lng});
);
out geom;`;

async function overpass(query) {
  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',
      'User-Agent': 'GoingOutside-test-fixture/1.0 (contact: course project)',
    },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`overpass ${res.status} ${res.statusText} — ${body.slice(0, 200)}`);
  }
  return res.json();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  for (const t of missing) {
    const q = buildQuery(t.coords.lat, t.coords.lng);
    try {
      const json = await overpass(q);
      const ways = (json.elements || []).filter(
        (e) => e.type === 'way' && Array.isArray(e.geometry),
      );
      if (!ways.length) {
        console.log(`[miss] ${t.id} — nothing within ${RADIUS_M}m`);
      } else {
        const segments = ways.map((w) => ({
          name: (w.tags && w.tags.name) || null,
          points: w.geometry.map((g) => ({ lat: g.lat, lng: g.lon })),
        }));
        cache[t.id] = {
          id: t.id,
          name: t.name,
          source: 'OpenStreetMap (Overpass)',
          radius_m: RADIUS_M,
          ways: segments,
        };
        const total = segments.reduce((n, s) => n + s.points.length, 0);
        console.log(`[ok]   ${t.id}: ${ways.length} way(s), ${total} points`);
      }
    } catch (err) {
      console.log(`[err]  ${t.id}: ${err.message.slice(0, 100)}`);
    }
    fs.writeFileSync(OUT, JSON.stringify(cache, null, 2)); // checkpoint
    await sleep(4000);
  }
  console.log(`\nDone. Cache now has ${Object.keys(cache).length}/30 trails.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
