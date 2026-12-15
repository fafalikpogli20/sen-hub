// scripts/upgrade_calendar_reminders_secretary.js
// Adds Calendar Reminders + "My Secretary" AI Calendar Agent directly onto #view-calendar in index.html
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// 1. Inject CSS before </style>
const CSS_MARKER = '/* === CALENDAR REMINDERS & MY SECRETARY AI AGENT === */';
const cssBlock = `
    ${CSS_MARKER}
    .cal-due-reminders-bar {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 11px 16px;
      margin-bottom: 14px;
      border-radius: var(--radius-md);
      border: 1.5px solid rgba(245, 158, 11, 0.45);
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.14), rgba(217, 119, 6, 0.05));
    }
    .cal-due-reminders-bar.has-due {
      display: flex;
    }
    .my-secretary-panel {
      margin-bottom: 16px;
      border-radius: var(--radius-lg, 16px);
      border: 1.5px solid rgba(15, 118, 110, 0.32);
      background: var(--bg-surface);
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
      overflow: hidden;
    }
    .my-secretary-panel.is-collapsed .sec-panel-body {
      display: none;
    }
    .sec-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 18px;
      background: linear-gradient(135deg, rgba(16, 42, 67, 0.96), rgba(15, 118, 110, 0.92));
      color: #fff;
    }
    .sec-avatar-orb {
      width: 42px;
      height: 42px;
      border-radius: 13px;
      background: linear-gradient(135deg, #10b981, #06b6d4);
      display: grid;
      place-items: center;
      font-size: 1.3rem;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
      flex-shrink: 0;
    }
    .sec-online-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.28);
      display: inline-block;
    }
    .sec-tabs-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .sec-tab-pill {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.9);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .sec-tab-pill.active {
      background: #fff;
      color: #0f766e;
      border-color: #fff;
    }
    .sec-panel-body {
      padding: 16px 18px;
      background: var(--bg-surface);
    }
    .sec-chat-feed {
      max-height: 280px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      margin-bottom: 10px;
    }
    .sec-msg-bubble {
      max-width: 88%;
      padding: 10px 13px;
      border-radius: 13px;
      font-size: 0.8rem;
      line-height: 1.5;
      white-space: pre-wrap;
    }
    .sec-msg-bubble.from-secretary {
      align-self: flex-start;
      background: var(--bg-surface);
      border: 1px solid rgba(15, 118, 110, 0.25);
      color: var(--text-main);
    }
    .sec-msg-bubble.from-user {
      align-self: flex-end;
      background: linear-gradient(135deg, #0f766e, #059669);
      color: #fff;
    }
    .sec-quick-prompts {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .sec-quick-chip {
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid rgba(15, 118, 110, 0.28);
      background: rgba(15, 118, 110, 0.08);
      color: var(--teal, #0f766e);
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.15s ease;
    }
    .sec-quick-chip:hover {
      background: rgba(15, 118, 110, 0.18);
      transform: translateY(-1px);
    }
    .sec-open-days-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
      gap: 10px;
    }
    .sec-open-day-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .sec-open-day-card.wide-open {
      border-top: 3px solid #10b981;
    }
    .sec-open-day-card.light-day {
      border-top: 3px solid #f59e0b;
    }
    .sec-slot-btn {
      padding: 4px 8px;
      border-radius: 8px;
      border: 1px solid rgba(16, 185, 129, 0.35);
      background: rgba(16, 185, 129, 0.1);
      color: #047857;
      font-size: 0.7rem;
      font-weight: 800;
      cursor: pointer;
    }
    body.dark-theme .sec-slot-btn {
      color: #6ee7b7;
    }
    .sec-slot-btn:hover {
      background: #059669;
      color: #fff;
      border-color: #059669;
    }
    .sec-reminder-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 10px 13px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-left: 4px solid #f59e0b;
    }
    .sec-reminder-row.prio-urgent { border-left-color: #e11d48; }
    .sec-reminder-row.prio-normal { border-left-color: #0f766e; }
    .sec-reminder-row.is-completed { opacity: 0.6; border-left-color: #10b981; }
    .cal-day-reminder-badge {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 0.6rem;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: 999px;
      background: rgba(245, 158, 11, 0.2);
      color: #b45309;
    }
    body.dark-theme .cal-day-reminder-badge {
      color: #fbbf24;
    }
`;

if (!html.includes(CSS_MARKER)) {
  const styleCloseIdx = html.indexOf('</style>');
  if (styleCloseIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleCloseIdx) + cssBlock + '\n  ' + html.slice(styleCloseIdx);
  console.log('✓ Injected Calendar Reminders & My Secretary CSS');
}

// 2. Enhance Calendar Header buttons, KPI stats, Due Reminders Strip, and My Secretary Panel
const OLD_CAL_ACTIONS = `                  <button class="btn-primary" id="btn-open-new-appointment" type="button" style="background: linear-gradient(135deg, #102A43 0%, #11A896 100%); border: none;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span>Schedule</span>
                  </button>`;

const NEW_CAL_ACTIONS = `                  <button class="btn-secondary" id="btn-open-new-reminder" type="button" style="border-color: rgba(217, 119, 6, 0.45); color: #b45309; font-weight: 800;">
                    <span>🔔 Set Reminder</span>
                  </button>
                  <button class="btn-primary" id="btn-toggle-my-secretary" type="button" style="background: linear-gradient(135deg, #0f766e 0%, #059669 100%); border: none;">
                    <span>👩‍💼 My Secretary AI</span>
                  </button>
                  <button class="btn-primary" id="btn-open-new-appointment" type="button" style="background: linear-gradient(135deg, #102A43 0%, #11A896 100%); border: none;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span>Schedule</span>
                  </button>`;

if (html.includes(OLD_CAL_ACTIONS) && !html.includes('btn-toggle-my-secretary')) {
  html = html.replace(OLD_CAL_ACTIONS, NEW_CAL_ACTIONS);
  console.log('✓ Added Set Reminder & My Secretary AI buttons to Calendar header');
}

const OLD_CAL_KPI = `<span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #10b981;"></span><strong id="kpi-cal-sla-rate">100%</strong> SLA</span>`;
const NEW_CAL_KPI = `<span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #f59e0b;"></span><strong id="kpi-cal-reminders-count">0</strong> Reminders</span>
                  <span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #10b981;"></span><strong id="kpi-cal-sla-rate">100%</strong> SLA</span>`;

if (html.includes(OLD_CAL_KPI) && !html.includes('kpi-cal-reminders-count')) {
  html = html.replace(OLD_CAL_KPI, NEW_CAL_KPI);
  console.log('✓ Added Reminders KPI stat chip');
}

// Insert Due Reminders Alert Bar & My Secretary AI Panel right before Slim Quick-Book Partner Strip
const QUICK_RIBBON_ANCHOR = '            <!-- Slim Quick-Book Partner Strip -->';
const SECRETARY_PANEL_MARKER = '<!-- MY SECRETARY AI CALENDAR AGENT PANEL -->';
const secretaryPanelHtml = `            <!-- Due / Active Calendar Reminders Live Alert Strip -->
            <div class="cal-due-reminders-bar" id="cal-due-reminders-bar">
              <!-- Populated dynamically -->
            </div>

            ${SECRETARY_PANEL_MARKER}
            <div class="my-secretary-panel" id="my-secretary-panel">
              <div class="sec-panel-header">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div class="sec-avatar-orb">👩‍💼</div>
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                      <strong style="font-size: 1rem; letter-spacing: -0.01em;">My Secretary</strong>
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 0.66rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.22); color: #a7f3d0;">
                        <span class="sec-online-dot"></span> AI CALENDAR AGENT
                      </span>
                    </div>
                    <span id="sec-header-status-line" style="font-size: 0.74rem; color: rgba(255,255,255,0.78);">Ready to set reminders, book appointments &amp; suggest open business days.</span>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <div class="sec-tabs-row">
                    <button type="button" class="sec-tab-pill active" data-sec-tab="chat">💬 Ask Secretary</button>
                    <button type="button" class="sec-tab-pill" data-sec-tab="open-days">🟢 Open Days (<span id="sec-tab-open-count">0</span>)</button>
                    <button type="button" class="sec-tab-pill" data-sec-tab="reminders">🔔 Reminders (<span id="sec-tab-rem-count">0</span>)</button>
                  </div>
                  <button type="button" id="btn-sec-collapse" style="border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #fff; border-radius: 8px; padding: 5px 9px; font-size: 0.72rem; font-weight: 700; cursor: pointer;">▾ Minimize</button>
                </div>
              </div>

              <div class="sec-panel-body">
                <!-- Sub-Tab 1: Conversational Command Center -->
                <div id="sec-pane-chat">
                  <div class="sec-chat-feed" id="sec-chat-feed">
                    <div class="sec-msg-bubble from-secretary">Loading My Secretary AI Calendar Agent...</div>
                  </div>
                  <div class="sec-quick-prompts">
                    <button type="button" class="sec-quick-chip" data-sec-prompt="Suggest my open days over the next 2 weeks">🟢 Suggest Open Days</button>
                    <button type="button" class="sec-quick-chip" data-sec-prompt="Remind me tomorrow at 9:30 AM to review active contract bids">🔔 Remind Me Tomorrow 9:30 AM</button>
                    <button type="button" class="sec-quick-chip" data-sec-prompt="Schedule a partner sync with Elena on my next open day">🤝 Book Meeting on Next Open Day</button>
                    <button type="button" class="sec-quick-chip" data-sec-prompt="Brief my upcoming schedule and reminders">📋 Brief My Schedule</button>
                  </div>
                  <form id="form-my-secretary-chat" style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <input type="text" id="input-my-secretary-chat" class="form-control" autocomplete="off" placeholder='Tell My Secretary: "Remind me Friday at 10 AM to file ORC return" or "Schedule RFP call with Kwame next Tuesday at 2 PM"...' style="flex: 1 1 260px; height: 40px; font-size: 0.82rem;" />
                    <button type="submit" class="btn-primary" id="btn-send-secretary" style="background: linear-gradient(135deg, #0f766e, #059669); border: none; padding: 0 16px; height: 40px;">✨ Send</button>
                    <button type="button" class="btn-secondary" id="btn-clear-secretary" title="Start fresh chat" style="height: 40px; padding: 0 11px; font-size: 0.76rem;">🔄</button>
                  </form>
                </div>

                <!-- Sub-Tab 2: Suggested Open Business Days -->
                <div id="sec-pane-open-days" style="display: none;">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
                    <div>
                      <strong style="font-size: 0.88rem; color: var(--text-main);">🟢 Recommended Open Business Days (Next 14 Days)</strong>
                      <div style="font-size: 0.73rem; color: var(--text-muted);">My Secretary analyzed your existing meetings to surface conflict-free slots. Click any time slot to book immediately with an auto-reminder.</div>
                    </div>
                    <button type="button" class="btn-secondary" id="btn-sec-refresh-open-days" style="padding: 5px 10px; font-size: 0.72rem;">↻ Refresh Slots</button>
                  </div>
                  <div class="sec-open-days-grid" id="sec-open-days-grid">
                    <!-- Rendered dynamically -->
                  </div>
                </div>

                <!-- Sub-Tab 3: Calendar Reminders Manager -->
                <div id="sec-pane-reminders" style="display: none;">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
                    <div>
                      <strong style="font-size: 0.88rem; color: var(--text-main);">🔔 Your Calendar Reminders</strong>
                      <div style="font-size: 0.73rem; color: var(--text-muted);">Manual reminders and automatic reminders set by My Secretary.</div>
                    </div>
                    <button type="button" class="btn-primary" id="btn-sec-add-reminder-inline" style="padding: 6px 12px; font-size: 0.74rem; background: linear-gradient(135deg, #d97706, #b45309); border: none;">+ New Reminder</button>
                  </div>
                  <div id="sec-reminders-list" style="display: flex; flex-direction: column; gap: 8px; max-height: 310px; overflow-y: auto;">
                    <!-- Rendered dynamically -->
                  </div>
                </div>
              </div>
            </div>

`;

if (!html.includes(SECRETARY_PANEL_MARKER)) {
  const idx = html.indexOf(QUICK_RIBBON_ANCHOR);
  if (idx === -1) throw new Error('Could not find Quick-Book Partner Strip anchor');
  html = html.slice(0, idx) + secretaryPanelHtml + html.slice(idx);
  console.log('✓ Injected Due Reminders Bar & My Secretary AI Panel into #view-calendar');
}

// 3. Add Automatic Reminder selector to #modal-new-appointment & wire reminderMinutes in submit handler
const OLD_APT_LOCATION = `          <div class="form-group">
            <label>Meeting Location / Virtual Room</label>
            <input class="form-control" id="apt-input-location" type="text" placeholder="e.g. Virtual Deal Studio (Room #2) or Metro Center HQ" value="Virtual Deal Studio (Room #2)" />
          </div>`;

const NEW_APT_LOCATION = `          <div style="display: grid; grid-template-columns: 1.35fr 1fr; gap: 14px;">
            <div class="form-group">
              <label>Meeting Location / Virtual Room</label>
              <input class="form-control" id="apt-input-location" type="text" placeholder="e.g. Virtual Deal Studio (Room #2) or Metro Center HQ" value="Virtual Deal Studio (Room #2)" />
            </div>
            <div class="form-group">
              <label>🔔 Calendar Reminder Alert</label>
              <select class="form-control" id="apt-input-reminder">
                <option value="30" selected>30 minutes before (Recommended)</option>
                <option value="15">15 minutes before</option>
                <option value="60">1 hour before</option>
                <option value="1440">1 day before</option>
                <option value="0">No reminder</option>
              </select>
            </div>
          </div>`;

if (html.includes(OLD_APT_LOCATION) && !html.includes('apt-input-reminder')) {
  html = html.replace(OLD_APT_LOCATION, NEW_APT_LOCATION);
  console.log('✓ Added Calendar Reminder Alert selector to #modal-new-appointment');
}

const OLD_APT_SUBMIT_LINE = `          const location = document.getElementById("apt-input-location").value.trim();`;
const NEW_APT_SUBMIT_LINE = `          const location = document.getElementById("apt-input-location").value.trim();
          const reminderMinutes = Number(document.getElementById("apt-input-reminder")?.value ?? 30);`;

if (html.includes(OLD_APT_SUBMIT_LINE) && !html.includes('apt-input-reminder")?.value')) {
  html = html.replace(OLD_APT_SUBMIT_LINE, NEW_APT_SUBMIT_LINE);
  html = html.replace(
    `            syncedFromPartner: false,`,
    `            syncedFromPartner: false,\n            reminderMinutes,`
  );
  html = html.replace(
    `          api.createCalendarAppointment(newApt).catch(() => {});`,
    `          api.createCalendarAppointment(newApt).then(() => { if (typeof window.refreshCalendarSecretary === "function") window.refreshCalendarSecretary(); }).catch(() => {});`
  );
  console.log('✓ Wired reminderMinutes into New Appointment creation');
}

// 4. Show Reminder badge on Monthly Calendar Grid day cells
const OLD_DAY_CELL_TOP = `            <div class="calendar-day-top">
              <span class="calendar-day-num">\${day}</span>
              <button type="button" class="cal-day-quick-add" data-quick-book-date="\${dateStr}" title="Schedule appointment on \${dateStr}">+</button>
            </div>`;

const NEW_DAY_CELL_TOP = `            <div class="calendar-day-top">
              <div style="display: inline-flex; align-items: center; gap: 4px;">
                <span class="calendar-day-num">\${day}</span>
                \${((state.calendarReminders || []).filter(r => r.reminderDate === dateStr && r.status !== 'completed').length > 0) ? \`<span class="cal-day-reminder-badge" title="Active reminder on \${dateStr}">🔔\${(state.calendarReminders || []).filter(r => r.reminderDate === dateStr && r.status !== 'completed').length}</span>\` : ''}
              </div>
              <button type="button" class="cal-day-quick-add" data-quick-book-date="\${dateStr}" title="Schedule appointment on \${dateStr}">+</button>
            </div>`;

if (html.includes(OLD_DAY_CELL_TOP) && !html.includes('cal-day-reminder-badge')) {
  html = html.replace(OLD_DAY_CELL_TOP, NEW_DAY_CELL_TOP);
  console.log('✓ Added reminder bell indicators to Monthly Calendar cells');
}

// 5. Add Quick Reminder Bell button on each Appointment card in Agenda List
const OLD_APT_ROW_ACTIONS = `<button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" title="Share invite to chat room" style="padding: 5px 8px; font-size: 0.7rem; color: #0284c7;">📢</button>`;
const NEW_APT_ROW_ACTIONS = `<button class="btn-secondary" data-remind-appointment="\${escapeHtml(a.id)}" type="button" title="Set calendar reminder for this meeting" style="padding: 5px 8px; font-size: 0.7rem; color: #d97706;">🔔</button>
                      <button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" title="Share invite to chat room" style="padding: 5px 8px; font-size: 0.7rem; color: #0284c7;">📢</button>`;

if (html.includes(OLD_APT_ROW_ACTIONS) && !html.includes('data-remind-appointment')) {
  html = html.replace(OLD_APT_ROW_ACTIONS, NEW_APT_ROW_ACTIONS);
  console.log('✓ Added quick Reminder bell action button to Agenda appointments');
}

// 6. Trigger refreshCalendarSecretary() inside renderCalendarView()
const OLD_RENDER_CAL_END = `      renderCalendarMonthGrid();
      renderAppointmentsList();
      renderCalendarPartnerPills();`;

const NEW_RENDER_CAL_END = `      renderCalendarMonthGrid();
      renderAppointmentsList();
      renderCalendarPartnerPills();
      if (typeof window.ensureCalendarSecretaryLoaded === "function") {
        window.ensureCalendarSecretaryLoaded();
      }`;

if (html.includes(OLD_RENDER_CAL_END) && !html.includes('ensureCalendarSecretaryLoaded')) {
  html = html.replace(OLD_RENDER_CAL_END, NEW_RENDER_CAL_END);
  console.log('✓ Hooked My Secretary refresh into renderCalendarView()');
}

// 7. Wire WS handler for calendar_reminder_updated
const WS_CAL_MARKER = '// 3c. Real-time Calendar Reminder & My Secretary Events';
if (!html.includes(WS_CAL_MARKER)) {
  const anchor = '      // 3. Real-time RFP Awarded Event';
  const wsCalBlock = `      ${WS_CAL_MARKER}
      if (packet.type === "calendar_reminder_updated") {
        if (typeof window.refreshCalendarSecretary === "function") {
          window.refreshCalendarSecretary(true);
        }
        return;
      }

      `;
  const idx = html.indexOf(anchor);
  if (idx === -1) throw new Error('Could not find WS anchor');
  html = html.slice(0, idx) + wsCalBlock + html.slice(idx);
  console.log('✓ Wired WS calendar_reminder_updated sync');
}

// 8. Inject #modal-calendar-reminder markup before </body>
const REM_MODAL_MARKER = '<!-- Modal: Set Calendar Reminder -->';
const remModalHtml = `
  ${REM_MODAL_MARKER}
  <div class="modal-backdrop" id="modal-calendar-reminder">
    <div class="modal-card" style="max-width: 500px; width: 94vw;">
      <div class="modal-header">
        <div>
          <h3 style="font-size: 1.06rem; font-weight: 800; margin: 0;">🔔 Set Calendar Reminder</h3>
          <span style="font-size: 0.74rem; color: var(--text-muted);">My Secretary will alert you on your calendar &amp; notification bar</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-calendar-reminder" type="button">&times;</button>
      </div>
      <form id="form-calendar-reminder">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <input type="hidden" id="rem-input-apt-id" />
          <div class="form-group" style="margin: 0;">
            <label>Reminder Title *</label>
            <input type="text" id="rem-input-title" class="form-control" required placeholder="e.g. Follow up on Accra Solar contract verification docs" />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Date *</label>
              <input type="date" id="rem-input-date" class="form-control" required />
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Time *</label>
              <input type="text" id="rem-input-time" class="form-control" value="09:00 AM" required placeholder="e.g. 09:30 AM" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group" style="margin: 0;">
              <label>Priority</label>
              <select id="rem-input-priority" class="form-control">
                <option value="urgent">🔥 Urgent</option>
                <option value="high" selected>🔔 High</option>
                <option value="normal">📌 Normal</option>
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label>Alert Lead Time</label>
              <select id="rem-input-lead" class="form-control">
                <option value="0">At exact time</option>
                <option value="15">15 minutes before</option>
                <option value="30" selected>30 minutes before</option>
                <option value="60">1 hour before</option>
                <option value="1440">1 day before</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label>Notes (Optional)</label>
            <textarea id="rem-input-notes" class="form-control" rows="2" placeholder="Add context, links, or deliverables to remember..."></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modal-calendar-reminder">Cancel</button>
          <button type="submit" class="btn-primary" style="background: linear-gradient(135deg, #d97706, #b45309); border: none;">🔔 Save Reminder</button>
        </div>
      </form>
    </div>
  </div>
`;

if (!html.includes(REM_MODAL_MARKER)) {
  const bodyCloseIdx = html.lastIndexOf('</body>');
  if (bodyCloseIdx === -1) throw new Error('Could not find </body>');
  html = html.slice(0, bodyCloseIdx) + remModalHtml + '\n' + html.slice(bodyCloseIdx);
  console.log('✓ Injected #modal-calendar-reminder markup');
}

// 9. Inject Calendar Reminders + My Secretary AI JS Engine before </script>
const JS_MARKER = '// === CALENDAR REMINDERS & MY SECRETARY AI AGENT ENGINE ===';
const jsEngine = `
    ${JS_MARKER}
    (function () {
      const secState = {
        loaded: false,
        activeTab: "chat",
        reminders: [],
        openDays: [],
        messages: [],
        notifiedReminderIds: new Set()
      };

      function authHdrs(withJson) {
        const h = {};
        if (withJson) h["Content-Type"] = "application/json";
        if (state.authToken) h["Authorization"] = "Bearer " + state.authToken;
        return h;
      }

      function todayYMD() {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      }

      function formatBoldMarkdown(raw) {
        const safe = escapeHtml(String(raw || ""));
        return safe.replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>").replace(/\\*([^*]+)\\*/g, "<em>$1</em>");
      }

      function renderDueRemindersStrip() {
        const bar = document.getElementById("cal-due-reminders-bar");
        if (!bar) return;
        const active = (secState.reminders || []).filter(r => r.status === "active" || r.status === "snoozed");
        const due = active.filter(r => r.isToday || r.isOverdue);

        const kpiEl = document.getElementById("kpi-cal-reminders-count");
        if (kpiEl) kpiEl.textContent = String(active.length);
        const tabRemEl = document.getElementById("sec-tab-rem-count");
        if (tabRemEl) tabRemEl.textContent = String(active.length);

        if (due.length === 0) {
          bar.classList.remove("has-due");
          bar.innerHTML = "";
          return;
        }

        const top = due[0];
        bar.classList.add("has-due");
        bar.innerHTML = \`
          <div style="display: flex; align-items: center; gap: 10px; flex: 1 1 260px;">
            <span style="font-size: 1.2rem;">🔔</span>
            <div>
              <div style="font-size: 0.72rem; font-weight: 800; color: #b45309; text-transform: uppercase;">
                \${top.isOverdue ? '⚠️ Overdue Reminder' : '🔔 Reminder Due Today'} (\${due.length} due)
              </div>
              <div style="font-size: 0.85rem; font-weight: 800; color: var(--text-main);">
                \${escapeHtml(top.title)} <span style="font-weight: 600; color: var(--text-muted);">&bull; \${escapeHtml(top.reminderDate)} at \${escapeHtml(top.reminderTime)}</span>
              </div>
            </div>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button type="button" class="btn-primary" data-rem-complete="\${escapeHtml(top.id)}" style="padding: 5px 10px; font-size: 0.72rem; background: #059669; border: none;">✓ Mark Done</button>
            <button type="button" class="btn-secondary" data-rem-snooze="\${escapeHtml(top.id)}" style="padding: 5px 10px; font-size: 0.72rem;">⏰ Snooze 30m</button>
            <button type="button" class="btn-secondary" id="btn-view-all-due-rems" style="padding: 5px 10px; font-size: 0.72rem;">View All (\${active.length})</button>
          </div>
        \`;

        // Gentle one-time live toast per session for today's urgent/active reminder
        if (!secState.notifiedReminderIds.has(top.id) && top.status === "active") {
          secState.notifiedReminderIds.add(top.id);
          if (state.activeView === "calendar") {
            showToast("🔔 My Secretary Reminder: " + top.title + " (" + top.reminderTime + ")", "warning", 6000);
          }
        }
      }

      function renderSecretaryChat() {
        const feed = document.getElementById("sec-chat-feed");
        if (!feed) return;
        const msgs = secState.messages || [];
        if (msgs.length === 0) {
          feed.innerHTML = '<div class="sec-msg-bubble from-secretary">Hi! I am <strong>My Secretary</strong>. Ask me to set a reminder, schedule an appointment, or suggest open days.</div>';
          return;
        }

        feed.innerHTML = msgs.map(m => {
          const isSec = m.sender !== "user";
          const actions = Array.isArray(m.actions) ? m.actions : [];
          const actionChips = actions.length ? \`
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
              \${actions.map(act => {
                if (act.type === "suggest_open_day") {
                  return \`<button type="button" class="sec-slot-btn" data-sec-quick-book-date="\${escapeHtml(act.date)}" data-sec-quick-book-start="\${escapeHtml(act.startTime || '10:30 AM')}" data-sec-quick-book-end="\${escapeHtml(act.endTime || '11:15 AM')}">⚡ Book \${escapeHtml(act.label)} (\${escapeHtml(act.startTime || '10:30 AM')})</button>\`;
                }
                if (act.type === "appointment_scheduled") {
                  return \`<span style="font-size: 0.7rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: rgba(16,185,129,0.16); color: #059669;">📅 Booked: \${escapeHtml(act.date)} • \${escapeHtml(act.startTime)}</span>\`;
                }
                if (act.type === "reminder_created") {
                  return \`<span style="font-size: 0.7rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: rgba(245,158,11,0.18); color: #b45309;">🔔 Reminder: \${escapeHtml(act.date)} • \${escapeHtml(act.time)}</span>\`;
                }
                return "";
              }).join("")}
            </div>
          \` : "";
          return \`
            <div class="sec-msg-bubble \${isSec ? 'from-secretary' : 'from-user'}">
              \${isSec ? '<div style="font-size:0.65rem;font-weight:800;color:#0f766e;margin-bottom:3px;">👩‍💼 MY SECRETARY</div>' : ''}
              <div>\${formatBoldMarkdown(m.message)}</div>
              \${actionChips}
            </div>
          \`;
        }).join("");
        feed.scrollTop = feed.scrollHeight;
      }

      function renderSecretaryOpenDays() {
        const grid = document.getElementById("sec-open-days-grid");
        const countEl = document.getElementById("sec-tab-open-count");
        const days = secState.openDays || [];
        if (countEl) countEl.textContent = String(days.length);
        if (!grid) return;

        if (days.length === 0) {
          grid.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.8rem;">No open weekday slots found in the next 14 days.</div>';
          return;
        }

        grid.innerHTML = days.map(d => \`
          <div class="sec-open-day-card \${d.availability === 'wide_open' ? 'wide-open' : 'light-day'}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 6px;">
              <div>
                <strong style="font-size: 0.88rem; color: var(--text-main);">\${escapeHtml(d.label)}</strong>
                <div style="font-size: 0.7rem; color: var(--text-muted);">\${escapeHtml(d.date)} • \${d.appointmentCount} booked</div>
              </div>
              <span style="font-size: 0.64rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: \${d.availability === 'wide_open' ? 'rgba(16,185,129,0.16)' : 'rgba(245,158,11,0.18)'}; color: \${d.availability === 'wide_open' ? '#059669' : '#b45309'};">
                \${escapeHtml(d.availabilityLabel)}
              </span>
            </div>
            <div style="font-size: 0.7rem; font-weight: 700; color: var(--text-muted);">Click an open slot to book:</div>
            <div style="display: flex; flex-wrap: wrap; gap: 5px;">
              \${(d.freeSlots || []).slice(0, 4).map(slot => \`
                <button type="button" class="sec-slot-btn" data-sec-quick-book-date="\${escapeHtml(d.date)}" data-sec-quick-book-start="\${escapeHtml(slot.startTime)}" data-sec-quick-book-end="\${escapeHtml(slot.endTime)}">
                  ⚡ \${escapeHtml(slot.startTime)}
                </button>
              \`).join("")}
            </div>
          </div>
        \`).join("");
      }

      function renderSecretaryReminders() {
        const list = document.getElementById("sec-reminders-list");
        if (!list) return;
        const rems = secState.reminders || [];
        if (rems.length === 0) {
          list.innerHTML = '<div style="padding: 22px; text-align: center; color: var(--text-muted); font-size: 0.8rem; border: 1px dashed var(--border-color); border-radius: var(--radius-md);">No reminders set yet. Click <strong>+ New Reminder</strong> or ask My Secretary to remind you!</div>';
          return;
        }

        list.innerHTML = rems.map(r => \`
          <div class="sec-reminder-row prio-\${escapeHtml(r.priority || 'high')} \${r.status === 'completed' ? 'is-completed' : ''}">
            <div style="flex: 1 1 220px;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <strong style="font-size: 0.84rem; \${r.status === 'completed' ? 'text-decoration: line-through;' : ''}">\${escapeHtml(r.title)}</strong>
                <span style="font-size: 0.62rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: \${r.priority === 'urgent' ? 'rgba(225,29,72,0.14)' : 'rgba(245,158,11,0.16)'}; color: \${r.priority === 'urgent' ? '#e11d48' : '#b45309'}; text-transform: uppercase;">\${escapeHtml(r.priority)}</span>
                \${r.createdByAgent ? '<span style="font-size:0.62rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(15,118,110,0.14);color:#0f766e;">👩‍💼 My Secretary</span>' : ''}
                \${r.status === 'snoozed' ? '<span style="font-size:0.62rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(37,99,235,0.14);color:#2563eb;">⏰ SNOOZED</span>' : ''}
                \${r.status === 'completed' ? '<span style="font-size:0.62rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(16,185,129,0.16);color:#059669;">✓ DONE</span>' : ''}
              </div>
              <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">
                📅 \${escapeHtml(r.reminderDate)} at <strong>\${escapeHtml(r.reminderTime)}</strong> \${r.leadMinutes ? '• Alert ' + r.leadMinutes + 'm before' : ''}
                \${r.notes ? ' — ' + escapeHtml(r.notes) : ''}
              </div>
            </div>
            <div style="display: flex; gap: 5px; flex-wrap: wrap;">
              \${r.status !== 'completed' ? \`
                <button type="button" class="btn-primary" data-rem-complete="\${escapeHtml(r.id)}" style="padding: 4px 9px; font-size: 0.7rem; background: #059669; border: none;">✓ Done</button>
                <button type="button" class="btn-secondary" data-rem-snooze="\${escapeHtml(r.id)}" style="padding: 4px 9px; font-size: 0.7rem;">⏰ Snooze</button>
              \` : ''}
              <button type="button" class="btn-secondary" data-rem-delete="\${escapeHtml(r.id)}" style="padding: 4px 8px; font-size: 0.7rem; color: var(--rose);">✕</button>
            </div>
          </div>
        \`).join("");
      }

      function updateSecretaryHeaderStatus() {
        const line = document.getElementById("sec-header-status-line");
        if (!line) return;
        const activeCount = (secState.reminders || []).filter(r => r.status === "active" || r.status === "snoozed").length;
        const nextOpen = (secState.openDays || [])[0];
        line.textContent = activeCount + " active reminder" + (activeCount === 1 ? "" : "s") +
          (nextOpen ? (" • Best open day: " + nextOpen.label + " (" + nextOpen.freeSlots.length + " slots free)") : " • Monitoring your calendar live");
      }

      function switchSecretaryTab(tabName) {
        secState.activeTab = tabName;
        document.querySelectorAll("[data-sec-tab]").forEach(b => {
          b.classList.toggle("active", b.dataset.secTab === tabName);
        });
        const pChat = document.getElementById("sec-pane-chat");
        const pOpen = document.getElementById("sec-pane-open-days");
        const pRem = document.getElementById("sec-pane-reminders");
        if (pChat) pChat.style.display = tabName === "chat" ? "block" : "none";
        if (pOpen) pOpen.style.display = tabName === "open-days" ? "block" : "none";
        if (pRem) pRem.style.display = tabName === "reminders" ? "block" : "none";
      }

      async function refreshCalendarSecretary(alsoSyncAppointments) {
        if (!state.authToken) return;
        try {
          const reqs = [fetch("/api/calendar-secretary/overview", { headers: authHdrs(false) })];
          if (alsoSyncAppointments) {
            reqs.push(fetch("/api/calendar-appointments", { headers: authHdrs(false) }));
          }
          const responses = await Promise.all(reqs);
          if (responses[0].ok) {
            const data = await responses[0].json();
            secState.loaded = true;
            secState.reminders = data.reminders || [];
            secState.openDays = data.openDays || [];
            secState.messages = data.messages || [];
            state.calendarReminders = secState.reminders;
          }
          if (alsoSyncAppointments && responses[1] && responses[1].ok) {
            state.appointments = await responses[1].json();
          }
          renderDueRemindersStrip();
          renderSecretaryChat();
          renderSecretaryOpenDays();
          renderSecretaryReminders();
          updateSecretaryHeaderStatus();
          if (state.activeView === "calendar" && typeof renderCalendarMonthGrid === "function") {
            renderCalendarMonthGrid();
            if (alsoSyncAppointments && typeof renderAppointmentsList === "function") {
              renderAppointmentsList();
            }
          }
        } catch (e) {}
      }

      function openReminderModal(prefill) {
        if (!state.authToken) {
          showToast("Please sign in to set calendar reminders.", "warning");
          if (typeof openModal === "function") openModal("modal-auth");
          return;
        }
        const form = document.getElementById("form-calendar-reminder");
        if (form) form.reset();
        const aptIdEl = document.getElementById("rem-input-apt-id");
        const titleEl = document.getElementById("rem-input-title");
        const dateEl = document.getElementById("rem-input-date");
        const timeEl = document.getElementById("rem-input-time");
        const notesEl = document.getElementById("rem-input-notes");
        if (aptIdEl) aptIdEl.value = (prefill && prefill.appointmentId) || "";
        if (titleEl) titleEl.value = (prefill && prefill.title) || "";
        if (dateEl) dateEl.value = (prefill && prefill.date) || state.selectedCalendarDate || todayYMD();
        if (timeEl) timeEl.value = (prefill && prefill.time) || "09:00 AM";
        if (notesEl) notesEl.value = (prefill && prefill.notes) || "";
        openModal("modal-calendar-reminder");
      }

      async function sendPromptToSecretary(promptText) {
        if (!state.authToken) {
          showToast("Please sign in to command My Secretary.", "warning");
          if (typeof openModal === "function") openModal("modal-auth");
          return;
        }
        const txt = String(promptText || "").trim();
        if (!txt) return;
        const btn = document.getElementById("btn-send-secretary");
        if (btn) { btn.disabled = true; btn.textContent = "Thinking..."; }
        try {
          const res = await fetch("/api/calendar-secretary/chat", {
            method: "POST",
            headers: authHdrs(true),
            body: JSON.stringify({ message: txt })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "My Secretary could not process that request");
          if (data.createdAppointment) {
            showToast("📅 My Secretary booked: " + data.createdAppointment.title, "success", 5000);
          } else if (data.createdReminder) {
            showToast("🔔 My Secretary set reminder: " + data.createdReminder.title, "success", 5000);
          }
          await refreshCalendarSecretary(Boolean(data.createdAppointment));
          if (data.createdAppointment && typeof renderCalendarView === "function") {
            renderCalendarView();
          }
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = "✨ Send"; }
        }
      }

      // Bind My Secretary & Reminder UI events
      document.getElementById("btn-open-new-reminder")?.addEventListener("click", () => openReminderModal());
      document.getElementById("btn-sec-add-reminder-inline")?.addEventListener("click", () => openReminderModal());

      document.getElementById("btn-toggle-my-secretary")?.addEventListener("click", () => {
        const panel = document.getElementById("my-secretary-panel");
        if (!panel) return;
        panel.classList.remove("is-collapsed");
        const colBtn = document.getElementById("btn-sec-collapse");
        if (colBtn) colBtn.textContent = "▾ Minimize";
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        refreshCalendarSecretary(false);
        document.getElementById("input-my-secretary-chat")?.focus();
      });

      document.getElementById("btn-sec-collapse")?.addEventListener("click", (e) => {
        const panel = document.getElementById("my-secretary-panel");
        if (!panel) return;
        const collapsed = panel.classList.toggle("is-collapsed");
        e.currentTarget.textContent = collapsed ? "▸ Expand" : "▾ Minimize";
      });

      document.querySelectorAll("[data-sec-tab]").forEach(btn => {
        btn.addEventListener("click", () => switchSecretaryTab(btn.dataset.secTab));
      });

      document.getElementById("btn-sec-refresh-open-days")?.addEventListener("click", () => {
        refreshCalendarSecretary(true);
        showToast("🟢 Open business days refreshed!", "info", 2200);
      });

      document.getElementById("form-my-secretary-chat")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = document.getElementById("input-my-secretary-chat");
        if (!inp || !inp.value.trim()) return;
        const val = inp.value.trim();
        inp.value = "";
        await sendPromptToSecretary(val);
      });

      document.getElementById("btn-clear-secretary")?.addEventListener("click", async () => {
        if (!state.authToken) return;
        await fetch("/api/calendar-secretary/clear", { method: "POST", headers: authHdrs(false) }).catch(() => {});
        await refreshCalendarSecretary(false);
        showToast("My Secretary conversation reset.", "info");
      });

      document.getElementById("form-calendar-reminder")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
          appointmentId: document.getElementById("rem-input-apt-id")?.value || "",
          title: (document.getElementById("rem-input-title")?.value || "").trim(),
          reminderDate: document.getElementById("rem-input-date")?.value || todayYMD(),
          reminderTime: (document.getElementById("rem-input-time")?.value || "09:00 AM").trim(),
          priority: document.getElementById("rem-input-priority")?.value || "high",
          leadMinutes: Number(document.getElementById("rem-input-lead")?.value || 30),
          notes: (document.getElementById("rem-input-notes")?.value || "").trim()
        };
        if (!payload.title) return;
        try {
          const res = await fetch("/api/calendar-reminders", {
            method: "POST",
            headers: authHdrs(true),
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not save reminder");
          closeModal("modal-calendar-reminder");
          showToast("🔔 Calendar reminder saved for " + payload.reminderDate + " at " + payload.reminderTime + "!", "success");
          await refreshCalendarSecretary(false);
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      // Delegated clicks for quick prompts, open-day 1-click booking, reminder complete/snooze/delete, and appointment bell
      document.addEventListener("click", async (e) => {
        const promptBtn = e.target.closest("[data-sec-prompt]");
        if (promptBtn) {
          switchSecretaryTab("chat");
          sendPromptToSecretary(promptBtn.dataset.secPrompt);
          return;
        }

        const viewDueBtn = e.target.closest("#btn-view-all-due-rems");
        if (viewDueBtn) {
          const panel = document.getElementById("my-secretary-panel");
          if (panel) panel.classList.remove("is-collapsed");
          switchSecretaryTab("reminders");
          return;
        }

        const quickBookBtn = e.target.closest("[data-sec-quick-book-date]");
        if (quickBookBtn) {
          if (!state.authToken) { showToast("Please sign in to book an open slot.", "warning"); return; }
          const date = quickBookBtn.dataset.secQuickBookDate;
          const startTime = quickBookBtn.dataset.secQuickBookStart || "10:30 AM";
          const endTime = quickBookBtn.dataset.secQuickBookEnd || "11:15 AM";
          const title = prompt("My Secretary Quick-Book (" + date + " at " + startTime + ") — Meeting Title:", "Executive Strategy & Partner Sync");
          if (!title || !title.trim()) return;
          const partnerName = prompt("Partner / Attendee Name:", "SEN Executive Partner") || "SEN Executive Partner";
          try {
            const res = await fetch("/api/calendar-secretary/quick-book", {
              method: "POST",
              headers: authHdrs(true),
              body: JSON.stringify({ date, startTime, endTime, title: title.trim(), partnerName: partnerName.trim() })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Quick-book failed");
            showToast("📅 Booked '" + title.trim() + "' on " + date + " (" + startTime + ") with auto-reminder!", "success", 5500);
            await refreshCalendarSecretary(true);
            if (typeof renderCalendarView === "function") renderCalendarView();
          } catch (err) {
            showToast(err.message, "error");
          }
          return;
        }

        const remDoneBtn = e.target.closest("[data-rem-complete]");
        if (remDoneBtn) {
          const id = remDoneBtn.dataset.remComplete;
          await fetch("/api/calendar-reminders/" + encodeURIComponent(id), {
            method: "PUT",
            headers: authHdrs(true),
            body: JSON.stringify({ status: "completed" })
          }).catch(() => {});
          showToast("✅ Reminder marked completed!", "success");
          await refreshCalendarSecretary(false);
          return;
        }

        const remSnoozeBtn = e.target.closest("[data-rem-snooze]");
        if (remSnoozeBtn) {
          const id = remSnoozeBtn.dataset.remSnooze;
          await fetch("/api/calendar-reminders/" + encodeURIComponent(id), {
            method: "PUT",
            headers: authHdrs(true),
            body: JSON.stringify({ snoozeMinutes: 30 })
          }).catch(() => {});
          showToast("⏰ Reminder snoozed for 30 minutes.", "info");
          await refreshCalendarSecretary(false);
          return;
        }

        const remDelBtn = e.target.closest("[data-rem-delete]");
        if (remDelBtn) {
          const id = remDelBtn.dataset.remDelete;
          await fetch("/api/calendar-reminders/" + encodeURIComponent(id), {
            method: "DELETE",
            headers: authHdrs(false)
          }).catch(() => {});
          showToast("Reminder deleted.", "info");
          await refreshCalendarSecretary(false);
          return;
        }

        const aptBellBtn = e.target.closest("[data-remind-appointment]");
        if (aptBellBtn) {
          const aptId = aptBellBtn.dataset.remindAppointment;
          const apt = (state.appointments || []).find(a => a.id === aptId);
          if (apt) {
            openReminderModal({
              appointmentId: apt.id,
              title: "Reminder: " + apt.title,
              date: apt.appointmentDate,
              time: apt.startTime,
              notes: "Meeting with " + (apt.partnerName || "Partner") + " at " + (apt.location || "Virtual Deal Studio")
            });
          }
        }
      });

      window.refreshCalendarSecretary = refreshCalendarSecretary;
      window.ensureCalendarSecretaryLoaded = function () {
        if (!secState.loaded) {
          refreshCalendarSecretary(false);
        } else {
          renderDueRemindersStrip();
        }
      };

      // Periodic 60s background check for due reminders while signed in
      setInterval(() => {
        if (state.authToken && secState.loaded) {
          renderDueRemindersStrip();
        }
      }, 60000);
    })();
`;

if (!html.includes(JS_MARKER)) {
  const scriptCloseIdx = html.lastIndexOf('</script>');
  if (scriptCloseIdx === -1) throw new Error('Could not find </script>');
  html = html.slice(0, scriptCloseIdx) + jsEngine + '\n  ' + html.slice(scriptCloseIdx);
  console.log('✓ Injected Calendar Reminders & My Secretary AI JS Engine');
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('=== DONE: Business Calendar upgraded with Reminders & My Secretary AI ===');
