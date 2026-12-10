const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== IMPLEMENTING EXECUTIVE BACKGROUND SWITCHER ===');

// ---------------------------------------------------------------------------
// 1. Update body & dark mode background CSS rules to use dynamic CSS variables
// ---------------------------------------------------------------------------
const oldBodyBg = `    body {
      min-height: 100vh;
      font-family: var(--font-body);
      color: var(--text-main);
      background-color: var(--bg-app);
      background-image: 
        linear-gradient(180deg, rgba(241, 245, 249, 0.88) 0%, rgba(248, 250, 252, 0.92) 40%, rgba(241, 245, 249, 0.96) 100%),
        url('corporate-bg.jpg');
      background-size: cover;
      background-position: center top;
      background-attachment: fixed;
      background-repeat: no-repeat;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      overflow-x: hidden;
      transition: background-color 0.25s ease, color 0.25s ease;
    }

    [data-theme="dark"] body {
      background-image: 
        linear-gradient(180deg, rgba(8, 13, 26, 0.86) 0%, rgba(15, 23, 42, 0.91) 40%, rgba(8, 13, 26, 0.95) 100%),
        url('corporate-bg.jpg');
    }

    body.no-corporate-bg {
      background-image: none !important;
    }`;

const newBodyBg = `    :root {
      --app-bg-image: url('bg-executive-teal.jpg');
      --bg-scrim-light-1: rgba(248, 250, 252, 0.52);
      --bg-scrim-light-2: rgba(241, 245, 249, 0.64);
      --bg-scrim-light-3: rgba(241, 245, 249, 0.78);
      --bg-scrim-dark-1: rgba(8, 13, 26, 0.74);
      --bg-scrim-dark-2: rgba(15, 23, 42, 0.82);
      --bg-scrim-dark-3: rgba(8, 13, 26, 0.90);
    }

    :root[data-bg-intensity="subtle"] {
      --bg-scrim-light-1: rgba(248, 250, 252, 0.82);
      --bg-scrim-light-2: rgba(241, 245, 249, 0.88);
      --bg-scrim-light-3: rgba(241, 245, 249, 0.94);
      --bg-scrim-dark-1: rgba(8, 13, 26, 0.88);
      --bg-scrim-dark-2: rgba(15, 23, 42, 0.92);
      --bg-scrim-dark-3: rgba(8, 13, 26, 0.96);
    }

    :root[data-bg-intensity="vivid"] {
      --bg-scrim-light-1: rgba(248, 250, 252, 0.22);
      --bg-scrim-light-2: rgba(241, 245, 249, 0.34);
      --bg-scrim-light-3: rgba(241, 245, 249, 0.48);
      --bg-scrim-dark-1: rgba(8, 13, 26, 0.52);
      --bg-scrim-dark-2: rgba(15, 23, 42, 0.62);
      --bg-scrim-dark-3: rgba(8, 13, 26, 0.72);
    }

    body {
      min-height: 100vh;
      font-family: var(--font-body);
      color: var(--text-main);
      background-color: var(--bg-app);
      background-image:
        linear-gradient(180deg, var(--bg-scrim-light-1) 0%, var(--bg-scrim-light-2) 45%, var(--bg-scrim-light-3) 100%),
        var(--app-bg-image);
      background-size: cover;
      background-position: center center;
      background-attachment: fixed;
      background-repeat: no-repeat;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      overflow-x: hidden;
      transition: background-color 0.25s ease, color 0.25s ease;
    }

    [data-theme="dark"] body {
      background-image:
        linear-gradient(180deg, var(--bg-scrim-dark-1) 0%, var(--bg-scrim-dark-2) 45%, var(--bg-scrim-dark-3) 100%),
        var(--app-bg-image);
    }

    body.bg-preset-soft-mesh {
      background-image:
        radial-gradient(at 10% 8%, rgba(20, 184, 166, 0.16) 0px, transparent 46%),
        radial-gradient(at 88% 12%, rgba(56, 189, 248, 0.14) 0px, transparent 44%),
        radial-gradient(at 72% 85%, rgba(148, 163, 184, 0.18) 0px, transparent 50%),
        radial-gradient(at 16% 80%, rgba(15, 118, 110, 0.10) 0px, transparent 46%),
        linear-gradient(160deg, #f8fafc 0%, #f1f5f9 52%, #eef6f7 100%) !important;
      background-size: cover !important;
    }

    [data-theme="dark"] body.bg-preset-soft-mesh {
      background-image:
        radial-gradient(at 10% 8%, rgba(20, 184, 166, 0.18) 0px, transparent 46%),
        radial-gradient(at 88% 12%, rgba(56, 189, 248, 0.12) 0px, transparent 44%),
        radial-gradient(at 72% 85%, rgba(30, 41, 59, 0.45) 0px, transparent 52%),
        linear-gradient(160deg, #070d19 0%, #0f172a 55%, #0c1f24 100%) !important;
    }

    body.no-corporate-bg {
      background-image: none !important;
    }`;

if (!html.includes(oldBodyBg)) {
  throw new Error('Could not find oldBodyBg block in index.html');
}
html = html.replace(oldBodyBg, newBodyBg);
console.log('[✓] Updated body & theme background CSS to dynamic CSS variables');

// ---------------------------------------------------------------------------
// 2. Update mobile simulator .app-viewport background to follow theme & preset
// ---------------------------------------------------------------------------
const oldMobileViewportBg = `      background-color: var(--bg-app);
      background-image: 
        linear-gradient(180deg, rgba(8, 13, 26, 0.88) 0%, rgba(15, 23, 42, 0.93) 100%),
        url('corporate-bg.jpg');
      background-size: cover;
      background-position: center top;`;

const newMobileViewportBg = `      background-color: var(--bg-app);
      background-image:
        linear-gradient(180deg, var(--bg-scrim-light-1) 0%, var(--bg-scrim-light-3) 100%),
        var(--app-bg-image);
      background-size: cover;
      background-position: center center;`;

if (!html.includes(oldMobileViewportBg)) {
  throw new Error('Could not find oldMobileViewportBg in index.html');
}
html = html.replace(oldMobileViewportBg, newMobileViewportBg);

// Add dark mode & soft-mesh / clean-solid overrides right after body.mode-mobile .app-viewport
const mobileViewportAnchor = `      background-position: center center;
      box-sizing: border-box;
    }`;

const mobileViewportExtra = `      background-position: center center;
      box-sizing: border-box;
    }

    [data-theme="dark"] body.mode-mobile .app-viewport {
      background-image:
        linear-gradient(180deg, var(--bg-scrim-dark-1) 0%, var(--bg-scrim-dark-3) 100%),
        var(--app-bg-image);
    }

    body.mode-mobile.bg-preset-soft-mesh .app-viewport {
      background-image:
        radial-gradient(at 12% 10%, rgba(20, 184, 166, 0.16) 0px, transparent 48%),
        radial-gradient(at 88% 14%, rgba(56, 189, 248, 0.14) 0px, transparent 44%),
        linear-gradient(160deg, #f8fafc 0%, #eef6f7 100%) !important;
    }

    [data-theme="dark"] body.mode-mobile.bg-preset-soft-mesh .app-viewport {
      background-image:
        radial-gradient(at 12% 10%, rgba(20, 184, 166, 0.18) 0px, transparent 48%),
        linear-gradient(160deg, #070d19 0%, #0f172a 60%, #0c1f24 100%) !important;
    }

    body.mode-mobile.no-corporate-bg .app-viewport {
      background-image: none !important;
    }`;

if (!html.includes(mobileViewportAnchor)) {
  throw new Error('Could not find mobileViewportAnchor');
}
html = html.replace(mobileViewportAnchor, mobileViewportExtra);
console.log('[✓] Updated mobile simulator background rules');

// ---------------------------------------------------------------------------
// 3. Update .page-view::before to use var(--app-bg-image)
// ---------------------------------------------------------------------------
const oldPageViewBefore = `      background-image: 
        linear-gradient(to bottom, rgba(15, 23, 42, 0.25), transparent 90%),
        radial-gradient(circle at top right, rgba(15, 118, 110, 0.18) 0%, transparent 70%),
        url('corporate-bg.jpg');`;

const newPageViewBefore = `      background-image:
        linear-gradient(to bottom, rgba(15, 23, 42, 0.18), transparent 90%),
        radial-gradient(circle at top right, rgba(15, 118, 110, 0.16) 0%, transparent 70%),
        var(--app-bg-image);`;

if (!html.includes(oldPageViewBefore)) {
  throw new Error('Could not find oldPageViewBefore');
}
html = html.replace(oldPageViewBefore, newPageViewBefore);

const oldNoCorpBefore = `    body.no-corporate-bg .page-view::before {
      display: none !important;
    }`;

const newNoCorpBefore = `    body.no-corporate-bg .page-view::before,
    body.bg-preset-soft-mesh .page-view::before {
      display: none !important;
    }`;

if (!html.includes(oldNoCorpBefore)) {
  throw new Error('Could not find oldNoCorpBefore');
}
html = html.replace(oldNoCorpBefore, newNoCorpBefore);
console.log('[✓] Updated .page-view::before dynamic horizon background');

// ---------------------------------------------------------------------------
// 4. Inject Background Switcher Flyout & Settings Gallery CSS
// ---------------------------------------------------------------------------
const bgSwitcherCss = `
    /* ==========================================================================
       BACKGROUND SWITCHER FLYOUT & SETTINGS GALLERY
       ========================================================================== */
    .bg-switcher-wrapper {
      position: relative;
    }

    .bg-switcher-flyout {
      position: absolute;
      top: calc(100% + 10px);
      right: 0;
      width: min(376px, 92vw);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      z-index: 1010;
      overflow: hidden;
      flex-direction: column;
      animation: notifSlideIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .bg-preset-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 9px;
    }

    .bg-preset-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      padding: 0;
      border-radius: var(--radius-md);
      border: 1.5px solid var(--border-color);
      background: var(--bg-subtle);
      cursor: pointer;
      overflow: hidden;
      text-align: left;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }

    .bg-preset-card:hover {
      transform: translateY(-2px);
      border-color: var(--primary-light);
      box-shadow: 0 6px 14px -4px rgba(15, 118, 110, 0.22);
    }

    .bg-preset-card.active {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px var(--primary-glow);
    }

    .bg-preset-thumb {
      width: 100%;
      height: 54px;
      background-size: cover;
      background-position: center;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .bg-preset-card.active .bg-preset-thumb::after {
      content: '✓';
      position: absolute;
      top: 5px;
      right: 5px;
      width: 18px;
      height: 18px;
      border-radius: 999px;
      background: var(--primary);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      box-shadow: 0 2px 6px rgba(15, 118, 110, 0.45);
    }

    .bg-preset-thumb.thumb-executive-teal {
      background-image: url('bg-executive-teal.jpg');
    }

    .bg-preset-thumb.thumb-minimal-slate {
      background-image: url('bg-minimal-slate.jpg');
    }

    .bg-preset-thumb.thumb-corporate-skyline {
      background-image: url('corporate-bg.jpg');
    }

    .bg-preset-thumb.thumb-soft-mesh {
      background:
        radial-gradient(at 15% 20%, rgba(20, 184, 166, 0.45) 0px, transparent 58%),
        radial-gradient(at 85% 25%, rgba(56, 189, 248, 0.38) 0px, transparent 55%),
        linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%);
    }

    .bg-preset-thumb.thumb-clean-solid {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      color: #64748b;
    }

    [data-theme="dark"] .bg-preset-thumb.thumb-clean-solid {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #94a3b8;
    }

    .bg-preset-thumb.thumb-custom {
      background-color: var(--bg-muted);
      color: var(--text-muted);
      border-bottom: 1px dashed var(--border-color);
    }

    .bg-preset-thumb.thumb-custom.has-image {
      border-bottom: none;
    }

    .bg-preset-label {
      padding: 6px 7px;
      font-size: 0.69rem;
      font-weight: 700;
      color: var(--text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      background: var(--bg-surface);
      border-top: 1px solid var(--border-color);
    }

    .bg-intensity-group {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: var(--bg-subtle);
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }

    .bg-intensity-pill {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.72rem;
      font-weight: 700;
      padding: 5px 8px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .bg-intensity-pill:hover {
      color: var(--text-main);
    }

    .bg-intensity-pill.active {
      background: var(--bg-surface);
      color: var(--primary);
      box-shadow: var(--shadow-sm);
    }

    .bg-settings-box {
      margin-top: 6px;
      padding: 14px;
      border-radius: var(--radius-lg);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .bg-upload-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .btn-bg-upload {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 12px;
      border-radius: var(--radius-md);
      border: 1.5px dashed var(--primary-light);
      background: var(--primary-soft);
      color: var(--primary);
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
    }

    .btn-bg-upload:hover {
      background: var(--primary);
      color: #fff;
      border-style: solid;
    }

    .btn-bg-remove {
      padding: 7px 10px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--rose);
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      display: none;
    }

    .btn-bg-remove.visible {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    body.mode-mobile .bg-switcher-flyout {
      position: fixed;
      top: 66px;
      right: 16px;
      left: 16px;
      width: auto;
      max-width: 380px;
      margin: 0 auto;
    }
`;

if (!html.includes('.bg-switcher-flyout')) {
  const styleCloseAnchor = '  </style>';
  const styleIdx = html.indexOf(styleCloseAnchor);
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + bgSwitcherCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected Background Switcher CSS');
}

// ---------------------------------------------------------------------------
// 5. Inject Header Background Switcher Button & Flyout (next to Theme Toggle)
// ---------------------------------------------------------------------------
const themeToggleAnchor = `            <button class="icon-action-btn" id="btn-theme-toggle" type="button" title="Toggle Light/Dark Theme">
              <svg id="theme-icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
            </button>`;

const headerBgSwitcherHtml = `            <!-- Workspace Background Switcher Button & Flyout -->
            <div class="bg-switcher-wrapper">
              <button class="icon-action-btn" id="btn-bg-switcher" type="button" title="Switch Workspace Background" aria-label="Switch Workspace Background" aria-expanded="false">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
              </button>

              <div class="bg-switcher-flyout" id="bg-switcher-flyout" style="display: none;">
                <div style="padding: 13px 16px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: var(--bg-subtle);">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="width: 28px; height: 28px; border-radius: var(--radius-sm); background: var(--primary-soft); color: var(--primary); display: grid; place-items: center;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                    </div>
                    <div>
                      <div style="font-size: 0.9rem; font-weight: 800; color: var(--text-main); line-height: 1.2;">Workspace Background</div>
                      <div style="font-size: 0.68rem; color: var(--text-muted);" id="bg-flyout-active-label">Executive Marble</div>
                    </div>
                  </div>
                  <button type="button" id="btn-bg-flyout-close" style="border: none; background: transparent; color: var(--text-muted); font-size: 1rem; font-weight: 700; cursor: pointer; padding: 2px 6px;" title="Close">&times;</button>
                </div>

                <div style="padding: 14px 16px; display: flex; flex-direction: column; gap: 12px;">
                  <div class="bg-preset-grid" id="flyout-bg-preset-grid">
                    <button type="button" class="bg-preset-card" data-bg-preset="executive-teal">
                      <div class="bg-preset-thumb thumb-executive-teal"></div>
                      <div class="bg-preset-label">Executive Marble</div>
                    </button>
                    <button type="button" class="bg-preset-card" data-bg-preset="minimal-slate">
                      <div class="bg-preset-thumb thumb-minimal-slate"></div>
                      <div class="bg-preset-label">Minimal Glass</div>
                    </button>
                    <button type="button" class="bg-preset-card" data-bg-preset="corporate-skyline">
                      <div class="bg-preset-thumb thumb-corporate-skyline"></div>
                      <div class="bg-preset-label">City Skyline</div>
                    </button>
                    <button type="button" class="bg-preset-card" data-bg-preset="soft-mesh">
                      <div class="bg-preset-thumb thumb-soft-mesh"></div>
                      <div class="bg-preset-label">Teal Mesh</div>
                    </button>
                    <button type="button" class="bg-preset-card" data-bg-preset="clean-solid">
                      <div class="bg-preset-thumb thumb-clean-solid">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                      </div>
                      <div class="bg-preset-label">Clean Solid</div>
                    </button>
                    <button type="button" class="bg-preset-card" data-bg-preset="custom">
                      <div class="bg-preset-thumb thumb-custom" data-bg-custom-preview>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      </div>
                      <div class="bg-preset-label" data-bg-custom-label>Custom Photo</div>
                    </button>
                  </div>

                  <div>
                    <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; display: flex; justify-content: space-between;">
                      <span>Backdrop Visibility</span>
                      <span style="color: var(--primary);" data-bg-intensity-readout>Balanced</span>
                    </div>
                    <div class="bg-intensity-group">
                      <button type="button" class="bg-intensity-pill" data-bg-intensity-btn="subtle">Subtle</button>
                      <button type="button" class="bg-intensity-pill active" data-bg-intensity-btn="balanced">Balanced</button>
                      <button type="button" class="bg-intensity-pill" data-bg-intensity-btn="vivid">Vivid</button>
                    </div>
                  </div>

                  <div class="bg-upload-actions">
                    <button type="button" class="btn-bg-upload" data-bg-upload-trigger>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      <span>Upload Custom Background</span>
                    </button>
                    <button type="button" class="btn-bg-remove" data-bg-remove-custom title="Remove uploaded background">Remove</button>
                  </div>
                </div>

                <div style="padding: 9px 16px; border-top: 1px solid var(--border-color); background: var(--bg-subtle); display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem;">
                  <span style="color: var(--text-muted);">Synced across all tabs</span>
                  <button type="button" class="tab-link" data-tab="settings" id="btn-bg-open-settings" style="border: none; background: transparent; color: var(--primary); font-weight: 700; cursor: pointer; font-size: 0.72rem;">Appearance Settings &rarr;</button>
                </div>
              </div>
            </div>

            <!-- Shared hidden file input for Custom Background Upload -->
            <input type="file" id="sen-bg-custom-file-input" accept="image/png,image/jpeg,image/webp,image/gif" style="display: none;" />

` + themeToggleAnchor;

if (!html.includes('id="btn-bg-switcher"')) {
  if (!html.includes(themeToggleAnchor)) {
    throw new Error('Could not find themeToggleAnchor in header');
  }
  html = html.replace(themeToggleAnchor, headerBgSwitcherHtml);
  console.log('[✓] Added Header Background Switcher button and flyout');
}

// ---------------------------------------------------------------------------
// 6. Upgrade Settings View with Full Workspace Background Switcher Gallery
// ---------------------------------------------------------------------------
const oldSettingsBgRow = `                  <div class="setting-toggle-row">
                    <div>
                      <strong style="font-size: 0.84rem;">Corporate Architecture Atmosphere</strong>
                      <div style="font-size: 0.74rem; color: var(--text-muted);">Executive skyline &amp; glass skyscraper backdrop on every page</div>
                    </div>
                    <label class="toggle-switch">
                      <input type="checkbox" id="settings-toggle-corporate-bg" checked />
                      <span class="switch-slider"></span>
                    </label>
                  </div>`;

const newSettingsBgSection = `                  <div class="setting-toggle-row">
                    <div>
                      <strong style="font-size: 0.84rem;">Workspace Background Wallpaper</strong>
                      <div style="font-size: 0.74rem; color: var(--text-muted);">Executive architectural backdrop or custom photo on every page</div>
                    </div>
                    <label class="toggle-switch">
                      <input type="checkbox" id="settings-toggle-corporate-bg" checked />
                      <span class="switch-slider"></span>
                    </label>
                  </div>

                  <div class="bg-settings-box" id="settings-bg-gallery">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                      <div>
                        <strong style="font-size: 0.82rem; color: var(--text-main);">Choose Background Style</strong>
                        <div style="font-size: 0.72rem; color: var(--text-muted);">Select an executive preset or upload your own wallpaper</div>
                      </div>
                      <span id="settings-bg-active-badge" style="font-size: 0.7rem; font-weight: 800; color: var(--primary); background: var(--primary-soft); padding: 3px 9px; border-radius: 999px;">Executive Marble</span>
                    </div>

                    <div class="bg-preset-grid">
                      <button type="button" class="bg-preset-card" data-bg-preset="executive-teal">
                        <div class="bg-preset-thumb thumb-executive-teal"></div>
                        <div class="bg-preset-label">Executive Marble</div>
                      </button>
                      <button type="button" class="bg-preset-card" data-bg-preset="minimal-slate">
                        <div class="bg-preset-thumb thumb-minimal-slate"></div>
                        <div class="bg-preset-label">Minimal Glass</div>
                      </button>
                      <button type="button" class="bg-preset-card" data-bg-preset="corporate-skyline">
                        <div class="bg-preset-thumb thumb-corporate-skyline"></div>
                        <div class="bg-preset-label">City Skyline</div>
                      </button>
                      <button type="button" class="bg-preset-card" data-bg-preset="soft-mesh">
                        <div class="bg-preset-thumb thumb-soft-mesh"></div>
                        <div class="bg-preset-label">Teal Mesh</div>
                      </button>
                      <button type="button" class="bg-preset-card" data-bg-preset="clean-solid">
                        <div class="bg-preset-thumb thumb-clean-solid">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                        </div>
                        <div class="bg-preset-label">Clean Solid</div>
                      </button>
                      <button type="button" class="bg-preset-card" data-bg-preset="custom">
                        <div class="bg-preset-thumb thumb-custom" data-bg-custom-preview>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        </div>
                        <div class="bg-preset-label" data-bg-custom-label>Custom Photo</div>
                      </button>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr; gap: 8px;">
                      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem;">
                        <span style="font-weight: 700; color: var(--text-muted);">Backdrop Visibility</span>
                        <span style="font-weight: 700; color: var(--primary);" data-bg-intensity-readout>Balanced</span>
                      </div>
                      <div class="bg-intensity-group">
                        <button type="button" class="bg-intensity-pill" data-bg-intensity-btn="subtle">Subtle</button>
                        <button type="button" class="bg-intensity-pill active" data-bg-intensity-btn="balanced">Balanced</button>
                        <button type="button" class="bg-intensity-pill" data-bg-intensity-btn="vivid">Vivid</button>
                      </div>
                    </div>

                    <div class="bg-upload-actions">
                      <button type="button" class="btn-bg-upload" data-bg-upload-trigger>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        <span>Upload Custom Image (JPG / PNG / WebP)</span>
                      </button>
                      <button type="button" class="btn-bg-remove" data-bg-remove-custom>Remove Custom</button>
                    </div>
                  </div>`;

if (!html.includes('id="settings-bg-gallery"')) {
  if (!html.includes(oldSettingsBgRow)) {
    throw new Error('Could not find oldSettingsBgRow in settings view');
  }
  html = html.replace(oldSettingsBgRow, newSettingsBgSection);
  console.log('[✓] Upgraded Settings view with full Background Switcher gallery');
}

// ---------------------------------------------------------------------------
// 7. Wire up the Background Switcher JS Engine & Persistence
// ---------------------------------------------------------------------------
const oldInitBgBlock = `      // Corporate Background State
      if (localStorage.getItem("sen_corporate_bg") === "disabled") {
        document.body.classList.add("no-corporate-bg");
      }`;

const newInitBgBlock = `      // Workspace Background State (Executive Presets & Custom Upload)
      if (typeof initWorkspaceBackgroundEngine === "function") {
        initWorkspaceBackgroundEngine();
      }`;

if (!html.includes(oldInitBgBlock)) {
  throw new Error('Could not find oldInitBgBlock');
}
html = html.replace(oldInitBgBlock, newInitBgBlock);

const oldSettingsToggleJs = `      // Corporate Architecture Atmosphere Toggle in Settings
      const corporateBgToggle = document.getElementById("settings-toggle-corporate-bg");
      if (corporateBgToggle) {
        const isBgEnabled = localStorage.getItem("sen_corporate_bg") !== "disabled";
        corporateBgToggle.checked = isBgEnabled;
        document.body.classList.toggle("no-corporate-bg", !isBgEnabled);

        corporateBgToggle.addEventListener("change", (e) => {
          const enabled = e.target.checked;
          document.body.classList.toggle("no-corporate-bg", !enabled);
          localStorage.setItem("sen_corporate_bg", enabled ? "enabled" : "disabled");
          if (window.SenAudio && SenAudio.tick) SenAudio.tick();
          showToast(enabled ? "Corporate background enabled on all pages" : "Corporate background disabled", "info");
        });
      }`;

const newBgEngineJs = `      // =========================================================================
      // WORKSPACE BACKGROUND SWITCHER ENGINE (Presets, Intensity & Custom Upload)
      // =========================================================================
      const SEN_BG_PRESETS = {
        "executive-teal": { label: "Executive Marble", type: "image", url: "bg-executive-teal.jpg" },
        "minimal-slate": { label: "Minimal Glass", type: "image", url: "bg-minimal-slate.jpg" },
        "corporate-skyline": { label: "City Skyline", type: "image", url: "corporate-bg.jpg" },
        "soft-mesh": { label: "Teal & Slate Mesh", type: "mesh" },
        "clean-solid": { label: "Clean Solid", type: "none" },
        "custom": { label: "Custom Photo", type: "custom" }
      };

      const BG_INTENSITY_LABELS = {
        subtle: "Subtle",
        balanced: "Balanced",
        vivid: "Vivid"
      };

      let _lastActiveNonSolidBg = "executive-teal";

      function getStoredCustomBg() {
        try {
          return localStorage.getItem("sen_bg_custom_data") || "";
        } catch (e) {
          return "";
        }
      }

      function applyWorkspaceBackground(presetId, intensityOverride, silent = false) {
        const customData = getStoredCustomBg();
        let targetPreset = SEN_BG_PRESETS[presetId] ? presetId : "executive-teal";
        if (targetPreset === "custom" && !customData) {
          targetPreset = "executive-teal";
        }

        const intensity = BG_INTENSITY_LABELS[intensityOverride]
          ? intensityOverride
          : (localStorage.getItem("sen_bg_intensity") || "balanced");

        if (targetPreset !== "clean-solid") {
          _lastActiveNonSolidBg = targetPreset;
        }

        const preset = SEN_BG_PRESETS[targetPreset];
        document.documentElement.setAttribute("data-bg-intensity", intensity);
        document.body.classList.remove("no-corporate-bg", "bg-preset-soft-mesh");

        if (preset.type === "none") {
          document.body.classList.add("no-corporate-bg");
          document.documentElement.style.setProperty("--app-bg-image", "none");
        } else if (preset.type === "mesh") {
          document.body.classList.add("bg-preset-soft-mesh");
          document.documentElement.style.setProperty("--app-bg-image", "none");
        } else if (preset.type === "custom" && customData) {
          document.documentElement.style.setProperty("--app-bg-image", \`url("\${customData}")\`);
        } else {
          document.documentElement.style.setProperty("--app-bg-image", \`url('\${preset.url}')\`);
        }

        try {
          localStorage.setItem("sen_bg_preset", targetPreset);
          localStorage.setItem("sen_bg_intensity", intensity);
          localStorage.setItem("sen_corporate_bg", targetPreset === "clean-solid" ? "disabled" : "enabled");
        } catch (e) {}

        syncBackgroundSwitcherUI(targetPreset, intensity, customData);

        if (!silent) {
          if (window.SenAudio && SenAudio.tick) SenAudio.tick();
          showToast(\`Workspace background set to \${preset.label}\`, "info");
        }
      }

      function syncBackgroundSwitcherUI(activePreset, activeIntensity, customData) {
        const presetInfo = SEN_BG_PRESETS[activePreset] || SEN_BG_PRESETS["executive-teal"];
        const flyoutLabel = document.getElementById("bg-flyout-active-label");
        if (flyoutLabel) flyoutLabel.textContent = presetInfo.label;

        const settingsBadge = document.getElementById("settings-bg-active-badge");
        if (settingsBadge) settingsBadge.textContent = presetInfo.label;

        const corpToggle = document.getElementById("settings-toggle-corporate-bg");
        if (corpToggle) corpToggle.checked = activePreset !== "clean-solid";

        document.querySelectorAll("[data-bg-preset]").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.bgPreset === activePreset);
        });

        document.querySelectorAll("[data-bg-intensity-btn]").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.bgIntensityBtn === activeIntensity);
        });

        document.querySelectorAll("[data-bg-intensity-readout]").forEach(el => {
          el.textContent = BG_INTENSITY_LABELS[activeIntensity] || "Balanced";
        });

        document.querySelectorAll("[data-bg-custom-preview]").forEach(el => {
          if (customData) {
            el.style.backgroundImage = \`url("\${customData}")\`;
            el.classList.add("has-image");
            el.innerHTML = "";
          } else {
            el.style.backgroundImage = "";
            el.classList.remove("has-image");
            el.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
          }
        });

        document.querySelectorAll("[data-bg-custom-label]").forEach(el => {
          el.textContent = customData ? "Custom Photo" : "+ Upload Photo";
        });

        document.querySelectorAll("[data-bg-remove-custom]").forEach(btn => {
          btn.classList.toggle("visible", !!customData);
        });
      }

      function compressAndSaveCustomBackground(file) {
        if (!file || !file.type || !file.type.startsWith("image/")) {
          showToast("Please select a valid image file (JPG, PNG, or WebP).", "error");
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            try {
              const maxW = 1920;
              const maxH = 1080;
              let w = img.naturalWidth || img.width;
              let h = img.naturalHeight || img.height;
              const ratio = Math.min(maxW / w, maxH / h, 1);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);

              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              ctx.drawImage(img, 0, 0, w, h);

              let dataUrl = canvas.toDataURL("image/jpeg", 0.84);
              if (dataUrl.length > 2600000) {
                dataUrl = canvas.toDataURL("image/jpeg", 0.65);
              }

              localStorage.setItem("sen_bg_custom_data", dataUrl);
              applyWorkspaceBackground("custom", localStorage.getItem("sen_bg_intensity") || "balanced", true);
              if (window.SenAudio && SenAudio.success) SenAudio.success();
              showToast("Custom background uploaded and applied!", "success");
            } catch (err) {
              console.error("Background upload error:", err);
              showToast("Image was too large for browser storage. Try a smaller photo.", "error");
            }
          };
          img.onerror = () => showToast("Could not decode the selected image.", "error");
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      }

      function initWorkspaceBackgroundEngine() {
        const legacyDisabled = localStorage.getItem("sen_corporate_bg") === "disabled";
        const savedPreset = localStorage.getItem("sen_bg_preset") || (legacyDisabled ? "clean-solid" : "executive-teal");
        const savedIntensity = localStorage.getItem("sen_bg_intensity") || "balanced";
        applyWorkspaceBackground(savedPreset, savedIntensity, true);
      }

      // Bind Background Switcher UI controls (Header Flyout + Settings Gallery)
      (function bindBackgroundSwitcherControls() {
        const btnToggleFlyout = document.getElementById("btn-bg-switcher");
        const flyout = document.getElementById("bg-switcher-flyout");
        const btnCloseFlyout = document.getElementById("btn-bg-flyout-close");
        const fileInput = document.getElementById("sen-bg-custom-file-input");
        const corporateBgToggle = document.getElementById("settings-toggle-corporate-bg");

        function closeBgFlyout() {
          if (flyout) flyout.style.display = "none";
          if (btnToggleFlyout) btnToggleFlyout.setAttribute("aria-expanded", "false");
        }

        if (btnToggleFlyout && flyout) {
          btnToggleFlyout.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = flyout.style.display === "flex";
            // Close notifications flyout if open
            const notifFlyout = document.getElementById("notification-flyout");
            if (notifFlyout) notifFlyout.style.display = "none";

            flyout.style.display = isOpen ? "none" : "flex";
            btnToggleFlyout.setAttribute("aria-expanded", String(!isOpen));
            if (window.SenAudio && SenAudio.tick) SenAudio.tick();
          });

          flyout.addEventListener("click", (e) => e.stopPropagation());
        }

        if (btnCloseFlyout) {
          btnCloseFlyout.addEventListener("click", closeBgFlyout);
        }

        const btnOpenSettings = document.getElementById("btn-bg-open-settings");
        if (btnOpenSettings) {
          btnOpenSettings.addEventListener("click", closeBgFlyout);
        }

        document.addEventListener("click", (e) => {
          if (flyout && flyout.style.display === "flex" && !e.target.closest(".bg-switcher-wrapper")) {
            closeBgFlyout();
          }
        });

        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape") closeBgFlyout();
        });

        // Preset cards (both Header Flyout & Settings Gallery)
        document.querySelectorAll("[data-bg-preset]").forEach(card => {
          card.addEventListener("click", () => {
            const presetId = card.dataset.bgPreset;
            if (presetId === "custom" && !getStoredCustomBg()) {
              if (fileInput) fileInput.click();
              return;
            }
            applyWorkspaceBackground(presetId, undefined, false);
          });
        });

        // Intensity buttons
        document.querySelectorAll("[data-bg-intensity-btn]").forEach(btn => {
          btn.addEventListener("click", () => {
            const intensity = btn.dataset.bgIntensityBtn;
            const currentPreset = localStorage.getItem("sen_bg_preset") || "executive-teal";
            applyWorkspaceBackground(currentPreset, intensity, true);
            if (window.SenAudio && SenAudio.tick) SenAudio.tick();
            showToast(\`Backdrop visibility set to \${BG_INTENSITY_LABELS[intensity] || intensity}\`, "info");
          });
        });

        // Upload buttons
        document.querySelectorAll("[data-bg-upload-trigger]").forEach(btn => {
          btn.addEventListener("click", () => {
            if (fileInput) {
              fileInput.value = "";
              fileInput.click();
            }
          });
        });

        if (fileInput) {
          fileInput.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) compressAndSaveCustomBackground(file);
          });
        }

        // Remove custom background buttons
        document.querySelectorAll("[data-bg-remove-custom]").forEach(btn => {
          btn.addEventListener("click", () => {
            try { localStorage.removeItem("sen_bg_custom_data"); } catch (e) {}
            const active = localStorage.getItem("sen_bg_preset");
            applyWorkspaceBackground(active === "custom" ? "executive-teal" : (active || "executive-teal"), undefined, true);
            showToast("Custom background removed", "info");
          });
        });

        // Settings master toggle switch
        if (corporateBgToggle) {
          corporateBgToggle.addEventListener("change", (e) => {
            const enabled = e.target.checked;
            if (!enabled) {
              applyWorkspaceBackground("clean-solid", undefined, false);
            } else {
              applyWorkspaceBackground(_lastActiveNonSolidBg || "executive-teal", undefined, false);
            }
          });
        }

        // Initialize state on script execution
        initWorkspaceBackgroundEngine();
      })();`;

if (!html.includes(oldSettingsToggleJs)) {
  throw new Error('Could not find oldSettingsToggleJs');
}
html = html.replace(oldSettingsToggleJs, newBgEngineJs);
console.log('[✓] Wired Background Switcher JS engine, custom upload compression, and persistence');

// Save index.html
fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate JS syntax across all script blocks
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
console.log('>>> BACKGROUND SWITCHER IMPLEMENTATION COMPLETE <<<');
