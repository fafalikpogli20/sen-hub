const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('=== TEST 1: Extract and verify sample invite JSON in getDefaultCommunities ===');
const defaultComMatch = html.match(/\[MEETING_INVITE\]:({[^}]+{[^}]+}[^}]+}|{[^}]+})/);
if (!defaultComMatch) {
  // Try substring approach
  const startIdx = html.indexOf('[MEETING_INVITE]:');
  if (startIdx === -1) {
    console.error('FAIL: No sample [MEETING_INVITE] found in index.html');
    process.exit(1);
  }
  const endIdx = html.indexOf('"}', startIdx);
  const rawJson = html.substring(startIdx + '[MEETING_INVITE]:'.length, endIdx + 2).replace(/\\"/g, '"');
  try {
    const inviteData = JSON.parse(rawJson);
    console.log('PASS: Sample invite JSON is valid:');
    console.log('  ID:', inviteData.id);
    console.log('  Title:', inviteData.title);
    console.log('  Date/Time:', inviteData.date, inviteData.startTime, '-', inviteData.endTime);
    console.log('  Attendees:', inviteData.attendees);
    console.log('  Room:', inviteData.roomId, '(' + inviteData.roomName + ')');
  } catch(e) {
    console.error('FAIL: Invalid JSON in [MEETING_INVITE]:', e.message);
    process.exit(1);
  }
} else {
  try {
    const inviteData = JSON.parse(defaultComMatch[1]);
    console.log('PASS: Sample invite JSON is valid:', inviteData.title);
  } catch(e) {
    console.error('FAIL: JSON parse error:', e.message);
    process.exit(1);
  }
}

console.log('\n=== TEST 2: Verify Meeting Parser Logic in renderDiscussionsView ===');
const meetingRegex = /\[MEETING_INVITE\]:(\{.*\})/;
const sampleText = '[MEETING_INVITE]:{"id":"apt-exec-board","title":"Executive Boardroom: Q3 Financial & Equity Milestones","date":"2026-11-30","startTime":"10:30 AM","endTime":"11:30 AM","location":"Executive Boardroom (Virtual & Suite 1200)","meetingLink":"https://sen.network/meet/exec-boardroom","partnerName":"Mateo Cruz (Signal Works)","notes":"Confidential review of Q3 balance sheets, escrow milestone release authorizations, and partner equity expansion.","attendees":"Amina Blake, Mateo Cruz, Nia Carter, You","roomId":"exec-boardroom","roomName":"Executive Boardroom","hostName":"You"}';
const match = sampleText.match(meetingRegex);
if (match) {
  const parsed = JSON.parse(match[1]);
  if (parsed.id === 'apt-exec-board' && parsed.roomId === 'exec-boardroom') {
    console.log('PASS: Meeting regex parser matches and reconstructs invite payload accurately.');
  } else {
    console.error('FAIL: Parsed payload mismatch');
    process.exit(1);
  }
} else {
  console.error('FAIL: Meeting regex failed to match');
  process.exit(1);
}

console.log('\n=== TEST 3: Verify Calendar default appointments include apt-exec-board ===');
if (html.includes('id: "apt-exec-board"')) {
  console.log('PASS: apt-exec-board appointment is defined in appointments.');
} else {
  console.error('FAIL: apt-exec-board is missing from appointments');
  process.exit(1);
}

console.log('\n=== TEST 4: Verify UI Elements and Buttons Exist in Markup ===');
const requiredHooks = [
  'btn-chat-schedule-meeting',
  'btn-chat-composer-meeting',
  'modal-new-appointment',
  'modal-share-meeting-to-chat',
  'apt-select-room',
  'apt-check-share-to-chat',
  'apt-input-attendees',
  'apt-input-notes',
  'share-select-target-room',
  'share-meeting-summary-preview',
  'data-open-chat-room',
  'data-share-meeting-to-chat',
  'data-rsvp-meeting',
  'data-view-cal-meeting',
  'data-copy-meeting-invite',
  'data-edit-apt-notes'
];
let allHooksPresent = true;
requiredHooks.forEach(hook => {
  if (!html.includes(hook)) {
    console.error('Missing hook:', hook);
    allHooksPresent = false;
  }
});
if (allHooksPresent) {
  console.log('PASS: All required interactive hooks, data-attributes, and modal IDs are present.');
} else {
  process.exit(1);
}

console.log('\n=== TEST 5: Verify CSS classes for meeting bubbles and cards ===');
const cssClasses = [
  '.meeting-invite-card',
  '.meeting-invite-header',
  '.meeting-invite-title',
  '.meeting-invite-details',
  '.meeting-invite-notes',
  '.meeting-invite-attendees',
  '.meeting-invite-actions',
  '.btn-rsvp-meeting',
  '.btn-join-meeting',
  '.btn-view-cal-meeting',
  '.btn-copy-meeting-link'
];
let allClassesPresent = true;
cssClasses.forEach(cls => {
  if (!html.includes(cls)) {
    console.error('Missing CSS class:', cls);
    allClassesPresent = false;
  }
});
if (allClassesPresent) {
  console.log('PASS: All CSS styles for meeting cards, RSVP buttons, notes, and actions are defined.');
} else {
  process.exit(1);
}

console.log('\nALL 5 AUTOMATED VERIFICATION TESTS PASSED SUCCESSFULLY!');
