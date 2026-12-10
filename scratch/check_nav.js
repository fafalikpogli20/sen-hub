const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('data-open-grid-tab="marketplace"');
const end = html.indexOf('</div>\n              </div>', idx);
console.log(html.slice(idx, end + 30));
