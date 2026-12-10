const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('function renderAppointmentsList');
console.log(html.slice(idx + 6500, idx + 7800));
