const fs = require('fs');
const vm = require('vm');

console.log('=== COMPREHENSIVE SEN HUB VALIDATOR ===');
const html = fs.readFileSync('index.html', 'utf8');

// 1. Tag Nesting
const voidTags = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);
const tagRegex = /<\/?([a-z0-9-]+)(?:\s+[^>]*)?>/gi;
const stack = [];
let match;
let tagErrors = 0;

while ((match = tagRegex.exec(html)) !== null) {
  const full = match[0];
  const tag = match[1].toLowerCase();
  const isClosing = full.startsWith('</');
  const isSelfClosing = full.endsWith('/>') || voidTags.has(tag);
  if (isSelfClosing) continue;

  if (isClosing) {
    if (stack.length === 0) {
      console.error(`Tag error: unexpected closing </${tag}> at ${match.index}`);
      tagErrors++;
      continue;
    }
    const last = stack.pop();
    if (last.tag !== tag) {
      console.error(`Tag mismatch: expected </${last.tag}>, found </${tag}> at ${match.index}`);
      tagErrors++;
    }
  } else {
    stack.push({ tag, index: match.index });
  }
}

if (tagErrors === 0 && stack.length === 0) {
  console.log('✓ HTML Structure: 100% Balanced with ZERO tag mismatches');
} else {
  console.error(`✗ HTML Structure FAILED: ${tagErrors} errors, ${stack.length} unclosed tags`);
}

// 2. CSS Syntax
const styleStart = html.indexOf('<style>');
const styleEnd = html.indexOf('</style>');
const css = html.slice(styleStart + 7, styleEnd);
let cleanCss = css.replace(/\/\*[\s\S]*?\*\//g, '');
cleanCss = cleanCss.replace(/'[^']*'/g, "''").replace(/"[^"]*"/g, '""');

let cssDepth = 0;
let cssErrors = 0;
for (let i = 0; i < cleanCss.length; i++) {
  if (cleanCss[i] === '{') cssDepth++;
  else if (cleanCss[i] === '}') {
    cssDepth--;
    if (cssDepth < 0) {
      cssErrors++;
      cssDepth = 0;
    }
  }
}

if (cssDepth === 0 && cssErrors === 0) {
  console.log('✓ CSS Structure: 100% Balanced with ZERO brace mismatches');
} else {
  console.error(`✗ CSS Structure FAILED: ${cssErrors} errors, depth=${cssDepth}`);
}

// 3. JS Syntax
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let scriptIdx = 0;
let jsErrors = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  scriptIdx++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log(`✓ JavaScript Engine: Script block ${scriptIdx} passed compilation (${code.length.toLocaleString()} bytes)`);
  } catch(err) {
    console.error(`✗ JavaScript Compilation FAILED on block ${scriptIdx}:`, err.message);
    jsErrors++;
  }
}

// 4. Views Checklist
const expectedViews = [
  'view-overview',
  'view-directory',
  'view-brands',
  'view-contracts',
  'view-discussions',
  'view-marketplace',
  'view-registration',
  'view-mentor-match',
  'view-internships',
  'view-vc-match',
  'view-calendar',
  'view-analytics',
  'view-settings'
];

let missingViews = 0;
expectedViews.forEach(v => {
  if (html.includes(`id="${v}"`)) {
    console.log(`  ✓ View [${v}] exists`);
  } else {
    console.error(`  ✗ View [${v}] MISSING!`);
    missingViews++;
  }
});

// Confirm view-meetings is completely removed
let unexpectedViews = 0;
if (html.includes('id="view-meetings"')) {
  console.error('  ✗ Unexpected: view-meetings still exists in DOM!');
  unexpectedViews++;
} else {
  console.log('  ✓ Verified: view-meetings is completely removed');
}

// 5. Viewport Controls
console.log('5. Viewport Controls:');
console.log('  #btn-mode-desktop exists:', html.includes('id="btn-mode-desktop"'));
console.log('  #btn-mode-mobile exists:', html.includes('id="btn-mode-mobile"'));
console.log('  mode-mobile class CSS exists:', html.includes('body.mode-mobile'));

// 6. Navigation Elements
console.log('6. Navigation:');
console.log('  .mobile-bottom-nav exists:', html.includes('class="mobile-bottom-nav"'));
console.log('  .d-tabs-nav-strip exists:', html.includes('class="d-tabs-nav-strip"'));
console.log('  .sidebar exists:', html.includes('class="sidebar"'));
console.log('  Meetings ribbon tab removed:', !html.includes('data-view="meetings"'));

// 7. Video Modals & Popups Removed
console.log('7. Video Conference Component Cleanup:');
const zoomResiduals = [
  'modal-zoom-join',
  'modal-zoom-schedule',
  'zoom-meeting-room',
  'zoom-pip-widget'
];
let residualCount = 0;
zoomResiduals.forEach(id => {
  const found = html.includes(`id="${id}"`);
  if (found) {
    console.error(`  ✗ Residual found: #${id}`);
    residualCount++;
  } else {
    console.log(`  ✓ #${id} cleanly removed`);
  }
});

if (tagErrors === 0 && cssDepth === 0 && jsErrors === 0 && missingViews === 0 && unexpectedViews === 0 && residualCount === 0) {
  console.log('\n>>> SUCCESS: ALL VALIDATION CHECKS PASSED WITH 100% HEALTH! <<<');
} else {
  console.error('\n>>> SOME CHECKS FAILED! <<<');
  process.exit(1);
}
