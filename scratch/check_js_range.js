const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('--- Checking around line 24260 ---');
for (let i = 24255; i <= 24275; i++) {
  console.log(`${i}: ${lines[i]}`);
}

console.log('--- Finding 31. Modal Triggers ---');
for (let i = 24260; i < lines.length; i++) {
  if (lines[i].includes('// 31. Modal Triggers')) {
    console.log(`// 31. Modal Triggers found at line ${i}`);
    for (let j = i - 15; j <= i + 15; j++) {
      console.log(`${j}: ${lines[j]}`);
    }
    break;
  }
}
