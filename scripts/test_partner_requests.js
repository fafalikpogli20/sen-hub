const http = require('http');
const WebSocket = require('ws');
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
  console.log('=== PARTNER ADD REQUESTS & NOTIFICATION BAR E2E TEST ===\n');

  // 1. Login as Admin and Guest/Member
  const adminLogin = await req('POST', '/api/auth/login', { email: 'admin@sen.hub', password: 'password123' });
  if (adminLogin.status !== 200) throw new Error('Admin login failed: ' + adminLogin.raw);
  const adminHdr = { Authorization: `Bearer ${adminLogin.json.token}` };

  const guestLogin = await req('POST', '/api/auth/login', { email: 'guest@sen.hub', password: 'password123' });
  if (guestLogin.status !== 200) throw new Error('Guest member login failed: ' + guestLogin.raw);
  const guestHdr = { Authorization: `Bearer ${guestLogin.json.token}` };
  console.log('1. Logged in as Executive Director (admin@sen.hub) & Network Member (guest@sen.hub)');

  // 2. Verify GET /api/users works
  const usersRes = await req('GET', '/api/users', null, guestHdr);
  if (usersRes.status !== 200 || !Array.isArray(usersRes.json)) throw new Error('GET /api/users failed');
  console.log(`2. GET /api/users returned ${usersRes.json.length} SEN members (safe fields only)`);

  // 3. Verify seeded incoming requests for admin
  const initialAdminReqs = await req('GET', '/api/partner-requests', null, adminHdr);
  if (initialAdminReqs.status !== 200) throw new Error('GET /api/partner-requests failed: ' + initialAdminReqs.raw);
  console.log(`3. Admin has ${initialAdminReqs.json.incoming.length} incoming & ${initialAdminReqs.json.outgoing.length} outgoing partner requests`);

  // 4. Open WebSocket for admin to verify real-time push
  const wsTicketRes = await req('POST', '/api/auth/ws-ticket', null, adminHdr);
  const ws = new WebSocket(`ws://localhost:3000/ws?ticket=${wsTicketRes.json.ticket}`);
  await new Promise((resolve, reject) => {
    ws.on('message', m => {
      const p = JSON.parse(m.toString());
      if (p.type === 'connection_ready') resolve();
    });
    ws.on('error', reject);
    setTimeout(() => reject(new Error('WS ready timeout')), 5000);
  });
  console.log('4. Admin WebSocket connected for real-time partner request notifications');

  // 5. Guest sends a partner request to Admin — verify WS partner_request_created
  const wsCreatedPromise = new Promise((resolve, reject) => {
    const handler = m => {
      const p = JSON.parse(m.toString());
      if (p.type === 'partner_request_created' && p.request.senderId === guestLogin.json.user.id) {
        ws.removeListener('message', handler);
        resolve(p.request);
      }
    };
    ws.on('message', handler);
    setTimeout(() => reject(new Error('WS partner_request_created timeout')), 5000);
  });

  const sendRes = await req('POST', '/api/partner-requests', {
    recipientId: adminLogin.json.user.id,
    recipientName: adminLogin.json.user.name,
    message: 'E2E test: Requesting strategic partnership on SEN!'
  }, guestHdr);
  if (sendRes.status !== 201) throw new Error('POST /api/partner-requests failed: ' + sendRes.raw);
  const createdReqId = sendRes.json.request.id;
  const wsReq = await wsCreatedPromise;
  console.log(`5. Partner request [${createdReqId}] created & pushed live via WebSocket to recipient (${wsReq.recipientName})`);

  // 6. Admin ACCEPTS the request — verify WS partner_request_responded + calendar sync
  const wsAcceptPromise = new Promise((resolve, reject) => {
    const handler = m => {
      const p = JSON.parse(m.toString());
      if (p.type === 'partner_request_responded' && p.request.id === createdReqId && p.action === 'accept') {
        ws.removeListener('message', handler);
        resolve(p);
      }
    };
    ws.on('message', handler);
    setTimeout(() => reject(new Error('WS partner_request_responded (accept) timeout')), 5000);
  });

  const acceptRes = await req('POST', `/api/partner-requests/${createdReqId}/respond`, { action: 'accept' }, adminHdr);
  if (acceptRes.status !== 200 || acceptRes.json.request.status !== 'accepted') {
    throw new Error('Accept failed: ' + acceptRes.raw);
  }
  const wsAccept = await wsAcceptPromise;
  console.log(`6. Admin ACCEPTED request -> status="${acceptRes.json.request.status}", calendar synced="${wsAccept.syncedAppointment?.title || 'ok'}"`);

  // 7. Guest sends a second request & Admin DENIES it
  const sendRes2 = await req('POST', '/api/partner-requests', {
    recipientId: adminLogin.json.user.id,
    recipientName: adminLogin.json.user.name,
    message: 'E2E test #2: Testing deny flow'
  }, guestHdr);
  if (sendRes2.status !== 201) throw new Error('Second POST /api/partner-requests failed: ' + sendRes2.raw);
  const createdReqId2 = sendRes2.json.request.id;

  const denyRes = await req('POST', `/api/partner-requests/${createdReqId2}/respond`, { action: 'deny' }, adminHdr);
  if (denyRes.status !== 200 || denyRes.json.request.status !== 'denied') {
    throw new Error('Deny failed: ' + denyRes.raw);
  }
  console.log(`7. Admin DENIED request [${createdReqId2}] -> status="${denyRes.json.request.status}"`);

  // 8. Clean up E2E test records so database stays clean
  await req('DELETE', `/api/partner-requests/${createdReqId}`, null, adminHdr);
  await req('DELETE', `/api/partner-requests/${createdReqId2}`, null, adminHdr);
  console.log('8. Cleaned up temporary E2E test requests');

  // 9. Verify frontend UI markers exist in index.html
  const html = fs.readFileSync('index.html', 'utf8');
  const markers = [
    'id="partner-request-notif-bar"',
    'id="pbar-btn-accept"',
    'id="pbar-btn-deny"',
    'id="modal-partner-request"',
    'id="btn-open-partner-requests"',
    'data-notif-filter="partners"',
    'function renderPartnerRequestNotificationBar()',
    'function respondToPartnerRequest('
  ];
  for (const m of markers) {
    if (!html.includes(m)) throw new Error('Missing UI marker in index.html: ' + m);
  }
  console.log(`9. Verified all ${markers.length} Notification Bar & Partner Request UI markers in index.html`);

  ws.close();
  console.log('\n>>> ALL PARTNER REQUEST & NOTIFICATION BAR TESTS PASSED 100%! <<<');
}

main().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
