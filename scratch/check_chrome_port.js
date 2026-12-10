const http = require('http');

http.get('http://127.0.0.1:9222/json/version', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('CHROME 9222 ACTIVE:', data);
  });
}).on('error', (err) => {
  console.log('CHROME 9222 ERROR:', err.message);
});
