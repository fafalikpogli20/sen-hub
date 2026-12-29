// scripts/upgrade_talent_careers.js
// Expands the Internship Portal into "Talent & Careers" supporting BOTH:
// - Job Postings (Full-Time, Part-Time, Contract, Graduate Trainee)
// - Competitive Student Internships
// plus Saved/Bookmarked Roles, Experience Filter, Benefits & Application Mode.
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// 1. Inject CSS for Talent & Careers job type badges & bookmark buttons
const CSS_MARKER = '/* === TALENT & CAREERS (JOBS + INTERNSHIPS) EXPANSION === */';
const cssBlock = `
    ${CSS_MARKER}
    .tc-type-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }
    .tc-type-badge.type-full_time { background: rgba(37, 99, 235, 0.14); color: #1d4ed8; }
    .tc-type-badge.type-part_time { background: rgba(124, 58, 237, 0.14); color: #6d28d9; }
    .tc-type-badge.type-contract { background: rgba(217, 119, 6, 0.15); color: #b45309; }
    .tc-type-badge.type-graduate_trainee { background: rgba(5, 150, 105, 0.14); color: #047857; }
    .tc-type-badge.type-internship { background: rgba(15, 118, 110, 0.14); color: #0f766e; }
    body.dark-theme .tc-type-badge.type-full_time { color: #93c5fd; }
    body.dark-theme .tc-type-badge.type-part_time { color: #c4b5fd; }
    body.dark-theme .tc-type-badge.type-contract { color: #fcd34d; }
    body.dark-theme .tc-type-badge.type-graduate_trainee { color: #6ee7b7; }
    body.dark-theme .tc-type-badge.type-internship { color: #5eead4; }
    .tc-exp-pill {
      font-size: 0.67rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-subtle);
      color: var(--text-muted);
    }
    .tc-bookmark-btn {
      padding: 5px 9px;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .tc-bookmark-btn:hover { border-color: #f59e0b; color: #b45309; }
    .tc-bookmark-btn.is-saved {
      background: rgba(245, 158, 11, 0.16);
      border-color: rgba(245, 158, 11, 0.5);
      color: #b45309;
    }
    body.dark-theme .tc-bookmark-btn.is-saved { color: #fbbf24; }
    .tc-benefits-strip {
      font-size: 0.72rem;
      color: var(--text-muted);
      background: var(--bg-subtle);
      border: 1px dashed var(--border-color);
      border-radius: 8px;
      padding: 6px 9px;
      margin-top: 6px;
    }
`;

if (!html.includes(CSS_MARKER)) {
  const styleClose = html.indexOf('</style>');
  if (styleClose === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleClose) + cssBlock + '\n  ' + html.slice(styleClose);
  console.log('✓ Injected Talent & Careers CSS badges & bookmark styles');
}

// 2. Rename visible labels from "Internship Portal" -> "Talent & Careers"
const renames = [
  ['<span>Internship Portal</span>', '<span>Talent &amp; Careers</span>'],
  ['<span>🎓 Internship Portal</span>', '<span>💼 Talent &amp; Careers</span>'],
  ['<span class="launchpad-title">Internship Portal ', '<span class="launchpad-title">Talent &amp; Careers '],
  ['<span class="kpi-title">Internship Portal</span>', '<span class="kpi-title">Talent &amp; Careers</span>'],
  ['<strong class="mobile-tab-title">Internship Portal</strong>', '<strong class="mobile-tab-title">Talent &amp; Careers</strong>'],
  ['"internships": "Internship Portal & Competitive Arena",', '"internships": "Talent & Careers • Jobs & Internships",'],
  ['{ id: "internships", name: "Internship Portal (Competitive Student Bidding)", key: "I", icon: "🎓"', '{ id: "internships", name: "Talent & Careers (Jobs & Internships)", key: "I", icon: "💼"'],
  ['<h1 style="font-size: 1.7rem; font-weight: 900; margin: 0 0 6px; letter-spacing: -0.02em; color: #ffffff;">SEN Internship Portal</h1>', '<h1 style="font-size: 1.7rem; font-weight: 900; margin: 0 0 6px; letter-spacing: -0.02em; color: #ffffff;">SEN Talent &amp; Careers</h1>'],
  ['<span>Live Competitive Internship Arena</span>', '<span>Jobs • Internships • Competitive Hiring</span>'],
  ['<span>+ Post Internship Opportunity</span>', '<span>+ Post Job / Internship</span>'],
  ['<span class="int-kpi-label">Open Internships</span>', '<span class="int-kpi-label">Open Jobs &amp; Roles</span>'],
  ['<span class="int-kpi-label">Student Bids Placed</span>', '<span class="int-kpi-label">Applications / Bids</span>'],
];
let renameCount = 0;
for (const [oldStr, newStr] of renames) {
  if (html.includes(oldStr)) {
    html = html.split(oldStr).join(newStr);
    renameCount++;
  }
}
console.log('✓ Renamed', renameCount, 'Internship Portal UI labels to Talent & Careers');

// 3. Upgrade hero description
const OLD_HERO_DESC = `Company owners publish high-impact internships with monthly stipend ceilings. Verified <strong>Students</strong> upload their CVs, match required skills, and bid competitively in real time to claim the #1 rank.`;
const NEW_HERO_DESC = `One unified career hub for <strong>Full-Time, Part-Time &amp; Contract Job Postings</strong> alongside <strong>Competitive Student Internships</strong>. Bookmark roles, upload your CV, match skills, and compete or apply directly in real time.`;
if (html.includes(OLD_HERO_DESC)) {
  html = html.replace(OLD_HERO_DESC, NEW_HERO_DESC);
  console.log('✓ Upgraded Talent & Careers hero subtitle');
}

// 4. Upgrade sub-tabs & add Experience Level filter
const OLD_SUBTABS = `              <div class="int-subtabs" role="tablist">
                <button type="button" class="int-subtab active" data-int-tab="all">🔥 Live Arena</button>
                <button type="button" class="int-subtab" data-int-tab="my-bids">🎓 My Bids</button>
                <button type="button" class="int-subtab" data-int-tab="company">🏢 My Posted Roles</button>
                <button type="button" class="int-subtab" data-int-tab="awarded">🏆 Awarded</button>
              </div>`;

const NEW_SUBTABS = `              <div class="int-subtabs" role="tablist">
                <button type="button" class="int-subtab active" data-int-tab="all">🔥 All Open</button>
                <button type="button" class="int-subtab" data-int-tab="jobs">💼 Job Postings</button>
                <button type="button" class="int-subtab" data-int-tab="internships-only">🎓 Internships</button>
                <button type="button" class="int-subtab" data-int-tab="saved">🔖 Saved</button>
                <button type="button" class="int-subtab" data-int-tab="my-bids">📤 My Applications</button>
                <button type="button" class="int-subtab" data-int-tab="company">🏢 My Posted</button>
                <button type="button" class="int-subtab" data-int-tab="awarded">🏆 Awarded</button>
              </div>`;

if (html.includes(OLD_SUBTABS)) {
  html = html.replace(OLD_SUBTABS, NEW_SUBTABS);
  console.log('✓ Upgraded Talent & Careers filter tabs (Jobs, Internships, Saved)');
}

// 5. Add Experience filter dropdown next to work mode filter
const OLD_MODE_FILTER = `<select id="int-mode-filter" class="form-control" style="height: 36px; width: auto; font-size: 0.78rem; padding: 0 10px;">
                  <option value="all">🌍 All Modes</option>
                  <option value="Hybrid">🏢 Hybrid</option>
                  <option value="Remote">💻 Remote</option>
                  <option value="On-site">📍 On-site</option>
                </select>`;
const NEW_MODE_FILTER = OLD_MODE_FILTER + `
                <select id="int-exp-filter" class="form-control" style="height: 36px; width: auto; font-size: 0.78rem; padding: 0 10px;">
                  <option value="all">🎯 All Levels</option>
                  <option value="Entry / Student">Entry / Student</option>
                  <option value="Junior (1-2 yrs)">Junior (1-2 yrs)</option>
                  <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                  <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                  <option value="Lead / Executive">Lead / Executive</option>
                </select>`;
if (html.includes(OLD_MODE_FILTER) && !html.includes('id="int-exp-filter"')) {
  html = html.replace(OLD_MODE_FILTER, NEW_MODE_FILTER);
  console.log('✓ Added Experience Level filter dropdown');
}

// 6. Upgrade #modal-post-internship form with Job Posting fields
const OLD_MODAL_HDR = `<h3 style="font-size: 1.12rem; font-weight: 800; margin: 0;">🏢 Publish Internship Opportunity</h3>
          <span style="font-size: 0.74rem; color: var(--text-muted);">Students will compete via skill matching, stipend bidding &amp; verified CV submissions</span>`;
const NEW_MODAL_HDR = `<h3 style="font-size: 1.12rem; font-weight: 800; margin: 0;">💼 Publish Job or Internship Opportunity</h3>
          <span style="font-size: 0.74rem; color: var(--text-muted);">Publish Full-Time, Part-Time, Contract, Graduate Trainee, or Student Internship roles</span>`;
if (html.includes(OLD_MODAL_HDR)) html = html.replace(OLD_MODAL_HDR, NEW_MODAL_HDR);

const OLD_TITLE_FIELD = `<div class="form-group" style="margin: 0;">
            <label>Internship Role Title *</label>
            <input class="form-control" id="int-post-title" type="text" required placeholder="e.g. Junior Full-Stack Engineer Intern" />
          </div>`;
const NEW_TITLE_FIELD = `<div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Opportunity Type *</label>
              <select class="form-control" id="int-post-listing-type">
                <option value="full_time">💼 Full-Time Job</option>
                <option value="part_time">⏱️ Part-Time Job</option>
                <option value="contract">📝 Contract Role</option>
                <option value="graduate_trainee">🌱 Graduate Trainee</option>
                <option value="internship" selected>🎓 Student Internship</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Experience Level</label>
              <select class="form-control" id="int-post-exp-level">
                <option value="Entry / Student">Entry / Student</option>
                <option value="Junior (1-2 yrs)">Junior (1-2 yrs)</option>
                <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                <option value="Lead / Executive">Lead / Executive</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Application Mode</label>
              <select class="form-control" id="int-post-app-mode">
                <option value="competitive_bid">⚔️ Competitive Bid</option>
                <option value="direct_apply">📄 Direct Apply</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Role Title *</label>
            <input class="form-control" id="int-post-title" type="text" required placeholder="e.g. Senior Full-Stack Engineer or Junior Intern" />
          </div>`;
if (html.includes(OLD_TITLE_FIELD) && !html.includes('id="int-post-listing-type"')) {
  html = html.replace(OLD_TITLE_FIELD, NEW_TITLE_FIELD);
  console.log('✓ Added Listing Type, Experience Level & Application Mode selectors to Post modal');
}

const OLD_STIPEND_LBL = `<label>Monthly Stipend Ceiling *</label>`;
const NEW_STIPEND_LBL = `<label>Salary / Stipend Ceiling *</label>`;
if (html.includes(OLD_STIPEND_LBL)) html = html.replace(OLD_STIPEND_LBL, NEW_STIPEND_LBL);

const OLD_DESC_FIELD = `<div class="form-group" style="margin: 0;">
            <label>Role Brief &amp; Deliverables *</label>
            <textarea class="form-control" id="int-post-desc" rows="3" required placeholder="Describe key projects, mentorship exposure, and conversion path to full-time..."></textarea>
          </div>`;
const NEW_DESC_FIELD = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Pay Period</label>
              <select class="form-control" id="int-post-salary-period">
                <option value="/mo" selected>Per Month (/mo)</option>
                <option value="/yr">Per Year (/yr)</option>
                <option value="/hr">Per Hour (/hr)</option>
                <option value="fixed">Fixed Package</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Benefits &amp; Perks</label>
              <input class="form-control" id="int-post-benefits" type="text" placeholder="e.g. Health cover, Equity, Stipend" />
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Key Requirements (optional)</label>
            <input class="form-control" id="int-post-requirements" type="text" placeholder="e.g. 3+ yrs experience, degree or strong portfolio" />
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Role Brief &amp; Deliverables *</label>
            <textarea class="form-control" id="int-post-desc" rows="3" required placeholder="Describe key responsibilities, impact, growth path, and perks..."></textarea>
          </div>`;
if (html.includes(OLD_DESC_FIELD) && !html.includes('id="int-post-salary-period"')) {
  html = html.replace(OLD_DESC_FIELD, NEW_DESC_FIELD);
  console.log('✓ Added Pay Period, Benefits & Requirements fields to Post modal');
}

const OLD_SUBMIT_BTN = `🚀 Launch Internship Arena`;
if (html.includes(OLD_SUBMIT_BTN)) html = html.replace(OLD_SUBMIT_BTN, '🚀 Publish to Talent &amp; Careers');

// 7. Wire new payload fields inside #form-post-internship submit handler
const OLD_PAYLOAD_LINE = `          department: document.getElementById("int-post-dept").value,`;
const NEW_PAYLOAD_LINE = `          listingType: document.getElementById("int-post-listing-type")?.value || "internship",
          experienceLevel: document.getElementById("int-post-exp-level")?.value || "Entry / Student",
          applicationMode: document.getElementById("int-post-app-mode")?.value || "competitive_bid",
          salaryPeriod: document.getElementById("int-post-salary-period")?.value || "/mo",
          benefits: document.getElementById("int-post-benefits")?.value.trim() || "",
          requirements: document.getElementById("int-post-requirements")?.value.trim() || "",
          department: document.getElementById("int-post-dept").value,`;
if (html.includes(OLD_PAYLOAD_LINE) && !html.includes('int-post-listing-type')?.value) {
  html = html.replace(OLD_PAYLOAD_LINE, NEW_PAYLOAD_LINE);
  console.log('✓ Wired new job posting fields into submit payload');
}

// 8. Upgrade filter logic in renderInternshipsView() for jobs / internships-only / saved + experience level
const OLD_TAB_FILTER = `        if (state.internshipTab === "my-bids") {
          const uid = state.user?.id;
          filtered = filtered.filter(i => (i.applications || []).some(a => a.studentId === uid));
        } else if (state.internshipTab === "company") {`;
const NEW_TAB_FILTER = `        if (state.internshipTab === "jobs") {
          filtered = filtered.filter(i => (i.listingType || "internship") !== "internship");
        } else if (state.internshipTab === "internships-only") {
          filtered = filtered.filter(i => (i.listingType || "internship") === "internship");
        } else if (state.internshipTab === "saved") {
          filtered = filtered.filter(i => Boolean(i.isSaved));
        } else if (state.internshipTab === "my-bids") {
          const uid = state.user?.id;
          filtered = filtered.filter(i => (i.applications || []).some(a => a.studentId === uid));
        } else if (state.internshipTab === "company") {`;
if (html.includes(OLD_TAB_FILTER) && !html.includes('state.internshipTab === "jobs"')) {
  html = html.replace(OLD_TAB_FILTER, NEW_TAB_FILTER);
  console.log('✓ Added jobs, internships-only & saved tab filters');
}

const OLD_MODE_FILTER_JS = `        if (state.internshipMode !== "all") {
          filtered = filtered.filter(i => i.workMode === state.internshipMode);
        }`;
const NEW_MODE_FILTER_JS = `        if (state.internshipMode !== "all") {
          filtered = filtered.filter(i => i.workMode === state.internshipMode);
        }
        if (state.internshipExp && state.internshipExp !== "all") {
          filtered = filtered.filter(i => (i.experienceLevel || "Entry / Student") === state.internshipExp);
        }`;
if (html.includes(OLD_MODE_FILTER_JS) && !html.includes('state.internshipExp')) {
  html = html.replace(OLD_MODE_FILTER_JS, NEW_MODE_FILTER_JS);
  console.log('✓ Added experience level filtering in renderInternshipsView()');
}

// 9. Upgrade card header badges, benefits preview, and bookmark button inside renderInternshipsView()
const OLD_CARD_ACTION_ELSE = `          } else {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;">⚔️ Open Live Bidding Arena (' + apps.length + ')</button>'
            );
          }`;
const NEW_CARD_ACTION_ELSE = `          } else if (state.user && (item.listingType || "internship") !== "internship" && item.status === "open") {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;background:linear-gradient(135deg,#1d4ed8,#0f766e);border:none;">' +
                (myBid ? '⚡ Update Application (Rank #' + myBid.rank + ')' : (item.applicationMode === 'direct_apply' ? '📄 Apply Now' : '⚔️ Apply &amp; Bid')) +
              '</button>'
            );
          } else {
            actionButtons.push(
              '<button type="button" class="btn-primary" data-open-arena="' + escapeHtml(item.id) + '" style="flex:1;justify-content:center;font-size:0.8rem;padding:9px 12px;">⚔️ View Role &amp; Bids (' + apps.length + ')</button>'
            );
          }
          actionButtons.push(
            '<button type="button" class="tc-bookmark-btn ' + (item.isSaved ? 'is-saved' : '') + '" data-toggle-bookmark="' + escapeHtml(item.id) + '" title="' + (item.isSaved ? 'Remove bookmark' : 'Save role') + '">' +
              (item.isSaved ? '🔖 Saved' : '🔖') +
            '</button>'
          );`;
if (html.includes(OLD_CARD_ACTION_ELSE) && !html.includes('data-toggle-bookmark')) {
  html = html.replace(OLD_CARD_ACTION_ELSE, NEW_CARD_ACTION_ELSE);
  console.log('✓ Added Job Apply Now & Bookmark buttons to Talent & Careers cards');
}

// Show listing type badge + experience level pill right before statusPill
const OLD_CARD_STATUS_USE = `statusPill +`;
const NEW_CARD_STATUS_USE = `((function(){
            const lt = item.listingType || 'internship';
            const labels = { full_time: '💼 Full-Time', part_time: '⏱️ Part-Time', contract: '📝 Contract', graduate_trainee: '🌱 Graduate', internship: '🎓 Internship' };
            return '<span class="tc-type-badge type-' + escapeHtml(lt) + '">' + (labels[lt] || '💼 Role') + '</span>' +
              '<span class="tc-exp-pill">' + escapeHtml(item.experienceLevel || 'Entry / Student') + '</span>';
          })()) + statusPill +`;
if (html.includes(OLD_CARD_STATUS_USE) && !html.includes('tc-type-badge type-')) {
  html = html.replace(OLD_CARD_STATUS_USE, NEW_CARD_STATUS_USE);
  console.log('✓ Added Listing Type & Experience Level badges to cards');
}

// 10. Wire bookmark toggle click + experience filter listener before </script>
const JS_MARKER = '// === TALENT & CAREERS BOOKMARK & EXPERIENCE FILTER CONTROLLER ===';
if (!html.includes(JS_MARKER)) {
  const jsBlock = `
    ${JS_MARKER}
    (function () {
      document.getElementById("int-exp-filter")?.addEventListener("change", (e) => {
        state.internshipExp = e.target.value;
        if (typeof renderInternshipsView === "function") renderInternshipsView(true);
      });

      document.addEventListener("click", async (e) => {
        const bmBtn = e.target.closest("[data-toggle-bookmark]");
        if (!bmBtn) return;
        e.stopPropagation();
        if (!state.authToken) {
          showToast("Sign in to bookmark jobs and internships.", "warning");
          if (typeof openModal === "function") openModal("modal-auth");
          return;
        }
        const id = bmBtn.dataset.toggleBookmark;
        try {
          const res = await fetch("/api/internships/" + encodeURIComponent(id) + "/bookmark", {
            method: "POST",
            headers: { "Authorization": "Bearer " + state.authToken }
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not update bookmark");
          const item = (state.internships || []).find(x => x.id === id);
          if (item) item.isSaved = Boolean(data.saved);
          bmBtn.classList.toggle("is-saved", Boolean(data.saved));
          bmBtn.textContent = data.saved ? "🔖 Saved" : "🔖";
          showToast(data.saved ? "🔖 Saved to your Talent & Careers bookmarks!" : "Bookmark removed.", "info");
        } catch (err) {
          showToast(err.message, "error");
        }
      });
    })();
`;
  const scriptClose = html.lastIndexOf('</script>');
  html = html.slice(0, scriptClose) + jsBlock + '\n  ' + html.slice(scriptClose);
  console.log('✓ Wired Bookmark toggle & Experience Level filter events');
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('=== DONE: Talent & Careers (Jobs + Internships) upgraded cleanly! ===');
