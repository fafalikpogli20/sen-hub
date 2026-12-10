const fs = require('fs');

console.log('Reading index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove from Sidebar Nav
const sideTarget = `          <button class="nav-btn" data-view="meetings" type="button" title="Shortcut: Press V (or M)">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
            </span>
            <span>Video Meetings</span>
            <span class="badge-count" id="badge-meetings-count" style="background: #0e72ed;">LIVE</span>
            <span class="shortcut-key">V</span>
          </button>`;

if (html.includes(sideTarget)) {
  html = html.replace(sideTarget + '\n\n', '');
  console.log('1. Removed meetings button from sidebar navigation!');
} else {
  console.warn('1. WARNING: sideTarget not found exactly, trying relaxed regex...');
  const sideRegex = /\s*<button class="nav-btn" data-view="meetings"[\s\S]*?<\/button>/;
  if (sideRegex.test(html)) {
    html = html.replace(sideRegex, '');
    console.log('1. Removed meetings button from sidebar navigation using regex!');
  } else {
    console.error('1. ERROR: Could not find meetings button in sidebar!');
  }
}

// 2. Remove from Dashboard Tabs Ribbon
const ribbonTarget = `            <button class="d-tab-link" data-view="meetings" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
              </span>
              <span>SEN Meet</span>
              <span class="d-tab-badge" id="top-badge-meetings" style="background: #0e72ed; color: #fff; font-weight: 800;">LIVE</span>
            </button>`;

if (html.includes(ribbonTarget)) {
  html = html.replace(ribbonTarget + '\n\n', '');
  console.log('2. Removed meetings tab from dashboard tab ribbon!');
} else {
  console.warn('2. WARNING: ribbonTarget not found exactly, trying relaxed regex...');
  const ribbonRegex = /\s*<button class="d-tab-link" data-view="meetings"[\s\S]*?<\/button>/;
  if (ribbonRegex.test(html)) {
    html = html.replace(ribbonRegex, '');
    console.log('2. Removed meetings tab from dashboard tab ribbon using regex!');
  } else {
    console.error('2. ERROR: Could not find meetings tab in ribbon!');
  }
}

// 3. Remove from Mobile Hub Grid
const hubTarget = `              <!-- 11. Video Meetings (SEN Meet) -->
              <div class="mobile-tab-card" data-open-grid-tab="meetings">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #0e72ed, #0256bf);">
                  <svg viewBox="0 0 24 24"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">Video Meetings</strong>
                    <span class="badge" id="hub-badge-meetings" style="background: rgba(14, 114, 237, 0.15); color: #0e72ed; font-size: 0.65rem; font-weight: 800;">LIVE</span>
                  </div>
                  <span class="mobile-tab-desc">SEN Meet HD &amp; Zoom Video Conferences</span>
                </div>
              </div>`;

if (html.includes(hubTarget)) {
  html = html.replace('\n\n' + hubTarget, '');
  console.log('3. Removed meetings card from mobile hub grid!');
} else {
  console.warn('3. WARNING: hubTarget not found exactly, trying relaxed regex...');
  const hubRegex = /\s*<!-- \d+\. Video Meetings[^-]*-->\s*<div class="mobile-tab-card" data-open-grid-tab="meetings"[\s\S]*?<\/div>\s*<\/div>/;
  if (hubRegex.test(html)) {
    html = html.replace(hubRegex, '');
    console.log('3. Removed meetings card from mobile hub grid using regex!');
  } else {
    console.error('3. ERROR: Could not find meetings card in hub grid!');
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved updated index.html!');
