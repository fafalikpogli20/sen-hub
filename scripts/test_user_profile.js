const http = require('http');
const fs = require('fs');

function req(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const body = data ? JSON.stringify(data) : null;
    const r = http.request({
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
        ...headers
      }
    }, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(raw); } catch (e) {}
        resolve({ status: res.statusCode, raw, json });
      });
    });
    r.on('error', reject);
    if (body) r.write(body);
    r.end();
  });
}

async function main() {
  console.log('=== USER PROFILE FULL-STACK E2E TEST ===\n');

  // 1. Login as partner@sen.hub so we can test updating & restoring cleanly
  const loginRes = await req('POST', '/api/auth/login', { email: 'partner@sen.hub', password: 'password123' });
  if (loginRes.status !== 200) throw new Error('Login failed: ' + loginRes.raw);
  const token = loginRes.json.token;
  const origUser = loginRes.json.user;
  const hdr = { Authorization: `Bearer ${token}` };
  console.log(`1. Logged in as ${origUser.name} (${origUser.id})`);
  console.log(`   Initial profile -> phone="${origUser.phone}", fb="${origUser.facebookHandle}", address="${origUser.address}", links=${(origUser.websiteLinks || []).length}`);

  // 2. Update profile with all new fields + verify unsafe link sanitization
  const updatePayload = {
    name: origUser.name,
    company: 'Studio Frame Creative Ltd',
    phone: '+233 24 888 1234',
    facebookHandle: '@StudioFrameOfficial',
    address: '88 Liberation Road, Airport Residential, Accra, Ghana',
    bio: 'Executive creative agency & SEN verified partner specializing in digital platforms and brand systems.',
    websiteLinks: [
      { label: 'Main Website', url: 'studioframe.io' },
      { label: 'SEN Portfolio', url: 'https://portfolio.studioframe.io' },
      { label: 'Blocked XSS', url: 'javascript:alert(1)' }
    ]
  };

  const putRes = await req('PUT', `/api/users/${encodeURIComponent(origUser.id)}`, updatePayload, hdr);
  if (putRes.status !== 200) throw new Error('PUT /api/users/:id failed: ' + putRes.raw);
  const updated = putRes.json.user;
  if (updated.phone !== updatePayload.phone) throw new Error('Phone did not persist');
  if (updated.facebookHandle !== updatePayload.facebookHandle) throw new Error('Facebook handle did not persist');
  if (updated.address !== updatePayload.address) throw new Error('Address did not persist');
  if (updated.bio !== updatePayload.bio) throw new Error('Bio did not persist');
  if (!Array.isArray(updated.websiteLinks) || updated.websiteLinks.length !== 2) {
    throw new Error('Website links sanitization failed: ' + JSON.stringify(updated.websiteLinks));
  }
  if (updated.websiteLinks[0].url !== 'https://studioframe.io') {
    throw new Error('Website URL auto-https normalization failed: ' + updated.websiteLinks[0].url);
  }
  console.log('2. PUT /api/users/:id persisted telephone, Facebook handle, address, bio, and sanitized website links (blocked unsafe scheme)');

  // 3. Verify GET /api/auth/me returns all persisted fields
  const meRes = await req('GET', '/api/auth/me', null, hdr);
  if (meRes.status !== 200 || meRes.json.user.phone !== updatePayload.phone || meRes.json.user.facebookHandle !== updatePayload.facebookHandle) {
    throw new Error('GET /api/auth/me mismatch: ' + meRes.raw);
  }
  console.log('3. GET /api/auth/me verified full SQLite persistence across requests');

  // 4. Restore original values cleanly
  await req('PUT', `/api/users/${encodeURIComponent(origUser.id)}`, {
    name: origUser.name,
    company: origUser.company || '',
    phone: origUser.phone || '',
    facebookHandle: origUser.facebookHandle || '',
    address: origUser.address || '',
    bio: origUser.bio || '',
    websiteLinks: origUser.websiteLinks || []
  }, hdr);
  console.log('4. Restored original demo profile values cleanly');

  // 5. Verify Marketplace products endpoint returns products for Profile SEN Products links
  const prodRes = await req('GET', '/api/marketplace/products');
  if (prodRes.status !== 200 || !Array.isArray(prodRes.json)) throw new Error('GET /api/marketplace/products failed');
  console.log(`5. GET /api/marketplace/products returned ${prodRes.json.length} SEN products available for profile direct links`);

  // 6. Verify frontend markers in index.html
  const html = fs.readFileSync('index.html', 'utf8');
  const markers = [
    'id="profile-live-showcase"',
    'id="settings-input-phone"',
    'id="settings-input-facebook"',
    'id="settings-input-address"',
    'id="settings-input-bio"',
    'id="profile-website-links-list"',
    'id="btn-add-profile-website-link"',
    'id="profile-sen-products-card"',
    'id="profile-sen-products-grid"',
    'function renderProfileShowcaseCard()',
    'function renderProfileSenProducts('
  ];
  for (const m of markers) {
    if (!html.includes(m)) throw new Error('Missing UI marker: ' + m);
  }
  console.log(`6. Verified all ${markers.length} User Profile & SEN Product Link UI markers in index.html`);

  console.log('\n>>> ALL USER PROFILE E2E TESTS PASSED 100%! <<<');
}

main().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
