const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('CSS Section around line 6338:');
for (let i = 6335; i <= 6345; i++) {
  console.log(`${i}: ${lines[i]}`);
}

console.log('--- Checking where </style> is ---');
for (let i = lines.length - 1; i >= 0; i--) {
  if (lines[i].includes('</style>')) {
    console.log(`</style> found at line ${i}`);
    for (let j = i - 15; j <= i + 5; j++) {
      console.log(`${j}: ${lines[j]}`);
    }
    break;
  }
}
