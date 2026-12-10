const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find all occurrences of "video" or "live"
const regex = /video/gi;
let m;
const occurrences = [];
while ((m = regex.exec(html)) !== null) {
  const start = Math.max(0, m.index - 50);
  const end = Math.min(html.length, m.index + 80);
  occurrences.push({ idx: m.index, snippet: html.slice(start, end).replace(/\n/g, ' ') });
}

console.log('Total occurrences of "video":', occurrences.length);
// Group by context
occurrences.slice(0, 30).forEach(o => console.log(o.idx, o.snippet));
