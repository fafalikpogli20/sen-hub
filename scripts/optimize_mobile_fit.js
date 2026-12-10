// scripts/optimize_mobile_fit.js
const fs = require('fs');
const vm = require('vm');

console.log('=== SEN HUB: OPTIMIZE MOBILE VIEWPORT & SCREEN FIT SCRIPT ===');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Replace the initial body.mode-mobile styling block
const targetModeMobileOld = `    body.mode-mobile {
      padding: 24px 16px;
      background: linear-gradient(135deg, #09202a 0%, #0c1822 50%, #15101a 100%);
      align-items: center;
    }

    body.mode-mobile .app-viewport {
      width: min(430px, 100%);
      min-height: 880px;
      max-height: 92vh;
      border-radius: 44px;
      border: 6px solid #1f293d;
      box-shadow: 0 25px 65px -10px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.12);
      overflow: hidden;
      position: relative;
      background-color: var(--bg-app);
      background-image: 
        linear-gradient(180deg, rgba(8, 13, 26, 0.88) 0%, rgba(15, 23, 42, 0.93) 100%),
        url('corporate-bg.jpg');
      background-size: cover;
      background-position: center top;
    }

    body.mode-mobile .app-layout {
      grid-template-columns: 1fr;
      height: 100%;
      overflow-y: auto;
    }

    body.mode-mobile .sidebar {
      display: none;
    }

    body.mode-mobile .mobile-phone-notch {
      display: flex;
    }

    body.mode-mobile .mobile-bottom-nav {
      display: grid;
    }`;

const targetModeMobileNew = `    body.mode-mobile {
      min-height: 100vh;
      min-height: 100dvh;
      padding: 16px;
      background: linear-gradient(135deg, #09202a 0%, #0c1822 50%, #15101a 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      box-sizing: border-box;
      overflow-y: auto;
    }

    body.mode-mobile .app-viewport {
      width: min(420px, 100%);
      height: min(844px, calc(100vh - 32px));
      height: min(844px, calc(100dvh - 32px));
      max-height: calc(100vh - 32px);
      max-height: calc(100dvh - 32px);
      min-height: 0;
      border-radius: 40px;
      border: 6px solid #1f293d;
      box-shadow: 0 25px 65px -10px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.12);
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-app);
      background-image: 
        linear-gradient(180deg, rgba(8, 13, 26, 0.88) 0%, rgba(15, 23, 42, 0.93) 100%),
        url('corporate-bg.jpg');
      background-size: cover;
      background-position: center top;
      box-sizing: border-box;
    }

    body.mode-mobile .app-layout {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: auto;
      width: 100%;
      overflow: hidden;
      grid-template-columns: 1fr;
    }

    body.mode-mobile .main-workspace {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
    }

    body.mode-mobile .sidebar {
      display: none;
    }

    body.mode-mobile .dashboard-tabs-bar {
      display: none !important;
    }

    body.mode-mobile .mobile-phone-notch {
      display: flex;
      flex-shrink: 0;
      height: 32px;
    }

    body.mode-mobile .mobile-bottom-nav {
      display: grid !important;
      flex-shrink: 0 !important;
      position: relative !important;
      z-index: 40 !important;
      width: 100% !important;
      border-top: 1px solid var(--border-color) !important;
      background: var(--bg-surface) !important;
      padding: 6px 4px !important;
    }

    body.mode-mobile #btn-directory-add-contact,
    body.mode-mobile #btn-help-guide,
    body.mode-mobile #btn-sound-toggle {
      display: none !important;
    }

    body.mode-mobile .view-mode-toggle {
      transform: scale(0.92);
      transform-origin: right center;
    }`;

if (html.includes(targetModeMobileOld)) {
  html = html.replace(targetModeMobileOld, targetModeMobileNew);
  console.log('1. [✓] Enhanced body.mode-mobile simulator styles with responsive flexbox & height calculation');
} else {
  console.warn('1. [!] targetModeMobileOld not found directly');
}

// 2. Enhance @media (max-width: 768px) block
const media768Old = `    /* Clear View & Mobile Viewport Constraints */
    @media (max-width: 768px) {
      body {
        padding: 0 !important;
      }
      .app-viewport {
        width: 100% !important;
        min-height: 100vh !important;
        max-height: none !important;
        border-radius: 0 !important;
        border: none !important;
        box-shadow: none !important;
      }
      .sidebar {
        display: none !important;
      }
      .mobile-bottom-nav {
        display: grid !important;
        position: fixed !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        z-index: 1000 !important;
        padding-bottom: max(6px, env(safe-area-inset-bottom)) !important;
        background: var(--bg-surface) !important;
        border-top: 1px solid var(--border-color) !important;
      }
      .content-container {
        padding: 12px 14px 88px !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
      }
      .app-layout {
        grid-template-columns: 1fr !important;
      }
      .top-header {
        height: 54px !important;
        padding: 6px 12px !important;
        gap: 8px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }`;

const media768New = `    /* Clear View & Responsive Mobile Viewport Constraints */
    @media (max-width: 768px) {
      html, body {
        width: 100% !important;
        min-height: 100vh !important;
        min-height: 100dvh !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow-x: hidden !important;
      }
      body, body.mode-mobile {
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
        background: var(--bg-app) !important;
      }
      .app-viewport, body.mode-mobile .app-viewport {
        width: 100% !important;
        max-width: 100% !important;
        min-height: 100vh !important;
        min-height: 100dvh !important;
        height: 100vh !important;
        height: 100dvh !important;
        max-height: none !important;
        border-radius: 0 !important;
        border: none !important;
        box-shadow: none !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        margin: 0 !important;
      }
      .mobile-phone-notch {
        display: none !important; /* Never show fake phone notch on actual mobile screen */
      }
      .sidebar {
        display: none !important;
      }
      .dashboard-tabs-bar {
        display: none !important; /* Hide desktop tab ribbon on mobile devices */
      }
      .app-layout {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        height: auto !important;
        overflow: hidden !important;
        grid-template-columns: 1fr !important;
      }
      .main-workspace {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        height: 100% !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
      }
      .mobile-bottom-nav {
        flex: 0 0 auto !important;
        display: grid !important;
        position: relative !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        z-index: 1000 !important;
        width: 100% !important;
        padding: 6px 4px max(8px, env(safe-area-inset-bottom)) !important;
        background: var(--bg-surface) !important;
        border-top: 1px solid var(--border-color) !important;
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.12) !important;
      }
      .content-container {
        padding: 12px 14px 24px !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
        flex: 1 0 auto !important;
      }
      .top-header {
        height: 52px !important;
        padding: 6px 12px !important;
        gap: 8px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        box-sizing: border-box !important;
        flex-shrink: 0 !important;
        position: sticky !important;
        top: 0 !important;
        z-index: 30 !important;
      }`;

if (html.includes(media768Old)) {
  html = html.replace(media768Old, media768New);
  console.log('2. [✓] Enhanced @media (max-width: 768px) with edge-to-edge full screen support & 100dvh');
} else {
  console.warn('2. [!] media768Old not found directly');
}

// 3. Update body.mode-mobile .content-container padding-bottom from 88px to 24px
html = html.replace(
  'body.mode-mobile .content-container {\n      padding-bottom: 88px !important;',
  'body.mode-mobile .content-container {\n      padding: 12px 14px 24px !important;\n      flex: 1 0 auto;'
);
console.log('3. [✓] Adjusted body.mode-mobile .content-container padding');

// 4. Update @media (max-width: 768px) button visibility in header-right
const oldHeaderRightActions = `      .icon-action-btn {
        width: 34px !important;
        height: 34px !important;
        border-radius: var(--radius-md) !important;
        flex-shrink: 0 !important;
      }`;

const newHeaderRightActions = `      .icon-action-btn {
        width: 34px !important;
        height: 34px !important;
        border-radius: var(--radius-md) !important;
        flex-shrink: 0 !important;
      }
      #btn-directory-add-contact,
      #btn-help-guide,
      #btn-sound-toggle {
        display: none !important;
      }`;

if (html.includes(oldHeaderRightActions)) {
  html = html.replace(oldHeaderRightActions, newHeaderRightActions);
  console.log('4. [✓] Cleaned up mobile header buttons to prevent header overflow');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html successfully updated! Length:', html.length);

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
    console.log(`  ✓ Script block ${count} passed compilation`);
  } catch(err) {
    console.error(`  ✗ Script compilation failed on block ${count}:`, err.message);
    process.exit(1);
  }
}

console.log('>>> ALL SCRIPT CHECKS PASSED <<<');
