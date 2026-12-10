const fs = require('fs');
const http = require('http');
const db = require('../db.js').db;
const vm = require('vm');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log('  PASS: ' + message);
    passed++;
  } else {
    console.error('  FAIL: ' + message);
    failed++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('MENTOR MATCH, BUSINESS PITCH & AUTO-MATCH TEST SUITE');
  console.log('====================================================\n');

  // 1. Verify HTML Structure in index.html
  console.log('[1] Verifying HTML Structure & 6 Tabs in index.html:');
  const html = fs.readFileSync('index.html', 'utf8');

  assert(html.includes('id="view-mentor-match"'), 'Mentor Match section exists');
  assert(html.includes('data-mentor-tab="pitches"'), 'Tab 1: Business Pitches pill exists');
  assert(html.includes('data-mentor-tab="automatch"'), 'Tab 2: Automatic Matcher pill exists');
  assert(html.includes('data-mentor-tab="mentors"'), 'Tab 3: Senior Mentors pill exists');
  assert(html.includes('data-mentor-tab="tracker"'), 'Tab 4: Milestone Tracker pill exists');
  assert(html.includes('data-mentor-tab="reports"'), 'Tab 5: Sprint Reports pill exists');
  assert(html.includes('data-mentor-tab="applications"'), 'Tab 6: Match Requests pill exists');

  assert(html.includes('id="btn-open-automatch-tab"'), 'Header Auto-Match Mentors button exists');
  assert(html.includes('id="btn-open-submit-idea"'), 'Header Pitch Your Business button exists');

  // Subviews in HTML
  assert(html.includes('id="mentor-subview-ideas"'), 'Subview container #mentor-subview-ideas exists');
  assert(html.includes('id="mentor-subview-automatch"'), 'Subview container #mentor-subview-automatch exists');
  assert(html.includes('id="mentor-subview-mentors"'), 'Subview container #mentor-subview-mentors exists');
  assert(html.includes('id="mentor-subview-tracker"'), 'Subview container #mentor-subview-tracker exists');
  assert(html.includes('id="mentor-subview-reports"'), 'Subview container #mentor-subview-reports exists');
  assert(html.includes('id="mentor-subview-applications"'), 'Subview container #mentor-subview-applications exists');

  // Modal Submit Pitch
  assert(html.includes('id="modal-submit-idea"'), 'Submit Pitch modal exists');
  assert(html.includes('id="idea-input-problem"'), 'Pitch form has Problem Statement field');
  assert(html.includes('id="idea-input-solution"'), 'Pitch form has Solution & Advantage field');
  assert(html.includes('id="idea-input-traction"'), 'Pitch form has Traction & Metrics field');
  assert(html.includes('id="idea-input-video"'), 'Pitch form has Pitch Video URL field');
  assert(html.includes('id="idea-input-funding"'), 'Pitch form has Capital Ask field');

  // JS Engine & Senior Mentors Pool
  assert(html.includes('const SENIOR_MENTORS_POOL = ['), 'SENIOR_MENTORS_POOL constant defined');
  assert(html.includes('function renderMentorAutoMatch('), 'renderMentorAutoMatch controller defined');
  assert(html.includes('function renderSeniorMentors('), 'renderSeniorMentors controller defined');
  assert(html.includes('data-auto-match-for'), 'Pitch cards wired with data-auto-match-for');
  assert(html.includes('data-auto-request-mentor'), 'Auto-matcher wired with data-auto-request-mentor');
  assert(html.includes('data-book-pitch-review'), 'Auto-matcher wired with data-book-pitch-review');

  // 2. Syntax Validation of Script in index.html
  console.log('\n[2] Verifying JavaScript Script Syntax:');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
  assert(scriptMatch !== null, 'Found inline script tag in index.html');
  try {
    new vm.Script(scriptMatch[1]);
    assert(true, 'Full client script VM parses with 0 syntax errors');
  } catch(err) {
    assert(false, 'Script syntax error: ' + err.message);
  }

  // 3. Database Schema & Data Verification
  console.log('\n[3] Verifying SQLite Database Schema & Seed Data:');
  const cols = db.prepare("PRAGMA table_info(mentor_projects)").all();
  const colNames = cols.map(c => c.name);
  assert(colNames.includes('problem_statement'), 'Column problem_statement exists in mentor_projects');
  assert(colNames.includes('solution_statement'), 'Column solution_statement exists in mentor_projects');
  assert(colNames.includes('traction_metric'), 'Column traction_metric exists in mentor_projects');
  assert(colNames.includes('pitch_video_url'), 'Column pitch_video_url exists in mentor_projects');

  const rows = db.prepare('SELECT id, title, problem_statement, solution_statement, traction_metric, pitch_video_url FROM mentor_projects').all();
  assert(rows.length >= 4, `At least 4 ventures in database (found: ${rows.length})`);
  const greenledger = rows.find(r => r.id === 'proj-greenledger');
  assert(greenledger && greenledger.traction_metric && greenledger.traction_metric.includes('$36k ARR'), 'GreenLedger has rich traction metrics');
  assert(greenledger && greenledger.problem_statement && greenledger.problem_statement.includes('CSRD'), 'GreenLedger has problem statement');

  // 4. Test Live Server Endpoints
  console.log('\n[4] Testing Live REST API Endpoints:');

  // Login first
  const loginRes = await new Promise((resolve) => {
    const req = http.request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    req.write(JSON.stringify({ email: 'admin@sen.hub', password: 'password123' }));
    req.end();
  });

  assert(loginRes && loginRes.token, 'Authenticated successfully with admin@sen.hub');
  const token = loginRes.token;

  // Test GET /api/mentor-projects
  const getProjectsRes = await new Promise((resolve) => {
    http.get('http://localhost:3000/api/mentor-projects', {
      headers: { 'Authorization': 'Bearer ' + token }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
  });

  assert(Array.isArray(getProjectsRes) && getProjectsRes.length >= 4, 'GET /api/mentor-projects returns projects array');
  const testP = getProjectsRes.find(p => p.id === 'proj-novahealth');
  assert(testP && testP.problemStatement && testP.problemStatement.includes('Primary care physicians'), 'GET returns mapped problemStatement');
  assert(testP && testP.tractionMetric && testP.tractionMetric.includes('99.2%'), 'GET returns mapped tractionMetric');
  assert(testP && testP.pitchVideoUrl && testP.pitchVideoUrl.includes('novahealth.ai'), 'GET returns mapped pitchVideoUrl');

  // Test POST /api/mentor-projects (Submit new business pitch)
  const newPitchPayload = {
    title: 'AeroPulse Drone Delivery ' + Date.now(),
    founderName: 'Amina Osei',
    founderRole: 'Founder & Head of Flight Systems',
    founderEmail: 'amina@aeropulse.africa',
    category: 'ClimateTech & ESG',
    stage: 'Early Traction',
    summary: 'Autonomous solar-powered drone network delivering critical medical supplies across off-grid health clinics.',
    problemStatement: 'Remote district clinics wait 48-72 hours for blood cold-chain deliveries due to road washouts and unpaved mountain passes.',
    solutionStatement: 'Vertical takeoff autonomous long-range drones equipped with temperature-regulated smart pods and automated launch catapults.',
    tractionMetric: '320 autonomous flights | 4 regional hospital contracts | 99.8% on-time delivery rate',
    targetMarket: 'Ministries of health & remote clinic networks',
    fundingStatus: 'Seed ($600k Target)',
    mentorshipNeeds: 'Civil Aviation Regulatory Clearances, Fleet Maintenance SLAs, Enterprise SaaS B2B Contracts',
    deckUrl: 'https://aeropulse.africa/pitch-deck',
    pitchVideoUrl: 'https://aeropulse.africa/flight-demo'
  };

  const createPitchRes = await new Promise((resolve) => {
    const req = http.request('http://localhost:3000/api/mentor-projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(d) }));
    });
    req.write(JSON.stringify(newPitchPayload));
    req.end();
  });

  assert(createPitchRes.status === 201 && createPitchRes.data.id, 'POST /api/mentor-projects successfully created new business pitch');

  // Verify created pitch in SQLite
  const savedPitch = db.prepare('SELECT * FROM mentor_projects WHERE id = ?').get(createPitchRes.data.id);
  assert(savedPitch !== undefined, 'Created pitch found in SQLite mentor_projects table');
  assert(savedPitch && savedPitch.problem_statement === newPitchPayload.problemStatement, 'problem_statement stored correctly in DB');
  assert(savedPitch && savedPitch.solution_statement === newPitchPayload.solutionStatement, 'solution_statement stored correctly in DB');
  assert(savedPitch && savedPitch.traction_metric === newPitchPayload.tractionMetric, 'traction_metric stored correctly in DB');
  assert(savedPitch && savedPitch.pitch_video_url === newPitchPayload.pitchVideoUrl, 'pitch_video_url stored correctly in DB');

  // Clean up created test pitch
  db.prepare('DELETE FROM mentor_projects WHERE id = ?').run(createPitchRes.data.id);
  db.prepare('DELETE FROM project_milestones WHERE project_id = ?').run(createPitchRes.data.id);

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
