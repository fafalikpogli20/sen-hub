// scripts/apply_zoom_module.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('Reading files...');
let html = fs.readFileSync('index.html', 'utf8');
const zoomStyles = fs.readFileSync('scripts/zoom_styles.css', 'utf8');
const zoomViewHtml = fs.readFileSync('scripts/zoom_view.html', 'utf8');
const zoomModalsHtml = fs.readFileSync('scripts/zoom_modals.html', 'utf8');
const zoomLogicJs = fs.readFileSync('scripts/zoom_logic.js', 'utf8');
const zoomWiringJs = fs.readFileSync('scripts/zoom_wiring.js', 'utf8');

// 1. Inject Styles
console.log('1. Injecting Zoom styles before </style>...');
html = html.replace('</style>', zoomStyles + '\n  </style>');

// 2. Inject Sidebar Navigation Button
console.log('2. Injecting Sidebar Navigation button for Video Meetings...');
const calNavBtnEnd = '</button>';
const calNavIdx = html.indexOf('data-view="calendar"');
if (calNavIdx !== -1) {
  const nextBtnEnd = html.indexOf(calNavBtnEnd, calNavIdx);
  const zoomNavBtn = `
          <button class="nav-btn" data-view="meetings" type="button" title="Shortcut: Press V (or M)">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
            </span>
            <span>Video Meetings</span>
            <span class="badge-count" id="badge-meetings-count" style="background: #0e72ed;">LIVE</span>
            <span class="shortcut-key">V</span>
          </button>`;
  html = html.slice(0, nextBtnEnd + calNavBtnEnd.length) + zoomNavBtn + html.slice(nextBtnEnd + calNavBtnEnd.length);
}

// 3. Inject Desktop Tab Ribbon Button
console.log('3. Injecting Desktop Tab Ribbon button...');
const calRibbonIdx = html.indexOf('class="d-tab-link" data-view="calendar"');
if (calRibbonIdx !== -1) {
  const nextRibbonEnd = html.indexOf(calNavBtnEnd, calRibbonIdx);
  const zoomRibbonBtn = `
          <button class="d-tab-link" data-view="meetings" type="button">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
            <span>SEN Meet 📹</span>
          </button>`;
  html = html.slice(0, nextRibbonEnd + calNavBtnEnd.length) + zoomRibbonBtn + html.slice(nextRibbonEnd + calNavBtnEnd.length);
}

// 4. Inject View Section
console.log('4. Injecting Main View Section for Meetings before view-registration...');
const regViewTarget = '<section class="page-view" id="view-registration"';
html = html.replace(regViewTarget, zoomViewHtml + '\n' + regViewTarget);

// 5. Inject Modals & PiP Widget
console.log('5. Injecting Modals & PiP Widget before </body>...');
html = html.replace('</body>', zoomModalsHtml + '\n</body>');

// 6. Update TAB_TITLES
console.log('6. Updating TAB_TITLES with meetings view...');
html = html.replace(
  'calendar: "Business Calendar & Appointments",',
  'calendar: "Business Calendar & Appointments",\n      meetings: "Video Meetings & SEN Conferences (Zoom Replica)",'
);

// 7. Update switchView
console.log('7. Updating switchView handler for meetings...');
html = html.replace(
  'if (viewName === "calendar") {',
  'if (viewName === "meetings") {\n        renderMeetingsView();\n        if (options.joinMeetingId) {\n          joinMeeting(options.joinMeetingId, { topic: options.topic });\n        }\n      }\n      if (viewName === "calendar") {'
);

// 8. Update Viewport Mode to default to desktop on web browsers
console.log('8. Enhancing Viewport Mode to default to desktop on web browsers...');
html = html.replace(
  'const savedViewport = localStorage.getItem(STORAGE_KEYS.viewportMode);',
  'const isWebRoute = window.location.pathname.startsWith("/web") || window.location.pathname.startsWith("/meet") || window.location.pathname.startsWith("/meetings") || window.location.search.includes("view=");\n      const isDesktopScreen = window.innerWidth >= 1024;\n      const savedViewport = localStorage.getItem(STORAGE_KEYS.viewportMode);'
);

html = html.replace(
  'if (savedViewport === "mobile") {\n        setViewportMode("mobile");\n      }',
  'if (savedViewport === "mobile" && !isWebRoute && !isDesktopScreen) {\n        setViewportMode("mobile");\n      } else {\n        setViewportMode("desktop");\n      }'
);

// 9. Inject JavaScript Logic and Wiring
console.log('9. Injecting Zoom JS Logic and Controllers...');
html = html.replace(
  '// 31. Modal Triggers',
  zoomLogicJs + '\n\n' + zoomWiringJs + '\n\n      // 31. Modal Triggers'
);

// 10. Update Calendar appointment "Join Session" buttons to link to meetings
console.log('10. Updating Calendar appointment "Join Session" buttons...');
html = html.replace(
  'href="${escapeHtml(apt.meetingLink || "https://sen.network/meet")}" target="_blank" rel="noopener noreferrer" class="btn-cal-action" title="Join virtual session room"',
  'href="javascript:void(0)" data-join-video-meeting="${escapeHtml(apt.id)}" class="btn-cal-action" title="Join live HD video meeting (SEN Meet)"'
);

// 11. Update Discussions meeting invite "Join Session" buttons to link to meetings
console.log('11. Updating Discussions meeting cards "Join Session" buttons...');
html = html.replace(
  '<a href="${escapeHtml(meeting.meetingLink || "https://sen.network/meet")}" target="_blank" rel="noopener noreferrer" class="btn-join-meeting">Join Session &#x2197;</a>',
  '<a href="javascript:void(0)" data-join-video-meeting="${escapeHtml(meeting.id)}" class="btn-join-meeting">Join Video Meeting 📹</a>'
);

// 12. Write updated index.html
console.log('Writing updated index.html...');
fs.writeFileSync('index.html', html, 'utf8');
console.log('Updated index.html written! Length:', html.length);

// 13. Validate JS syntax across script tags
console.log('Validating JavaScript syntax across script tags in updated index.html...');
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log('Script block ' + count + ' passed syntax validation (' + code.length + ' chars)');
  } catch(err) {
    console.error('Syntax error in script block ' + count + ':', err);
    process.exit(1);
  }
}

console.log('SUCCESS: All 13 steps completed cleanly with zero syntax errors!');
