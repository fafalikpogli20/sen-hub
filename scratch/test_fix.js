const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('// 6. Viewport Mode');
console.log(html.slice(idx, idx + 400));
