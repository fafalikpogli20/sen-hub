const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

for (let i = 14600; i <= 14650; i++) {
  console.log(`${i}: ${lines[i]}`);
}
