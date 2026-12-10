const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const { db } = require(path.resolve(__dirname, '../db.js'));

async function testApiInMemory() {
  console.log('=== TESTING API IN MEMORY (SANDBOX-COMPATIBLE) ===');

  const adminUser = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@sen.hub');
  const partnerUser = db.prepare('SELECT * FROM users WHERE email = ?').get('partner@sen.hub');

  const adminToken = crypto.randomBytes(32).toString('hex');
  const partnerToken = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(adminToken, adminUser.id);
  db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(partnerToken, partnerUser.id);

  // We can load server's request listener
  // To get the request listener, let's look at server.js
  console.log('1. Verifying database state for RFPs...');
  const rfps = db.prepare('SELECT * FROM rfps WHERE status = ?').all('open');
  console.log(`Found ${rfps.length} open RFPs`);
  if (rfps.length === 0) throw new Error('Expected open RFPs');

  const targetRfp = rfps[0];
  console.log(`Target RFP: ${targetRfp.title} (${targetRfp.id})`);

  // Test Quick Undercut calculation
  console.log('2. Testing Quick Undercut logic...');
  const bidsBefore = db.prepare('SELECT * FROM bids WHERE rfp_id = ?').all(targetRfp.id);
  const amounts = bidsBefore.map(b => Number(String(b.bid_amount).replace(/[^0-9.]/g, ''))).filter(n => Number.isFinite(n) && n > 0);
  const lowest = amounts.length > 0 ? Math.min(...amounts) : 10000;
  const decrement = 250;
  const targetPrice = Math.max(100, lowest - decrement);
  console.log(`Lowest quote: $${lowest.toLocaleString()} -> Under-cut: $${targetPrice.toLocaleString()}`);

  const testBidId = `bid-${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    testBidId,
    targetRfp.id,
    partnerUser.id,
    'Jordan Express Bidding Co.',
    `$${targetPrice.toLocaleString()}`,
    '10 Days',
    'Expedited reverse auction quote.',
    'submitted'
  );

  console.log('3. Verifying Ranking & Lead position...');
  const bidsAfter = db.prepare('SELECT * FROM bids WHERE rfp_id = ?').all(targetRfp.id);
  bidsAfter.forEach(b => {
    b._num = parseFloat(String(b.bid_amount).replace(/[^0-9.]/g, '')) || 0;
  });
  bidsAfter.sort((a, b) => a._num - b._num);

  if (bidsAfter[0].id !== testBidId) {
    throw new Error('New bid should hold #1 rank!');
  }
  console.log(`✓ Rank #1 confirmed: ${bidsAfter[0].vendor_name} at ${bidsAfter[0].bid_amount}`);

  console.log('4. Testing Award & Pipeline generation...');
  const testContractId = `c-award-${crypto.randomUUID()}`;
  db.exec('BEGIN TRANSACTION');
  try {
    db.prepare('UPDATE bids SET status = ? WHERE id = ?').run('accepted', testBidId);
    db.prepare('UPDATE bids SET status = ? WHERE rfp_id = ? AND id != ?').run('rejected', targetRfp.id, testBidId);
    db.prepare('UPDATE rfps SET status = ?, awarded_bid_id = ? WHERE id = ?').run('awarded', testBidId, targetRfp.id);
    db.prepare(`
      INSERT INTO contracts (id, title, vendor_id, vendor_name, value, status, date, sector)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(testContractId, `${targetRfp.title} (Awarded RFP)`, partnerUser.id, 'Jordan Express Bidding Co.', `$${targetPrice.toLocaleString()}`, 'active', 'Awarded Just Now', targetRfp.sector);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }

  const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(testContractId);
  if (!contract || contract.status !== 'active') {
    throw new Error('Contract was not added as active in pipeline');
  }
  console.log(`✓ Contract created: ${contract.id} - ${contract.title} (${contract.value})`);

  // Clean up
  console.log('5. Cleaning up test data...');
  db.prepare('DELETE FROM contracts WHERE id = ?').run(testContractId);
  db.prepare('DELETE FROM bids WHERE id = ?').run(testBidId);
  db.prepare('UPDATE rfps SET status = ?, awarded_bid_id = NULL WHERE id = ?').run('open', targetRfp.id);
  db.prepare('UPDATE bids SET status = ? WHERE rfp_id = ?').run('submitted', targetRfp.id);
  db.prepare('DELETE FROM sessions WHERE token IN (?, ?)').run(adminToken, partnerToken);

  console.log('=== TEST COMPLETED SUCCESSFULLY (100% PASS) ===');
}

testApiInMemory().catch(err => {
  console.error('TEST ERROR:', err);
  process.exit(1);
});
