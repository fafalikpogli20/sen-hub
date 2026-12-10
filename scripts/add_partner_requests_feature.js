const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== IMPLEMENTING PARTNER ADD REQUESTS & NOTIFICATION BAR ===');

// ---------------------------------------------------------------------------
// 1. Inject CSS for Partner Request Notification Bar, Modal & Card States
// ---------------------------------------------------------------------------
const partnerReqCss = `
    /* ==========================================================================
       PARTNER REQUEST NOTIFICATION BAR & INBOX UI
       ========================================================================== */
    .partner-notif-bar {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 10px 24px;
      background: linear-gradient(90deg, rgba(15, 118, 110, 0.11) 0%, rgba(255, 255, 255, 0.92) 48%, rgba(20, 184, 166, 0.08) 100%);
      border-bottom: 1.5px solid rgba(15, 118, 110, 0.25);
      border-left: 4px solid var(--primary);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      position: relative;
      z-index: 28;
      animation: pbarSlideDown 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      flex-wrap: wrap;
    }

    [data-theme="dark"] .partner-notif-bar {
      background: linear-gradient(90deg, rgba(15, 118, 110, 0.24) 0%, rgba(15, 23, 42, 0.94) 52%, rgba(20, 184, 166, 0.14) 100%);
      border-bottom-color: rgba(20, 184, 166, 0.35);
    }

    .partner-notif-bar.visible {
      display: flex;
    }

    @keyframes pbarSlideDown {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .pbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1 1 320px;
    }

    .pbar-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--primary);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(15, 118, 110, 0.3);
    }

    .pbar-pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #5eead4;
      animation: notifPulse 1.6s infinite ease-in-out;
    }

    .pbar-avatar {
      width: 34px;
      height: 34px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(15, 118, 110, 0.25);
    }

    .pbar-copy {
      min-width: 0;
      flex: 1;
    }

    .pbar-headline {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .pbar-submsg {
      font-size: 0.74rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 620px;
    }

    .pbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }

    .btn-partner-accept {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 14px;
      border-radius: var(--radius-md);
      border: none;
      background: #059669;
      color: #fff;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 3px 10px rgba(5, 150, 105, 0.28);
      transition: transform 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
    }

    .btn-partner-accept:hover {
      background: #047857;
      transform: translateY(-1px);
      box-shadow: 0 5px 14px rgba(5, 150, 105, 0.36);
    }

    .btn-partner-deny {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 13px;
      border-radius: var(--radius-md);
      border: 1px solid rgba(225, 29, 72, 0.35);
      background: rgba(225, 29, 72, 0.08);
      color: var(--rose);
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.14s ease, background 0.14s ease;
    }

    .btn-partner-deny:hover {
      background: rgba(225, 29, 72, 0.16);
      transform: translateY(-1px);
    }

    .pbar-pager {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      padding: 2px 6px;
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--text-muted);
    }

    .pbar-pager-btn {
      border: none;
      background: transparent;
      color: var(--text-main);
      font-weight: 800;
      cursor: pointer;
      padding: 1px 5px;
      border-radius: 999px;
      font-size: 0.78rem;
    }

    .pbar-pager-btn:hover {
      background: var(--bg-subtle);
      color: var(--primary);
    }

    .pbar-manage-btn {
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-main);
      font-size: 0.72rem;
      font-weight: 700;
      padding: 6px 10px;
      border-radius: var(--radius-md);
      cursor: pointer;
    }

    .pbar-manage-btn:hover {
      border-color: var(--primary);
      color: var(--primary);
    }

    .pbar-close-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      padding: 4px 6px;
      border-radius: var(--radius-sm);
    }

    .pbar-close-btn:hover {
      background: var(--bg-subtle);
      color: var(--text-main);
    }

    /* Partner Request Cards inside Modal & Notification Flyout */
    .preq-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 14px;
      border-radius: var(--radius-lg);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      transition: border-color 0.16s ease;
    }

    .preq-card.is-pending {
      border-color: rgba(15, 118, 110, 0.35);
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.05) 0%, var(--bg-surface) 100%);
    }

    .preq-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .preq-status-pill.pending {
      background: rgba(217, 119, 6, 0.14);
      color: #d97706;
    }

    .preq-status-pill.accepted {
      background: rgba(5, 150, 105, 0.14);
      color: #059669;
    }

    .preq-status-pill.denied {
      background: rgba(225, 29, 72, 0.12);
      color: var(--rose);
    }

    .notif-partner-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      flex-wrap: wrap;
    }

    .notif-partner-actions .btn-partner-accept,
    .notif-partner-actions .btn-partner-deny {
      padding: 4px 10px;
      font-size: 0.71rem;
    }

    body.mode-mobile .partner-notif-bar,
    @media (max-width: 768px) {
      .partner-notif-bar {
        padding: 10px 12px;
        gap: 10px;
      }
      .pbar-submsg {
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .pbar-actions {
        width: 100%;
        justify-content: flex-start;
      }
    }
`;

// Fix CSS media nesting cleanly (never nest selector before @media)
const cleanPartnerReqCss = partnerReqCss.replace(
`    body.mode-mobile .partner-notif-bar,
    @media (max-width: 768px) {
      .partner-notif-bar {
        padding: 10px 12px;
        gap: 10px;
      }
      .pbar-submsg {
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .pbar-actions {
        width: 100%;
        justify-content: flex-start;
      }
    }`,
`    body.mode-mobile .partner-notif-bar {
      padding: 10px 12px;
      gap: 8px;
    }

    body.mode-mobile .partner-notif-bar .pbar-submsg {
      white-space: normal;
    }

    body.mode-mobile .partner-notif-bar .pbar-actions {
      width: 100%;
      justify-content: flex-start;
    }

    @media (max-width: 768px) {
      .partner-notif-bar {
        padding: 10px 12px;
        gap: 8px;
      }
      .partner-notif-bar .pbar-submsg {
        white-space: normal;
      }
      .partner-notif-bar .pbar-actions {
        width: 100%;
        justify-content: flex-start;
      }
    }`
);

if (!html.includes('.partner-notif-bar')) {
  const styleIdx = html.indexOf('  </style>');
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + cleanPartnerReqCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected Partner Request Notification Bar CSS');
}

// ---------------------------------------------------------------------------
// 2. Inject Live Partner Request Notification Bar directly below </header>
// ---------------------------------------------------------------------------
const headerEndAnchor = `          </div>
        </header>

        <!-- ====================================================================
             CLICKABLE TOP DASHBOARD TAB RIBBON & BREADCRUMBS`;

const partnerNotifBarHtml = `          </div>
        </header>

        <!-- ====================================================================
             LIVE PARTNER REQUEST NOTIFICATION BAR (Accept / Deny Inline)
             ==================================================================== -->
        <div class="partner-notif-bar" id="partner-request-notif-bar" role="region" aria-label="Incoming Partner Requests">
          <div class="pbar-left">
            <span class="pbar-pill">
              <span class="pbar-pulse-dot"></span>
              <span>Partner Request</span>
            </span>
            <div class="pbar-avatar" id="pbar-sender-avatar">JM</div>
            <div class="pbar-copy">
              <div class="pbar-headline">
                <strong id="pbar-sender-name">Partner Name</strong>
                <span style="font-size: 0.74rem; font-weight: 600; color: var(--primary);" id="pbar-sender-company">Company</span>
                <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 500;">wants to add you as a SEN partner</span>
              </div>
              <div class="pbar-submsg" id="pbar-message">"Requesting partnership connection on SEN."</div>
            </div>
          </div>
          <div class="pbar-actions">
            <div class="pbar-pager" id="pbar-pager" style="display: none;">
              <button type="button" class="pbar-pager-btn" id="pbar-prev-btn" title="Previous request">&lsaquo;</button>
              <span id="pbar-pager-label">1 / 2</span>
              <button type="button" class="pbar-pager-btn" id="pbar-next-btn" title="Next request">&rsaquo;</button>
            </div>
            <button type="button" class="btn-partner-accept" id="pbar-btn-accept">
              <span>✓ Accept</span>
            </button>
            <button type="button" class="btn-partner-deny" id="pbar-btn-deny">
              <span>✕ Deny</span>
            </button>
            <button type="button" class="pbar-manage-btn" id="pbar-btn-manage">All Requests</button>
            <button type="button" class="pbar-close-btn" id="pbar-btn-close" title="Hide bar (still available in Notifications)">&times;</button>
          </div>
        </div>

        <!-- ====================================================================
             CLICKABLE TOP DASHBOARD TAB RIBBON & BREADCRUMBS`;

if (!html.includes('id="partner-request-notif-bar"')) {
  if (!html.includes(headerEndAnchor)) throw new Error('Could not find headerEndAnchor');
  html = html.replace(headerEndAnchor, partnerNotifBarHtml);
  console.log('[✓] Added Live Partner Request Notification Bar below header');
}

// ---------------------------------------------------------------------------
// 3. Add "Partners" Filter Pill to Notification Center Flyout
// ---------------------------------------------------------------------------
const notifPillsAnchor = `<button class="notif-filter-pill" data-notif-filter="unread" type="button">Unread (<span id="notif-tab-unread-count">3</span>)</button>`;
const notifPillsUpdated = `<button class="notif-filter-pill" data-notif-filter="unread" type="button">Unread (<span id="notif-tab-unread-count">3</span>)</button>
                  <button class="notif-filter-pill" data-notif-filter="partners" type="button">🤝 Partners (<span id="notif-tab-partners-count">0</span>)</button>`;

if (!html.includes('data-notif-filter="partners"')) {
  if (!html.includes(notifPillsAnchor)) throw new Error('Could not find notifPillsAnchor');
  html = html.replace(notifPillsAnchor, notifPillsUpdated);
  console.log('[✓] Added Partners filter tab to Notification Flyout');
}

// ---------------------------------------------------------------------------
// 4. Add "Partner Requests" Button in Directory Header
// ---------------------------------------------------------------------------
const dirHeaderAnchor = `              <button class="btn-primary" id="btn-directory-add-contact" type="button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                <span>Add Vendor Contact</span>
              </button>`;

const dirHeaderUpdated = `              <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                <button class="btn-secondary" id="btn-open-partner-requests" type="button" style="display: inline-flex; align-items: center; gap: 7px; font-weight: 700; border-color: rgba(15, 118, 110, 0.35); color: var(--primary);">
                  <span>🤝 Partner Requests</span>
                  <span id="dir-partner-req-badge" style="display: none; background: var(--primary); color: #fff; font-size: 0.68rem; font-weight: 800; padding: 1px 7px; border-radius: 999px;">0</span>
                </button>
                <button class="btn-primary" id="btn-directory-add-contact" type="button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                  <span>Add Vendor Contact</span>
                </button>
              </div>`;

if (!html.includes('id="btn-open-partner-requests"')) {
  if (!html.includes(dirHeaderAnchor)) throw new Error('Could not find dirHeaderAnchor');
  html = html.replace(dirHeaderAnchor, dirHeaderUpdated);
  console.log('[✓] Added Partner Requests button in Directory header');
}

// ---------------------------------------------------------------------------
// 5. Add Partner Requests Modal (#modal-partner-request) right after modal-add-contact
// ---------------------------------------------------------------------------
const addContactModalEndAnchor = `        <div class="modal-footer">
          <button class="btn-secondary" type="button" data-close-modal="modal-add-contact">Cancel</button>
          <button class="btn-primary" type="submit">Save Partner Profile</button>
        </div>
      </form>
    </div>
  </div>`;

const partnerRequestModalHtml = addContactModalEndAnchor + `

  <!-- Partner Requests & Add Partner Request Modal -->
  <div class="modal-backdrop" id="modal-partner-request">
    <div class="modal-card" style="max-width: 580px;">
      <div class="modal-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: var(--radius-md); background: var(--primary-soft); color: var(--primary); display: grid; place-items: center; font-size: 1.05rem;">🤝</div>
          <div>
            <h3 style="font-size: 1.08rem; font-weight: 800; margin: 0;">Partner Add Requests</h3>
            <p style="font-size: 0.74rem; color: var(--text-muted); margin: 0;">Send partner requests or accept &amp; deny incoming invitations</p>
          </div>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-partner-request">&times;</button>
      </div>

      <!-- Modal Sub-Tab Switcher -->
      <div style="padding: 12px 20px 0; display: flex; gap: 8px; border-bottom: 1px solid var(--border-color); background: var(--bg-subtle);">
        <button type="button" class="c-view-pill active" id="preq-tab-btn-inbox" data-preq-tab="inbox" style="margin-bottom: 10px;">
          <span>📥 Incoming &amp; Sent</span>
          <span id="preq-modal-pending-pill" style="display: none; margin-left: 5px; background: var(--primary); color: #fff; font-size: 0.65rem; font-weight: 800; padding: 1px 6px; border-radius: 999px;">0</span>
        </button>
        <button type="button" class="c-view-pill" id="preq-tab-btn-send" data-preq-tab="send" style="margin-bottom: 10px;">
          <span>✉️ Send Partner Request</span>
        </button>
      </div>

      <!-- Panel 1: Incoming & Sent Queue -->
      <div class="modal-body" id="preq-panel-inbox" style="max-height: 62vh; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;">
        <div>
          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: var(--primary); margin-bottom: 8px;">
            Incoming Partner Requests (Action Required)
          </div>
          <div id="preq-incoming-list" style="display: flex; flex-direction: column; gap: 10px;"></div>
        </div>

        <div>
          <div style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); margin-bottom: 8px;">
            Sent Requests &amp; Partnership History
          </div>
          <div id="preq-outgoing-list" style="display: flex; flex-direction: column; gap: 10px;"></div>
        </div>
      </div>

      <!-- Panel 2: Send New Partner Request Form -->
      <form id="form-send-partner-request" style="display: none;">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="form-group">
            <label for="preq-target-select">Select SEN Member or Directory Partner *</label>
            <select class="form-control" id="preq-target-select" required>
              <option value="">-- Choose a partner or member --</option>
            </select>
          </div>
          <div class="form-group">
            <label for="preq-message-input">Partnership Invitation Note</label>
            <textarea class="form-control" id="preq-message-input" rows="3" placeholder="Introduce your collaboration goal, deal scope, or why you would like to connect as partners..."></textarea>
          </div>
          <div style="font-size: 0.74rem; color: var(--text-muted); background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 10px 12px;">
            🔔 The recipient will immediately see your request in their <strong>Partner Request Notification Bar</strong> and Notification Center, where they can <strong>Accept</strong> or <strong>Deny</strong>.
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" type="button" data-close-modal="modal-partner-request">Cancel</button>
          <button class="btn-primary" type="submit" id="btn-submit-partner-request">
            <span>🤝 Send Partner Request</span>
          </button>
        </div>
      </form>
    </div>
  </div>`;

if (!html.includes('id="modal-partner-request"')) {
  if (!html.includes(addContactModalEndAnchor)) throw new Error('Could not find addContactModalEndAnchor');
  html = html.replace(addContactModalEndAnchor, partnerRequestModalHtml);
  console.log('[✓] Added Partner Requests Modal markup');
}

// ---------------------------------------------------------------------------
// 6. Add state fields for partnerRequests & senUsers
// ---------------------------------------------------------------------------
const stateAnchor = `      notifications: [],
      notifFilter: "all",
      notifFlyoutOpen: false,`;

const stateUpdated = `      notifications: [],
      notifFilter: "all",
      notifFlyoutOpen: false,
      partnerRequests: { incoming: [], outgoing: [], all: [] },
      senUsers: [],
      partnerBarIndex: 0,
      partnerBarDismissed: false,`;

if (!html.includes('partnerRequests: {')) {
  if (!html.includes(stateAnchor)) throw new Error('Could not find stateAnchor');
  html = html.replace(stateAnchor, stateUpdated);
  console.log('[✓] Extended app state with partnerRequests and senUsers');
}

// ---------------------------------------------------------------------------
// 7. Upgrade updateNotificationUI & renderNotifications to include Partner Requests
// ---------------------------------------------------------------------------
const oldNotifUiBlock = `      const notifs = state.notifications || [];
      const unreadCount = notifs.filter(n => n.unread).length;

      if (badge) {
        badge.textContent = unreadCount > 9 ? "9+" : unreadCount;
        badge.style.display = unreadCount > 0 ? "flex" : "none";
      }

      if (unreadCountPill) {
        unreadCountPill.textContent = \`\${unreadCount} new\`;
        unreadCountPill.style.display = unreadCount > 0 ? "inline-block" : "none";
      }

      if (allCountSpan) allCountSpan.textContent = notifs.length;
      if (unreadCountSpan) unreadCountSpan.textContent = unreadCount;
    }

    function renderNotifications() {
      const stream = document.getElementById("notif-items-stream");
      if (!stream) return;

      updateNotificationUI();

      const notifs = state.notifications || [];
      const filter = state.notifFilter || "all";

      let filtered = notifs;
      if (filter === "unread") {
        filtered = notifs.filter(n => n.unread);
      } else if (filter === "deals") {
        filtered = notifs.filter(n => n.type === "deals");
      } else if (filter === "discussions") {
        filtered = notifs.filter(n => n.type === "discussions");
      }

      if (!filtered.length) {
        stream.innerHTML = \`
          <div style="padding: 36px 20px; text-align: center; color: var(--text-muted);">
            <div style="font-size: 1.8rem; margin-bottom: 8px;">🎉</div>
            <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin-bottom: 4px;">All caught up!</div>
            <div style="font-size: 0.75rem;">No notifications in this category.</div>
          </div>
        \`;
        return;
      }

      stream.innerHTML = filtered.map(n => \`
        <div class="notif-item \${n.unread ? 'unread' : ''}" data-notif-id="\${escapeHtml(n.id)}">
          <div class="notif-icon-badge" style="background: \${n.badgeBg || 'var(--primary-soft)'}; color: \${n.badgeColor || 'var(--primary)'};">
            \${n.icon || '🔔'}
          </div>
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 3px;">
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${escapeHtml(n.title)}</span>
              <span style="font-size: 0.68rem; color: var(--text-subtle); flex-shrink: 0;">\${escapeHtml(n.time)}</span>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 6px;">
              \${escapeHtml(n.body)}
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 0.68rem; font-weight: 700; color: \${n.badgeColor || 'var(--primary)'}; text-transform: uppercase; letter-spacing: 0.04em;">\${escapeHtml(n.category || 'Notification')}</span>
              <button type="button" class="btn-dismiss-notif" data-dismiss-id="\${escapeHtml(n.id)}" title="Dismiss notification" style="border: none; background: transparent; color: var(--text-subtle); font-size: 0.75rem; cursor: pointer; padding: 2px 4px; border-radius: 4px;">✕</button>
            </div>
          </div>
        </div>
      \`).join("");
    }`;

const newNotifUiBlock = `      const notifs = state.notifications || [];
      const pendingPartnerReqs = ((state.partnerRequests && state.partnerRequests.incoming) || []).filter(r => r.status === "pending");
      const unreadCount = notifs.filter(n => n.unread).length + pendingPartnerReqs.length;

      if (badge) {
        badge.textContent = unreadCount > 9 ? "9+" : unreadCount;
        badge.style.display = unreadCount > 0 ? "flex" : "none";
      }

      if (unreadCountPill) {
        unreadCountPill.textContent = \`\${unreadCount} new\`;
        unreadCountPill.style.display = unreadCount > 0 ? "inline-block" : "none";
      }

      if (allCountSpan) allCountSpan.textContent = notifs.length + pendingPartnerReqs.length;
      if (unreadCountSpan) unreadCountSpan.textContent = unreadCount;

      const partnersCountSpan = document.getElementById("notif-tab-partners-count");
      if (partnersCountSpan) partnersCountSpan.textContent = pendingPartnerReqs.length;
    }

    function renderNotifications() {
      const stream = document.getElementById("notif-items-stream");
      if (!stream) return;

      updateNotificationUI();

      const notifs = state.notifications || [];
      const incomingReqs = (state.partnerRequests && state.partnerRequests.incoming) || [];
      const pendingPartnerReqs = incomingReqs.filter(r => r.status === "pending");
      const filter = state.notifFilter || "all";

      let partnerCardsHtml = "";
      if (filter === "all" || filter === "unread" || filter === "partners") {
        const displayReqs = filter === "partners" ? incomingReqs : pendingPartnerReqs;
        partnerCardsHtml = displayReqs.map(r => \`
          <div class="notif-item \${r.status === 'pending' ? 'unread' : ''}" data-partner-req-notif="\${escapeHtml(r.id)}" style="cursor: default;">
            <div class="notif-icon-badge" style="background: rgba(15, 118, 110, 0.14); color: var(--primary); font-weight: 800;">
              🤝
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 3px;">
                <span style="font-size: 0.82rem; font-weight: 800; color: var(--text-main);">Partner Request: \${escapeHtml(r.senderName)}</span>
                <span class="preq-status-pill \${escapeHtml(r.status)}" style="font-size: 0.62rem; padding: 1px 6px;">\${escapeHtml(r.status)}</span>
              </div>
              <div style="font-size: 0.72rem; color: var(--primary); font-weight: 700; margin-bottom: 3px;">
                \${escapeHtml(r.senderCompany || r.senderRole || 'SEN Member')}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4;">
                \${escapeHtml(r.message || 'Wants to connect as verified business partners on SEN.')}
              </div>
              \${r.status === 'pending' ? \`
                <div class="notif-partner-actions">
                  <button type="button" class="btn-partner-accept" data-preq-action="accept" data-preq-id="\${escapeHtml(r.id)}">✓ Accept</button>
                  <button type="button" class="btn-partner-deny" data-preq-action="deny" data-preq-id="\${escapeHtml(r.id)}">✕ Deny</button>
                </div>
              \` : \`
                <div style="font-size: 0.7rem; color: var(--text-subtle); margin-top: 5px;">
                  \${r.status === 'accepted' ? '✓ Accepted & synced to partner network' : '✕ Declined'}
                </div>
              \`}
            </div>
          </div>
        \`).join("");
      }

      let filtered = notifs;
      if (filter === "unread") {
        filtered = notifs.filter(n => n.unread);
      } else if (filter === "deals") {
        filtered = notifs.filter(n => n.type === "deals");
      } else if (filter === "discussions") {
        filtered = notifs.filter(n => n.type === "discussions");
      } else if (filter === "partners") {
        filtered = notifs.filter(n => n.type === "partners");
      }

      if (!partnerCardsHtml && !filtered.length) {
        stream.innerHTML = \`
          <div style="padding: 36px 20px; text-align: center; color: var(--text-muted);">
            <div style="font-size: 1.8rem; margin-bottom: 8px;">🎉</div>
            <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin-bottom: 4px;">All caught up!</div>
            <div style="font-size: 0.75rem;">No notifications in this category.</div>
          </div>
        \`;
        return;
      }

      stream.innerHTML = partnerCardsHtml + filtered.map(n => \`
        <div class="notif-item \${n.unread ? 'unread' : ''}" data-notif-id="\${escapeHtml(n.id)}">
          <div class="notif-icon-badge" style="background: \${n.badgeBg || 'var(--primary-soft)'}; color: \${n.badgeColor || 'var(--primary)'};">
            \${n.icon || '🔔'}
          </div>
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 3px;">
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${escapeHtml(n.title)}</span>
              <span style="font-size: 0.68rem; color: var(--text-subtle); flex-shrink: 0;">\${escapeHtml(n.time)}</span>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 6px;">
              \${escapeHtml(n.body)}
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 0.68rem; font-weight: 700; color: \${n.badgeColor || 'var(--primary)'}; text-transform: uppercase; letter-spacing: 0.04em;">\${escapeHtml(n.category || 'Notification')}</span>
              <button type="button" class="btn-dismiss-notif" data-dismiss-id="\${escapeHtml(n.id)}" title="Dismiss notification" style="border: none; background: transparent; color: var(--text-subtle); font-size: 0.75rem; cursor: pointer; padding: 2px 4px; border-radius: 4px;">✕</button>
            </div>
          </div>
        </div>
      \`).join("");
    }`;

if (!html.includes(oldNotifUiBlock)) {
  throw new Error('Could not find oldNotifUiBlock');
}
html = html.replace(oldNotifUiBlock, newNotifUiBlock);
console.log('[✓] Upgraded Notification Flyout to render Partner Requests with Accept/Deny');

// ---------------------------------------------------------------------------
// 8. Upgrade Directory Vendor Cards & Table buttons to reflect Partner Request Status
// ---------------------------------------------------------------------------
const oldGridBtn = `<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" title="Add as active partner and auto-sync kickoff to calendar" style="padding:6px 10px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.75rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                    <span>🤝 Add Partner</span>
                  </button>`;

const newGridBtn = `\${typeof renderVendorPartnerRequestButton === 'function' ? renderVendorPartnerRequestButton(c, false) : \`<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" style="padding:6px 10px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.75rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;"><span>🤝 Request Partner</span></button>\`}`;

if (!html.includes(oldGridBtn)) throw new Error('Could not find oldGridBtn');
html = html.replace(oldGridBtn, newGridBtn);

const oldTableBtn = `<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" title="Add as active partner and auto-sync kickoff to calendar" style="padding:4px 8px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.7rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:3px;">
                    <span>🤝 Partner</span>
                  </button>`;

const newTableBtn = `\${typeof renderVendorPartnerRequestButton === 'function' ? renderVendorPartnerRequestButton(c, true) : \`<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" style="padding:4px 8px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.7rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:3px;"><span>🤝 Request</span></button>\`}`;

if (!html.includes(oldTableBtn)) throw new Error('Could not find oldTableBtn');
html = html.replace(oldTableBtn, newTableBtn);
console.log('[✓] Upgraded Directory Grid & Table partner buttons to dynamic request badges');

// Update the click handler on [data-sync-partner-vendor] & Drawer button to open Partner Request flow
const oldSyncPartnerClick = `        // "Add as Partner & Sync Calendar" button click on Vendor cards
        const syncPartnerBtn = e.target.closest("[data-sync-partner-vendor]");
        if (syncPartnerBtn) {
          e.preventDefault();
          const vId = syncPartnerBtn.dataset.syncPartnerVendor;
          const vendor = (state.contacts || []).find(v => v.id === vId) || { id: vId, name: syncPartnerBtn.dataset.vendorName || "Partner", company: "Enterprise Vendor" };
          syncPartnerToCalendar(vendor);
          syncPartnerBtn.classList.add("synced");
          syncPartnerBtn.innerHTML = "<span>✓ Partner Synced</span>";
          return;
        }`;

const newSyncPartnerClick = `        // "Request Partner" button click on Vendor cards
        const syncPartnerBtn = e.target.closest("[data-sync-partner-vendor]");
        if (syncPartnerBtn) {
          e.preventDefault();
          e.stopPropagation();
          const vId = syncPartnerBtn.dataset.syncPartnerVendor;
          const vendor = (state.contacts || []).find(v => v.id === vId) || { id: vId, name: syncPartnerBtn.dataset.vendorName || "Partner", company: "Enterprise Vendor" };
          if (typeof openSendPartnerRequestForVendor === "function") {
            openSendPartnerRequestForVendor(vendor);
          } else {
            syncPartnerToCalendar(vendor);
          }
          return;
        }`;

if (!html.includes(oldSyncPartnerClick)) throw new Error('Could not find oldSyncPartnerClick');
html = html.replace(oldSyncPartnerClick, newSyncPartnerClick);

const oldDrawerSyncHandler = `      // Drawer Sync Button
      const btnDrawerSync = document.getElementById("btn-drawer-sync-partner");
      if (btnDrawerSync) {
        btnDrawerSync.addEventListener("click", () => {
          const currentVendorId = document.getElementById("vendor-slide-drawer")?.dataset?.currentVendorId;
          const vendor = (state.contacts || []).find(v => v.id === currentVendorId) || {
            id: currentVendorId || ("vendor-" + Date.now()),
            name: document.getElementById("drawer-contact-person")?.textContent || "Partner",
            company: document.getElementById("drawer-vendor-name")?.textContent || "Enterprise Partner"
          };
          syncPartnerToCalendar(vendor);
          btnDrawerSync.innerHTML = "<span>✓ Kickoff Synced to Calendar!</span>";
          setTimeout(() => {
            btnDrawerSync.innerHTML = "<span>🤝 Add as Partner &amp; Sync Kickoff to Calendar</span>";
          }, 3000);
        });
      }`;

const newDrawerSyncHandler = `      // Drawer Partner Request Button
      const btnDrawerSync = document.getElementById("btn-drawer-sync-partner");
      if (btnDrawerSync) {
        btnDrawerSync.innerHTML = "<span>🤝 Send Partner Add Request</span>";
        btnDrawerSync.addEventListener("click", () => {
          const currentVendorId = document.getElementById("vendor-slide-drawer")?.dataset?.currentVendorId;
          const vendor = (state.contacts || []).find(v => v.id === currentVendorId) || {
            id: currentVendorId || ("vendor-" + Date.now()),
            name: document.getElementById("drawer-contact-person")?.textContent || "Partner",
            company: document.getElementById("drawer-vendor-name")?.textContent || "Enterprise Partner",
            email: document.getElementById("drawer-contact-email")?.textContent || ""
          };
          if (typeof openSendPartnerRequestForVendor === "function") {
            openSendPartnerRequestForVendor(vendor);
          } else {
            syncPartnerToCalendar(vendor);
          }
        });
      }`;

if (!html.includes(oldDrawerSyncHandler)) throw new Error('Could not find oldDrawerSyncHandler');
html = html.replace(oldDrawerSyncHandler, newDrawerSyncHandler);
console.log('[✓] Wired Directory cards & Vendor Drawer to Partner Request modal');

// ---------------------------------------------------------------------------
// 9. Hook syncFromBackend & logout + API client methods for Partner Requests
// ---------------------------------------------------------------------------
const syncAnchor = `          // Refresh current view
          switchView(state.activeView);
          if (state.isAuthenticated && typeof initAppWebSocket === "function") initAppWebSocket();`;

const syncUpdated = `          if (typeof loadPartnerRequestsFromBackend === "function") {
            await loadPartnerRequestsFromBackend();
          }
          // Refresh current view
          switchView(state.activeView);
          if (state.isAuthenticated && typeof initAppWebSocket === "function") initAppWebSocket();`;

if (!html.includes('loadPartnerRequestsFromBackend')) {
  if (!html.includes(syncAnchor)) throw new Error('Could not find syncAnchor');
  html = html.replace(syncAnchor, syncUpdated);
}

const logoutAnchor = `        saveUserProfile();
        updateAuthUI();
        showToast("Signed out successfully");`;

const logoutUpdated = `        state.partnerRequests = { incoming: [], outgoing: [], all: [] };
        state.senUsers = [];
        state.partnerBarDismissed = false;
        if (typeof renderPartnerRequestNotificationBar === "function") renderPartnerRequestNotificationBar();
        saveUserProfile();
        updateAuthUI();
        showToast("Signed out successfully");`;

if (!html.includes('renderPartnerRequestNotificationBar')) {
  if (!html.includes(logoutAnchor)) throw new Error('Could not find logoutAnchor');
  html = html.replace(logoutAnchor, logoutUpdated);
}
console.log('[✓] Hooked Partner Requests loading into syncFromBackend and logout');

// ---------------------------------------------------------------------------
// 10. Wire WebSocket real-time partner request handlers
// ---------------------------------------------------------------------------
const wsAnchor = `      // 5. Real-time Marketplace Store & Products Events
      if (packet.type === "marketplace_store_updated") {`;

const wsPartnerHandlers = `      // 4b. Real-time Partner Add Request Events
      if (packet.type === "partner_request_created" && packet.request) {
        if (typeof handleIncomingPartnerRequestWs === "function") {
          handleIncomingPartnerRequestWs(packet.request);
        }
        return;
      }

      if (packet.type === "partner_request_responded" && packet.request) {
        if (typeof handlePartnerRequestRespondedWs === "function") {
          handlePartnerRequestRespondedWs(packet.request, packet.action, packet.responderName);
        }
        return;
      }

      if (packet.type === "partner_request_cancelled" && packet.requestId) {
        if (typeof handlePartnerRequestCancelledWs === "function") {
          handlePartnerRequestCancelledWs(packet.requestId);
        }
        return;
      }

      // 5. Real-time Marketplace Store & Products Events
      if (packet.type === "marketplace_store_updated") {`;

if (!html.includes('partner_request_created')) {
  if (!html.includes(wsAnchor)) throw new Error('Could not find wsAnchor');
  html = html.replace(wsAnchor, wsPartnerHandlers);
  console.log('[✓] Added WebSocket real-time Partner Request event handlers');
}

// ---------------------------------------------------------------------------
// 11. Inject Full Partner Request Controller & Notification Bar JS Engine
// ---------------------------------------------------------------------------
const notifStreamClickAnchor = `      // Stream delegation: Dismiss or click to deep-link
      document.getElementById("notif-items-stream")?.addEventListener("click", (e) => {`;

const notifStreamClickUpdated = `      // Stream delegation: Accept/Deny Partner Requests, Dismiss, or deep-link
      document.getElementById("notif-items-stream")?.addEventListener("click", (e) => {
        const preqBtn = e.target.closest("[data-preq-action]");
        if (preqBtn) {
          e.stopPropagation();
          const action = preqBtn.dataset.preqAction;
          const reqId = preqBtn.dataset.preqId;
          if (reqId && typeof respondToPartnerRequest === "function") {
            respondToPartnerRequest(reqId, action);
          }
          return;
        }`;

if (!html.includes('data-preq-action')) {
  if (!html.includes(notifStreamClickAnchor)) throw new Error('Could not find notifStreamClickAnchor');
  html = html.replace(notifStreamClickAnchor, notifStreamClickUpdated);
}

const partnerEngineScriptAnchor = `      // =========================================================================
      // WORKSPACE BACKGROUND SWITCHER ENGINE (Presets, Intensity & Custom Upload)`;

const partnerEngineJs = `      // =========================================================================
      // PARTNER ADD REQUESTS & LIVE NOTIFICATION BAR ENGINE
      // =========================================================================
      function getPartnerStatusForVendor(vendor) {
        if (!vendor) return null;
        const incoming = (state.partnerRequests && state.partnerRequests.incoming) || [];
        const outgoing = (state.partnerRequests && state.partnerRequests.outgoing) || [];
        const all = [...incoming, ...outgoing];
        const vId = vendor.id || "";
        const vEmail = (vendor.email || "").toLowerCase();
        const vName = (vendor.name || "").toLowerCase();
        const vComp = (vendor.company || "").toLowerCase();

        const matches = all.filter(r =>
          (vId && r.vendorId === vId) ||
          (vEmail && r.recipientEmail && r.recipientEmail.toLowerCase() === vEmail) ||
          (vComp && r.vendorCompany && r.vendorCompany.toLowerCase() === vComp) ||
          (vComp && r.senderCompany && r.senderCompany.toLowerCase() === vComp) ||
          (vName && r.senderName && r.senderName.toLowerCase() === vName)
        );
        if (!matches.length) return null;
        const accepted = matches.find(r => r.status === "accepted");
        if (accepted) return { status: "accepted", request: accepted };
        const pendingIncoming = incoming.find(r => r.status === "pending" && matches.some(m => m.id === r.id));
        if (pendingIncoming) return { status: "incoming_pending", request: pendingIncoming };
        const pendingOutgoing = outgoing.find(r => r.status === "pending" && matches.some(m => m.id === r.id));
        if (pendingOutgoing) return { status: "outgoing_pending", request: pendingOutgoing };
        return null;
      }

      function renderVendorPartnerRequestButton(c, isCompact) {
        const info = getPartnerStatusForVendor(c);
        const pad = isCompact ? "4px 8px" : "6px 10px";
        const fz = isCompact ? "0.7rem" : "0.75rem";
        if (info && info.status === "accepted") {
          return \`<span style="padding:\${pad};background:rgba(5,150,105,0.14);color:#059669;border:1px solid rgba(5,150,105,0.3);border-radius:var(--radius-sm);font-size:\${fz};font-weight:800;display:inline-flex;align-items:center;gap:4px;">✓ Active Partner</span>\`;
        }
        if (info && info.status === "outgoing_pending") {
          return \`<span style="padding:\${pad};background:rgba(217,119,6,0.12);color:#d97706;border:1px solid rgba(217,119,6,0.3);border-radius:var(--radius-sm);font-size:\${fz};font-weight:700;display:inline-flex;align-items:center;gap:4px;" title="Partner request sent — awaiting response">⏳ Request Sent</span>\`;
        }
        if (info && info.status === "incoming_pending") {
          return \`<button type="button" class="btn-partner-accept" data-preq-action="accept" data-preq-id="\${escapeHtml(info.request.id)}" style="padding:\${pad};font-size:\${fz};" title="Accept incoming partner request">✓ Accept Partner</button>\`;
        }
        return \`<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" title="Send a partner add request" style="padding:\${pad};background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:\${fz};font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;"><span>🤝 \${isCompact ? 'Request' : 'Request Partner'}</span></button>\`;
      }

      async function loadPartnerRequestsFromBackend() {
        if (!state.isAuthenticated) {
          state.partnerRequests = { incoming: [], outgoing: [], all: [] };
          state.senUsers = [];
          renderPartnerRequestNotificationBar();
          return;
        }
        try {
          const [prRes, usrRes] = await Promise.all([
            fetch("/api/partner-requests", { headers: apiHeaders() }),
            fetch("/api/users", { headers: apiHeaders() })
          ]);
          if (prRes.ok) {
            state.partnerRequests = await prRes.json();
          }
          if (usrRes.ok) {
            state.senUsers = await usrRes.json();
          }
        } catch (err) {
          console.warn("Partner requests load notice:", err);
        }
        renderPartnerRequestNotificationBar();
        renderPartnerRequestsModal();
        renderNotifications();
        if (state.activeView === "directory" && typeof renderDirectoryView === "function") {
          renderDirectoryView();
        }
      }

      function getPendingIncomingPartnerRequests() {
        return ((state.partnerRequests && state.partnerRequests.incoming) || []).filter(r => r.status === "pending");
      }

      function renderPartnerRequestNotificationBar() {
        const bar = document.getElementById("partner-request-notif-bar");
        const dirBadge = document.getElementById("dir-partner-req-badge");
        const modalPill = document.getElementById("preq-modal-pending-pill");
        const pending = getPendingIncomingPartnerRequests();

        if (dirBadge) {
          dirBadge.textContent = pending.length;
          dirBadge.style.display = pending.length > 0 ? "inline-block" : "none";
        }
        if (modalPill) {
          modalPill.textContent = pending.length;
          modalPill.style.display = pending.length > 0 ? "inline-block" : "none";
        }

        if (!bar) return;

        if (!state.isAuthenticated || pending.length === 0 || state.partnerBarDismissed) {
          bar.classList.remove("visible");
          updateNotificationUI();
          return;
        }

        if (state.partnerBarIndex >= pending.length) state.partnerBarIndex = 0;
        if (state.partnerBarIndex < 0) state.partnerBarIndex = pending.length - 1;

        const activeReq = pending[state.partnerBarIndex];
        const avatarEl = document.getElementById("pbar-sender-avatar");
        const nameEl = document.getElementById("pbar-sender-name");
        const compEl = document.getElementById("pbar-sender-company");
        const msgEl = document.getElementById("pbar-message");
        const pagerEl = document.getElementById("pbar-pager");
        const pagerLabel = document.getElementById("pbar-pager-label");
        const acceptBtn = document.getElementById("pbar-btn-accept");
        const denyBtn = document.getElementById("pbar-btn-deny");

        if (avatarEl) avatarEl.textContent = activeReq.senderAvatar || getInitials(activeReq.senderName || "PN");
        if (nameEl) nameEl.textContent = activeReq.senderName || "SEN Member";
        if (compEl) compEl.textContent = activeReq.senderCompany ? \`(\${activeReq.senderCompany})\` : (activeReq.senderRole ? \`(\${activeReq.senderRole})\` : "");
        if (msgEl) msgEl.textContent = activeReq.message ? \`"\${activeReq.message}"\` : "Wants to establish an active SEN business partnership.";

        if (pagerEl && pagerLabel) {
          pagerEl.style.display = pending.length > 1 ? "inline-flex" : "none";
          pagerLabel.textContent = \`\${state.partnerBarIndex + 1} / \${pending.length}\`;
        }

        if (acceptBtn) acceptBtn.dataset.preqId = activeReq.id;
        if (denyBtn) denyBtn.dataset.preqId = activeReq.id;

        bar.classList.add("visible");
        updateNotificationUI();
      }

      function populatePartnerRequestTargets(preselectVendorId = "") {
        const select = document.getElementById("preq-target-select");
        if (!select) return;

        const users = (state.senUsers || []).filter(u => !state.user || u.id !== state.user.id);
        const vendors = state.contacts || [];

        let optionsHtml = '<option value="">-- Choose a SEN member or directory vendor --</option>';

        if (users.length > 0) {
          optionsHtml += '<optgroup label="SEN Network Members (Instant Live Delivery)">';
          users.forEach(u => {
            const val = \`user:\${u.id}\`;
            optionsHtml += \`<option value="\${escapeHtml(val)}">\${escapeHtml(u.name)} — \${escapeHtml(u.company || u.role)} (\${escapeHtml(u.email)})</option>\`;
          });
          optionsHtml += '</optgroup>';
        }

        if (vendors.length > 0) {
          optionsHtml += '<optgroup label="Vendor &amp; Partner Directory">';
          vendors.forEach(v => {
            const val = \`vendor:\${v.id}\`;
            optionsHtml += \`<option value="\${escapeHtml(val)}">\${escapeHtml(v.name || v.company)} — \${escapeHtml(v.company)} (\${escapeHtml(v.type || 'Partner')})</option>\`;
          });
          optionsHtml += '</optgroup>';
        }

        select.innerHTML = optionsHtml;

        if (preselectVendorId) {
          const targetVal = \`vendor:\${preselectVendorId}\`;
          if (Array.from(select.options).some(o => o.value === targetVal)) {
            select.value = targetVal;
          }
        }
      }

      function switchPartnerModalTab(tabName) {
        const inboxPanel = document.getElementById("preq-panel-inbox");
        const sendForm = document.getElementById("form-send-partner-request");
        const btnInbox = document.getElementById("preq-tab-btn-inbox");
        const btnSend = document.getElementById("preq-tab-btn-send");

        const isSend = tabName === "send";
        if (inboxPanel) inboxPanel.style.display = isSend ? "none" : "flex";
        if (sendForm) sendForm.style.display = isSend ? "block" : "none";
        if (btnInbox) btnInbox.classList.toggle("active", !isSend);
        if (btnSend) btnSend.classList.toggle("active", isSend);
      }

      function renderPartnerRequestsModal() {
        const inList = document.getElementById("preq-incoming-list");
        const outList = document.getElementById("preq-outgoing-list");
        if (!inList || !outList) return;

        const incoming = (state.partnerRequests && state.partnerRequests.incoming) || [];
        const outgoing = (state.partnerRequests && state.partnerRequests.outgoing) || [];

        if (!incoming.length) {
          inList.innerHTML = \`
            <div style="padding: 18px; text-align: center; background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-md); font-size: 0.78rem; color: var(--text-muted);">
              No incoming partner requests right now.
            </div>
          \`;
        } else {
          inList.innerHTML = incoming.map(r => \`
            <div class="preq-card \${r.status === 'pending' ? 'is-pending' : ''}">
              <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;">
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                  <div class="pbar-avatar" style="width: 36px; height: 36px;">\${escapeHtml(r.senderAvatar || getInitials(r.senderName || 'PN'))}</div>
                  <div style="min-width: 0;">
                    <div style="font-size: 0.88rem; font-weight: 800; color: var(--text-main);">\${escapeHtml(r.senderName)}</div>
                    <div style="font-size: 0.74rem; color: var(--primary); font-weight: 600;">\${escapeHtml(r.senderCompany || r.senderRole || 'SEN Partner')}</div>
                  </div>
                </div>
                <span class="preq-status-pill \${escapeHtml(r.status)}">\${escapeHtml(r.status)}</span>
              </div>
              <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.45;">\${escapeHtml(r.message || 'Requested to connect as verified business partners on SEN.')}</div>
              \${r.status === 'pending' ? \`
                <div style="display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap;">
                  <button type="button" class="btn-partner-deny" data-preq-action="deny" data-preq-id="\${escapeHtml(r.id)}">✕ Deny Request</button>
                  <button type="button" class="btn-partner-accept" data-preq-action="accept" data-preq-id="\${escapeHtml(r.id)}">✓ Accept Partnership</button>
                </div>
              \` : \`
                <div style="font-size: 0.72rem; color: var(--text-subtle);">
                  \${r.status === 'accepted' ? '✓ Accepted — active partner & kickoff synced to calendar' : '✕ Declined'}
                </div>
              \`}
            </div>
          \`).join("");
        }

        if (!outgoing.length) {
          outList.innerHTML = \`
            <div style="padding: 16px; text-align: center; background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-md); font-size: 0.78rem; color: var(--text-muted);">
              You haven't sent any partner requests yet. Click <strong>Send Partner Request</strong> above to invite a partner!
            </div>
          \`;
        } else {
          outList.innerHTML = outgoing.map(r => \`
            <div class="preq-card">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
                <div style="min-width: 0;">
                  <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-main);">To: \${escapeHtml(r.recipientName)} \${r.vendorCompany ? \`(\${escapeHtml(r.vendorCompany)})\` : ''}</div>
                  <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 2px;">\${escapeHtml(r.message || '')}</div>
                </div>
                <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                  <span class="preq-status-pill \${escapeHtml(r.status)}">\${escapeHtml(r.status)}</span>
                  \${r.status === 'pending' ? \`<button type="button" class="btn-secondary" data-preq-cancel="\${escapeHtml(r.id)}" style="padding: 4px 8px; font-size: 0.7rem;">Cancel</button>\` : ''}
                </div>
              </div>
            </div>
          \`).join("");
        }
      }

      function openPartnerRequestsModal(defaultTab = "inbox", preselectVendorId = "") {
        if (!requireSignedIn()) return;
        populatePartnerRequestTargets(preselectVendorId);
        renderPartnerRequestsModal();
        switchPartnerModalTab(defaultTab);
        openModal("modal-partner-request");
      }

      function openSendPartnerRequestForVendor(vendor) {
        if (!requireSignedIn()) return;
        const msgInput = document.getElementById("preq-message-input");
        if (msgInput) {
          msgInput.value = \`Hi \${vendor.name || vendor.company}, we would like to establish an official partnership with \${vendor.company || vendor.name} on SEN.\`;
        }
        openPartnerRequestsModal("send", vendor.id || "");
      }

      async function respondToPartnerRequest(reqId, action) {
        if (!requireSignedIn()) return;
        try {
          const res = await fetch(\`/api/partner-requests/\${encodeURIComponent(reqId)}/respond\`, {
            method: "POST",
            headers: apiHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ action })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not process partner request");

          if (action === "accept") {
            if (window.SenAudio && SenAudio.success) SenAudio.success();
            showToast(\`🎉 \${data.message || 'Partner request accepted! Onboarding kickoff synced to calendar.'}\`, "success");
          } else {
            if (window.SenAudio && SenAudio.tick) SenAudio.tick();
            showToast(data.message || "Partner request declined.", "info");
          }

          await loadPartnerRequestsFromBackend();
          if (action === "accept" && typeof loadCalendarAppointments === "function") {
            loadCalendarAppointments().catch(() => {});
          }
        } catch (err) {
          showToast(err.message || "Failed to update partner request", "error");
        }
      }

      async function cancelOutgoingPartnerRequest(reqId) {
        if (!requireSignedIn()) return;
        try {
          const res = await fetch(\`/api/partner-requests/\${encodeURIComponent(reqId)}\`, {
            method: "DELETE",
            headers: apiHeaders()
          });
          if (!res.ok) throw new Error((await res.json()).error || "Could not cancel request");
          showToast("Partner request cancelled", "info");
          await loadPartnerRequestsFromBackend();
        } catch (err) {
          showToast(err.message || "Cancel failed", "error");
        }
      }

      function handleIncomingPartnerRequestWs(req) {
        if (!state.isAuthenticated || !state.user) return;
        const isExec = state.user.role === "Executive Director";
        const isForMe = req.senderId !== state.user.id && (
          req.recipientId === state.user.id ||
          (req.recipientEmail && state.user.email && req.recipientEmail.toLowerCase() === state.user.email.toLowerCase()) ||
          (isExec && (!req.recipientId || req.recipientId.startsWith("v-")))
        );

        if (isForMe) {
          state.partnerRequests.incoming = state.partnerRequests.incoming || [];
          if (!state.partnerRequests.incoming.some(item => item.id === req.id)) {
            state.partnerRequests.incoming.unshift(req);
          }
          state.partnerBarDismissed = false;
          state.partnerBarIndex = 0;
          renderPartnerRequestNotificationBar();
          renderPartnerRequestsModal();
          renderNotifications();
          if (state.activeView === "directory" && typeof renderDirectoryView === "function") renderDirectoryView();
          if (window.SenAudio && SenAudio.notify) SenAudio.notify();
          showToast(\`🤝 New partner request from \${req.senderName} (\${req.senderCompany || req.senderRole})\`, "info");
        } else if (req.senderId === state.user.id) {
          state.partnerRequests.outgoing = state.partnerRequests.outgoing || [];
          if (!state.partnerRequests.outgoing.some(item => item.id === req.id)) {
            state.partnerRequests.outgoing.unshift(req);
          }
          renderPartnerRequestsModal();
          if (state.activeView === "directory" && typeof renderDirectoryView === "function") renderDirectoryView();
        }
      }

      function handlePartnerRequestRespondedWs(req, action, responderName) {
        if (!state.isAuthenticated || !state.user) return;
        const updateList = (list) => (list || []).map(item => item.id === req.id ? req : item);
        state.partnerRequests.incoming = updateList(state.partnerRequests.incoming);
        state.partnerRequests.outgoing = updateList(state.partnerRequests.outgoing);
        renderPartnerRequestNotificationBar();
        renderPartnerRequestsModal();
        renderNotifications();
        if (state.activeView === "directory" && typeof renderDirectoryView === "function") renderDirectoryView();

        if (req.senderId === state.user.id) {
          if (action === "accept") {
            if (window.SenAudio && SenAudio.success) SenAudio.success();
            addNotification({
              type: "partners",
              category: "Partner Accepted",
              title: \`🎉 \${responderName || req.recipientName} accepted your partner request!\`,
              body: "You are now connected as verified SEN partners with calendar kickoff synced.",
              icon: "🤝",
              badgeBg: "var(--emerald-soft)",
              badgeColor: "var(--emerald)",
              action: { tab: "directory" }
            });
          } else {
            addNotification({
              type: "partners",
              category: "Partner Request",
              title: \`Partner request declined by \${responderName || req.recipientName}\`,
              body: "Your partnership invitation was declined at this time.",
              icon: "🤝",
              badgeBg: "var(--rose-soft)",
              badgeColor: "var(--rose)",
              action: { tab: "directory" }
            });
          }
        }
      }

      function handlePartnerRequestCancelledWs(requestId) {
        if (!state.partnerRequests) return;
        state.partnerRequests.incoming = (state.partnerRequests.incoming || []).filter(r => r.id !== requestId);
        state.partnerRequests.outgoing = (state.partnerRequests.outgoing || []).filter(r => r.id !== requestId);
        renderPartnerRequestNotificationBar();
        renderPartnerRequestsModal();
        renderNotifications();
        if (state.activeView === "directory" && typeof renderDirectoryView === "function") renderDirectoryView();
      }

      // Bind Partner Request Notification Bar & Modal Controls
      (function bindPartnerRequestControls() {
        document.getElementById("pbar-btn-accept")?.addEventListener("click", (e) => {
          const id = e.currentTarget.dataset.preqId;
          if (id) respondToPartnerRequest(id, "accept");
        });

        document.getElementById("pbar-btn-deny")?.addEventListener("click", (e) => {
          const id = e.currentTarget.dataset.preqId;
          if (id) respondToPartnerRequest(id, "deny");
        });

        document.getElementById("pbar-prev-btn")?.addEventListener("click", () => {
          state.partnerBarIndex = (state.partnerBarIndex || 0) - 1;
          renderPartnerRequestNotificationBar();
        });

        document.getElementById("pbar-next-btn")?.addEventListener("click", () => {
          state.partnerBarIndex = (state.partnerBarIndex || 0) + 1;
          renderPartnerRequestNotificationBar();
        });

        document.getElementById("pbar-btn-manage")?.addEventListener("click", () => {
          openPartnerRequestsModal("inbox");
        });

        document.getElementById("pbar-btn-close")?.addEventListener("click", () => {
          state.partnerBarDismissed = true;
          renderPartnerRequestNotificationBar();
          showToast("Partner requests minimized to the Notifications bell 🔔", "info");
        });

        document.getElementById("btn-open-partner-requests")?.addEventListener("click", () => {
          openPartnerRequestsModal("inbox");
        });

        document.querySelectorAll("[data-preq-tab]").forEach(btn => {
          btn.addEventListener("click", () => {
            switchPartnerModalTab(btn.dataset.preqTab);
          });
        });

        // Delegate Accept / Deny / Cancel inside the modal & directory cards
        document.addEventListener("click", (e) => {
          const actionBtn = e.target.closest("#modal-partner-request [data-preq-action], #view-directory [data-preq-action]");
          if (actionBtn) {
            e.preventDefault();
            e.stopPropagation();
            const reqId = actionBtn.dataset.preqId;
            const action = actionBtn.dataset.preqAction;
            if (reqId && action) respondToPartnerRequest(reqId, action);
            return;
          }

          const cancelBtn = e.target.closest("[data-preq-cancel]");
          if (cancelBtn) {
            e.preventDefault();
            e.stopPropagation();
            cancelOutgoingPartnerRequest(cancelBtn.dataset.preqCancel);
          }
        });

        // Submit Send Partner Request form
        const sendForm = document.getElementById("form-send-partner-request");
        if (sendForm) {
          sendForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!requireSignedIn()) return;
            const rawVal = document.getElementById("preq-target-select")?.value || "";
            const message = document.getElementById("preq-message-input")?.value?.trim() || "";
            if (!rawVal) {
              showToast("Please choose a partner or SEN member first.", "error");
              return;
            }

            let payload = { message };
            if (rawVal.startsWith("user:")) {
              const uid = rawVal.slice(5);
              const u = (state.senUsers || []).find(x => x.id === uid);
              if (u) {
                payload.recipientId = u.id;
                payload.recipientName = u.name;
                payload.recipientEmail = u.email;
                payload.vendorCompany = u.company || u.role;
              }
            } else if (rawVal.startsWith("vendor:")) {
              const vid = rawVal.slice(7);
              const v = (state.contacts || []).find(x => x.id === vid);
              if (v) {
                payload.vendorId = v.id;
                payload.vendorName = v.name || v.company;
                payload.vendorCompany = v.company || "";
                payload.recipientName = v.name || v.company;
                payload.recipientEmail = v.email || "";
              }
            }

            try {
              const res = await fetch("/api/partner-requests", {
                method: "POST",
                headers: apiHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify(payload)
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Failed to send partner request");

              if (window.SenAudio && SenAudio.success) SenAudio.success();
              showToast(\`🤝 \${data.message || 'Partner request sent!'}\`, "success");
              document.getElementById("preq-message-input").value = "";
              await loadPartnerRequestsFromBackend();
              switchPartnerModalTab("inbox");
            } catch (err) {
              showToast(err.message || "Could not send partner request", "error");
            }
          });
        }
      })();

` + partnerEngineScriptAnchor;

if (!html.includes('function renderPartnerRequestNotificationBar()')) {
  if (!html.includes(partnerEngineScriptAnchor)) throw new Error('Could not find partnerEngineScriptAnchor');
  html = html.replace(partnerEngineScriptAnchor, partnerEngineJs);
  console.log('[✓] Injected Partner Requests & Notification Bar JS engine');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate all script blocks compile cleanly
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log(`  ✓ Script block ${count} compiled cleanly (${code.length} bytes)`);
  } catch (err) {
    console.error(`  ✗ Script block ${count} syntax error:`, err.message);
    process.exit(1);
  }
}
console.log('>>> PARTNER ADD REQUESTS & NOTIFICATION BAR IMPLEMENTATION COMPLETE <<<');
