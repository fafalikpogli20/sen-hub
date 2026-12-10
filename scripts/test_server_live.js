const http = require('http');

console.log('Testing live server at http://localhost:3000/ ...');
http.get('http://localhost:3000/', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('HTTP Status:', res.statusCode);
    const sideNavIdx = body.indexOf('class="sidebar-nav"');
    const sideNav = body.slice(sideNavIdx, body.indexOf('</nav>', sideNavIdx));
    const ribbonIdx = body.indexOf('class="dashboard-tabs-bar"');
    const ribbon = body.slice(ribbonIdx, body.indexOf('</nav>', ribbonIdx));
    
    console.log('1. Sidebar has video meetings button:', sideNav.includes('data-view="meetings"'));
    console.log('2. Ribbon has video meetings button:', ribbon.includes('data-view="meetings"'));
    console.log('3. Hub grid has video meetings card:', body.includes('data-open-grid-tab="meetings"'));
    console.log('4. view-meetings section exists:', body.includes('id="view-meetings"'));
    console.log('5. Zoom modals exist:', body.includes('id="modal-zoom-join"') || body.includes('id="modal-zoom-schedule"'));
    console.log('6. Zoom PiP widget exists:', body.includes('id="zoom-pip-widget"'));
    console.log('7. Zoom styles exist:', body.includes('--zoom-blue'));
    
    const views = [
      'view-overview', 'view-directory', 'view-brands', 'view-contracts',
      'view-discussions', 'view-marketplace', 'view-registration',
      'view-mentor-match', 'view-calendar', 'view-analytics', 'view-settings'
    ];
    const missingViews = views.filter(v => !body.includes(`id="${v}"`));
    console.log('8. All 11 core views intact:', missingViews.length === 0, missingViews.length ? `Missing: ${missingViews.join(', ')}` : '(All present)');

    const isClean = !sideNav.includes('data-view="meetings"') &&
                    !ribbon.includes('data-view="meetings"') &&
                    !body.includes('data-open-grid-tab="meetings"') &&
                    !body.includes('id="view-meetings"') &&
                    !body.includes('id="modal-zoom-join"') &&
                    !body.includes('id="zoom-pip-widget"') &&
                    !body.includes('--zoom-blue') &&
                    missingViews.length === 0;

    if (isClean && res.statusCode === 200) {
      console.log('\n>>> LIVE SERVER VERIFICATION: 100% CLEAN & VERIFIED! <<<');
    } else {
      console.error('\n>>> LIVE SERVER VERIFICATION FAILED! <<<');
      process.exit(1);
    }
  });
}).on('error', err => {
  console.error('Request failed:', err.message);
  process.exit(1);
});
