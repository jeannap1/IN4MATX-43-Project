// Pure helper functions used by both the browser app (public/app.html) and
// the test suite (tests/unit/*.test.js). UMD wrapper so the same file works
// as a <script> tag in the browser (exposes window.Scoring) and as a
// CommonJS require() in Node.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  /* v8 ignore next */
  else root.Scoring = factory();
/* v8 ignore next */
}(typeof self !== 'undefined' ? self : this, function () {
  const PRESET_FRIEND_IDS = ['hang', 'raymond', 'tung'];

  // Approximate centers of the cities our seeded profiles + trails reference,
  // so the "within X miles" filter on the Hikes page has a coord to measure
  // from when profile.location is a free-text string.
  const CITY_COORDS = {
    'Irvine, CA':              { lat: 33.6846, lng: -117.8265 },
    'Costa Mesa, CA':          { lat: 33.6411, lng: -117.9187 },
    'Newport Beach, CA':       { lat: 33.6189, lng: -117.9298 },
    'Newport Coast, CA':       { lat: 33.6004, lng: -117.8331 },
    'Laguna Beach, CA':        { lat: 33.5427, lng: -117.7854 },
    'Aliso Viejo, CA':         { lat: 33.5765, lng: -117.7268 },
    'Tustin, CA':              { lat: 33.7458, lng: -117.8264 },
    'Orange, CA':              { lat: 33.7879, lng: -117.8531 },
    'Trabuco Canyon, CA':      { lat: 33.6675, lng: -117.5897 },
    'Foothill Ranch, CA':      { lat: 33.6856, lng: -117.6622 },
    'Silverado, CA':           { lat: 33.7475, lng: -117.6364 },
    'San Juan Capistrano, CA': { lat: 33.5017, lng: -117.6625 },
    'Fountain Valley, CA':     { lat: 33.7092, lng: -117.9536 },
    'Lake Elsinore, CA':       { lat: 33.6681, lng: -117.3273 },
  };
  const DEFAULT_USER_COORDS = CITY_COORDS['Irvine, CA'];

  // Great-circle distance in miles between two {lat, lng} points.
  function haversineMiles(a, b) {
    const R = 3958.7613; // earth radius in miles
    const toRad = d => d * Math.PI / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const s1 = Math.sin(dLat / 2);
    const s2 = Math.sin(dLng / 2);
    const h = s1 * s1 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * s2 * s2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  // |A ∩ B| / |A ∪ B|. Both sides empty → 0 (treated as "no overlap signal").
  function jaccard(aSet, bSet) {
    if (!aSet.size && !bSet.size) return 0;
    let inter = 0;
    aSet.forEach(v => { if (bSet.has(v)) inter++; });
    const union = aSet.size + bSet.size - inter;
    /* v8 ignore next */
    return union ? inter / union : 0;
  }

  // Two friend profiles are "connected" if they share a hometown OR at least
  // one preferred hiking environment.
  function areConnected(a, b) {
    if (!a || !b || a.id === b.id) return false;
    if (a.location && b.location && a.location === b.location) return true;
    /* v8 ignore next 2 */
    const aEnv = (a.interests && a.interests.environments) || [];
    const bEnv = (b.interests && b.interests.environments) || [];
    return aEnv.some(e => bEnv.includes(e));
  }

  // Similarity score in [0, 1] between a user's preferences and a trail.
  // Weighted blend: difficulty (30%) + distance (20%) + envs (30%) + views (20%).
  function trailMatchScore(profile, trail) {
    const it = (profile && profile.interests) || {};
    const uDiff = it.difficulty != null ? it.difficulty : 3;
    const uDist = it.distance   != null ? it.distance   : 8;
    const uEnv = new Set(it.environments || []);
    const uView = new Set(it.views || []);

    const diffScore = 1 - Math.abs(uDiff - trail.difficulty) / 4;
    const distScore = 1 - Math.min(Math.abs(uDist - trail.distance), 20) / 20;
    /* v8 ignore next 2 */
    const envScore  = jaccard(uEnv,  new Set(trail.environments || []));
    const viewScore = jaccard(uView, new Set(trail.views || []));

    return 0.3 * diffScore + 0.2 * distScore + 0.3 * envScore + 0.2 * viewScore;
  }

  // Map a profile (or location string, or null) to a {lat, lng}. Falls back
  // to the Irvine center so the radius filter still works for unknown cities.
  function userCoords(profileOrLocation) {
    if (!profileOrLocation) return DEFAULT_USER_COORDS;
    const loc = typeof profileOrLocation === 'string'
      ? profileOrLocation
      /* v8 ignore next */
      : profileOrLocation.location || '';
    return CITY_COORDS[loc] || DEFAULT_USER_COORDS;
  }

  // Cheap deterministic PRNG (xorshift-style) seeded off a string. Used so
  // synthesized hike routes are stable per trail id.
  function seededRand(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) {
      h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  // Plausible hiking route anchored at the trail's real trailhead. Total
  // polyline length is calibrated to `trail.distance` miles. Deterministic
  // per trail id via seededRand.
  function buildTrailPath(trail) {
    const start = trail.coords;
    const rand = seededRand(trail.id);
    const miles = trail.distance || 4;
    const cosLat = Math.cos(start.lat * Math.PI / 180);
    const milesPerDegLat = 69.0;
    const milesPerDegLng = 69.0 * cosLat;

    const segments = Math.max(8, Math.round(miles * 2));
    const reachMiles = miles * 0.45;
    const heading = rand() * Math.PI * 2;

    const path = [start];
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const along = Math.sin(Math.PI * t);
      const wobble = (rand() - 0.5) * 0.4 + Math.sin(t * 6 + rand()) * 0.25;
      const dxMiles = Math.cos(heading) * along * reachMiles
        + Math.cos(heading + Math.PI / 2) * wobble * reachMiles * 0.4;
      const dyMiles = Math.sin(heading) * along * reachMiles
        + Math.sin(heading + Math.PI / 2) * wobble * reachMiles * 0.4;
      path.push({
        lat: start.lat + dyMiles / milesPerDegLat,
        lng: start.lng + dxMiles / milesPerDegLng,
      });
    }
    path.push(start);
    return path;
  }

  return {
    PRESET_FRIEND_IDS,
    CITY_COORDS,
    DEFAULT_USER_COORDS,
    haversineMiles,
    jaccard,
    areConnected,
    trailMatchScore,
    userCoords,
    seededRand,
    buildTrailPath,
  };
}));
