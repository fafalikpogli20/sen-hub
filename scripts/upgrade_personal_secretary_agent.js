// scripts/upgrade_personal_secretary_agent.js
// Expands "My Secretary" into a global, per-user Personal AI Assistant managing:
// Calendar + Reminders + Associates + Marketplace + Personal Parameters.
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// 1. Inject CSS for Global Personal Assistant Drawer & Multi-Domain Panels
const CSS_MARKER = '/* === GLOBAL PERSONAL AI SECRETARY ASSISTANT === */';
const cssBlock = `
    ${CSS_MARKER}
    .header-secretary-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(15, 118, 110, 0.35);
      background: linear-gradient(135deg, rgba(16, 42, 67, 0.94), rgba(15, 118, 110, 0.9));
      color: #fff;
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.24);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .header-secretary-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(15, 118, 110, 0.34);
    }
    .header-secretary-badge {
      min-width: 17px;
      height: 17px;
      padding: 0 5px;
      border-radius: 999px;
      background: #f59e0b;
      color: #0f172a;
      font-size: 0.64rem;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .pa-drawer-card {
      max-width: 820px;
      width: 96vw;
      height: 88vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .pa-nav-strip {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      padding: 10px 18px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border-color);
    }
    .pa-nav-btn {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pa-nav-btn.active {
      background: linear-gradient(135deg, #0f766e, #059669);
      color: #fff;
      border-color: transparent;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.25);
    }
    .pa-drawer-body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .pa-kpi-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
    }
    @media (max-width: 640px) {
      .pa-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .header-secretary-btn .pa-btn-label { display: none; }
    }
    .pa-kpi-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 9px 11px;
    }
    .pa-kpi-box span {
      display: block;
      font-size: 0.64rem;
      font-weight: 800;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .pa-kpi-box strong {
      font-size: 1.02rem;
      font-weight: 900;
      color: var(--text-main);
    }
    .pa-item-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .pa-item-card.is-low-stock {
      border-left: 4px solid #e11d48;
      background: rgba(225, 29, 72, 0.04);
    }
    .pa-form-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .pa-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .pa-grid-3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 640px) {
      .pa-grid-2, .pa-grid-3 { grid-template-columns: 1fr; }
    }
    .pa-focus-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .pa-chat-feed {
      flex: 1 1 auto;
      min-height: 220px;
      max-height: 360px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 12px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
    }
`;

if (!html.includes(CSS_MARKER)) {
  const styleClose = html.indexOf('</style>');
  if (styleClose === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleClose) + cssBlock + '\n  ' + html.slice(styleClose);
  console.log('✓ Injected Global Personal Assistant CSS');
}

// 2. Add Global Personal Assistant Trigger Button in .header-right (available on every view!)
const HEADER_HELP_ANCHOR = '            <!-- SEN Quick Guide & Shortcuts Button -->';
if (!html.includes('id="btn-header-personal-assistant"')) {
  const headerBtn = `            <!-- Personal AI Secretary Assistant Trigger (Per User, Global) -->
            <button class="header-secretary-btn" id="btn-header-personal-assistant" type="button" title="Open your personal AI Secretary (Calendar, Associates &amp; Marketplace)">
              <span>👩‍💼</span>
              <span class="pa-btn-label" id="header-secretary-name">My Secretary</span>
              <span class="header-secretary-badge" id="header-secretary-badge" style="display: none;">0</span>
            </button>

`;
  const idx = html.indexOf(HEADER_HELP_ANCHOR);
  if (idx === -1) throw new Error('Could not find header help button anchor');
  html = html.slice(0, idx) + headerBtn + html.slice(idx);
  console.log('✓ Added global Personal Assistant trigger to header bar');
}

// 3. Add quick jump buttons for Associates / Marketplace / Parameters inside Calendar's My Secretary panel
const OLD_SEC_TABS = `<button type="button" class="sec-tab-pill" data-sec-tab="reminders">🔔 Reminders (<span id="sec-tab-rem-count">0</span>)</button>`;
const NEW_SEC_TABS = `<button type="button" class="sec-tab-pill" data-sec-tab="reminders">🔔 Reminders (<span id="sec-tab-rem-count">0</span>)</button>
                    <button type="button" class="sec-tab-pill" data-open-pa-tab="associates">🤝 Associates</button>
                    <button type="button" class="sec-tab-pill" data-open-pa-tab="marketplace">🛒 Marketplace</button>
                    <button type="button" class="sec-tab-pill" data-open-pa-tab="settings">⚙️ Parameters</button>`;
if (html.includes(OLD_SEC_TABS) && !html.includes('data-open-pa-tab="associates"')) {
  html = html.replace(OLD_SEC_TABS, NEW_SEC_TABS);
  console.log('✓ Added Associates, Marketplace & Parameters pills to Calendar My Secretary panel');
}

// 4. Inject Global Personal Assistant Modal/Drawer before </body>
const DRAWER_MARKER = '<!-- Modal: Global Personal AI Secretary Assistant (Per User) -->';
const drawerHtml = `
  ${DRAWER_MARKER}
  <div class="modal-backdrop" id="modal-personal-secretary">
    <div class="modal-card pa-drawer-card">
      <div class="modal-header" style="background: linear-gradient(135deg, rgba(16, 42, 67, 0.98), rgba(15, 118, 110, 0.94)); color: #fff; border-bottom: none;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div class="sec-avatar-orb">👩‍💼</div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <h3 id="pa-modal-title" style="margin: 0; font-size: 1.08rem; font-weight: 900; color: #fff;">My Secretary</h3>
              <span style="font-size: 0.64rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.25); color: #a7f3d0;">PERSONAL AI ASSISTANT</span>
            </div>
            <span id="pa-modal-sub" style="font-size: 0.73rem; color: rgba(255,255,255,0.8);">Dedicated assistant scoped to your account, calendar, associates &amp; storefront</span>
          </div>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-personal-secretary" type="button" style="color: #fff;">&times;</button>
      </div>

      <div class="pa-nav-strip">
        <button type="button" class="pa-nav-btn active" data-pa-tab="chat">💬 Assistant</button>
        <button type="button" class="pa-nav-btn" data-pa-tab="open-days">🟢 Open Days</button>
        <button type="button" class="pa-nav-btn" data-pa-tab="reminders">🔔 Reminders (<span id="pa-cnt-rem">0</span>)</button>
        <button type="button" class="pa-nav-btn" data-pa-tab="associates">🤝 Associates (<span id="pa-cnt-assoc">0</span>)</button>
        <button type="button" class="pa-nav-btn" data-pa-tab="marketplace">🛒 Marketplace (<span id="pa-cnt-mkt">0</span>)</button>
        <button type="button" class="pa-nav-btn" data-pa-tab="settings">⚙️ Parameters</button>
      </div>

      <div class="pa-drawer-body" id="pa-drawer-body">
        <!-- Rendered dynamically per active tab & user -->
      </div>

      <div class="modal-footer" style="justify-content: space-between; padding: 10px 18px;">
        <span id="pa-footer-status" style="font-size: 0.72rem; color: var(--text-muted);">Isolated per signed-in user • Live SQLite + WebSocket sync</span>
        <button type="button" class="btn-secondary" data-close-modal="modal-personal-secretary">Close</button>
      </div>
    </div>
  </div>
`;

if (!html.includes(DRAWER_MARKER)) {
  const bodyClose = html.lastIndexOf('</body>');
  if (bodyClose === -1) throw new Error('Could not find </body>');
  html = html.slice(0, bodyClose) + drawerHtml + '\n' + html.slice(bodyClose);
  console.log('✓ Injected Global Personal AI Secretary Drawer (#modal-personal-secretary)');
}

// 5. Inject Personal Assistant Controller JS before </script>
const JS_MARKER = '// === GLOBAL PER-USER PERSONAL AI SECRETARY CONTROLLER ===';
const jsEngine = `
    ${JS_MARKER}
    (function () {
      const paState = {
        activeUserId: null,
        activeTab: "chat",
        overview: null,
        associates: null,
        marketplace: null,
        assocSearch: ""
      };

      function hdrs(withJson) {
        const h = {};
        if (withJson) h["Content-Type"] = "application/json";
        if (state.authToken) h["Authorization"] = "Bearer " + state.authToken;
        return h;
      }

      function md(raw) {
        return escapeHtml(String(raw || ""))
          .replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>")
          .replace(/\\*([^*]+)\\*/g, "<em>$1</em>");
      }

      function syncHeaderPill(ov) {
        const nameEl = document.getElementById("header-secretary-name");
        const badgeEl = document.getElementById("header-secretary-badge");
        const modalTitle = document.getElementById("pa-modal-title");
        const modalSub = document.getElementById("pa-modal-sub");

        const aName = (ov && ov.agentName) || "My Secretary";
        if (nameEl) nameEl.textContent = aName;
        if (modalTitle) modalTitle.textContent = aName;
        if (modalSub && state.user && state.user.name) {
          const tone = (ov && ov.settings && ov.settings.tone) || "executive";
          const hrs = ov && ov.settings ? (ov.settings.workStartHour + ":00–" + ov.settings.workEndHour + ":00") : "9:00–17:00";
          modalSub.textContent = "Personal AI for " + state.user.name + " • " + tone.toUpperCase() + " mode • " + hrs;
        }

        const ws = (ov && ov.workspace) || null;
        const alertCount = ws
          ? ((ws.calendar.dueRemindersCount || 0) + (ws.associates.pendingIncomingCount || 0) + (ws.marketplace.lowStockCount || 0))
          : 0;
        if (badgeEl) {
          badgeEl.textContent = String(alertCount);
          badgeEl.style.display = alertCount > 0 ? "inline-flex" : "none";
        }
        const remCnt = document.getElementById("pa-cnt-rem");
        const assocCnt = document.getElementById("pa-cnt-assoc");
        const mktCnt = document.getElementById("pa-cnt-mkt");
        if (remCnt && ws) remCnt.textContent = String(ws.calendar.activeRemindersCount || 0);
        if (assocCnt && ws) assocCnt.textContent = String(ws.associates.pendingIncomingCount || 0);
        if (mktCnt && ws) mktCnt.textContent = String(ws.marketplace.lowStockCount || 0);
      }

      async function loadAllPaData(tabHint) {
        if (!state.authToken) return;
        const currentUid = state.user && state.user.id;
        if (paState.activeUserId !== currentUid) {
          paState.activeUserId = currentUid;
          paState.overview = null;
          paState.associates = null;
          paState.marketplace = null;
        }
        const reqs = [fetch("/api/calendar-secretary/overview", { headers: hdrs(false) })];
        const needAssoc = tabHint === "associates" || !paState.associates;
        const needMkt = tabHint === "marketplace" || !paState.marketplace;
        if (needAssoc) reqs.push(fetch("/api/calendar-secretary/associates", { headers: hdrs(false) }));
        if (needMkt) reqs.push(fetch("/api/calendar-secretary/marketplace", { headers: hdrs(false) }));

        const resArr = await Promise.all(reqs);
        let idx = 0;
        if (resArr[idx] && resArr[idx].ok) {
          paState.overview = await resArr[idx].json();
          syncHeaderPill(paState.overview);
        }
        idx++;
        if (needAssoc) {
          if (resArr[idx] && resArr[idx].ok) paState.associates = await resArr[idx].json();
          idx++;
        }
        if (needMkt) {
          if (resArr[idx] && resArr[idx].ok) paState.marketplace = await resArr[idx].json();
        }
      }

      function renderPaChatPane() {
        const ov = paState.overview || { agentName: "My Secretary", messages: [], workspace: null, settings: {} };
        const ws = ov.workspace;
        const kpis = ws ? \`
          <div class="pa-kpi-row">
            <div class="pa-kpi-box"><span>Reminders</span><strong>\${ws.calendar.activeRemindersCount} active</strong></div>
            <div class="pa-kpi-box"><span>Associates</span><strong>\${ws.associates.totalCount} (\${ws.associates.pendingIncomingCount} req)</strong></div>
            <div class="pa-kpi-box"><span>Market Items</span><strong>\${ws.marketplace.totalProducts} (\${ws.marketplace.lowStockCount} low)</strong></div>
            <div class="pa-kpi-box"><span>Orders</span><strong>\${ws.marketplace.ordersCount} total</strong></div>
          </div>
        \` : "";

        const msgs = ov.messages || [];
        return \`
          \${kpis}
          <div class="pa-chat-feed" id="pa-chat-feed">
            \${msgs.map(m => {
              const isBot = m.sender !== "user";
              return \`
                <div class="sec-msg-bubble \${isBot ? 'from-secretary' : 'from-user'}">
                  \${isBot ? '<div style="font-size:0.65rem;font-weight:800;color:#0f766e;margin-bottom:3px;">👩‍💼 ' + escapeHtml(String(ov.agentName || 'MY SECRETARY').toUpperCase()) + '</div>' : ''}
                  <div>\${md(m.message)}</div>
                </div>
              \`;
            }).join("")}
          </div>
          <div class="sec-quick-prompts" style="margin-bottom: 0;">
            <button type="button" class="sec-quick-chip" data-pa-prompt="Brief my day">📋 Brief My Day</button>
            <button type="button" class="sec-quick-chip" data-pa-prompt="Suggest my open days">🟢 Open Days</button>
            <button type="button" class="sec-quick-chip" data-pa-prompt="Find associates in Ghana">🤝 Ghana Associates</button>
            <button type="button" class="sec-quick-chip" data-pa-prompt="Show partner requests">📩 Partner Requests</button>
            <button type="button" class="sec-quick-chip" data-pa-prompt="Check low stock">⚠️ Low Stock</button>
            <button type="button" class="sec-quick-chip" data-pa-prompt="Show my orders">📦 My Orders</button>
          </div>
          <form id="form-pa-chat" style="display: flex; gap: 8px; flex-wrap: wrap;">
            <input type="text" id="input-pa-chat" class="form-control" autocomplete="off" placeholder="Command your personal assistant: schedule, remind, connect with associate, list/restock product..." style="flex: 1 1 240px; height: 40px; font-size: 0.82rem;" />
            <button type="submit" class="btn-primary" id="btn-pa-send" style="background: linear-gradient(135deg, #0f766e, #059669); border: none; height: 40px; padding: 0 16px;">✨ Send</button>
            <button type="button" class="btn-secondary" id="btn-pa-clear" style="height: 40px; padding: 0 11px;" title="Reset your personal chat">🔄</button>
          </form>
        \`;
      }

      function renderPaOpenDaysPane() {
        const days = (paState.overview && paState.overview.openDays) || [];
        const s = (paState.overview && paState.overview.settings) || { workStartHour: 9, workEndHour: 17, defaultSlotMinutes: 45 };
        return \`
          <div style="font-size: 0.78rem; color: var(--text-muted);">
            Showing open slots inside your personal hours (<strong>\${s.workStartHour}:00–\${s.workEndHour}:00</strong>, <strong>\${s.defaultSlotMinutes}m</strong> slots). Adjust anytime in <strong>Parameters</strong>.
          </div>
          <div class="sec-open-days-grid">
            \${days.length ? days.map(d => \`
              <div class="sec-open-day-card \${d.availability === 'wide_open' ? 'wide-open' : 'light-day'}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>\${escapeHtml(d.label)}</strong>
                  <span style="font-size:0.64rem;font-weight:800;color:\${d.availability === 'wide_open' ? '#059669' : '#b45309'};">\${escapeHtml(d.availabilityLabel)}</span>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);">\${escapeHtml(d.date)} • \${d.appointmentCount} booked</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  \${(d.freeSlots || []).slice(0, 4).map(slot => \`
                    <button type="button" class="sec-slot-btn" data-sec-quick-book-date="\${escapeHtml(d.date)}" data-sec-quick-book-start="\${escapeHtml(slot.startTime)}" data-sec-quick-book-end="\${escapeHtml(slot.endTime)}">⚡ \${escapeHtml(slot.startTime)}</button>
                  \`).join("")}
                </div>
              </div>
            \`).join("") : '<div style="padding:20px;color:var(--text-muted);">No open slots available in the next 14 days.</div>'}
          </div>
        \`;
      }

      function renderPaRemindersPane() {
        const rems = (paState.overview && paState.overview.reminders) || [];
        return \`
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="font-size:0.88rem;">Your Private Reminders (\${rems.length})</strong>
            <button type="button" class="btn-primary" id="btn-pa-new-rem" style="padding:6px 12px;font-size:0.74rem;background:linear-gradient(135deg,#d97706,#b45309);border:none;">+ New Reminder</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            \${rems.length ? rems.map(r => \`
              <div class="sec-reminder-row prio-\${escapeHtml(r.priority || 'high')} \${r.status === 'completed' ? 'is-completed' : ''}">
                <div style="flex:1 1 200px;">
                  <strong style="font-size:0.83rem;">\${escapeHtml(r.title)}</strong>
                  <div style="font-size:0.71rem;color:var(--text-muted);">\${escapeHtml(r.reminderDate)} at \${escapeHtml(r.reminderTime)} • \${escapeHtml(String(r.priority || 'high').toUpperCase())} • \${escapeHtml(String(r.status || 'active').toUpperCase())}</div>
                </div>
                <div style="display:flex;gap:5px;">
                  \${r.status !== 'completed' ? \`
                    <button type="button" class="btn-primary" data-rem-complete="\${escapeHtml(r.id)}" style="padding:4px 8px;font-size:0.68rem;background:#059669;border:none;">✓ Done</button>
                    <button type="button" class="btn-secondary" data-rem-snooze="\${escapeHtml(r.id)}" style="padding:4px 8px;font-size:0.68rem;">⏰</button>
                  \` : ''}
                  <button type="button" class="btn-secondary" data-rem-delete="\${escapeHtml(r.id)}" style="padding:4px 8px;font-size:0.68rem;color:var(--rose);">✕</button>
                </div>
              </div>
            \`).join("") : '<div style="padding:18px;text-align:center;color:var(--text-muted);border:1px dashed var(--border-color);border-radius:10px;">No reminders yet.</div>'}
          </div>
        \`;
      }

      function renderPaAssociatesPane() {
        const data = paState.associates || { totalCount: 0, countries: [], associates: [], incomingRequests: [] };
        const pendingIn = (data.incomingRequests || []).filter(r => r.status === "pending");
        const q = (paState.assocSearch || "").trim().toLowerCase();
        const filtered = (data.associates || []).filter(v => !q ||
          (v.name || "").toLowerCase().includes(q) ||
          (v.company || "").toLowerCase().includes(q) ||
          (v.country || "").toLowerCase().includes(q) ||
          (v.type || "").toLowerCase().includes(q)
        );
        return \`
          \${pendingIn.length ? \`
            <div class="pa-form-box" style="border-color: rgba(245, 158, 11, 0.45); background: rgba(245, 158, 11, 0.08);">
              <strong style="font-size:0.84rem;color:#b45309;">📩 Pending Incoming Partner Requests (\${pendingIn.length})</strong>
              \${pendingIn.map(r => \`
                <div class="pa-item-card">
                  <div>
                    <strong style="font-size:0.82rem;">\${escapeHtml(r.senderName)}</strong>
                    <div style="font-size:0.71rem;color:var(--text-muted);">\${escapeHtml(r.senderCompany || r.senderRole)} — \${escapeHtml((r.message || '').slice(0, 90))}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn-primary" data-pa-pr-id="\${escapeHtml(r.id)}" data-pa-pr-decision="accepted" style="padding:5px 10px;font-size:0.7rem;background:#059669;border:none;">✓ Accept</button>
                    <button type="button" class="btn-secondary" data-pa-pr-id="\${escapeHtml(r.id)}" data-pa-pr-decision="denied" style="padding:5px 10px;font-size:0.7rem;color:#e11d48;">✕ Deny</button>
                  </div>
                </div>
              \`).join("")}
            </div>
          \` : ''}

          <form id="form-pa-add-associate" class="pa-form-box">
            <strong style="font-size:0.84rem;">➕ Add New Associate via Assistant</strong>
            <div class="pa-grid-2">
              <input type="text" id="pa-assoc-name" class="form-control" required placeholder="Full Name (e.g. Kwame Mensah)" />
              <input type="text" id="pa-assoc-company" class="form-control" required placeholder="Company (e.g. SolarGrid GH)" />
              <input type="text" id="pa-assoc-country" class="form-control" value="Ghana" placeholder="Country" />
              <input type="text" id="pa-assoc-type" class="form-control" value="Commercial Partner" placeholder="Category / Sector" />
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn-primary" style="padding:6px 14px;font-size:0.74rem;">➕ Add Associate</button>
            </div>
          </form>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:0.84rem;">Associates (\${filtered.length} / \${data.totalCount})</strong>
            <input type="text" id="pa-assoc-search" class="form-control" value="\${escapeHtml(paState.assocSearch || '')}" placeholder="Filter by country, name, sector..." style="max-width:250px;height:34px;font-size:0.76rem;" />
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            \${(data.countries || []).slice(0, 6).map(c => \`<button type="button" class="sec-quick-chip" data-pa-assoc-country="\${escapeHtml(c.country)}">🌍 \${escapeHtml(c.country)} (\${c.count})</button>\`).join("")}
            \${paState.assocSearch ? '<button type="button" class="sec-quick-chip" data-pa-assoc-country="">✕ Clear</button>' : ''}
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            \${filtered.slice(0, 12).map(v => \`
              <div class="pa-item-card">
                <div>
                  <strong style="font-size:0.83rem;">\${escapeHtml(v.name)}</strong>
                  <div style="font-size:0.71rem;color:var(--text-muted);">\${escapeHtml(v.company)} • \${escapeHtml(v.type)} • 🌍 \${escapeHtml(v.country || 'Ghana')}</div>
                </div>
                <button type="button" class="btn-primary" data-pa-connect-vendor="\${escapeHtml(v.id)}" style="padding:5px 10px;font-size:0.7rem;background:linear-gradient(135deg,#0f766e,#059669);border:none;">🤝 Connect</button>
              </div>
            \`).join("")}
          </div>
        \`;
      }

      function renderPaMarketplacePane() {
        const data = paState.marketplace || { store: null, products: [], orders: [], lowStockThreshold: 5, defaultCurrency: "USD", lowStockCount: 0 };
        return \`
          <div class="pa-kpi-row">
            <div class="pa-kpi-box"><span>Storefront</span><strong>\${escapeHtml(data.store ? data.store.name : 'Auto-Create')}</strong></div>
            <div class="pa-kpi-box"><span>Products</span><strong>\${data.products.length}</strong></div>
            <div class="pa-kpi-box"><span>Low Stock (≤\${data.lowStockThreshold})</span><strong style="color:\${data.lowStockCount > 0 ? '#e11d48' : '#059669'};">\${data.lowStockCount}</strong></div>
            <div class="pa-kpi-box"><span>Orders</span><strong>\${data.orders.length}</strong></div>
          </div>

          <form id="form-pa-add-product" class="pa-form-box">
            <strong style="font-size:0.84rem;">🛒 Quick-List Product in Your Store</strong>
            <div class="pa-grid-3">
              <input type="text" id="pa-prod-title" class="form-control" required placeholder="Product Title" />
              <input type="number" id="pa-prod-price" class="form-control" required min="1" step="0.01" placeholder="Price (\${escapeHtml(data.defaultCurrency)})" />
              <input type="number" id="pa-prod-stock" class="form-control" required min="0" value="25" placeholder="Stock Qty" />
            </div>
            <div class="pa-grid-2">
              <select id="pa-prod-market" class="form-control">
                <option value="retail">Retail Market</option>
                <option value="wholesale">Wholesale Market (MOQ 10)</option>
                <option value="both">Both Wholesale &amp; Retail</option>
              </select>
              <input type="text" id="pa-prod-cat" class="form-control" value="General Wares" placeholder="Category" />
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn-primary" style="padding:6px 14px;font-size:0.74rem;background:linear-gradient(135deg,#0f766e,#059669);border:none;">🚀 Publish Listing</button>
            </div>
          </form>

          <strong style="font-size:0.84rem;">Managed Inventory (\${data.products.length})</strong>
          <div style="display:flex;flex-direction:column;gap:8px;">
            \${data.products.length ? data.products.slice(0, 12).map(p => \`
              <div class="pa-item-card \${p.isLowStock ? 'is-low-stock' : ''}">
                <div style="flex:1 1 200px;">
                  <strong style="font-size:0.82rem;">\${escapeHtml(p.title)}</strong>
                  <div style="font-size:0.7rem;color:var(--text-muted);">
                    \${escapeHtml(p.currency)} \${p.price} • Stock: <strong>\${p.stockQty}</strong> • \${escapeHtml(String(p.marketType || 'retail').toUpperCase())} \${p.isLowStock ? '• ⚠️ LOW STOCK' : ''}
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <button type="button" class="btn-secondary" data-pa-restock-id="\${escapeHtml(p.id)}" data-pa-restock-next="\${p.stockQty + 15}" style="padding:4px 9px;font-size:0.7rem;">+15 Stock</button>
                  <button type="button" class="btn-secondary" data-pa-price-id="\${escapeHtml(p.id)}" data-pa-cur-price="\${p.price}" style="padding:4px 9px;font-size:0.7rem;">💲 Price</button>
                </div>
              </div>
            \`).join("") : '<div style="padding:16px;text-align:center;color:var(--text-muted);border:1px dashed var(--border-color);border-radius:10px;">No products listed yet — publish your first item above!</div>'}
          </div>

          <strong style="font-size:0.84rem;margin-top:4px;">Orders (\${data.orders.length})</strong>
          <div style="display:flex;flex-direction:column;gap:8px;">
            \${data.orders.length ? data.orders.slice(0, 8).map(o => \`
              <div class="pa-item-card">
                <div>
                  <strong style="font-size:0.81rem;">\${escapeHtml(o.id)} — \${escapeHtml(o.currency)} \${o.totalAmount}</strong>
                  <div style="font-size:0.7rem;color:var(--text-muted);">Buyer: \${escapeHtml(o.buyerName)}</div>
                </div>
                <select class="form-control" data-pa-order-status="\${escapeHtml(o.id)}" style="width:140px;height:32px;font-size:0.72rem;padding:2px 6px;">
                  \${['pending','confirmed','shipped','delivered','cancelled'].map(st => \`<option value="\${st}" \${o.status === st ? 'selected' : ''}>\${st.toUpperCase()}</option>\`).join("")}
                </select>
              </div>
            \`).join("") : '<div style="font-size:0.75rem;color:var(--text-muted);">No orders placed yet.</div>'}
          </div>
        \`;
      }

      function renderPaSettingsPane() {
        const s = (paState.overview && paState.overview.settings) || {
          assistantName: "My Secretary", tone: "executive", workStartHour: 9, workEndHour: 17,
          includeWeekends: false, defaultSlotMinutes: 45, defaultReminderLead: 30,
          autoRemindAppointments: true, autoFollowUpAssociates: true, marketAlertThreshold: 5,
          defaultCurrency: "USD", dailyBriefTime: "08:00 AM", focusAreas: ["calendar","associates","marketplace","contracts"], personaNotes: ""
        };
        const fSet = new Set(s.focusAreas || []);
        const focusItems = [
          { key: "calendar", label: "📅 Calendar" },
          { key: "associates", label: "🤝 Associates" },
          { key: "marketplace", label: "🛒 Marketplace" },
          { key: "contracts", label: "📄 Contracts" },
          { key: "internships", label: "🎓 Internships" },
          { key: "vc", label: "💡 VC Match" }
        ];
        return \`
          <form id="form-pa-settings" class="pa-form-box">
            <strong style="font-size:0.9rem;">⚙️ Personal AI Secretary Parameters (Saved Exclusively for You)</strong>
            <div class="pa-grid-2">
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Assistant Name</label>
                <input type="text" id="pa-set-name" class="form-control" value="\${escapeHtml(s.assistantName)}" required />
              </div>
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Communication Tone</label>
                <select id="pa-set-tone" class="form-control">
                  <option value="executive" \${s.tone === 'executive' ? 'selected' : ''}>Executive (Formal &amp; Strategic)</option>
                  <option value="friendly" \${s.tone === 'friendly' ? 'selected' : ''}>Friendly &amp; Warm</option>
                  <option value="concise" \${s.tone === 'concise' ? 'selected' : ''}>Concise &amp; Direct</option>
                  <option value="proactive" \${s.tone === 'proactive' ? 'selected' : ''}>Proactive Chief of Staff</option>
                </select>
              </div>
            </div>
            <div class="pa-grid-3">
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Workday Start (Hour)</label>
                <input type="number" id="pa-set-start-hr" class="form-control" min="5" max="16" value="\${s.workStartHour}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Workday End (Hour)</label>
                <input type="number" id="pa-set-end-hr" class="form-control" min="10" max="23" value="\${s.workEndHour}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Default Slot Length</label>
                <select id="pa-set-slot" class="form-control">
                  \${[15,30,45,60,90].map(m => \`<option value="\${m}" \${Number(s.defaultSlotMinutes) === m ? 'selected' : ''}>\${m} mins</option>\`).join("")}
                </select>
              </div>
            </div>
            <div class="pa-grid-3">
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Default Reminder Lead</label>
                <select id="pa-set-lead" class="form-control">
                  <option value="0" \${Number(s.defaultReminderLead) === 0 ? 'selected' : ''}>Exact time</option>
                  <option value="15" \${Number(s.defaultReminderLead) === 15 ? 'selected' : ''}>15 min before</option>
                  <option value="30" \${Number(s.defaultReminderLead) === 30 ? 'selected' : ''}>30 min before</option>
                  <option value="60" \${Number(s.defaultReminderLead) === 60 ? 'selected' : ''}>1 hour before</option>
                  <option value="1440" \${Number(s.defaultReminderLead) === 1440 ? 'selected' : ''}>1 day before</option>
                </select>
              </div>
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Low-Stock Alert Threshold</label>
                <input type="number" id="pa-set-lowstock" class="form-control" min="1" max="500" value="\${s.marketAlertThreshold}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Default Currency</label>
                <select id="pa-set-currency" class="form-control">
                  \${['USD','GHS','EUR','GBP','NGN'].map(c => \`<option value="\${c}" \${s.defaultCurrency === c ? 'selected' : ''}>\${c}</option>\`).join("")}
                </select>
              </div>
            </div>
            <div class="pa-grid-2">
              <div class="form-group" style="margin:0;">
                <label style="font-size:0.72rem;">Daily Briefing Time</label>
                <input type="text" id="pa-set-brief-time" class="form-control" value="\${escapeHtml(s.dailyBriefTime || '08:00 AM')}" />
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;justify-content:center;font-size:0.75rem;">
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="pa-set-weekends" \${s.includeWeekends ? 'checked' : ''} /> Include weekends in open-day suggestions</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="pa-set-auto-rem" \${s.autoRemindAppointments ? 'checked' : ''} /> Auto-set reminder for booked meetings</label>
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="pa-set-auto-assoc" \${s.autoFollowUpAssociates ? 'checked' : ''} /> Auto-schedule 3-day follow-up on partner requests</label>
              </div>
            </div>
            <div class="form-group" style="margin:0;">
              <label style="font-size:0.72rem;">Focus Areas</label>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                \${focusItems.map(it => \`<label class="pa-focus-chip"><input type="checkbox" data-pa-focus="\${it.key}" \${fSet.has(it.key) ? 'checked' : ''} /> \${it.label}</label>\`).join("")}
              </div>
            </div>
            <div class="form-group" style="margin:0;">
              <label style="font-size:0.72rem;">Custom Personal Instructions</label>
              <textarea id="pa-set-notes" class="form-control" rows="2" placeholder="e.g. Always prioritize Accra wholesale buyers and morning partner syncs...">\${escapeHtml(s.personaNotes || '')}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn-primary" style="background:linear-gradient(135deg,#0f766e,#059669);border:none;padding:8px 18px;">💾 Save Personal Parameters</button>
            </div>
          </form>
        \`;
      }

      function renderPaActiveTab() {
        const body = document.getElementById("pa-drawer-body");
        if (!body) return;
        document.querySelectorAll("[data-pa-tab]").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.paTab === paState.activeTab);
        });
        if (paState.activeTab === "open-days") body.innerHTML = renderPaOpenDaysPane();
        else if (paState.activeTab === "reminders") body.innerHTML = renderPaRemindersPane();
        else if (paState.activeTab === "associates") body.innerHTML = renderPaAssociatesPane();
        else if (paState.activeTab === "marketplace") body.innerHTML = renderPaMarketplacePane();
        else if (paState.activeTab === "settings") body.innerHTML = renderPaSettingsPane();
        else body.innerHTML = renderPaChatPane();

        if (paState.activeTab === "chat") {
          const feed = document.getElementById("pa-chat-feed");
          if (feed) feed.scrollTop = feed.scrollHeight;
        }
        bindPaBodyEvents();
      }

      function bindPaBodyEvents() {
        const body = document.getElementById("pa-drawer-body");
        if (!body) return;

        body.querySelector("#form-pa-chat")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const inp = body.querySelector("#input-pa-chat");
          if (!inp || !inp.value.trim()) return;
          const text = inp.value.trim();
          inp.value = "";
          const sendBtn = body.querySelector("#btn-pa-send");
          if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "Working..."; }
          try {
            const res = await fetch("/api/calendar-secretary/chat", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Assistant error");
            await loadAllPaData(data.mutated || "chat");
            if (typeof window.refreshCalendarSecretary === "function") window.refreshCalendarSecretary(Boolean(data.createdAppointment));
            if (data.mutated === "associates" && typeof api !== "undefined" && api.syncFromBackend) api.syncFromBackend().catch(() => {});
            renderPaActiveTab();
          } catch (err) {
            showToast(err.message, "error");
            if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = "✨ Send"; }
          }
        });

        body.querySelector("#btn-pa-clear")?.addEventListener("click", async () => {
          await fetch("/api/calendar-secretary/clear", { method: "POST", headers: hdrs(false) }).catch(() => {});
          await loadAllPaData("chat");
          renderPaActiveTab();
          if (typeof window.refreshCalendarSecretary === "function") window.refreshCalendarSecretary(false);
        });

        body.querySelector("#btn-pa-new-rem")?.addEventListener("click", () => {
          document.getElementById("btn-open-new-reminder")?.click();
        });

        body.querySelectorAll("[data-pa-prompt]").forEach(btn => {
          btn.addEventListener("click", () => {
            const inp = body.querySelector("#input-pa-chat");
            if (inp) {
              inp.value = btn.dataset.paPrompt;
              body.querySelector("#form-pa-chat")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
            }
          });
        });

        body.querySelector("#form-pa-add-associate")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const payload = {
            action: "add_associate",
            name: body.querySelector("#pa-assoc-name")?.value.trim(),
            company: body.querySelector("#pa-assoc-company")?.value.trim(),
            country: body.querySelector("#pa-assoc-country")?.value.trim() || "Ghana",
            type: body.querySelector("#pa-assoc-type")?.value.trim() || "Commercial Partner"
          };
          const res = await fetch("/api/calendar-secretary/action", { method: "POST", headers: hdrs(true), body: JSON.stringify(payload) });
          const data = await res.json();
          if (!res.ok) { showToast(data.error || "Could not add associate", "error"); return; }
          showToast("✅ " + data.message, "success");
          await loadAllPaData("associates");
          renderPaActiveTab();
        });

        body.querySelector("#pa-assoc-search")?.addEventListener("input", (e) => {
          paState.assocSearch = e.target.value;
          renderPaActiveTab();
          const next = document.getElementById("pa-assoc-search");
          if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
        });

        body.querySelectorAll("[data-pa-assoc-country]").forEach(btn => {
          btn.addEventListener("click", () => {
            paState.assocSearch = btn.dataset.paAssocCountry;
            renderPaActiveTab();
          });
        });

        body.querySelectorAll("[data-pa-connect-vendor]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const res = await fetch("/api/calendar-secretary/action", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ action: "send_partner_request", vendorId: btn.dataset.paConnectVendor })
            });
            const data = await res.json();
            if (!res.ok) { showToast(data.error || "Request failed", "error"); return; }
            showToast("🤝 " + data.message, "success");
            await loadAllPaData("associates");
            renderPaActiveTab();
          });
        });

        body.querySelectorAll("[data-pa-pr-id]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const res = await fetch("/api/calendar-secretary/action", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ action: "respond_partner_request", requestId: btn.dataset.paPrId, decision: btn.dataset.paPrDecision })
            });
            const data = await res.json();
            if (!res.ok) { showToast(data.error || "Could not update request", "error"); return; }
            showToast("✅ " + data.message, "success");
            await loadAllPaData("associates");
            renderPaActiveTab();
          });
        });

        body.querySelector("#form-pa-add-product")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const payload = {
            action: "create_product",
            title: body.querySelector("#pa-prod-title")?.value.trim(),
            price: Number(body.querySelector("#pa-prod-price")?.value || 0),
            stockQty: Number(body.querySelector("#pa-prod-stock")?.value || 0),
            marketType: body.querySelector("#pa-prod-market")?.value || "retail",
            category: body.querySelector("#pa-prod-cat")?.value.trim() || "General Wares"
          };
          const res = await fetch("/api/calendar-secretary/action", { method: "POST", headers: hdrs(true), body: JSON.stringify(payload) });
          const data = await res.json();
          if (!res.ok) { showToast(data.error || "Could not list product", "error"); return; }
          showToast("🛒 " + data.message, "success");
          await loadAllPaData("marketplace");
          renderPaActiveTab();
        });

        body.querySelectorAll("[data-pa-restock-id]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const res = await fetch("/api/calendar-secretary/action", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ action: "update_product", productId: btn.dataset.paRestockId, stockQty: Number(btn.dataset.paRestockNext) })
            });
            const data = await res.json();
            if (!res.ok) { showToast(data.error || "Restock failed", "error"); return; }
            showToast("📦 " + data.message, "success");
            await loadAllPaData("marketplace");
            renderPaActiveTab();
          });
        });

        body.querySelectorAll("[data-pa-price-id]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const nextVal = prompt("Enter new price:", btn.dataset.paCurPrice);
            if (nextVal === null || !nextVal.trim() || isNaN(Number(nextVal))) return;
            const res = await fetch("/api/calendar-secretary/action", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ action: "update_product", productId: btn.dataset.paPriceId, price: Number(nextVal) })
            });
            const data = await res.json();
            if (!res.ok) { showToast(data.error || "Price update failed", "error"); return; }
            showToast("💲 " + data.message, "success");
            await loadAllPaData("marketplace");
            renderPaActiveTab();
          });
        });

        body.querySelectorAll("[data-pa-order-status]").forEach(sel => {
          sel.addEventListener("change", async () => {
            const res = await fetch("/api/calendar-secretary/action", {
              method: "POST", headers: hdrs(true), body: JSON.stringify({ action: "update_order_status", orderId: sel.dataset.paOrderStatus, status: sel.value })
            });
            const data = await res.json();
            if (!res.ok) { showToast(data.error || "Order update failed", "error"); return; }
            showToast("📦 " + data.message, "success");
            await loadAllPaData("marketplace");
            renderPaActiveTab();
          });
        });

        body.querySelector("#form-pa-settings")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const focusAreas = [...body.querySelectorAll("[data-pa-focus]:checked")].map(el => el.dataset.paFocus);
          const payload = {
            assistantName: body.querySelector("#pa-set-name")?.value.trim() || "My Secretary",
            tone: body.querySelector("#pa-set-tone")?.value || "executive",
            workStartHour: Number(body.querySelector("#pa-set-start-hr")?.value || 9),
            workEndHour: Number(body.querySelector("#pa-set-end-hr")?.value || 17),
            defaultSlotMinutes: Number(body.querySelector("#pa-set-slot")?.value || 45),
            defaultReminderLead: Number(body.querySelector("#pa-set-lead")?.value || 30),
            marketAlertThreshold: Number(body.querySelector("#pa-set-lowstock")?.value || 5),
            defaultCurrency: body.querySelector("#pa-set-currency")?.value || "USD",
            dailyBriefTime: body.querySelector("#pa-set-brief-time")?.value.trim() || "08:00 AM",
            includeWeekends: Boolean(body.querySelector("#pa-set-weekends")?.checked),
            autoRemindAppointments: Boolean(body.querySelector("#pa-set-auto-rem")?.checked),
            autoFollowUpAssociates: Boolean(body.querySelector("#pa-set-auto-assoc")?.checked),
            focusAreas,
            personaNotes: body.querySelector("#pa-set-notes")?.value.trim() || ""
          };
          const res = await fetch("/api/calendar-secretary/settings", {
            method: "PUT", headers: hdrs(true), body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) { showToast(data.error || "Could not save settings", "error"); return; }
          showToast("⚙️ " + data.message, "success");
          await loadAllPaData("settings");
          if (typeof window.refreshCalendarSecretary === "function") window.refreshCalendarSecretary(false);
          renderPaActiveTab();
        });
      }

      async function openPersonalAssistant(tabName) {
        if (!state.authToken) {
          showToast("Please sign in to launch your personal AI Secretary.", "warning");
          if (typeof openModal === "function") openModal("modal-auth");
          return;
        }
        paState.activeTab = tabName || "chat";
        openModal("modal-personal-secretary");
        await loadAllPaData(paState.activeTab).catch(() => {});
        renderPaActiveTab();
      }

      document.getElementById("btn-header-personal-assistant")?.addEventListener("click", () => openPersonalAssistant("chat"));
      document.querySelectorAll("[data-pa-tab]").forEach(btn => {
        btn.addEventListener("click", async () => {
          paState.activeTab = btn.dataset.paTab;
          await loadAllPaData(paState.activeTab).catch(() => {});
          renderPaActiveTab();
        });
      });
      document.addEventListener("click", (e) => {
        const jumpBtn = e.target.closest("[data-open-pa-tab]");
        if (jumpBtn) {
          openPersonalAssistant(jumpBtn.dataset.openPaTab);
        }
      });

      // Keep personal assistant badge synced when signed in
      setInterval(() => {
        if (state.authToken && state.user && state.user.id !== paState.activeUserId) {
          loadAllPaData("chat").then(() => {
            const modal = document.getElementById("modal-personal-secretary");
            if (modal && modal.classList.contains("open")) renderPaActiveTab();
          }).catch(() => {});
        }
      }, 2500);

      // Initial background sync once session exists
      setTimeout(() => {
        if (state.authToken) loadAllPaData("chat").catch(() => {});
      }, 1500);

      window.openPersonalAssistant = openPersonalAssistant;
      window.refreshPersonalAssistant = async function () {
        if (!state.authToken) return;
        await loadAllPaData(paState.activeTab).catch(() => {});
        const modal = document.getElementById("modal-personal-secretary");
        if (modal && modal.classList.contains("open")) renderPaActiveTab();
      };
    })();
`;

if (!html.includes(JS_MARKER)) {
  const scriptClose = html.lastIndexOf('</script>');
  if (scriptClose === -1) throw new Error('Could not find </script>');
  html = html.slice(0, scriptClose) + jsEngine + '\n  ' + html.slice(scriptClose);
  console.log('✓ Injected Global Personal Assistant Controller JS');
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('=== DONE: Personal AI Secretary expanded globally per user! ===');
