const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="btn-mode-desktop"');
console.log(html.slice(idx - 100, idx + 400));
