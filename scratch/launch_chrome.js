const { spawn } = require('child_process');
const fs = require('fs');

console.log('Spawning Chrome...');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const args = [
  '--remote-debugging-port=9222',
  '--remote-allow-origins=*',
  'http://localhost:3000'
];

const child = spawn(chromePath, args, {
  detached: true,
  stdio: 'ignore'
});

child.unref();
console.log('Chrome process spawned with PID:', child.pid);
