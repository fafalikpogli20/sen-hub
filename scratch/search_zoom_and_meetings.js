const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const lines = html.split('\n');
console.log('Searching for "zoom" (case-insensitive):');
lines.forEach((l, idx) => {
  if (/zoom/i.test(l)) {
    console.log(`Line ${idx + 1}: ${l.slice(0, 80).trim()}`);
  }
});

console.log('\nSearching for "meetings" (exact word):');
lines.forEach((l, idx) => {
  if (/\bmeetings\b/i.test(l)) {
    console.log(`Line ${idx + 1}: ${l.slice(0, 80).trim()}`);
  }
});
