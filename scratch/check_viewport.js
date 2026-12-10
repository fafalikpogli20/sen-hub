const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /setViewportMode\([^)]*\)/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const lineNo = html.substring(0, m.index).split('\n').length;
  console.log('Line ' + lineNo + ': ' + m[0]);
  console.log(html.substring(Math.max(0, m.index - 100), Math.min(html.length, m.index + 100)));
  console.log('---');
}
