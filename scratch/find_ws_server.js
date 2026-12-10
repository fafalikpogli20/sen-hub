const fs = require('fs');
const code = fs.readFileSync('server.js', 'utf8');

const lines = code.split('\n');
lines.forEach((l, i) => {
  if (l.includes('ws-ticket') || l.includes('wss.on(') || l.includes('ws_tickets')) {
    console.log(`Line ${i + 1}: ${l.trim().slice(0, 100)}`);
  }
});
