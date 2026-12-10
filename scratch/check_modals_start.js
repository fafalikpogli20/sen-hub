const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

for (let i = 26580; i <= 26620; i++) {
  console.log(`${i}: ${lines[i]}`);
}
