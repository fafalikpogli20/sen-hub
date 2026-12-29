// scripts/upgrade_theme_studio.js
// Builds the complete SEN Hub Unified Theme Studio combining:
// 7 Theme Packs, Surface Style, Density, Corner Radius, Font Pairing,
// Brand-Match Custom Accent, Auto Day/Night Schedule, Accessibility Modes,
// Role-Based Defaults, and Per-User SQLite Persistence (Web + Mobile APK).
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// 1. Inject Google Fonts link for Playfair Display (Editorial Finance pairing) if missing
if (!html.includes('Playfair+Display')) {
  const headAnchor = '</head>';
  const fontTag = `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap" rel="stylesheet" />\n`;
  html = html.replace(headAnchor, fontTag + headAnchor);
  console.log('✓ Added Playfair Display font for Editorial Finance pairing');
}

// 2. Inject complete Theme Studio CSS token packs & controls before </style>
const CSS_MARKER = '/* === SEN UNIFIED THEME STUDIO (ALL PACKS, LAYOUT, SCHEDULE & A11Y) === */';
const cssBlock = `
    ${CSS_MARKER}

    /* --- PACK 1: Boardroom Gold (Executive Luxury Dark) --- */
    :root[data-theme-pack="boardroom-gold"] {
      --primary: #d4af37;
      --primary-light: #f3d77c;
      --primary-dark: #a6821c;
      --primary-soft: rgba(212, 175, 55, 0.14);
      --primary-glow: rgba(212, 175, 55, 0.30);
      --bg-app: #0b0e14;
      --bg-surface: rgba(19, 23, 32, 0.90);
      --bg-surface-elevated: rgba(26, 31, 44, 0.95);
      --bg-subtle: rgba(24, 28, 38, 0.85);
      --bg-muted: #2d3345;
      --text-main: #f5f2ea;
      --text-muted: #b0a998;
      --text-subtle: #787266;
      --border-color: rgba(212, 175, 55, 0.24);
      --border-focus: #d4af37;
      --bg-scrim-dark-1: rgba(11, 14, 20, 0.84);
      --bg-scrim-dark-2: rgba(11, 14, 20, 0.90);
      --bg-scrim-dark-3: rgba(8, 10, 15, 0.95);
      --font-display: 'Playfair Display', 'Outfit', Georgia, serif;
    }

    /* --- PACK 2: Accra Heritage (Warm Ivory, Terracotta & Forest Emerald) --- */
    :root[data-theme-pack="accra-heritage"] {
      --primary: #b45309;
      --primary-light: #d97706;
      --primary-dark: #92400e;
      --primary-soft: rgba(180, 83, 9, 0.12);
      --primary-glow: rgba(217, 119, 6, 0.24);
      --emerald: #065f46;
      --emerald-soft: rgba(6, 95, 70, 0.12);
      --bg-app: #fbf7f2;
      --bg-surface: rgba(255, 251, 245, 0.94);
      --bg-surface-elevated: rgba(255, 253, 249, 0.98);
      --bg-subtle: rgba(245, 236, 224, 0.84);
      --bg-muted: #e9dac5;
      --text-main: #2d1b12;
      --text-muted: #6f5343;
      --text-subtle: #967b6a;
      --border-color: rgba(180, 83, 9, 0.18);
      --border-focus: #b45309;
      --bg-scrim-light-1: rgba(251, 247, 242, 0.78);
      --bg-scrim-light-2: rgba(248, 240, 228, 0.86);
      --bg-scrim-light-3: rgba(245, 235, 220, 0.92);
    }

    /* --- PACK 3: Swiss Paper (Ultra-Clean Minimal Flat) --- */
    :root[data-theme-pack="swiss-paper"] {
      --primary: #2563eb;
      --primary-light: #3b82f6;
      --primary-dark: #1d4ed8;
      --primary-soft: rgba(37, 99, 235, 0.08);
      --primary-glow: rgba(37, 99, 235, 0.18);
      --bg-app: #f7f7f5;
      --bg-surface: #ffffff;
      --bg-surface-elevated: #ffffff;
      --bg-subtle: #f1f1ee;
      --bg-muted: #e4e4e0;
      --text-main: #111111;
      --text-muted: #525252;
      --text-subtle: #737373;
      --border-color: #dcdcd6;
      --border-focus: #111111;
      --shadow-sm: none;
      --shadow-md: 0 1px 2px rgba(0, 0, 0, 0.04);
      --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.06);
      --bg-scrim-light-1: rgba(247, 247, 245, 0.94);
      --bg-scrim-light-2: rgba(247, 247, 245, 0.96);
      --bg-scrim-light-3: rgba(247, 247, 245, 0.98);
    }

    /* --- PACK 4: Midnight Glass (Fintech Neon Indigo-Black) --- */
    :root[data-theme-pack="midnight-glass"] {
      --primary: #06b6d4;
      --primary-light: #22d3ee;
      --primary-dark: #0891b2;
      --primary-soft: rgba(6, 182, 212, 0.14);
      --primary-glow: rgba(34, 211, 238, 0.34);
      --bg-app: #060913;
      --bg-surface: rgba(13, 19, 38, 0.72);
      --bg-surface-elevated: rgba(20, 29, 54, 0.80);
      --bg-subtle: rgba(15, 23, 46, 0.68);
      --bg-muted: #1e2d52;
      --text-main: #f0f9ff;
      --text-muted: #93c5fd;
      --text-subtle: #64748b;
      --border-color: rgba(34, 211, 238, 0.22);
      --border-focus: #22d3ee;
      --bg-scrim-dark-1: rgba(6, 9, 19, 0.72);
      --bg-scrim-dark-2: rgba(10, 15, 34, 0.82);
      --bg-scrim-dark-3: rgba(6, 9, 19, 0.90);
    }

    /* --- PACK 5: Coastal Mint (Bright, Calm Sea-Glass) --- */
    :root[data-theme-pack="coastal-mint"] {
      --primary: #0f766e;
      --primary-light: #2dd4bf;
      --primary-dark: #115e59;
      --primary-soft: rgba(45, 212, 191, 0.14);
      --primary-glow: rgba(45, 212, 191, 0.28);
      --bg-app: #f0f9f7;
      --bg-surface: rgba(255, 255, 255, 0.90);
      --bg-surface-elevated: rgba(255, 255, 255, 0.96);
      --bg-subtle: rgba(230, 246, 242, 0.86);
      --bg-muted: #cde9e2;
      --text-main: #0f2f2e;
      --text-muted: #3d6361;
      --text-subtle: #6d8f8c;
      --border-color: rgba(15, 118, 110, 0.16);
      --border-focus: #0f766e;
      --bg-scrim-light-1: rgba(240, 249, 247, 0.74);
      --bg-scrim-light-2: rgba(232, 246, 243, 0.84);
      --bg-scrim-light-3: rgba(224, 242, 238, 0.90);
    }

    /* --- PACK 6: Pure OLED Black (Mobile APK Battery Saver) --- */
    :root[data-theme-pack="oled-black"] {
      --primary: #10b981;
      --primary-light: #34d399;
      --primary-dark: #059669;
      --primary-soft: rgba(16, 185, 129, 0.16);
      --primary-glow: rgba(16, 185, 129, 0.30);
      --bg-app: #000000;
      --bg-surface: #0f1115;
      --bg-surface-elevated: #171a21;
      --bg-subtle: #111318;
      --bg-muted: #222630;
      --text-main: #f8fafc;
      --text-muted: #a1a1aa;
      --text-subtle: #71717a;
      --border-color: rgba(255, 255, 255, 0.12);
      --border-focus: #10b981;
      --bg-scrim-dark-1: rgba(0, 0, 0, 0.94);
      --bg-scrim-dark-2: rgba(0, 0, 0, 0.97);
      --bg-scrim-dark-3: rgba(0, 0, 0, 0.99);
    }

    /* --- Corner Radius Controls --- */
    :root[data-radius="sharp"] {
      --radius-sm: 4px;
      --radius-md: 6px;
      --radius-lg: 8px;
      --radius-xl: 10px;
    }
    :root[data-radius="pill"] {
      --radius-sm: 12px;
      --radius-md: 20px;
      --radius-lg: 26px;
      --radius-xl: 32px;
    }

    /* --- Font Pairing Controls --- */
    :root[data-font-pair="editorial"] {
      --font-display: 'Playfair Display', Georgia, serif;
      --font-body: 'Plus Jakarta Sans', -apple-system, sans-serif;
    }
    :root[data-font-pair="legible"] {
      --font-display: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-body: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    :root[data-font-pair="legible"] body {
      letter-spacing: 0.01em;
      line-height: 1.55;
    }

    /* --- Surface Styles --- */
    :root[data-surface="solid"] .stat-card,
    :root[data-surface="solid"] .content-card,
    :root[data-surface="solid"] .panel,
    :root[data-surface="solid"] .modal-card,
    :root[data-surface="solid"] .sidebar,
    :root[data-surface="solid"] .top-header,
    :root[data-surface="solid"] .contract-card,
    :root[data-surface="solid"] .calendar-card {
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      background-color: var(--bg-surface-elevated) !important;
    }
    :root[data-surface="glass"] .stat-card,
    :root[data-surface="glass"] .content-card,
    :root[data-surface="glass"] .modal-card,
    :root[data-surface="glass"] .contract-card,
    :root[data-surface="glass"] .calendar-card {
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    :root[data-surface="neumorphic"] .stat-card,
    :root[data-surface="neumorphic"] .content-card,
    :root[data-surface="neumorphic"] .contract-card,
    :root[data-surface="neumorphic"] .calendar-card {
      backdrop-filter: none !important;
      border-color: transparent !important;
      box-shadow: 6px 6px 14px rgba(15, 23, 42, 0.09), -4px -4px 12px rgba(255, 255, 255, 0.72) !important;
    }
    :root[data-theme="dark"][data-surface="neumorphic"] .stat-card,
    :root[data-theme="dark"][data-surface="neumorphic"] .content-card,
    :root[data-theme="dark"][data-surface="neumorphic"] .contract-card,
    :root[data-theme="dark"][data-surface="neumorphic"] .calendar-card {
      box-shadow: 6px 6px 14px rgba(0, 0, 0, 0.55), -3px -3px 10px rgba(255, 255, 255, 0.04) !important;
    }

    /* --- Density Modes --- */
    :root[data-density="compact"] .main-content { padding: 14px 16px !important; }
    :root[data-density="compact"] .stat-card,
    :root[data-density="compact"] .content-card,
    :root[data-density="compact"] .contract-card { padding: 10px 12px !important; }
    :root[data-density="compact"] .contracts-table td,
    :root[data-density="compact"] .contracts-table th { padding: 7px 9px !important; font-size: 0.76rem !important; }
    :root[data-density="compact"] .nav-item { padding: 7px 10px !important; font-size: 0.8rem !important; }

    :root[data-density="touch"] .btn-primary,
    :root[data-density="touch"] .btn-secondary,
    :root[data-density="touch"] .nav-item,
    :root[data-density="touch"] .c-view-pill,
    :root[data-density="touch"] .form-control {
      min-height: 44px !important;
      padding-top: 10px !important;
      padding-bottom: 10px !important;
    }

    /* --- Accessibility: High Contrast --- */
    :root[data-high-contrast="true"] {
      --border-color: #475569;
      --text-muted: #1e293b;
      --shadow-sm: none;
    }
    :root[data-high-contrast="true"][data-theme="dark"] {
      --border-color: #cbd5e1;
      --text-muted: #e2e8f0;
      --text-main: #ffffff;
    }

    /* --- Accessibility: Reduced Motion --- */
    :root[data-reduced-motion="true"] *,
    :root[data-reduced-motion="true"] *::before,
    :root[data-reduced-motion="true"] *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }

    /* --- Accessibility: Color-Blind Safe Status Palette (Blue / Amber) --- */
    :root[data-cb-safe="true"] {
      --emerald: #0284c7;
      --emerald-soft: rgba(2, 132, 199, 0.14);
      --rose: #d97706;
      --rose-soft: rgba(217, 119, 6, 0.16);
    }

    /* --- Theme Studio Modal & Cards --- */
    .btn-header-theme-studio {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-main);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .btn-header-theme-studio:hover {
      border-color: var(--primary);
      color: var(--primary);
      transform: translateY(-1px);
    }
    @media (max-width: 640px) {
      .btn-header-theme-studio .ts-btn-label { display: none; }
    }
    .ts-modal-card {
      max-width: 920px;
      width: 96vw;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .ts-pack-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
      gap: 10px;
    }
    .ts-pack-card {
      text-align: left;
      padding: 10px;
      border-radius: 14px;
      border: 2px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-main);
      cursor: pointer;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .ts-pack-card:hover { transform: translateY(-2px); border-color: var(--primary); }
    .ts-pack-card.active {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-soft);
    }
    .ts-pack-swatch {
      height: 54px;
      border-radius: 9px;
      padding: 7px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid rgba(128,128,128,0.18);
    }
    .ts-swatch-bar {
      height: 7px;
      border-radius: 999px;
      width: 55%;
    }
    .ts-swatch-dots { display: flex; gap: 4px; }
    .ts-swatch-dots span { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .ts-section-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 13px 15px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ts-seg-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ts-seg-btn {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
    }
    .ts-seg-btn.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    .ts-controls-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    @media (max-width: 720px) {
      .ts-controls-grid { grid-template-columns: 1fr; }
    }
    .ts-a11y-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 0.78rem;
      font-weight: 700;
      padding: 6px 0;
    }
`;

if (!html.includes(CSS_MARKER)) {
  const styleClose = html.indexOf('</style>');
  if (styleClose === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleClose) + cssBlock + '\n  ' + html.slice(styleClose);
  console.log('✓ Injected Unified Theme Studio CSS packs & controls');
}

// 3. Add Header 🎨 Theme Studio button right next to My Secretary pill
if (!html.includes('id="btn-header-theme-studio"')) {
  const anchor = '            <!-- Personal AI Secretary Assistant Trigger (Per User, Global) -->';
  const btnHtml = `            <!-- Unified Theme Studio Quick Launcher -->
            <button class="btn-header-theme-studio" id="btn-header-theme-studio" type="button" title="Open SEN Theme Studio (Packs, Density, Fonts, Schedule &amp; Accessibility)">
              <span>🎨</span>
              <span class="ts-btn-label">Themes</span>
            </button>

`;
  const idx = html.indexOf(anchor);
  if (idx === -1) throw new Error('Could not find header Personal Assistant anchor');
  html = html.slice(0, idx) + btnHtml + html.slice(idx);
  console.log('✓ Added Theme Studio button to top header bar');
}

// 4. Add Settings inline launch card above background gallery
if (!html.includes('id="btn-settings-open-theme-studio"')) {
  const anchor = '                  <div class="bg-settings-box" id="settings-bg-gallery">';
  const cardHtml = `                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px 15px;margin-bottom:12px;border-radius:var(--radius-md);background:var(--primary-soft);border:1px solid var(--border-color);">
                    <div>
                      <strong style="font-size:0.86rem;color:var(--text-main);">🎨 SEN Unified Theme Studio</strong>
                      <div style="font-size:0.73rem;color:var(--text-muted);">7 curated theme packs, surface style, density, corner radius, font pairing, brand color, auto day/night &amp; accessibility — synced to your account.</div>
                    </div>
                    <button type="button" class="btn-primary" id="btn-settings-open-theme-studio" style="padding:7px 14px;font-size:0.75rem;">Open Theme Studio &rarr;</button>
                  </div>

`;
  const idx = html.indexOf(anchor);
  if (idx === -1) throw new Error('Could not find settings-bg-gallery anchor');
  html = html.slice(0, idx) + cardHtml + html.slice(idx);
  console.log('✓ Added Theme Studio launch banner inside Settings view');
}

// 5. Sync body.dark-theme inside setTheme()
const OLD_SET_THEME = `      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem(STORAGE_KEYS.theme, theme);`;
const NEW_SET_THEME = `      document.documentElement.setAttribute("data-theme", theme);
      if (document.body) document.body.classList.toggle("dark-theme", theme === "dark");
      localStorage.setItem(STORAGE_KEYS.theme, theme);`;
if (html.includes(OLD_SET_THEME) && !html.includes('classList.toggle("dark-theme"')) {
  html = html.replace(OLD_SET_THEME, NEW_SET_THEME);
  console.log('✓ Synced body.dark-theme inside setTheme()');
}

// 6. Inject #modal-theme-studio before </body>
const MODAL_MARKER = '<!-- Modal: SEN Unified Theme Studio -->';
const modalHtml = `
  ${MODAL_MARKER}
  <div class="modal-backdrop" id="modal-theme-studio">
    <div class="modal-card ts-modal-card">
      <div class="modal-header" style="background: linear-gradient(135deg, var(--primary-dark, #0d5d57), var(--primary, #0f766e)); color: #fff; border-bottom: none;">
        <div>
          <h3 style="margin: 0; font-size: 1.12rem; font-weight: 900; color: #fff;">🎨 SEN Unified Theme Studio</h3>
          <span style="font-size: 0.74rem; color: rgba(255,255,255,0.85);">Every change previews live and syncs to your account across Web &amp; Mobile APK</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-theme-studio" type="button" style="color: #fff;">&times;</button>
      </div>

      <div class="modal-body" id="ts-modal-body" style="overflow-y: auto; flex: 1 1 auto; display: flex; flex-direction: column; gap: 14px; padding: 16px 20px;">
        <!-- Rendered dynamically by Theme Studio Controller -->
      </div>

      <div class="modal-footer" style="justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          <button type="button" class="btn-secondary" id="btn-ts-role-default">✨ Recommended for My Role</button>
          <button type="button" class="btn-secondary" id="btn-ts-reset">↺ Reset Defaults</button>
        </div>
        <div style="display: flex; gap: 8px;">
          <button type="button" class="btn-secondary" data-close-modal="modal-theme-studio">Close</button>
          <button type="button" class="btn-primary" id="btn-ts-save-account">💾 Save to My Account</button>
        </div>
      </div>
    </div>
  </div>
`;

if (!html.includes(MODAL_MARKER)) {
  const bodyClose = html.lastIndexOf('</body>');
  if (bodyClose === -1) throw new Error('Could not find </body>');
  html = html.slice(0, bodyClose) + modalHtml + '\n' + html.slice(bodyClose);
  console.log('✓ Injected #modal-theme-studio markup');
}

// 7. Inject Complete Theme Studio JS Engine before </script>
const JS_MARKER = '// === SEN UNIFIED THEME STUDIO ENGINE ===';
const jsEngine = `
    ${JS_MARKER}
    (function () {
      const TS_STORAGE_KEY = "sen_theme_studio_prefs_v1";
      const DEFAULT_PREFS = {
        pack: "default",
        mode: "light",
        accent: "teal",
        customBrandColor: "",
        surface: "glass",
        density: "comfortable",
        radius: "modern",
        fontPair: "modern",
        scheduleMode: "off",
        highContrast: false,
        reducedMotion: false,
        colorBlindSafe: false,
        bgPreset: "executive-teal",
        bgIntensity: "balanced"
      };

      const PACKS = [
        { id: "default", name: "SEN Classic", desc: "Executive Marble & Teal", defaultMode: "light", bg: "#f1f5f9", card: "#ffffff", primary: "#0f766e", ink: "#0f172a" },
        { id: "boardroom-gold", name: "Boardroom Gold", desc: "Obsidian & Champagne Gold", defaultMode: "dark", bg: "#0b0e14", card: "#161b26", primary: "#d4af37", ink: "#f5f2ea" },
        { id: "accra-heritage", name: "Accra Heritage", desc: "Warm Ivory & Terracotta", defaultMode: "light", bg: "#fbf7f2", card: "#fffbf5", primary: "#b45309", ink: "#2d1b12" },
        { id: "swiss-paper", name: "Swiss Paper", desc: "Ultra-Clean Matte Minimal", defaultMode: "light", bg: "#f7f7f5", card: "#ffffff", primary: "#2563eb", ink: "#111111" },
        { id: "midnight-glass", name: "Midnight Glass", desc: "Indigo-Black Fintech Neon", defaultMode: "dark", bg: "#060913", card: "#101830", primary: "#06b6d4", ink: "#f0f9ff" },
        { id: "coastal-mint", name: "Coastal Mint", desc: "Airy Sea-Glass Calm", defaultMode: "light", bg: "#f0f9f7", card: "#ffffff", primary: "#0f766e", ink: "#0f2f2e" },
        { id: "oled-black", name: "Pure OLED Black", desc: "True Black Battery Saver", defaultMode: "dark", bg: "#000000", card: "#111318", primary: "#10b981", ink: "#f8fafc" }
      ];

      let tsPrefs = Object.assign({}, DEFAULT_PREFS);
      let loadedForUserId = null;

      function hexToRgba(hex, alpha) {
        const clean = String(hex || "").replace("#", "");
        if (clean.length !== 6) return "rgba(15, 118, 110, " + alpha + ")";
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
      }

      function lightenHex(hex, amt) {
        const clean = String(hex || "").replace("#", "");
        if (clean.length !== 6) return hex;
        const mix = (v) => Math.max(0, Math.min(255, Math.round(v + (amt >= 0 ? (255 - v) * amt : v * amt))));
        const r = mix(parseInt(clean.slice(0, 2), 16)).toString(16).padStart(2, "0");
        const g = mix(parseInt(clean.slice(2, 4), 16)).toString(16).padStart(2, "0");
        const b = mix(parseInt(clean.slice(4, 6), 16)).toString(16).padStart(2, "0");
        return "#" + r + g + b;
      }

      function resolveAutoMode(prefs) {
        if (prefs.scheduleMode === "os" && window.matchMedia) {
          return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        if (prefs.scheduleMode === "schedule") {
          const hr = new Date().getHours();
          return (hr >= 7 && hr < 18) ? "light" : "dark";
        }
        return prefs.mode || "light";
      }

      function applyThemeStudioPrefs(prefs) {
        const root = document.documentElement;
        tsPrefs = Object.assign({}, DEFAULT_PREFS, prefs || {});
        const effectiveMode = resolveAutoMode(tsPrefs);

        if (tsPrefs.pack && tsPrefs.pack !== "default") {
          root.setAttribute("data-theme-pack", tsPrefs.pack);
        } else {
          root.removeAttribute("data-theme-pack");
        }

        root.setAttribute("data-theme", effectiveMode);
        if (document.body) document.body.classList.toggle("dark-theme", effectiveMode === "dark");
        const toggleDark = document.getElementById("settings-toggle-darkmode");
        if (toggleDark) toggleDark.checked = (effectiveMode === "dark");

        root.setAttribute("data-surface", tsPrefs.surface || "glass");
        root.setAttribute("data-density", tsPrefs.density || "comfortable");
        root.setAttribute("data-radius", tsPrefs.radius || "modern");
        root.setAttribute("data-font-pair", tsPrefs.fontPair || "modern");
        root.setAttribute("data-high-contrast", tsPrefs.highContrast ? "true" : "false");
        root.setAttribute("data-reduced-motion", tsPrefs.reducedMotion ? "true" : "false");
        root.setAttribute("data-cb-safe", tsPrefs.colorBlindSafe ? "true" : "false");

        if (tsPrefs.accent === "custom" && /^#[0-9a-fA-F]{6}$/.test(tsPrefs.customBrandColor || "")) {
          root.removeAttribute("data-accent");
          root.style.setProperty("--primary", tsPrefs.customBrandColor);
          root.style.setProperty("--primary-light", lightenHex(tsPrefs.customBrandColor, 0.25));
          root.style.setProperty("--primary-dark", lightenHex(tsPrefs.customBrandColor, -0.22));
          root.style.setProperty("--primary-soft", hexToRgba(tsPrefs.customBrandColor, 0.14));
          root.style.setProperty("--primary-glow", hexToRgba(tsPrefs.customBrandColor, 0.30));
          root.style.setProperty("--border-focus", tsPrefs.customBrandColor);
        } else {
          root.style.removeProperty("--primary");
          root.style.removeProperty("--primary-light");
          root.style.removeProperty("--primary-dark");
          root.style.removeProperty("--primary-soft");
          root.style.removeProperty("--primary-glow");
          root.style.removeProperty("--border-focus");
          if (tsPrefs.accent && tsPrefs.accent !== "custom") {
            root.setAttribute("data-accent", tsPrefs.accent);
          }
        }

        try {
          localStorage.setItem(TS_STORAGE_KEY, JSON.stringify(tsPrefs));
          localStorage.setItem(STORAGE_KEYS.theme, effectiveMode);
        } catch (e) {}
      }

      function renderThemeStudioModal() {
        const body = document.getElementById("ts-modal-body");
        if (!body) return;
        const swatches = ["teal", "blue", "violet", "amber", "emerald", "rose"];
        const swatchColors = { teal: "#0f766e", blue: "#2563eb", violet: "#7c3aed", amber: "#d97706", emerald: "#059669", rose: "#e11d48" };

        body.innerHTML = \`
          <div class="ts-section-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:0.86rem;">1. Curated Full-App Theme Packs</strong>
              <span style="font-size:0.72rem;color:var(--text-muted);">Active: <strong>\${escapeHtml((PACKS.find(p => p.id === tsPrefs.pack) || PACKS[0]).name)}</strong></span>
            </div>
            <div class="ts-pack-grid">
              \${PACKS.map(p => \`
                <button type="button" class="ts-pack-card \${tsPrefs.pack === p.id ? 'active' : ''}" data-ts-pack="\${p.id}">
                  <div class="ts-pack-swatch" style="background:\${p.bg};">
                    <div class="ts-swatch-bar" style="background:\${p.primary};"></div>
                    <div style="background:\${p.card};border-radius:6px;padding:4px 6px;display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-size:0.58rem;font-weight:800;color:\${p.ink};">SEN</span>
                      <div class="ts-swatch-dots">
                        <span style="background:\${p.primary};"></span>
                        <span style="background:\${p.ink};opacity:0.25;"></span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <strong style="font-size:0.8rem;display:block;">\${escapeHtml(p.name)}</strong>
                    <span style="font-size:0.68rem;color:var(--text-muted);">\${escapeHtml(p.desc)}</span>
                  </div>
                </button>
              \`).join("")}
            </div>
          </div>

          <div class="ts-controls-grid">
            <div class="ts-section-box">
              <strong style="font-size:0.84rem;">2. Mode &amp; Auto Day/Night Schedule</strong>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.mode === 'light' && tsPrefs.scheduleMode === 'off' ? 'active' : ''}" data-ts-mode="light">☀️ Light</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.mode === 'dark' && tsPrefs.scheduleMode === 'off' ? 'active' : ''}" data-ts-mode="dark">🌙 Dark</button>
              </div>
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);margin-top:4px;">Smart Schedule</div>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.scheduleMode === 'off' ? 'active' : ''}" data-ts-sched="off">Manual</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.scheduleMode === 'os' ? 'active' : ''}" data-ts-sched="os">Match Device OS</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.scheduleMode === 'schedule' ? 'active' : ''}" data-ts-sched="schedule">Day/Night Auto</button>
              </div>
            </div>

            <div class="ts-section-box">
              <strong style="font-size:0.84rem;">3. Brand-Match Accent Color</strong>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                \${swatches.map(a => \`
                  <button type="button" data-ts-accent="\${a}" title="\${a}" style="width:28px;height:28px;border-radius:50%;border:2px solid \${tsPrefs.accent === a ? 'var(--text-main)' : 'transparent'};background:\${swatchColors[a]};cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.18);"></button>
                \`).join("")}
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.74rem;font-weight:700;cursor:pointer;margin-left:4px;">
                  <span>Custom:</span>
                  <input type="color" id="ts-custom-color" value="\${escapeHtml(tsPrefs.customBrandColor || '#0f766e')}" style="width:32px;height:28px;border:none;border-radius:6px;cursor:pointer;background:none;padding:0;" />
                </label>
              </div>
              <span style="font-size:0.7rem;color:var(--text-muted);">Sellers &amp; company owners can match SEN Hub to their brand hex color.</span>
            </div>

            <div class="ts-section-box">
              <strong style="font-size:0.84rem;">4. Surface Style &amp; Corner Radius</strong>
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);">Card Surface</div>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.surface === 'glass' ? 'active' : ''}" data-ts-surface="glass">Frosted Glass</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.surface === 'solid' ? 'active' : ''}" data-ts-surface="solid">Crisp Solid</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.surface === 'neumorphic' ? 'active' : ''}" data-ts-surface="neumorphic">Soft Neumorphic</button>
              </div>
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);margin-top:4px;">Corner Radius</div>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.radius === 'sharp' ? 'active' : ''}" data-ts-radius="sharp">Sharp (6px)</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.radius === 'modern' ? 'active' : ''}" data-ts-radius="modern">Modern (14px)</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.radius === 'pill' ? 'active' : ''}" data-ts-radius="pill">Soft Pill (22px)</button>
              </div>
            </div>

            <div class="ts-section-box">
              <strong style="font-size:0.84rem;">5. Density &amp; Typography Pairing</strong>
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);">Workspace Density</div>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.density === 'comfortable' ? 'active' : ''}" data-ts-density="comfortable">Comfortable</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.density === 'compact' ? 'active' : ''}" data-ts-density="compact">Compact</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.density === 'touch' ? 'active' : ''}" data-ts-density="touch">Touch-Friendly</button>
              </div>
              <div style="font-size:0.72rem;font-weight:700;color:var(--text-muted);margin-top:4px;">Font Pairing</div>
              <div class="ts-seg-row">
                <button type="button" class="ts-seg-btn \${tsPrefs.fontPair === 'modern' ? 'active' : ''}" data-ts-font="modern">Modern Tech</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.fontPair === 'editorial' ? 'active' : ''}" data-ts-font="editorial">Editorial Finance</button>
                <button type="button" class="ts-seg-btn \${tsPrefs.fontPair === 'legible' ? 'active' : ''}" data-ts-font="legible">Ultra-Legible</button>
              </div>
            </div>
          </div>

          <div class="ts-section-box">
            <strong style="font-size:0.84rem;">6. Accessibility &amp; Visual Comfort Modes</strong>
            <label class="ts-a11y-row" style="cursor:pointer;">
              <span>High-Contrast Mode (Crisp borders &amp; stronger text contrast)</span>
              <input type="checkbox" id="ts-a11y-contrast" \${tsPrefs.highContrast ? 'checked' : ''} />
            </label>
            <label class="ts-a11y-row" style="cursor:pointer;">
              <span>Reduced Motion (Disable dashboard &amp; card animations)</span>
              <input type="checkbox" id="ts-a11y-motion" \${tsPrefs.reducedMotion ? 'checked' : ''} />
            </label>
            <label class="ts-a11y-row" style="cursor:pointer;">
              <span>Color-Blind Safe Palette (Blue &amp; Amber status indicators instead of Red/Green)</span>
              <input type="checkbox" id="ts-a11y-cb" \${tsPrefs.colorBlindSafe ? 'checked' : ''} />
            </label>
          </div>
        \`;

        body.querySelectorAll("[data-ts-pack]").forEach(btn => {
          btn.addEventListener("click", () => {
            const chosen = PACKS.find(p => p.id === btn.dataset.tsPack);
            tsPrefs.pack = btn.dataset.tsPack;
            if (chosen) {
              tsPrefs.mode = chosen.defaultMode;
              tsPrefs.scheduleMode = "off";
            }
            tsPrefs.accent = (tsPrefs.pack === "default") ? "teal" : "custom";
            tsPrefs.customBrandColor = "";
            if (tsPrefs.pack === "swiss-paper") { tsPrefs.surface = "solid"; tsPrefs.radius = "sharp"; }
            else if (tsPrefs.pack === "midnight-glass") { tsPrefs.surface = "glass"; tsPrefs.radius = "modern"; }
            else if (tsPrefs.pack === "boardroom-gold") { tsPrefs.fontPair = "editorial"; }
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-mode]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.mode = btn.dataset.tsMode;
            tsPrefs.scheduleMode = "off";
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-sched]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.scheduleMode = btn.dataset.tsSched;
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-accent]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.accent = btn.dataset.tsAccent;
            tsPrefs.customBrandColor = "";
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelector("#ts-custom-color")?.addEventListener("input", (e) => {
          tsPrefs.accent = "custom";
          tsPrefs.customBrandColor = e.target.value;
          applyThemeStudioPrefs(tsPrefs);
        });
        body.querySelectorAll("[data-ts-surface]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.surface = btn.dataset.tsSurface;
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-radius]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.radius = btn.dataset.tsRadius;
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-density]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.density = btn.dataset.tsDensity;
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelectorAll("[data-ts-font]").forEach(btn => {
          btn.addEventListener("click", () => {
            tsPrefs.fontPair = btn.dataset.tsFont;
            applyThemeStudioPrefs(tsPrefs);
            renderThemeStudioModal();
          });
        });
        body.querySelector("#ts-a11y-contrast")?.addEventListener("change", (e) => {
          tsPrefs.highContrast = e.target.checked;
          applyThemeStudioPrefs(tsPrefs);
        });
        body.querySelector("#ts-a11y-motion")?.addEventListener("change", (e) => {
          tsPrefs.reducedMotion = e.target.checked;
          applyThemeStudioPrefs(tsPrefs);
        });
        body.querySelector("#ts-a11y-cb")?.addEventListener("change", (e) => {
          tsPrefs.colorBlindSafe = e.target.checked;
          applyThemeStudioPrefs(tsPrefs);
        });
      }

      async function saveThemePrefsToAccount() {
        applyThemeStudioPrefs(tsPrefs);
        if (!state.authToken) {
          showToast("🎨 Theme applied locally! Sign in to sync across Web & Mobile APK.", "info");
          return;
        }
        try {
          const res = await fetch("/api/theme-preferences", {
            method: "PUT",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + state.authToken },
            body: JSON.stringify({ prefs: tsPrefs })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not save theme preferences");
          showToast("🎨 " + data.message, "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      }

      async function loadThemePrefsFromAccount() {
        if (!state.authToken || !state.user) return;
        if (loadedForUserId === state.user.id) return;
        loadedForUserId = state.user.id;
        try {
          const res = await fetch("/api/theme-preferences", {
            headers: { "Authorization": "Bearer " + state.authToken }
          });
          if (res.ok) {
            const data = await res.json();
            if (data.prefs) applyThemeStudioPrefs(data.prefs);
          }
        } catch (e) {}
      }

      function applyRoleRecommended() {
        const role = (state.user && state.user.role) || "";
        if (role === "Executive Director") {
          applyThemeStudioPrefs(Object.assign({}, DEFAULT_PREFS, { pack: "boardroom-gold", mode: "dark", fontPair: "editorial", surface: "glass", accent: "custom" }));
          showToast("✨ Applied Executive Director pack: Boardroom Gold", "success");
        } else if (/student/i.test(role)) {
          applyThemeStudioPrefs(Object.assign({}, DEFAULT_PREFS, { pack: "swiss-paper", mode: "light", surface: "solid", radius: "sharp", accent: "custom" }));
          showToast("✨ Applied Student pack: Swiss Paper", "success");
        } else {
          applyThemeStudioPrefs(Object.assign({}, DEFAULT_PREFS, { pack: "accra-heritage", mode: "light", surface: "glass", radius: "modern", accent: "custom" }));
          showToast("✨ Applied Partner pack: Accra Heritage", "success");
        }
        renderThemeStudioModal();
      }

      function openThemeStudio() {
        renderThemeStudioModal();
        openModal("modal-theme-studio");
      }

      // Immediate zero-flash boot from localStorage
      try {
        const cached = JSON.parse(localStorage.getItem(TS_STORAGE_KEY) || "null");
        if (cached && typeof cached === "object") applyThemeStudioPrefs(cached);
      } catch (e) {}

      // Wire launchers & footer actions
      document.getElementById("btn-header-theme-studio")?.addEventListener("click", openThemeStudio);
      document.getElementById("btn-settings-open-theme-studio")?.addEventListener("click", openThemeStudio);
      document.getElementById("btn-ts-role-default")?.addEventListener("click", applyRoleRecommended);
      document.getElementById("btn-ts-reset")?.addEventListener("click", () => {
        applyThemeStudioPrefs(DEFAULT_PREFS);
        renderThemeStudioModal();
        showToast("↺ Reset to SEN Classic defaults.", "info");
      });
      document.getElementById("btn-ts-save-account")?.addEventListener("click", saveThemePrefsToAccount);

      // Re-evaluate OS / schedule mode every 60s and watch account switches
      setInterval(() => {
        if (tsPrefs.scheduleMode !== "off") applyThemeStudioPrefs(tsPrefs);
        if (state.authToken && state.user && state.user.id !== loadedForUserId) {
          loadThemePrefsFromAccount();
        }
      }, 2500);

      setTimeout(() => { if (state.authToken) loadThemePrefsFromAccount(); }, 1600);

      window.openThemeStudio = openThemeStudio;
      window.applyThemeStudioPrefs = applyThemeStudioPrefs;
    })();
`;

if (!html.includes(JS_MARKER)) {
  const scriptClose = html.lastIndexOf('</script>');
  if (scriptClose === -1) throw new Error('Could not find </script>');
  html = html.slice(0, scriptClose) + jsEngine + '\n  ' + html.slice(scriptClose);
  console.log('✓ Injected SEN Unified Theme Studio JS Engine');
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('=== DONE: SEN Unified Theme Studio installed cleanly! ===');
