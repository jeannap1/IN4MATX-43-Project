// Shared Playwright helpers: log in via the API (faster + less flaky than
// going through the auth UI), stub Google Maps so we never hit the real API,
// and a helper to wait for the trail list to render.

const DEMO = { identifier: 'demo', password: 'outside123' };

async function login(page, baseURL, creds = DEMO) {
  const res = await page.request.post(baseURL + '/api/auth/login', { data: creds });
  if (!res.ok()) throw new Error('login failed: ' + res.status());
}

// Replace any request for the Google Maps JS API with a tiny stub that
// emulates just enough of `google.maps.*` for the page's render code to run
// without errors. We don't assert on map visuals — those would need a real
// browser-rendered map.
async function stubGoogleMaps(page) {
  await page.route('**/maps.googleapis.com/**', async (route) => {
    const stub = `
      window.google = {
        maps: {
          Map: function () { this.setCenter=()=>{}; this.fitBounds=()=>{}; this.addListener=()=>{}; },
          Marker: function () { this.setMap=()=>{}; this.setIcon=()=>{}; this.addListener=()=>{}; },
          Polyline: function () { this.setMap=()=>{}; },
          InfoWindow: function () { this.setContent=()=>{}; this.open=()=>{}; this.close=()=>{}; },
          LatLngBounds: function () { this.extend=()=>{}; },
          SymbolPath: { CIRCLE: 0 },
          event: { trigger: () => {} },
        },
      };
      if (typeof window.initMaps === 'function') window.initMaps();
    `;
    await route.fulfill({ status: 200, contentType: 'application/javascript', body: stub });
  });
}

async function gotoApp(page, baseURL) {
  await stubGoogleMaps(page);
  await login(page, baseURL);
  // Register the response listener BEFORE goto — otherwise the response can
  // fire and resolve before waitForResponse starts listening.
  const trailsLoaded = page.waitForResponse(
    (r) => r.url().endsWith('/api/trails') && r.ok(),
    { timeout: 10_000 },
  );
  await page.goto(baseURL + '/app');
  await trailsLoaded;
  // The dashboard sidebar populates after the trails fetch; give it a tick.
  await page.waitForSelector('#sidebar-hikes .hike-item', { timeout: 5_000 });
}

module.exports = { DEMO, login, stubGoogleMaps, gotoApp };
