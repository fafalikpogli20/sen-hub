// scripts/add_orc_services_forms_fees.js
// Integrates verified official ORC Ghana (orc.gov.gh) Services, Forms, and Fee Schedule
// into the Company Registration tab (#view-registration) and updates statutory fee figures.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="reg-subview-orc-guide"')) {
  console.log('ORC Services, Forms & Fees section already installed — skipping.');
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
// 1. CSS STYLES FOR ORC SERVICES, FORMS & FEE SCHEDULE
// ============================================================================
const orcGuideCss = `
    /* =========================================================================
       ORC GHANA OFFICIAL SERVICES, FORMS & FEE SCHEDULE SUITE (orc.gov.gh)
       ========================================================================= */
    .orc-guide-banner {
      background: linear-gradient(135deg, #0b192c 0%, #0f3a4a 55%, #0f766e 100%);
      color: #ffffff;
      border-radius: var(--radius-xl);
      padding: 22px 24px;
      margin-bottom: 18px;
      border: 1px solid rgba(45, 212, 191, 0.25);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .orc-ussd-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.24);
      padding: 8px 14px;
      border-radius: var(--radius-md);
      font-size: 0.78rem;
      font-weight: 800;
      color: #fde68a;
    }
    .orc-sub-pills {
      display: inline-flex;
      gap: 6px;
      padding: 4px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      flex-wrap: wrap;
    }
    .orc-sub-pill {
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
    .orc-sub-pill.active {
      background: var(--primary);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.24);
    }
    .orc-services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 16px;
    }
    .orc-service-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .orc-service-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: rgba(15, 118, 110, 0.45);
    }
    .orc-fee-table-wrap {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      overflow-x: auto;
      margin-bottom: 18px;
    }
    .orc-fee-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.82rem;
    }
    .orc-fee-table th {
      text-align: left;
      padding: 11px 14px;
      font-size: 0.71rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border-color);
    }
    .orc-fee-table td {
      padding: 11px 14px;
      border-bottom: 1px solid var(--border-color);
      vertical-align: top;
      color: var(--text-main);
    }
    .orc-fee-table tr:last-child td {
      border-bottom: none;
    }
    .orc-fee-table tr:hover td {
      background: rgba(15, 118, 110, 0.04);
    }
    .orc-form-code-badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 0.72rem;
      font-weight: 800;
      background: rgba(15, 118, 110, 0.12);
      color: var(--teal);
      border: 1px solid rgba(15, 118, 110, 0.24);
      white-space: nowrap;
    }
    .orc-bundle-estimator {
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.07), rgba(37, 99, 235, 0.05));
      border: 1.5px solid rgba(15, 118, 110, 0.28);
      border-radius: var(--radius-xl);
      padding: 18px 20px;
      margin-bottom: 20px;
    }
    .orc-bundle-check {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      cursor: pointer;
      font-size: 0.79rem;
      transition: border-color 0.15s ease;
    }
    .orc-bundle-check:hover {
      border-color: var(--primary);
    }
`;

html = replaceOnce(html, '</style>', orcGuideCss + '\n  </style>', 'ORC Guide CSS');

// ============================================================================
// 2. ADD 5TH SUB-TAB BUTTON TO .reg-nav-ribbon
// ============================================================================
const ribbonAnchor = `              <button class="reg-nav-pill" data-reg-tab="catalog" type="button" role="tab" aria-selected="false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                <span>🧮 Fee Calculator &amp; 8 Legal Structures</span>
                <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); font-size: 0.68rem; border: 1px solid var(--border-color);">Act 992 &bull; 151</span>
              </button>`;

const ribbonReplacement = ribbonAnchor + `
              <button class="reg-nav-pill" data-reg-tab="orc-guide" type="button" role="tab" aria-selected="false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                <span>📚 ORC Services, Forms &amp; Fees</span>
                <span class="badge" style="background: rgba(217, 119, 6, 0.15); color: var(--amber); font-size: 0.68rem; font-weight: 800;">orc.gov.gh</span>
              </button>`;

html = replaceOnce(html, ribbonAnchor, ribbonReplacement, 'Registration nav ribbon 5th tab');

// ============================================================================
// 3. UPDATE OUTDATED VIP & ANNUAL RENEWAL COPY IN WIZARD & PROFILES
// ============================================================================
html = replaceOnce(
  html,
  'Accelerate registration processing from 5-7 working days to <strong>24 &ndash; 48 business hours</strong> (+GHS 1,500).',
  'Accelerate registration via the ORC Prestige/VIP Desk to <strong>24 &ndash; 48 business hours</strong> (+GHS 520 Business Name / +GHS 650 Companies &amp; Partnerships).',
  'Wizard VIP description update'
);

html = replaceOnce(
  html,
  'const vipFee = isVip ? 1500 : 0;',
  'const vipFee = isVip ? (struct === "sole_proprietorship" ? 520 : 650) : 0;',
  'Wizard VIP fee calculation update'
);

html = replaceOnce(
  html,
  'const vipSurcharge = isVip ? (isForeignUsd ? 2000 : 1500) : 0;',
  'const vipSurcharge = isVip ? (isForeignUsd ? 500 : ((typeId === "sole_proprietorship" || typeId === "subsidiary_business_name") ? 520 : 650)) : 0;',
  'Calculator VIP fee update'
);

// Update outdated GHS 90 / GHS 60 renewal fees in REGISTRATION_PROFILES to official orc.gov.gh rates
html = html.replace(/GHS 90 \/ year/g, 'GHS 175 / year');
html = html.replace(/GHS 90\/yr/g, 'GHS 175/yr');
html = html.replace(/GHS 60 \/ year/g, 'GHS 70 / year');
html = html.replace(/GHS 60\/yr/g, 'GHS 70/yr');

// Fix Partnership annual renewal specifically (official orc.gov.gh rate is GHS 100/year)
const partRenewAnchor = `        code: "PRT",`;
const partIdx = html.indexOf(partRenewAnchor);
if (partIdx !== -1) {
  const snippetEnd = partIdx + 900;
  const snippet = html.slice(partIdx, snippetEnd);
  const fixedSnippet = snippet.replace('renewalFee: "GHS 175 / year"', 'renewalFee: "GHS 100 / year"');
  html = html.slice(0, partIdx) + fixedSnippet + html.slice(snippetEnd);
}

// ============================================================================
// 4. INJECT SUB-VIEW 5: #reg-subview-orc-guide (Before </section> of view-registration)
// ============================================================================
const catalogEndAnchor = `                <a href="https://gra.gov.gh" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); transition: all 0.2s;">
                  <div style="font-size: 1.5rem;">🧾</div>
                  <div>
                    <strong style="font-size: 0.85rem; color: var(--text-main); display: block;">Ghana Revenue Authority (GRA)</strong>
                    <span style="font-size: 0.72rem; color: var(--text-muted);">Ghana Card TIN Integration ↗</span>
                  </div>
                </a>
              </div>
            </div>
          </section>`;

const orcGuideSubViewHtml = `                <a href="https://gra.gov.gh" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); transition: all 0.2s;">
                  <div style="font-size: 1.5rem;">🧾</div>
                  <div>
                    <strong style="font-size: 0.85rem; color: var(--text-main); display: block;">Ghana Revenue Authority (GRA)</strong>
                    <span style="font-size: 0.72rem; color: var(--text-muted);">Ghana Card TIN Integration ↗</span>
                  </div>
                </a>
              </div>
            </div>

            <!-- ====================================================================
                 SUB-VIEW 5: OFFICIAL ORC SERVICES, FORMS & FEE SCHEDULE (orc.gov.gh)
                 ==================================================================== -->
            <div id="reg-subview-orc-guide" class="reg-subview">
              <!-- Official ORC Gateway Header -->
              <div class="orc-guide-banner">
                <div style="max-width: 680px;">
                  <div style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #5eead4; margin-bottom: 6px;">
                    <span>🇬🇭 Official Reference &bull; Office of the Registrar of Companies (orc.gov.gh)</span>
                  </div>
                  <h3 style="font-size: 1.32rem; font-weight: 900; margin: 0 0 6px; color: #ffffff;">ORC Services, Statutory Forms &amp; Gazetted Fee Schedule</h3>
                  <p style="font-size: 0.82rem; color: rgba(255,255,255,0.84); margin: 0; line-height: 1.5;">
                    Verified registration &amp; post-incorporation services under the <strong>Companies Act, 2019 (Act 992)</strong>, <strong>Business Names Act (Act 151)</strong>, <strong>Partnerships Act (Act 152)</strong>, and <strong>Insolvency Act (Act 1015)</strong>.
                  </p>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
                  <div class="orc-ussd-pill">
                    <span>📱 USSD Quick Renewal: Dial <strong>*222#</strong> (Business Names &amp; Partnerships)</span>
                  </div>
                  <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <a href="https://orc.gov.gh" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.28); text-decoration: none; font-size: 0.76rem; padding: 7px 12px;">🏛️ orc.gov.gh ↗</a>
                    <a href="https://ghana.gov.gh" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="background: rgba(16,185,129,0.25); color: #fff; border: 1px solid rgba(110,231,183,0.4); text-decoration: none; font-size: 0.76rem; padding: 7px 12px;">💳 Pay on Ghana.gov ↗</a>
                  </div>
                </div>
              </div>

              <!-- Inner Section Switcher + Search -->
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 18px;">
                <div class="orc-sub-pills" role="tablist">
                  <button type="button" class="orc-sub-pill active" data-orc-guide-panel="services">🏛️ ORC Services (12)</button>
                  <button type="button" class="orc-sub-pill" data-orc-guide-panel="forms">📄 Official Forms (15)</button>
                  <button type="button" class="orc-sub-pill" data-orc-guide-panel="fees">💰 Fee Schedule &amp; Estimator</button>
                </div>

                <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
                  <select id="orc-guide-cat-filter" class="form-control" style="height: 36px; width: auto; font-size: 0.78rem; padding: 0 10px;">
                    <option value="all">All Categories</option>
                    <option value="incorporation">Registration &amp; Incorporation</option>
                    <option value="post-inc">Post-Incorporation &amp; Changes</option>
                    <option value="compliance">Annual Returns, Renewals &amp; BO</option>
                    <option value="searches">Searches, CTC &amp; Restructuring</option>
                  </select>
                  <input type="text" id="orc-guide-search" class="form-control" placeholder="Search service, form (Form 17, BO1), or fee..." style="height: 36px; width: 250px; font-size: 0.78rem;" />
                </div>
              </div>

              <!-- Inner Panel 1: Services Directory -->
              <div id="orc-guide-panel-services" style="display: block;">
                <div class="orc-services-grid" id="orc-services-grid">
                  <!-- Populated dynamically -->
                </div>
              </div>

              <!-- Inner Panel 2: Official Forms Library -->
              <div id="orc-guide-panel-forms" style="display: none;">
                <div class="orc-fee-table-wrap">
                  <table class="orc-fee-table">
                    <thead>
                      <tr>
                        <th>Form Code</th>
                        <th>Official Form Name &amp; Purpose</th>
                        <th>Governing Law</th>
                        <th>Statutory Fee</th>
                        <th>Key Requirements</th>
                        <th style="text-align: right;">Action</th>
                      </tr>
                    </thead>
                    <tbody id="orc-forms-tbody">
                      <!-- Populated dynamically -->
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Inner Panel 3: Complete Fee Schedule & Multi-Service Estimator -->
              <div id="orc-guide-panel-fees" style="display: none;">
                <!-- Interactive Multi-Service Fee Bundle Estimator -->
                <div class="orc-bundle-estimator">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px;">
                    <div>
                      <h4 style="margin: 0 0 3px; font-size: 0.98rem; font-weight: 900; color: var(--text-main);">🧾 Quick Multi-Service ORC Filing Cost Estimator</h4>
                      <span style="font-size: 0.76rem; color: var(--text-muted);">Tick any combination of official ORC services below to compute your exact Ghana.gov payment total.</span>
                    </div>
                    <div style="text-align: right; background: var(--bg-surface); padding: 8px 14px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                      <span style="display: block; font-size: 0.66rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">Estimated Total (GHS)</span>
                      <strong id="orc-bundle-total-ghs" style="font-size: 1.18rem; font-weight: 900; color: var(--emerald);">GHS 0.00</strong>
                    </div>
                  </div>
                  <div id="orc-bundle-options-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px;">
                    <!-- Checkboxes injected dynamically -->
                  </div>
                </div>

                <!-- Categorized Official Fee Schedule Tables -->
                <div id="orc-fees-tables-container">
                  <!-- Populated dynamically -->
                </div>
              </div>
            </div>
          </section>`;

html = replaceOnce(html, catalogEndAnchor, orcGuideSubViewHtml, 'Sub-View 5 ORC Guide HTML');

// ============================================================================
// 5. HOOK switchRegistrationTab + INJECT ORC DATA & CONTROLLER JS
// ============================================================================
html = replaceOnce(
  html,
  `} else if (tabId === "wizard") {
        renderWizardState();
      }`,
  `} else if (tabId === "wizard") {
        renderWizardState();
      } else if (tabId === "orc-guide" && typeof window.renderOrcGuideView === "function") {
        window.renderOrcGuideView();
      }`,
  'switchRegistrationTab hook for orc-guide'
);

const orcGuideJs = `
    // =========================================================================
    // OFFICIAL ORC GHANA (orc.gov.gh) SERVICES, FORMS & FEE SCHEDULE ENGINE
    // =========================================================================
    (function initOrcOfficialGuideEngine() {
      const ORC_SERVICES = [
        {
          id: "srv-inc-ltd",
          category: "incorporation",
          catLabel: "Incorporation",
          icon: "🏢",
          title: "Company Limited by Shares (Private / Public)",
          act: "Companies Act, 2019 (Act 992)",
          forms: "Form 3 / 3C, Form 26A, BO1, BO2",
          fee: "GHS 585 + 1% Capital Duty",
          turnaround: "5–7 Working Days (24–48h Prestige)",
          desc: "Incorporate a separate legal commercial entity with limited liability. Requires at least 2 directors (1 Ghana resident), qualified Company Secretary, ICAG Auditor, Ghana Card PINs, and GhanaPost GPS address.",
          wizardType: "ltd_shares"
        },
        {
          id: "srv-inc-bn",
          category: "incorporation",
          catLabel: "Incorporation",
          icon: "👤",
          title: "Business Name / Sole Proprietorship & Subsidiary",
          act: "Registration of Business Names Act (Act 151)",
          forms: "Form A (Main) / Form B (Subsidiary)",
          fee: "GHS 130.00",
          turnaround: "2–3 Working Days",
          desc: "Register an individual trading name or subsidiary business name. Fastest and lowest-cost registration for sole proprietors, artisans, and traders in Ghana.",
          wizardType: "sole_proprietorship"
        },
        {
          id: "srv-inc-lbg",
          category: "incorporation",
          catLabel: "Incorporation",
          icon: "🤝",
          title: "Company Limited by Guarantee (NGO / Association)",
          act: "Companies Act, 2019 (Act 992)",
          forms: "Form 3B, Form 26A, BO1, Constitution",
          fee: "GHS 490.00",
          turnaround: "5–7 Working Days",
          desc: "For non-profits, charities, foundations, religious bodies, and professional associations. No share capital; members act as guarantors and profits are reinvested.",
          wizardType: "lbg_guarantee"
        },
        {
          id: "srv-inc-prt",
          category: "incorporation",
          catLabel: "Incorporation",
          icon: "⚖️",
          title: "Incorporated Private Partnership",
          act: "Incorporated Private Partnerships Act (Act 152)",
          forms: "Partnership Form A + Deed",
          fee: "GHS 270.00",
          turnaround: "4–6 Working Days",
          desc: "Legal partnership structure for 2 to 20 partners, commonly used by law firms, accounting practices, clinics, and consulting partnerships.",
          wizardType: "partnership"
        },
        {
          id: "srv-inc-ext",
          category: "incorporation",
          catLabel: "Incorporation",
          icon: "🌍",
          title: "External (Foreign) Company Branch Registration",
          act: "Companies Act, 2019 (Act 992)",
          forms: "Form 20, Power of Attorney, Charter",
          fee: "USD $1,400 (Cedi Equivalent)",
          turnaround: "7–10 Working Days",
          desc: "Register a local place of business in Ghana for an existing company incorporated outside Ghana. Requires notarized foreign charter and Local Manager.",
          wizardType: "ltd_shares"
        },
        {
          id: "srv-annual-returns",
          category: "compliance",
          catLabel: "Compliance",
          icon: "📅",
          title: "Annual Returns & Business Renewals (USSD *222#)",
          act: "Act 992 / Act 151 / Act 152",
          forms: "Annual Return Form + Audited Accounts",
          fee: "GHS 70 (BN) • GHS 100 (PRT) • GHS 175 (Ltd)",
          turnaround: "Instant (USSD *222#) / 1–3 Days",
          desc: "Companies must file Annual Returns with audited financial statements once a year. Business Names & Partnerships can renew straight from any mobile phone via *222#."
        },
        {
          id: "srv-bo-filing",
          category: "compliance",
          catLabel: "Compliance",
          icon: "🛡️",
          title: "Beneficial Ownership (BO) Declaration & Updates",
          act: "Companies Act (Act 992) & LI 2473",
          forms: "BO1, BO2, BO3, BO4",
          fee: "Mandatory (GHS 500 Non-Filing Penalty)",
          turnaround: "1–3 Working Days",
          desc: "Disclose natural persons exercising ultimate ownership or significant control, including PEP status. Continuous updates are required whenever ownership changes."
        },
        {
          id: "srv-change-dir",
          category: "post-inc",
          catLabel: "Post-Incorporation",
          icon: "👔",
          title: "Change of Director, Company Secretary or Auditor",
          act: "Section 216, Act 992",
          forms: "Form 17 / 17A, Form 26A, Resolution",
          fee: "GHS 100.00",
          turnaround: "3–5 Working Days",
          desc: "Appoint, remove, or update particulars of company directors, secretaries, or auditors. Requires resignation letter (if applicable), written resolution, and Consent Form 26A."
        },
        {
          id: "srv-change-addr",
          category: "post-inc",
          catLabel: "Post-Incorporation",
          icon: "📍",
          title: "Change of Registered Office & Digital Address",
          act: "Sections 123 & 124, Act 992",
          forms: "Form 13 + Ordinary/Written Resolution",
          fee: "GHS 100.00",
          turnaround: "2–4 Working Days",
          desc: "Update registered GhanaPost GPS digital address, postal address, official telephone, and company email on the ORC statutory register."
        },
        {
          id: "srv-amend-const",
          category: "post-inc",
          catLabel: "Post-Incorporation",
          icon: "📝",
          title: "Amendment of Name, Objects, Constitution & Shares",
          act: "Companies Act, 2019 (Act 992)",
          forms: "Special Resolution (SR) + Amended Constitution",
          fee: "GHS 100 – GHS 250",
          turnaround: "5–7 Working Days",
          desc: "Change company name, amend principal business activities, adopt/amend registered constitution, or file statutory transfer of shares among shareholders."
        },
        {
          id: "srv-searches-ctc",
          category: "searches",
          catLabel: "Searches & CTC",
          icon: "🔍",
          title: "Name Search, Reservation & Certified True Copies",
          act: "Act 992 / Act 151",
          forms: "Search Request / CTC Application",
          fee: "GHS 30 (Standard) • GHS 150 (Charges/Insolvency)",
          turnaround: "Same Day – 2 Days",
          desc: "Verify business name availability, reserve a name before incorporation, request official Certified True Copies (CTC), or search company charges & insolvency records."
        },
        {
          id: "srv-mergers-insolvency",
          category: "searches",
          catLabel: "Restructuring",
          icon: "🏛️",
          title: "Charges, Mergers, Divisions & Insolvency Restructuring",
          act: "Act 992 & Insolvency Act, 2020 (Act 1015)",
          forms: "Directors' Certificate, Merger Proposal, Charge Form",
          fee: "Statutory Schedule (orc.gov.gh)",
          turnaround: "7–14 Working Days",
          desc: "Register corporate charges/mortgages over assets, process mergers by absorption or new company formation, and file corporate restructuring or liquidation proceedings."
        }
      ];

      const ORC_FORMS = [
        { code: "Form A", category: "incorporation", name: "Business Name / Sole Proprietorship Registration", act: "Act 151", fee: "GHS 130.00", req: "Ghana Card PIN, GhanaPost GPS Address, Nature of Business", wizardType: "sole_proprietorship" },
        { code: "Form B", category: "incorporation", name: "Subsidiary Business Name Registration", act: "Act 151", fee: "GHS 130.00", req: "Parent Entity Certificate, Ghana Card PIN, GPS Address", wizardType: "sole_proprietorship" },
        { code: "Form 3 / 3C", category: "incorporation", name: "Incorporation Pack — Private Company Limited by Shares", act: "Act 992", fee: "GHS 585 + 1% Duty", req: "Min 2 Directors, Secretary, ICAG Auditor, Stated Capital, BO1/BO2", wizardType: "ltd_shares" },
        { code: "Form 3A", category: "incorporation", name: "Incorporation Pack — Private Unlimited Company with Shares", act: "Act 992", fee: "GHS 585 + 1% Duty", req: "Directors, Secretary, Auditor, Stated Capital, BO1/BO2", wizardType: "ltd_shares" },
        { code: "Form 3B", category: "incorporation", name: "Incorporation Pack — Company Limited by Guarantee (NGO)", act: "Act 992", fee: "GHS 490.00", req: "Executive Council / Directors, Guarantors, Constitution, BO1", wizardType: "lbg_guarantee" },
        { code: "Form 4", category: "post-inc", name: "Statutory Return & Corporate Structural Adjustment Form", act: "Act 992", fee: "GHS 100.00", req: "Board / Shareholders' Resolution & Supporting Particulars" },
        { code: "Form 13", category: "post-inc", name: "Notice of Situation / Change of Registered Office", act: "Act 992 (s.123–124)", fee: "GHS 100.00", req: "Ordinary/Written Resolution, New GhanaPost GPS, Phone & Email" },
        { code: "Form 17 / 17A", category: "post-inc", name: "Notification of Change of Director(s), Secretary or Particulars", act: "Act 992 (s.216)", fee: "GHS 100.00", req: "Written Resolution, Resignation Letter (if any), Form 26A" },
        { code: "Form 26A", category: "incorporation", name: "Consent to Act as a Director (Statutory Declaration)", act: "Act 992", fee: "Included in Filing", req: "Signed Statutory Declaration of Eligibility & Ghana Card PIN" },
        { code: "BO1", category: "compliance", name: "Company Beneficial Ownership Declaration (Master Index)", act: "Act 992 / LI 2473", fee: "Mandatory Filing", req: "Lists all Beneficial Owners & references BO2 / BO3 / BO4 schedules" },
        { code: "BO2", category: "compliance", name: "Beneficial Ownership — Natural Person Declaration", act: "Act 992 / LI 2473", fee: "Mandatory Filing", req: "Full Identity, Ghana Card/Passport, Ownership %, PEP Status" },
        { code: "BO3", category: "compliance", name: "Beneficial Ownership — Publicly Listed Company", act: "Act 992 / LI 2473", fee: "Mandatory Filing", req: "Stock Exchange Name, ISIN, LEI & Listing Reference" },
        { code: "BO4", category: "compliance", name: "Beneficial Ownership — Government-Owned Company", act: "Act 992 / LI 2473", fee: "Mandatory Filing", req: "Government Agency / Ministry Details & Statutory Mandate" },
        { code: "Annual Return", category: "compliance", name: "Company Annual Return + Financial Statements & Auditor Report", act: "Act 992", fee: "GHS 175.00 / yr", req: "Audited Financial Statements, Directors' & Auditor's Reports" },
        { code: "Renewal / *222#", category: "compliance", name: "Annual Business Name & Partnership Renewal", act: "Act 151 / Act 152", fee: "GHS 70 (BN) / GHS 100 (PRT)", req: "Registration Number (Payable online or via USSD *222#)" }
      ];

      const ORC_FEE_GROUPS = [
        {
          title: "1. Core Business & Company Registration Fees",
          badge: "First-Year Setup",
          rows: [
            { item: "Sole Proprietorship / Business Name / Subsidiary (Form A / B)", amount: "GHS 130.00", notes: "Flat statutory registration fee; no stamp duty." },
            { item: "Incorporated Private Partnership (Act 152)", amount: "GHS 270.00", notes: "2–20 partners; partnership deed & Ghana Card PINs required." },
            { item: "Company Limited by Guarantee — NGO / Association (Form 3B)", amount: "GHS 490.00", notes: "Non-profit; no stated share capital duty." },
            { item: "Company Limited by Shares — Private / Public / Unlimited", amount: "GHS 585.00 + 1% Duty", notes: "Includes mandatory 1% Capital/Stamp Duty on declared Stated Capital (no cap)." },
            { item: "External (Foreign) Company Registration", amount: "USD $1,400.00", notes: "Payable in Ghana Cedi equivalent via Ghana.gov." }
          ]
        },
        {
          title: "2. Annual Renewals & Statutory Returns",
          badge: "Recurring Compliance",
          rows: [
            { item: "Business Name Annual Renewal", amount: "GHS 70.00 / year", notes: "Payable online or instantly via mobile USSD code *222#." },
            { item: "Partnership Annual Renewal", amount: "GHS 100.00 / year", notes: "Payable online or via mobile USSD code *222#." },
            { item: "Company Annual Returns Filing (Ltd / PLC / LBG / Unlimited)", amount: "GHS 175.00 / year", notes: "Filed annually alongside audited financial statements & auditor's report." }
          ]
        },
        {
          title: "3. Post-Incorporation Amendments, Searches & Certified True Copies",
          badge: "Filings & Verifications",
          rows: [
            { item: "Name Availability Search & Standard Register Search", amount: "GHS 30.00", notes: "Covers Business Names, Partnerships & Companies (excl. charges/insolvency)." },
            { item: "Certified True Copy (CTC) — Local Entities", amount: "GHS 30.00", notes: "Official certified extract/certificate copy (External Companies: USD $30.00)." },
            { item: "Change of Director / Secretary Particulars (Form 17 / 17A)", amount: "GHS 100.00", notes: "Requires Written Resolution, Resignation Letter (if any) & Form 26A." },
            { item: "Change of Registered Office / Digital Address (Form 13)", amount: "GHS 100.00", notes: "Requires Ordinary/Written Resolution & GhanaPost GPS digital address." },
            { item: "Search in Companies Register on Charges & Insolvency", amount: "GHS 150.00", notes: "Comprehensive search on registered asset charges and insolvency status." }
          ]
        },
        {
          title: "4. Optional VIP / Prestige Expedited Services",
          badge: "Fast-Track Desk",
          rows: [
            { item: "Business Names / Subsidiary Filings & Changes (Prestige/VIP)", amount: "+GHS 520.00", notes: "Additional expedited counter fee on top of standard statutory fee." },
            { item: "Companies & Partnerships Registration / Filings (Prestige/VIP)", amount: "+GHS 650.00 / +GHS 1,300.00", notes: "Depends on Prestige service tier selected at the ORC VIP Desk." },
            { item: "External Companies / Group Accounts (Prestige/VIP)", amount: "+USD $500.00 / +$1,000.00", notes: "Payable in Ghana Cedi equivalent for priority processing." }
          ]
        },
        {
          title: "5. Statutory Non-Compliance Penalties (Act 992 & LI 2473)",
          badge: "Avoid Late Fees",
          rows: [
            { item: "Non-Filing / Breach of Beneficial Ownership (BO) Regulations", amount: "GHS 500.00", notes: "Statutory administrative penalty for failing to file or update BO1–BO4." },
            { item: "Late / Non-Filing of Annual Returns (1 – 4 Years in Default)", amount: "GHS 1,000.00", notes: "Applies in addition to outstanding annual return fees." },
            { item: "Late / Non-Filing of Annual Returns (5 Years & Above in Default)", amount: "GHS 2,000.00", notes: "Severe default tier; persistent non-filing risks register strike-off." }
          ]
        }
      ];

      const ORC_BUNDLE_ITEMS = [
        { id: "b-search", label: "Name Search / Reservation", fee: 30 },
        { id: "b-bn", label: "Business Name (Form A)", fee: 130 },
        { id: "b-prt", label: "Partnership Registration", fee: 270 },
        { id: "b-lbg", label: "Company Ltd by Guarantee (NGO)", fee: 490 },
        { id: "b-ltd", label: "Private Ltd by Shares (Base)", fee: 585 },
        { id: "b-ctc", label: "Certified True Copy (CTC)", fee: 30 },
        { id: "b-annual-bn", label: "Business Name Annual Renewal", fee: 70 },
        { id: "b-annual-co", label: "Company Annual Return", fee: 175 },
        { id: "b-dir", label: "Change of Director (Form 17)", fee: 100 },
        { id: "b-addr", label: "Change of Address (Form 13)", fee: 100 },
        { id: "b-vip-bn", label: "VIP Prestige (Business Name)", fee: 520 },
        { id: "b-vip-co", label: "VIP Prestige (Company / PRT)", fee: 650 }
      ];

      let activeGuidePanel = "services";
      let activeGuideCat = "all";
      let activeGuideSearch = "";
      const selectedBundleIds = new Set(["b-search", "b-ltd"]);

      function renderServicesPanel() {
        const grid = document.getElementById("orc-services-grid");
        if (!grid) return;
        const q = activeGuideSearch.toLowerCase();
        const filtered = ORC_SERVICES.filter(s => {
          if (activeGuideCat !== "all" && s.category !== activeGuideCat) return false;
          if (q && !(s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.forms.toLowerCase().includes(q) || s.fee.toLowerCase().includes(q) || s.act.toLowerCase().includes(q))) return false;
          return true;
        });

        if (filtered.length === 0) {
          grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--text-muted);background:var(--bg-surface);border:1px dashed var(--border-color);border-radius:var(--radius-lg);">No ORC services match your search filter.</div>';
          return;
        }

        grid.innerHTML = filtered.map(s =>
          '<article class="orc-service-card">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="display:flex;align-items:center;gap:10px;">' +
                '<div style="width:40px;height:40px;border-radius:10px;background:rgba(15,118,110,0.12);display:grid;place-items:center;font-size:1.25rem;flex-shrink:0;">' + s.icon + '</div>' +
                '<div>' +
                  '<span style="font-size:0.66rem;font-weight:800;text-transform:uppercase;color:var(--teal);">' + escapeHtml(s.catLabel) + '</span>' +
                  '<h4 style="margin:2px 0 0;font-size:0.95rem;font-weight:800;line-height:1.3;">' + escapeHtml(s.title) + '</h4>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<p style="margin:0;font-size:0.78rem;color:var(--text-muted);line-height:1.5;">' + escapeHtml(s.desc) + '</p>' +
            '<div style="background:var(--bg-subtle);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:9px 11px;display:flex;flex-direction:column;gap:4px;font-size:0.73rem;">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--text-muted);">Official Fee:</span><strong style="color:var(--emerald);text-align:right;">' + escapeHtml(s.fee) + '</strong></div>' +
              '<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--text-muted);">Forms:</span><strong style="color:var(--text-main);text-align:right;">' + escapeHtml(s.forms) + '</strong></div>' +
              '<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--text-muted);">Turnaround:</span><span style="color:var(--text-main);text-align:right;">' + escapeHtml(s.turnaround) + '</span></div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px;">' +
              '<span style="font-size:0.69rem;color:var(--text-subtle);">📜 ' + escapeHtml(s.act) + '</span>' +
              '<div style="display:flex;gap:6px;">' +
                (s.wizardType ? '<button type="button" class="btn-primary" data-orc-start-wiz="' + escapeHtml(s.wizardType) + '" style="font-size:0.72rem;padding:5px 10px;">Start Filing &rarr;</button>' : '') +
                '<a href="https://orc.gov.gh" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="font-size:0.72rem;padding:5px 10px;text-decoration:none;">orc.gov.gh ↗</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        ).join("");

        grid.querySelectorAll("[data-orc-start-wiz]").forEach(btn => {
          btn.addEventListener("click", () => {
            const structId = btn.getAttribute("data-orc-start-wiz");
            switchRegistrationTab("wizard");
            selectWizardStructure(structId);
            setWizardStep(1);
            showToast("Selected structure in Guided Incorporation Wizard!", "success");
          });
        });
      }

      function renderFormsPanel() {
        const tbody = document.getElementById("orc-forms-tbody");
        if (!tbody) return;
        const q = activeGuideSearch.toLowerCase();
        const filtered = ORC_FORMS.filter(f => {
          if (activeGuideCat !== "all" && f.category !== activeGuideCat) return false;
          if (q && !(f.code.toLowerCase().includes(q) || f.name.toLowerCase().includes(q) || f.req.toLowerCase().includes(q) || f.act.toLowerCase().includes(q))) return false;
          return true;
        });

        if (filtered.length === 0) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text-muted);">No statutory forms match your filter.</td></tr>';
          return;
        }

        tbody.innerHTML = filtered.map(f =>
          '<tr>' +
            '<td><span class="orc-form-code-badge">' + escapeHtml(f.code) + '</span></td>' +
            '<td><strong>' + escapeHtml(f.name) + '</strong></td>' +
            '<td style="white-space:nowrap;font-size:0.76rem;color:var(--text-muted);">' + escapeHtml(f.act) + '</td>' +
            '<td style="white-space:nowrap;"><strong style="color:var(--emerald);">' + escapeHtml(f.fee) + '</strong></td>' +
            '<td style="font-size:0.76rem;color:var(--text-muted);">' + escapeHtml(f.req) + '</td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
              (f.wizardType ? '<button type="button" class="btn-primary" data-orc-form-wiz="' + escapeHtml(f.wizardType) + '" style="font-size:0.71rem;padding:4px 9px;margin-right:4px;">Use in Wizard</button>' : '') +
              '<a href="https://orc.gov.gh" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="font-size:0.71rem;padding:4px 9px;text-decoration:none;">Get Form ↗</a>' +
            '</td>' +
          '</tr>'
        ).join("");

        tbody.querySelectorAll("[data-orc-form-wiz]").forEach(btn => {
          btn.addEventListener("click", () => {
            const structId = btn.getAttribute("data-orc-form-wiz");
            switchRegistrationTab("wizard");
            selectWizardStructure(structId);
            setWizardStep(1);
          });
        });
      }

      function renderFeesPanel() {
        const bundleWrap = document.getElementById("orc-bundle-options-grid");
        const totalEl = document.getElementById("orc-bundle-total-ghs");
        const tablesWrap = document.getElementById("orc-fees-tables-container");

        if (bundleWrap) {
          bundleWrap.innerHTML = ORC_BUNDLE_ITEMS.map(it => {
            const checked = selectedBundleIds.has(it.id);
            return '<label class="orc-bundle-check">' +
              '<span style="display:flex;align-items:center;gap:8px;">' +
                '<input type="checkbox" data-orc-bundle-id="' + it.id + '" ' + (checked ? 'checked' : '') + ' style="accent-color:var(--primary);width:15px;height:15px;" />' +
                '<span>' + escapeHtml(it.label) + '</span>' +
              '</span>' +
              '<strong style="color:var(--emerald);white-space:nowrap;">GHS ' + it.fee.toLocaleString() + '</strong>' +
            '</label>';
          }).join("");

          const updateBundleTotal = () => {
            let sum = 0;
            ORC_BUNDLE_ITEMS.forEach(it => {
              if (selectedBundleIds.has(it.id)) sum += it.fee;
            });
            if (totalEl) totalEl.textContent = "GHS " + sum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          };
          updateBundleTotal();

          bundleWrap.querySelectorAll("[data-orc-bundle-id]").forEach(chk => {
            chk.addEventListener("change", () => {
              const id = chk.getAttribute("data-orc-bundle-id");
              if (chk.checked) selectedBundleIds.add(id);
              else selectedBundleIds.delete(id);
              updateBundleTotal();
            });
          });
        }

        if (tablesWrap) {
          const q = activeGuideSearch.toLowerCase();
          tablesWrap.innerHTML = ORC_FEE_GROUPS.map(group => {
            const rows = group.rows.filter(r => !q || r.item.toLowerCase().includes(q) || r.amount.toLowerCase().includes(q) || r.notes.toLowerCase().includes(q));
            if (rows.length === 0) return "";
            return '<div class="orc-fee-table-wrap">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--border-color);background:var(--bg-subtle);">' +
                '<strong style="font-size:0.9rem;color:var(--text-main);">' + escapeHtml(group.title) + '</strong>' +
                '<span class="badge" style="background:rgba(15,118,110,0.12);color:var(--teal);font-size:0.68rem;font-weight:800;">' + escapeHtml(group.badge) + '</span>' +
              '</div>' +
              '<table class="orc-fee-table">' +
                '<thead><tr><th>Service / Statutory Item</th><th>Official ORC Fee</th><th>Statutory Notes &amp; Requirements</th></tr></thead>' +
                '<tbody>' +
                  rows.map(r =>
                    '<tr>' +
                      '<td><strong>' + escapeHtml(r.item) + '</strong></td>' +
                      '<td style="white-space:nowrap;"><strong style="color:' + (group.title.includes("Penalties") ? 'var(--rose)' : 'var(--emerald)') + ';">' + escapeHtml(r.amount) + '</strong></td>' +
                      '<td style="font-size:0.76rem;color:var(--text-muted);">' + escapeHtml(r.notes) + '</td>' +
                    '</tr>'
                  ).join("") +
                '</tbody>' +
              '</table>' +
            '</div>';
          }).join("");
        }
      }

      function renderOrcGuideView() {
        const pServices = document.getElementById("orc-guide-panel-services");
        const pForms = document.getElementById("orc-guide-panel-forms");
        const pFees = document.getElementById("orc-guide-panel-fees");
        if (pServices) pServices.style.display = activeGuidePanel === "services" ? "block" : "none";
        if (pForms) pForms.style.display = activeGuidePanel === "forms" ? "block" : "none";
        if (pFees) pFees.style.display = activeGuidePanel === "fees" ? "block" : "none";

        renderServicesPanel();
        renderFormsPanel();
        renderFeesPanel();
      }

      document.querySelectorAll(".orc-sub-pill").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".orc-sub-pill").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          activeGuidePanel = btn.getAttribute("data-orc-guide-panel") || "services";
          renderOrcGuideView();
        });
      });

      document.getElementById("orc-guide-cat-filter")?.addEventListener("change", e => {
        activeGuideCat = e.target.value || "all";
        renderOrcGuideView();
      });

      document.getElementById("orc-guide-search")?.addEventListener("input", e => {
        activeGuideSearch = e.target.value || "";
        renderOrcGuideView();
      });

      window.renderOrcGuideView = renderOrcGuideView;
      setTimeout(renderOrcGuideView, 300);
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + orcGuideJs + '\n  </script>', 'ORC Guide JS Engine');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully integrated official ORC Services, Forms & Fee Schedule into Company Registration tab!');
