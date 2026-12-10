const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update Ribbon Meeting Button
const ribbonTarget = `          <button class="d-tab-link" data-view="meetings" type="button">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
            <span>SEN Meet 📹</span>
          </button>`;

const ribbonReplacement = `            <button class="d-tab-link" data-view="meetings" type="button">
              <span class="d-tab-icon">
                <svg viewBox="0 0 24 24"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"/><rect width="14" height="12" x="2" y="6" rx="2"/></svg>
              </span>
              <span>SEN Meet</span>
              <span class="d-tab-badge" id="top-badge-meetings" style="background: #0e72ed; color: #fff; font-weight: 800;">LIVE</span>
            </button>`;

if (html.includes(ribbonTarget)) {
  html = html.replace(ribbonTarget, ribbonReplacement);
  console.log('1. Replaced ribbon meeting button with properly formatted tab!');
} else {
  console.warn('1. WARNING: ribbonTarget not found!');
}

// 2. Restore Viewport Mode logic in initAppState
const viewportTarget = `      // 6. Viewport Mode
      const isWebRoute = window.location.pathname.startsWith("/web") || window.location.pathname.startsWith("/meet") || window.location.pathname.startsWith("/meetings") || window.location.search.includes("view=");
      const isDesktopScreen = window.innerWidth >= 1024;
      const savedViewport = localStorage.getItem(STORAGE_KEYS.viewportMode);
      if (savedViewport === "mobile" && !isWebRoute && !isDesktopScreen) {
        setViewportMode("mobile");
      } else {
        setViewportMode("desktop");
      }`;

const viewportReplacement = `      // 6. Viewport Mode - Default to mobile simulator for clean original view
      const isExplicitWeb = window.location.pathname.startsWith("/web") || window.location.pathname.startsWith("/meet") || window.location.pathname.startsWith("/meetings");
      const savedViewport = localStorage.getItem(STORAGE_KEYS.viewportMode);
      if (isExplicitWeb || savedViewport === "desktop") {
        setViewportMode("desktop");
      } else {
        setViewportMode("mobile");
      }`;

if (html.includes(viewportTarget)) {
  html = html.replace(viewportTarget, viewportReplacement);
  console.log('2. Restored Viewport Mode logic in initAppState!');
} else {
  console.warn('2. WARNING: viewportTarget not found!');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Saved index.html successfully!');

// Validate JS syntax
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
while ((match = scriptRegex.exec(html)) !== null) {
  const code = match[1];
  if (!code.trim()) continue;
  new vm.Script(code);
  console.log('Validated JS script syntax: OK!');
}
