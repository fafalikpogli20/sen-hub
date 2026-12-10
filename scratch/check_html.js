const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('=== Checking occurrences of data-view="calendar" ===');
let idx = 0;
while ((idx = html.indexOf('data-view="calendar"', idx)) !== -1) {
  console.log('Found at char ' + idx + ':');
  console.log(html.substring(Math.max(0, idx - 50), idx + 250));
  console.log('----------------------------------------------------');
  idx += 20;
}
