const fs = require('fs');

console.log('Reading index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Add Live Video Chats to Top Tab Ribbon (.dashboard-tabs-bar)
const calRibbonBtn = `            <button class="d-tab-link" data-view="calendar" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
              </span>
              <span>Calendar</span>
              <span class="d-tab-badge" id="top-badge-calendar" style="background: #0284c7; color: #fff; font-weight: 800;">5</span>
            </button>`;

const newRibbonBtn = `            <button class="d-tab-link" data-view="calendar" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
              </span>
              <span>Calendar</span>
              <span class="d-tab-badge" id="top-badge-calendar" style="background: #0284c7; color: #fff; font-weight: 800;">5</span>
            </button>

            <!-- Dedicated Tab: Live Video Chats -->
            <button class="d-tab-link" data-view="meetings" type="button" title="Live Video Chats & Conferences">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
              </span>
              <span>Live Video Chats</span>
              <span class="d-tab-badge" id="top-badge-meetings" style="background: #0e72ed; color: #fff; font-weight: 800;">LIVE</span>
            </button>`;

if (html.includes(calRibbonBtn) && !html.includes('data-view="meetings"')) {
  html = html.replace(calRibbonBtn, newRibbonBtn);
  console.log('1. Added Live Video Chats dedicated tab to Dashboard Tab Ribbon!');
} else {
  console.log('1. Info: Ribbon check (already present or alternative match needed)');
}

// 2. Add Live Video Chats to Sidebar Navigation (.sidebar-nav)
const calSideBtn = `          <button class="nav-btn" data-view="calendar" type="button" title="Shortcut: Press 9">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
            </span>
            <span>Business Calendar</span>
            <span class="badge-count" id="badge-calendar-count">5</span>
            <span class="shortcut-key">9</span>
          </button>`;

const newSideBtn = `          <button class="nav-btn" data-view="calendar" type="button" title="Shortcut: Press 9">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
            </span>
            <span>Business Calendar</span>
            <span class="badge-count" id="badge-calendar-count">5</span>
            <span class="shortcut-key">9</span>
          </button>

          <!-- Dedicated Tab: Live Video Chats -->
          <button class="nav-btn" data-view="meetings" type="button" title="Shortcut: Press V (Live Video Chats)">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
            </span>
            <span>Live Video Chats</span>
            <span class="badge-count" id="badge-meetings-count" style="background: #0e72ed;">LIVE</span>
            <span class="shortcut-key">V</span>
          </button>`;

if (html.includes(calSideBtn)) {
  html = html.replace(calSideBtn, newSideBtn);
  console.log('2. Added Live Video Chats dedicated tab to Sidebar Navigation!');
} else {
  console.warn('2. WARNING: calSideBtn not found!');
}

// 3. Add Live Video Chats to Mobile Hub Grid
const mktHubCard = `              <!-- 10. Market Place -->
              <div class="mobile-tab-card" data-open-grid-tab="marketplace">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #10b981, #059669);">
                  <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">Market Place</strong>
                    <span class="badge" id="hub-badge-marketplace" style="background: rgba(37, 211, 102, 0.15); color: #25d366; font-size: 0.65rem; font-weight: 800;">8</span>
                  </div>
                  <span class="mobile-tab-desc">Wares &amp; WhatsApp storefronts</span>
                </div>
              </div>`;

const newHubCard = `              <!-- 10. Market Place -->
              <div class="mobile-tab-card" data-open-grid-tab="marketplace">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #10b981, #059669);">
                  <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">Market Place</strong>
                    <span class="badge" id="hub-badge-marketplace" style="background: rgba(37, 211, 102, 0.15); color: #25d366; font-size: 0.65rem; font-weight: 800;">8</span>
                  </div>
                  <span class="mobile-tab-desc">Wares &amp; WhatsApp storefronts</span>
                </div>
              </div>

              <!-- 11. Live Video Chats (Dedicated Tab) -->
              <div class="mobile-tab-card" data-open-grid-tab="meetings">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #0e72ed, #0256bf);">
                  <svg viewBox="0 0 24 24"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">Live Video Chats</strong>
                    <span class="badge" id="hub-badge-meetings" style="background: rgba(14, 114, 237, 0.15); color: #0e72ed; font-size: 0.65rem; font-weight: 800;">LIVE</span>
                  </div>
                  <span class="mobile-tab-desc">Instant HD video calls &amp; group conferences</span>
                </div>
              </div>`;

if (html.includes(mktHubCard)) {
  html = html.replace(mktHubCard, newHubCard);
  console.log('3. Added Live Video Chats tile to Mobile Hub Grid!');
} else {
  console.warn('3. WARNING: mktHubCard not found!');
}

// 4. Update TAB_TITLES for meetings
const oldTabTitle = 'meetings: "Video Meetings & SEN Conferences (Zoom Replica)",';
const newTabTitle = 'meetings: "Live Video Chats & Conferences",';
if (html.includes(oldTabTitle)) {
  html = html.replace(oldTabTitle, newTabTitle);
  console.log('4. Updated TAB_TITLES with "Live Video Chats & Conferences"!');
}

// 5. Update view-meetings hero section
const oldHeroHeader = `<h2 class="zoom-hero-title">
                      <span>SEN Meet</span>
                      <span class="badge" style="background: rgba(14, 114, 237, 0.18); color: var(--zoom-blue); font-size: 0.72rem; font-weight: 800;">⚡ Enterprise Video HD</span>
                    </h2>
                    <p class="zoom-hero-subtitle">High-fidelity corporate video conferencing, screen sharing, real-time escrow deliberations, and board meetings.</p>`;

const newHeroHeader = `<h2 class="zoom-hero-title">
                      <span>Live Video Chats</span>
                      <span class="badge" style="background: rgba(14, 114, 237, 0.18); color: var(--zoom-blue); font-size: 0.72rem; font-weight: 800;">⚡ Instant HD Calls &amp; Conferences</span>
                    </h2>
                    <p class="zoom-hero-subtitle">High-fidelity corporate video conferencing, peer video calls, screen sharing, escrow deliberations, and boardroom meetings.</p>`;

if (html.includes(oldHeroHeader)) {
  html = html.replace(oldHeroHeader, newHeroHeader);
  console.log('5. Updated Live Video Chats hero title and badge in view-meetings!');
}

// 6. Ensure dashboard is free of live video chat popups (updateChatroomPopupVisibility)
const oldPopupFn = `function updateChatroomPopupVisibility(currentView) {
      const widget = document.getElementById("floating-chatroom-widget");
      if (!widget) return;

      // Auto-hide when already inside discussions chat view
      if (currentView === "discussions") {
        widget.classList.add("hidden-in-chat");
      } else {
        widget.classList.remove("hidden-in-chat");
      }
    }`;

const newPopupFn = `function updateChatroomPopupVisibility(currentView) {
      const widget = document.getElementById("floating-chatroom-widget");
      if (!widget) return;

      // Hide floating live chatroom widget on dashboard (overview), discussions, and live video chats
      if (currentView === "overview" || currentView === "discussions" || currentView === "meetings") {
        widget.classList.add("hidden-in-chat");
      } else {
        widget.classList.remove("hidden-in-chat");
      }
    }`;

if (html.includes(oldPopupFn)) {
  html = html.replace(oldPopupFn, newPopupFn);
  console.log('6. Updated updateChatroomPopupVisibility to keep dashboard 100% free of floating chat popups!');
} else {
  console.warn('6. WARNING: oldPopupFn not found exactly, searching...');
}

// Ensure initial hidden-in-chat class on widget
if (html.includes('<div class="floating-chatroom-widget" id="floating-chatroom-widget">')) {
  html = html.replace(
    '<div class="floating-chatroom-widget" id="floating-chatroom-widget">',
    '<div class="floating-chatroom-widget hidden-in-chat" id="floating-chatroom-widget">'
  );
  console.log('7. Added initial hidden-in-chat class to floating-chatroom-widget!');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully written index.html!');
