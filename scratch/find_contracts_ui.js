const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const lines = html.split('\n');
lines.forEach((l, i) => {
  if (l.includes('id="view-contracts"') || l.includes('function renderContractsView') || l.includes('rfp-card') || l.includes('contract-card')) {
    console.log(`Line ${i + 1}: ${l.trim().slice(0, 100)}`);
  }
});
