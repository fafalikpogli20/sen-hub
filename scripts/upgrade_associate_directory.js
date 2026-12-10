const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== TRANSFORMING VENDOR DIRECTORY -> ASSOCIATE DIRECTORY (GROUPED BY COUNTRY) ===');

// ---------------------------------------------------------------------------
// 1. Inject CSS for Associate Country Sections, Filter Bar & Table Group Headers
// ---------------------------------------------------------------------------
const assocCss = `
    /* ==========================================================================
       ASSOCIATE DIRECTORY — COUNTRY GROUPING & FILTER RIBBON
       ========================================================================== */
    .assoc-country-filter-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      overflow-x: auto;
      scrollbar-width: none;
      margin-bottom: 4px;
    }

    .assoc-country-filter-bar::-webkit-scrollbar {
      display: none;
    }

    .assoc-country-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-subtle);
      color: var(--text-main);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.16s ease;
      flex-shrink: 0;
    }

    .assoc-country-pill:hover {
      border-color: var(--primary-light);
      color: var(--primary);
      transform: translateY(-1px);
    }

    .assoc-country-pill.active {
      background: linear-gradient(135deg, #102A43 0%, #11A896 100%);
      color: #fff;
      border-color: transparent;
      box-shadow: 0 4px 12px rgba(16, 42, 67, 0.22);
    }

    .assoc-country-pill .c-cnt {
      font-size: 0.66rem;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 999px;
      background: rgba(16, 42, 67, 0.1);
      color: inherit;
    }

    .assoc-country-pill.active .c-cnt {
      background: rgba(255, 255, 255, 0.22);
      color: #fff;
    }

    /* Grouped Country Sections in Grid Mode */
    .vendor-cards-grid.is-country-grouped {
      display: flex !important;
      flex-direction: column !important;
      gap: 22px !important;
    }

    .assoc-country-section {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .assoc-country-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 16px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-left: 4px solid var(--primary);
      border-radius: var(--radius-lg);
      cursor: pointer;
      user-select: none;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .assoc-country-header:hover {
      border-color: var(--primary-light);
      background: var(--bg-subtle);
    }

    .assoc-country-title-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .assoc-country-flag {
      font-size: 1.35rem;
      line-height: 1;
      flex-shrink: 0;
    }

    .assoc-country-name {
      font-family: var(--font-display);
      font-size: 1.04rem;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.015em;
    }

    .assoc-country-count-badge {
      font-size: 0.7rem;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--primary-soft);
      color: var(--primary);
      border: 1px solid rgba(15, 118, 110, 0.22);
    }

    .assoc-country-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 16px;
      width: 100%;
    }

    body.mode-mobile .assoc-country-cards-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    @media (max-width: 680px) {
      .assoc-country-cards-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }

    .assoc-card-country-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.68rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
    }

    .assoc-country-group-row td {
      background: linear-gradient(90deg, rgba(17, 168, 150, 0.1) 0%, var(--bg-subtle) 65%) !important;
      font-weight: 800 !important;
      font-size: 0.82rem !important;
      color: var(--text-main) !important;
      padding: 10px 16px !important;
      border-top: 1.5px solid rgba(15, 118, 110, 0.25) !important;
      border-bottom: 1px solid var(--border-color) !important;
    }
`;

if (!html.includes('.assoc-country-section')) {
  const styleIdx = html.indexOf('  </style>');
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + assocCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected Associate Directory country grouping CSS');
}

// ---------------------------------------------------------------------------
// 2. Rename all user-facing "Vendor Directory" labels -> "Associate Directory"
// ---------------------------------------------------------------------------
const labelReplacements = [
  ['<span>Vendor Directory</span>', '<span>Associate Directory</span>'],
  ['<span class="launchpad-title">Vendor Directory ', '<span class="launchpad-title">Associate Directory '],
  ['<span class="kpi-subtext">Click to open Vendor Directory &rarr;</span>', '<span class="kpi-subtext">Click to open Associate Directory &rarr;</span>'],
  ['<h2>Vendor & Partner Directory</h2>', '<h2>Associate Directory</h2>'],
  ['<p>Organized contact repository, capabilities showcase, pricing, and direct communication.</p>', '<p>Global network of verified SEN associates grouped by country, sector, and capabilities.</p>'],
  ['<span>Add Vendor Contact</span>', '<span>Add Associate</span>'],
  ['<strong class="mobile-tab-title">Vendor Directory</strong>', '<strong class="mobile-tab-title">Associate Directory</strong>'],
  ['<td style="padding: 7px 12px;">Vendor Directory</td>', '<td style="padding: 7px 12px;">Associate Directory</td>'],
  ['directory: "Vendor Directory",', 'directory: "Associate Directory",'],
  ['{ id: "directory", name: "Vendor Directory", key: "2", icon: "👥" },', '{ id: "directory", name: "Associate Directory", key: "2", icon: "👥" },'],
  ['>Vendor Directory</span>', '>Associate Directory</span>'],
  ['Sets your primary category in the Partner &amp; Vendor Directory.', 'Sets your primary category in the SEN Associate Directory.'],
  ['List my company in the Partner &amp; Vendor Directory', 'List my company in the SEN Associate Directory'],
  ['<optgroup label="Vendor &amp; Partner Directory">', '<optgroup label="SEN Associate Directory">'],
  ['showToast(`Added ${company} to Vendor Directory!`);', 'showToast(`Added ${company} to Associate Directory!`);'],
  ['placeholder="Search by name, company..."', 'placeholder="Search associate, company, country..."'],
  ['<th>Vendor & Company</th>', '<th>Associate & Company</th>\n                    <th>Country</th>'],
  ['<h3 style="font-size: 1.1rem; font-weight: 800;">Add New Partner Contact</h3>', '<h3 style="font-size: 1.1rem; font-weight: 800;">Add New Associate</h3>'],
  ['<button class="btn-primary" type="submit">Save Partner Profile</button>', '<button class="btn-primary" type="submit">Save Associate Profile</button>']
];

let replacedCount = 0;
for (const [from, to] of labelReplacements) {
  if (html.includes(from)) {
    html = html.split(from).join(to);
    replacedCount++;
  }
}
console.log(`[✓] Renamed ${replacedCount} Vendor Directory UI references to Associate Directory`);

// Also update top tab ribbon label from "Directory" to "Associates" for clarity
html = html.replace(
  `              <span>Directory</span>
              <span class="d-tab-badge" id="top-badge-vendor">5</span>`,
  `              <span>Associates</span>
              <span class="d-tab-badge" id="top-badge-vendor">5</span>`
);

// ---------------------------------------------------------------------------
// 3. Add Country Filter Bar in #view-directory HTML (right above .directory-toolbar)
// ---------------------------------------------------------------------------
const dirToolbarAnchor = `            <!-- Toolbar: Category filters + Search + View Switcher -->
            <div class="directory-toolbar">`;

const countryBarHtml = `            <!-- Country Grouping Quick Filter Ribbon -->
            <div class="assoc-country-filter-bar" id="directory-country-filter-bar" aria-label="Filter associates by country">
              <!-- Populated dynamically by renderDirectoryView() -->
            </div>

` + dirToolbarAnchor;

if (!html.includes('id="directory-country-filter-bar"')) {
  if (!html.includes(dirToolbarAnchor)) throw new Error('Could not find dirToolbarAnchor');
  html = html.replace(dirToolbarAnchor, countryBarHtml);
  console.log('[✓] Added Country Filter Bar to Associate Directory');
}

// ---------------------------------------------------------------------------
// 4. Add Country Field to #modal-add-contact (Add Associate Modal)
// ---------------------------------------------------------------------------
const addContactSectorEndAnchor = `              <option value="General Business">General Business</option>
            </select>
          </div>`;

const addContactCountryField = addContactSectorEndAnchor + `
          <div class="form-group">
            <label for="add-contact-country">Country *</label>
            <select class="form-control" id="add-contact-country" required>
              <option value="Ghana">🇬🇭 Ghana</option>
              <option value="Nigeria">🇳🇬 Nigeria</option>
              <option value="Kenya">🇰🇪 Kenya</option>
              <option value="South Africa">🇿🇦 South Africa</option>
              <option value="United Kingdom">🇬🇧 United Kingdom</option>
              <option value="United States">🇺🇸 United States</option>
              <option value="Canada">🇨🇦 Canada</option>
              <option value="United Arab Emirates">🇦🇪 United Arab Emirates</option>
              <option value="Germany">🇩🇪 Germany</option>
              <option value="France">🇫🇷 France</option>
              <option value="Singapore">🇸🇬 Singapore</option>
              <option value="India">🇮🇳 India</option>
              <option value="Australia">🇦🇺 Australia</option>
              <option value="International">🌍 International / Other</option>
            </select>
          </div>`;

if (!html.includes('id="add-contact-country"')) {
  if (!html.includes(addContactSectorEndAnchor)) throw new Error('Could not find addContactSectorEndAnchor');
  html = html.replace(addContactSectorEndAnchor, addContactCountryField);
  console.log('[✓] Added Country dropdown to Add Associate modal');
}

// Update form-add-contact submit handler to include country
const oldAddContactSubmit = `        const sector = document.getElementById("add-contact-sector").value;
        const email = document.getElementById("add-contact-email").value.trim();

        const newContact = {
          id: \`vendor-\${Date.now()}\`,
          name,
          company,
          type: sector,
          email,`;

const newAddContactSubmit = `        const sector = document.getElementById("add-contact-sector").value;
        const country = document.getElementById("add-contact-country")?.value || "Ghana";
        const email = document.getElementById("add-contact-email").value.trim();

        const newContact = {
          id: \`vendor-\${Date.now()}\`,
          name,
          company,
          type: sector,
          country,
          email,`;

if (!html.includes(oldAddContactSubmit)) throw new Error('Could not find oldAddContactSubmit');
html = html.replace(oldAddContactSubmit, newAddContactSubmit);
console.log('[✓] Wired country field in Add Associate form submit');

// ---------------------------------------------------------------------------
// 5. Add Country property to getDefaultContacts() fallback for Guest Mode
// ---------------------------------------------------------------------------
const defaultContactCountries = [
  ['company: "Northline Market",\n          type: "Retail",', 'company: "Northline Market",\n          type: "Retail",\n          country: "Ghana",'],
  ['company: "Studio Frame",\n          type: "Creative Services",', 'company: "Studio Frame",\n          type: "Creative Services",\n          country: "United Kingdom",'],
  ['company: "Harbor Table",\n          type: "Hospitality",', 'company: "Harbor Table",\n          type: "Hospitality",\n          country: "United Arab Emirates",'],
  ['company: "Signal Works",\n          type: "Technology",', 'company: "Signal Works",\n          type: "Technology",\n          country: "United States",'],
  ['company: "Bright Ledger",\n          type: "Finance",', 'company: "Bright Ledger",\n          type: "Finance",\n          country: "Ghana",']
];
for (const [f, t] of defaultContactCountries) {
  if (html.includes(f) && !html.includes(t)) {
    html = html.replace(f, t);
  }
}
console.log('[✓] Added default countries to fallback associate contacts');

// ---------------------------------------------------------------------------
// 6. Upgrade renderDirectoryView() & renderDirectoryTable() to Group by Country!
// ---------------------------------------------------------------------------
const dirJsStart = `    /* --- DIRECTORY RENDERER --- */
    function renderDirectoryView() {`;
const dirJsEnd = `    // ==========================================================================
    // COMMAND PALETTE & GLOBAL QUICK JUMP CONTROLLER`;

const dStartIdx = html.indexOf(dirJsStart);
const dEndIdx = html.indexOf(dirJsEnd);
if (dStartIdx === -1 || dEndIdx === -1) {
  throw new Error('Could not locate renderDirectoryView / renderDirectoryTable block');
}

const newDirectoryJs = `    /* --- ASSOCIATE DIRECTORY RENDERER (GROUPED BY COUNTRY) --- */
    const COUNTRY_FLAGS = {
      "Ghana": "🇬🇭",
      "Nigeria": "🇳🇬",
      "Kenya": "🇰🇪",
      "South Africa": "🇿🇦",
      "United Kingdom": "🇬🇧",
      "United States": "🇺🇸",
      "Canada": "🇨🇦",
      "United Arab Emirates": "🇦🇪",
      "Germany": "🇩🇪",
      "France": "🇫🇷",
      "Singapore": "🇸🇬",
      "India": "🇮🇳",
      "Australia": "🇦🇺",
      "International": "🌍"
    };

    function getAssociateCountry(c) {
      return (c && c.country && String(c.country).trim()) ? String(c.country).trim() : "Ghana";
    }

    function getCountryFlag(country) {
      return COUNTRY_FLAGS[country] || "🌍";
    }

    function renderDirectoryView() {
      if (!state.activeCountryFilter) state.activeCountryFilter = "All";
      if (!state.collapsedCountries) state.collapsedCountries = new Set();

      const contacts = state.contacts || [];

      // 1. Render Country Filter Ribbon
      const countryCounts = new Map();
      contacts.forEach(c => {
        const ctry = getAssociateCountry(c);
        countryCounts.set(ctry, (countryCounts.get(ctry) || 0) + 1);
      });
      const sortedCountries = Array.from(countryCounts.keys()).sort((a, b) => {
        const diff = (countryCounts.get(b) || 0) - (countryCounts.get(a) || 0);
        return diff !== 0 ? diff : a.localeCompare(b);
      });

      const countryBar = document.getElementById("directory-country-filter-bar");
      if (countryBar) {
        const allActive = state.activeCountryFilter === "All";
        countryBar.innerHTML = \`
          <span style="font-size: 0.72rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; flex-shrink: 0;">🌍 Countries:</span>
          <button type="button" class="assoc-country-pill \${allActive ? 'active' : ''}" data-country-filter="All">
            <span>All Countries</span>
            <span class="c-cnt">\${contacts.length}</span>
          </button>
          \${sortedCountries.map(ctry => \`
            <button type="button" class="assoc-country-pill \${state.activeCountryFilter === ctry ? 'active' : ''}" data-country-filter="\${escapeHtml(ctry)}">
              <span>\${getCountryFlag(ctry)} \${escapeHtml(ctry)}</span>
              <span class="c-cnt">\${countryCounts.get(ctry)}</span>
            </button>
          \`).join("")}
        \`;
      }

      // 2. Render Sector Filter Chips
      const baseSectors = ["Retail", "Creative Services", "Hospitality", "Technology", "Finance", "Media", "Logistics & Operations", "General Business"];
      const dynamicSectors = Array.from(new Set(contacts.map(c => c.type).filter(Boolean)));
      const allUniqueSectors = Array.from(new Set([...baseSectors, ...dynamicSectors]));
      const sectors = ["All", ...allUniqueSectors];
      const chipsContainer = document.getElementById("directory-filter-chips");

      const countryFilteredPool = state.activeCountryFilter === "All"
        ? contacts
        : contacts.filter(c => getAssociateCountry(c) === state.activeCountryFilter);

      chipsContainer.innerHTML = sectors.map((sec) => {
        const count = sec === "All" ? countryFilteredPool.length : countryFilteredPool.filter(c => c.type === sec).length;
        const isActive = sec === state.activeSectorFilter;
        return \`
          <button class="filter-chip \${isActive ? 'active' : ''}" type="button" data-sector="\${sec}">
            <span>\${escapeHtml(sec)}</span>
            <span class="chip-count">\${count}</span>
          </button>
        \`;
      }).join("");

      const searchTerm = (document.getElementById("input-vendor-search").value || "").toLowerCase().trim();
      let filtered = countryFilteredPool;

      if (state.activeSectorFilter !== "All") {
        filtered = filtered.filter(c => c.type === state.activeSectorFilter);
      }

      if (searchTerm) {
        filtered = filtered.filter(c =>
          (c.name || "").toLowerCase().includes(searchTerm) ||
          (c.company || "").toLowerCase().includes(searchTerm) ||
          (c.type || "").toLowerCase().includes(searchTerm) ||
          getAssociateCountry(c).toLowerCase().includes(searchTerm)
        );
      }

      // Group filtered associates by Country
      const groupedMap = new Map();
      filtered.forEach(c => {
        const ctry = getAssociateCountry(c);
        if (!groupedMap.has(ctry)) groupedMap.set(ctry, []);
        groupedMap.get(ctry).push(c);
      });
      const groupedEntries = Array.from(groupedMap.entries()).sort((a, b) => {
        const diff = b[1].length - a[1].length;
        return diff !== 0 ? diff : a[0].localeCompare(b[0]);
      });

      // Synchronize directory view switcher pills
      const btnGrid = document.getElementById("dir-view-btn-grid");
      const btnList = document.getElementById("dir-view-btn-list");
      const grid = document.getElementById("vendor-cards-grid");
      const tableContainer = document.getElementById("vendor-table-container");

      if (state.directoryViewMode === "list") {
        if (btnList) btnList.classList.add("active");
        if (btnGrid) btnGrid.classList.remove("active");
        if (grid) grid.style.display = "none";
        if (tableContainer) tableContainer.style.display = "block";
        renderDirectoryTable(groupedEntries);
      } else {
        if (btnGrid) btnGrid.classList.add("active");
        if (btnList) btnList.classList.remove("active");
        if (grid) {
          grid.classList.add("is-country-grouped");
          grid.style.display = "flex";
        }
        if (tableContainer) tableContainer.style.display = "none";

        if (!groupedEntries.length) {
          grid.innerHTML = \`<div class="empty-state" style="padding: 40px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-xl);">\${state.isAuthenticated ? \`No associates found matching your current filter.\` : 'Sign in to view SEN associates.'}</div>\`;
          return;
        }

        grid.innerHTML = groupedEntries.map(([country, associates]) => {
          const isCollapsed = state.collapsedCountries.has(country);
          const flag = getCountryFlag(country);
          return \`
            <div class="assoc-country-section" data-country-group="\${escapeHtml(country)}">
              <div class="assoc-country-header" data-toggle-country-group="\${escapeHtml(country)}">
                <div class="assoc-country-title-left">
                  <span class="assoc-country-flag">\${flag}</span>
                  <span class="assoc-country-name">\${escapeHtml(country)}</span>
                  <span class="assoc-country-count-badge">\${associates.length} \${associates.length === 1 ? 'Associate' : 'Associates'}</span>
                </div>
                <span style="font-size: 0.78rem; font-weight: 800; color: var(--text-muted);">\${isCollapsed ? '▸ Expand' : '▾ Collapse'}</span>
              </div>

              \${!isCollapsed ? \`
                <div class="assoc-country-cards-grid">
                  \${associates.map(c => {
                    const initials = getInitials(c.name || c.company);
                    const startingPrice = c.pricing && c.pricing.length ? c.pricing[0].amount : "Quote";
                    return \`
                      <div class="vendor-card" data-vendor-id="\${escapeHtml(c.id)}">
                        <div class="vendor-card-header">
                          <div class="vendor-avatar">\${escapeHtml(c.photo || initials)}</div>
                          <div class="vendor-title-wrap">
                            <span class="vendor-name">\${escapeHtml(c.company)}</span>
                            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 2px;">
                              <span class="vendor-category-tag">\${escapeHtml(c.type)}</span>
                              <span class="assoc-card-country-tag">\${flag} \${escapeHtml(country)}</span>
                            </div>
                          </div>
                        </div>

                        <div class="vendor-contact-info">
                          <div class="vendor-info-row">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            <span>\${escapeHtml(c.name)}</span>
                          </div>
                          <div class="vendor-info-row">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                            <span>\${escapeHtml(c.email || "No email listed")}</span>
                          </div>
                        </div>

                        <div class="vendor-activities-preview">
                          \${(c.activities || []).slice(0, 2).map(act => \`<span class="activity-badge">\${escapeHtml(act)}</span>\`).join("")}
                        </div>

                        <div class="vendor-card-footer">
                          <span class="vendor-pricing-peek">From \${escapeHtml(startingPrice)}</span>
                          <div style="display:flex;gap:6px;align-items:center;">
                            \${typeof renderVendorPartnerRequestButton === 'function' ? renderVendorPartnerRequestButton(c, false) : \`<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" style="padding:6px 10px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.75rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;"><span>🤝 Request Partner</span></button>\`}
                            <button class="btn-view-profile" type="button">Inspect &amp; Chat &rarr;</button>
                            \${state.isAuthenticated && state.user.role === "Executive Director" ? \`<button class="btn-delete-vendor" type="button" data-delete-vendor-id="\${escapeHtml(c.id)}" title="Remove associate" style="padding:6px 8px;background:var(--rose-soft);color:var(--rose);border:none;border-radius:var(--radius-sm);cursor:pointer;font-size:0.75rem;font-weight:700;">&#10005;</button>\` : ''}
                          </div>
                        </div>
                      </div>
                    \`;
                  }).join("")}
                </div>
              \` : ''}
            </div>
          \`;
        }).join("");
      }
    }

    function renderDirectoryTable(groupedEntries) {
      const tbody = document.getElementById("vendor-table-tbody");
      if (!tbody) return;

      if (!groupedEntries || !groupedEntries.length) {
        tbody.innerHTML = \`<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 36px;">No associates found matching criteria.</td></tr>\`;
        return;
      }

      tbody.innerHTML = groupedEntries.map(([country, associates]) => {
        const flag = getCountryFlag(country);
        const headerRow = \`
          <tr class="assoc-country-group-row">
            <td colspan="7">
              <span>\${flag} \${escapeHtml(country)}</span>
              <span style="margin-left: 8px; font-size: 0.72rem; font-weight: 700; color: var(--primary);">(\${associates.length} \${associates.length === 1 ? 'Associate' : 'Associates'})</span>
            </td>
          </tr>
        \`;

        const rowsHtml = associates.map((c) => {
          const initials = getInitials(c.name || c.company);
          const startingPrice = c.pricing && c.pricing.length ? c.pricing[0].amount : "Quote";
          return \`
            <tr data-vendor-id="\${escapeHtml(c.id)}" style="cursor: pointer;">
              <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div class="user-avatar" style="width: 32px; height: 32px; font-size: 0.75rem; border-radius: var(--radius-sm);">\${escapeHtml(c.photo || initials)}</div>
                  <div>
                    <strong>\${escapeHtml(c.company)}</strong>
                    <div style="font-size: 0.72rem; color: var(--text-muted);">\${escapeHtml(c.phone || 'No direct phone')}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="assoc-card-country-tag">\${flag} \${escapeHtml(country)}</span>
              </td>
              <td>
                <span>\${escapeHtml(c.name)}</span>
                <div style="font-size: 0.72rem; color: var(--text-muted);">\${escapeHtml(c.email || 'No email')}</div>
              </td>
              <td>
                <span class="vendor-category-tag">\${escapeHtml(c.type)}</span>
              </td>
              <td>
                <div style="display: flex; gap: 4px; flex-wrap: wrap;">
                  \${(c.activities || []).slice(0, 2).map(act => \`<span class="activity-badge" style="font-size: 0.7rem;">\${escapeHtml(act)}</span>\`).join("")}
                </div>
              </td>
              <td><strong style="color: var(--emerald);">\${escapeHtml(startingPrice)}</strong></td>
              <td>
                <div style="display: flex; gap: 6px; align-items: center;">
                  \${typeof renderVendorPartnerRequestButton === 'function' ? renderVendorPartnerRequestButton(c, true) : \`<button class="btn-add-partner-sync" data-sync-partner-vendor="\${escapeHtml(c.id)}" data-vendor-name="\${escapeHtml(c.name || c.company)}" type="button" style="padding:4px 8px;background:rgba(15,118,110,0.12);color:var(--teal);border:1px solid rgba(15,118,110,0.25);border-radius:var(--radius-sm);font-size:0.7rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:3px;"><span>🤝 Request</span></button>\`}
                  <button class="btn-view-profile" type="button" data-open-vendor="\${escapeHtml(c.id)}">Open Drawer &rarr;</button>
                  \${state.isAuthenticated && state.user.role === "Executive Director" ? \`<button class="btn-delete-vendor" type="button" data-delete-vendor-id="\${escapeHtml(c.id)}" title="Remove associate" style="padding: 5px 8px; background: var(--rose-soft); color: var(--rose); border: none; border-radius: var(--radius-sm); cursor: pointer; font-size: 0.72rem; font-weight: 700;">✕</button>\` : ''}
                </div>
              </td>
            </tr>
          \`;
        }).join("");

        return headerRow + rowsHtml;
      }).join("");
    }

    // Bind Country Filter Pills & Country Section Collapse/Expand Delegation
    document.addEventListener("click", (e) => {
      const ctryPill = e.target.closest("[data-country-filter]");
      if (ctryPill) {
        state.activeCountryFilter = ctryPill.dataset.countryFilter || "All";
        renderDirectoryView();
        if (window.SenAudio && SenAudio.tick) SenAudio.tick();
        return;
      }

      const groupHdr = e.target.closest("[data-toggle-country-group]");
      if (groupHdr) {
        const ctry = groupHdr.dataset.toggleCountryGroup;
        if (!state.collapsedCountries) state.collapsedCountries = new Set();
        if (state.collapsedCountries.has(ctry)) state.collapsedCountries.delete(ctry);
        else state.collapsedCountries.add(ctry);
        renderDirectoryView();
        if (window.SenAudio && SenAudio.tick) SenAudio.tick();
      }
    });

`;

html = html.slice(0, dStartIdx) + newDirectoryJs + html.slice(dEndIdx);
console.log('[✓] Replaced renderDirectoryView() & renderDirectoryTable() with country-grouped Associate Directory');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate JS compilation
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
console.log('>>> ASSOCIATE DIRECTORY UPGRADE COMPLETE <<<');
