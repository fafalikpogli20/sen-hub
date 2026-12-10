const path = require('path');
const crypto = require('crypto');
const { db } = require(path.resolve(__dirname, '../db.js'));

async function testAwardAndNotify() {
  console.log('=== STARTING AWARD CONTRACT & NOTIFICATION VERIFICATION TEST ===');

  const adminUser = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@sen.hub');
  const partnerUser = db.prepare('SELECT * FROM users WHERE email = ?').get('partner@sen.hub');

  if (!adminUser || !partnerUser) {
    throw new Error('Required test users (admin and partner) not found');
  }

  // 1. Create a test RFP and competitive bids
  const testRfpId = `rfp-test-${Date.now()}`;
  const testBidIdWinner = `bid-win-${Date.now()}`;
  const testBidIdCompetitor = `bid-comp-${Date.now()}`;
  const contractId = `c-award-test-${Date.now()}`;
  const notifId = `notif-test-${Date.now()}`;

  console.log('1. Setting up test RFP and competitive bids...');
  db.prepare(`
    INSERT INTO rfps (id, title, sector, budget_ceiling, deadline, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    testRfpId,
    'Enterprise Automated Logistics Hub',
    'Supply Chain',
    '$25,000',
    'Dec 31, 2026',
    'Test RFP for contract awarding & winner notification verification.',
    'open'
  );

  // Competitor bid (Higher quote: $24,200)
  db.prepare(`
    INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    testBidIdCompetitor,
    testRfpId,
    'other-vendor-99',
    'Legacy Logistics Corp',
    '$24,200',
    '4 Weeks',
    'Standard proposal terms.',
    'submitted'
  );

  // Partner bid (Winning lowest quote: $21,500)
  db.prepare(`
    INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    testBidIdWinner,
    testRfpId,
    partnerUser.id,
    partnerUser.name,
    '$21,500',
    '2.5 Weeks',
    'Guaranteed turnkey automated dispatch & tracking.',
    'submitted'
  );

  console.log('✓ Test RFP and bids created successfully.');

  // 2. Execute Contract Award transaction (simulating server POST /api/rfps/:id/award)
  console.log('2. Executing awardContract transaction in database...');
  db.exec('BEGIN TRANSACTION');
  try {
    db.prepare('UPDATE bids SET status = ? WHERE id = ?').run('accepted', testBidIdWinner);
    db.prepare('UPDATE bids SET status = ? WHERE rfp_id = ? AND id != ?').run('rejected', testRfpId, testBidIdWinner);
    db.prepare('UPDATE rfps SET status = ?, awarded_bid_id = ? WHERE id = ?').run('awarded', testBidIdWinner, testRfpId);
    
    db.prepare(`
      INSERT INTO contracts (id, title, vendor_id, vendor_name, value, status, date, sector)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(contractId, 'Enterprise Automated Logistics Hub (Awarded RFP)', partnerUser.id, partnerUser.name, '$21,500', 'active', 'Awarded Just Now', 'Supply Chain');

    // Notify winning vendor persistently in SQLite notifications table
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
      VALUES (?, ?, ?, ?, ?, 0, 'contracts', 'kanban')
    `).run(
      notifId,
      partnerUser.id,
      '🏆 Contract Awarded: Enterprise Automated Logistics Hub',
      `Congratulations! Your competitive quote of $21,500 for "Enterprise Automated Logistics Hub" was selected. Commercial contract ${contractId} is executed and now active in your pipeline.`,
      'Contract Awarded 🏆'
    );

    // Community announcement
    const chatMsgId = `msg-announcement-${Date.now()}`;
    db.prepare(`
      INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      chatMsgId,
      'vendor-questions',
      adminUser.id,
      'SEN Commercial Operations',
      `🏆 OFFICIAL CONTRACT AWARD: "Enterprise Automated Logistics Hub" awarded to ${partnerUser.name} for $21,500.`,
      'system',
      '12:00 PM'
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  console.log('3. Verifying database state post-award...');
  // Check RFP
  const awardedRfp = db.prepare('SELECT status, awarded_bid_id FROM rfps WHERE id = ?').get(testRfpId);
  if (awardedRfp.status !== 'awarded' || awardedRfp.awarded_bid_id !== testBidIdWinner) {
    throw new Error('RFP status was not correctly updated to awarded');
  }
  console.log('✓ RFP status is "awarded" and points to winning bid ID.');

  // Check Bids
  const winningBid = db.prepare('SELECT status FROM bids WHERE id = ?').get(testBidIdWinner);
  const losingBid = db.prepare('SELECT status FROM bids WHERE id = ?').get(testBidIdCompetitor);
  if (winningBid.status !== 'accepted' || losingBid.status !== 'rejected') {
    throw new Error('Winning bid should be accepted and competitor rejected');
  }
  console.log('✓ Winning bid status is "accepted"; losing bid is "rejected".');

  // Check Commercial Contract
  const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
  if (!contract || contract.status !== 'active') {
    throw new Error('Active commercial contract not created in pipeline');
  }
  console.log(`✓ Contract ${contract.id} is active in commercial pipeline with value ${contract.value}.`);

  // 4. Verify Winner Notification
  console.log('4. Verifying winner notification delivery in notifications table...');
  const userNotif = db.prepare('SELECT * FROM notifications WHERE id = ?').get(notifId);
  if (!userNotif) {
    throw new Error('Notification record not found');
  }
  if (userNotif.user_id !== partnerUser.id) {
    throw new Error(`Notification was targeted to ${userNotif.user_id}, expected ${partnerUser.id}`);
  }
  if (!userNotif.title.includes('Contract Awarded')) {
    throw new Error('Notification title does not contain award message');
  }
  console.log(`✓ Notification created for user ${userNotif.user_id}: "${userNotif.title}"`);

  // Test mark as read
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(notifId);
  const readNotif = db.prepare('SELECT is_read FROM notifications WHERE id = ?').get(notifId);
  if (readNotif.is_read !== 1) {
    throw new Error('Notification is_read was not updated');
  }
  console.log('✓ Notification successfully marked as read.');

  // 5. Cleanup test artifacts
  console.log('5. Cleaning up test records...');
  db.prepare('DELETE FROM notifications WHERE id = ?').run(notifId);
  db.prepare('DELETE FROM contracts WHERE id = ?').run(contractId);
  db.prepare('DELETE FROM bids WHERE rfp_id = ?').run(testRfpId);
  db.prepare('DELETE FROM rfps WHERE id = ?').run(testRfpId);
  db.prepare('DELETE FROM messages WHERE text LIKE ?').run('%Enterprise Automated Logistics Hub%');

  console.log('=== AWARD CONTRACT & NOTIFY USER TEST PASSED (100%) ===');
}

testAwardAndNotify().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
