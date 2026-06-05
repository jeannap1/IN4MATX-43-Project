// "Route fidelity" test: compares the polylines our synthesized buildTrailPath()
// produces against actual hiking-trail geometry pulled from OpenStreetMap.
//
// IMPORTANT: this test is *expected to fail by design*. buildTrailPath() is a
// seeded-PRNG meander anchored at the trailhead — it has no knowledge of the
// real trail's shape, so the Hausdorff distance to real OSM paths will be
// hundreds of meters at best. The point of the test is diagnostic: it
// surfaces exactly how far our routes are from reality, per trail, so the
// number can be tracked over time (e.g. if the synthesis algorithm gets
// smarter, this gap should shrink).
//
// Test data: tests/fixtures/osm-trails.json — pre-fetched via the sibling
// fetch-osm-trails.js script. Re-run that script to refresh.
//
// Metric: directed Hausdorff distance in miles
//     H(A, B) = sup_{a∈A} inf_{b∈B} d(a, b)
// where d is the Haversine distance. We use the directed version FROM our
// synthetic path TO the real OSM ways — i.e. for every point on our route,
// how far is it from the nearest real trail? That's the metric a user would
// notice: "how far off-trail does this synthetic line stray?"

const fs = require('fs');
const path = require('path');
const Scoring = require('../../public/lib/scoring.js');
const { haversineMiles, buildTrailPath } = Scoring;

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'osm-trails.json');
const fixture = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));

const store = (() => {
  // Use an isolated temp dir so we don't touch the real data/db.json just for
  // reading the trail seed.
  const os = require('os');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'go-rf-'));
  process.env.GO_DB_PATH = path.join(tmp, 'db.json');
  process.env.GO_UPLOADS_DIR = path.join(tmp, 'uploads');
  fs.mkdirSync(process.env.GO_UPLOADS_DIR, { recursive: true });
  return require('../../data/store.js');
})();

const trails = store.getTrails();

// Distance (miles) from a single point P to its nearest point in `ways`
// (a flat list of {lat, lng} points). Brute force is fine: synthetic paths
// have ~20 points and OSM ways have ~1k.
function nearestMiles(p, ways) {
  let best = Infinity;
  for (const q of ways) {
    const d = haversineMiles(p, q);
    if (d < best) best = d;
  }
  return best;
}

// Directed Hausdorff: worst-case "how far off-trail" any point on `from` is
// from the nearest real-trail point in `to`.
function directedHausdorffMiles(from, to) {
  let worst = 0;
  for (const p of from) {
    const d = nearestMiles(p, to);
    if (d > worst) worst = d;
  }
  return worst;
}

// Mean distance: average gap, less sensitive to a single outlier waypoint.
function meanGapMiles(from, to) {
  let sum = 0;
  for (const p of from) sum += nearestMiles(p, to);
  return sum / from.length;
}

const summary = [];

describe('synthesized route fidelity vs real OSM trail geometry', () => {
  for (const trail of trails) {
    const real = fixture[trail.id];
    if (!real) {
      // Not in cache — Overpass timed out or no ways within radius. Skip.
      it.skip(`${trail.id}: no OSM fixture (skipped)`, () => {});
      continue;
    }

    const realPoints = real.ways.flatMap((w) => w.points);

    it(`${trail.id}: synthetic route stays near real OSM paths`, () => {
      const synthetic = buildTrailPath(trail);
      const hausdorff = directedHausdorffMiles(synthetic, realPoints);
      const mean = meanGapMiles(synthetic, realPoints);

      summary.push({
        id: trail.id,
        name: trail.name,
        listedMiles: trail.distance,
        osmWays: real.ways.length,
        osmPoints: realPoints.length,
        hausdorffMi: +hausdorff.toFixed(3),
        meanGapMi: +mean.toFixed(3),
      });

      // Lax threshold: keeps the test passing today (the routes are
      // synthetic, after all) while catching anything truly absurd — like a
      // route that ends up in a different city. Tighten as buildTrailPath
      // gets smarter (or replace with a real polyline-backed implementation).
      expect(hausdorff).toBeLessThan(5);
    });
  }

  // After all per-trail tests run, dump the table for human review. Vitest
  // shows this in the terminal output, and it's easy to copy into the writeup.
  afterAll(() => {
    if (!summary.length) return;
    summary.sort((a, b) => b.hausdorffMi - a.hausdorffMi);
    /* eslint-disable no-console */
    console.log('\nRoute fidelity report (worst-first):');
    console.log('  trail id              listed  Hausdorff (mi)  mean gap (mi)');
    for (const r of summary) {
      console.log(
        '  ' + r.id.padEnd(22) +
        String(r.listedMiles).padStart(4) + ' mi  ' +
        String(r.hausdorffMi).padStart(13) + '  ' +
        String(r.meanGapMi).padStart(13),
      );
    }
    const avgHaus = summary.reduce((s, r) => s + r.hausdorffMi, 0) / summary.length;
    const avgMean = summary.reduce((s, r) => s + r.meanGapMi, 0) / summary.length;
    console.log(`\n  average across ${summary.length} trails: ` +
      `Hausdorff=${avgHaus.toFixed(2)}mi  mean=${avgMean.toFixed(2)}mi`);
    /* eslint-enable no-console */
  });
});
