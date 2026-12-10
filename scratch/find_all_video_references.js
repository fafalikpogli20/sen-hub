const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function findOccurrences(regex, label) {
  let match;
  console.log('=== ' + label + ' ===');
  let count = 0;
  while ((match = regex.exec(html)) !== null) {
    count++;
    const line = html.slice(0, match.index).split('\n').length;
    console.log(`[${count}] Line ${line}: ${match[0].slice(0, 100)}`);
  }
  console.log('Total: ' + count + '\n');
}

findOccurrences(/view-meetings/g, 'view-meetings');
findOccurrences(/data-view=["']meetings["']/g, 'data-view=meetings');
findOccurrences(/modal-zoom/g, 'modal-zoom');
findOccurrences(/zoom-pip/g, 'zoom-pip');
findOccurrences(/renderMeetingsView/g, 'renderMeetingsView');
findOccurrences(/data-join-video-meeting/g, 'data-join-video-meeting');
findOccurrences(/badge-meetings-count/g, 'badge-meetings-count');
findOccurrences(/top-badge-meetings/g, 'top-badge-meetings');
findOccurrences(/hub-badge-meetings/g, 'hub-badge-meetings');
findOccurrences(/data-open-grid-tab=["']meetings["']/g, 'data-open-grid-tab=meetings');
findOccurrences(/SEN MEET & VIDEO CONFERENCES/gi, 'SEN MEET & VIDEO CONFERENCES');
