const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
console.log('=== Next 500 chars after nav button ===');
console.log(html.substring(187400, 188500));
