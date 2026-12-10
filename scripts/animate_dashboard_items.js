const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== ADDING EXECUTIVE DASHBOARD ITEM ANIMATIONS ===');

// ---------------------------------------------------------------------------
// 1. Inject GPU-accelerated Dashboard Animation CSS
// ---------------------------------------------------------------------------
const dashboardMotionCss = `
    /* ==========================================================================
       DASHBOARD MOTION SUITE — STAGGERED ENTRANCES, HOVER SHEEN & CHART DRAW
       ========================================================================== */
    @keyframes dashItemRise {
      0% {
        opacity: 0;
        transform: translateY(18px) scale(0.975);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes dashFeedSlide {
      0% {
        opacity: 0;
        transform: translateX(-14px);
      }
      100% {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes dashHeroAmbient {
      0%, 100% {
        transform: translateX(-12%) translateY(-6%) scale(1);
        opacity: 0.45;
      }
      50% {
        transform: translateX(14%) translateY(6%) scale(1.08);
        opacity: 0.72;
      }
    }

    @keyframes dashIconFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }

    @keyframes dashChartLineDraw {
      from { stroke-dashoffset: 1200; }
      to { stroke-dashoffset: 0; }
    }

    @keyframes dashChartAreaFade {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes dashPointPop {
      0% { opacity: 0; transform: scale(0.2); }
      70% { opacity: 1; transform: scale(1.22); }
      100% { opacity: 1; transform: scale(1); }
    }

    /* Ambient glowing aura inside Hero Banner */
    #view-overview .overview-hero-banner::after {
      content: '';
      position: absolute;
      top: -40%;
      right: -10%;
      width: 340px;
      height: 340px;
      border-radius: 999px;
      background: radial-gradient(circle, rgba(17, 168, 150, 0.22) 0%, rgba(242, 184, 75, 0.12) 45%, transparent 72%);
      pointer-events: none;
      animation: dashHeroAmbient 9s ease-in-out infinite;
    }

    #view-overview .overview-hero-banner > * {
      position: relative;
      z-index: 1;
    }

    /* Animated entrance trigger class toggled when Dashboard activates */
    #view-overview.dash-animate-in .overview-hero-banner {
      animation: dashItemRise 0.52s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    #view-overview.dash-animate-in .launchpad-card {
      animation: dashItemRise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-delay: calc(var(--dash-i, 0) * 45ms + 60ms);
    }

    #view-overview.dash-animate-in .kpi-card {
      animation: dashItemRise 0.52s cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-delay: calc(var(--dash-i, 0) * 55ms + 140ms);
    }

    #view-overview.dash-animate-in .overview-calendar-banner {
      animation: dashItemRise 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-delay: 260ms;
    }

    #view-overview.dash-animate-in .analytics-panel {
      animation: dashItemRise 0.58s cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-delay: calc(var(--dash-i, 0) * 90ms + 300ms);
    }

    #view-overview.dash-animate-in .activity-feed-item {
      animation: dashFeedSlide 0.44s cubic-bezier(0.16, 1, 0.3, 1) both;
      animation-delay: calc(var(--dash-i, 0) * 55ms + 320ms);
    }

    /* Tactile Micro-Interactions on Launchpad Cards */
    #view-overview .launchpad-card {
      position: relative;
      overflow: hidden;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
      will-change: transform;
    }

    #view-overview .launchpad-card::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, 0.35) 50%, transparent 70%);
      transform: translateX(-130%);
      transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
      pointer-events: none;
    }

    [data-theme="dark"] #view-overview .launchpad-card::after {
      background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, 0.08) 50%, transparent 70%);
    }

    #view-overview .launchpad-card:hover {
      transform: translateY(-4px) scale(1.012);
      border-color: var(--card-color, var(--primary));
      box-shadow: 0 14px 28px -10px var(--card-shadow, rgba(16, 42, 67, 0.22));
    }

    #view-overview .launchpad-card:hover::after {
      transform: translateX(130%);
    }

    #view-overview .launchpad-card:active {
      transform: translateY(-1px) scale(0.99);
    }

    #view-overview .launchpad-card .launchpad-icon {
      transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.24s ease;
    }

    #view-overview .launchpad-card:hover .launchpad-icon {
      transform: scale(1.12) rotate(-5deg);
      box-shadow: 0 6px 14px -3px var(--card-shadow, rgba(15, 118, 110, 0.35));
    }

    #view-overview .launchpad-card .launchpad-arrow {
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
    }

    #view-overview .launchpad-card:hover .launchpad-arrow {
      transform: translateX(5px);
      color: var(--card-color, var(--primary));
    }

    /* Tactile Micro-Interactions on KPI Metric Cards */
    #view-overview .kpi-card {
      position: relative;
      overflow: hidden;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
      will-change: transform;
    }

    #view-overview .kpi-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--card-accent, var(--primary));
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }

    #view-overview .kpi-card:hover {
      transform: translateY(-4px);
      border-color: var(--card-accent, var(--primary));
      box-shadow: 0 14px 30px -10px rgba(16, 42, 67, 0.16);
    }

    #view-overview .kpi-card:hover::before {
      transform: scaleX(1);
    }

    #view-overview .kpi-card .kpi-icon-badge {
      transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    #view-overview .kpi-card:hover .kpi-icon-badge {
      transform: scale(1.14) rotate(6deg);
    }

    #view-overview .kpi-card .kpi-number {
      display: inline-block;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: left center;
    }

    #view-overview .kpi-card:hover .kpi-number {
      transform: scale(1.04);
    }

    /* Hero Quick Action Pills & Calendar Highlight Banner */
    #view-overview .overview-hero-banner button {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease;
    }

    #view-overview .overview-hero-banner button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 18px -6px rgba(16, 42, 67, 0.25);
    }

    #view-overview .overview-calendar-banner {
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
    }

    #view-overview .overview-calendar-banner:hover {
      transform: translateY(-2px);
      border-color: rgba(2, 132, 199, 0.45);
      box-shadow: 0 14px 32px -8px rgba(2, 132, 199, 0.16);
    }

    #view-overview .overview-calendar-banner > div:first-child > div:first-child {
      animation: dashIconFloat 3.6s ease-in-out infinite;
    }

    /* Interactive SVG Growth Chart Draw Animations */
    #svg-analytics-chart .chart-path-line.animate-draw {
      stroke-dasharray: 1200;
      stroke-dashoffset: 1200;
      animation: dashChartLineDraw 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    #svg-analytics-chart .chart-area-fill.animate-draw {
      animation: dashChartAreaFade 0.85s ease-out 0.15s both;
    }

    #svg-analytics-chart .chart-point-dot {
      transform-box: fill-box;
      transform-origin: center;
      animation: dashPointPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      animation-delay: calc(var(--pt-i, 0) * 90ms + 240ms);
      transition: r 0.18s ease, stroke-width 0.18s ease;
    }

    /* Activity Feed Row Hover Glide */
    #view-overview .activity-feed-item {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.18s ease, border-color 0.18s ease;
    }

    #view-overview .activity-feed-item:hover {
      transform: translateX(5px);
      border-color: rgba(15, 118, 110, 0.35);
    }

    /* Respect OS Reduced Motion Preference */
    @media (prefers-reduced-motion: reduce) {
      #view-overview *,
      #view-overview *::before,
      #view-overview *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
`;

if (!html.includes('DASHBOARD MOTION SUITE')) {
  const styleIdx = html.indexOf('  </style>');
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + dashboardMotionCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected GPU-accelerated Dashboard Motion Suite CSS');
}

// Small label sync on Dashboard Hero button: Vendors -> Associates
html = html.replace(
  `                  <span>Vendors</span>
                </button>
                <button class="btn-secondary tab-link" data-tab="calendar"`,
  `                  <span>Associates</span>
                </button>
                <button class="btn-secondary tab-link" data-tab="calendar"`
);

// Also update Verified Vendors KPI title to Verified Associates
html = html.replace('<span class="kpi-title">Verified Vendors</span>', '<span class="kpi-title">Verified Associates</span>');

// ---------------------------------------------------------------------------
// 2. Add Choreographed Stagger, Animated KPI Counters & Chart Draw Trigger in JS
// ---------------------------------------------------------------------------
const oldOverviewRenderer = `      const elRev = document.getElementById("kpi-revenue");
      if (elRev) elRev.textContent = \`\${(totalContractVal || 28450).toLocaleString()}\`;

      const elVendors = document.getElementById("kpi-vendors-count");
      if (elVendors) elVendors.textContent = vendorCount;

      const elBrands = document.getElementById("kpi-brands-count");
      if (elBrands) elBrands.textContent = brandCount;

      const elMessages = document.getElementById("kpi-messages-count");
      if (elMessages) elMessages.textContent = chatCount;

      const elMarket = document.getElementById("kpi-marketplace-count");
      if (elMarket) elMarket.textContent = mktCount;

      const elReg = document.getElementById("kpi-registration-count");
      if (elReg) elReg.textContent = regCount;

      ensureAppointments();
      const calCount = (state.appointments && state.appointments.length) || 5;
      const elCal = document.getElementById("kpi-calendar-count");
      if (elCal) elCal.textContent = calCount;`;

const newOverviewRenderer = `      ensureAppointments();
      const calCount = (state.appointments && state.appointments.length) || 5;

      // Trigger smooth KPI count-up animations (with $ prefix on revenue)
      animateDashboardCounter(document.getElementById("kpi-revenue"), totalContractVal || 28450, { prefix: "$", duration: 780 });
      animateDashboardCounter(document.getElementById("kpi-vendors-count"), vendorCount, { duration: 540 });
      animateDashboardCounter(document.getElementById("kpi-brands-count"), brandCount, { duration: 520 });
      animateDashboardCounter(document.getElementById("kpi-messages-count"), chatCount, { duration: 560 });
      animateDashboardCounter(document.getElementById("kpi-marketplace-count"), mktCount, { duration: 600 });
      animateDashboardCounter(document.getElementById("kpi-registration-count"), regCount, { duration: 580 });
      animateDashboardCounter(document.getElementById("kpi-calendar-count"), calCount, { duration: 550 });`;

if (!html.includes(oldOverviewRenderer)) {
  throw new Error('Could not find oldOverviewRenderer block');
}
html = html.replace(oldOverviewRenderer, newOverviewRenderer);

// Add animateDashboardCounter & triggerDashboardAnimations right before renderOverviewView()
const overviewFnAnchor = `    /* --- OVERVIEW & ANALYTICS RENDERER --- */
    function renderOverviewView() {`;

const animationHelpersJs = `    /* --- DASHBOARD ANIMATION CONTROLLER (COUNTERS, STAGGER & CHART DRAW) --- */
    function animateDashboardCounter(el, targetValue, opts = {}) {
      if (!el) return;
      const prefix = opts.prefix || "";
      const suffix = opts.suffix || "";
      const duration = opts.duration || 650;
      const target = Math.max(0, Number(targetValue) || 0);

      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = \`\${prefix}\${target.toLocaleString()}\${suffix}\`;
        return;
      }

      if (el._rafId) cancelAnimationFrame(el._rafId);
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.round(target * eased);
        el.textContent = \`\${prefix}\${current.toLocaleString()}\${suffix}\`;
        if (progress < 1) {
          el._rafId = requestAnimationFrame(tick);
        } else {
          el._rafId = null;
        }
      }
      el._rafId = requestAnimationFrame(tick);
    }

    function triggerDashboardEntranceAnimations() {
      const overview = document.getElementById("view-overview");
      if (!overview) return;

      overview.querySelectorAll(".launchpad-card").forEach((el, idx) => el.style.setProperty("--dash-i", idx));
      overview.querySelectorAll(".kpi-card").forEach((el, idx) => el.style.setProperty("--dash-i", idx));
      overview.querySelectorAll(".analytics-panel").forEach((el, idx) => el.style.setProperty("--dash-i", idx));
      overview.querySelectorAll(".activity-feed-item").forEach((el, idx) => el.style.setProperty("--dash-i", idx));

      overview.classList.remove("dash-animate-in");
      void overview.offsetWidth;
      overview.classList.add("dash-animate-in");
    }

    /* --- OVERVIEW & ANALYTICS RENDERER --- */
    function renderOverviewView() {`;

if (!html.includes('function animateDashboardCounter(')) {
  if (!html.includes(overviewFnAnchor)) throw new Error('Could not find overviewFnAnchor');
  html = html.replace(overviewFnAnchor, animationHelpersJs);
}

// Call triggerDashboardEntranceAnimations() at the end of renderOverviewView()
const endOverviewAnchor = `      renderActivityFeed();
      renderInteractiveChart();
    }`;

const endOverviewUpdated = `      renderActivityFeed();
      renderInteractiveChart();
      triggerDashboardEntranceAnimations();
    }`;

if (!html.includes('triggerDashboardEntranceAnimations();')) {
  if (!html.includes(endOverviewAnchor)) throw new Error('Could not find endOverviewAnchor');
  html = html.replace(endOverviewAnchor, endOverviewUpdated);
}

// Enhance renderInteractiveChart() to re-trigger SVG stroke draw animation & stagger point pops
const chartLineSetAnchor = `      linePath.setAttribute("d", curve.path);
      areaPath.setAttribute("d", curve.area);`;

const chartLineAnimated = `      linePath.setAttribute("d", curve.path);
      areaPath.setAttribute("d", curve.area);
      linePath.classList.remove("animate-draw");
      areaPath.classList.remove("animate-draw");
      void linePath.getBoundingClientRect();
      linePath.classList.add("animate-draw");
      areaPath.classList.add("animate-draw");`;

if (html.includes(chartLineSetAnchor) && !html.includes('linePath.classList.add("animate-draw")')) {
  html = html.replace(chartLineSetAnchor, chartLineAnimated);
  console.log('[✓] Added animated SVG line draw to Commercial Growth Chart');
}

// Add stagger index to chart dots if circle elements are created in renderInteractiveChart
const chartCircleAnchor = `circle.setAttribute("class", "chart-point-dot");`;
if (html.includes(chartCircleAnchor)) {
  html = html.replace(
    `curve.points.forEach(([cx, cy, val]) => {`,
    `curve.points.forEach(([cx, cy, val], ptIdx) => {`
  );
  html = html.replace(
    chartCircleAnchor,
    `circle.setAttribute("class", "chart-point-dot");\n        circle.style.setProperty("--pt-i", ptIdx);`
  );
  console.log('[✓] Added staggered pop-in animation to interactive chart nodes');
}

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
console.log('>>> DASHBOARD ANIMATION SUITE COMPLETE <<<');
