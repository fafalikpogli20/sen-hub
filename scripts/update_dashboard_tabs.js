// scripts/update_dashboard_tabs.js
// Updates the Dashboard (#view-overview) Hero Actions, Module Launchpad, KPI Cards,
// live counters, and Command Palette with Internship Portal, AI VC Matchmaking,
// Wholesale & Retail Market Place split, and ORC Services/Forms/Fees.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="kpi-vc-count"')) {
  console.log('Dashboard already updated with new tabs — skipping.');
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
// 1. HERO BANNER COPY & NEW QUICK ACTION LAUNCH PILLS
// ============================================================================
html = replaceOnce(
  html,
  `<span class="badge" style="background: var(--primary); color: #fff; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.04em;">SEN ECOSYSTEM v2.5</span>`,
  `<span class="badge" style="background: var(--primary); color: #fff; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.04em;">SEN ECOSYSTEM v3.0</span>`,
  'Hero version badge'
);

html = replaceOnce(
  html,
  `<p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0;">Verified vendor marketplace, live RFP contract bidding, ORC business registration, and peer mentorship in one integrated hub.</p>`,
  `<p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0;">Wholesale &amp; Retail Market Place, AI VC Matchmaking, Competitive Internship Portal, ORC Ghana Services &amp; Fees, and Live RFP Deals in one unified hub.</p>`,
  'Hero description'
);

const heroButtonsAnchor = `                <button class="btn-primary tab-link" data-tab="marketplace" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; font-size: 0.84rem; font-weight: 700; background: #25d366; border-color: #25d366; color: #fff; border-radius: var(--radius-md);">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  <span>Market Place</span>
                </button>`;

const heroButtonsReplacement = `                <button class="btn-primary tab-link" data-tab="vc-match" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; font-size: 0.84rem; font-weight: 700; background: linear-gradient(135deg, #4f46e5, #0f766e); border: none; color: #fff; border-radius: var(--radius-md);">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
                  <span>✨ AI VC Match</span>
                </button>
                <button class="btn-secondary tab-link" data-tab="internships" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; font-size: 0.84rem; font-weight: 700; border-radius: var(--radius-md);">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  <span>🎓 Internship Portal</span>
                </button>
                <button class="btn-primary tab-link" data-tab="marketplace" data-mkt-jump="retail" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; font-size: 0.84rem; font-weight: 700; background: #25d366; border-color: #25d366; color: #fff; border-radius: var(--radius-md);">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  <span>Retail Market</span>
                </button>
                <button class="btn-secondary tab-link" data-tab="marketplace" data-mkt-jump="wholesale" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; font-size: 0.84rem; font-weight: 700; border-color: rgba(217, 119, 6, 0.45); color: #b45309; border-radius: var(--radius-md);">
                  <span>🏭 Wholesale Market</span>
                </button>`;

html = replaceOnce(html, heroButtonsAnchor, heroButtonsReplacement, 'Hero quick action pills');

// ============================================================================
// 2. LAUNCHPAD GRID: ADD AI VC MATCHMAKING, INTERNSHIP PORTAL & WHOLESALE CARDS
// ============================================================================
const mktLaunchpadAnchor = `                <div class="launchpad-card tab-link" data-tab="marketplace" style="--card-color: #25d366; --card-bg: rgba(37, 211, 102, 0.12); --card-shadow: rgba(37, 211, 102, 0.2);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">SEN Market Place <span style="font-size: 0.68rem; background: #25d366; color: #fff; padding: 2px 6px; border-radius: 999px;">WhatsApp Direct</span></span>
                    <span class="launchpad-desc">Open stores &amp; sell wares with 1-click chat</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>

                <div class="launchpad-card tab-link" data-tab="registration" style="--card-color: #0d9488; --card-bg: rgba(13, 148, 136, 0.12); --card-shadow: rgba(13, 148, 136, 0.2);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">Company Registration <span style="font-size: 0.68rem; background: rgba(13, 148, 136, 0.15); color: #0d9488; padding: 2px 6px; border-radius: 999px;">ORC Ghana</span></span>
                    <span class="launchpad-desc">Official registry search &amp; filing verification</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>`;

const mktLaunchpadReplacement = `                <div class="launchpad-card tab-link" data-tab="vc-match" style="--card-color: #4f46e5; --card-bg: rgba(79, 70, 229, 0.12); --card-shadow: rgba(79, 70, 229, 0.22);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">AI VC Matchmaking <span id="launchpad-badge-vc" style="font-size: 0.68rem; background: linear-gradient(135deg, #4f46e5, #0f766e); color: #fff; padding: 2px 7px; border-radius: 999px;">18 Active VCs</span></span>
                    <span class="launchpad-desc">AI fit scoring, pitch deck review &amp; warm intros</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>

                <div class="launchpad-card tab-link" data-tab="internships" style="--card-color: #0f766e; --card-bg: rgba(15, 118, 110, 0.12); --card-shadow: rgba(15, 118, 110, 0.22);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">Internship Portal <span id="launchpad-badge-internships" style="font-size: 0.68rem; background: rgba(15, 118, 110, 0.16); color: #0f766e; padding: 2px 7px; border-radius: 999px;">4 Open Arenas</span></span>
                    <span class="launchpad-desc">Competitive student bidding, CV upload &amp; awards</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>

                <div class="launchpad-card tab-link" data-tab="marketplace" data-mkt-jump="retail" style="--card-color: #25d366; --card-bg: rgba(37, 211, 102, 0.12); --card-shadow: rgba(37, 211, 102, 0.2);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">Retail Markets <span id="launchpad-badge-retail" style="font-size: 0.68rem; background: #10b981; color: #fff; padding: 2px 6px; border-radius: 999px;">B2C Single Units</span></span>
                    <span class="launchpad-desc">Direct-to-consumer wares, Flash Deals &amp; Cart</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>

                <div class="launchpad-card tab-link" data-tab="marketplace" data-mkt-jump="wholesale" style="--card-color: #d97706; --card-bg: rgba(217, 119, 6, 0.12); --card-shadow: rgba(217, 119, 6, 0.22);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">Wholesale Markets <span id="launchpad-badge-wholesale" style="font-size: 0.68rem; background: rgba(217, 119, 6, 0.18); color: #b45309; padding: 2px 6px; border-radius: 999px;">B2B Bulk MOQ</span></span>
                    <span class="launchpad-desc">Factory-direct cartons, pallets &amp; trade pricing</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>

                <div class="launchpad-card tab-link" data-tab="registration" style="--card-color: #0d9488; --card-bg: rgba(13, 148, 136, 0.12); --card-shadow: rgba(13, 148, 136, 0.2);">
                  <div class="launchpad-icon">
                    <svg viewBox="0 0 24 24"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>
                  </div>
                  <div class="launchpad-content">
                    <span class="launchpad-title">Company Registration <span style="font-size: 0.68rem; background: rgba(13, 148, 136, 0.15); color: #0d9488; padding: 2px 6px; border-radius: 999px;">orc.gov.gh</span></span>
                    <span class="launchpad-desc">ORC Services, Form A–BO4, fee schedule &amp; *222#</span>
                  </div>
                  <span class="launchpad-arrow">&rarr;</span>
                </div>`;

html = replaceOnce(html, mktLaunchpadAnchor, mktLaunchpadReplacement, 'Launchpad new cards');

// ============================================================================
// 3. KPI GRID: ADD AI VC MATCHMAKING & INTERNSHIP PORTAL LIVE KPI CARDS
// ============================================================================
const kpiMarketAnchor = `                <div class="kpi-value-row">
                  <span class="kpi-number" id="kpi-marketplace-count" style="color: #25d366;">8</span>
                  <span class="kpi-trend positive">WhatsApp Ready</span>
                </div>
                <span class="kpi-subtext">Click to open Market Place &rarr;</span>
              </div>`;

const kpiMarketReplacement = `                <div class="kpi-value-row">
                  <span class="kpi-number" id="kpi-marketplace-count" style="color: #25d366;">13</span>
                  <span class="kpi-trend positive">Retail &amp; Wholesale</span>
                </div>
                <span class="kpi-subtext">Click to open Wholesale &amp; Retail Markets &rarr;</span>
              </div>

              <div class="kpi-card tab-link" data-tab="vc-match" style="--card-accent: #4f46e5; --card-accent-soft: rgba(79, 70, 229, 0.12); cursor: pointer;">
                <div class="kpi-top">
                  <span class="kpi-title">AI VC Matchmaking</span>
                  <span class="kpi-icon-badge" style="background: rgba(79, 70, 229, 0.14); color: #4f46e5;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/></svg>
                  </span>
                </div>
                <div class="kpi-value-row">
                  <span class="kpi-number" id="kpi-vc-count" style="color: #4f46e5;">18</span>
                  <span class="kpi-trend positive">Active VCs</span>
                </div>
                <span class="kpi-subtext">Click to match deck &amp; metrics &rarr;</span>
              </div>

              <div class="kpi-card tab-link" data-tab="internships" style="--card-accent: #0f766e; --card-accent-soft: rgba(15, 118, 110, 0.12); cursor: pointer;">
                <div class="kpi-top">
                  <span class="kpi-title">Internship Portal</span>
                  <span class="kpi-icon-badge" style="background: rgba(15, 118, 110, 0.14); color: #0f766e;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  </span>
                </div>
                <div class="kpi-value-row">
                  <span class="kpi-number" id="kpi-internships-count" style="color: #0f766e;">4</span>
                  <span class="kpi-trend positive">Live Bidding</span>
                </div>
                <span class="kpi-subtext">Click to enter Internship Arena &rarr;</span>
              </div>`;

html = replaceOnce(html, kpiMarketAnchor, kpiMarketReplacement, 'Dashboard KPI cards');

// ============================================================================
// 4. SYNC LIVE COUNTERS IN renderOverviewView() & COMMAND PALETTE
// ============================================================================
html = replaceOnce(
  html,
  `      animateDashboardCounter(document.getElementById("kpi-calendar-count"), calCount, { duration: 550 });`,
  `      animateDashboardCounter(document.getElementById("kpi-calendar-count"), calCount, { duration: 550 });

      const vcCount = (state.vcInvestors && state.vcInvestors.length) || 18;
      const openIntCount = (state.internships && state.internships.filter(i => i.status === "open").length) || 4;
      const retailProdsCount = (state.marketplaceProducts || []).filter(p => !p.market_type || p.market_type === "retail" || p.market_type === "both").length;
      const wholesaleProdsCount = (state.marketplaceProducts || []).filter(p => p.market_type === "wholesale" || p.market_type === "both").length;

      animateDashboardCounter(document.getElementById("kpi-vc-count"), vcCount, { duration: 600 });
      animateDashboardCounter(document.getElementById("kpi-internships-count"), openIntCount, { duration: 540 });

      const lpVc = document.getElementById("launchpad-badge-vc");
      if (lpVc) lpVc.textContent = vcCount + " Active VCs";
      const lpInt = document.getElementById("launchpad-badge-internships");
      if (lpInt) lpInt.textContent = openIntCount + " Open Arenas";
      const lpRet = document.getElementById("launchpad-badge-retail");
      if (lpRet && retailProdsCount > 0) lpRet.textContent = retailProdsCount + " Retail";
      const lpWs = document.getElementById("launchpad-badge-wholesale");
      if (lpWs && wholesaleProdsCount > 0) lpWs.textContent = wholesaleProdsCount + " Bulk Lots";`,
  'renderOverviewView live counters'
);

html = replaceOnce(
  html,
  `        { id: "mentor-match", name: "Mentor Match & Project Accelerator", key: "8", icon: "🎯" },
        { id: "calendar", name: "Business Calendar & Appointments", key: "9", icon: "📅" },`,
  `        { id: "mentor-match", name: "Mentor Match & Project Accelerator", key: "8", icon: "🎯" },
        { id: "internships", name: "Internship Portal (Competitive Student Bidding)", key: "I", icon: "🎓" },
        { id: "vc-match", name: "AI VC Matchmaking & Fundraising Suite", key: "V", icon: "✨" },
        { id: "calendar", name: "Business Calendar & Appointments", key: "9", icon: "📅" },`,
  'Command Palette new views'
);

html = replaceOnce(
  html,
  `        { title: "Open Store / Sell Wares", desc: "Open vendor store on Market Place", icon: "🏪", action: () => { switchView("marketplace"); setTimeout(() => openMarketStoreModal(), 120); } },`,
  `        { title: "Run AI VC Matchmaking", desc: "Score startup metrics & pitch deck against 18+ VCs", icon: "✨", action: () => switchView("vc-match") },
        { title: "Browse Wholesale Markets (B2B Bulk MOQ)", desc: "Shop factory-direct cartons & reseller pallets", icon: "🏭", action: () => { switchView("marketplace"); setTimeout(() => { if (typeof window.setMarketplaceChannel === "function") window.setMarketplaceChannel("wholesale"); }, 100); } },
        { title: "Browse Retail Markets (Single Units)", desc: "Shop direct-to-consumer wares & Flash Deals", icon: "🛍️", action: () => { switchView("marketplace"); setTimeout(() => { if (typeof window.setMarketplaceChannel === "function") window.setMarketplaceChannel("retail"); }, 100); } },
        { title: "Enter Internship Competitive Arena", desc: "Post internships or submit student bids with CV upload", icon: "🎓", action: () => switchView("internships") },
        { title: "ORC Services, Forms & Fee Schedule", desc: "View official orc.gov.gh forms, fees & *222# renewals", icon: "📚", action: () => { switchView("registration"); setTimeout(() => { if (typeof switchRegistrationTab === "function") switchRegistrationTab("orc-guide"); }, 120); } },
        { title: "Open Store / Sell Wares", desc: "Open vendor store on Market Place", icon: "🏪", action: () => { switchView("marketplace"); setTimeout(() => openMarketStoreModal(), 120); } },`,
  'Command Palette new quick actions'
);

// Wire [data-mkt-jump] click behavior cleanly before </script>
const jumpListenerJs = `
    // Dashboard direct-channel jump for Retail & Wholesale Markets cards
    (function wireDashboardMarketJump() {
      document.addEventListener("click", e => {
        const trigger = e.target.closest("[data-mkt-jump]");
        if (!trigger) return;
        const ch = trigger.getAttribute("data-mkt-jump");
        setTimeout(() => {
          if (typeof window.setMarketplaceChannel === "function") {
            window.setMarketplaceChannel(ch);
          }
        }, 80);
      });
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + jumpListenerJs + '\n  </script>', 'Dashboard market jump handler');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully updated Dashboard with all new tabs, live KPIs & Command Palette shortcuts!');
