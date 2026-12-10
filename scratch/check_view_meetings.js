const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('--- Start of view-meetings ---');
for (let i = 9230; i <= 9245; i++) {
  console.log(`${i}: ${lines[i]}`);
}

console.log('--- Finding end of view-meetings ---');
for (let i = 9235; i < 11000; i++) {
  if (lines[i].includes('id="view-registration"')) {
    console.log(`view-registration found at line ${i}`);
    for (let j = i - 10; j <= i + 5; j++) {
      console.log(`${j}: ${lines[j]}`);
    }
    break;
  }
}
