const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('--- Checking around line 24835 ---');
for (let i = 24830; i <= 24850; i++) {
  console.log(`${i}: ${lines[i]}`);
}

console.log('--- Checking where </body> is ---');
for (let i = lines.length - 1; i >= 0; i--) {
  if (lines[i].includes('</body>')) {
    console.log(`</body> found at line ${i}`);
    for (let j = i - 25; j <= i + 5; j++) {
      console.log(`${j}: ${lines[j]}`);
    }
    break;
  }
}
