const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

for (let i = 14540; i <= 14580; i++) {
  console.log(`${i}: ${lines[i]}`);
}
