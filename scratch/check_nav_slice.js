const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
console.log('=== Nav Button slice ===');
console.log(html.substring(186700, 187600));

console.log('=== Ribbon Button slice ===');
console.log(html.substring(204900, 205800));
