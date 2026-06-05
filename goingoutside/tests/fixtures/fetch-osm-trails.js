// One-time fetcher: queries the public Overpass API for each seeded trail by
// name + a search radius around its trailhead, extracts the way geometry, and
// writes everything to tests/fixtures/osm-trails.json.
//
// Usage:
//   node tests/fixtures/fetch-osm-trails.js
//
// Re-running overwrites the cache. The actual test reads only the cached
// JSON, so it stays offline + deterministic.
//
// Notes:
// - Overpass is free but rate-limited; we sleep 1.5s between queries.
// - Many trails are split into multiple OSM ways. We collect every match
//   within the radius and let the test pick the longest connected component.
// - Trails OSM doesn't have a clean entry for (e.g. "Quail Hill Loop Trail")
//   will simply be absent from the fixture, and the test will skip them.

const fs = require('fs');
const path = require('path');
const store = require('../../data/store');

const OVERPASS = 'https://overpass-api.de/api/interpreter';
// We don't try to match a SPECIFIC named trail (OSM names rarely match our
// seed names exactly). Instead we grab every hiking-relevant way within this
// many meters of the trailhead — the union is the real trail geometry the
// app's synthetic route should approximate.
const RADIUS_M = 800;
const OUT = path.join(__dirname, 'osm-trails.json');

function buildQuery(lat, lng, radius) {
  return `[out:json][timeout:30];
(
  way["highway"~"path|footway|track|bridleway"](around:${radius},${lat},${lng});
);
out geom;`;
}

async function overpass(query) {
  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',
      // Overpass rejects requests without a real-looking UA (406).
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
  const trails = store.getTrails();
  const cache = {};
  let hits = 0;

  for (const t of trails) {
    const q = buildQuery(t.coords.lat, t.coords.lng, RADIUS_M);
    try {
      const json = await overpass(q);
      const ways = (json.elements || []).filter(
        (e) => e.type === 'way' && Array.isArray(e.geometry),
      );
      if (!ways.length) {
        console.log(`[miss] ${t.id} (${t.name}) — no path/footway within ${RADIUS_M}m`);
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
        hits++;
      }
    } catch (err) {
      console.log(`[err]  ${t.id}: ${err.message}`);
    }
    await sleep(1500);
  }

  fs.writeFileSync(OUT, JSON.stringify(cache, null, 2));
  console.log(`\nWrote ${hits}/${trails.length} trails → ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
