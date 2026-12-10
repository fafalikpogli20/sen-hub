const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== APPLYING OFFICIAL SEN HUB LOGO & STARTUP SPLASH SCREEN ===');

// ---------------------------------------------------------------------------
// 1. Add SVG Favicon in <head>
// ---------------------------------------------------------------------------
const titleTagAnchor = '<title>SEN | Interactive Business & Vendor Dashboard</title>';
const titleWithFavicon = `<title>SEN HUB | Relationships That Move Business</title>
  <link rel="icon" type="image/svg+xml" href="sen-icon.svg" />`;

if (html.includes(titleTagAnchor)) {
  html = html.replace(titleTagAnchor, titleWithFavicon);
  console.log('[✓] Added sen-icon.svg favicon and updated page title');
} else if (!html.includes('href="sen-icon.svg"')) {
  html = html.replace('</head>', '  <link rel="icon" type="image/svg+xml" href="sen-icon.svg" />\n</head>');
  console.log('[✓] Added sen-icon.svg favicon');
}

// ---------------------------------------------------------------------------
// 2. Update Sidebar Brand Logo CSS & Markup to showcase the full SEN HUB SVG cleanly
// ---------------------------------------------------------------------------
const oldBrandCss = `    .brand-logo-wrap {
      width: 42px;
      height: 42px;
      border-radius: var(--radius-md);
      overflow: hidden;
      flex-shrink: 0;
      box-shadow: 0 4px 10px rgba(15, 118, 110, 0.25);
      background: linear-gradient(135deg, #c2410c, #0f766e);
      display: grid;
      place-items: center;
    }

    .brand-logo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }`;

const newBrandCss = `    .brand-logo-wrap {
      width: 100%;
      max-width: 212px;
      height: 50px;
      border-radius: var(--radius-md);
      overflow: hidden;
      flex-shrink: 0;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 2px 4px;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }

    [data-theme="dark"] .brand-logo-wrap {
      background: rgba(248, 250, 252, 0.94);
      padding: 4px 10px;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
    }

    .brand-logo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: left center;
      display: block;
    }`;

if (!html.includes(oldBrandCss)) {
  throw new Error('Could not find oldBrandCss');
}
html = html.replace(oldBrandCss, newBrandCss);

const oldSidebarBrandHtml = `        <div class="sidebar-header">
          <div class="brand-logo-wrap">
            <img src="sen-logo.svg" alt="SEN Logo" />
          </div>
          <div class="brand-title-group">
            <h1>SEN Hub <span class="brand-badge">PRO</span></h1>
            <span class="brand-subtitle">Business Ecosystem</span>
          </div>
        </div>`;

const newSidebarBrandHtml = `        <div class="sidebar-header" style="padding: 0 14px;">
          <div class="brand-logo-wrap" title="SEN HUB — Relationships That Move Business">
            <img src="sen-logo.svg" alt="SEN HUB — Relationships That Move Business" />
          </div>
        </div>`;

if (!html.includes(oldSidebarBrandHtml)) {
  throw new Error('Could not find oldSidebarBrandHtml');
}
html = html.replace(oldSidebarBrandHtml, newSidebarBrandHtml);
console.log('[✓] Updated Sidebar Header with official SEN HUB SVG lockup');

// ---------------------------------------------------------------------------
// 3. Upgrade Startup Splash Screen CSS (Desktop + Mobile, Light & Dark Themes)
// ---------------------------------------------------------------------------
const oldSplashCss = `    .mobile-splash-screen {
      position: absolute;
      inset: 0;
      z-index: 99999;
      background: radial-gradient(circle at 50% 32%, #152238 0%, #08111e 65%, #040810 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 32px 24px;
      text-align: center;
      transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.45s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
      overflow: hidden;
    }

    .mobile-splash-screen.hidden {
      opacity: 0;
      visibility: hidden;
      transform: scale(1.04);
      pointer-events: none;
    }

    .splash-logo-container {
      position: relative;
      width: 86px;
      height: 86px;
      margin-bottom: 22px;
      display: grid;
      place-items: center;
    }

    .splash-logo-glow {
      position: absolute;
      inset: -14px;
      border-radius: var(--radius-full);
      background: radial-gradient(circle, rgba(37, 99, 235, 0.5) 0%, rgba(15, 118, 110, 0.25) 60%, transparent 100%);
      filter: blur(14px);
      animation: pulseGlow 2.5s infinite alternate ease-in-out;
    }

    .splash-logo-mark {
      position: relative;
      width: 72px;
      height: 72px;
      border-radius: 20px;
      background: linear-gradient(135deg, var(--primary) 0%, #0f766e 100%);
      color: #ffffff;
      display: grid;
      place-items: center;
      box-shadow: 0 10px 25px -4px rgba(37, 99, 235, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.4);
    }

    .splash-title {
      font-size: 2.1rem;
      font-weight: 900;
      color: #ffffff;
      font-family: var(--font-display);
      letter-spacing: -0.03em;
      margin: 0 0 6px;
    }

    .splash-tagline {
      font-size: 0.86rem;
      color: #94a3b8;
      max-width: 280px;
      margin: 0 auto 28px;
      line-height: 1.45;
    }

    .splash-loading-wrap {
      width: 100%;
      max-width: 230px;
      margin-bottom: 24px;
    }

    .splash-progress-bar {
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.12);
      border-radius: var(--radius-full);
      overflow: hidden;
      margin-bottom: 10px;
    }

    .splash-progress-fill {
      width: 0%;
      height: 100%;
      background: linear-gradient(90deg, var(--primary) 0%, var(--teal) 100%);
      border-radius: var(--radius-full);
      transition: width 0.25s ease;
    }

    .splash-status-text {
      font-size: 0.75rem;
      color: #64748b;
      font-weight: 600;
      letter-spacing: 0.3px;
    }

    .splash-enter-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 24px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: var(--radius-full);
      color: #ffffff;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .splash-enter-btn:hover {
      background: rgba(255, 255, 255, 0.16);
      border-color: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }`;

const newSplashCss = `    .mobile-splash-screen {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background:
        radial-gradient(circle at 18% 20%, rgba(17, 168, 150, 0.16) 0%, transparent 45%),
        radial-gradient(circle at 82% 78%, rgba(242, 184, 75, 0.14) 0%, transparent 45%),
        radial-gradient(circle at 50% 45%, #ffffff 0%, #f1f6f8 62%, #e6eff3 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 32px 20px;
      text-align: center;
      transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.5s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
      overflow: hidden;
    }

    body.mode-mobile .mobile-splash-screen {
      position: absolute;
      inset: 0;
      border-radius: 34px;
    }

    [data-theme="dark"] .mobile-splash-screen {
      background:
        radial-gradient(circle at 20% 20%, rgba(17, 168, 150, 0.22) 0%, transparent 48%),
        radial-gradient(circle at 82% 80%, rgba(242, 184, 75, 0.14) 0%, transparent 45%),
        radial-gradient(circle at 50% 35%, #13283f 0%, #0a1829 65%, #06101c 100%);
    }

    .mobile-splash-screen.hidden {
      opacity: 0;
      visibility: hidden;
      transform: scale(1.03);
      pointer-events: none;
    }

    .splash-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: min(520px, 92vw);
      padding: 40px 32px 34px;
      border-radius: 28px;
      background: rgba(255, 255, 255, 0.88);
      border: 1.5px solid rgba(16, 42, 67, 0.08);
      box-shadow: 0 28px 70px -18px rgba(16, 42, 67, 0.18), 0 0 0 1px rgba(255, 255, 255, 0.7) inset;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      animation: splashCardEnter 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    body.mode-mobile .splash-card {
      width: 100%;
      padding: 28px 18px 24px;
      border-radius: 22px;
    }

    [data-theme="dark"] .splash-card {
      background: rgba(248, 250, 252, 0.96);
      border-color: rgba(17, 168, 150, 0.28);
      box-shadow: 0 30px 80px -16px rgba(0, 0, 0, 0.65), 0 0 36px rgba(17, 168, 150, 0.18);
    }

    @keyframes splashCardEnter {
      from { opacity: 0; transform: translateY(18px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .splash-logo-container {
      position: relative;
      width: 100%;
      max-width: 420px;
      margin-bottom: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .splash-logo-glow {
      position: absolute;
      inset: -18px;
      border-radius: 999px;
      background: radial-gradient(circle, rgba(17, 168, 150, 0.22) 0%, rgba(242, 184, 75, 0.12) 48%, transparent 74%);
      filter: blur(18px);
      animation: pulseGlow 2.4s infinite alternate ease-in-out;
      pointer-events: none;
    }

    .splash-brand-logo {
      position: relative;
      width: 100%;
      max-width: 390px;
      height: auto;
      display: block;
      filter: drop-shadow(0 8px 18px rgba(16, 42, 67, 0.12));
      animation: splashLogoFloat 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes splashLogoFloat {
      from { opacity: 0; transform: scale(0.92); }
      to { opacity: 1; transform: scale(1); }
    }

    .splash-loading-wrap {
      width: 100%;
      max-width: 280px;
      margin: 4px auto 22px;
    }

    .splash-progress-bar {
      width: 100%;
      height: 6px;
      background: rgba(16, 42, 67, 0.1);
      border-radius: var(--radius-full);
      overflow: hidden;
      margin-bottom: 10px;
    }

    .splash-progress-fill {
      width: 0%;
      height: 100%;
      background: linear-gradient(90deg, #102A43 0%, #11A896 72%, #F2B84B 100%);
      border-radius: var(--radius-full);
      transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .splash-status-text {
      font-size: 0.76rem;
      color: #607789;
      font-weight: 700;
      letter-spacing: 0.35px;
      display: block;
    }

    .splash-enter-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 26px;
      background: linear-gradient(135deg, #102A43 0%, #11A896 100%);
      border: none;
      border-radius: var(--radius-full);
      color: #ffffff;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 20px -4px rgba(16, 42, 67, 0.32);
      transition: all 0.2s ease;
    }

    .splash-enter-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 26px -4px rgba(17, 168, 150, 0.42);
    }`;

if (!html.includes(oldSplashCss)) {
  throw new Error('Could not find oldSplashCss');
}
html = html.replace(oldSplashCss, newSplashCss);
console.log('[✓] Upgraded Startup Splash Screen CSS for Desktop & Mobile');

// ---------------------------------------------------------------------------
// 4. Update Splash Screen HTML Markup (Visible on start with official SVG logo)
// ---------------------------------------------------------------------------
const oldSplashHtml = `    <!-- Mobile Splash Screen Overlay -->
    <div class="mobile-splash-screen hidden" id="mobile-splash-screen">
      <div class="splash-card">
        <div class="splash-logo-container">
          <div class="splash-logo-glow"></div>
          <div class="splash-logo-mark">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <rect width="18" height="18" x="3" y="3" rx="4"/>
              <path d="m9 8 6 4-6 4Z"/>
            </svg>
          </div>
        </div>
        <h1 class="splash-title">SEN Hub</h1>
        <p class="splash-tagline">Commercial Ecosystem &amp; Venture Network</p>

        <div class="splash-loading-wrap">
          <div class="splash-progress-bar">
            <div class="splash-progress-fill" id="splash-progress-fill"></div>
          </div>
          <span class="splash-status-text" id="splash-status-text">Initializing workspace...</span>
        </div>

        <button class="splash-enter-btn" id="btn-splash-enter" type="button">
          <span>Enter Workspace</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>`;

const newSplashHtml = `    <!-- Startup Splash Screen Overlay (Desktop & Mobile) -->
    <div class="mobile-splash-screen" id="mobile-splash-screen" role="dialog" aria-label="SEN HUB Loading Splash Screen">
      <div class="splash-card">
        <div class="splash-logo-container">
          <div class="splash-logo-glow"></div>
          <img src="sen-logo.svg" alt="SEN HUB — Relationships That Move Business" class="splash-brand-logo" />
        </div>

        <div class="splash-loading-wrap">
          <div class="splash-progress-bar">
            <div class="splash-progress-fill" id="splash-progress-fill"></div>
          </div>
          <span class="splash-status-text" id="splash-status-text">Launching SEN Hub...</span>
        </div>

        <button class="splash-enter-btn" id="btn-splash-enter" type="button">
          <span>Enter Workspace</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>`;

if (!html.includes(oldSplashHtml)) {
  throw new Error('Could not find oldSplashHtml');
}
html = html.replace(oldSplashHtml, newSplashHtml);
console.log('[✓] Replaced Splash Screen markup with official SEN HUB SVG logo');

// ---------------------------------------------------------------------------
// 5. Update Startup Splash Controller to run on EVERY app start (Desktop & Mobile)
// ---------------------------------------------------------------------------
const oldSplashInit = `    function initMobileExperience() {
      const isMobileDevice = window.innerWidth <= 768 || document.body.classList.contains("mode-mobile");
      const hasSeenSplash = sessionStorage.getItem("sen_seen_splash");

      if (isMobileDevice && !hasSeenSplash) {
        sessionStorage.setItem("sen_seen_splash", "true");
        showMobileSplashScreen(1900);
      }`;

const newSplashInit = `    function initMobileExperience() {
      // Display branded SEN HUB splash screen on app start (both Desktop & Mobile)
      showMobileSplashScreen(2100);`;

if (!html.includes(oldSplashInit)) {
  throw new Error('Could not find oldSplashInit');
}
html = html.replace(oldSplashInit, newSplashInit);

// Also refine showMobileSplashScreen to clear overlapping timers if replayed
const oldShowSplashFn = `    function showMobileSplashScreen(autoDismissMs = 1800) {
      const splash = document.getElementById("mobile-splash-screen");
      if (!splash) return;

      splash.classList.remove("hidden");
      const fill = document.getElementById("splash-progress-fill");
      const statusText = document.getElementById("splash-status-text");

      if (fill) fill.style.width = "0%";
      if (statusText) statusText.textContent = "Connecting to commercial mesh...";

      setTimeout(() => {
        if (fill) fill.style.width = "45%";
        if (statusText) statusText.textContent = "Loading verified partner ledger...";
      }, 350);

      setTimeout(() => {
        if (fill) fill.style.width = "88%";
        if (statusText) statusText.textContent = "Syncing milestone contracts & accelerator...";
      }, 850);

      setTimeout(() => {
        if (fill) fill.style.width = "100%";
        if (statusText) statusText.textContent = "SEN Workspace Ready ✓";
      }, 1400);

      if (autoDismissMs > 0) {
        setTimeout(() => {
          dismissMobileSplashScreen();
        }, autoDismissMs);
      }
    }`;

const newShowSplashFn = `    let _splashTimers = [];
    function showMobileSplashScreen(autoDismissMs = 2100) {
      const splash = document.getElementById("mobile-splash-screen");
      if (!splash) return;

      _splashTimers.forEach(t => clearTimeout(t));
      _splashTimers = [];

      splash.classList.remove("hidden");
      const fill = document.getElementById("splash-progress-fill");
      const statusText = document.getElementById("splash-status-text");

      if (fill) fill.style.width = "12%";
      if (statusText) statusText.textContent = "Launching SEN Hub...";

      _splashTimers.push(setTimeout(() => {
        if (fill) fill.style.width = "48%";
        if (statusText) statusText.textContent = "Connecting partner network & live bids...";
      }, 380));

      _splashTimers.push(setTimeout(() => {
        if (fill) fill.style.width = "86%";
        if (statusText) statusText.textContent = "Syncing marketplace & executive workspace...";
      }, 950));

      _splashTimers.push(setTimeout(() => {
        if (fill) fill.style.width = "100%";
        if (statusText) statusText.textContent = "SEN Hub Ready ✓";
      }, 1550));

      if (autoDismissMs > 0) {
        _splashTimers.push(setTimeout(() => {
          dismissMobileSplashScreen();
        }, autoDismissMs));
      }
    }`;

if (!html.includes(oldShowSplashFn)) {
  throw new Error('Could not find oldShowSplashFn');
}
html = html.replace(oldShowSplashFn, newShowSplashFn);
console.log('[✓] Enabled Startup Splash Screen on both Desktop & Mobile launch');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate JS syntax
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
console.log('>>> LOGO & SPLASH SCREEN IMPLEMENTATION COMPLETE <<<');
