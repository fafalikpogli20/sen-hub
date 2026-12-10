const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('Sidebar has meetings:', html.slice(html.indexOf('class="sidebar-nav"'), html.indexOf('</nav>', html.indexOf('class="sidebar-nav"'))).includes('data-view="meetings"'));
console.log('Ribbon has meetings:', html.slice(html.indexOf('class="dashboard-tabs-bar"'), html.indexOf('</nav>', html.indexOf('class="dashboard-tabs-bar"'))).includes('data-view="meetings"'));
console.log('Hub grid has meetings:', html.includes('data-open-grid-tab="meetings"'));
