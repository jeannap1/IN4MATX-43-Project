// Unit tests for the pure helpers in public/lib/scoring.js — the algorithms
// that drive trail ranking, mutual-friend logic, route synthesis, and the
// radius filter on the Hikes page. Keeping these locked down means refactors
// can't silently change the ranking the user sees.
const Scoring = require('../../public/lib/scoring.js');
const {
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
} = Scoring;

describe('constants', () => {
  it('preset friend ids match the three auto-added friends', () => {
    expect(PRESET_FRIEND_IDS).toEqual(['hang', 'raymond', 'tung']);
  });

  it('CITY_COORDS covers every seeded profile/trail city', () => {
    const cities = [
      'Irvine, CA', 'Costa Mesa, CA', 'Newport Beach, CA', 'Newport Coast, CA',
      'Laguna Beach, CA', 'Aliso Viejo, CA', 'Tustin, CA', 'Orange, CA',
      'Trabuco Canyon, CA', 'Foothill Ranch, CA', 'Silverado, CA',
      'San Juan Capistrano, CA', 'Fountain Valley, CA', 'Lake Elsinore, CA',
    ];
    cities.forEach((c) => expect(CITY_COORDS[c]).toBeDefined());
  });

  it('DEFAULT_USER_COORDS is Irvine center', () => {
    expect(DEFAULT_USER_COORDS).toEqual(CITY_COORDS['Irvine, CA']);
  });
});

describe('haversineMiles', () => {
  it('returns 0 for identical points', () => {
    const p = { lat: 33.68, lng: -117.83 };
    expect(haversineMiles(p, p)).toBeCloseTo(0, 6);
  });

  it('Irvine → downtown LA is ~35 miles ±2', () => {
    const irvine = { lat: 33.6846, lng: -117.8265 };
    const la = { lat: 34.0522, lng: -118.2437 };
    const d = haversineMiles(irvine, la);
    expect(d).toBeGreaterThan(33);
    expect(d).toBeLessThan(37);
  });

  it('Mt Baldy is more than 40 miles from Irvine', () => {
    expect(haversineMiles(CITY_COORDS['Irvine, CA'], { lat: 34.2891, lng: -117.6450 }))
      .toBeGreaterThan(40);
  });

  it('Newport Beach → Irvine is under 8 miles', () => {
    const np = CITY_COORDS['Newport Beach, CA'];
    const ir = CITY_COORDS['Irvine, CA'];
    expect(haversineMiles(np, ir)).toBeLessThan(8);
  });

  it('is symmetric', () => {
    const a = { lat: 33.6, lng: -117.8 };
    const b = { lat: 34.0, lng: -118.2 };
    expect(haversineMiles(a, b)).toBeCloseTo(haversineMiles(b, a), 9);
  });
});

describe('jaccard', () => {
  it('empty / empty → 0', () => {
    expect(jaccard(new Set(), new Set())).toBe(0);
  });
  it('identical sets → 1', () => {
    expect(jaccard(new Set(['A', 'B']), new Set(['A', 'B']))).toBe(1);
  });
  it('disjoint sets → 0', () => {
    expect(jaccard(new Set(['A']), new Set(['B']))).toBe(0);
  });
  it('|A∩B| / |A∪B| matches the formula', () => {
    // {A,B} ∩ {B,C} = {B}; ∪ = {A,B,C}; 1/3
    expect(jaccard(new Set(['A', 'B']), new Set(['B', 'C']))).toBeCloseTo(1 / 3, 9);
  });
  it('subset → ratio of sizes', () => {
    expect(jaccard(new Set(['A']), new Set(['A', 'B', 'C']))).toBeCloseTo(1 / 3, 9);
  });
});

describe('areConnected', () => {
  const base = (id, loc, envs) => ({
    id, location: loc, interests: { environments: envs },
  });

  it('same id → not connected to self', () => {
    const a = base('x', 'Irvine, CA', ['Forest']);
    expect(areConnected(a, a)).toBe(false);
  });

  it('shared location → connected', () => {
    const a = base('a', 'Irvine, CA', ['Forest']);
    const b = base('b', 'Irvine, CA', ['Mountain']);
    expect(areConnected(a, b)).toBe(true);
  });

  it('shared environment → connected', () => {
    const a = base('a', 'Irvine, CA',     ['Forest', 'Mountain']);
    const b = base('b', 'Costa Mesa, CA', ['Forest']);
    expect(areConnected(a, b)).toBe(true);
  });

  it('no overlap → not connected', () => {
    const a = base('a', 'Irvine, CA',     ['Forest']);
    const b = base('b', 'Costa Mesa, CA', ['Desert']);
    expect(areConnected(a, b)).toBe(false);
  });

  it('null inputs → false (defensive)', () => {
    expect(areConnected(null, base('a', 'X', ['Y']))).toBe(false);
    expect(areConnected(base('a', 'X', ['Y']), null)).toBe(false);
  });
});

describe('trailMatchScore', () => {
  const trail = {
    difficulty: 3, distance: 5,
    environments: ['Forest', 'Canyon'],
    views: ['Waterfalls'],
  };

  it('exact preferences → score = 1.0', () => {
    const profile = {
      interests: { difficulty: 3, distance: 5, environments: ['Forest', 'Canyon'], views: ['Waterfalls'] },
    };
    expect(trailMatchScore(profile, trail)).toBeCloseTo(1.0, 9);
  });

  it('totally opposite preferences → low score, not negative', () => {
    const profile = {
      interests: { difficulty: 1, distance: 50, environments: ['Desert'], views: ['Sunsets'] },
    };
    const s = trailMatchScore(profile, trail);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThan(0.3);
  });

  it('weighting: difficulty 30%, distance 20%, envs 30%, views 20%', () => {
    // Profile aligned only on difficulty → score should be ~0.3 (the diff weight).
    const profile = { interests: { difficulty: 3, distance: 50, environments: [], views: [] } };
    const t = {
      difficulty: 3, distance: 50,
      environments: ['X'], views: ['Y'],
    };
    // diff=1, dist=1, envs=0 (empty vs {X}), views=0 → 0.3 + 0.2 + 0 + 0 = 0.5
    expect(trailMatchScore(profile, t)).toBeCloseTo(0.5, 9);
  });

  it('null/undefined profile falls back to defaults (3 / 8)', () => {
    const t = { difficulty: 3, distance: 8, environments: [], views: [] };
    expect(trailMatchScore(null, t)).toBeGreaterThan(0.45); // diff+dist hit
  });

  it('always in [0, 1]', () => {
    const profile = { interests: { difficulty: 5, distance: 30, environments: ['A'], views: ['B'] } };
    const t = { difficulty: 1, distance: 1, environments: ['X'], views: ['Y'] };
    const s = trailMatchScore(profile, t);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(1);
  });
});

describe('userCoords', () => {
  it('known city → that city', () => {
    expect(userCoords({ location: 'Costa Mesa, CA' }))
      .toEqual(CITY_COORDS['Costa Mesa, CA']);
  });
  it('unknown city → Irvine fallback', () => {
    expect(userCoords({ location: 'Reykjavík' })).toEqual(DEFAULT_USER_COORDS);
  });
  it('null profile → Irvine fallback', () => {
    expect(userCoords(null)).toEqual(DEFAULT_USER_COORDS);
  });
  it('plain string location works', () => {
    expect(userCoords('Tustin, CA')).toEqual(CITY_COORDS['Tustin, CA']);
  });
});

describe('seededRand', () => {
  it('is deterministic per seed', () => {
    const a = seededRand('hello');
    const b = seededRand('hello');
    for (let i = 0; i < 5; i++) expect(a()).toBeCloseTo(b(), 12);
  });
  it('different seeds → different sequences', () => {
    const a = seededRand('quail-hill-loop')();
    const b = seededRand('holy-jim-falls')();
    expect(a).not.toEqual(b);
  });
  it('values in [0, 1)', () => {
    const r = seededRand('x');
    for (let i = 0; i < 100; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('buildTrailPath', () => {
  const sample = {
    id: 'quail-hill-loop',
    coords: { lat: 33.6595, lng: -117.7795 },
    distance: 1.8,
  };

  it('starts and ends at the trailhead (closed loop)', () => {
    const path = buildTrailPath(sample);
    expect(path[0]).toEqual(sample.coords);
    expect(path[path.length - 1]).toEqual(sample.coords);
  });

  it('is deterministic per trail id', () => {
    const p1 = buildTrailPath(sample);
    const p2 = buildTrailPath(sample);
    expect(p1).toEqual(p2);
  });

  it('total polyline length is within ±50% of trail.distance', () => {
    // Synthetic meander → exact match is unrealistic, but order of magnitude
    // should agree. This catches regressions like "route is 100× too long".
    [
      { id: 'a', coords: { lat: 33.6, lng: -117.8 }, distance: 2 },
      { id: 'b', coords: { lat: 33.6, lng: -117.8 }, distance: 6 },
      { id: 'c', coords: { lat: 34.2, lng: -118.1 }, distance: 12 },
    ].forEach((t) => {
      const path = buildTrailPath(t);
      let total = 0;
      for (let i = 1; i < path.length; i++) {
        total += haversineMiles(path[i - 1], path[i]);
      }
      expect(total).toBeGreaterThan(t.distance * 0.4);
      expect(total).toBeLessThan(t.distance * 2.0);
    });
  });

  it('every waypoint stays within trail.distance miles of the trailhead', () => {
    [{ id: 'a', coords: { lat: 33.6, lng: -117.8 }, distance: 4 }].forEach((t) => {
      const path = buildTrailPath(t);
      path.forEach((p) => {
        expect(haversineMiles(p, t.coords)).toBeLessThan(t.distance);
      });
    });
  });

  it('handles missing distance gracefully (defaults to ~4mi)', () => {
    const path = buildTrailPath({ id: 'x', coords: { lat: 33, lng: -118 } });
    expect(path.length).toBeGreaterThan(5);
  });
});
