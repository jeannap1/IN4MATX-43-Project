// k6 load script. Exercises the realistic-user path: log in, then poll
// /api/trails and /api/friends as the dashboard would. Asserts that p95 stays
// under 250ms at 30 concurrent users.
//
// Run against a local server:
//   k6 run tests/load/trails.k6.js
// Or against a different host:
//   k6 run -e BASE_URL=https://staging.example.com tests/load/trails.k6.js

import http from 'k6/http';
import { check, sleep, group } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '15s', target: 10 },
    { duration: '30s', target: 30 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<250'],
    'http_req_duration{name:trails}': ['p(95)<150'],
  },
};

export default function () {
  let cookie = '';
  group('login', () => {
    const r = http.post(
      `${BASE_URL}/api/auth/login`,
      JSON.stringify({ identifier: 'demo', password: 'outside123' }),
      { headers: { 'Content-Type': 'application/json' } },
    );
    check(r, { 'login 200': (x) => x.status === 200 });
    cookie = r.cookies.go_token?.[0]?.value ? `go_token=${r.cookies.go_token[0].value}` : '';
  });

  if (!cookie) return;
  const headers = { Cookie: cookie };

  group('dashboard fetches', () => {
    const me = http.get(`${BASE_URL}/api/me`, { headers, tags: { name: 'me' } });
    check(me, { 'me 200': (x) => x.status === 200 });

    const friends = http.get(`${BASE_URL}/api/friends`, { headers, tags: { name: 'friends' } });
    check(friends, { 'friends 200': (x) => x.status === 200 });

    const trails = http.get(`${BASE_URL}/api/trails`, { headers, tags: { name: 'trails' } });
    check(trails, {
      'trails 200': (x) => x.status === 200,
      'trails has 30+': (x) => x.json().length >= 30,
    });
  });

  sleep(1 + Math.random());
}
