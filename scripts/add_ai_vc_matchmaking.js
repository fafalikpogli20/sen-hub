// scripts/add_ai_vc_matchmaking.js
// Builds the "AI VC Matchmaking" tab (modeled on saastr.ai/vc-matchmaking)
// with AI Fit Scoring, Pitch Deck Readiness, Simulated Partner Feedback,
// Active VC Directory, Warm Intro Pipeline, and SaaS Valuation Calculator.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="view-vc-match"')) {
  console.log('AI VC Matchmaking tab already installed — skipping.');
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
const vcCss = `
    /* =========================================================================
       AI VC MATCHMAKING SUITE (INSPIRED BY SAASTR.AI)
       ========================================================================= */
    .vc-hero-banner {
      background: linear-gradient(135deg, #090d1a 0%, #131b3a 48%, #0f4c5c 100%);
      color: #ffffff;
      border-radius: var(--radius-xl);
      padding: 26px 28px;
      margin-bottom: 20px;
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(99, 102, 241, 0.35);
      box-shadow: 0 18px 40px rgba(9, 13, 26, 0.24);
    }
    .vc-hero-banner::after {
      content: "";
      position: absolute;
      right: -50px;
      top: -50px;
      width: 260px;
      height: 260px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.36) 0%, transparent 70%);
      pointer-events: none;
    }
    .vc-ai-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(99, 102, 241, 0.22);
      border: 1px solid rgba(165, 180, 252, 0.42);
      color: #c7d2fe;
      font-size: 0.71rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .vc-subtabs {
      display: inline-flex;
      gap: 5px;
      padding: 4px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      flex-wrap: wrap;
    }
    .vc-subtab {
      border: none;
      background: transparent;
      color: var(--text-muted);
      padding: 8px 15px;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .vc-subtab.active {
      background: linear-gradient(135deg, #4f46e5, #0f766e);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);
    }
    .vc-matcher-split {
      display: grid;
      grid-template-columns: minmax(320px, 0.92fr) minmax(380px, 1.35fr);
      gap: 20px;
      align-items: start;
    }
    .vc-intake-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 13px;
    }
    .vc-preset-chip {
      border: 1px solid var(--border-color);
      background: var(--bg-subtle);
      color: var(--text-main);
      padding: 6px 10px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .vc-preset-chip:hover {
      border-color: #4f46e5;
      background: rgba(79, 70, 229, 0.1);
      color: #4f46e5;
    }
    .vc-deck-drop {
      border: 2px dashed var(--border-color);
      border-radius: var(--radius-md);
      padding: 14px;
      text-align: center;
      cursor: pointer;
      background: var(--bg-subtle);
      transition: all 0.18s ease;
    }
    .vc-deck-drop:hover,
    .vc-deck-drop.has-file {
      border-color: #4f46e5;
      background: rgba(79, 70, 229, 0.06);
    }
    .vc-intel-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }
    .vc-intel-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .vc-partner-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .vc-partner-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-top: 3px solid #4f46e5;
      border-radius: var(--radius-md);
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .vc-match-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .vc-match-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 30px rgba(15, 23, 42, 0.09);
      border-color: rgba(79, 70, 229, 0.45);
    }
    .vc-match-card.top-fit {
      border-color: rgba(16, 185, 129, 0.45);
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.04), var(--bg-surface));
    }
    .vc-fit-badge {
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 900;
      white-space: nowrap;
    }
    .vc-fit-badge.high {
      background: rgba(16, 185, 129, 0.16);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }
    .vc-fit-badge.mid {
      background: rgba(79, 70, 229, 0.14);
      color: #4f46e5;
      border: 1px solid rgba(79, 70, 229, 0.3);
    }
    .vc-fit-badge.low {
      background: rgba(245, 158, 11, 0.15);
      color: #d97706;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .vc-mini-bars {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      background: var(--bg-subtle);
      padding: 9px 11px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }
    .vc-dir-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
      gap: 16px;
    }
    .vc-val-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 1020px) {
      .vc-matcher-split { grid-template-columns: 1fr; }
      .vc-intel-grid { grid-template-columns: 1fr; }
      .vc-partner-grid { grid-template-columns: 1fr; }
      .vc-val-grid { grid-template-columns: 1fr; }
      .vc-mini-bars { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
`;

html = replaceOnce(html, '</style>', vcCss + '\n  </style>', 'VC Matchmaking CSS');

// ============================================================================
// 2. NAVIGATION ITEMS (Sidebar, Top Tab Ribbon, Mobile Hub)
// ============================================================================
const sidebarAnchor = `          <button class="nav-btn" data-view="internships" type="button" title="Shortcut: Press I">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            </span>
            <span>Internship Portal</span>
            <span class="badge-count" id="badge-internship-count" style="background: #0f766e; color: #fff;">4</span>
            <span class="shortcut-key">I</span>
          </button>`;

const sidebarReplacement = sidebarAnchor + `

          <button class="nav-btn" data-view="vc-match" type="button" title="Shortcut: Press V">
            <span class="nav-icon">
              <svg viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
            </span>
            <span>AI VC Matchmaking</span>
            <span class="badge-count" id="badge-vc-count" style="background: linear-gradient(135deg, #4f46e5, #0f766e); color: #fff;">AI</span>
            <span class="shortcut-key">V</span>
          </button>`;

html = replaceOnce(html, sidebarAnchor, sidebarReplacement, 'Sidebar AI VC Matchmaking item');

const topTabAnchor = `            <button class="d-tab-link" data-view="internships" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
              </span>
              <span>Internship Portal</span>
              <span class="d-tab-badge" id="top-badge-internships" style="background: #0f766e; color: #fff;">4</span>
            </button>`;

const topTabReplacement = topTabAnchor + `

            <button class="d-tab-link" data-view="vc-match" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
              </span>
              <span>AI VC Match</span>
              <span class="d-tab-badge" id="top-badge-vc" style="background: #4f46e5; color: #fff;">18</span>
            </button>`;

html = replaceOnce(html, topTabAnchor, topTabReplacement, 'Top ribbon AI VC Match tab');

const mobileHubAnchor = `                  <span class="mobile-tab-desc">Competitive student bids &amp; CVs</span>
                </div>
              </div>`;

const mobileHubReplacement = mobileHubAnchor + `

              <!-- AI VC Matchmaking -->
              <div class="mobile-tab-card" data-open-grid-tab="vc-match">
                <div class="mobile-tab-icon" style="background: linear-gradient(135deg, #4f46e5, #0f766e);">
                  <svg viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
                </div>
                <div class="mobile-tab-meta">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                    <strong class="mobile-tab-title">AI VC Matchmaking</strong>
                    <span class="badge" id="hub-badge-vc" style="background: rgba(79, 70, 229, 0.15); color: #4f46e5; font-size: 0.65rem; font-weight: 800;">AI</span>
                  </div>
                  <span class="mobile-tab-desc">Match startup metrics &amp; deck to VCs</span>
                </div>
              </div>`;

html = replaceOnce(html, mobileHubAnchor, mobileHubReplacement, 'Mobile Hub AI VC Matchmaking card');

// ============================================================================
// 3. PAGE VIEW SECTION: #view-vc-match (Inserted right after #view-internships)
// ============================================================================
const internshipsEndAnchor = `            <!-- Internship Cards Grid -->
            <div class="int-cards-grid" id="int-cards-grid">
              <!-- Cards injected dynamically -->
            </div>
          </section>`;

const vcViewHtml = internshipsEndAnchor + `

          <!-- ================================================================
               VIEW 13: AI VC MATCHMAKING (INSPIRED BY SAASTR.AI/VC-MATCHMAKING)
               ================================================================ -->
          <section class="page-view" id="view-vc-match" aria-label="SEN AI VC Matchmaking and Fundraising Suite">
            <!-- Executive AI Hero Banner -->
            <div class="vc-hero-banner">
              <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; flex-wrap: wrap; position: relative; z-index: 2;">
                <div style="max-width: 700px;">
                  <div class="vc-ai-pill">
                    <span>✨ AI-Powered Fundraising Engine &bull; Inspired by SaaStr.ai</span>
                  </div>
                  <h1 style="font-size: 1.75rem; font-weight: 900; margin: 0 0 8px; letter-spacing: -0.02em; color: #ffffff;">AI VC Matchmaking</h1>
                  <p style="font-size: 0.88rem; color: rgba(255,255,255,0.84); margin: 0; line-height: 1.55;">
                    Stop wasting weeks on cold emails. Input your stage, ARR, growth rate, and pitch deck — our AI scores your fit across <strong>18+ active global B2B, AI &amp; Pan-African VCs</strong> with thesis alignment, valuation benchmarks, candid partner feedback, and warm intro pipelines.
                  </p>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                  <button type="button" class="btn-primary" id="btn-vc-open-add" style="background: linear-gradient(135deg, #6366f1, #0f766e); border: none; color: #ffffff; font-weight: 800; padding: 10px 16px;">
                    <span>+ Add VC Fund</span>
                  </button>
                  <a href="https://saastr.ai/vc-matchmaking" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.24); color: #ffffff; text-decoration: none; font-size: 0.78rem; padding: 10px 14px;">
                    <span>🌐 SaaStr.ai Inspiration ↗</span>
                  </a>
                </div>
              </div>

              <!-- Quick Trust Stats Strip -->
              <div style="display: flex; gap: 18px; flex-wrap: wrap; margin-top: 18px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.14); font-size: 0.77rem; color: rgba(255,255,255,0.86); position: relative; z-index: 2;">
                <span>🏦 <strong id="vc-hero-fund-count">18</strong> Curated Active VCs</span>
                <span>🎯 <strong>5-Factor</strong> AI Fit Algorithm</span>
                <span>📄 <strong>Pitch Deck</strong> Readiness &amp; Partner Critique</span>
                <span>🤝 <strong id="vc-hero-intro-count">2</strong> Active Warm Intros</span>
              </div>
            </div>

            <!-- Sub-Tab Navigation -->
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 18px;">
              <div class="vc-subtabs" role="tablist">
                <button type="button" class="vc-subtab active" data-vc-tab="matcher">✨ AI Matchmaker &amp; Deck Review</button>
                <button type="button" class="vc-subtab" data-vc-tab="directory">🏦 Active VC Directory</button>
                <button type="button" class="vc-subtab" data-vc-tab="intros">🤝 Warm Intro Pipeline</button>
                <button type="button" class="vc-subtab" data-vc-tab="valuation">📊 Valuation Calculator</button>
              </div>
            </div>

            <!-- PANEL 1: AI MATCHMAKER & PITCH DECK ANALYZER -->
            <div id="vc-panel-matcher" style="display: block;">
              <div class="vc-matcher-split">
                <!-- Left Column: Startup Intake & Pitch Deck -->
                <div class="vc-intake-card">
                  <div>
                    <h3 style="margin: 0 0 4px; font-size: 1.05rem; font-weight: 900;">1. Enter Your Startup Profile</h3>
                    <span style="font-size: 0.76rem; color: var(--text-muted);">Try a 1-click preset or enter your live metrics below.</span>
                  </div>

                  <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                    <button type="button" class="vc-preset-chip" data-vc-preset="ai_saas">⚡ AI B2B SaaS ($420K ARR)</button>
                    <button type="button" class="vc-preset-chip" data-vc-preset="ghana_fintech">🌍 Ghana Fintech ($180K ARR)</button>
                    <button type="button" class="vc-preset-chip" data-vc-preset="series_a">🚀 Enterprise Scaleup ($2.4M ARR)</button>
                  </div>

                  <form id="form-vc-match" style="display: flex; flex-direction: column; gap: 11px;">
                    <div class="form-group" style="margin: 0;">
                      <label style="font-size: 0.74rem; font-weight: 800;">Startup / Company Name *</label>
                      <input type="text" id="vc-in-name" class="form-control" value="SEN Commerce Cloud" required style="height: 38px;" />
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                      <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.74rem; font-weight: 800;">Funding Stage</label>
                        <select id="vc-in-stage" class="form-control" style="height: 38px;">
                          <option value="Pre-Seed">Pre-Seed</option>
                          <option value="Seed" selected>Seed</option>
                          <option value="Series A">Series A</option>
                          <option value="Series B+">Series B+</option>
                        </select>
                      </div>
                      <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.74rem; font-weight: 800;">Primary Sector / Niche</label>
                        <select id="vc-in-sector" class="form-control" style="height: 38px;">
                          <option value="B2B SaaS" selected>B2B SaaS</option>
                          <option value="AI-Native">AI-Native</option>
                          <option value="Fintech">Fintech</option>
                          <option value="Commerce & Marketplaces">Commerce &amp; Marketplaces</option>
                          <option value="Developer Tools">Developer Tools</option>
                          <option value="Enterprise Infra">Enterprise Infra</option>
                          <option value="Climate & Energy">Climate &amp; Energy</option>
                          <option value="HealthTech">HealthTech</option>
                        </select>
                      </div>
                    </div>

                    <div class="form-group" style="margin: 0;">
                      <label style="font-size: 0.74rem; font-weight: 800;">Primary Geography</label>
                      <select id="vc-in-geo" class="form-control" style="height: 38px;">
                        <option value="Africa / Ghana" selected>Africa / Ghana</option>
                        <option value="North America">North America</option>
                        <option value="Europe / UK">Europe / UK</option>
                        <option value="Global">Global / Cross-Border</option>
                      </select>
                    </div>

                    <!-- ARR, Growth, Target Raise -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                      <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.74rem; font-weight: 800;">Current ARR (USD)</label>
                        <input type="number" id="vc-in-arr" class="form-control" min="0" step="10000" value="420000" style="height: 38px; font-weight: 700;" />
                      </div>
                      <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.74rem; font-weight: 800;">Target Raise (USD)</label>
                        <input type="number" id="vc-in-raise" class="form-control" min="25000" step="50000" value="1200000" style="height: 38px; font-weight: 700;" />
                      </div>
                    </div>

                    <div>
                      <div style="display: flex; justify-content: space-between; font-size: 0.74rem; font-weight: 800; margin-bottom: 4px;">
                        <span>YoY ARR Growth Rate</span>
                        <strong id="vc-in-growth-label" style="color: #4f46e5;">210% YoY</strong>
                      </div>
                      <input type="range" id="vc-in-growth" min="0" max="500" step="10" value="210" style="width: 100%; accent-color: #4f46e5; cursor: pointer;" />
                    </div>

                    <div class="form-group" style="margin: 0;">
                      <label style="font-size: 0.74rem; font-weight: 800;">Pitch Narrative &amp; Key Traction</label>
                      <textarea id="vc-in-pitch" class="form-control" rows="3" placeholder="What problem do you solve, who pays you, and what is your unfair AI or distribution edge?">AI-powered B2B commerce, invoicing, and escrow rail powering 85+ verified SMEs across Accra &amp; London with 118% net revenue retention.</textarea>
                    </div>

                    <!-- Pitch Deck Upload -->
                    <div>
                      <label style="font-size: 0.74rem; font-weight: 800; display: block; margin-bottom: 5px;">Upload Pitch Deck (Optional — boosts AI Readiness Score)</label>
                      <div class="vc-deck-drop" id="vc-deck-dropzone">
                        <input type="file" id="vc-deck-file" accept=".pdf,.ppt,.pptx,.txt" style="display: none;" />
                        <div id="vc-deck-status">
                          <div style="font-size: 1.2rem; margin-bottom: 3px;">📊</div>
                          <div style="font-size: 0.8rem; font-weight: 800;">Drop Pitch Deck PDF/PPTX or click to attach</div>
                          <div style="font-size: 0.7rem; color: var(--text-muted);">Analyzed instantly for fundraising readiness &amp; partner tips</div>
                        </div>
                      </div>
                    </div>

                    <button type="submit" class="btn-primary" id="btn-run-vc-match" style="justify-content: center; padding: 12px; font-weight: 900; font-size: 0.9rem; background: linear-gradient(135deg, #4f46e5, #0f766e); border: none; box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);">
                      <span>✨ Run AI VC Matchmaking</span>
                    </button>
                  </form>
                </div>

                <!-- Right Column: AI Analysis Results & Ranked VC Matches -->
                <div id="vc-results-column">
                  <!-- Top Intelligence Strip -->
                  <div class="vc-intel-grid">
                    <div class="vc-intel-card">
                      <span style="font-size: 0.69rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">AI Fundability Score</span>
                      <strong id="vc-out-fundability" style="font-size: 1.65rem; font-weight: 900; color: #4f46e5;">-- / 100</strong>
                      <span id="vc-out-tier" style="font-size: 0.73rem; color: var(--text-muted);">Run AI Matchmaking to score</span>
                    </div>
                    <div class="vc-intel-card">
                      <span style="font-size: 0.69rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">Est. Pre-Money Valuation</span>
                      <strong id="vc-out-valuation" style="font-size: 1.35rem; font-weight: 900; color: var(--emerald);">$--M – $--M</strong>
                      <span id="vc-out-multiple" style="font-size: 0.73rem; color: var(--text-muted);">Live B2B/AI ARR benchmark</span>
                    </div>
                    <div class="vc-intel-card">
                      <span style="font-size: 0.69rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">High-Conviction VCs</span>
                      <strong id="vc-out-strong-count" style="font-size: 1.65rem; font-weight: 900; color: var(--teal);">0 Matches</strong>
                      <span style="font-size: 0.73rem; color: var(--text-muted);">80%+ AI thesis &amp; check fit</span>
                    </div>
                  </div>

                  <!-- Simulated VC Partner Critique ("Pitch the Partners") -->
                  <div style="margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                      <h4 style="margin: 0; font-size: 0.92rem; font-weight: 900;">🎙️ AI VC Partner Panel Feedback</h4>
                      <span style="font-size: 0.72rem; color: var(--text-muted);">Candid institutional takeaways on your round</span>
                    </div>
                    <div class="vc-partner-grid" id="vc-partner-feedback-grid">
                      <!-- Partner critique cards injected dynamically -->
                    </div>
                  </div>

                  <!-- Ranked Matches List -->
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                    <h4 style="margin: 0; font-size: 0.96rem; font-weight: 900;" id="vc-matches-heading">🎯 Top Ranked VC Matches</h4>
                    <select id="vc-match-min-filter" class="form-control" style="height: 32px; width: auto; font-size: 0.75rem; padding: 0 10px;">
                      <option value="0">Show All Ranked VCs</option>
                      <option value="75" selected>Strong Fits Only (75%+)</option>
                      <option value="85">Top Tier Only (85%+)</option>
                    </select>
                  </div>
                  <div id="vc-matches-list" style="display: flex; flex-direction: column; gap: 14px;">
                    <!-- Ranked VC match cards injected dynamically -->
                  </div>
                </div>
              </div>
            </div>

            <!-- PANEL 2: CURATED ACTIVE VC DIRECTORY -->
            <div id="vc-panel-directory" style="display: none;">
              <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; align-items: center;">
                <input type="text" id="vc-dir-search" class="form-control" placeholder="Search VC firm, partner, thesis, or portfolio..." style="height: 38px; width: 280px; font-size: 0.8rem;" />
                <select id="vc-dir-stage" class="form-control" style="height: 38px; width: auto; font-size: 0.78rem;">
                  <option value="all">All Stages</option>
                  <option value="Pre-Seed">Pre-Seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A">Series A</option>
                  <option value="Series B+">Series B+</option>
                </select>
                <select id="vc-dir-geo" class="form-control" style="height: 38px; width: auto; font-size: 0.78rem;">
                  <option value="all">All Geographies</option>
                  <option value="Africa / Ghana">Africa / Ghana</option>
                  <option value="North America">North America</option>
                  <option value="Europe / UK">Europe / UK</option>
                  <option value="Global">Global</option>
                </select>
              </div>
              <div class="vc-dir-grid" id="vc-dir-grid">
                <!-- Active VC cards injected dynamically -->
              </div>
            </div>

            <!-- PANEL 3: WARM INTRO PIPELINE -->
            <div id="vc-panel-intros" style="display: none;">
              <div id="vc-intros-list" style="display: flex; flex-direction: column; gap: 12px;">
                <!-- Warm intro cards injected dynamically -->
              </div>
            </div>

            <!-- PANEL 4: INTERACTIVE SAAS & AI VALUATION BENCHMARK CALCULATOR -->
            <div id="vc-panel-valuation" style="display: none;">
              <div class="vc-val-grid">
                <div class="vc-intake-card">
                  <h3 style="margin: 0 0 4px; font-size: 1.05rem; font-weight: 900;">📊 Real-Time B2B SaaS &amp; AI Valuation Benchmark</h3>
                  <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">Model your institutional pre-money valuation range using live SaaS &amp; AI-native revenue multiples.</p>

                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; margin-bottom: 4px;">
                      <span>Annual Recurring Revenue (ARR)</span>
                      <strong id="val-disp-arr" style="color: #4f46e5;">$600,000</strong>
                    </div>
                    <input type="range" id="val-in-arr" min="50000" max="10000000" step="50000" value="600000" style="width: 100%; accent-color: #4f46e5;" />
                  </div>

                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; margin-bottom: 4px;">
                      <span>YoY Revenue Growth Rate</span>
                      <strong id="val-disp-growth" style="color: var(--emerald);">180% YoY</strong>
                    </div>
                    <input type="range" id="val-in-growth" min="20" max="400" step="10" value="180" style="width: 100%; accent-color: #10b981;" />
                  </div>

                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; margin-bottom: 4px;">
                      <span>Net Revenue Retention (NRR)</span>
                      <strong id="val-disp-nrr">115%</strong>
                    </div>
                    <input type="range" id="val-in-nrr" min="75" max="150" step="5" value="115" style="width: 100%; accent-color: #0f766e;" />
                  </div>

                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 800; margin-bottom: 4px;">
                      <span>Software Gross Margin</span>
                      <strong id="val-disp-margin">80%</strong>
                    </div>
                    <input type="range" id="val-in-margin" min="40" max="95" step="5" value="80" style="width: 100%; accent-color: #0284c7;" />
                  </div>

                  <label style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-size: 0.8rem; font-weight: 700;">
                    <input type="checkbox" id="val-in-ai-native" checked style="width: 17px; height: 17px; accent-color: #4f46e5;" />
                    <span>🤖 AI-Native Product Multiplier (+2.5x ARR Premium)</span>
                  </label>
                </div>

                <div class="vc-intake-card" style="background: linear-gradient(135deg, #090d1a, #131b3a); color: #ffffff; border-color: rgba(99, 102, 241, 0.4);">
                  <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #a5b4fc;">Estimated Pre-Money Valuation</span>
                  <div id="val-out-median" style="font-size: 2.3rem; font-weight: 900; color: #ffffff; line-height: 1.1;">$7.8M</div>
                  <div id="val-out-range" style="font-size: 0.84rem; color: #5eead4; font-weight: 700;">Market Band: $6.0M – $9.6M</div>

                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px;">
                    <div style="background: rgba(255,255,255,0.08); padding: 12px; border-radius: var(--radius-md); border: 1px solid rgba(255,255,255,0.14);">
                      <span style="font-size: 0.68rem; text-transform: uppercase; color: rgba(255,255,255,0.7); display: block;">Implied ARR Multiple</span>
                      <strong id="val-out-mult" style="font-size: 1.3rem; color: #fde047;">13.0x ARR</strong>
                    </div>
                    <div style="background: rgba(255,255,255,0.08); padding: 12px; border-radius: var(--radius-md); border: 1px solid rgba(255,255,255,0.14);">
                      <span style="font-size: 0.68rem; text-transform: uppercase; color: rgba(255,255,255,0.7); display: block;">Ideal Raise (20% Dilution)</span>
                      <strong id="val-out-raise" style="font-size: 1.3rem; color: #6ee7b7;">$1.95M</strong>
                    </div>
                  </div>

                  <div id="val-out-commentary" style="font-size: 0.8rem; color: rgba(255,255,255,0.84); line-height: 1.5; background: rgba(255,255,255,0.06); padding: 12px; border-radius: var(--radius-md); margin-top: 6px;">
                    Adjust sliders to benchmark your valuation against current B2B &amp; AI venture market comps.
                  </div>
                </div>
              </div>
            </div>
          </section>`;

html = replaceOnce(html, internshipsEndAnchor, vcViewHtml, 'View AI VC Matchmaking section');

// ============================================================================
// 4. MODALS: WARM INTRO REQUEST & ADD VC FUND (Before </body>)
// ============================================================================
const vcModalsHtml = `
  <!-- Modal: Request Warm Intro to Matched VC -->
  <div class="modal-backdrop" id="modal-vc-intro">
    <div class="modal-card" style="max-width: 580px;">
      <div class="modal-header">
        <div>
          <h3 id="vc-intro-modal-title" style="font-size: 1.08rem; font-weight: 800; margin: 0;">🤝 Request Warm VC Intro</h3>
          <span id="vc-intro-modal-sub" style="font-size: 0.74rem; color: var(--text-muted);">Pre-drafted with AI thesis alignment</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-vc-intro" type="button">&times;</button>
      </div>
      <form id="form-vc-intro">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <input type="hidden" id="vc-intro-vc-id" />
          <input type="hidden" id="vc-intro-fit-score" />
          <div class="form-group" style="margin: 0;">
            <label>Startup Name *</label>
            <input type="text" id="vc-intro-startup" class="form-control" required />
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Personalized Warm Intro Note (Sent to Partner Syndicate) *</label>
            <textarea id="vc-intro-note" class="form-control" rows="6" required style="font-size: 0.82rem; line-height: 1.5;"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modal-vc-intro">Cancel</button>
          <button type="submit" class="btn-primary" style="background: linear-gradient(135deg, #4f46e5, #0f766e); border: none;">🚀 Queue Warm Intro</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Add New VC Fund to Database -->
  <div class="modal-backdrop" id="modal-add-vc">
    <div class="modal-card" style="max-width: 600px;">
      <div class="modal-header">
        <h3 style="font-size: 1.08rem; font-weight: 800; margin: 0;">🏦 Add Active VC Fund to AI Matchmaker</h3>
        <button class="drawer-close-btn" data-close-modal="modal-add-vc" type="button">&times;</button>
      </div>
      <form id="form-add-vc">
        <div class="modal-body" style="max-height: 68vh; overflow-y: auto; display: flex; flex-direction: column; gap: 11px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>VC Firm Name *</label>
              <input type="text" id="add-vc-name" class="form-control" required placeholder="e.g. Accra Ventures" />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Lead Partner *</label>
              <input type="text" id="add-vc-partner" class="form-control" required placeholder="e.g. Kofi Mensah" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>HQ / Region</label>
              <input type="text" id="add-vc-hq" class="form-control" value="Accra / London" />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Fund Size</label>
              <input type="text" id="add-vc-size" class="form-control" value="$40M Fund II" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Min Check (USD)</label>
              <input type="number" id="add-vc-min" class="form-control" value="150000" />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Max Check (USD)</label>
              <input type="number" id="add-vc-max" class="form-control" value="2000000" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Primary Stage</label>
              <select id="add-vc-stage" class="form-control">
                <option value="Pre-Seed">Pre-Seed</option>
                <option value="Seed" selected>Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B+">Series B+</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Primary Sector</label>
              <select id="add-vc-sector" class="form-control">
                <option value="B2B SaaS">B2B SaaS</option>
                <option value="AI-Native">AI-Native</option>
                <option value="Fintech">Fintech</option>
                <option value="Commerce & Marketplaces">Commerce &amp; Marketplaces</option>
                <option value="Climate & Energy">Climate &amp; Energy</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Core Investment Thesis *</label>
            <textarea id="add-vc-thesis" class="form-control" rows="2" required placeholder="Describe what founders, traction, and markets this fund backs..."></textarea>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Notable Portfolio (comma-separated)</label>
            <input type="text" id="add-vc-portfolio" class="form-control" placeholder="e.g. Paystack, Hubtel, Zeepay" />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modal-add-vc">Cancel</button>
          <button type="submit" class="btn-primary">Save VC Fund</button>
        </div>
      </form>
    </div>
  </div>
`;

html = replaceOnce(html, '</body>', vcModalsHtml + '\n</body>', 'AI VC Matchmaking Modals');

// ============================================================================
// 5. JS HOOKS: TAB_TITLES, switchView, shortcut V, & AI VC Matchmaking Engine
// ============================================================================
html = replaceOnce(
  html,
  '"internships": "Internship Portal & Competitive Arena"',
  '"internships": "Internship Portal & Competitive Arena",\n      "vc-match": "AI VC Matchmaking & Fundraising Suite"',
  'TAB_TITLES vc-match'
);

html = replaceOnce(
  html,
  'if (viewName === "internships" && typeof window.renderInternshipsView === "function") window.renderInternshipsView();',
  'if (viewName === "internships" && typeof window.renderInternshipsView === "function") window.renderInternshipsView();\n      if (viewName === "vc-match" && typeof window.renderVcMatchView === "function") window.renderVcMatchView();',
  'switchView hook vc-match'
);

html = replaceOnce(
  html,
  '"I": "internships",',
  '"I": "internships",\n          "v": "vc-match",\n          "V": "vc-match",',
  'Keyboard shortcut V'
);

const vcJsEngine = `
    // =========================================================================
    // AI VC MATCHMAKING ENGINE (INSPIRED BY SAASTR.AI/VC-MATCHMAKING)
    // =========================================================================
    (function initAiVcMatchmakingEngine() {
      state.vcInvestors = [];
      state.vcIntros = [];
      state.vcLastAnalysis = null;
      state.vcActiveSubTab = "matcher";
      state.vcUploadedDeckName = "";

      function fmtMoneyUsd(val) {
        const n = Number(val) || 0;
        if (n >= 1000000) return "$" + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + "M";
        if (n >= 1000) return "$" + Math.round(n / 1000).toLocaleString() + "K";
        return "$" + n.toLocaleString();
      }

      async function loadVcData() {
        try {
          const [invRes, introRes] = await Promise.all([
            fetch("/api/vc-match/investors", { headers: apiHeaders() }),
            fetch("/api/vc-match/intros", { headers: apiHeaders() })
          ]);
          if (invRes.ok) state.vcInvestors = await invRes.json();
          if (introRes.ok) state.vcIntros = await introRes.json();

          const fc = state.vcInvestors.length;
          const ic = state.vcIntros.length;
          const elFund = document.getElementById("vc-hero-fund-count");
          const elIntro = document.getElementById("vc-hero-intro-count");
          const topBadge = document.getElementById("top-badge-vc");
          if (elFund) elFund.textContent = String(fc);
          if (elIntro) elIntro.textContent = String(ic);
          if (topBadge) topBadge.textContent = String(fc);

          renderVcDirectory();
          renderVcIntrosPipeline();
        } catch (err) {
          console.warn("VC data load warning:", err);
        }
      }

      async function runMatchAnalysis(silent) {
        const btn = document.getElementById("btn-run-vc-match");
        const payload = {
          startupName: document.getElementById("vc-in-name")?.value.trim() || "SEN Venture",
          stage: document.getElementById("vc-in-stage")?.value || "Seed",
          sector: document.getElementById("vc-in-sector")?.value || "B2B SaaS",
          geography: document.getElementById("vc-in-geo")?.value || "Africa / Ghana",
          arrUsd: Number(document.getElementById("vc-in-arr")?.value) || 0,
          targetRaiseUsd: Number(document.getElementById("vc-in-raise")?.value) || 500000,
          growthPct: Number(document.getElementById("vc-in-growth")?.value) || 100,
          pitchSummary: document.getElementById("vc-in-pitch")?.value.trim() || "",
          deckFilename: state.vcUploadedDeckName || "",
          hasDeck: Boolean(state.vcUploadedDeckName)
        };

        if (btn && !silent) {
          btn.disabled = true;
          btn.innerHTML = '<span>🤖 AI Analyzing Theses, ARR &amp; Check Sizes...</span>';
        }

        try {
          const res = await fetch("/api/vc-match/analyze", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "AI analysis failed");
          state.vcLastAnalysis = data;
          renderAnalysisResults();
          if (!silent) {
            showToast("✨ AI matched " + data.strongMatchCount + " high-conviction VCs (Fundability: " + data.fundabilityScore + "/100)!", "success");
          }
        } catch (err) {
          if (!silent) showToast(err.message, "error");
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<span>✨ Run AI VC Matchmaking</span>';
          }
        }
      }

      function renderAnalysisResults() {
        const data = state.vcLastAnalysis;
        if (!data) return;

        const elFund = document.getElementById("vc-out-fundability");
        const elTier = document.getElementById("vc-out-tier");
        const elVal = document.getElementById("vc-out-valuation");
        const elMult = document.getElementById("vc-out-multiple");
        const elStrong = document.getElementById("vc-out-strong-count");

        if (elFund) elFund.textContent = data.fundabilityScore + " / 100";
        if (elTier) elTier.textContent = data.readinessTier;
        if (elVal) elVal.textContent = fmtMoneyUsd(data.valuationLowUsd) + " – " + fmtMoneyUsd(data.valuationHighUsd);
        if (elMult) elMult.textContent = "Implied ~" + data.estimatedMultiple + "x ARR multiple";
        if (elStrong) elStrong.textContent = data.strongMatchCount + " Matches";

        // Partner Critique Cards
        const partnerGrid = document.getElementById("vc-partner-feedback-grid");
        if (partnerGrid && Array.isArray(data.partnerFeedback)) {
          partnerGrid.innerHTML = data.partnerFeedback.map(pf =>
            '<div class="vc-partner-card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                '<strong style="font-size:0.8rem;color:var(--text-main);">' + escapeHtml(pf.persona) + '</strong>' +
                '<span style="font-size:0.66rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(79,70,229,0.12);color:#4f46e5;">' + escapeHtml(pf.verdict) + '</span>' +
              '</div>' +
              '<div style="font-size:0.69rem;color:var(--text-subtle);font-weight:700;">' + escapeHtml(pf.firm) + '</div>' +
              '<p style="margin:0;font-size:0.75rem;color:var(--text-muted);line-height:1.45;">' + escapeHtml(pf.comment) + '</p>' +
            '</div>'
          ).join("");
        }

        // Ranked VC Cards
        const minFit = Number(document.getElementById("vc-match-min-filter")?.value || 0);
        const listEl = document.getElementById("vc-matches-list");
        const headingEl = document.getElementById("vc-matches-heading");
        const matches = (data.matches || []).filter(m => m.fitScore >= minFit);

        if (headingEl) headingEl.textContent = "🎯 Top Ranked VC Matches (" + matches.length + ")";
        if (!listEl) return;

        if (matches.length === 0) {
          listEl.innerHTML = '<div style="text-align:center;padding:30px;background:var(--bg-surface);border:1px dashed var(--border-color);border-radius:var(--radius-lg);color:var(--text-muted);">No VCs above ' + minFit + '% fit. Lower the filter dropdown to see adjacent investors.</div>';
          return;
        }

        listEl.innerHTML = matches.map((m, idx) => {
          const tierCls = m.fitScore >= 85 ? "high" : (m.fitScore >= 70 ? "mid" : "low");
          const b = m.breakdown || {};
          return '<article class="vc-match-card ' + (idx < 3 && m.fitScore >= 80 ? 'top-fit' : '') + '">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
              '<div style="display:flex;align-items:center;gap:11px;min-width:0;">' +
                '<div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#131b3a,#4f46e5);color:#fff;display:grid;place-items:center;font-weight:900;font-size:0.88rem;flex-shrink:0;">' + escapeHtml(m.logoCode) + '</div>' +
                '<div style="min-width:0;">' +
                  '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">' +
                    '<strong style="font-size:1.02rem;color:var(--text-main);">' + (idx + 1) + '. ' + escapeHtml(m.name) + '</strong>' +
                    '<span style="font-size:0.7rem;font-weight:700;color:var(--text-muted);">' + escapeHtml(m.fundSize) + '</span>' +
                  '</div>' +
                  '<div style="font-size:0.74rem;color:var(--text-muted);">Partner: <strong>' + escapeHtml(m.partnerLead) + '</strong> &bull; ' + escapeHtml(m.hqRegion) + ' &bull; Check: <strong>' + fmtMoneyUsd(m.minCheckUsd) + '–' + fmtMoneyUsd(m.maxCheckUsd) + '</strong></div>' +
                '</div>' +
              '</div>' +
              '<span class="vc-fit-badge ' + tierCls + '">' + m.fitScore + '% AI FIT</span>' +
            '</div>' +

            '<div class="vc-mini-bars">' +
              '<div><span style="font-size:0.65rem;color:var(--text-muted);display:block;">Stage</span><strong style="font-size:0.76rem;">' + (b.stagePts || 0) + '/25</strong></div>' +
              '<div><span style="font-size:0.65rem;color:var(--text-muted);display:block;">Sector</span><strong style="font-size:0.76rem;">' + (b.sectorPts || 0) + '/25</strong></div>' +
              '<div><span style="font-size:0.65rem;color:var(--text-muted);display:block;">Check Size</span><strong style="font-size:0.76rem;">' + (b.checkPts || 0) + '/20</strong></div>' +
              '<div><span style="font-size:0.65rem;color:var(--text-muted);display:block;">ARR Fit</span><strong style="font-size:0.76rem;">' + (b.arrPts || 0) + '/15</strong></div>' +
              '<div><span style="font-size:0.65rem;color:var(--text-muted);display:block;">Geo Fit</span><strong style="font-size:0.76rem;">' + (b.geoPts || 0) + '/15</strong></div>' +
            '</div>' +

            '<div style="font-size:0.79rem;color:var(--text-main);line-height:1.5;">' +
              '<strong style="color:var(--teal);">Why You Match:</strong> ' +
              (m.reasons || []).map(r => '<span style="display:inline-block;margin-right:10px;">✓ ' + escapeHtml(r) + '</span>').join("") +
            '</div>' +

            '<div style="font-size:0.76rem;color:var(--text-muted);line-height:1.45;background:var(--bg-subtle);padding:9px 11px;border-radius:var(--radius-sm);">' +
              '<strong style="color:var(--text-main);">What They Look For:</strong> ' + escapeHtml(m.whatTheyLookFor) +
            '</div>' +

            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<span style="font-size:0.69rem;font-weight:700;color:var(--text-subtle);">Portfolio:</span>' +
                (m.notablePortfolio || []).slice(0, 4).map(p => '<span class="int-skill-tag">' + escapeHtml(p) + '</span>').join("") +
              '</div>' +
              '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                '<button type="button" class="btn-secondary" data-vc-copy-email="' + escapeHtml(m.id) + '" style="font-size:0.74rem;padding:7px 11px;">📋 Copy Outreach Email</button>' +
                '<button type="button" class="btn-primary" data-vc-req-intro="' + escapeHtml(m.id) + '" style="font-size:0.74rem;padding:7px 12px;background:linear-gradient(135deg,#4f46e5,#0f766e);border:none;">🤝 Request Warm Intro</button>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join("");

        listEl.querySelectorAll("[data-vc-copy-email]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const vid = btn.getAttribute("data-vc-copy-email");
            const found = (state.vcLastAnalysis?.matches || []).find(x => x.id === vid);
            if (!found) return;
            try {
              await navigator.clipboard.writeText(found.outreachDraft);
              showToast("📋 Personalized partner email for " + found.name + " copied!", "success");
            } catch (e) {
              showToast("Ready to send to " + found.partnerLead + " (" + found.name + ")", "info");
            }
          });
        });

        listEl.querySelectorAll("[data-vc-req-intro]").forEach(btn => {
          btn.addEventListener("click", () => {
            const vid = btn.getAttribute("data-vc-req-intro");
            const found = (state.vcLastAnalysis?.matches || []).find(x => x.id === vid);
            if (found) openWarmIntroModal(found);
          });
        });
      }

      function openWarmIntroModal(vcObj) {
        if (!state.isAuthenticated) {
          showToast("Sign in to queue a Warm Intro Request in your pipeline.", "info");
          openModal("modal-auth");
          return;
        }
        document.getElementById("vc-intro-vc-id").value = vcObj.id;
        document.getElementById("vc-intro-fit-score").value = String(vcObj.fitScore || 85);
        document.getElementById("vc-intro-modal-title").textContent = "🤝 Warm Intro to " + vcObj.name;
        document.getElementById("vc-intro-modal-sub").textContent = "Partner: " + vcObj.partnerLead + " • Path: " + (vcObj.warmIntroPath || "SEN Syndicate");
        document.getElementById("vc-intro-startup").value = document.getElementById("vc-in-name")?.value.trim() || state.user.company || "";
        document.getElementById("vc-intro-note").value = vcObj.outreachDraft || ("Requesting a warm introduction to " + vcObj.name + " regarding our current fundraising round.");
        openModal("modal-vc-intro");
      }

      function renderVcDirectory() {
        const grid = document.getElementById("vc-dir-grid");
        if (!grid) return;
        const q = (document.getElementById("vc-dir-search")?.value || "").toLowerCase().trim();
        const st = document.getElementById("vc-dir-stage")?.value || "all";
        const geo = document.getElementById("vc-dir-geo")?.value || "all";

        const filtered = (state.vcInvestors || []).filter(v => {
          if (st !== "all" && !(v.stages || []).includes(st)) return false;
          if (geo !== "all" && !(v.geographies || []).includes(geo)) return false;
          if (q && !(
            (v.name || "").toLowerCase().includes(q) ||
            (v.partnerLead || "").toLowerCase().includes(q) ||
            (v.thesis || "").toLowerCase().includes(q) ||
            (v.notablePortfolio || []).some(p => p.toLowerCase().includes(q))
          )) return false;
          return true;
        });

        if (filtered.length === 0) {
          grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--text-muted);background:var(--bg-surface);border-radius:var(--radius-lg);border:1px dashed var(--border-color);">No VC funds match your directory filters.</div>';
          return;
        }

        grid.innerHTML = filtered.map(v =>
          '<article class="vc-match-card">' +
            '<div style="display:flex;align-items:center;gap:10px;">' +
              '<div style="width:42px;height:42px;border-radius:11px;background:linear-gradient(135deg,#0f766e,#4f46e5);color:#fff;display:grid;place-items:center;font-weight:900;font-size:0.85rem;flex-shrink:0;">' + escapeHtml(v.logoCode) + '</div>' +
              '<div style="min-width:0;">' +
                '<strong style="font-size:0.98rem;display:block;">' + escapeHtml(v.name) + '</strong>' +
                '<span style="font-size:0.73rem;color:var(--text-muted);">' + escapeHtml(v.partnerLead) + ' &bull; ' + escapeHtml(v.hqRegion) + '</span>' +
              '</div>' +
            '</div>' +
            '<p style="margin:0;font-size:0.78rem;color:var(--text-muted);line-height:1.5;">' + escapeHtml(v.thesis) + '</p>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
              (v.stages || []).map(s => '<span class="int-skill-tag" style="background:rgba(79,70,229,0.12);color:#4f46e5;border-color:rgba(79,70,229,0.22);">' + escapeHtml(s) + '</span>').join("") +
              (v.sectors || []).slice(0, 3).map(s => '<span class="int-skill-tag">' + escapeHtml(s) + '</span>').join("") +
            '</div>' +
            '<div style="font-size:0.74rem;display:flex;justify-content:space-between;background:var(--bg-subtle);padding:8px 10px;border-radius:var(--radius-sm);">' +
              '<span>Check: <strong>' + fmtMoneyUsd(v.minCheckUsd) + '–' + fmtMoneyUsd(v.maxCheckUsd) + '</strong></span>' +
              '<span style="color:var(--emerald);font-weight:700;">' + escapeHtml(v.fundSize) + '</span>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;">' +
              (v.website ? '<a href="' + escapeHtml(v.website) + '" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="font-size:0.72rem;padding:6px 10px;text-decoration:none;">Website ↗</a>' : '<span></span>') +
              '<button type="button" class="btn-primary" data-dir-intro="' + escapeHtml(v.id) + '" style="font-size:0.73rem;padding:6px 11px;">🤝 Request Warm Intro</button>' +
            '</div>' +
          '</article>'
        ).join("");

        grid.querySelectorAll("[data-dir-intro]").forEach(btn => {
          btn.addEventListener("click", () => {
            const vid = btn.getAttribute("data-dir-intro");
            const found = (state.vcInvestors || []).find(x => x.id === vid);
            if (found) openWarmIntroModal(found);
          });
        });
      }

      function renderVcIntrosPipeline() {
        const list = document.getElementById("vc-intros-list");
        if (!list) return;
        const intros = state.vcIntros || [];
        if (intros.length === 0) {
          list.innerHTML = '<div style="text-align:center;padding:42px 20px;background:var(--bg-surface);border:1px dashed var(--border-color);border-radius:var(--radius-xl);color:var(--text-muted);">No warm intro requests queued yet. Run AI VC Matchmaking and click <strong>Request Warm Intro</strong> on your top matches!</div>';
          return;
        }

        const statusMeta = {
          requested: { label: "📩 Intro Requested", color: "#4f46e5", next: "reviewing", nextLabel: "Move to Reviewing →" },
          reviewing: { label: "👀 Partner Reviewing", color: "#d97706", next: "intro_sent", nextLabel: "Mark Intro Sent →" },
          intro_sent: { label: "🤝 Warm Intro Sent", color: "#0284c7", next: "meeting_booked", nextLabel: "Mark Meeting Booked →" },
          meeting_booked: { label: "🏆 Partner Meeting Booked", color: "#059669", next: null, nextLabel: "" }
        };

        list.innerHTML = intros.map(it => {
          const meta = statusMeta[it.status] || statusMeta.requested;
          return '<div class="vc-match-card">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
              '<div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<strong style="font-size:1rem;">' + escapeHtml(it.vcName) + '</strong>' +
                  '<span style="font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(16,185,129,0.14);color:#059669;">' + it.fitScore + '% AI Fit</span>' +
                  '<span style="font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--bg-subtle);color:' + meta.color + ';border:1px solid var(--border-color);">' + meta.label + '</span>' +
                '</div>' +
                '<div style="font-size:0.75rem;color:var(--text-muted);margin-top:3px;">Startup: <strong>' + escapeHtml(it.startupName) + '</strong> (' + escapeHtml(it.stage) + ') &bull; Partner: ' + escapeHtml(it.partnerLead) + ' &bull; Raise: ' + fmtMoneyUsd(it.targetRaiseUsd) + '</div>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                (meta.next ? '<button type="button" class="btn-secondary" data-advance-intro="' + escapeHtml(it.id) + '" data-next-status="' + meta.next + '" style="font-size:0.74rem;padding:6px 11px;font-weight:700;">' + meta.nextLabel + '</button>' : '') +
                '<button type="button" class="btn-primary" data-book-vc-cal="' + escapeHtml(it.vcName) + '" style="font-size:0.74rem;padding:6px 11px;">📅 Schedule Pitch</button>' +
              '</div>' +
            '</div>' +
            '<p style="margin:0;font-size:0.79rem;color:var(--text-muted);background:var(--bg-subtle);padding:10px 12px;border-radius:var(--radius-sm);white-space:pre-line;">' + escapeHtml(it.introNote) + '</p>' +
          '</div>';
        }).join("");

        list.querySelectorAll("[data-advance-intro]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const id = btn.getAttribute("data-advance-intro");
            const nextStatus = btn.getAttribute("data-next-status");
            try {
              const res = await fetch("/api/vc-match/intros/" + encodeURIComponent(id), {
                method: "PUT",
                headers: { ...apiHeaders(), "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus })
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Sign in to update pipeline status");
              const target = state.vcIntros.find(x => x.id === id);
              if (target) target.status = nextStatus;
              renderVcIntrosPipeline();
              showToast("Warm Intro status updated!", "success");
            } catch (err) {
              showToast(err.message, "error");
            }
          });
        });

        list.querySelectorAll("[data-book-vc-cal]").forEach(btn => {
          btn.addEventListener("click", () => {
            switchView("calendar");
            showToast("Schedule your partner pitch meeting with " + btn.getAttribute("data-book-vc-cal"), "info");
          });
        });
      }

      function updateValuationBenchmarks() {
        const arr = Number(document.getElementById("val-in-arr")?.value) || 600000;
        const growth = Number(document.getElementById("val-in-growth")?.value) || 180;
        const nrr = Number(document.getElementById("val-in-nrr")?.value) || 115;
        const margin = Number(document.getElementById("val-in-margin")?.value) || 80;
        const aiNative = Boolean(document.getElementById("val-in-ai-native")?.checked);

        document.getElementById("val-disp-arr").textContent = "$" + arr.toLocaleString();
        document.getElementById("val-disp-growth").textContent = growth + "% YoY";
        document.getElementById("val-disp-nrr").textContent = nrr + "%";
        document.getElementById("val-disp-margin").textContent = margin + "%";

        let mult = 5.5;
        if (growth >= 250) mult += 5.5;
        else if (growth >= 150) mult += 3.5;
        else if (growth >= 80) mult += 1.8;
        if (nrr >= 120) mult += 2.2;
        else if (nrr >= 105) mult += 1.0;
        else if (nrr < 90) mult -= 1.2;
        if (margin >= 75) mult += 0.8;
        else if (margin < 60) mult -= 1.0;
        if (aiNative) mult += 2.5;
        mult = Math.max(3, Math.round(mult * 10) / 10);

        const median = arr * mult;
        const low = arr * Math.max(2.5, mult - 2.5);
        const high = arr * (mult + 3.0);
        const idealRaise = median * 0.25; // ~20% post-money dilution

        document.getElementById("val-out-median").textContent = fmtMoneyUsd(median);
        document.getElementById("val-out-range").textContent = "Market Band: " + fmtMoneyUsd(low) + " – " + fmtMoneyUsd(high);
        document.getElementById("val-out-mult").textContent = mult.toFixed(1) + "x ARR";
        document.getElementById("val-out-raise").textContent = fmtMoneyUsd(idealRaise);
        document.getElementById("val-out-commentary").textContent =
          (aiNative ? "AI-native SaaS " : "B2B SaaS ") +
          "at " + fmtMoneyUsd(arr) + " ARR growing " + growth + "% YoY with " + nrr + "% NRR commands a " +
          (mult >= 12 ? "top-quartile institutional multiple (" : "solid market multiple (") +
          mult.toFixed(1) + "x). Targeting a " + fmtMoneyUsd(idealRaise) + " round preserves founder ownership around ~20% dilution.";
      }

      // Wire Sub-Tabs
      document.querySelectorAll(".vc-subtab").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".vc-subtab").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          state.vcActiveSubTab = btn.getAttribute("data-vc-tab") || "matcher";
          ["matcher", "directory", "intros", "valuation"].forEach(k => {
            const p = document.getElementById("vc-panel-" + k);
            if (p) p.style.display = k === state.vcActiveSubTab ? "block" : "none";
          });
          if (state.vcActiveSubTab === "valuation") updateValuationBenchmarks();
        });
      });

      // Wire Presets
      const PRESETS = {
        ai_saas: { name: "NexaFlow AI", stage: "Seed", sector: "AI-Native", geo: "North America", arr: 420000, raise: 1800000, growth: 260, pitch: "Autonomous AI sales & rev-ops agents cutting enterprise quote-to-cash cycles by 70%, 124% NRR across 42 B2B teams." },
        ghana_fintech: { name: "CediRail Escrow", stage: "Pre-Seed", sector: "Fintech", geo: "Africa / Ghana", arr: 180000, raise: 500000, growth: 190, pitch: "Instant B2B invoice escrow and cross-border supplier settlement across Ghana, Nigeria & UK with $14M annualized GMV." },
        series_a: { name: "CloudLedger Enterprise", stage: "Series A", sector: "B2B SaaS", geo: "Global", arr: 2400000, raise: 8000000, growth: 150, pitch: "Multi-entity treasury & compliance SaaS serving 190 mid-market CFOs across Africa & Europe with 84% gross margins." }
      };

      document.querySelectorAll("[data-vc-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          const p = PRESETS[btn.getAttribute("data-vc-preset")];
          if (!p) return;
          document.getElementById("vc-in-name").value = p.name;
          document.getElementById("vc-in-stage").value = p.stage;
          document.getElementById("vc-in-sector").value = p.sector;
          document.getElementById("vc-in-geo").value = p.geo;
          document.getElementById("vc-in-arr").value = p.arr;
          document.getElementById("vc-in-raise").value = p.raise;
          document.getElementById("vc-in-growth").value = p.growth;
          document.getElementById("vc-in-growth-label").textContent = p.growth + "% YoY";
          document.getElementById("vc-in-pitch").value = p.pitch;
          runMatchAnalysis(false);
        });
      });

      document.getElementById("vc-in-growth")?.addEventListener("input", e => {
        document.getElementById("vc-in-growth-label").textContent = e.target.value + "% YoY";
      });

      // Deck Dropzone
      const deckDrop = document.getElementById("vc-deck-dropzone");
      const deckInput = document.getElementById("vc-deck-file");
      const deckStatus = document.getElementById("vc-deck-status");
      function handleDeckSelect(file) {
        if (!file) return;
        state.vcUploadedDeckName = file.name;
        const kb = Math.max(1, Math.round(file.size / 1024));
        if (deckDrop) deckDrop.classList.add("has-file");
        if (deckStatus) {
          deckStatus.innerHTML =
            '<div style="font-weight:800;color:#4f46e5;font-size:0.8rem;">✓ Deck Attached: ' + escapeHtml(file.name) + ' (' + kb + ' KB)</div>' +
            '<div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px;">+12 AI Readiness Bonus Applied • Click to replace</div>';
        }
        showToast("Pitch deck loaded: " + file.name, "success");
      }
      deckDrop?.addEventListener("click", () => deckInput?.click());
      deckInput?.addEventListener("change", () => { if (deckInput.files && deckInput.files[0]) handleDeckSelect(deckInput.files[0]); });
      deckDrop?.addEventListener("dragover", e => { e.preventDefault(); deckDrop.classList.add("has-file"); });
      deckDrop?.addEventListener("drop", e => { e.preventDefault(); if (e.dataTransfer.files && e.dataTransfer.files[0]) handleDeckSelect(e.dataTransfer.files[0]); });

      document.getElementById("form-vc-match")?.addEventListener("submit", e => {
        e.preventDefault();
        runMatchAnalysis(false);
      });

      document.getElementById("vc-match-min-filter")?.addEventListener("change", renderAnalysisResults);
      document.getElementById("vc-dir-search")?.addEventListener("input", renderVcDirectory);
      document.getElementById("vc-dir-stage")?.addEventListener("change", renderVcDirectory);
      document.getElementById("vc-dir-geo")?.addEventListener("change", renderVcDirectory);

      ["val-in-arr", "val-in-growth", "val-in-nrr", "val-in-margin", "val-in-ai-native"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", updateValuationBenchmarks);
        document.getElementById(id)?.addEventListener("change", updateValuationBenchmarks);
      });

      // Warm Intro Form Submit
      document.getElementById("form-vc-intro")?.addEventListener("submit", async e => {
        e.preventDefault();
        const payload = {
          vcId: document.getElementById("vc-intro-vc-id").value,
          fitScore: Number(document.getElementById("vc-intro-fit-score").value) || 85,
          startupName: document.getElementById("vc-intro-startup").value.trim(),
          stage: document.getElementById("vc-in-stage")?.value || "Seed",
          arrUsd: Number(document.getElementById("vc-in-arr")?.value) || 0,
          targetRaiseUsd: Number(document.getElementById("vc-in-raise")?.value) || 0,
          deckFilename: state.vcUploadedDeckName || "",
          introNote: document.getElementById("vc-intro-note").value.trim()
        };
        try {
          const res = await fetch("/api/vc-match/intros", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not submit warm intro");
          state.vcIntros.unshift(data);
          const elIntro = document.getElementById("vc-hero-intro-count");
          if (elIntro) elIntro.textContent = String(state.vcIntros.length);
          renderVcIntrosPipeline();
          closeModal("modal-vc-intro");
          showToast("🤝 Warm intro queued for " + data.vcName + "! Track progress in Warm Intro Pipeline.", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      // Add VC Fund Modal
      document.getElementById("btn-vc-open-add")?.addEventListener("click", () => {
        if (!state.isAuthenticated) {
          showToast("Sign in to add an active VC fund to the database.", "info");
          openModal("modal-auth");
          return;
        }
        openModal("modal-add-vc");
      });

      document.getElementById("form-add-vc")?.addEventListener("submit", async e => {
        e.preventDefault();
        const payload = {
          name: document.getElementById("add-vc-name").value.trim(),
          partnerLead: document.getElementById("add-vc-partner").value.trim(),
          hqRegion: document.getElementById("add-vc-hq").value.trim(),
          fundSize: document.getElementById("add-vc-size").value.trim(),
          minCheckUsd: Number(document.getElementById("add-vc-min").value) || 150000,
          maxCheckUsd: Number(document.getElementById("add-vc-max").value) || 2000000,
          stages: [document.getElementById("add-vc-stage").value],
          sectors: [document.getElementById("add-vc-sector").value],
          geographies: ["Africa / Ghana", "Global"],
          thesis: document.getElementById("add-vc-thesis").value.trim(),
          notablePortfolio: document.getElementById("add-vc-portfolio").value.split(",").map(s => s.trim()).filter(Boolean)
        };
        try {
          const res = await fetch("/api/vc-match/investors", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to add VC fund");
          state.vcInvestors.push(data);
          closeModal("modal-add-vc");
          e.target.reset();
          loadVcData();
          runMatchAnalysis(true);
          showToast("🏦 Added " + data.name + " to the AI VC Matchmaking database!", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      window.renderVcMatchView = function() {
        loadVcData();
        updateValuationBenchmarks();
        if (!state.vcLastAnalysis) {
          runMatchAnalysis(true);
        }
      };

      setTimeout(() => loadVcData(), 350);
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + vcJsEngine + '\n  </script>', 'AI VC Matchmaking JS Engine');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully installed AI VC Matchmaking tab into index.html!');
