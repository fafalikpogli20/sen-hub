const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== FIXING BUSINESS CALENDAR UI, LAYOUT & INTERACTIVITY ===');

// ---------------------------------------------------------------------------
// 1. Replace & Upgrade Business Calendar CSS (Desktop KPI Grid, Equal 7-Col Grid,
//    Agenda-Only Mode, Clean Appointment Cards, Dark Mode & Mobile Simulator Fit)
// ---------------------------------------------------------------------------
const oldCalCssStart = `    /* ==========================================================================
       BUSINESS CALENDAR & APPOINTMENTS SYNC STYLES (HIGH-VISIBILITY)
       ========================================================================== */`;
const oldCalCssEnd = `    .apt-synced-badge {`;

const calCssStartIdx = html.indexOf(oldCalCssStart);
const calCssEndIdx = html.indexOf(oldCalCssEnd);
if (calCssStartIdx === -1 || calCssEndIdx === -1) {
  throw new Error('Could not locate Business Calendar CSS block');
}

const newCalCss = `    /* ==========================================================================
       BUSINESS CALENDAR & APPOINTMENTS SYNC STYLES (POLISHED EXECUTIVE UI)
       ========================================================================== */
    /* Base Desktop KPI Metrics Grid (previously missing desktop rules!) */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      width: 100%;
    }

    @media (max-width: 1120px) {
      .metrics-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .metric-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 16px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow-sm);
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
      min-width: 0;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      border-color: rgba(15, 118, 110, 0.35);
      box-shadow: var(--shadow-md);
    }

    .metric-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-lg);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .metric-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1;
    }

    .metric-label {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .metric-val {
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1.15;
    }

    .metric-trend {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .metric-trend.trend-up {
      color: var(--emerald);
    }

    /* Two-column Calendar Board + Agenda Sideboard */
    .calendar-container {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
      gap: 20px;
      margin-top: 4px;
      align-items: start;
      width: 100%;
    }

    .calendar-container > * {
      min-width: 0;
    }

    .calendar-container.agenda-only-mode {
      grid-template-columns: minmax(0, 1fr);
    }

    .calendar-container.agenda-only-mode .calendar-board-col {
      display: none;
    }

    .calendar-container.agenda-only-mode #calendar-appointments-list {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 14px !important;
    }

    @media (max-width: 1080px) {
      .calendar-container {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    body.mode-mobile .calendar-container {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 14px !important;
    }

    .calendar-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 20px 22px;
      box-shadow: var(--shadow-sm);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      min-width: 0;
      overflow: hidden;
    }

    .calendar-month-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-color);
      flex-wrap: wrap;
      gap: 12px;
    }

    .calendar-month-title {
      font-family: var(--font-display);
      font-size: 1.32rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      letter-spacing: -0.02em;
    }

    .calendar-month-badge {
      font-size: 0.72rem;
      font-weight: 800;
      background: var(--primary-soft);
      color: var(--primary);
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(15, 118, 110, 0.25);
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .calendar-nav-controls {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-subtle);
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }

    .calendar-nav-controls button {
      border: none;
      background: transparent;
      color: var(--text-main);
      font-size: 0.76rem;
      font-weight: 700;
      padding: 5px 11px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .calendar-nav-controls button:hover {
      background: var(--bg-surface);
      color: var(--primary);
      box-shadow: var(--shadow-sm);
    }

    .calendar-grid-header {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 6px;
      text-align: center;
      font-size: 0.72rem;
      font-weight: 800;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 10px 4px;
      background: var(--bg-subtle);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      margin-bottom: 8px;
    }

    .calendar-grid-days {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 6px;
      width: 100%;
    }

    .calendar-day-cell {
      min-height: 98px;
      min-width: 0;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 7px 6px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: var(--bg-surface);
      transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .calendar-day-cell:hover {
      border-color: var(--primary-light);
      background: var(--bg-subtle);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.1);
      z-index: 2;
    }

    .calendar-day-cell.other-month {
      opacity: 0.36;
      background: transparent;
      border-style: dashed;
      cursor: default;
      pointer-events: none;
    }

    .calendar-day-cell.has-events {
      border-color: rgba(15, 118, 110, 0.35);
      background: rgba(15, 118, 110, 0.035);
    }

    .calendar-day-cell.today {
      border: 1.5px solid var(--primary);
      background: rgba(15, 118, 110, 0.08);
      box-shadow: 0 0 0 1px rgba(15, 118, 110, 0.25);
    }

    .calendar-day-cell.selected {
      border: 2px solid #0284c7;
      background: rgba(2, 132, 199, 0.09);
      box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.18);
    }

    .calendar-day-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      min-width: 0;
    }

    .calendar-day-num {
      font-size: 0.84rem;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1;
      flex-shrink: 0;
    }

    .calendar-day-cell.today .calendar-day-num {
      background: var(--primary);
      color: #ffffff;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 0.76rem;
      font-weight: 800;
      box-shadow: 0 2px 6px rgba(15, 118, 110, 0.35);
    }

    .cal-day-event-count {
      font-size: 0.62rem;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 999px;
      background: rgba(2, 132, 199, 0.14);
      color: #0284c7;
      flex-shrink: 0;
    }

    .calendar-apt-chip {
      font-size: 0.67rem;
      font-weight: 700;
      padding: 3px 6px;
      border-radius: 5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
      display: flex;
      align-items: center;
      gap: 4px;
      max-width: 100%;
      min-width: 0;
    }

    .calendar-apt-chip.partner-sync {
      background: linear-gradient(135deg, #0f766e, #0d9488);
      color: #ffffff;
      border-left: 3px solid #5eead4;
    }

    .calendar-apt-chip.rfp-review {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: #ffffff;
      border-left: 3px solid #93c5fd;
    }

    .calendar-apt-chip.escrow-closing {
      background: linear-gradient(135deg, #d97706, #b45309);
      color: #ffffff;
      border-left: 3px solid #fcd34d;
    }

    .cal-chip-time {
      font-size: 0.61rem;
      opacity: 0.92;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 700;
      flex-shrink: 0;
    }

    .cal-chip-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    .cal-legend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px dashed var(--border-color);
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .cal-legend-items {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .cal-legend-dot {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-weight: 700;
    }

    .cal-legend-dot i {
      width: 9px;
      height: 9px;
      border-radius: 3px;
      display: inline-block;
    }

    /* Selected Date Banner inside Agenda Sideboard */
    .cal-selected-day-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 9px 12px;
      margin-bottom: 12px;
      border-radius: var(--radius-md);
      background: var(--primary-soft);
      border: 1px solid rgba(15, 118, 110, 0.25);
      font-size: 0.76rem;
    }

    /* Mobile & Simulator Calendar Density */
    body.mode-mobile .calendar-card {
      padding: 14px 12px;
    }

    body.mode-mobile .calendar-day-cell {
      min-height: 54px;
      padding: 4px 3px;
      gap: 2px;
    }

    body.mode-mobile .calendar-apt-chip {
      font-size: 0.56rem;
      padding: 2px 3px;
    }

    body.mode-mobile .cal-chip-time {
      display: none;
    }

    body.mode-mobile .calendar-grid-header {
      font-size: 0.64rem;
      padding: 7px 2px;
    }

    @media (max-width: 768px) {
      .calendar-card {
        padding: 14px 12px;
      }
      .calendar-day-cell {
        min-height: 60px;
        padding: 4px 3px;
        gap: 2px;
      }
      .calendar-apt-chip {
        font-size: 0.58rem;
        padding: 2px 4px;
      }
      .cal-chip-time {
        display: none;
      }
      .calendar-grid-header {
        font-size: 0.66rem;
        padding: 8px 2px;
      }
    }

    /* Appointment Cards in Agenda */
    .appointment-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 15px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
      position: relative;
      min-width: 0;
    }

    .appointment-card:hover {
      border-color: var(--primary-light);
      transform: translateY(-1px);
      box-shadow: var(--shadow-md);
    }

    .appointment-card.synced-partner {
      border-left: 3.5px solid var(--teal);
    }

    .apt-action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--border-color);
      flex-wrap: wrap;
    }

`;

html = html.slice(0, calCssStartIdx) + newCalCss + html.slice(calCssEndIdx);
console.log('[✓] Replaced Business Calendar CSS with complete Desktop & Mobile layout system');

// ---------------------------------------------------------------------------
// 2. Refine Business Calendar HTML Structure (add container IDs, legend, selected day bar)
// ---------------------------------------------------------------------------
const oldCalContainerHtml = `            <!-- Two-Column Interactive Layout: Month Grid + Agenda Sideboard -->
            <div class="calendar-container">
              <!-- Left: Interactive Month Board -->
              <div class="calendar-card">
                <div class="calendar-month-nav">
                  <div class="calendar-month-title">
                    <span id="cal-display-month">November 2026</span>
                  </div>

                  <div style="display: flex; align-items: center; gap: 8px;">
                    <button class="btn-secondary" id="btn-cal-prev-month" type="button" style="padding: 6px 12px; font-size: 0.8rem;">&larr; Prev</button>
                    <button class="btn-secondary" id="btn-cal-today" type="button" style="padding: 6px 12px; font-size: 0.8rem;">Today</button>
                    <button class="btn-secondary" id="btn-cal-next-month" type="button" style="padding: 6px 12px; font-size: 0.8rem;">Next &rarr;</button>
                  </div>
                </div>

                <!-- 7-Day Header -->
                <div class="calendar-grid-header">
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                <!-- 35/42 Day Cells Grid -->
                <div class="calendar-grid-days" id="calendar-month-cells">
                  <!-- Populated dynamically by renderCalendarMonthGrid() -->
                </div>
              </div>

              <!-- Right: Upcoming Agenda & Today's Schedule -->
              <div style="display: flex; flex-direction: column; gap: 14px;">
                <div class="calendar-card" style="padding: 18px 20px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                    <strong style="font-size: 0.95rem; color: var(--text-main);">Appointment Agenda</strong>
                    <span class="badge" id="cal-filter-badge" style="background: var(--bg-subtle); color: var(--primary); font-size: 0.7rem; border: 1px solid var(--border-color);">All Sessions</span>
                  </div>

                  <!-- Agenda Filter Chips -->
                  <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px;">
                    <button class="chatroom-channel-chip active" data-cal-filter="all" type="button">All</button>
                    <button class="chatroom-channel-chip" data-cal-filter="partner_sync" type="button">✨ Partner Syncs</button>
                    <button class="chatroom-channel-chip" data-cal-filter="rfp_review" type="button">📄 RFP Reviews</button>
                    <button class="chatroom-channel-chip" data-cal-filter="escrow_closing" type="button">💰 Escrow</button>
                  </div>

                  <!-- Appointment Cards Feed -->
                  <div id="calendar-appointments-list" style="display: flex; flex-direction: column; gap: 10px;">
                    <!-- Populated dynamically by renderAppointmentsList() -->
                  </div>
                </div>
              </div>
            </div>`;

const newCalContainerHtml = `            <!-- Two-Column Interactive Layout: Month Grid + Agenda Sideboard -->
            <div class="calendar-container" id="calendar-main-container">
              <!-- Left: Interactive Month Board -->
              <div class="calendar-card calendar-board-col">
                <div class="calendar-month-nav">
                  <div class="calendar-month-title" id="cal-display-month">
                    <span>📅 Business Calendar</span>
                  </div>

                  <div class="calendar-nav-controls">
                    <button id="btn-cal-prev-month" type="button">&larr; Prev</button>
                    <button id="btn-cal-today" type="button">Today</button>
                    <button id="btn-cal-next-month" type="button">Next &rarr;</button>
                  </div>
                </div>

                <!-- 7-Day Header -->
                <div class="calendar-grid-header">
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                <!-- 35/42 Day Cells Grid -->
                <div class="calendar-grid-days" id="calendar-month-cells">
                  <!-- Populated dynamically by renderCalendarMonthGrid() -->
                </div>

                <!-- Color Legend & Quick Tip -->
                <div class="cal-legend-row">
                  <div class="cal-legend-items">
                    <span class="cal-legend-dot"><i style="background:#0f766e;"></i> Partner Sync</span>
                    <span class="cal-legend-dot"><i style="background:#2563eb;"></i> RFP Review</span>
                    <span class="cal-legend-dot"><i style="background:#d97706;"></i> Escrow Closing</span>
                  </div>
                  <span>Click any date to inspect or schedule sessions</span>
                </div>
              </div>

              <!-- Right: Upcoming Agenda & Selected Day Schedule -->
              <div class="calendar-agenda-col" style="display: flex; flex-direction: column; gap: 14px; min-width: 0;">
                <div class="calendar-card" style="padding: 18px 20px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; flex-wrap: wrap;">
                    <strong style="font-size: 0.98rem; color: var(--text-main);">Appointment Agenda</strong>
                    <span class="badge" id="cal-filter-badge" style="background: var(--bg-subtle); color: var(--primary); font-size: 0.7rem; border: 1px solid var(--border-color);">All Sessions</span>
                  </div>

                  <!-- Selected Date Filter Bar -->
                  <div class="cal-selected-day-bar" id="cal-selected-day-bar" style="display: none;">
                    <div style="display: flex; align-items: center; gap: 6px; font-weight: 700; color: var(--text-main);">
                      <span>📌</span>
                      <span id="cal-selected-day-label">Selected Date</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <button type="button" id="btn-cal-book-selected-day" style="border: none; background: var(--primary); color: #fff; font-size: 0.7rem; font-weight: 700; padding: 4px 9px; border-radius: var(--radius-sm); cursor: pointer;">+ Book Day</button>
                      <button type="button" id="btn-cal-clear-day-filter" style="border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-muted); font-size: 0.7rem; font-weight: 700; padding: 4px 8px; border-radius: var(--radius-sm); cursor: pointer;">Show All</button>
                    </div>
                  </div>

                  <!-- Agenda Filter Chips -->
                  <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px;">
                    <button class="chatroom-channel-chip active" data-cal-filter="all" type="button">All</button>
                    <button class="chatroom-channel-chip" data-cal-filter="partner_sync" type="button">🤝 Partner Syncs</button>
                    <button class="chatroom-channel-chip" data-cal-filter="rfp_review" type="button">📄 RFP Reviews</button>
                    <button class="chatroom-channel-chip" data-cal-filter="escrow_closing" type="button">💰 Escrow</button>
                  </div>

                  <!-- Appointment Cards Feed -->
                  <div id="calendar-appointments-list" style="display: flex; flex-direction: column; gap: 12px;">
                    <!-- Populated dynamically by renderAppointmentsList() -->
                  </div>
                </div>
              </div>
            </div>`;

if (!html.includes(oldCalContainerHtml)) {
  throw new Error('Could not find oldCalContainerHtml');
}
html = html.replace(oldCalContainerHtml, newCalContainerHtml);
console.log('[✓] Upgraded Business Calendar HTML with legend, selected-day bar, and mode container');

// ---------------------------------------------------------------------------
// 3. Fix JS: Live Current Month Default, January Nav Bug, Day Filtering,
//    Clean Appointment Cards (no duplicate Share buttons), & Month/Agenda Switcher
// ---------------------------------------------------------------------------
const oldMonthInit = `      const year = state.currentCalYear || 2026;
      const month = state.currentCalMonth !== undefined ? state.currentCalMonth : 10; // November`;

const newMonthInit = `      const _nowRef = new Date();
      const year = state.currentCalYear !== undefined ? state.currentCalYear : _nowRef.getFullYear();
      const month = state.currentCalMonth !== undefined ? state.currentCalMonth : _nowRef.getMonth();
      state.currentCalYear = year;
      state.currentCalMonth = month;`;

if (!html.includes(oldMonthInit)) throw new Error('Could not find oldMonthInit');
html = html.replace(oldMonthInit, newMonthInit);

const oldDayCellMarkup = `          <div class="calendar-day-cell \${isToday ? 'today' : ''} \${isSelected ? 'selected' : ''} \${hasApts ? 'has-events' : ''}" data-cal-date="\${dateStr}">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span class="calendar-day-num">\${day}</span>
              <div style="display: flex; align-items: center; gap: 4px;">
                \${isToday ? '<span style="font-size: 0.62rem; font-weight: 900; background: rgba(15, 118, 110, 0.15); color: var(--primary); padding: 1px 5px; border-radius: 4px;">TODAY</span>' : ''}
                \${hasApts ? \`<span class="cal-day-event-count" title="\${dayApts.length} appointment(s)">\${dayApts.length}</span>\` : ''}
              </div>
            </div>`;

const newDayCellMarkup = `          <div class="calendar-day-cell \${isToday ? 'today' : ''} \${isSelected ? 'selected' : ''} \${hasApts ? 'has-events' : ''}" data-cal-date="\${dateStr}">
            <div class="calendar-day-top">
              <span class="calendar-day-num">\${day}</span>
              <div style="display: flex; align-items: center; gap: 3px; min-width: 0;">
                \${hasApts ? \`<span class="cal-day-event-count" title="\${dayApts.length} appointment(s)">\${dayApts.length}</span>\` : ''}
              </div>
            </div>`;

if (!html.includes(oldDayCellMarkup)) throw new Error('Could not find oldDayCellMarkup');
html = html.replace(oldDayCellMarkup, newDayCellMarkup);

// Fix renderAppointmentsList: support selected date filter + eliminate duplicate Share button
const oldRenderAptsStart = `    function renderAppointmentsList() {
      const container = document.getElementById("calendar-appointments-list");
      if (!container) return;

      const filter = state.calendarFilterType || "all";
      let apts = state.appointments || [];

      if (filter !== "all") {
        apts = apts.filter(a => a.type === filter);
      }`;

const newRenderAptsStart = `    function renderAppointmentsList() {
      const container = document.getElementById("calendar-appointments-list");
      if (!container) return;

      const filter = state.calendarFilterType || "all";
      const dateFilter = state.calendarDateFilterActive ? state.selectedCalendarDate : "";
      let apts = state.appointments || [];

      const selBar = document.getElementById("cal-selected-day-bar");
      const selLabel = document.getElementById("cal-selected-day-label");
      if (selBar && selLabel) {
        if (dateFilter) {
          selBar.style.display = "flex";
          const dayCount = apts.filter(a => a.appointmentDate === dateFilter).length;
          selLabel.textContent = \`\${dateFilter} (\${dayCount} \${dayCount === 1 ? 'session' : 'sessions'})\`;
        } else {
          selBar.style.display = "none";
        }
      }

      if (dateFilter) {
        apts = apts.filter(a => a.appointmentDate === dateFilter);
      }

      if (filter !== "all") {
        apts = apts.filter(a => a.type === filter);
      }`;

if (!html.includes(oldRenderAptsStart)) throw new Error('Could not find oldRenderAptsStart');
html = html.replace(oldRenderAptsStart, newRenderAptsStart);

// Clean up duplicate Share Invite + Share buttons on appointment card
const oldAptActionsBlock = `            <!-- Linked Discussion Room or Share to Chat Pill -->
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; padding: 4px 0;">
              \${a.roomId ? \`
                <button class="btn-secondary" data-open-chat-room="\${escapeHtml(a.roomId)}" type="button" style="font-size: 0.72rem; font-weight: 800; color: var(--purple); background: var(--purple-soft); border-color: rgba(124, 58, 237, 0.3); padding: 4px 10px; border-radius: 999px; cursor: pointer;">
                  💬 #\${escapeHtml(a.roomName || 'Discussion Room')} &rarr;
                </button>
              \` : \`
                <button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" style="font-size: 0.72rem; font-weight: 800; color: #0284c7; background: rgba(2, 132, 199, 0.1); border-color: rgba(2, 132, 199, 0.3); padding: 4px 10px; border-radius: 999px; cursor: pointer;">
                  📢 Share Invite to Chat
                </button>
              \`}
              <div style="display: flex; align-items: center; gap: 6px;">
                <button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" title="Share to other discussion channels" style="font-size: 0.7rem; padding: 4px 8px; border-radius: 999px; color: #0284c7;">
                  📢 Share
                </button>
                <button class="btn-secondary" data-copy-meeting-invite="\${escapeHtml(a.id)}" type="button" title="Copy invitation details to clipboard" style="font-size: 0.7rem; padding: 4px 8px; border-radius: 999px;">
                  📋 Copy
                </button>
              </div>
            </div>

            <!-- Action buttons -->
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; border-top: 1px solid var(--border-color); margin-top: 2px;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <a href="\${escapeHtml(a.meetingLink || '#')}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="padding: 5px 12px; font-size: 0.72rem; text-decoration: none;">
                  <span>Join Session ↗</span>
                </a>
                <button class="btn-ai-briefing" data-open-ai-briefing="\${escapeHtml(a.id)}" type="button" title="View Executive Dossier, Talking Points &amp; Follow-up Draft">
                  <span>⚡ AI Briefing</span>
                </button>
              </div>
              <button class="btn-secondary" data-cancel-appointment="\${escapeHtml(a.id)}" type="button" style="padding: 4px 8px; font-size: 0.68rem; color: var(--text-muted);">
                Cancel
              </button>
            </div>`;

const newAptActionsBlock = `            <!-- Clean Unified Action Bar -->
            <div class="apt-action-bar">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <a href="\${escapeHtml(a.meetingLink || '#')}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="padding: 5px 11px; font-size: 0.72rem; text-decoration: none;">
                  <span>Join ↗</span>
                </a>
                <button class="btn-ai-briefing" data-open-ai-briefing="\${escapeHtml(a.id)}" type="button" style="padding: 5px 10px; font-size: 0.72rem;" title="View Executive Dossier, Talking Points &amp; Follow-up Draft">
                  <span>⚡ Briefing</span>
                </button>
                \${a.roomId ? \`
                  <button class="btn-secondary" data-open-chat-room="\${escapeHtml(a.roomId)}" type="button" style="font-size: 0.7rem; font-weight: 700; color: var(--purple); background: var(--purple-soft); border-color: rgba(124, 58, 237, 0.28); padding: 5px 9px;">
                    💬 #\${escapeHtml(a.roomName || 'Room')}
                  </button>
                \` : ''}
              </div>
              <div style="display: flex; align-items: center; gap: 5px;">
                <button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" title="Share invite to a discussion room" style="font-size: 0.7rem; padding: 4px 8px; color: #0284c7;">
                  📢 Share
                </button>
                <button class="btn-secondary" data-copy-meeting-invite="\${escapeHtml(a.id)}" type="button" title="Copy invitation details" style="font-size: 0.7rem; padding: 4px 8px;">
                  📋 Copy
                </button>
                <button class="btn-secondary" data-cancel-appointment="\${escapeHtml(a.id)}" type="button" title="Cancel appointment" style="padding: 4px 8px; font-size: 0.7rem; color: var(--rose);">
                  ✕
                </button>
              </div>
            </div>`;

if (!html.includes(oldAptActionsBlock)) throw new Error('Could not find oldAptActionsBlock');
html = html.replace(oldAptActionsBlock, newAptActionsBlock);

// Fix Month Prev/Next January bug + wire Month View vs Agenda List switcher + Selected Day bar
const oldMonthNavJs = `      // Month Navigation Buttons
      const btnPrev = document.getElementById("btn-cal-prev-month");
      if (btnPrev) {
        btnPrev.addEventListener("click", () => {
          if (state.currentCalMonth === 0) {
            state.currentCalMonth = 11;
            state.currentCalYear = (state.currentCalYear || 2026) - 1;
          } else {
            state.currentCalMonth = (state.currentCalMonth || 10) - 1;
          }
          renderCalendarMonthGrid();
        });
      }

      const btnNext = document.getElementById("btn-cal-next-month");
      if (btnNext) {
        btnNext.addEventListener("click", () => {
          if (state.currentCalMonth === 11) {
            state.currentCalMonth = 0;
            state.currentCalYear = (state.currentCalYear || 2026) + 1;
          } else {
            state.currentCalMonth = (state.currentCalMonth || 10) + 1;
          }
          renderCalendarMonthGrid();
        });
      }`;

const newMonthNavJs = `      // Month Navigation Buttons (nullish-safe so January month=0 works properly)
      const btnPrev = document.getElementById("btn-cal-prev-month");
      if (btnPrev) {
        btnPrev.addEventListener("click", () => {
          const curM = state.currentCalMonth !== undefined ? state.currentCalMonth : new Date().getMonth();
          const curY = state.currentCalYear !== undefined ? state.currentCalYear : new Date().getFullYear();
          if (curM === 0) {
            state.currentCalMonth = 11;
            state.currentCalYear = curY - 1;
          } else {
            state.currentCalMonth = curM - 1;
            state.currentCalYear = curY;
          }
          renderCalendarMonthGrid();
        });
      }

      const btnNext = document.getElementById("btn-cal-next-month");
      if (btnNext) {
        btnNext.addEventListener("click", () => {
          const curM = state.currentCalMonth !== undefined ? state.currentCalMonth : new Date().getMonth();
          const curY = state.currentCalYear !== undefined ? state.currentCalYear : new Date().getFullYear();
          if (curM === 11) {
            state.currentCalMonth = 0;
            state.currentCalYear = curY + 1;
          } else {
            state.currentCalMonth = curM + 1;
            state.currentCalYear = curY;
          }
          renderCalendarMonthGrid();
        });
      }

      // Month View vs Agenda List Mode Switcher
      const btnCalModeMonth = document.getElementById("cal-mode-month");
      const btnCalModeAgenda = document.getElementById("cal-mode-agenda");
      const calMainContainer = document.getElementById("calendar-main-container");
      function setCalendarDisplayMode(mode) {
        state.calendarDisplayMode = mode;
        if (btnCalModeMonth) btnCalModeMonth.classList.toggle("active", mode === "month");
        if (btnCalModeAgenda) btnCalModeAgenda.classList.toggle("active", mode === "agenda");
        if (calMainContainer) calMainContainer.classList.toggle("agenda-only-mode", mode === "agenda");
        if (mode === "agenda") {
          state.calendarDateFilterActive = false;
          renderAppointmentsList();
        }
        if (window.SenAudio && SenAudio.tick) SenAudio.tick();
      }
      if (btnCalModeMonth) btnCalModeMonth.addEventListener("click", () => setCalendarDisplayMode("month"));
      if (btnCalModeAgenda) btnCalModeAgenda.addEventListener("click", () => setCalendarDisplayMode("agenda"));

      // Selected Day Bar Buttons (Book Day & Clear Day Filter)
      document.getElementById("btn-cal-clear-day-filter")?.addEventListener("click", () => {
        state.calendarDateFilterActive = false;
        renderAppointmentsList();
      });
      document.getElementById("btn-cal-book-selected-day")?.addEventListener("click", () => {
        openAppointmentModal();
        const dateInput = document.getElementById("apt-input-date");
        if (dateInput && state.selectedCalendarDate) dateInput.value = state.selectedCalendarDate;
      });`;

if (!html.includes(oldMonthNavJs)) throw new Error('Could not find oldMonthNavJs');
html = html.replace(oldMonthNavJs, newMonthNavJs);

// Update Day Cell click to activate selected-day filtering in Agenda panel
const oldDayCellClick = `        // Day cell click -> Selects day
        const dayCell = e.target.closest("[data-cal-date]");
        if (dayCell) {
          state.selectedCalendarDate = dayCell.dataset.calDate;
          renderCalendarMonthGrid();
          showToast(\`Selected \${state.selectedCalendarDate}\`, "info");
          return;
        }`;

const newDayCellClick = `        // Day cell click -> Selects day & filters Agenda panel
        const dayCell = e.target.closest("[data-cal-date]");
        if (dayCell) {
          const clickedDate = dayCell.dataset.calDate;
          if (state.selectedCalendarDate === clickedDate && state.calendarDateFilterActive) {
            state.calendarDateFilterActive = false;
          } else {
            state.selectedCalendarDate = clickedDate;
            state.calendarDateFilterActive = true;
          }
          renderCalendarMonthGrid();
          renderAppointmentsList();
          return;
        }`;

if (!html.includes(oldDayCellClick)) throw new Error('Could not find oldDayCellClick');
html = html.replace(oldDayCellClick, newDayCellClick);
console.log('[✓] Wired Month/Agenda mode switcher, live current month, day filtering, and clean appointment cards');

// Save index.html
fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate JS compilation
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log(`  ✓ Script block ${count} compiled cleanly (${code.length} bytes)`);
  } catch (err) {
    console.error(`  ✗ Script block ${count} syntax error:`, err.message);
    process.exit(1);
  }
}
console.log('>>> BUSINESS CALENDAR UI FIXES COMPLETE <<<');
