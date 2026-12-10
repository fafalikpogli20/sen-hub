// scripts/remove_video_component.js
const fs = require('fs');
const vm = require('vm');

console.log('=== SEN HUB: REMOVE VIDEO COMPONENT SCRIPT ===');
let html = fs.readFileSync('index.html', 'utf8');
const initialLength = html.length;
console.log('Initial index.html size:', initialLength.toLocaleString(), 'bytes');

// 1. Remove Zoom CSS block before </style>
const cssStartMarker = '/* ==========================================================================\n   SEN MEET & VIDEO CONFERENCES (ZOOM REPLICA MODULE)';
const cssEndMarker = '</style>';

const cssStartIdx = html.indexOf(cssStartMarker);
if (cssStartIdx !== -1) {
  const cssEndIdx = html.indexOf(cssEndMarker, cssStartIdx);
  if (cssEndIdx !== -1) {
    html = html.slice(0, cssStartIdx).trimEnd() + '\n  ' + html.slice(cssEndIdx);
    console.log('1. [✓] Removed Zoom CSS block successfully');
  } else {
    console.error('1. [✗] Could not find </style> after CSS start marker');
    process.exit(1);
  }
} else {
  console.warn('1. [!] CSS start marker not found (already removed?)');
}

// 2. Remove Sidebar Navigation Button
const sideNavPattern = /\s*<!-- Dedicated Tab: Live Video Chats -->\s*<button class="nav-btn" data-view="meetings"[\s\S]*?<\/button>/;
if (sideNavPattern.test(html)) {
  html = html.replace(sideNavPattern, '');
  console.log('2. [✓] Removed Live Video Chats button from Sidebar Navigation');
} else {
  console.warn('2. [!] Sidebar Nav button pattern not matched');
}

// 3. Remove Desktop Ribbon Button (.dashboard-tabs-bar)
const ribbonPattern = /\s*<!-- Dedicated Tab: Live Video Chats -->\s*<button class="d-tab-link" data-view="meetings"[\s\S]*?<\/button>/;
if (ribbonPattern.test(html)) {
  html = html.replace(ribbonPattern, '');
  console.log('3. [✓] Removed Live Video Chats button from Desktop Tab Ribbon');
} else {
  console.warn('3. [!] Ribbon button pattern not matched');
}

// 4. Remove Mobile Hub Grid card (#mobile-hub-grid)
const mobileHubPattern = /\s*<!-- (?:11\.\s*)?Live Video Chats \(Dedicated Tab\) -->\s*<div class="mobile-tab-card" data-open-grid-tab="meetings"[\s\S]*?<\/div>\s*<\/div>/;
if (mobileHubPattern.test(html)) {
  html = html.replace(mobileHubPattern, '');
  console.log('4. [✓] Removed Live Video Chats card from Mobile Hub Grid');
} else {
  console.warn('4. [!] Mobile Hub card pattern not matched');
}

// 5. Remove <section class="page-view" id="view-meetings">...</section>
const viewMeetingsStartMarker = '<!-- ================================================================\n               VIEW 12: SEN MEET & VIDEO CONFERENCES (ZOOM REPLICA MODULE)';
const viewRegMarker = '<section class="page-view" id="view-registration"';

const viewStartIdx = html.indexOf(viewMeetingsStartMarker);
if (viewStartIdx !== -1) {
  const viewEndIdx = html.indexOf(viewRegMarker, viewStartIdx);
  if (viewEndIdx !== -1) {
    html = html.slice(0, viewStartIdx).trimEnd() + '\n\n          ' + html.slice(viewEndIdx);
    console.log('5. [✓] Removed <section id="view-meetings"> completely');
  } else {
    console.error('5. [✗] Could not find view-registration after view-meetings marker');
    process.exit(1);
  }
} else {
  // Try alternative view section match
  const altViewPattern = /\s*<section class="page-view" id="view-meetings"[\s\S]*?<\/section>/;
  if (altViewPattern.test(html)) {
    html = html.replace(altViewPattern, '');
    console.log('5. [✓] Removed <section id="view-meetings"> via regex pattern');
  } else {
    console.warn('5. [!] view-meetings section not found');
  }
}

// 6. Remove Modals & PiP Widget before </body>
const modalsStartMarker = '<!-- ========================================================================\n       MODALS: SEN MEET & ZOOM CONFERENCES';
const bodyEndMarker = '</body>';

const modalsStartIdx = html.indexOf(modalsStartMarker);
if (modalsStartIdx !== -1) {
  const bodyIdx = html.indexOf(bodyEndMarker, modalsStartIdx);
  if (bodyIdx !== -1) {
    html = html.slice(0, modalsStartIdx).trimEnd() + '\n\n' + html.slice(bodyIdx);
    console.log('6. [✓] Removed Zoom Modals and PiP Widget before </body>');
  } else {
    console.error('6. [✗] Could not find </body> after modals start marker');
    process.exit(1);
  }
} else {
  console.warn('6. [!] Modals start marker not found');
}

// 7. Remove "meetings" from TAB_TITLES
const tabTitlesMeetingsLine = /\s*"meetings":\s*"[^"]*",?/;
if (tabTitlesMeetingsLine.test(html)) {
  html = html.replace(tabTitlesMeetingsLine, '');
  console.log('7. [✓] Removed "meetings" entry from TAB_TITLES');
} else {
  console.warn('7. [!] "meetings" not found in TAB_TITLES');
}

// 8. Remove meetings switchView handler
const switchMeetingsPattern = /\s*if\s*\(\s*viewName\s*===\s*"meetings"\s*\)\s*\{[\s\S]*?\}\s*(?=if\s*\(\s*viewName\s*===)/;
if (switchMeetingsPattern.test(html)) {
  html = html.replace(switchMeetingsPattern, '\n      ');
  console.log('8. [✓] Removed meetings handler from switchView()');
} else {
  console.warn('8. [!] switchView meetings handler pattern not matched');
}

// 9. Remove Zoom hotkeys and tabKeys
const zoomHotkeysPattern = /\s*\/\/\s*Zoom Meeting Hotkeys[\s\S]*?if\s*\(\s*state\.meetingInCall\s*&&\s*e\.altKey\s*\)\s*\{[\s\S]*?\}\s*\}/;
if (zoomHotkeysPattern.test(html)) {
  html = html.replace(zoomHotkeysPattern, '');
  console.log('9a. [✓] Removed Zoom Alt+Key hotkeys handler');
} else {
  console.warn('9a. [!] Zoom Alt+Key hotkeys pattern not matched');
}

const tabKeysVLine = /\s*"[vV]":\s*"meetings",?/g;
if (tabKeysVLine.test(html)) {
  html = html.replace(tabKeysVLine, '');
  console.log('9b. [✓] Removed "v" and "V" shortcut keys from tabKeys');
} else {
  console.warn('9b. [!] "v" and "V" shortcut keys not found in tabKeys');
}

// 10. Remove the Zoom JavaScript module block preceding // 31. Modal Triggers
const jsModuleStartMarker = '// ==========================================================================\n    // SEN MEET & VIDEO CONFERENCES MODULE (ZOOM REPLICA)';
const jsModuleEndMarker = '// 31. Modal Triggers';

const jsStartIdx = html.indexOf(jsModuleStartMarker);
if (jsStartIdx !== -1) {
  const jsEndIdx = html.indexOf(jsModuleEndMarker, jsStartIdx);
  if (jsEndIdx !== -1) {
    html = html.slice(0, jsStartIdx).trimEnd() + '\n\n      ' + html.slice(jsEndIdx);
    console.log('10. [✓] Removed Zoom JS Controllers and Logic module before 31. Modal Triggers');
  } else {
    console.error('10. [✗] Could not find // 31. Modal Triggers after JS module start marker');
    process.exit(1);
  }
} else {
  console.warn('10. [!] Zoom JS module start marker not found');
}

// 11. Clean up updateChatroomPopupVisibility
const popupMeetingsCheck = '|| currentView === "meetings"';
if (html.includes(popupMeetingsCheck)) {
  html = html.replace(popupMeetingsCheck, '');
  console.log('11. [✓] Cleaned up updateChatroomPopupVisibility check');
} else {
  console.log('11. [i] updateChatroomPopupVisibility already clean');
}

// 12. Clean up isExplicitWeb check in init
const oldExplicitWeb = 'const isExplicitWeb = window.location.pathname.startsWith("/web") || window.location.pathname.startsWith("/meet") || window.location.pathname.startsWith("/meetings");';
const newExplicitWeb = 'const isExplicitWeb = window.location.pathname.startsWith("/web");';
if (html.includes(oldExplicitWeb)) {
  html = html.replace(oldExplicitWeb, newExplicitWeb);
  console.log('12. [✓] Cleaned up isExplicitWeb check');
}

// Write to index.html
fs.writeFileSync('index.html', html, 'utf8');
const finalLength = html.length;
console.log('\nFinal index.html size:', finalLength.toLocaleString(), 'bytes');
console.log('Difference:', (initialLength - finalLength).toLocaleString(), 'bytes removed cleanly.');

// 13. Validate JS syntax in index.html
console.log('\nValidating JavaScript syntax across all script blocks in index.html...');
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
let scriptIdx = 0;
let jsErrors = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  scriptIdx++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log(`  ✓ Script block ${scriptIdx} compiled cleanly (${code.length.toLocaleString()} bytes)`);
  } catch(err) {
    console.error(`  ✗ Script block ${scriptIdx} compilation error:`, err.message);
    jsErrors++;
  }
}

if (jsErrors === 0) {
  console.log('\n>>> SUCCESS: All video components removed cleanly and JS syntax 100% valid! <<<');
} else {
  console.error('\n>>> ERROR: JavaScript validation failed! <<<');
  process.exit(1);
}
