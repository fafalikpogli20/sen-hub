const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('class="mobile-bottom-nav"');
console.log(html.slice(idx + 500, idx + 1800));
