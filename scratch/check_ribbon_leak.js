const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('class="d-tab-link" data-view="meetings"');
console.log('Ribbon meeting button index:', idx);
console.log(html.substring(idx - 100, idx + 600));
