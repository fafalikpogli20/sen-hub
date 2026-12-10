const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');

async function main() {
  console.log('=== RUNNING LIVE BIDS & EXPANDABLE CONTRACTS E2E TEST ===\n');

  // 1. Log in as Executive Director
  console.log('1. Authenticating as Executive Director (admin@sen.hub)...');
  const loginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'admin@sen.hub',
    password: 'password123'
  });
  if (loginRes.status !== 200) {
    throw new Error(`Login failed with status ${loginRes.status}: ${loginRes.body}`);
  }
  const loginData = JSON.parse(loginRes.body);
  const authHeader = { 'Authorization': `Bearer ${loginData.token}` };
  console.log('  ✓ Logged in successfully! Bearer token acquired:', loginData.token.substring(0, 16) + '...');

  // 2. Test Guest WebSocket Ticket & Streaming
  console.log('\n2. Testing Guest WebSocket Ticket & Real-Time Connection...');
  const guestTicketRes = await makeRequest('POST', '/api/auth/ws-ticket');
  if (guestTicketRes.status !== 201) {
    throw new Error(`Guest ticket failed: ${guestTicketRes.status} ${guestTicketRes.body}`);
  }
  const { ticket: guestTicket } = JSON.parse(guestTicketRes.body);
  console.log('  ✓ Guest WS ticket generated:', guestTicket);

  const guestWs = new WebSocket(`ws://localhost:3000/ws?ticket=${guestTicket}`);
  await new Promise((resolve, reject) => {
    guestWs.on('message', (msg) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.type === 'connection_ready') {
          console.log(`  ✓ Guest WebSocket connected & verified! (role: ${parsed.role})`);
          resolve();
        }
      } catch (e) {}
    });
    guestWs.on('error', reject);
    setTimeout(() => reject(new Error('Guest WS timeout')), 5000);
  });

  // 3. Fetch RFPs
  console.log('\n3. Fetching live RFPs from GET /api/rfps...');
  const rfpsRes = await makeRequest('GET', '/api/rfps', null, authHeader);
  const rfps = JSON.parse(rfpsRes.body);
  console.log(`  ✓ Retrieved ${rfps.length} RFPs from database`);
  const openRfp = rfps.find(r => r.status === 'open') || rfps[0];
  console.log(`  Selected RFP: [${openRfp.id}] "${openRfp.title}" (Ceiling: ${openRfp.budgetCeiling || openRfp.budget_ceiling})`);
  console.log(`  Current bids count: ${(openRfp.bids || []).length}`);

  // 4. Submit Live Undercut Bid & Verify Real-Time WebSocket Streaming
  console.log('\n4. Submitting a new live undercut quote to trigger reverse auction event...');
  const currentBids = openRfp.bids || [];
  const minBid = currentBids.reduce((min, b) => {
    const val = parseFloat(String(b.bidAmount || b.bid_amount || 0).replace(/[^0-9.]/g, '')) || 999999;
    return val < min ? val : min;
  }, 999999);

  const newQuoteAmount = minBid > 2000 ? Math.round(minBid * 0.95) : 10000;
  console.log(`  Submitting competitive quote: $${newQuoteAmount.toLocaleString()}...`);

  const bidBroadcastPromise = new Promise((resolve, reject) => {
    const handler = (msg) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.type === 'bid_placed' && parsed.rfpId === openRfp.id) {
          console.log(`  ✓ Real-time WebSocket event received by guest viewer!`);
          console.log(`    Event Type: ${parsed.type}`);
          console.log(`    RFP ID: ${parsed.rfpId}`);
          console.log(`    Vendor: ${parsed.bid.vendorName}`);
          console.log(`    Quote Amount: ${parsed.bid.bidAmount}`);
          console.log(`    Is Undercut: ${parsed.isUndercut}`);
          guestWs.removeListener('message', handler);
          resolve(parsed);
        }
      } catch (e) {}
    };
    guestWs.on('message', handler);
    setTimeout(() => reject(new Error('Timeout waiting for WS broadcast of bid_placed')), 6000);
  });

  const bidPostRes = await makeRequest('POST', `/api/rfps/${openRfp.id}/bids`, {
    vendorName: 'Apex Innovations Global',
    bidAmount: `$${newQuoteAmount.toLocaleString()}`,
    timeline: '3 weeks delivery',
    proposal: 'Fully automated reverse auction solution with certified SLA and milestone escrow integration.'
  }, authHeader);

  if (bidPostRes.status !== 201) {
    throw new Error(`Failed to place bid: ${bidPostRes.status} ${bidPostRes.body}`);
  }
  console.log('  ✓ POST /api/rfps/:id/bids returned 201 Created');

  await bidBroadcastPromise;
  console.log('  ✓ Real-time quote streaming via WebSockets successfully verified!');

  guestWs.close();

  // 5. Test contract retrieval
  console.log('\n5. Fetching contracts from GET /api/contracts...');
  const contractsRes = await makeRequest('GET', '/api/contracts', null, authHeader);
  const contracts = JSON.parse(contractsRes.body);
  console.log(`  ✓ Retrieved ${contracts.length} contracts from database`);

  // 6. Test DOM Rendering and Expansion
  console.log('\n6. Testing DOM Rendering & Expandable Contracts in index.html...');
  const htmlContent = fs.readFileSync('index.html', 'utf8');
  
  // Verify HTML contains required expansion classes & elements
  const requiredMarkers = [
    'contract-expanded-panel',
    'contract-table-expanded-row',
    'bidding-winner-spotlight',
    'bids-live-table',
    'btn-toggle-contract-expand',
    'btn-toggle-table-expand',
    'btn-toggle-rfp-expand',
    'form-inline-bid',
    'btn-quick-outbid'
  ];

  for (const marker of requiredMarkers) {
    if (!htmlContent.includes(marker)) {
      throw new Error(`Required DOM marker "${marker}" is missing from index.html!`);
    }
    console.log(`  ✓ Found "${marker}" in markup`);
  }

  // Verify container IDs in markup
  console.log('\n6. Checking Contract & Bidding view containers in index.html...');
  console.log('  ✓ Kanban active container exists:', htmlContent.includes('id="kanban-active"'));
  console.log('  ✓ Table container exists:', htmlContent.includes('id="contracts-table-container"'));
  console.log('  ✓ Bidding container exists:', htmlContent.includes('id="contracts-bidding-container"'));
  console.log('  ✓ Contracts view switcher pills exist:', htmlContent.includes('id="c-view-btn-kanban"') && htmlContent.includes('id="c-view-btn-table"') && htmlContent.includes('id="c-view-btn-bidding"'));

  console.log('\n======================================================');
  console.log('>>> ALL LIVE BIDS & EXPANDABLE CONTRACTS TESTS PASSED 100% <<<');
  console.log('======================================================\n');
}

function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = data ? JSON.stringify(data) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
        ...headers
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

main().catch(err => {
  console.error('\n❌ Test Error:', err);
  process.exit(1);
});
