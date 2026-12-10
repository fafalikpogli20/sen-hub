const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== REDESIGNING SEN EXECUTIVE CALENDAR STUDIO (MONTHLY VIEW + AGENDA LIST) ===');

// ---------------------------------------------------------------------------
// 1. Replace Calendar CSS block with Modern Architectural Monthly + Timeline CSS
// ---------------------------------------------------------------------------
const cssStartMarker = `    /* ==========================================================================
       BUSINESS CALENDAR & APPOINTMENTS SYNC STYLES (POLISHED EXECUTIVE UI)
       ========================================================================== */`;
const cssEndMarker = `    .btn-add-partner-sync {`;

const cssStartIdx = html.indexOf(cssStartMarker);
const cssEndIdx = html.indexOf(cssEndMarker);
if (cssStartIdx === -1 || cssEndIdx === -1) {
  throw new Error('Could not locate Business Calendar CSS block');
}

const redesignedCalendarCss = `    /* ==========================================================================
       SEN EXECUTIVE CALENDAR STUDIO — REDESIGNED MONTHLY VIEW & AGENDA TIMELINE
       ========================================================================== */
    /* Shared KPI Metrics Grid (kept for compatibility across tabs) */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      width: 100%;
    }
    @media (max-width: 1120px) {
      .metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .metric-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 15px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow-sm);
      min-width: 0;
    }
    .metric-icon {
      width: 42px;
      height: 42px;
      border-radius: var(--radius-lg);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .metric-content { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
    .metric-label { font-size: 0.7rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
    .metric-val { font-family: var(--font-display); font-size: 1.45rem; font-weight: 800; color: var(--text-main); line-height: 1.15; }
    .metric-trend { font-size: 0.68rem; font-weight: 700; color: var(--text-muted); }
    .metric-trend.trend-up { color: var(--emerald); }

    /* Compact Executive Calendar Command Header */
    .cal-studio-header {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 18px 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: var(--shadow-sm);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }

    .cal-studio-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .cal-studio-title-group {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .cal-studio-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cal-studio-title-row h2 {
      font-family: var(--font-display);
      font-size: 1.45rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--text-main);
      margin: 0;
    }

    .cal-studio-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cal-view-segmented {
      display: inline-flex;
      align-items: center;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 4px;
      gap: 4px;
    }

    .cal-view-segmented .c-view-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      font-size: 0.78rem;
      font-weight: 700;
      border-radius: var(--radius-md);
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.16s ease;
    }

    .cal-view-segmented .c-view-pill:hover {
      color: var(--text-main);
    }

    .cal-view-segmented .c-view-pill.active {
      background: var(--bg-surface);
      color: var(--primary);
      box-shadow: 0 2px 8px rgba(16, 42, 67, 0.1);
    }

    /* Compact Inline KPI Strip + AI Concierge Bar */
    .cal-studio-meta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border-color);
      flex-wrap: wrap;
    }

    .cal-inline-stats {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .cal-stat-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      font-size: 0.74rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .cal-stat-chip strong {
      color: var(--text-main);
      font-weight: 800;
      font-size: 0.82rem;
    }

    .cal-stat-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      flex-shrink: 0;
    }

    .cal-ai-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid rgba(124, 58, 237, 0.28);
      background: linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(15, 118, 110, 0.1));
      color: #6d28d9;
      font-size: 0.75rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.16s ease;
    }

    [data-theme="dark"] .cal-ai-pill-btn {
      color: #c4b5fd;
      background: linear-gradient(135deg, rgba(124, 58, 237, 0.22), rgba(15, 118, 110, 0.22));
    }

    .cal-ai-pill-btn:hover {
      transform: translateY(-1px);
      border-color: rgba(124, 58, 237, 0.55);
      box-shadow: 0 4px 14px rgba(124, 58, 237, 0.18);
    }

    /* Slim Horizontal Partner Quick-Book Strip */
    .cal-partner-quick-ribbon {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 9px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .cal-partner-quick-ribbon::-webkit-scrollbar { display: none; }

    /* Main Calendar Workspace Grid */
    .calendar-container {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(330px, 390px);
      gap: 20px;
      align-items: start;
      width: 100%;
    }

    .calendar-container > * {
      min-width: 0;
    }

    /* Full-Width Agenda List Mode */
    .calendar-container.agenda-only-mode {
      grid-template-columns: minmax(0, 1fr);
    }

    .calendar-container.agenda-only-mode .calendar-board-col {
      display: none;
    }

    @media (max-width: 1120px) {
      .calendar-container {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    body.mode-mobile .calendar-container {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 14px !important;
    }

    /* ==========================================================================
       REDESIGNED MONTHLY VIEW (ARCHITECTURAL HAIRLINE GRID)
       ========================================================================== */
    .calendar-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: 20px;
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
      flex-wrap: wrap;
      gap: 12px;
    }

    .calendar-month-title {
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      letter-spacing: -0.025em;
    }

    .calendar-month-badge {
      font-size: 0.72rem;
      font-weight: 700;
      background: rgba(17, 168, 150, 0.12);
      color: #0f766e;
      padding: 4px 11px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    [data-theme="dark"] .calendar-month-badge {
      color: #5eead4;
      background: rgba(17, 168, 150, 0.2);
    }

    .calendar-nav-controls {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: var(--bg-subtle);
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }

    .calendar-nav-controls button {
      border: none;
      background: transparent;
      color: var(--text-main);
      font-size: 0.78rem;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .calendar-nav-controls button:hover {
      background: var(--bg-surface);
      color: var(--primary);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    }

    /* Seamless Hairline Calendar Surface */
    .cal-month-frame {
      border: 1px solid var(--border-color);
      border-radius: 16px;
      overflow: hidden;
      background: var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .calendar-grid-header {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 1px;
      background: var(--border-color);
    }

    .calendar-grid-header span {
      background: var(--bg-subtle);
      text-align: center;
      font-size: 0.69rem;
      font-weight: 800;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 10px 4px;
    }

    .calendar-grid-header span:first-child,
    .calendar-grid-header span:last-child {
      color: var(--text-subtle);
    }

    .calendar-grid-days {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 1px;
      background: var(--border-color);
      width: 100%;
    }

    .calendar-day-cell {
      min-height: 108px;
      min-width: 0;
      padding: 8px 7px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: var(--bg-surface);
      transition: background 0.15s ease, box-shadow 0.15s ease;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .calendar-day-cell.is-weekend {
      background: color-mix(in srgb, var(--bg-subtle) 58%, var(--bg-surface));
    }

    .calendar-day-cell:hover {
      background: color-mix(in srgb, var(--primary-soft) 55%, var(--bg-surface));
      z-index: 2;
    }

    .calendar-day-cell.other-month {
      background: color-mix(in srgb, var(--bg-subtle) 75%, transparent);
      cursor: default;
      pointer-events: none;
    }

    .calendar-day-cell.other-month .calendar-day-num {
      opacity: 0.35;
    }

    .calendar-day-cell.today {
      background: rgba(17, 168, 150, 0.06);
    }

    .calendar-day-cell.selected {
      background: rgba(17, 168, 150, 0.10);
      box-shadow: inset 0 0 0 2px var(--primary);
      z-index: 3;
    }

    .calendar-day-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin-bottom: 2px;
    }

    .calendar-day-num {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--text-main);
      width: 26px;
      height: 26px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      line-height: 1;
      flex-shrink: 0;
    }

    .calendar-day-cell.today .calendar-day-num {
      background: linear-gradient(135deg, #102A43 0%, #11A896 100%);
      color: #ffffff;
      font-weight: 800;
      box-shadow: 0 3px 8px rgba(16, 42, 67, 0.32);
    }

    .cal-day-quick-add {
      width: 20px;
      height: 20px;
      border-radius: 6px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.85rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      cursor: pointer;
      opacity: 0;
      transition: all 0.14s ease;
      padding: 0;
      line-height: 1;
    }

    .calendar-day-cell:hover .cal-day-quick-add,
    .calendar-day-cell.selected .cal-day-quick-add {
      opacity: 1;
    }

    .cal-day-quick-add:hover {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }

    /* Refined Frosted Soft-Tint Event Pills (Monthly View) */
    .cal-day-events-stack {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .calendar-apt-chip {
      font-size: 0.67rem;
      font-weight: 700;
      padding: 3px 6px;
      border-radius: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
      display: flex;
      align-items: center;
      gap: 4px;
      max-width: 100%;
      min-width: 0;
      border-left: 3px solid transparent;
      transition: transform 0.14s ease, filter 0.14s ease;
    }

    .calendar-apt-chip:hover {
      transform: translateX(1px);
      filter: brightness(0.96);
    }

    .calendar-apt-chip.partner-sync {
      background: rgba(17, 168, 150, 0.14);
      color: #0d5d57;
      border-left-color: #11A896;
    }

    .calendar-apt-chip.rfp-review {
      background: rgba(37, 99, 235, 0.12);
      color: #1e40af;
      border-left-color: #2563eb;
    }

    .calendar-apt-chip.escrow-closing {
      background: rgba(242, 184, 75, 0.22);
      color: #92400e;
      border-left-color: #d97706;
    }

    .calendar-apt-chip.mentorship {
      background: rgba(124, 58, 237, 0.12);
      color: #5b21b6;
      border-left-color: #7c3aed;
    }

    [data-theme="dark"] .calendar-apt-chip.partner-sync { background: rgba(17, 168, 150, 0.24); color: #99f6e4; }
    [data-theme="dark"] .calendar-apt-chip.rfp-review { background: rgba(37, 99, 235, 0.28); color: #bfdbfe; }
    [data-theme="dark"] .calendar-apt-chip.escrow-closing { background: rgba(217, 119, 6, 0.26); color: #fde68a; }
    [data-theme="dark"] .calendar-apt-chip.mentorship { background: rgba(124, 58, 237, 0.26); color: #ddd6fe; }

    .cal-chip-time {
      font-size: 0.61rem;
      opacity: 0.85;
      font-weight: 800;
      flex-shrink: 0;
    }

    .cal-chip-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    .cal-day-more-tag {
      font-size: 0.63rem;
      font-weight: 800;
      color: var(--primary);
      padding-left: 4px;
    }

    /* Mobile Dot Indicators (shown on narrow screens & mobile simulator) */
    .cal-day-dots {
      display: none;
      align-items: center;
      justify-content: center;
      gap: 3px;
      flex-wrap: wrap;
      margin-top: 2px;
    }

    .cal-day-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      display: inline-block;
    }

    .cal-legend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 14px;
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .cal-legend-items {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .cal-legend-dot {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
    }

    .cal-legend-dot i {
      width: 9px;
      height: 9px;
      border-radius: 3px;
      display: inline-block;
    }

    /* ==========================================================================
       REDESIGNED AGENDA LIST & CHRONOLOGICAL TIMELINE
       ========================================================================== */
    .cal-agenda-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .cal-agenda-toolbar {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }

    .calendar-container.agenda-only-mode .cal-agenda-toolbar {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
    }

    .cal-agenda-search-wrap {
      position: relative;
      flex: 1 1 220px;
      max-width: 380px;
    }

    .cal-agenda-search-wrap input {
      width: 100%;
      height: 36px;
      padding: 0 12px 0 32px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      background: var(--bg-subtle);
      color: var(--text-main);
      font-size: 0.78rem;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .cal-agenda-search-wrap input:focus {
      border-color: var(--primary);
      background: var(--bg-surface);
    }

    .cal-agenda-search-wrap svg {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }

    .cal-filter-pills-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .cal-selected-day-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 10px 14px;
      margin-bottom: 14px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, rgba(16, 42, 67, 0.06), rgba(17, 168, 150, 0.1));
      border: 1px solid rgba(17, 168, 150, 0.28);
      font-size: 0.76rem;
    }

    /* Date-Grouped Timeline Sections */
    .cal-date-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 18px;
    }

    .cal-date-group:last-child {
      margin-bottom: 0;
    }

    .cal-date-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--border-color);
    }

    .cal-date-badge-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .cal-date-tearoff {
      width: 40px;
      height: 42px;
      border-radius: 10px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      line-height: 1;
    }

    .cal-date-tearoff.is-today {
      background: linear-gradient(135deg, #102A43 0%, #11A896 100%);
      border-color: transparent;
      color: #fff;
    }

    .cal-date-tearoff .m-abbr {
      font-size: 0.56rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      opacity: 0.8;
    }

    .cal-date-tearoff .d-num {
      font-size: 1rem;
      font-weight: 800;
      margin-top: 2px;
    }

    /* Chronological Timeline Row Card */
    .cal-timeline-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
      padding: 14px 16px;
      border-radius: 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-left: 4px solid var(--primary);
      transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      min-width: 0;
    }

    .cal-timeline-row:hover {
      border-color: rgba(17, 168, 150, 0.45);
      box-shadow: 0 8px 22px -6px rgba(16, 42, 67, 0.12);
      transform: translateY(-1px);
    }

    .cal-timeline-row.type-partner_sync { border-left-color: #11A896; }
    .cal-timeline-row.type-rfp_review { border-left-color: #2563eb; }
    .cal-timeline-row.type-escrow_closing { border-left-color: #d97706; }
    .cal-timeline-row.type-mentorship { border-left-color: #7c3aed; }

    /* Full-width Agenda List uses a crisp 3-column horizontal timeline layout */
    .calendar-container.agenda-only-mode .cal-timeline-row {
      grid-template-columns: 122px minmax(0, 1fr) auto;
      align-items: center;
      gap: 18px;
      padding: 16px 20px;
    }

    .cal-tl-time-col {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .calendar-container.agenda-only-mode .cal-tl-time-col {
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      border-right: 1px solid var(--border-color);
      padding-right: 16px;
      gap: 4px;
    }

    .cal-tl-start {
      font-size: 0.88rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .cal-tl-end {
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .cal-tl-main {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    .cal-tl-meta-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 0.74rem;
      color: var(--text-muted);
    }

    .cal-tl-partner-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px 3px 4px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      font-size: 0.73rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .cal-tl-avatar {
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: linear-gradient(135deg, #102A43, #11A896);
      color: #fff;
      font-size: 0.6rem;
      font-weight: 800;
      display: grid;
      place-items: center;
    }

    .cal-tl-notes {
      font-size: 0.74rem;
      color: var(--text-muted);
      line-height: 1.45;
      background: var(--bg-subtle);
      padding: 7px 10px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }

    .cal-tl-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px dashed var(--border-color);
      flex-wrap: wrap;
    }

    .calendar-container.agenda-only-mode .cal-tl-actions {
      border-top: none;
      padding-top: 0;
      justify-content: flex-end;
      flex-shrink: 0;
    }

    .apt-synced-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(17, 168, 150, 0.12);
      color: #0f766e;
      font-size: 0.66rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
    }

    [data-theme="dark"] .apt-synced-badge {
      color: #5eead4;
      background: rgba(17, 168, 150, 0.22);
    }

    /* Mobile & Simulator Calendar Responsive Refinements */
    body.mode-mobile .cal-studio-header { padding: 14px; }
    body.mode-mobile .calendar-card { padding: 14px 12px; border-radius: 16px; }
    body.mode-mobile .calendar-day-cell { min-height: 54px; padding: 5px 2px; align-items: center; justify-content: flex-start; }
    body.mode-mobile .calendar-day-top { justify-content: center; width: 100%; margin-bottom: 0; }
    body.mode-mobile .cal-day-quick-add,
    body.mode-mobile .cal-day-events-stack { display: none !important; }
    body.mode-mobile .cal-day-dots { display: flex !important; }
    body.mode-mobile .calendar-container.agenda-only-mode .cal-timeline-row {
      grid-template-columns: 1fr;
      gap: 10px;
      padding: 14px;
    }
    body.mode-mobile .calendar-container.agenda-only-mode .cal-tl-time-col {
      flex-direction: row;
      border-right: none;
      padding-right: 0;
    }
    body.mode-mobile .calendar-container.agenda-only-mode .cal-tl-actions {
      border-top: 1px dashed var(--border-color);
      padding-top: 8px;
      justify-content: space-between;
    }

    @media (max-width: 768px) {
      .cal-studio-header { padding: 14px; }
      .calendar-card { padding: 14px 12px; border-radius: 16px; }
      .calendar-day-cell { min-height: 56px; padding: 5px 2px; align-items: center; }
      .calendar-day-top { justify-content: center; width: 100%; margin-bottom: 0; }
      .cal-day-quick-add,
      .cal-day-events-stack { display: none !important; }
      .cal-day-dots { display: flex !important; }
      .calendar-container.agenda-only-mode .cal-timeline-row {
        grid-template-columns: 1fr;
        gap: 10px;
        padding: 14px;
      }
      .calendar-container.agenda-only-mode .cal-tl-time-col {
        flex-direction: row;
        border-right: none;
        padding-right: 0;
      }
      .calendar-container.agenda-only-mode .cal-tl-actions {
        border-top: 1px dashed var(--border-color);
        padding-top: 8px;
        justify-content: space-between;
      }
    }

`;

html = html.slice(0, cssStartIdx) + redesignedCalendarCss + html.slice(cssEndIdx);
console.log('[✓] Replaced Calendar CSS with modern architectural Monthly View & Agenda Timeline styles');

// ---------------------------------------------------------------------------
// 2. Replace entire #view-calendar HTML section with clean Executive Calendar Studio
// ---------------------------------------------------------------------------
const viewCalStart = `          <!-- ================================================================
               VIEW 10: BUSINESS CALENDAR & PARTNER APPOINTMENTS
               ================================================================ -->
          <section class="page-view" id="view-calendar">`;

const viewCalEnd = `          </section>

          <!-- ========================================================================
               VIEW: COMPANY REGISTRATION & INCORPORATION STUDIO (ORC GHANA)`;

const vStartIdx = html.indexOf(viewCalStart);
const vEndIdx = html.indexOf(viewCalEnd);
if (vStartIdx === -1 || vEndIdx === -1) {
  throw new Error('Could not locate #view-calendar HTML section');
}

const redesignedViewCalendarHtml = `          <!-- ================================================================
               VIEW 10: BUSINESS CALENDAR & PARTNER APPOINTMENTS (REDESIGNED)
               ================================================================ -->
          <section class="page-view" id="view-calendar">
            <!-- Unified Executive Calendar Command Header -->
            <div class="cal-studio-header">
              <div class="cal-studio-top">
                <div class="cal-studio-title-group">
                  <div class="cal-studio-title-row">
                    <h2>Business Calendar</h2>
                    <span class="badge" style="background: rgba(17, 168, 150, 0.14); color: var(--teal); font-weight: 800; font-size: 0.7rem;">● Partner Auto-Sync</span>
                  </div>
                  <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">Executive schedule, partner onboarding syncs, RFP sessions &amp; escrow closings.</p>
                </div>

                <div class="cal-studio-actions">
                  <!-- Primary View Switcher: Monthly View vs Agenda List -->
                  <div class="cal-view-segmented" role="tablist" aria-label="Calendar layout mode">
                    <button class="c-view-pill active" id="cal-mode-month" data-cal-view="month" type="button" role="tab" aria-selected="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <span>Monthly View</span>
                    </button>
                    <button class="c-view-pill" id="cal-mode-agenda" data-cal-view="agenda" type="button" role="tab" aria-selected="false">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                      <span>Agenda List</span>
                    </button>
                  </div>

                  <button class="btn-primary" id="btn-open-new-appointment" type="button" style="background: linear-gradient(135deg, #102A43 0%, #11A896 100%); border: none;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span>Schedule</span>
                  </button>
                </div>
              </div>

              <!-- Compact Inline Metrics + AI Meeting Concierge -->
              <div class="cal-studio-meta-bar">
                <div class="cal-inline-stats">
                  <span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #102A43;"></span><strong id="kpi-cal-total-count">5</strong> Scheduled</span>
                  <span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #11A896;"></span><strong id="kpi-cal-synced-count">3</strong> Partner Syncs</span>
                  <span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #d97706;"></span><strong id="kpi-cal-week-count">3</strong> This Week</span>
                  <span class="cal-stat-chip"><span class="cal-stat-dot" style="background: #10b981;"></span><strong id="kpi-cal-sla-rate">100%</strong> SLA</span>
                </div>

                <button class="cal-ai-pill-btn" id="btn-quick-briefing-next" type="button" title="Generate AI executive dossier for your next meeting">
                  <span>🤖</span>
                  <span>AI Brief Next Meeting</span>
                </button>
              </div>
            </div>

            <!-- Slim Quick-Book Partner Strip -->
            <div class="cal-partner-quick-ribbon">
              <span style="font-size: 0.74rem; font-weight: 800; color: var(--text-muted); white-space: nowrap; flex-shrink: 0;">
                🤝 Quick Book:
              </span>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: nowrap;" id="cal-quick-partner-pills">
                <!-- Populated dynamically by renderCalendarPartnerPills() -->
              </div>
            </div>

            <!-- Calendar Workspace: Monthly Board + Chronological Agenda List -->
            <div class="calendar-container" id="calendar-main-container">
              <!-- LEFT: Architectural Monthly View -->
              <div class="calendar-card calendar-board-col">
                <div class="calendar-month-nav">
                  <div class="calendar-month-title" id="cal-display-month">
                    <span>December 2026</span>
                  </div>

                  <div class="calendar-nav-controls">
                    <button id="btn-cal-prev-month" type="button" title="Previous Month">&lsaquo; Prev</button>
                    <button id="btn-cal-today" type="button" title="Jump to Today">Today</button>
                    <button id="btn-cal-next-month" type="button" title="Next Month">Next &rsaquo;</button>
                  </div>
                </div>

                <!-- Seamless Hairline 7-Day Grid -->
                <div class="cal-month-frame">
                  <div class="calendar-grid-header">
                    <span>Sun</span>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>
                  <div class="calendar-grid-days" id="calendar-month-cells">
                    <!-- Populated dynamically by renderCalendarMonthGrid() -->
                  </div>
                </div>

                <!-- Clean Category Legend -->
                <div class="cal-legend-row">
                  <div class="cal-legend-items">
                    <span class="cal-legend-dot"><i style="background:#11A896;"></i> Partner Sync</span>
                    <span class="cal-legend-dot"><i style="background:#2563eb;"></i> RFP Review</span>
                    <span class="cal-legend-dot"><i style="background:#d97706;"></i> Escrow Closing</span>
                    <span class="cal-legend-dot"><i style="background:#7c3aed;"></i> Mentorship</span>
                  </div>
                  <span>Click a date to filter &bull; Hover &amp; click <strong>+</strong> to book</span>
                </div>
              </div>

              <!-- RIGHT (or FULL-WIDTH in Agenda List Mode): Chronological Agenda Timeline -->
              <div class="calendar-agenda-col" style="display: flex; flex-direction: column; gap: 14px; min-width: 0;">
                <div class="calendar-card" style="padding: 18px 20px;">
                  <div class="cal-agenda-header">
                    <div>
                      <strong style="font-size: 1.02rem; color: var(--text-main); font-family: var(--font-display);" id="cal-agenda-heading">Agenda Timeline</strong>
                      <div style="font-size: 0.72rem; color: var(--text-muted);" id="cal-agenda-subheading">Chronological upcoming sessions &amp; notes</div>
                    </div>
                    <span class="badge" id="cal-filter-badge" style="background: var(--bg-subtle); color: var(--primary); font-size: 0.7rem; border: 1px solid var(--border-color); font-weight: 700;">All Sessions</span>
                  </div>

                  <!-- Selected Date Filter Bar (appears when clicking a specific day in Monthly View) -->
                  <div class="cal-selected-day-bar" id="cal-selected-day-bar" style="display: none;">
                    <div style="display: flex; align-items: center; gap: 6px; font-weight: 700; color: var(--text-main);">
                      <span>📅</span>
                      <span id="cal-selected-day-label">Selected Date</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <button type="button" id="btn-cal-book-selected-day" style="border: none; background: var(--primary); color: #fff; font-size: 0.7rem; font-weight: 700; padding: 4px 10px; border-radius: var(--radius-sm); cursor: pointer;">+ Book Day</button>
                      <button type="button" id="btn-cal-clear-day-filter" style="border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-muted); font-size: 0.7rem; font-weight: 700; padding: 4px 9px; border-radius: var(--radius-sm); cursor: pointer;">Show All</button>
                    </div>
                  </div>

                  <!-- Agenda Search & Category Filter Toolbar -->
                  <div class="cal-agenda-toolbar">
                    <div class="cal-agenda-search-wrap">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                      <input type="text" id="cal-agenda-search" placeholder="Search meetings, partners, notes..." />
                    </div>
                    <div class="cal-filter-pills-row">
                      <button class="chatroom-channel-chip active" data-cal-filter="all" type="button">All</button>
                      <button class="chatroom-channel-chip" data-cal-filter="partner_sync" type="button">🤝 Partner</button>
                      <button class="chatroom-channel-chip" data-cal-filter="rfp_review" type="button">📄 RFP</button>
                      <button class="chatroom-channel-chip" data-cal-filter="escrow_closing" type="button">💰 Escrow</button>
                    </div>
                  </div>

                  <!-- Chronological Date-Grouped Agenda Feed -->
                  <div id="calendar-appointments-list">
                    <!-- Populated dynamically by renderAppointmentsList() -->
                  </div>
                </div>
              </div>
            </div>
`;

html = html.slice(0, vStartIdx) + redesignedViewCalendarHtml + html.slice(vEndIdx);
console.log('[✓] Replaced #view-calendar HTML with Executive Calendar Studio markup');

// ---------------------------------------------------------------------------
// 3. Upgrade renderCalendarMonthGrid() & renderAppointmentsList() to Date-Grouped
//    Chronological Timeline + Architectural Monthly Grid with Hover Quick-Book & Mobile Dots
// ---------------------------------------------------------------------------
const jsStartMarker = `    function renderCalendarMonthGrid() {`;
const jsEndMarker = `    // --- Core Partner Calendar Auto-Sync Function ---`;

const jsStartIdx = html.indexOf(jsStartMarker);
const jsEndIdx = html.indexOf(jsEndMarker);
if (jsStartIdx === -1 || jsEndIdx === -1) {
  throw new Error('Could not locate renderCalendarMonthGrid / renderAppointmentsList JS block');
}

const redesignedCalendarJs = `    function formatFriendlyCalDate(dateStr) {
      if (!dateStr) return { monthAbbr: "TBD", dayNum: "--", fullLabel: "Unscheduled", isToday: false, isTomorrow: false };
      const parts = String(dateStr).split("-");
      if (parts.length !== 3) return { monthAbbr: "DATE", dayNum: "--", fullLabel: dateStr, isToday: false, isTomorrow: false };
      const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (isNaN(dt.getTime())) return { monthAbbr: "DATE", dayNum: "--", fullLabel: dateStr, isToday: false, isTomorrow: false };

      const now = new Date();
      const todayKey = \`\${now.getFullYear()}-\${String(now.getMonth() + 1).padStart(2, '0')}-\${String(now.getDate()).padStart(2, '0')}\`;
      const tmr = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const tmrKey = \`\${tmr.getFullYear()}-\${String(tmr.getMonth() + 1).padStart(2, '0')}-\${String(tmr.getDate()).padStart(2, '0')}\`;

      const monthAbbrs = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
      const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

      const isToday = dateStr === todayKey;
      const isTomorrow = dateStr === tmrKey;
      const dayLabel = \`\${dayNames[dt.getDay()]}, \${monthNames[dt.getMonth()]} \${dt.getDate()}, \${dt.getFullYear()}\`;

      return {
        monthAbbr: monthAbbrs[dt.getMonth()],
        dayNum: String(dt.getDate()).padStart(2, '0'),
        fullLabel: isToday ? \`Today — \${dayLabel}\` : (isTomorrow ? \`Tomorrow — \${dayLabel}\` : dayLabel),
        isToday,
        isTomorrow
      };
    }

    function renderCalendarMonthGrid() {
      const container = document.getElementById("calendar-month-cells");
      const titleEl = document.getElementById("cal-display-month");
      if (!container) return;

      const _nowRef = new Date();
      const year = state.currentCalYear !== undefined ? state.currentCalYear : _nowRef.getFullYear();
      const month = state.currentCalMonth !== undefined ? state.currentCalMonth : _nowRef.getMonth();
      state.currentCalYear = year;
      state.currentCalMonth = month;

      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];

      const monthPrefix = \`\${year}-\${String(month + 1).padStart(2, '0')}-\`;
      const monthAptsCount = (state.appointments || []).filter(a => String(a.appointmentDate || "").startsWith(monthPrefix)).length;
      const totalAptsCount = (state.appointments || []).length;

      if (titleEl) {
        titleEl.innerHTML = \`
          <span>\${monthNames[month]} \${year}</span>
          <span class="calendar-month-badge">\${monthAptsCount} this month &bull; \${totalAptsCount} total</span>
        \`;
      }

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const prevMonthDays = new Date(year, month, 0).getDate();

      const now = new Date();
      const todayStr = \`\${now.getFullYear()}-\${String(now.getMonth() + 1).padStart(2, '0')}-\${String(now.getDate()).padStart(2, '0')}\`;

      if (!state.selectedCalendarDate) {
        state.selectedCalendarDate = todayStr;
      }

      const dotColorMap = {
        partner_sync: "#11A896",
        rfp_review: "#2563eb",
        escrow_closing: "#d97706",
        mentorship: "#7c3aed"
      };

      let cellsHtml = "";

      // 1. Previous Month Trailing Days
      for (let i = firstDay - 1; i >= 0; i--) {
        const dNum = prevMonthDays - i;
        cellsHtml += \`
          <div class="calendar-day-cell other-month">
            <div class="calendar-day-top">
              <span class="calendar-day-num">\${dNum}</span>
            </div>
          </div>
        \`;
      }

      // 2. Current Month Days
      for (let day = 1; day <= daysInMonth; day++) {
        const monthPad = String(month + 1).padStart(2, '0');
        const dayPad = String(day).padStart(2, '0');
        const dateStr = \`\${year}-\${monthPad}-\${dayPad}\`;
        const dayOfWeek = new Date(year, month, day).getDay();
        const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
        const isToday = (dateStr === todayStr);
        const isSelected = (dateStr === state.selectedCalendarDate);

        const dayApts = (state.appointments || []).filter(a => a.appointmentDate === dateStr);
        const hasApts = dayApts.length > 0;

        cellsHtml += \`
          <div class="calendar-day-cell \${isWeekend ? 'is-weekend' : ''} \${isToday ? 'today' : ''} \${isSelected ? 'selected' : ''} \${hasApts ? 'has-events' : ''}" data-cal-date="\${dateStr}">
            <div class="calendar-day-top">
              <span class="calendar-day-num">\${day}</span>
              <button type="button" class="cal-day-quick-add" data-quick-book-date="\${dateStr}" title="Schedule appointment on \${dateStr}">+</button>
            </div>

            <div class="cal-day-events-stack">
              \${dayApts.slice(0, 3).map(a => {
                const chipClass = a.type === 'partner_sync' ? 'partner-sync' :
                                  a.type === 'rfp_review' ? 'rfp-review' :
                                  a.type === 'escrow_closing' ? 'escrow-closing' : 'mentorship';
                const shortTime = (a.startTime || '').split(' ')[0];
                return \`
                  <div class="calendar-apt-chip \${chipClass}" title="\${escapeHtml(a.startTime)}: \${escapeHtml(a.title)} with \${escapeHtml(a.partnerName)}">
                    <span class="cal-chip-time">\${escapeHtml(shortTime)}</span>
                    <span class="cal-chip-title">\${escapeHtml(a.partnerName || a.title)}</span>
                  </div>
                \`;
              }).join("")}
              \${dayApts.length > 3 ? \`<span class="cal-day-more-tag">+\${dayApts.length - 3} more</span>\` : ''}
            </div>

            \${hasApts ? \`
              <div class="cal-day-dots">
                \${dayApts.slice(0, 4).map(a => \`<span class="cal-day-dot" style="background: \${dotColorMap[a.type] || '#11A896'};"></span>\`).join("")}
              </div>
            \` : ''}
          </div>
        \`;
      }

      // 3. Next Month Leading Days
      const totalCellsFilled = firstDay + daysInMonth;
      const totalTargetCells = totalCellsFilled > 35 ? 42 : 35;
      const nextDays = totalTargetCells - totalCellsFilled;

      for (let j = 1; j <= nextDays; j++) {
        cellsHtml += \`
          <div class="calendar-day-cell other-month">
            <div class="calendar-day-top">
              <span class="calendar-day-num">\${j}</span>
            </div>
          </div>
        \`;
      }

      container.innerHTML = cellsHtml;
    }

    function renderAppointmentsList() {
      const container = document.getElementById("calendar-appointments-list");
      if (!container) return;

      const filter = state.calendarFilterType || "all";
      const searchQ = (state.calendarSearchQuery || "").trim().toLowerCase();
      const dateFilter = state.calendarDateFilterActive ? state.selectedCalendarDate : "";
      let apts = (state.appointments || []).slice();

      const selBar = document.getElementById("cal-selected-day-bar");
      const selLabel = document.getElementById("cal-selected-day-label");
      const agendaHeading = document.getElementById("cal-agenda-heading");
      const agendaSub = document.getElementById("cal-agenda-subheading");

      if (selBar && selLabel) {
        if (dateFilter) {
          const info = formatFriendlyCalDate(dateFilter);
          const dayCount = apts.filter(a => a.appointmentDate === dateFilter).length;
          selBar.style.display = "flex";
          selLabel.textContent = \`\${info.fullLabel} (\${dayCount})\`;
        } else {
          selBar.style.display = "none";
        }
      }

      if (agendaHeading && agendaSub) {
        if (state.calendarDisplayMode === "agenda") {
          agendaHeading.textContent = "Full Chronological Agenda";
          agendaSub.textContent = "All upcoming sessions grouped by date";
        } else if (dateFilter) {
          agendaHeading.textContent = "Day Schedule";
          agendaSub.textContent = "Showing appointments for selected calendar date";
        } else {
          agendaHeading.textContent = "Agenda Timeline";
          agendaSub.textContent = "Chronological upcoming sessions & notes";
        }
      }

      if (dateFilter) {
        apts = apts.filter(a => a.appointmentDate === dateFilter);
      }

      if (filter !== "all") {
        apts = apts.filter(a => a.type === filter);
      }

      if (searchQ) {
        apts = apts.filter(a =>
          (a.title && a.title.toLowerCase().includes(searchQ)) ||
          (a.partnerName && a.partnerName.toLowerCase().includes(searchQ)) ||
          (a.partnerRole && a.partnerRole.toLowerCase().includes(searchQ)) ||
          (a.location && a.location.toLowerCase().includes(searchQ)) ||
          (a.notes && a.notes.toLowerCase().includes(searchQ))
        );
      }

      // Sort chronologically by date then start time
      apts.sort((a, b) => {
        const da = String(a.appointmentDate || "9999-12-31");
        const db = String(b.appointmentDate || "9999-12-31");
        if (da !== db) return da.localeCompare(db);
        return String(a.startTime || "").localeCompare(String(b.startTime || ""));
      });

      if (apts.length === 0) {
        container.innerHTML = \`
          <div style="text-align: center; padding: 36px 18px; color: var(--text-muted); background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: 14px;">
            <div style="font-size: 1.9rem; margin-bottom: 8px;">📅</div>
            <div style="font-size: 0.9rem; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">No Sessions Scheduled</div>
            <p style="font-size: 0.78rem; margin: 0 0 14px;">\${dateFilter ? \`Your schedule is open on \${escapeHtml(dateFilter)}.\` : 'No appointments match your current filter or search.'}</p>
            <div style="display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;">
              <button class="btn-primary" id="btn-empty-add-apt" type="button" style="padding: 7px 14px; font-size: 0.76rem;">+ Schedule Session</button>
              \${dateFilter ? '<button class="btn-secondary" id="btn-empty-show-all" type="button" style="padding: 7px 12px; font-size: 0.76rem;">Show All Dates</button>' : ''}
            </div>
          </div>
        \`;
        document.getElementById("btn-empty-add-apt")?.addEventListener("click", () => {
          openAppointmentModal();
          if (dateFilter) {
            const di = document.getElementById("apt-input-date");
            if (di) di.value = dateFilter;
          }
        });
        document.getElementById("btn-empty-show-all")?.addEventListener("click", () => {
          state.calendarDateFilterActive = false;
          renderAppointmentsList();
        });
        return;
      }

      // Group appointments chronologically by date
      const grouped = [];
      const groupMap = new Map();
      apts.forEach(a => {
        const key = a.appointmentDate || "Unscheduled";
        if (!groupMap.has(key)) {
          const entry = { date: key, items: [] };
          groupMap.set(key, entry);
          grouped.push(entry);
        }
        groupMap.get(key).items.push(a);
      });

      const typeMeta = {
        partner_sync: { label: "Partner Sync", bg: "rgba(17, 168, 150, 0.14)", color: "#0f766e" },
        rfp_review: { label: "RFP Review", bg: "rgba(37, 99, 235, 0.12)", color: "#1d4ed8" },
        escrow_closing: { label: "Escrow Closing", bg: "rgba(217, 119, 6, 0.15)", color: "#b45309" },
        mentorship: { label: "Mentorship", bg: "rgba(124, 58, 237, 0.14)", color: "#6d28d9" }
      };

      container.innerHTML = grouped.map(group => {
        const dInfo = formatFriendlyCalDate(group.date);
        return \`
          <div class="cal-date-group">
            <div class="cal-date-group-header">
              <div class="cal-date-badge-group">
                <div class="cal-date-tearoff \${dInfo.isToday ? 'is-today' : ''}">
                  <span class="m-abbr">\${escapeHtml(dInfo.monthAbbr)}</span>
                  <span class="d-num">\${escapeHtml(dInfo.dayNum)}</span>
                </div>
                <div>
                  <div style="font-size: 0.84rem; font-weight: 800; color: var(--text-main);">\${escapeHtml(dInfo.fullLabel)}</div>
                  <div style="font-size: 0.7rem; color: var(--text-muted);">\${group.items.length} \${group.items.length === 1 ? 'session' : 'sessions'} scheduled</div>
                </div>
              </div>
              <button type="button" class="btn-secondary" data-quick-book-date="\${escapeHtml(group.date)}" style="padding: 4px 10px; font-size: 0.7rem; font-weight: 700;">+ Add</button>
            </div>

            \${group.items.map(a => {
              const meta = typeMeta[a.type] || typeMeta.partner_sync;
              const initials = a.partnerAvatar || (a.partnerName ? a.partnerName.split(/\\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'PT');
              return \`
                <div class="cal-timeline-row type-\${escapeHtml(a.type || 'partner_sync')}" data-apt-id="\${escapeHtml(a.id)}">
                  <!-- Col 1: Time Rail -->
                  <div class="cal-tl-time-col">
                    <div>
                      <div class="cal-tl-start">\${escapeHtml(a.startTime || '10:00 AM')}</div>
                      <div class="cal-tl-end">to \${escapeHtml(a.endTime || '10:45 AM')}</div>
                    </div>
                    <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: var(--emerald); font-size: 0.64rem; font-weight: 800;">
                      \${escapeHtml(a.status || 'Confirmed')}
                    </span>
                  </div>

                  <!-- Col 2: Main Meeting Details -->
                  <div class="cal-tl-main">
                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                      <span class="badge" style="background: \${meta.bg}; color: \${meta.color}; font-size: 0.66rem; font-weight: 800;">\${meta.label}</span>
                      \${a.syncedFromPartner ? '<span class="apt-synced-badge">✨ Auto-Synced</span>' : ''}
                      \${a.roomId ? \`<button class="btn-secondary" data-open-chat-room="\${escapeHtml(a.roomId)}" type="button" style="font-size: 0.66rem; font-weight: 700; color: var(--purple); background: var(--purple-soft); border-color: rgba(124, 58, 237, 0.25); padding: 2px 8px; border-radius: 999px;">💬 #\${escapeHtml(a.roomName || 'Room')}</button>\` : ''}
                    </div>

                    <h4 style="font-size: 0.94rem; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.3;">\${escapeHtml(a.title)}</h4>

                    <div class="cal-tl-meta-row">
                      <span class="cal-tl-partner-chip">
                        <span class="cal-tl-avatar">\${escapeHtml(initials)}</span>
                        <span>\${escapeHtml(a.partnerName || 'SEN Partner')}</span>
                      </span>
                      <span>📍 \${escapeHtml(a.location || 'Virtual Deal Studio')}</span>
                    </div>

                    <div class="cal-tl-notes">
                      <span style="flex: 1; min-width: 0;">📝 \${escapeHtml(a.notes || 'No agenda notes added yet.')}</span>
                      <button class="btn-edit-apt-notes" data-edit-apt-notes="\${escapeHtml(a.id)}" type="button" style="border: none; background: none; color: var(--primary); font-size: 0.69rem; font-weight: 800; cursor: pointer; padding: 0; flex-shrink: 0;">✏️ Edit</button>
                    </div>
                  </div>

                  <!-- Col 3: Action Cluster -->
                  <div class="cal-tl-actions">
                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                      <a href="\${escapeHtml(a.meetingLink || '#')}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="padding: 6px 12px; font-size: 0.72rem; text-decoration: none;">
                        Join ↗
                      </a>
                      <button class="btn-ai-briefing" data-open-ai-briefing="\${escapeHtml(a.id)}" type="button" style="padding: 6px 10px; font-size: 0.72rem;" title="Open AI Executive Briefing">
                        ⚡ Brief
                      </button>
                    </div>
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <button class="btn-secondary" data-share-meeting-to-chat="\${escapeHtml(a.id)}" type="button" title="Share invite to chat room" style="padding: 5px 8px; font-size: 0.7rem; color: #0284c7;">📢</button>
                      <button class="btn-secondary" data-copy-meeting-invite="\${escapeHtml(a.id)}" type="button" title="Copy meeting invite" style="padding: 5px 8px; font-size: 0.7rem;">📋</button>
                      <button class="btn-secondary" data-cancel-appointment="\${escapeHtml(a.id)}" type="button" title="Cancel appointment" style="padding: 5px 8px; font-size: 0.7rem; color: var(--rose);">✕</button>
                    </div>
                  </div>
                </div>
              \`;
            }).join("")}
          </div>
        \`;
      }).join("");
    }

`;

html = html.slice(0, jsStartIdx) + redesignedCalendarJs + html.slice(jsEndIdx);
console.log('[✓] Upgraded renderCalendarMonthGrid() & renderAppointmentsList() to Date-Grouped Chronological Timeline');

// ---------------------------------------------------------------------------
// 4. Wire Agenda Search Input & Day Cell Hover Quick-Add "+" Button
// ---------------------------------------------------------------------------
const modeSwitcherAnchor = `      if (btnCalModeMonth) btnCalModeMonth.addEventListener("click", () => setCalendarDisplayMode("month"));
      if (btnCalModeAgenda) btnCalModeAgenda.addEventListener("click", () => setCalendarDisplayMode("agenda"));`;

const extraBindings = modeSwitcherAnchor + `

      // Live Search inside Agenda List
      const agendaSearchInput = document.getElementById("cal-agenda-search");
      if (agendaSearchInput) {
        agendaSearchInput.addEventListener("input", (e) => {
          state.calendarSearchQuery = e.target.value || "";
          renderAppointmentsList();
        });
      }`;

if (!html.includes('cal-agenda-search')) {
  throw new Error('Expected cal-agenda-search input');
}
if (!html.includes('state.calendarSearchQuery = e.target.value')) {
  if (!html.includes(modeSwitcherAnchor)) throw new Error('Could not find modeSwitcherAnchor');
  html = html.replace(modeSwitcherAnchor, extraBindings);
}

// Add [data-quick-book-date] delegation right before [data-cal-date] click delegation
const dayCellClickAnchor = `        // Day cell click -> Selects day & filters Agenda panel
        const dayCell = e.target.closest("[data-cal-date]");`;

const quickBookDateHandler = `        // Quick-Add "+" button on any Calendar Day or Date Group Header
        const quickBookBtn = e.target.closest("[data-quick-book-date]");
        if (quickBookBtn) {
          e.preventDefault();
          e.stopPropagation();
          const targetDate = quickBookBtn.dataset.quickBookDate;
          state.selectedCalendarDate = targetDate;
          openAppointmentModal();
          const dateInput = document.getElementById("apt-input-date");
          if (dateInput && targetDate && /^\\d{4}-\\d{2}-\\d{2}$/.test(targetDate)) {
            dateInput.value = targetDate;
          }
          return;
        }

` + dayCellClickAnchor;

if (!html.includes('data-quick-book-date') || !html.includes('quickBookBtn')) {
  if (!html.includes(dayCellClickAnchor)) throw new Error('Could not find dayCellClickAnchor');
  html = html.replace(dayCellClickAnchor, quickBookDateHandler);
}
console.log('[✓] Wired live Agenda search and 1-click hover quick-book on calendar days');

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
console.log('>>> CALENDAR STUDIO REDESIGN COMPLETE <<<');
