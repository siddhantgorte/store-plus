import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

async function request(baseUrl, path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log(`Running live StorePlus API verification against Neon on ${baseUrl}...\n`);

  try {
    // 1. Health check
    const health = await request(baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.success, true);
    console.log('✓ GET /api/health -> 200 OK');

    // 2. Auth validation check (short name rejected)
    const badSignup = await request(baseUrl, '/api/auth/signup', {
      method: 'POST',
      body: {
        name: 'Too Short Name',
        email: 'bad@example.com',
        address: '123 Test St',
        password: 'Password@1',
      },
    });
    assert.equal(badSignup.status, 400);
    console.log('✓ POST /api/auth/signup rejects <20 char name -> 400');

    // 3. Admin login & dashboard
    const adminLogin = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@storeplus.app', password: 'Admin@1234' },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'ADMIN');
    const adminToken = adminLogin.data.token;
    console.log('✓ Admin login -> 200 OK');

    const adminDash = await request(baseUrl, '/api/admin/dashboard', { token: adminToken });
    assert.equal(adminDash.status, 200);
    assert.ok(adminDash.data.stats.totalUsers >= 6);
    assert.ok(adminDash.data.stats.totalStores >= 3);
    assert.ok(adminDash.data.stats.totalRatings >= 5);
    console.log('✓ GET /api/admin/dashboard ->', adminDash.data.stats);

    // 4. Admin users filter + sort + details (Store Owner rating)
    const ownerList = await request(
      baseUrl,
      '/api/admin/users?role=STORE_OWNER&sortBy=name&sortOrder=asc',
      { token: adminToken }
    );
    assert.equal(ownerList.status, 200);
    assert.ok(ownerList.data.users.length >= 3);
    const firstOwner = ownerList.data.users[0];
    assert.equal(typeof firstOwner.rating, 'number');

    const ownerDetails = await request(baseUrl, `/api/admin/users/${firstOwner.id}`, {
      token: adminToken,
    });
    assert.equal(ownerDetails.status, 200);
    assert.ok(ownerDetails.data.user.storeSummary);
    console.log('✓ GET /api/admin/users & /:id (Store Owner rating) -> 200 OK');

    const storeListAdmin = await request(
      baseUrl,
      '/api/admin/stores?sortBy=rating&sortOrder=desc',
      { token: adminToken }
    );
    assert.equal(storeListAdmin.status, 200);
    assert.ok(storeListAdmin.data.stores.length >= 3);
    console.log('✓ GET /api/admin/stores (sorted desc) -> 200 OK');

    // 5. Normal user login, RBAC check, store search & rating update (restored afterwards)
    const userLogin = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'alex.user@storeplus.app', password: 'User@12345' },
    });
    assert.equal(userLogin.status, 200);
    const userToken = userLogin.data.token;
    console.log('✓ Normal User login -> 200 OK');

    const forbiddenAdmin = await request(baseUrl, '/api/admin/dashboard', { token: userToken });
    assert.equal(forbiddenAdmin.status, 403);
    console.log('✓ Normal User blocked from /api/admin/dashboard -> 403 Forbidden');

    const userStores = await request(baseUrl, '/api/stores?search=Lumina&sortBy=name&sortOrder=asc', {
      token: userToken,
    });
    assert.equal(userStores.status, 200);
    assert.ok(userStores.data.stores.length >= 1);
    const lumina = userStores.data.stores[0];
    const originalRating = lumina.userRating ?? 5;

    const badRating = await request(baseUrl, `/api/stores/${lumina.id}/rating`, {
      method: 'POST',
      token: userToken,
      body: { rating: 6 },
    });
    assert.equal(badRating.status, 400);
    console.log('✓ POST /api/stores/:id/rating rejects out-of-range rating 6 -> 400');

    const tempRatingValue = originalRating === 5 ? 4 : 5;
    const updateRating = await request(baseUrl, `/api/stores/${lumina.id}/rating`, {
      method: 'POST',
      token: userToken,
      body: { rating: tempRatingValue },
    });
    assert.ok([200, 201].includes(updateRating.status));

    // Restore original seeded rating so DB stays clean
    await request(baseUrl, `/api/stores/${lumina.id}/rating`, {
      method: 'POST',
      token: userToken,
      body: { rating: originalRating },
    });
    console.log('✓ POST /api/stores/:id/rating updates & restores rating -> OK');

    // 6. Store owner login & dashboard
    const ownerLogin = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'owner.lumina@storeplus.app', password: 'Owner@1234' },
    });
    assert.equal(ownerLogin.status, 200);
    const ownerToken = ownerLogin.data.token;

    const ownerDash = await request(baseUrl, '/api/owner/dashboard?sortBy=rating&sortOrder=desc', {
      token: ownerToken,
    });
    assert.equal(ownerDash.status, 200);
    assert.equal(typeof ownerDash.data.summary.averageRating, 'number');
    assert.ok(Array.isArray(ownerDash.data.raters));
    if (ownerDash.data.raters.length > 0) {
      assert.equal(ownerDash.data.raters[0].email, undefined);
      assert.equal(ownerDash.data.raters[0].address, undefined);
    }
    console.log('✓ GET /api/owner/dashboard -> 200 OK', {
      averageRating: ownerDash.data.summary.averageRating,
      ratersCount: ownerDash.data.raters.length,
    });

    console.log('\nAll live API & Neon verification checks passed!');
  } finally {
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((err) => {
  console.error('\nVerification failed:', err);
  process.exit(1);
});
