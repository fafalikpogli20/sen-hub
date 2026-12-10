const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update TAB_TITLES
const oldTab = '"meetings": "Video Meetings & SEN Conferences (Zoom Replica)",';
const newTab = '"meetings": "Live Video Chats & Conferences",';
if (html.includes(oldTab)) {
  html = html.replace(oldTab, newTab);
  console.log('1. Updated TAB_TITLES with "Live Video Chats & Conferences"!');
} else {
  console.log('1. oldTab not found, checking...');
}

// 2. Add Live Video Chats to Mobile Hub Grid
const mktCard = `              <div class="mobile-tab-card" data-open-grid-tab="marketplace">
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

const mktAndVideoCards = `              <div class="mobile-tab-card" data-open-grid-tab="marketplace">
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

              <!-- Live Video Chats (Dedicated Tab) -->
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

if (html.includes(mktCard) && !html.includes('data-open-grid-tab="meetings"')) {
  html = html.replace(mktCard, mktAndVideoCards);
  console.log('2. Added Live Video Chats tile to mobile hub grid!');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Saved index.html cleanly!');

// Validate JS
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
while ((match = scriptRegex.exec(html)) !== null) {
  const code = match[1];
  if (!code.trim()) continue;
  new vm.Script(code);
  console.log('JS syntax OK!');
}
