const fs = require('fs');

console.log('Reading index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Fix CSS @media syntax error
const cssTarget = `    @media (max-width: 1024px) {
      .dashboard-grid-2col {
        grid-template-columns: 1fr;
        } else {
          showToast("Sign in to save profile changes", "error");
          return;
        }
    }`;

const cssReplacement = `    @media (max-width: 1024px) {
      .dashboard-grid-2col {
        grid-template-columns: 1fr;
      }
    }`;

if (html.includes(cssTarget)) {
  html = html.replace(cssTarget, cssReplacement);
  console.log('1. Fixed CSS @media syntax error!');
} else {
  console.warn('1. WARNING: cssTarget not found!');
}

// 2. Fix unclosed button in .mobile-bottom-nav
const navTarget = `      <button class="m-nav-tab" data-view="calendar" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
        <span>Calendar</span>
      </button>
      <button class="m-nav-tab" data-view="contracts" type="button">
    </nav>`;

const navReplacement = `      <button class="m-nav-tab" data-view="calendar" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
        <span>Calendar</span>
      </button>
      <button class="m-nav-tab" data-view="contracts" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
        <span>Contracts</span>
      </button>
    </nav>`;

if (html.includes(navTarget)) {
  html = html.replace(navTarget, navReplacement);
  console.log('2. Fixed unclosed button in .mobile-bottom-nav!');
} else {
  console.warn('2. WARNING: navTarget not found!');
}

// 3. Fix .app-viewport 100vw scrollbar overflow
const viewportCssTarget = `    .app-viewport {
      width: 100vw;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0;
      transition: var(--transition-smooth);
    }`;

const viewportCssReplacement = `    .app-viewport {
      width: 100%;
      max-width: 100%;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      padding: 0;
      transition: var(--transition-smooth);
      box-sizing: border-box;
    }`;

if (html.includes(viewportCssTarget)) {
  html = html.replace(viewportCssTarget, viewportCssReplacement);
  console.log('3. Fixed .app-viewport 100vw scrollbar overflow!');
} else {
  console.warn('3. WARNING: viewportCssTarget not found!');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Wrote updated index.html successfully!');
