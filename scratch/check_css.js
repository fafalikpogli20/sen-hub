const fs = require('fs');
const css = fs.readFileSync('scripts/zoom_styles.css', 'utf8');

const rootMatch = css.match(/:root\s*\{[^}]+\}/);
console.log(rootMatch ? rootMatch[0] : 'no root found');
