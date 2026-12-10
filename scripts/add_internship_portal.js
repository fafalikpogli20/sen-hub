// scripts/add_internship_portal.js
// Adds the "Internship Portal" menu item, competitive student bidding arena UI,
// CV upload/viewer, company owner posting workflow, and Student demo login support into index.html.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="view-internships"')) {
  console.log('Internship Portal already installed in index.html — skipping duplicate injection.');
  process.exit(0);
}

function replaceOnce(source, anchor, replacement, label) {
  const idx = source.indexOf(anchor);
  if (idx === -1) {
    throw new Error(`Anchor not found for [${label}]`);
  }
  return source.slice(0, idx) + replacement + source.slice(idx + anchor.length);
}

// ============================================================================
// 1. CSS STYLES (Inject before </style>)
// ============================================================================
const internshipCss = `
    /* =========================================================================
       INTERNSHIP PORTAL & COMPETITIVE STUDENT BIDDING ARENA
       ========================================================================= */
    .int-hero-banner {
      background: linear-gradient(135deg, #0b192c 0%, #102a43 52%, #0f766e 100%);
      border-radius: var(--radius-xl);
      padding: 24px 28px;
      color: #ffffff;
      position: relative;
      overflow: hidden;
      margin-bottom: 20px;
      box-shadow: 0 16px 38px rgba(16, 42, 67, 0.2);
      border: 1px solid rgba(45, 212, 191, 0.25);
    }
    .int-hero-banner::after {
      content: "";
      position: absolute;
      top: -60px;
      right: -40px;
      width: 240px;
      height: 240px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(20, 184, 166, 0.35) 0%, transparent 70%);
      pointer-events: none;
    }
    .int-hero-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
      position: relative;
      z-index: 2;
    }
    .int-live-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(16, 185, 129, 0.18);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #6ee7b7;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .int-live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
      animation: intPulseDot 1.8s infinite;
    }
    @keyframes intPulseDot {
      0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
      70% { box-shadow: 0 0 0 8px rgba(52, 211, 153, 0); }
      100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
    }
    .int-role-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 16px;
      padding: 12px 16px;
      border-radius: var(--radius-lg);
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(10px);
      position: relative;
      z-index: 2;
    }
    .int-kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .int-kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .int-kpi-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    .int-kpi-label {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }
    .int-kpi-val {
      font-size: 1.55rem;
      font-weight: 900;
      color: var(--text-main);
      line-height: 1.15;
    }
    .int-kpi-sub {
      font-size: 0.74rem;
      color: var(--text-subtle);
    }
    .int-radar-strip {
      display: flex;
      align-items: center;
      gap: 12px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-left: 4px solid #14b8a6;
      border-radius: var(--radius-md);
      padding: 10px 14px;
      margin-bottom: 18px;
      overflow: hidden;
    }
    .int-radar-feed {
      display: flex;
      gap: 20px;
      overflow-x: auto;
      scrollbar-width: none;
      flex: 1;
      white-space: nowrap;
      font-size: 0.78rem;
      color: var(--text-main);
    }
    .int-radar-feed::-webkit-scrollbar { display: none; }
    .int-radar-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      font-weight: 600;
    }
    .int-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .int-subtabs {
      display: inline-flex;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      padding: 4px;
      border-radius: var(--radius-md);
      gap: 4px;
      flex-wrap: wrap;
    }
    .int-subtab {
      border: none;
      background: transparent;
      color: var(--text-muted);
      padding: 7px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .int-subtab.active {
      background: var(--primary);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.25);
    }
    .int-dept-ribbon {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 10px;
      margin-bottom: 18px;
      scrollbar-width: none;
    }
    .int-dept-btn {
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .int-dept-btn.active {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
    }
    .int-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 20px;
    }
    .int-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
      position: relative;
      overflow: hidden;
    }
    .int-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 16px 32px rgba(15, 23, 42, 0.09);
      border-color: rgba(15, 118, 110, 0.45);
    }
    .int-card.int-card-flash {
      animation: intCardPulse 1.4s ease 2;
    }
    @keyframes intCardPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(20, 184, 166, 0); }
      50% { box-shadow: 0 0 0 6px rgba(20, 184, 166, 0.28); }
    }
    .int-skill-tag {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 700;
      background: rgba(15, 118, 110, 0.1);
      color: var(--primary);
      border: 1px solid rgba(15, 118, 110, 0.18);
    }
    .int-podium-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .int-podium-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.77rem;
      padding: 5px 8px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
    }
    .int-podium-row.rank-1 {
      border-color: rgba(245, 158, 11, 0.45);
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.08), var(--bg-surface));
    }
    .int-arena-grid {
      display: grid;
      grid-template-columns: 1.18fr 0.95fr;
      gap: 20px;
      align-items: start;
    }
    .int-leaderboard-item {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: all 0.2s ease;
    }
    .int-leaderboard-item.is-rank-1 {
      border: 1.5px solid #f59e0b;
      box-shadow: 0 8px 22px rgba(245, 158, 11, 0.12);
    }
    .int-leaderboard-item.is-awarded {
      border: 2px solid #10b981;
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.08), var(--bg-surface));
    }
    .int-score-bar-track {
      height: 7px;
      width: 100%;
      background: var(--bg-subtle);
      border-radius: 999px;
      overflow: hidden;
    }
    .int-score-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #0f766e, #14b8a6, #10b981);
      transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .int-composer-panel {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      position: sticky;
      top: 0;
    }
    .int-sim-card {
      background: linear-gradient(135deg, #0b192c, #102a43);
      color: #ffffff;
      border-radius: var(--radius-md);
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 14px;
      border: 1px solid rgba(45, 212, 191, 0.3);
    }
    .int-skill-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      border: 1.5px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .int-skill-toggle.selected {
      background: rgba(16, 185, 129, 0.14);
      border-color: #10b981;
      color: #059669;
    }
    .int-cv-dropzone {
      border: 2px dashed var(--border-color);
      border-radius: var(--radius-md);
      padding: 16px;
      text-align: center;
      background: var(--bg-surface);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .int-cv-dropzone:hover,
    .int-cv-dropzone.drag-over {
      border-color: #0f766e;
      background: rgba(15, 118, 110, 0.06);
    }
    .int-cv-dropzone.has-file {
      border-style: solid;
      border-color: #10b981;
      background: rgba(16, 185, 129, 0.06);
    }
    @media (max-width: 960px) {
      .int-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .int-arena-grid { grid-template-columns: 1fr; }
      .int-cards-grid { grid-template-columns: 1fr; }
    }
`;

html = replaceOnce(html, '</style>', internshipCss + '\n  </style>', 'CSS injection');

// ============================================================================
// 2. SIDEBAR MENU ITEM ("Internship Portal")
// ============================================================================
const sidebarAnchor = `          <button class="nav-btn" data-view="mentor-match" type="button" title="Shortcut: Press 8">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="12" cy="12" r="3"/></svg>
            </span>
            <span>Mentor Match</span>
            <span class="badge-count" id="badge-mentor-count">4</span>
            <span class="shortcut-key">8</span>
          </button>`;

const sidebarReplacement = sidebarAnchor + `

          <button class="nav-btn" data-view="internships" type="button" title="Shortcut: Press I">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            </span>
            <span>Internship Portal</span>
            <span class="badge-count" id="badge-internship-count" style="background: #0f766e; color: #fff;">4</span>
            <span class="shortcut-key">I</span>
          </button>`;

html = replaceOnce(html, sidebarAnchor, sidebarReplacement, 'Sidebar nav item');

// ============================================================================
// 3. TOP DASHBOARD TAB RIBBON ITEM ("Internship Portal")
// ============================================================================
const topTabAnchor = `            <button class="d-tab-link" data-view="mentor-match" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </span>
              <span>Mentor Match</span>
              <span class="d-tab-badge" id="top-badge-mentor">4</span>
            </button>`;

const topTabReplacement = topTabAnchor + `

            <button class="d-tab-link" data-view="internships" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
              </span>
              <span>Internship Portal</span>
              <span class="d-tab-badge" id="top-badge-internships" style="background: #0f766e; color: #fff;">4</span>
            </button>`;

html = replaceOnce(html, topTabAnchor, topTabReplacement, 'Top ribbon tab');

// ============================================================================
// 4. MOBILE HUB GRID CARD ("Internship Portal")
// ============================================================================
const mobileHubAnchor = `                  <span class="mobile-tab-desc">Wares &amp; WhatsApp storefronts</span>
                </div>
              </div>`;

const mobileHubReplacement = mobileHubAnchor + `

              <!-- Internship Portal -->
              <div class="mobile-tab-card" data-open-grid-tab="internships">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #0f766e, #2563eb);">
                  <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">Internship Portal</strong>
                    <span class="badge" id="hub-badge-internships" style="background: rgba(15, 118, 110, 0.15); color: #0f766e; font-size: 0.65rem; font-weight: 800;">4</span>
                  </div>
                  <span class="mobile-tab-desc">Competitive student bids &amp; CVs</span>
                </div>
              </div>`;

html = replaceOnce(html, mobileHubAnchor, mobileHubReplacement, 'Mobile Hub card');

// ============================================================================
// 5. AUTH MODAL: ADD STUDENT QUICK LOGINS + STUDENT & COMPANY OWNER ROLES
// ============================================================================
const quickLoginAnchor = `<button type="button" class="btn-secondary" id="btn-quick-login-elena" style="font-size: 0.76rem; padding: 8px 10px; justify-content: center; text-align: center; font-weight: 700;">⚡ Elena (Investor)</button>`;
const quickLoginReplacement = quickLoginAnchor + `
          <button type="button" class="btn-secondary" id="btn-quick-login-student" style="font-size: 0.76rem; padding: 8px 10px; justify-content: center; text-align: center; font-weight: 700; border-color: rgba(15, 118, 110, 0.45); color: var(--primary);">🎓 Kwame (Student)</button>
          <button type="button" class="btn-secondary" id="btn-quick-login-ama" style="font-size: 0.76rem; padding: 8px 10px; justify-content: center; text-align: center; font-weight: 700; border-color: rgba(37, 99, 235, 0.4); color: #2563eb;">🎓 Ama (Student)</button>`;

html = replaceOnce(html, quickLoginAnchor, quickLoginReplacement, 'Quick login Student buttons');

const roleSelectAnchor = `<option value="Business Partner">Business Partner</option>`;
const roleSelectReplacement = `<option value="Company Owner">Company Owner</option>
              <option value="Student">Student</option>
              <option value="Business Partner">Business Partner</option>`;

html = replaceOnce(html, roleSelectAnchor, roleSelectReplacement, 'Auth role dropdown options');

// ============================================================================
// 6. VIEW SECTION: #view-internships (Inserted right after #view-marketplace)
// ============================================================================
const viewMarketplaceEndAnchor = `            <!-- Content Panel 5: Marketplace Orders & Receipts -->
            <div id="mkt-panel-orders" style="display: none;">
              <div id="mkt-orders-list" style="display: flex; flex-direction: column; gap: 14px;"></div>
            </div>
          </section>`;

const internshipViewHtml = viewMarketplaceEndAnchor + `

          <!-- ================================================================
               VIEW 12: INTERNSHIP PORTAL & COMPETITIVE STUDENT BIDDING ARENA
               ================================================================ -->
          <section class="page-view" id="view-internships" aria-label="SEN Internship Portal and Competitive Bidding">
            <!-- Executive Command Hero -->
            <div class="int-hero-banner">
              <div class="int-hero-top">
                <div style="max-width: 650px;">
                  <div class="int-live-pill">
                    <span class="int-live-dot"></span>
                    <span>Live Competitive Internship Arena</span>
                  </div>
                  <h1 style="font-size: 1.7rem; font-weight: 900; margin: 0 0 6px; letter-spacing: -0.02em; color: #ffffff;">SEN Internship Portal</h1>
                  <p style="font-size: 0.88rem; color: rgba(255,255,255,0.82); margin: 0; line-height: 1.5;">
                    Company owners publish high-impact internships with monthly stipend ceilings. Verified <strong>Students</strong> upload their CVs, match required skills, and bid competitively in real time to claim the #1 rank.
                  </p>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                  <button type="button" class="btn-primary" id="btn-int-open-post" style="background: linear-gradient(135deg, #14b8a6, #0d9488); border: none; color: #ffffff; font-weight: 800; padding: 11px 18px; box-shadow: 0 8px 20px rgba(20, 184, 166, 0.35);">
                    <span>+ Post Internship Opportunity</span>
                  </button>
                  <button type="button" class="btn-secondary" id="btn-int-role-switch" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25); color: #ffffff; font-weight: 700; padding: 10px 14px;">
                    <span>🎓 Switch Role / Login</span>
                  </button>
                </div>
              </div>

              <!-- Dynamic Role Status Strip -->
              <div class="int-role-bar" id="int-role-context-bar">
                <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                  <span id="int-role-badge" style="padding: 4px 11px; border-radius: 999px; font-size: 0.72rem; font-weight: 800; background: rgba(45, 212, 191, 0.22); color: #5eead4;">Detecting Role...</span>
                  <span id="int-role-hint" style="font-size: 0.8rem; color: rgba(255,255,255,0.88);">Loading your SEN Internship Portal permissions...</span>
                </div>
                <div id="int-role-quick-actions" style="display: flex; gap: 8px; flex-wrap: wrap;"></div>
              </div>
            </div>

            <!-- Live KPI Cards -->
            <div class="int-kpi-grid">
              <div class="int-kpi-card">
                <span class="int-kpi-label">Open Internships</span>
                <strong class="int-kpi-val" id="int-kpi-open">0</strong>
                <span class="int-kpi-sub">Active competitive arenas</span>
              </div>
              <div class="int-kpi-card">
                <span class="int-kpi-label">Student Bids Placed</span>
                <strong class="int-kpi-val" id="int-kpi-bids">0</strong>
                <span class="int-kpi-sub">Ranked by composite score</span>
              </div>
              <div class="int-kpi-card">
                <span class="int-kpi-label">Verified CVs</span>
                <strong class="int-kpi-val" id="int-kpi-cvs">0</strong>
                <span class="int-kpi-sub">Ready for instant review</span>
              </div>
              <div class="int-kpi-card">
                <span class="int-kpi-label">Top Arena Score</span>
                <strong class="int-kpi-val" id="int-kpi-top-score">0 pts</strong>
                <span class="int-kpi-sub" id="int-kpi-awarded-sub">0 placements awarded</span>
              </div>
            </div>

            <!-- Live Competitive Bidding Radar -->
            <div class="int-radar-strip" role="region" aria-label="Live Internship Bidding Activity">
              <span style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: #0f766e; white-space: nowrap;">
                <span class="int-live-dot"></span>
                <span>Live Arena Radar</span>
              </span>
              <div class="int-radar-feed" id="int-radar-feed">
                <span class="int-radar-chip">⚡ Synchronizing live student bids...</span>
              </div>
            </div>

            <!-- Sub-tabs & Filter Controls -->
            <div class="int-toolbar">
              <div class="int-subtabs" role="tablist">
                <button type="button" class="int-subtab active" data-int-tab="all">🔥 Live Arena</button>
                <button type="button" class="int-subtab" data-int-tab="my-bids">🎓 My Bids</button>
                <button type="button" class="int-subtab" data-int-tab="company">🏢 My Posted Roles</button>
                <button type="button" class="int-subtab" data-int-tab="awarded">🏆 Awarded</button>
              </div>

              <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
                <input type="text" id="int-search-input" class="form-control" placeholder="Search role, company, or skill..." style="height: 36px; width: 220px; font-size: 0.8rem;" />
                <select id="int-mode-filter" class="form-control" style="height: 36px; width: auto; font-size: 0.78rem; padding: 0 10px;">
                  <option value="all">🌍 All Modes</option>
                  <option value="Hybrid">🏢 Hybrid</option>
                  <option value="Remote">💻 Remote</option>
                  <option value="On-site">📍 On-site</option>
                </select>
                <select id="int-sort-select" class="form-control" style="height: 36px; width: auto; font-size: 0.78rem; padding: 0 10px;">
                  <option value="competitive">Most Competitive</option>
                  <option value="stipend_desc">Highest Stipend Ceiling</option>
                  <option value="deadline">Ending Soonest</option>
                  <option value="newest">Newest Posted</option>
                </select>
              </div>
            </div>

            <!-- Department Filter Pills -->
            <div class="int-dept-ribbon" id="int-dept-ribbon">
              <button type="button" class="int-dept-btn active" data-int-dept="all">✨ All Tracks</button>
              <button type="button" class="int-dept-btn" data-int-dept="Software Engineering">💻 Software Engineering</button>
              <button type="button" class="int-dept-btn" data-int-dept="Product Design">🎨 Product Design</button>
              <button type="button" class="int-dept-btn" data-int-dept="Finance & Analytics">📊 Finance &amp; Analytics</button>
              <button type="button" class="int-dept-btn" data-int-dept="Marketing & Growth">🚀 Marketing &amp; Growth</button>
              <button type="button" class="int-dept-btn" data-int-dept="Operations & Supply Chain">⚙️ Operations</button>
            </div>

            <!-- Internship Cards Grid -->
            <div class="int-cards-grid" id="int-cards-grid">
              <!-- Cards injected dynamically -->
            </div>
          </section>`;

html = replaceOnce(html, viewMarketplaceEndAnchor, internshipViewHtml, 'View Internships section');

// ============================================================================
// 7. MODALS: POST INTERNSHIP, COMPETITIVE ARENA, AND CV VIEWER (Before </body>)
// ============================================================================
const internshipModalsHtml = `
  <!-- Modal 1: Post Internship Opportunity (Company Owners) -->
  <div class="modal-backdrop" id="modal-post-internship">
    <div class="modal-card" style="max-width: 640px;">
      <div class="modal-header">
        <div>
          <h3 style="font-size: 1.12rem; font-weight: 800; margin: 0;">🏢 Publish Internship Opportunity</h3>
          <span style="font-size: 0.74rem; color: var(--text-muted);">Students will compete via skill matching, stipend bidding &amp; verified CV submissions</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-post-internship" type="button">&times;</button>
      </div>
      <form id="form-post-internship">
        <div class="modal-body" style="max-height: 70vh; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
          <div class="form-group" style="margin: 0;">
            <label>Internship Role Title *</label>
            <input class="form-control" id="int-post-title" type="text" required placeholder="e.g. Junior Full-Stack Engineer Intern" />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group" style="margin: 0;">
              <label>Company / Organization *</label>
              <input class="form-control" id="int-post-company" type="text" required placeholder="e.g. SEN Digital Labs" />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Department / Track *</label>
              <select class="form-control" id="int-post-dept">
                <option value="Software Engineering">Software Engineering</option>
                <option value="Product Design">Product Design</option>
                <option value="Finance & Analytics">Finance &amp; Analytics</option>
                <option value="Marketing & Growth">Marketing &amp; Growth</option>
                <option value="Operations & Supply Chain">Operations &amp; Supply Chain</option>
              </select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
            <div class="form-group" style="margin: 0;">
              <label>Location *</label>
              <input class="form-control" id="int-post-location" type="text" value="Accra, Ghana" required />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Work Mode</label>
              <select class="form-control" id="int-post-mode">
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Duration</label>
              <select class="form-control" id="int-post-duration">
                <option value="3 Months">3 Months</option>
                <option value="4 Months">4 Months</option>
                <option value="6 Months">6 Months</option>
                <option value="Summer Cohort">Summer Cohort</option>
              </select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 0.8fr 0.8fr 1fr; gap: 12px;">
            <div class="form-group" style="margin: 0;">
              <label>Monthly Stipend Ceiling *</label>
              <input class="form-control" id="int-post-stipend" type="number" min="100" step="50" value="2500" required />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Currency</label>
              <select class="form-control" id="int-post-currency">
                <option value="GHS">GHS</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="NGN">NGN</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Slots</label>
              <input class="form-control" id="int-post-slots" type="number" min="1" max="15" value="1" required />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Bid Deadline *</label>
              <input class="form-control" id="int-post-deadline" type="date" required />
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Required Skills (comma-separated, used for live student score matching) *</label>
            <input class="form-control" id="int-post-skills" type="text" required placeholder="e.g. JavaScript, Node.js, SQL, Communication, Git" />
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Role Brief &amp; Deliverables *</label>
            <textarea class="form-control" id="int-post-desc" rows="3" required placeholder="Describe key projects, mentorship exposure, and conversion path to full-time..."></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modal-post-internship">Cancel</button>
          <button type="submit" class="btn-primary" style="background: linear-gradient(135deg, #0f766e, #14b8a6); border: none;">🚀 Launch Internship Arena</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 2: Interactive Competitive Internship Bidding Arena -->
  <div class="modal-backdrop" id="modal-internship-arena">
    <div class="modal-card" style="max-width: 1080px; width: 96vw;">
      <div class="modal-header" style="background: linear-gradient(135deg, #0b192c, #102a43); color: #ffffff; border-bottom: 1px solid rgba(45, 212, 191, 0.25);">
        <div style="min-width: 0;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
            <span id="arena-status-pill" style="font-size: 0.68rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: rgba(16, 185, 129, 0.25); color: #6ee7b7; text-transform: uppercase;">OPEN ARENA</span>
            <span id="arena-company-meta" style="font-size: 0.78rem; color: rgba(255,255,255,0.78);">Company &bull; Location</span>
          </div>
          <h3 id="arena-title" style="font-size: 1.2rem; font-weight: 900; margin: 0; color: #ffffff;">Internship Competitive Arena</h3>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-internship-arena" type="button" style="color: #ffffff; background: rgba(255,255,255,0.12);">&times;</button>
      </div>
      <div class="modal-body" id="arena-modal-body" style="max-height: 78vh; overflow-y: auto; padding: 20px;">
        <!-- Split-screen leaderboard + interactive bid composer injected dynamically -->
      </div>
    </div>
  </div>

  <!-- Modal 3: In-App Student CV Viewer & Downloader -->
  <div class="modal-backdrop" id="modal-cv-viewer">
    <div class="modal-card" style="max-width: 780px; width: 94vw;">
      <div class="modal-header">
        <div>
          <h3 id="cv-viewer-title" style="font-size: 1.05rem; font-weight: 800; margin: 0;">📄 Candidate CV</h3>
          <span id="cv-viewer-meta" style="font-size: 0.74rem; color: var(--text-muted);">Loading resume document...</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-cv-viewer" type="button">&times;</button>
      </div>
      <div class="modal-body" id="cv-viewer-body" style="max-height: 70vh; overflow-y: auto; padding: 18px; background: var(--bg-subtle);">
        <!-- Preview content injected dynamically -->
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" data-close-modal="modal-cv-viewer">Close</button>
        <a id="cv-viewer-download-btn" href="#" download="Candidate_CV" class="btn-primary" style="text-decoration: none;">⬇️ Download CV</a>
      </div>
    </div>
  </div>
`;

html = replaceOnce(html, '</body>', internshipModalsHtml + '\n</body>', 'Internship modals');

// ============================================================================
// 8. JS INTEGRATIONS: TAB_TITLES, switchView, shortcuts, quick logins, WS, Engine
// ============================================================================
html = replaceOnce(
  html,
  '"marketplace": "SEN Market Place & Wares Storefronts"',
  '"marketplace": "SEN Market Place & Wares Storefronts",\n      "internships": "Internship Portal & Competitive Arena"',
  'TAB_TITLES entry'
);

html = replaceOnce(
  html,
  'if (viewName === "analytics") renderAnalyticsView();',
  'if (viewName === "analytics") renderAnalyticsView();\n      if (viewName === "internships" && typeof window.renderInternshipsView === "function") window.renderInternshipsView();',
  'switchView hook'
);

html = replaceOnce(
  html,
  '"8": "mentor-match",',
  '"8": "mentor-match",\n          "i": "internships",\n          "I": "internships",',
  'Keyboard shortcut I'
);

html = replaceOnce(
  html,
  'document.getElementById("btn-quick-login-elena")?.addEventListener("click", () => {\n        executeQuickLogin("elena@sen.hub", "password123", "Institutional Investor");\n      });',
  `document.getElementById("btn-quick-login-elena")?.addEventListener("click", () => {
        executeQuickLogin("elena@sen.hub", "password123", "Institutional Investor");
      });

      document.getElementById("btn-quick-login-student")?.addEventListener("click", () => {
        executeQuickLogin("student@sen.hub", "password123", "Student Competitor");
      });

      document.getElementById("btn-quick-login-ama")?.addEventListener("click", () => {
        executeQuickLogin("ama.student@sen.hub", "password123", "Student Competitor");
      });`,
  'Quick login Student click handlers'
);

html = replaceOnce(
  html,
  'if (!packet || !packet.type) return;',
  `if (!packet || !packet.type) return;

      if (packet.type === "internship_created" || packet.type === "internship_bid_placed" || packet.type === "internship_updated" || packet.type === "internship_awarded" || packet.type === "internship_deleted") {
        if (typeof window.handleInternshipWsPacket === "function") {
          window.handleInternshipWsPacket(packet);
        }
        return;
      }`,
  'WebSocket internship event dispatch'
);

// Inject the full self-contained Internship Portal Engine right before </script>
const internshipJsEngine = `
    // =========================================================================
    // INTERNSHIP PORTAL & INTERACTIVE COMPETITIVE STUDENT BIDDING ENGINE
    // =========================================================================
    (function initInternshipPortalEngine() {
      state.internships = state.internships || [];
      state.internshipTab = "all";
      state.internshipDept = "all";
      state.internshipMode = "all";
      state.internshipSort = "competitive";
      state.internshipSearch = "";
      state.activeArenaInternshipId = null;
      state.internshipRadarEvents = [];
      state.pendingCvUpload = null;

      function isStudentUser() {
        return Boolean(state.isAuthenticated && state.user && String(state.user.role || "").trim().toLowerCase() === "student");
      }

      function isCompanyOwnerUser() {
        return Boolean(state.isAuthenticated && state.user && String(state.user.role || "").trim().toLowerCase() !== "student");
      }

      function formatCurrencyShort(amount, currency) {
        const cur = currency || "GHS";
        const symMap = { GHS: "GHS ", USD: "$", GBP: "£", NGN: "₦" };
        const sym = symMap[cur] || (cur + " ");
        return sym + Number(amount || 0).toLocaleString();
      }

      function daysUntil(deadlineStr) {
        if (!deadlineStr) return "Open";
        const diff = Math.ceil((new Date(deadlineStr + "T23:59:59").getTime() - Date.now()) / 86400000);
        if (diff < 0) return "Ended";
        if (diff === 0) return "Ends Today";
        return diff + "d left";
      }

      function computePreviewScore(requiredSkills, stipendCeiling, matchedSkills, proposedStipend, availabilityHours, hasCv, portfolioUrl) {
        const req = Array.isArray(requiredSkills) ? requiredSkills : [];
        const matched = Array.isArray(matchedSkills) ? matchedSkills : [];
        const skillMatchPct = req.length > 0 ? Math.min(100, Math.round((matched.length / req.length) * 100)) : 100;
        const skillPoints = (skillMatchPct / 100) * 40;
        const ceiling = Math.max(1, Number(stipendCeiling) || 1000);
        const bid = Math.max(0, Number(proposedStipend) || 0);
        let stipendPoints = 0;
        if (bid <= ceiling) {
          const savingsRatio = Math.min(0.45, Math.max(0, (ceiling - bid) / ceiling));
          stipendPoints = 16 + (savingsRatio / 0.45) * 14;
        } else {
          const overRatio = Math.min(1, (bid - ceiling) / ceiling);
          stipendPoints = Math.max(4, 14 - overRatio * 12);
        }
        const hrs = Math.min(40, Math.max(10, Number(availabilityHours) || 20));
        const availabilityPoints = (hrs / 40) * 15;
        const cvPoints = hasCv ? 13 : 0;
        const portfolioPoints = (portfolioUrl && String(portfolioUrl).trim().length > 6) ? 2 : 0;
        const total = Math.min(100, Math.round((skillPoints + stipendPoints + availabilityPoints + cvPoints + portfolioPoints) * 10) / 10);
        return {
          skillMatchPct,
          skillPoints: Math.round(skillPoints * 10) / 10,
          stipendPoints: Math.round(stipendPoints * 10) / 10,
          availabilityPoints: Math.round(availabilityPoints * 10) / 10,
          cvPoints,
          portfolioPoints,
          total
        };
      }

      function updateInternshipBadges() {
        const openCount = (state.internships || []).filter(i => i.status === "open").length;
        ["badge-internship-count", "top-badge-internships", "hub-badge-internships"].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.textContent = String(openCount);
        });
      }

      function rebuildRadarFeed() {
        const feedEl = document.getElementById("int-radar-feed");
        if (!feedEl) return;
        const items = [];
        (state.internshipRadarEvents || []).slice(0, 6).forEach(ev => items.push(ev));
        (state.internships || []).forEach(item => {
          const leader = (item.applications || [])[0];
          if (leader) {
            items.push({
              icon: item.status === "awarded" ? "🏆" : "🥇",
              text: leader.studentName + " leads " + item.title + " (" + leader.competitiveScore + " pts • " + formatCurrencyShort(leader.proposedStipend, item.currency) + "/mo)"
            });
          }
        });
        if (items.length === 0) {
          feedEl.innerHTML = '<span class="int-radar-chip">✨ Post an internship or submit the first competitive student bid!</span>';
          return;
        }
        feedEl.innerHTML = items.slice(0, 10).map(it =>
          '<span class="int-radar-chip"><span>' + escapeHtml(it.icon || "⚡") + '</span><span>' + escapeHtml(it.text) + '</span></span>'
        ).join("");
      }

      async function fetchInternships(silent) {
        try {
          const res = await fetch("/api/internships", { headers: apiHeaders() });
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data)) {
            state.internships = data;
            updateInternshipBadges();
            if (state.activeView === "internships") {
              renderInternshipsView(true);
            }
            if (state.activeArenaInternshipId) {
              const modal = document.getElementById("modal-internship-arena");
              if (modal && modal.classList.contains("open")) {
                renderArenaModal(state.activeArenaInternshipId, true);
              }
            }
          }
        } catch (err) {
          if (!silent) console.warn("Failed to fetch internships:", err);
        }
      }

      function renderRoleContextBar() {
        const badge = document.getElementById("int-role-badge");
        const hint = document.getElementById("int-role-hint");
        const actions = document.getElementById("int-role-quick-actions");
        const postBtn = document.getElementById("btn-int-open-post");
        if (!badge || !hint || !actions) return;

        if (isStudentUser()) {
          const myApps = [];
          (state.internships || []).forEach(i => {
            const mine = (i.applications || []).find(a => a.studentId === state.user.id);
            if (mine) myApps.push({ internship: i, app: mine });
          });
          const leadingCount = myApps.filter(x => x.app.rank === 1).length;
          badge.textContent = "🎓 STUDENT COMPETITOR (" + state.user.name + ")";
          badge.style.background = "rgba(59, 130, 246, 0.25)";
          badge.style.color = "#93c5fd";
          hint.textContent = myApps.length > 0
            ? "You are competing in " + myApps.length + " arena(s) — currently Ranked #1 in " + leadingCount + "!"
            : "Click any open arena below to match skills, upload your CV, and place a competitive stipend bid.";
          if (postBtn) postBtn.style.display = "none";
          actions.innerHTML =
            '<button type="button" class="btn-secondary" data-int-quick-switch="company" style="font-size:0.74rem;padding:6px 11px;background:rgba(255,255,255,0.12);color:#fff;border:1px solid rgba(255,255,255,0.22);">🏢 Test as Company Owner</button>';
        } else if (isCompanyOwnerUser()) {
          badge.textContent = "🏢 COMPANY OWNER MODE (" + state.user.role + ")";
          badge.style.background = "rgba(16, 185, 129, 0.25)";
          badge.style.color = "#6ee7b7";
          hint.textContent = "Post new internships, inspect verified student CVs, shortlist top contenders, and award placements.";
          if (postBtn) postBtn.style.display = "inline-flex";
          actions.innerHTML =
            '<button type="button" class="btn-secondary" data-int-quick-switch="student" style="font-size:0.74rem;padding:6px 11px;background:rgba(255,255,255,0.12);color:#fff;border:1px solid rgba(255,255,255,0.22);">🎓 Switch to Student Account (Kwame)</button>';
        } else {
          badge.textContent = "👀 GUEST PREVIEW";
          badge.style.background = "rgba(245, 158, 11, 0.25)";
          badge.style.color = "#fde68a";
          hint.textContent = "Sign in as a Company Owner to publish roles or as a Student to upload your CV and bid competitively.";
          if (postBtn) postBtn.style.display = "inline-flex";
          actions.innerHTML =
            '<button type="button" class="btn-secondary" data-int-quick-switch="student" style="font-size:0.74rem;padding:6px 11px;background:rgba(59,130,246,0.28);color:#fff;border:1px solid rgba(147,197,253,0.4);">🎓 1-Click Student Login</button>' +
            '<button type="button" class="btn-secondary" data-int-quick-switch="company" style="font-size:0.74rem;padding:6px 11px;background:rgba(16,185,129,0.25);color:#fff;border:1px solid rgba(110,231,183,0.4);">🏢 1-Click Company Login</button>';
        }

        actions.querySelectorAll("[data-int-quick-switch]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const target = btn.getAttribute("data-int-quick-switch");
            try {
              if (target === "student") {
                await api.login("student@sen.hub", "password123");
                showToast("Switched to Kwame Boateng (Student Competitor)!", "success");
              } else {
                await api.login("admin@sen.hub", "password123");
                showToast("Switched to Company Owner / Executive Director mode!", "success");
              }
              renderInternshipsView(true);
            } catch (e) {
              openModal("modal-auth");
            }
          });
        });
      }

      function renderInternshipsView(skipFetch) {
        if (!skipFetch && (!state.internships || state.internships.length === 0)) {
          fetchInternships(true);
        }
        renderRoleContextBar();
        updateInternshipBadges();
        rebuildRadarFeed();

        const list = state.internships || [];
        const openList = list.filter(i => i.status === "open");
        const allApps = list.flatMap(i => i.applications || []);
        const cvCount = allApps.filter(a => a.hasCv).length;
        const topScore = allApps.length > 0 ? Math.max(...allApps.map(a => Number(a.competitiveScore) || 0)) : 0;
        const awardedCount = allApps.filter(a => a.status === "awarded").length;

        const elOpen = document.getElementById("int-kpi-open");
        const elBids = document.getElementById("int-kpi-bids");
        const elCvs = document.getElementById("int-kpi-cvs");
        const elTop = document.getElementById("int-kpi-top-score");
        const elAwardSub = document.getElementById("int-kpi-awarded-sub");
        if (elOpen) elOpen.textContent = String(openList.length);
        if (elBids) elBids.textContent = String(allApps.length);
        if (elCvs) elCvs.textContent = String(cvCount);
        if (elTop) elTop.textContent = topScore.toFixed(1) + " pts";
        if (elAwardSub) elAwardSub.textContent = awardedCount + " placement(s) awarded";

        // Filter
        let filtered = list.slice();
        if (state.internshipTab === "my-bids") {
          const uid = state.user?.id;
          filtered = filtered.filter(i => (i.applications || []).some(a => a.studentId === uid));
        } else if (state.internshipTab === "company") {
          const uid = state.user?.id;
          filtered = filtered.filter(i => i.companyOwnerId === uid || (state.user && state.user.role === "Executive Director"));
        } else if (state.internshipTab === "awarded") {
          filtered = filtered.filter(i => i.status === "awarded" || (i.applications || []).some(a => a.status === "awarded"));
        }

        if (state.internshipDept !== "all") {
          filtered = filtered.filter(i => i.department === state.internshipDept);
        }
        if (state.internshipMode !== "all") {
          filtered = filtered.filter(i => i.workMode === state.internshipMode);
        }
        if (state.internshipSearch.trim()) {
          const q = state.internshipSearch.trim().toLowerCase();
          filtered = filtered.filter(i =>
            (i.title || "").toLowerCase().includes(q) ||
            (i.companyName || "").toLowerCase().includes(q) ||
            (i.department || "").toLowerCase().includes(q) ||
            (i.location || "").toLowerCase().includes(q) ||
            (i.skills || []).some(s => s.toLowerCase().includes(q))
          );
        }

        // Sort
        if (state.internshipSort === "competitive") {
          filtered.sort((a, b) => (b.applications?.length || 0) - (a.applications?.length || 0));
        } else if (state.internshipSort === "stipend_desc") {
          filtered.sort((a, b) => (b.stipendCeiling || 0) - (a.stipendCeiling || 0));
        } else if (state.internshipSort === "deadline") {
          filtered.sort((a, b) => String(a.deadline || "").localeCompare(String(b.deadline || "")));
        }

        const grid = document.getElementById("int-cards-grid");
        if (!grid) return;

        if (filtered.length === 0) {
          grid.innerHTML =
            '<div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-xl);">' +
              '<div style="font-size: 2.2rem; margin-bottom: 10px;">🎓</div>' +
              '<h3 style="margin: 0 0 6px; font-size: 1.05rem;">No internships match this view yet</h3>' +
              '<p style="margin: 0; font-size: 0.84rem; color: var(--text-muted);">Try switching tabs, clearing filters, or posting a new internship opportunity.</p>' +
            '</div>';
          return;
        }

        grid.innerHTML = filtered.map(item => {
          const apps = item.applications || [];
          const leader = apps[0] || null;
          const myBid = state.user ? apps.find(a => a.studentId === state.user.id) : null;
          const isOwner = Boolean(isCompanyOwnerUser() && (item.companyOwnerId === state.user.id || state.user.role === "Executive Director"));
          const initials = (item.companyName || "CO").split(/\\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
          const podiumHtml = apps.length > 0
            ? apps.slice(0, 3).map((a, idx) => {
                const medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : "🥉");
                const isMe = state.user && a.studentId === state.user.id;
                return '<div class="int-podium-row ' + (idx === 0 ? 'rank-1' : '') + '">' +
                  '<div style="display:flex;align-items:center;gap:7px;min-width:0;">' +
                    '<span>' + medal + '</span>' +
                    '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(a.studentName) + (isMe ? ' (You)' : '') + '</strong>' +
                    (a.status === 'awarded' ? '<span style="font-size:0.64rem;font-weight:800;padding:1px 6px;border-radius:999px;background:#10b981;color:#fff;">AWARDED</span>' : '') +
                    (a.status === 'shortlisted' ? '<span style="font-size:0.64rem;font-weight:800;padding:1px 6px;border-radius:999px;background:rgba(245,158,11,0.18);color:#d97706;">★ SHORTLIST</span>' : '') +
                  '</div>' +
                  '<div style="display:flex;align-items:center;gap:8px;white-space:nowrap;">' +
                    '<span style="font-size:0.72rem;color:var(--text-muted);">' + formatCurrencyShort(a.proposedStipend, item.currency) + '</span>' +
                    '<span style="font-weight:900;color:#0f766e;">' + Number(a.competitiveScore).toFixed(1) + ' pts</span>' +
                  '</div>' +
                '</div>';
              }).join("")
            : '<div style="font-size:0.78rem;color:var(--text-muted);text-align:center;padding:8px 0;">Be the first student to enter this competitive arena and claim #1!</div>';

          const statusPill = item.status === "awarded"
            ? '<span style="font-size:0.68rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(16,185,129,0.16);color:#059669;">🏆 AWARDED</span>'
            : '<span style="font-size:0.68rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(15,118,110,0.14);color:#0f766e;">🔥 OPEN • ' + escapeHtml(daysUntil(item.deadline)) + '</span>';

          const actionButtons = [];
          if (isStudentUser() && item.status === "open") {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;background:linear-gradient(135deg,#0f766e,#14b8a6);border:none;">' +
                (myBid ? '⚡ Update Bid (Rank #' + myBid.rank + ')' : '⚔️ Bid &amp; Upload CV') +
              '</button>'
            );
            if (myBid && myBid.rank > 1) {
              actionButtons.push(
                '<button type="button" class="btn-secondary" data-boost-arena="' + escapeHtml(item.id) + '" style="font-size:0.76rem;padding:9px 11px;font-weight:800;border-color:#f59e0b;color:#d97706;" title="Sharpen stipend &amp; hours to climb rank">🚀 Counter-Bid</button>'
              );
            }
          } else if (isOwner) {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;">👥 Review ' + apps.length + ' Bid(s) &amp; CVs</button>'
            );
            actionButtons.push(
              '<button type="button" class="btn-secondary" data-delete-internship="' + escapeHtml(item.id) + '" style="padding:9px 11px;color:var(--rose);border-color:rgba(244,63,94,0.3);" title="Delete listing">🗑️</button>'
            );
          } else {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;">⚔️ Open Live Bidding Arena (' + apps.length + ')</button>'
            );
          }

          return '<article class="int-card" data-int-card-id="' + escapeHtml(item.id) + '">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
                '<div style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#102a43,#0f766e);color:#fff;display:grid;place-items:center;font-weight:900;font-size:0.86rem;flex-shrink:0;">' + escapeHtml(initials) + '</div>' +
                '<div style="min-width:0;">' +
                  '<div style="font-size:0.76rem;font-weight:800;color:var(--primary);">' + escapeHtml(item.companyName) + '</div>' +
                  '<div style="font-size:0.72rem;color:var(--text-muted);">' + escapeHtml(item.location) + ' &bull; ' + escapeHtml(item.workMode) + ' &bull; ' + escapeHtml(item.duration) + '</div>' +
                '</div>' +
              '</div>' +
              statusPill +
            '</div>' +

            '<div>' +
              '<h3 style="font-size:1.03rem;font-weight:800;margin:0 0 6px;line-height:1.3;color:var(--text-main);">' + escapeHtml(item.title) + '</h3>' +
              '<p style="font-size:0.8rem;color:var(--text-muted);margin:0;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' + escapeHtml(item.description) + '</p>' +
            '</div>' +

            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (item.skills || []).slice(0, 5).map(sk => '<span class="int-skill-tag">' + escapeHtml(sk) + '</span>').join("") +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border-color);">' +
              '<div>' +
                '<span style="display:block;font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Stipend Ceiling</span>' +
                '<strong style="font-size:0.95rem;font-weight:900;color:var(--text-main);">' + formatCurrencyShort(item.stipendCeiling, item.currency) + '/mo</strong>' +
              '</div>' +
              '<div>' +
                '<span style="display:block;font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Leading Bid (' + apps.length + ' total)</span>' +
                '<strong style="font-size:0.95rem;font-weight:900;color:#059669;">' + (leader ? formatCurrencyShort(leader.proposedStipend, item.currency) + '/mo' : 'No bids yet') + '</strong>' +
              '</div>' +
            '</div>' +

            '<div class="int-podium-box">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);">' +
                '<span>🏆 Live Top Contenders</span>' +
                '<span>' + item.slots + ' Slot' + (item.slots > 1 ? 's' : '') + '</span>' +
              '</div>' +
              podiumHtml +
            '</div>' +

            '<div style="display:flex;gap:8px;margin-top:auto;">' + actionButtons.join("") + '</div>' +
          '</article>';
        }).join("");

        grid.querySelectorAll("[data-open-arena]").forEach(btn => {
          btn.addEventListener("click", () => openInternshipArena(btn.getAttribute("data-open-arena")));
        });
        grid.querySelectorAll("[data-boost-arena]").forEach(btn => {
          btn.addEventListener("click", () => triggerSmartCounterBid(btn.getAttribute("data-boost-arena")));
        });
        grid.querySelectorAll("[data-delete-internship]").forEach(btn => {
          btn.addEventListener("click", () => deleteInternshipListing(btn.getAttribute("data-delete-internship")));
        });
      }

      async function deleteInternshipListing(intId) {
        if (!confirm("Remove this internship opportunity and all its competitive bids?")) return;
        try {
          const res = await fetch("/api/internships/" + encodeURIComponent(intId), {
            method: "DELETE",
            headers: apiHeaders()
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not delete listing");
          state.internships = state.internships.filter(i => i.id !== intId);
          renderInternshipsView(true);
          showToast("Internship listing removed.", "info");
        } catch (err) {
          showToast(err.message, "error");
        }
      }

      async function triggerSmartCounterBid(intId) {
        try {
          const res = await fetch("/api/internships/" + encodeURIComponent(intId) + "/boost-bid", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({})
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Counter-bid failed");
          upsertInternshipLocally(data.internship);
          renderInternshipsView(true);
          if (state.activeArenaInternshipId === intId) renderArenaModal(intId, true);
          showToast("⚡ Smart Counter-Bid placed! You are now Rank #" + data.application.rank + " (" + data.application.competitiveScore + " pts)!", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      }

      function upsertInternshipLocally(updated) {
        if (!updated || !updated.id) return;
        const idx = state.internships.findIndex(i => i.id === updated.id);
        if (idx >= 0) state.internships[idx] = updated;
        else state.internships.unshift(updated);
      }

      function openInternshipArena(intId) {
        state.activeArenaInternshipId = intId;
        state.pendingCvUpload = null;
        renderArenaModal(intId, false);
        openModal("modal-internship-arena");
      }

      function renderArenaModal(intId, preserveForm) {
        const item = (state.internships || []).find(i => i.id === intId);
        if (!item) return;

        const titleEl = document.getElementById("arena-title");
        const metaEl = document.getElementById("arena-company-meta");
        const statusEl = document.getElementById("arena-status-pill");
        const bodyEl = document.getElementById("arena-modal-body");
        if (!bodyEl) return;

        if (titleEl) titleEl.textContent = item.title;
        if (metaEl) metaEl.textContent = item.companyName + " • " + item.location + " • " + item.workMode + " • " + item.duration + " • Ceiling: " + formatCurrencyShort(item.stipendCeiling, item.currency) + "/mo";
        if (statusEl) {
          statusEl.textContent = item.status === "awarded" ? "🏆 AWARDED" : ("🔥 OPEN • " + daysUntil(item.deadline));
          statusEl.style.background = item.status === "awarded" ? "rgba(16,185,129,0.35)" : "rgba(20,184,166,0.28)";
        }

        const apps = item.applications || [];
        const isOwner = Boolean(isCompanyOwnerUser() && (item.companyOwnerId === state.user.id || state.user.role === "Executive Director"));
        const myExisting = state.user ? apps.find(a => a.studentId === state.user.id) : null;

        // Left Column: Ranked Leaderboard
        const leaderboardCards = apps.length === 0
          ? '<div style="padding:36px 20px;text-align:center;background:var(--bg-subtle);border-radius:var(--radius-lg);border:1px dashed var(--border-color);">' +
              '<div style="font-size:2rem;margin-bottom:8px;">🏁</div>' +
              '<strong>No student bids yet</strong>' +
              '<p style="font-size:0.82rem;color:var(--text-muted);margin:6px 0 0;">The first verified student to upload a CV and bid takes the #1 spot!</p>' +
            '</div>'
          : apps.map((a, idx) => {
              const rank = idx + 1;
              const medal = rank === 1 ? "🥇 #1 LEADER" : (rank === 2 ? "🥈 #2" : (rank === 3 ? "🥉 #3" : ("#" + rank)));
              const isMe = state.user && a.studentId === state.user.id;
              const savingsPct = item.stipendCeiling > 0 ? Math.round(((item.stipendCeiling - a.proposedStipend) / item.stipendCeiling) * 100) : 0;
              return '<div class="int-leaderboard-item ' + (rank === 1 ? 'is-rank-1' : '') + ' ' + (a.status === 'awarded' ? 'is-awarded' : '') + '">' +
                '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
                  '<div style="display:flex;align-items:center;gap:10px;">' +
                    '<div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0f766e,#2563eb);color:#fff;display:grid;place-items:center;font-weight:900;font-size:0.82rem;">' + escapeHtml(a.studentAvatar || "ST") + '</div>' +
                    '<div>' +
                      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                        '<strong style="font-size:0.92rem;">' + escapeHtml(a.studentName) + (isMe ? ' (You)' : '') + '</strong>' +
                        '<span style="font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:' + (rank === 1 ? 'rgba(245,158,11,0.18);color:#d97706;' : 'var(--bg-subtle);color:var(--text-muted);') + '">' + medal + '</span>' +
                        (a.status === 'awarded' ? '<span style="font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#10b981;color:#fff;">🏆 WINNER</span>' : '') +
                        (a.status === 'shortlisted' ? '<span style="font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.16);color:#d97706;">⭐ SHORTLISTED</span>' : '') +
                      '</div>' +
                      '<div style="font-size:0.74rem;color:var(--text-muted);">' + escapeHtml(a.university || "Verified SEN Student") + (a.gpa ? ' &bull; GPA ' + escapeHtml(a.gpa) : '') + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div style="text-align:right;">' +
                    '<div style="font-size:1.15rem;font-weight:900;color:#0f766e;">' + Number(a.competitiveScore).toFixed(1) + ' <span style="font-size:0.7rem;font-weight:700;color:var(--text-muted);">/ 100</span></div>' +
                    '<div style="font-size:0.72rem;font-weight:700;color:#059669;">' + formatCurrencyShort(a.proposedStipend, item.currency) + '/mo ' + (savingsPct > 0 ? '(-' + savingsPct + '%)' : '') + '</div>' +
                  '</div>' +
                '</div>' +

                '<div class="int-score-bar-track"><div class="int-score-bar-fill" style="width:' + Math.min(100, Number(a.competitiveScore) || 0) + '%;"></div></div>' +

                '<div style="display:flex;gap:6px;flex-wrap:wrap;font-size:0.71rem;">' +
                  '<span class="int-skill-tag">🎯 Skills: ' + a.skillMatchPct + '%</span>' +
                  '<span class="int-skill-tag">⏱️ ' + a.availabilityHours + ' hrs/wk</span>' +
                  '<span class="int-skill-tag">📅 Start: ' + escapeHtml(a.startDate) + '</span>' +
                  (a.hasCv ? '<span class="int-skill-tag" style="background:rgba(16,185,129,0.14);color:#059669;border-color:rgba(16,185,129,0.3);">📄 CV Verified</span>' : '') +
                '</div>' +

                '<p style="font-size:0.8rem;color:var(--text-main);margin:0;line-height:1.45;background:var(--bg-subtle);padding:9px 11px;border-radius:var(--radius-sm);">' + escapeHtml(a.pitch) + '</p>' +

                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                    (a.hasCv ? '<button type="button" class="btn-secondary" data-view-cv="' + escapeHtml(a.id) + '" style="font-size:0.75rem;padding:6px 11px;font-weight:700;">📄 View / Download CV (' + escapeHtml(a.cvFilename) + ')</button>' : '') +
                    (a.portfolioUrl ? '<a href="' + escapeHtml(a.portfolioUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="font-size:0.75rem;padding:6px 10px;text-decoration:none;">🔗 Portfolio</a>' : '') +
                  '</div>' +
                  (isOwner ? (
                    '<div style="display:flex;gap:6px;">' +
                      (a.status !== 'awarded' ? '<button type="button" class="btn-secondary" data-shortlist-app="' + escapeHtml(a.id) + '" style="font-size:0.74rem;padding:6px 10px;font-weight:700;">' + (a.status === 'shortlisted' ? '★ Unshortlist' : '☆ Shortlist') + '</button>' : '') +
                      (a.status !== 'awarded' && item.status === 'open' ? '<button type="button" class="btn-primary" data-award-app="' + escapeHtml(a.id) + '" style="font-size:0.74rem;padding:6px 12px;background:#10b981;border:none;font-weight:800;">🏆 Award Slot</button>' : '') +
                    '</div>'
                  ) : '') +
                '</div>' +
              '</div>';
            }).join("");

        // Right Column: Student Interactive Bid Composer OR Company Owner Evaluation Panel
        let rightColumnHtml = "";
        if (isStudentUser() && item.status === "open") {
          const defStipend = myExisting ? myExisting.proposedStipend : Math.round(item.stipendCeiling * 0.8);
          const defHours = myExisting ? myExisting.availabilityHours : 35;
          const defStart = myExisting ? myExisting.startDate : "Immediate";
          const defUni = myExisting ? myExisting.university : (state.user.company || "");
          const defGpa = myExisting ? myExisting.gpa : "3.8 / 4.0";
          const defPortfolio = myExisting ? myExisting.portfolioUrl : "";
          const defPitch = myExisting ? myExisting.pitch : "";
          const defMatched = myExisting ? (myExisting.matchedSkills || []) : (item.skills || []).slice(0, Math.max(1, (item.skills || []).length - 1));
          const minSlider = Math.max(100, Math.round(item.stipendCeiling * 0.4));
          const maxSlider = Math.round(item.stipendCeiling * 1.15);

          rightColumnHtml =
            '<div class="int-composer-panel">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
                '<h4 style="margin:0;font-size:0.98rem;font-weight:900;">' + (myExisting ? '⚡ Sharpen Your Competitive Bid' : '⚔️ Enter Competitive Arena') + '</h4>' +
                (myExisting ? '<button type="button" class="btn-secondary" id="btn-arena-auto-beat" style="font-size:0.72rem;padding:5px 10px;border-color:#f59e0b;color:#d97706;font-weight:800;">🚀 Auto-Beat #1</button>' : '') +
              '</div>' +

              // Real-time Score Simulator Gauge
              '<div class="int-sim-card">' +
                '<div style="position:relative;width:68px;height:68px;flex-shrink:0;">' +
                  '<svg viewBox="0 0 68 68" width="68" height="68">' +
                    '<circle cx="34" cy="34" r="28" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="6" />' +
                    '<circle id="sim-score-ring" cx="34" cy="34" r="28" fill="none" stroke="#2dd4bf" stroke-width="6" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="30" transform="rotate(-90 34 34)" />' +
                  '</svg>' +
                  '<div id="sim-score-value" style="position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:0.92rem;color:#fff;">0</div>' +
                '</div>' +
                '<div style="min-width:0;flex:1;">' +
                  '<div id="sim-projected-rank" style="font-size:0.86rem;font-weight:900;color:#5eead4;margin-bottom:3px;">Calculating live rank...</div>' +
                  '<div id="sim-score-breakdown" style="font-size:0.71rem;color:rgba(255,255,255,0.78);line-height:1.4;">Drag sliders, toggle skills &amp; drop your CV to maximize score.</div>' +
                '</div>' +
              '</div>' +

              '<form id="form-student-bid" style="display:flex;flex-direction:column;gap:11px;">' +
                // Stipend slider
                '<div>' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
                    '<label style="font-size:0.75rem;font-weight:800;margin:0;">Monthly Stipend Bid (' + escapeHtml(item.currency) + ')</label>' +
                    '<strong id="bid-stipend-display" style="font-size:0.88rem;color:#0f766e;">' + formatCurrencyShort(defStipend, item.currency) + '/mo</strong>' +
                  '</div>' +
                  '<input type="range" id="bid-stipend-slider" min="' + minSlider + '" max="' + maxSlider + '" step="50" value="' + defStipend + '" style="width:100%;accent-color:#0f766e;cursor:pointer;" />' +
                  '<div style="display:flex;justify-content:space-between;font-size:0.68rem;color:var(--text-subtle);"><span>Aggressive (' + formatCurrencyShort(minSlider, item.currency) + ')</span><span>Ceiling: ' + formatCurrencyShort(item.stipendCeiling, item.currency) + '</span></div>' +
                '</div>' +

                // Interactive Skills Toggle
                '<div>' +
                  '<label style="font-size:0.75rem;font-weight:800;display:block;margin-bottom:6px;">Tap Skills You Match (Up to 40 pts)</label>' +
                  '<div id="bid-skills-selector" style="display:flex;gap:6px;flex-wrap:wrap;">' +
                    (item.skills || []).map(sk => {
                      const active = defMatched.includes(sk);
                      return '<button type="button" class="int-skill-toggle ' + (active ? 'selected' : '') + '" data-skill-val="' + escapeHtml(sk) + '">' + (active ? '✓ ' : '+ ') + escapeHtml(sk) + '</button>';
                    }).join("") +
                  '</div>' +
                '</div>' +

                // Availability + Start Date
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
                  '<div>' +
                    '<div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:700;margin-bottom:4px;"><span>Availability</span><strong id="bid-hours-display">' + defHours + ' hrs/wk</strong></div>' +
                    '<input type="range" id="bid-hours-slider" min="15" max="40" step="1" value="' + defHours + '" style="width:100%;accent-color:#0f766e;cursor:pointer;" />' +
                  '</div>' +
                  '<div>' +
                    '<label style="font-size:0.74rem;font-weight:700;display:block;margin-bottom:4px;">Start Availability</label>' +
                    '<select id="bid-start-select" class="form-control" style="height:34px;font-size:0.78rem;padding:0 8px;">' +
                      '<option value="Immediate"' + (defStart === "Immediate" ? " selected" : "") + '>Immediate</option>' +
                      '<option value="In 1 Week"' + (defStart === "In 1 Week" ? " selected" : "") + '>In 1 Week</option>' +
                      '<option value="In 2 Weeks"' + (defStart === "In 2 Weeks" ? " selected" : "") + '>In 2 Weeks</option>' +
                      '<option value="Next Month"' + (defStart === "Next Month" ? " selected" : "") + '>Next Month</option>' +
                    '</select>' +
                  '</div>' +
                '</div>' +

                // CV Drag & Drop Upload Zone
                '<div>' +
                  '<label style="font-size:0.75rem;font-weight:800;display:block;margin-bottom:5px;">Upload CV / Resume * (+13 Bonus Points)</label>' +
                  '<div class="int-cv-dropzone ' + (myExisting && myExisting.hasCv ? 'has-file' : '') + '" id="bid-cv-dropzone">' +
                    '<input type="file" id="bid-cv-file-input" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg" style="display:none;" />' +
                    '<div id="bid-cv-status">' +
                      (myExisting && myExisting.hasCv
                        ? '<div style="font-weight:800;color:#059669;font-size:0.82rem;">✓ CV Attached: ' + escapeHtml(myExisting.cvFilename) + '</div><div style="font-size:0.72rem;color:var(--text-muted);margin-top:3px;">Click or drop a new file to replace your CV</div>'
                        : '<div style="font-size:1.3rem;margin-bottom:4px;">📄</div><div style="font-weight:800;font-size:0.82rem;">Drop your CV here or click to browse</div><div style="font-size:0.71rem;color:var(--text-muted);margin-top:2px;">PDF, DOCX, DOC, TXT or Image (Max 5 MB)</div>') +
                    '</div>' +
                  '</div>' +
                '</div>' +

                // University + GPA
                '<div style="display:grid;grid-template-columns:1.5fr 0.8fr;gap:10px;">' +
                  '<input type="text" id="bid-university" class="form-control" placeholder="University / Program" value="' + escapeHtml(defUni) + '" style="height:36px;font-size:0.78rem;" />' +
                  '<input type="text" id="bid-gpa" class="form-control" placeholder="GPA (e.g. 3.8)" value="' + escapeHtml(defGpa) + '" style="height:36px;font-size:0.78rem;" />' +
                '</div>' +

                '<input type="url" id="bid-portfolio" class="form-control" placeholder="Portfolio / GitHub / LinkedIn URL (+2 Bonus Pts)" value="' + escapeHtml(defPortfolio) + '" style="height:36px;font-size:0.78rem;" />' +

                '<textarea id="bid-pitch" class="form-control" rows="3" required placeholder="Why should this company select you? Highlight projects, speed to impact, and relevant wins..." style="font-size:0.8rem;">' + escapeHtml(defPitch) + '</textarea>' +

                '<button type="submit" class="btn-primary" id="btn-submit-student-bid" style="justify-content:center;padding:11px;font-weight:800;background:linear-gradient(135deg,#0f766e,#14b8a6);border:none;">' +
                  (myExisting ? '⚡ Update My Bid &amp; Climb Leaderboard' : '🚀 Submit Competitive Bid &amp; CV') +
                '</button>' +
              '</form>' +
            '</div>';
        } else if (isCompanyOwnerUser()) {
          const topCand = apps[0];
          const shortlisted = apps.filter(a => a.status === "shortlisted").length;
          rightColumnHtml =
            '<div class="int-composer-panel">' +
              '<h4 style="margin:0;font-size:0.98rem;font-weight:900;">🏢 Employer Evaluation Studio</h4>' +
              '<p style="font-size:0.8rem;color:var(--text-muted);margin:0;line-height:1.5;">Candidates are automatically ranked on a 100-point scale combining <strong>Required Skill Match (40 pts)</strong>, <strong>Stipend Competitiveness (30 pts)</strong>, <strong>Weekly Hours (15 pts)</strong>, and <strong>Verified CV + Portfolio (15 pts)</strong>.</p>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
                '<div style="background:var(--bg-surface);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border-color);">' +
                  '<span style="font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);display:block;">Shortlisted</span>' +
                  '<strong style="font-size:1.25rem;font-weight:900;">' + shortlisted + '</strong>' +
                '</div>' +
                '<div style="background:var(--bg-surface);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border-color);">' +
                  '<span style="font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);display:block;">Open Slots</span>' +
                  '<strong style="font-size:1.25rem;font-weight:900;">' + item.slots + '</strong>' +
                '</div>' +
              '</div>' +
              (topCand ? (
                '<div style="background:linear-gradient(135deg,#0b192c,#102a43);color:#fff;padding:14px;border-radius:var(--radius-md);">' +
                  '<div style="font-size:0.7rem;font-weight:800;color:#5eead4;text-transform:uppercase;margin-bottom:4px;">🥇 #1 Recommended Candidate</div>' +
                  '<div style="font-weight:900;font-size:1rem;">' + escapeHtml(topCand.studentName) + '</div>' +
                  '<div style="font-size:0.76rem;color:rgba(255,255,255,0.78);margin:3px 0 10px;">Score: ' + topCand.competitiveScore + ' pts &bull; Bid: ' + formatCurrencyShort(topCand.proposedStipend, item.currency) + '/mo</div>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                    (topCand.hasCv ? '<button type="button" class="btn-secondary" data-view-cv="' + escapeHtml(topCand.id) + '" style="font-size:0.74rem;padding:6px 10px;background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.25);">📄 Inspect CV</button>' : '') +
                    (isOwner && item.status === "open" && topCand.status !== "awarded" ? '<button type="button" class="btn-primary" data-award-app="' + escapeHtml(topCand.id) + '" style="font-size:0.74rem;padding:6px 12px;background:#10b981;border:none;font-weight:800;">🏆 Award #1 Candidate</button>' : '') +
                  '</div>' +
                '</div>'
              ) : '') +
              '<div style="padding:12px;border-radius:var(--radius-md);background:var(--bg-surface);border:1px solid var(--border-color);font-size:0.76rem;color:var(--text-muted);">' +
                '<strong>Want to test the Student Competitive Bidding UI?</strong><br/>' +
                '<button type="button" class="btn-secondary" id="btn-arena-switch-student" style="margin-top:8px;width:100%;justify-content:center;font-weight:700;">🎓 Switch to Kwame (Student Demo)</button>' +
              '</div>' +
            '</div>';
        } else {
          rightColumnHtml =
            '<div class="int-composer-panel" style="text-align:center;padding:28px 18px;">' +
              '<div style="font-size:2.2rem;">🎓</div>' +
              '<h4 style="margin:4px 0;font-size:1rem;font-weight:900;">' + (item.status === "awarded" ? "This Arena Has Been Awarded" : "Sign In as a Student to Bid") + '</h4>' +
              '<p style="font-size:0.8rem;color:var(--text-muted);margin:0 0 10px;">' + (item.status === "awarded" ? "All available internship slots for this listing have been filled." : "Only accounts registered under the Student role can upload CVs and place competitive bids.") + '</p>' +
              (item.status === "open" ? '<button type="button" class="btn-primary" id="btn-arena-switch-student" style="justify-content:center;width:100%;">🎓 1-Click Student Login (Kwame)</button>' : '') +
            '</div>';
        }

        bodyEl.innerHTML =
          '<div class="int-arena-grid">' +
            '<div style="display:flex;flex-direction:column;gap:12px;">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
                '<h4 style="margin:0;font-size:0.98rem;font-weight:900;">🏆 Live Competitive Leaderboard (' + apps.length + ')</h4>' +
                '<span style="font-size:0.74rem;color:var(--text-muted);">Ranked live by Score &amp; Stipend Value</span>' +
              '</div>' +
              '<div style="background:var(--bg-subtle);padding:12px 14px;border-radius:var(--radius-md);border:1px solid var(--border-color);font-size:0.8rem;color:var(--text-muted);line-height:1.5;">' +
                '<strong style="color:var(--text-main);">Role Brief:</strong> ' + escapeHtml(item.description) +
              '</div>' +
              leaderboardCards +
            '</div>' +
            rightColumnHtml +
          '</div>';

        // Wire Leaderboard CV View, Shortlist, Award buttons
        bodyEl.querySelectorAll("[data-view-cv]").forEach(btn => {
          btn.addEventListener("click", () => openCvViewer(btn.getAttribute("data-view-cv")));
        });
        bodyEl.querySelectorAll("[data-shortlist-app]").forEach(btn => {
          btn.addEventListener("click", () => toggleShortlistCandidate(item.id, btn.getAttribute("data-shortlist-app")));
        });
        bodyEl.querySelectorAll("[data-award-app]").forEach(btn => {
          btn.addEventListener("click", () => awardInternshipCandidate(item.id, btn.getAttribute("data-award-app")));
        });
        document.getElementById("btn-arena-switch-student")?.addEventListener("click", async () => {
          try {
            await api.login("student@sen.hub", "password123");
            showToast("Signed in as Kwame Boateng (Student Competitor)!", "success");
            renderInternshipsView(true);
            renderArenaModal(item.id, false);
          } catch (e) { openModal("modal-auth"); }
        });

        // Wire Interactive Student Score Simulator & CV Dropzone
        const bidForm = document.getElementById("form-student-bid");
        if (bidForm) {
          const stipendSlider = document.getElementById("bid-stipend-slider");
          const stipendDisplay = document.getElementById("bid-stipend-display");
          const hoursSlider = document.getElementById("bid-hours-slider");
          const hoursDisplay = document.getElementById("bid-hours-display");
          const portfolioInput = document.getElementById("bid-portfolio");
          const skillsWrap = document.getElementById("bid-skills-selector");
          const dropzone = document.getElementById("bid-cv-dropzone");
          const fileInput = document.getElementById("bid-cv-file-input");
          const cvStatus = document.getElementById("bid-cv-status");

          function getSelectedSkills() {
            return Array.from(skillsWrap.querySelectorAll(".int-skill-toggle.selected")).map(el => el.getAttribute("data-skill-val"));
          }

          function updateLiveSimulator() {
            const proposed = Number(stipendSlider.value) || item.stipendCeiling;
            const hrs = Number(hoursSlider.value) || 30;
            const matched = getSelectedSkills();
            const hasCv = Boolean(state.pendingCvUpload || (myExisting && myExisting.hasCv));
            const port = portfolioInput.value.trim();

            stipendDisplay.textContent = formatCurrencyShort(proposed, item.currency) + "/mo";
            hoursDisplay.textContent = hrs + " hrs/wk";

            const sim = computePreviewScore(item.skills, item.stipendCeiling, matched, proposed, hrs, hasCv, port);
            const ring = document.getElementById("sim-score-ring");
            const valEl = document.getElementById("sim-score-value");
            const rankEl = document.getElementById("sim-projected-rank");
            const breakEl = document.getElementById("sim-score-breakdown");

            if (valEl) valEl.textContent = sim.total.toFixed(0);
            if (ring) {
              const offset = 176 - (176 * Math.min(100, sim.total) / 100);
              ring.style.strokeDashoffset = String(offset);
              ring.style.stroke = sim.total >= 85 ? "#10b981" : (sim.total >= 65 ? "#2dd4bf" : "#f59e0b");
            }

            const others = apps.filter(a => !state.user || a.studentId !== state.user.id);
            const higherCount = others.filter(a => (a.competitiveScore > sim.total) || (a.competitiveScore === sim.total && a.proposedStipend < proposed)).length;
            const projRank = higherCount + 1;
            if (rankEl) {
              rankEl.textContent = projRank === 1
                ? "🥇 Projected Rank #1 — NEW ARENA LEADER!"
                : "⚔️ Projected Rank #" + projRank + " of " + (others.length + 1) + " competitors";
              rankEl.style.color = projRank === 1 ? "#fde047" : "#5eead4";
            }
            if (breakEl) {
              breakEl.textContent = "Skills " + sim.skillPoints + "/40 • Stipend " + sim.stipendPoints + "/30 • Hours " + sim.availabilityPoints + "/15 • CV " + (sim.cvPoints + sim.portfolioPoints) + "/15";
            }
          }

          stipendSlider.addEventListener("input", updateLiveSimulator);
          hoursSlider.addEventListener("input", updateLiveSimulator);
          portfolioInput.addEventListener("input", updateLiveSimulator);
          skillsWrap.querySelectorAll(".int-skill-toggle").forEach(btn => {
            btn.addEventListener("click", () => {
              const isSel = btn.classList.toggle("selected");
              const val = btn.getAttribute("data-skill-val");
              btn.textContent = (isSel ? "✓ " : "+ ") + val;
              updateLiveSimulator();
            });
          });

          function handleCvFile(file) {
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) {
              showToast("CV file exceeds 5 MB limit. Please choose a smaller file.", "error");
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              state.pendingCvUpload = {
                filename: file.name,
                mime: file.type || "application/octet-stream",
                size: file.size,
                data: reader.result
              };
              dropzone.classList.add("has-file");
              const kb = Math.max(1, Math.round(file.size / 1024));
              cvStatus.innerHTML =
                '<div style="font-weight:800;color:#059669;font-size:0.82rem;">✓ CV Ready: ' + escapeHtml(file.name) + ' (' + kb + ' KB)</div>' +
                '<div style="font-size:0.72rem;color:var(--text-muted);margin-top:3px;">+13 Verified CV Bonus Unlocked • Click to replace</div>';
              updateLiveSimulator();
              showToast("CV loaded: " + file.name, "success");
            };
            reader.readAsDataURL(file);
          }

          dropzone.addEventListener("click", () => fileInput.click());
          fileInput.addEventListener("change", () => {
            if (fileInput.files && fileInput.files[0]) handleCvFile(fileInput.files[0]);
          });
          dropzone.addEventListener("dragover", e => { e.preventDefault(); dropzone.classList.add("drag-over"); });
          dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
          dropzone.addEventListener("drop", e => {
            e.preventDefault();
            dropzone.classList.remove("drag-over");
            if (e.dataTransfer.files && e.dataTransfer.files[0]) handleCvFile(e.dataTransfer.files[0]);
          });

          document.getElementById("btn-arena-auto-beat")?.addEventListener("click", () => {
            triggerSmartCounterBid(item.id);
          });

          updateLiveSimulator();

          bidForm.addEventListener("submit", async e => {
            e.preventDefault();
            const submitBtn = document.getElementById("btn-submit-student-bid");
            const payload = {
              proposedStipend: Number(stipendSlider.value),
              availabilityHours: Number(hoursSlider.value),
              startDate: document.getElementById("bid-start-select").value,
              matchedSkills: getSelectedSkills(),
              university: document.getElementById("bid-university").value.trim(),
              gpa: document.getElementById("bid-gpa").value.trim(),
              portfolioUrl: portfolioInput.value.trim(),
              pitch: document.getElementById("bid-pitch").value.trim()
            };
            if (state.pendingCvUpload) {
              payload.cvFilename = state.pendingCvUpload.filename;
              payload.cvMime = state.pendingCvUpload.mime;
              payload.cvSize = state.pendingCvUpload.size;
              payload.cvData = state.pendingCvUpload.data;
            }
            if (!payload.cvData && !(myExisting && myExisting.hasCv)) {
              showToast("Please upload your CV / Resume before submitting your competitive bid.", "error");
              return;
            }
            submitBtn.disabled = true;
            submitBtn.textContent = "Submitting competitive bid...";
            try {
              const res = await fetch("/api/internships/" + encodeURIComponent(item.id) + "/apply", {
                method: "POST",
                headers: { ...apiHeaders(), "Content-Type": "application/json" },
                body: JSON.stringify(payload)
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Failed to submit bid");
              state.pendingCvUpload = null;
              upsertInternshipLocally(data.internship);
              renderInternshipsView(true);
              renderArenaModal(item.id, false);
              showToast(
                (data.application.rank === 1 ? "🥇 YOU TOOK #1 LEAD! " : "⚔️ Bid Placed! ") +
                "Rank #" + data.application.rank + " • Score: " + data.application.competitiveScore + " pts",
                "success"
              );
            } catch (err) {
              showToast(err.message, "error");
              submitBtn.disabled = false;
              submitBtn.textContent = myExisting ? "⚡ Update My Bid & Climb Leaderboard" : "🚀 Submit Competitive Bid & CV";
            }
          });
        }
      }

      async function openCvViewer(appId) {
        const titleEl = document.getElementById("cv-viewer-title");
        const metaEl = document.getElementById("cv-viewer-meta");
        const bodyEl = document.getElementById("cv-viewer-body");
        const dlBtn = document.getElementById("cv-viewer-download-btn");
        if (titleEl) titleEl.textContent = "📄 Loading CV...";
        if (bodyEl) bodyEl.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);">Fetching candidate CV...</div>';
        openModal("modal-cv-viewer");

        try {
          const res = await fetch("/api/internships/applications/" + encodeURIComponent(appId) + "/cv", { headers: apiHeaders() });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not load CV");
          const kb = Math.max(1, Math.round((data.cvSize || 0) / 1024));
          if (titleEl) titleEl.textContent = "📄 " + data.studentName + " — CV";
          if (metaEl) metaEl.textContent = data.cvFilename + " (" + kb + " KB) • " + (data.university || "SEN Student");
          if (dlBtn) {
            dlBtn.href = data.cvData;
            dlBtn.setAttribute("download", data.cvFilename || "Candidate_CV");
          }

          const mime = String(data.cvMime || "").toLowerCase();
          if (mime.includes("pdf")) {
            bodyEl.innerHTML = '<iframe src="' + data.cvData + '" style="width:100%;height:58vh;border:1px solid var(--border-color);border-radius:10px;background:#fff;"></iframe>';
          } else if (mime.startsWith("image/")) {
            bodyEl.innerHTML = '<div style="text-align:center;"><img src="' + data.cvData + '" alt="Candidate CV" style="max-width:100%;max-height:58vh;border-radius:10px;box-shadow:var(--shadow-md);" /></div>';
          } else if (mime.startsWith("text/") || String(data.cvFilename || "").toLowerCase().endsWith(".txt")) {
            const b64Part = String(data.cvData || "").split(",")[1] || "";
            let decoded = "";
            try { decoded = atob(b64Part); } catch (e) { decoded = "Preview unavailable — click Download CV below."; }
            bodyEl.innerHTML = '<pre style="white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.82rem;line-height:1.55;background:#ffffff;color:#0f172a;padding:22px;border-radius:12px;border:1px solid #cbd5e1;margin:0;box-shadow:0 6px 18px rgba(15,23,42,0.06);">' + escapeHtml(decoded) + '</pre>';
          } else {
            bodyEl.innerHTML =
              '<div style="text-align:center;padding:36px 20px;background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);">' +
                '<div style="font-size:2.4rem;margin-bottom:8px;">📑</div>' +
                '<strong>' + escapeHtml(data.cvFilename) + '</strong>' +
                '<p style="font-size:0.82rem;color:var(--text-muted);margin:6px 0 0;">Word/binary document attached (' + kb + ' KB). Click <strong>Download CV</strong> below to open locally.</p>' +
              '</div>';
          }
        } catch (err) {
          if (bodyEl) bodyEl.innerHTML = '<div style="text-align:center;padding:24px;color:var(--rose);">' + escapeHtml(err.message) + '</div>';
        }
      }

      async function toggleShortlistCandidate(intId, appId) {
        try {
          const res = await fetch("/api/internships/" + encodeURIComponent(intId) + "/shortlist", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({ applicationId: appId })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not update shortlist");
          upsertInternshipLocally(data.internship);
          renderInternshipsView(true);
          renderArenaModal(intId, false);
          showToast(data.status === "shortlisted" ? "⭐ Candidate shortlisted!" : "Removed from shortlist.", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      }

      async function awardInternshipCandidate(intId, appId) {
        if (!confirm("Award this internship placement to the selected student?")) return;
        try {
          const res = await fetch("/api/internships/" + encodeURIComponent(intId) + "/award", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({ applicationId: appId })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not award internship");
          upsertInternshipLocally(data.internship);
          renderInternshipsView(true);
          renderArenaModal(intId, false);
          showToast("🏆 Internship placement officially awarded!", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      }

      // Wire Controls in #view-internships
      document.querySelectorAll(".int-subtab").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".int-subtab").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          state.internshipTab = btn.getAttribute("data-int-tab") || "all";
          renderInternshipsView(true);
        });
      });

      document.querySelectorAll(".int-dept-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".int-dept-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          state.internshipDept = btn.getAttribute("data-int-dept") || "all";
          renderInternshipsView(true);
        });
      });

      document.getElementById("int-search-input")?.addEventListener("input", e => {
        state.internshipSearch = e.target.value || "";
        renderInternshipsView(true);
      });
      document.getElementById("int-mode-filter")?.addEventListener("change", e => {
        state.internshipMode = e.target.value || "all";
        renderInternshipsView(true);
      });
      document.getElementById("int-sort-select")?.addEventListener("change", e => {
        state.internshipSort = e.target.value || "competitive";
        renderInternshipsView(true);
      });

      document.getElementById("btn-int-role-switch")?.addEventListener("click", () => openModal("modal-auth"));

      document.getElementById("btn-int-open-post")?.addEventListener("click", () => {
        if (!state.isAuthenticated) {
          showToast("Sign in as a Company Owner or Business Partner to publish internships.", "info");
          openModal("modal-auth");
          return;
        }
        if (isStudentUser()) {
          showToast("Only Company Owners / Business Partners can post internship opportunities.", "error");
          return;
        }
        const compInput = document.getElementById("int-post-company");
        const deadInput = document.getElementById("int-post-deadline");
        if (compInput && !compInput.value) compInput.value = state.user.company || state.user.name || "";
        if (deadInput && !deadInput.value) deadInput.value = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
        openModal("modal-post-internship");
      });

      document.getElementById("form-post-internship")?.addEventListener("submit", async e => {
        e.preventDefault();
        const payload = {
          title: document.getElementById("int-post-title").value.trim(),
          companyName: document.getElementById("int-post-company").value.trim(),
          department: document.getElementById("int-post-dept").value,
          location: document.getElementById("int-post-location").value.trim(),
          workMode: document.getElementById("int-post-mode").value,
          duration: document.getElementById("int-post-duration").value,
          stipendCeiling: Number(document.getElementById("int-post-stipend").value),
          currency: document.getElementById("int-post-currency").value,
          slots: Number(document.getElementById("int-post-slots").value) || 1,
          deadline: document.getElementById("int-post-deadline").value,
          skills: document.getElementById("int-post-skills").value.split(",").map(s => s.trim()).filter(Boolean),
          description: document.getElementById("int-post-desc").value.trim()
        };
        try {
          const res = await fetch("/api/internships", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not post internship");
          upsertInternshipLocally(data);
          closeModal("modal-post-internship");
          e.target.reset();
          renderInternshipsView(true);
          showToast("🚀 Internship opportunity published to live competitive arena!", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      // Live WebSocket Updates
      window.handleInternshipWsPacket = function(packet) {
        if (packet.type === "internship_created" && packet.internship) {
          upsertInternshipLocally(packet.internship);
          state.internshipRadarEvents.unshift({ icon: "🆕", text: packet.internship.companyName + " posted: " + packet.internship.title });
          showToast("🆕 New Internship Arena: " + packet.internship.title + " (" + packet.internship.companyName + ")", "info");
        } else if (packet.type === "internship_bid_placed" && packet.internship) {
          upsertInternshipLocally(packet.internship);
          const app = packet.application;
          if (app) {
            state.internshipRadarEvents.unshift({
              icon: app.rank === 1 ? "🥇" : "⚡",
              text: app.studentName + (packet.isBoost ? " counter-bid to #" : " bid #") + app.rank + " on " + packet.internship.title + " (" + app.competitiveScore + " pts)"
            });
          }
        } else if (packet.type === "internship_updated" && packet.internship) {
          upsertInternshipLocally(packet.internship);
        } else if (packet.type === "internship_awarded" && packet.internship) {
          upsertInternshipLocally(packet.internship);
          state.internshipRadarEvents.unshift({
            icon: "🏆",
            text: packet.winnerName + " won " + packet.internship.title + " at " + packet.internship.companyName + "!"
          });
          showToast("🏆 Internship Awarded: " + packet.winnerName + " selected for " + packet.internship.title + "!", "success");
        } else if (packet.type === "internship_deleted" && packet.internshipId) {
          state.internships = state.internships.filter(i => i.id !== packet.internshipId);
        }

        updateInternshipBadges();
        if (state.activeView === "internships") {
          renderInternshipsView(true);
          if (packet.internshipId) {
            const card = document.querySelector('[data-int-card-id="' + packet.internshipId + '"]');
            if (card) {
              card.classList.remove("int-card-flash");
              void card.offsetWidth;
              card.classList.add("int-card-flash");
            }
          }
        }
        if (state.activeArenaInternshipId && packet.internshipId === state.activeArenaInternshipId) {
          const modal = document.getElementById("modal-internship-arena");
          if (modal && modal.classList.contains("open")) {
            renderArenaModal(state.activeArenaInternshipId, false);
          }
        }
      };

      window.renderInternshipsView = renderInternshipsView;
      window.openInternshipArena = openInternshipArena;
      window.fetchInternships = fetchInternships;

      // Bootstrap initial load so badges & counts are live immediately
      setTimeout(() => fetchInternships(true), 250);
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + internshipJsEngine + '\n  </script>', 'Internship JS Engine');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully installed Internship Portal & Competitive Bidding UI into index.html!');
