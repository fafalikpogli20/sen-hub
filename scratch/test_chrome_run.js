const { spawnSync } = require('child_process');
const res = spawnSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--version'], { encoding: 'utf8' });
console.log('Status:', res.status, 'Stdout:', res.stdout, 'Stderr:', res.stderr);
