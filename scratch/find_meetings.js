const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// 1. Sidebar Nav button
const sideIdx = html.indexOf('data-view="meetings"');
console.log('Sidebar Button:');
console.log(html.slice(sideIdx - 50, sideIdx + 500));

// 2. Ribbon button
const ribbonIdx = html.indexOf('data-view="meetings"', sideIdx + 20);
console.log('\nRibbon Button:');
console.log(html.slice(ribbonIdx - 50, ribbonIdx + 500));

// 3. Hub grid card
const hubIdx = html.indexOf('data-open-grid-tab="meetings"');
console.log('\nHub Grid Card:');
console.log(html.slice(hubIdx - 80, hubIdx + 600));
