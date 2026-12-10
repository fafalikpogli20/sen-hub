const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { WebSocket } = require('ws');
const { db } = require(path.resolve(__dirname, '../db.js'));

// Start a test server on an isolated port to test HTTP & WebSocket without conflicting with live server
const TEST_PORT = 3198;
process.env.PORT = String(TEST_PORT);

// We can require server.js directly
console.log('--- Testing live HTTP endpoints & WebSocket broadcasts ---');
const server = require(path.resolve(__dirname, '../server.js'));

// Wait for server to bind or verify
setTimeout(async () => {
  try {
    const adminUser = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@sen.hub');
    const partnerUser = db.prepare('SELECT * FROM users WHERE email = ?').get('partner@sen.hub');

    // Create valid sessions
    const adminToken = crypto.randomBytes(32).toString('hex');
    const partnerToken = crypto.randomBytes(32).toString('hex');
    db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(adminToken, adminUser.id);
    db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(partnerToken, partnerUser.id);

    console.log('1. Testing GET /api/rfps as partner...');
    const rfpsRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/rfps`, {
      headers: { 'Authorization': `Bearer ${partnerToken}` }
    });
    if (!rfpsRes.ok) throw new Error(`GET /api/rfps failed with ${rfpsRes.status}`);
    const rfps = await rfpsRes.json();
    console.log(`Fetched ${rfps.length} RFPs successfully`);

    console.log('\n2. Testing WebSocket Ticket & Real-time Connection...');
    const ticketRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/auth/ws-ticket`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${partnerToken}` }
    });
    if (!ticketRes.ok) throw new Error('Failed to get WS ticket');
    const { ticket } = await ticketRes.json();

    const ws = new WebSocket(`ws://127.0.0.1:${TEST_PORT}?ticket=${ticket}`);
    const receivedEvents = [];

    await new Promise((resolve, reject) => {
      ws.on('open', () => {
        console.log('✓ WebSocket connected successfully to live test server!');
        resolve();
      });
      ws.on('error', reject);
    });

    ws.on('message', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        receivedEvents.push(parsed);
        console.log(`📡 WS Event received: [${parsed.type}]`, parsed.type === 'bid_placed' ? `${parsed.bid.vendorName}: ${parsed.bid.bidAmount}` : '');
      } catch (e) {}
    });

    console.log('\n3. Testing Quick Undercut API (POST /api/rfps/rfp-1/quick-undercut)...');
    const undercutRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/rfps/rfp-1/quick-undercut`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${partnerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        vendorName: 'Jordan Express Logistics',
        decrementAmount: 300
      })
    });
    if (!undercutRes.ok) throw new Error(`Quick undercut failed: ${undercutRes.status}`);
    const undercutData = await undercutRes.json();
    console.log('✓ Quick undercut response:', undercutData.message, undercutData.bid.bidAmount);

    // Give WS a moment to receive broadcast
    await new Promise(r => setTimeout(r, 400));
    const bidPlacedEvent = receivedEvents.find(e => e.type === 'bid_placed' && e.bid.id === undercutData.bid.id);
    if (!bidPlacedEvent) throw new Error('WebSocket did not receive bid_placed event broadcast!');
    console.log('✓ Verified: WebSocket broadcasted bid_placed event in real time!');

    console.log('\n4. Testing Award API (POST /api/rfps/rfp-1/award) as Admin...');
    const awardRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/rfps/rfp-1/award`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bidId: undercutData.bid.id
      })
    });
    if (!awardRes.ok) throw new Error(`Award bid failed: ${awardRes.status}`);
    const awardData = await awardRes.json();
    console.log('✓ Award response:', awardData.message, 'Contract ID:', awardData.contractId);

    await new Promise(r => setTimeout(r, 400));
    const awardEvent = receivedEvents.find(e => e.type === 'rfp_awarded' && e.contractId === awardData.contractId);
    if (!awardEvent) throw new Error('WebSocket did not receive rfp_awarded event broadcast!');
    console.log('✓ Verified: WebSocket broadcasted rfp_awarded event with active commercial contract in real time!');

    console.log('\n5. Verifying active contracts pipeline API...');
    const contractsRes = await fetch(`http://127.0.0.1:${TEST_PORT}/api/contracts`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const contracts = await contractsRes.json();
    const awardedContract = contracts.find(c => c.id === awardData.contractId);
    if (!awardedContract || awardedContract.status !== 'active') {
      throw new Error('Awarded contract not found in active pipeline!');
    }
    console.log(`✓ Verified: Contract "${awardedContract.title}" is active in commercial pipeline!`);

    // Clean up
    console.log('\n6. Cleaning up test records...');
    db.prepare('DELETE FROM contracts WHERE id = ?').run(awardData.contractId);
    db.prepare('DELETE FROM bids WHERE id = ?').run(undercutData.bid.id);
    db.prepare('UPDATE rfps SET status = ?, awarded_bid_id = NULL WHERE id = ?').run('open', 'rfp-1');
    db.prepare('UPDATE bids SET status = ? WHERE rfp_id = ?').run('submitted', 'rfp-1');
    db.prepare('DELETE FROM sessions WHERE token IN (?, ?)').run(adminToken, partnerToken);

    ws.close();
    console.log('=== FULL-STACK REAL-TIME COMPETITIVE BIDDING API & WEBSOCKET VERIFIED (100% PASS) ===');
    process.exit(0);
  } catch (err) {
    console.error('LIVE API TEST ERROR:', err);
    process.exit(1);
  }
}, 500);
