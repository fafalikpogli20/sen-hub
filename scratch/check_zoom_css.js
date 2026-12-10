const fs = require('fs');
const css = fs.readFileSync('scripts/zoom_styles.css', 'utf8');

// Check every selector in zoom_styles.css
const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('{') && !l.includes('@media') && !l.includes('@keyframes')) {
    console.log((i+1) + ': ' + l.trim());
  }
});
