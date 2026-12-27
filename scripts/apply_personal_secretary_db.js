// scripts/apply_personal_secretary_db.js
// Adds per-user secretary_settings, multi-domain workspace snapshot, parameter-aware open days,
// and full Calendar + Reminders + Associates + Marketplace Personal AI Secretary engine to db.js.
const fs = require('node:fs');
const path = require('node:path');

const dbPath = path.join(__dirname, '..', 'db.js');
let src = fs.readFileSync(dbPath, 'utf8');

if (src.includes('function updateSecretarySettings(')) {
  console.log('• db.js already has Personal AI Secretary helpers');
  process.exit(0);
}

const markerStart = 'function suggestOpenCalendarDays(';
const startIdx = src.indexOf(markerStart);
if (startIdx === -1) {
  throw new Error('Could not find suggestOpenCalendarDays in db.js');
}

const replacement = `// ============================================================================
// PERSONAL AI SECRETARY SETTINGS, HELPERS & MULTI-DOMAIN ASSISTANT ENGINE
// ============================================================================
db.exec(\`
  CREATE TABLE IF NOT EXISTS secretary_settings (
    user_id TEXT PRIMARY KEY,
    assistant_name TEXT NOT NULL DEFAULT 'My Secretary',
    tone TEXT NOT NULL DEFAULT 'executive',
    work_start_hour INTEGER NOT NULL DEFAULT 9,
    work_end_hour INTEGER NOT NULL DEFAULT 17,
    include_weekends INTEGER NOT NULL DEFAULT 0,
    default_slot_minutes INTEGER NOT NULL DEFAULT 45,
    default_reminder_lead INTEGER NOT NULL DEFAULT 30,
    auto_remind_appointments INTEGER NOT NULL DEFAULT 1,
    auto_follow_up_associates INTEGER NOT NULL DEFAULT 1,
    market_alert_threshold INTEGER NOT NULL DEFAULT 5,
    default_currency TEXT NOT NULL DEFAULT 'USD',
    daily_brief_time TEXT NOT NULL DEFAULT '08:00 AM',
    focus_areas_json TEXT NOT NULL DEFAULT '["calendar","associates","marketplace","contracts"]',
    persona_notes TEXT NOT NULL DEFAULT '',
    updated_at TEXT DEFAULT (datetime('now'))
  );
\`);

function normalizeFocusAreas(raw) {
  const allowed = new Set(['calendar', 'associates', 'marketplace', 'contracts', 'internships', 'vc']);
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? parsed : raw.split(',');
    } catch (e) {
      list = raw.split(',');
    }
  }
  const cleaned = [...new Set(list.map(s => String(s || '').trim().toLowerCase()).filter(s => allowed.has(s)))];
  return cleaned.length > 0 ? cleaned : ['calendar', 'associates', 'marketplace', 'contracts'];
}

function getSecretarySettings(userOrId) {
  const userId = typeof userOrId === 'string' ? userOrId : ((userOrId && userOrId.id) || 'usr-admin');
  let row = db.prepare('SELECT * FROM secretary_settings WHERE user_id = ?').get(userId);
  if (!row) {
    db.prepare('INSERT OR IGNORE INTO secretary_settings (user_id) VALUES (?)').run(userId);
    row = db.prepare('SELECT * FROM secretary_settings WHERE user_id = ?').get(userId);
  }
  return {
    userId,
    assistantName: (row && row.assistant_name) || 'My Secretary',
    tone: (row && row.tone) || 'executive',
    workStartHour: row ? Number(row.work_start_hour) : 9,
    workEndHour: row ? Number(row.work_end_hour) : 17,
    includeWeekends: row ? Boolean(row.include_weekends) : false,
    defaultSlotMinutes: row ? Number(row.default_slot_minutes) : 45,
    defaultReminderLead: row ? Number(row.default_reminder_lead) : 30,
    autoRemindAppointments: row ? Boolean(row.auto_remind_appointments) : true,
    autoFollowUpAssociates: row ? Boolean(row.auto_follow_up_associates) : true,
    marketAlertThreshold: row ? Number(row.market_alert_threshold) : 5,
    defaultCurrency: (row && row.default_currency) || 'USD',
    dailyBriefTime: (row && row.daily_brief_time) || '08:00 AM',
    focusAreas: normalizeFocusAreas(row ? row.focus_areas_json : null),
    personaNotes: (row && row.persona_notes) || '',
    updatedAt: (row && row.updated_at) || ''
  };
}

function updateSecretarySettings(userId, patch = {}) {
  const cur = getSecretarySettings(userId);
  const assistantName = typeof patch.assistantName === 'string' && patch.assistantName.trim()
    ? patch.assistantName.trim().slice(0, 48)
    : cur.assistantName;
  const tone = ['executive', 'friendly', 'concise', 'proactive'].includes(patch.tone)
    ? patch.tone
    : cur.tone;
  const workStartHour = patch.workStartHour !== undefined
    ? Math.max(5, Math.min(18, parseInt(patch.workStartHour, 10) || 9))
    : cur.workStartHour;
  const rawEnd = patch.workEndHour !== undefined
    ? Math.max(8, Math.min(23, parseInt(patch.workEndHour, 10) || 17))
    : cur.workEndHour;
  const workEndHour = Math.max(workStartHour + 2, rawEnd);
  const includeWeekends = patch.includeWeekends !== undefined ? (patch.includeWeekends ? 1 : 0) : (cur.includeWeekends ? 1 : 0);
  const defaultSlotMinutes = [15, 30, 45, 60, 90].includes(Number(patch.defaultSlotMinutes))
    ? Number(patch.defaultSlotMinutes)
    : cur.defaultSlotMinutes;
  const defaultReminderLead = [0, 5, 10, 15, 30, 60, 120, 1440].includes(Number(patch.defaultReminderLead))
    ? Number(patch.defaultReminderLead)
    : cur.defaultReminderLead;
  const autoRemindAppointments = patch.autoRemindAppointments !== undefined ? (patch.autoRemindAppointments ? 1 : 0) : (cur.autoRemindAppointments ? 1 : 0);
  const autoFollowUpAssociates = patch.autoFollowUpAssociates !== undefined ? (patch.autoFollowUpAssociates ? 1 : 0) : (cur.autoFollowUpAssociates ? 1 : 0);
  const marketAlertThreshold = patch.marketAlertThreshold !== undefined
    ? Math.max(1, Math.min(500, parseInt(patch.marketAlertThreshold, 10) || 5))
    : cur.marketAlertThreshold;
  const defaultCurrency = ['USD', 'GHS', 'EUR', 'GBP', 'NGN'].includes(String(patch.defaultCurrency || '').toUpperCase())
    ? String(patch.defaultCurrency).toUpperCase()
    : cur.defaultCurrency;
  const dailyBriefTime = typeof patch.dailyBriefTime === 'string' && patch.dailyBriefTime.trim()
    ? patch.dailyBriefTime.trim().slice(0, 20)
    : cur.dailyBriefTime;
  const focusAreas = patch.focusAreas !== undefined ? normalizeFocusAreas(patch.focusAreas) : cur.focusAreas;
  const personaNotes = typeof patch.personaNotes === 'string' ? patch.personaNotes.trim().slice(0, 600) : cur.personaNotes;

  db.prepare(\`
    UPDATE secretary_settings
    SET assistant_name = ?, tone = ?, work_start_hour = ?, work_end_hour = ?,
        include_weekends = ?, default_slot_minutes = ?, default_reminder_lead = ?,
        auto_remind_appointments = ?, auto_follow_up_associates = ?,
        market_alert_threshold = ?, default_currency = ?, daily_brief_time = ?,
        focus_areas_json = ?, persona_notes = ?, updated_at = datetime('now')
    WHERE user_id = ?
  \`).run(
    assistantName, tone, workStartHour, workEndHour,
    includeWeekends, defaultSlotMinutes, defaultReminderLead,
    autoRemindAppointments, autoFollowUpAssociates,
    marketAlertThreshold, defaultCurrency, dailyBriefTime,
    JSON.stringify(focusAreas), personaNotes, userId
  );

  return getSecretarySettings(userId);
}

function getUserPartnerRequestsForSecretary(user) {
  const userId = (user && user.id) || 'usr-admin';
  const email = (user && user.email ? String(user.email).toLowerCase() : '');
  const isExec = Boolean(user && user.role === 'Executive Director');
  const rows = db.prepare('SELECT * FROM partner_requests ORDER BY rowid DESC').all();
  const incoming = rows.filter(r =>
    r.sender_id !== userId && (
      r.recipient_id === userId ||
      (r.recipient_email && email && String(r.recipient_email).toLowerCase() === email) ||
      (isExec && (!r.recipient_id || String(r.recipient_id).startsWith('v-')))
    )
  );
  const outgoing = rows.filter(r => r.sender_id === userId);
  return { incoming, outgoing };
}

function buildSecretaryWorkspaceSnapshot(user) {
  const userId = (user && user.id) || 'usr-admin';
  const settings = getSecretarySettings(userId);
  const todayStr = formatYMD(new Date());

  const allApts = db.prepare("SELECT * FROM calendar_appointments WHERE user_id = ? OR user_id IS NULL OR user_id = '' ORDER BY appointment_date ASC, start_time ASC").all(userId);
  const upcomingApts = allApts.filter(a => a.appointment_date >= todayStr && a.status !== 'cancelled');
  const userRems = db.prepare("SELECT * FROM calendar_reminders WHERE user_id = ? AND status IN ('active','snoozed') ORDER BY reminder_date ASC, reminder_time ASC").all(userId);
  const dueRems = userRems.filter(r => r.reminder_date <= todayStr);

  const vendors = db.prepare('SELECT id, name, company, type, country, email, phone, photo FROM vendors ORDER BY rowid DESC').all();
  const byCountry = {};
  vendors.forEach(v => {
    const c = (v.country || 'Ghana').trim() || 'Ghana';
    byCountry[c] = (byCountry[c] || 0) + 1;
  });
  const pr = getUserPartnerRequestsForSecretary(user);
  const pendingIncoming = pr.incoming.filter(r => r.status === 'pending');
  const pendingOutgoing = pr.outgoing.filter(r => r.status === 'pending');

  const isExec = Boolean(user && user.role === 'Executive Director');
  const store = db.prepare('SELECT * FROM stores WHERE user_id = ?').get(userId) || null;
  const userProducts = isExec
    ? db.prepare('SELECT * FROM products ORDER BY rowid DESC').all()
    : db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY rowid DESC').all(userId);
  const myOwnProducts = db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY rowid DESC').all(userId);
  const lowStockProducts = userProducts.filter(p => Number(p.stock_qty ?? 0) <= settings.marketAlertThreshold);
  const wholesaleCount = userProducts.filter(p => p.market_type === 'wholesale' || p.market_type === 'both').length;
  const retailCount = userProducts.filter(p => !p.market_type || p.market_type === 'retail' || p.market_type === 'both').length;

  const allOrders = db.prepare('SELECT * FROM marketplace_orders ORDER BY rowid DESC LIMIT 100').all();
  const relevantOrders = allOrders.filter(o => {
    if (isExec || o.buyer_id === userId) return true;
    try {
      const items = JSON.parse(o.items_json || '[]');
      return items.some(it => it.seller_id === userId || it.user_id === userId || (store && it.store_id === store.id));
    } catch (e) {
      return false;
    }
  });

  return {
    settings,
    calendar: {
      upcomingCount: upcomingApts.length,
      todayCount: upcomingApts.filter(a => a.appointment_date === todayStr).length,
      activeRemindersCount: userRems.length,
      dueRemindersCount: dueRems.length
    },
    associates: {
      totalCount: vendors.length,
      countryCount: Object.keys(byCountry).length,
      topCountries: Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([country, count]) => ({ country, count })),
      pendingIncomingCount: pendingIncoming.length,
      pendingOutgoingCount: pendingOutgoing.length,
      pendingIncoming: pendingIncoming.map(r => ({
        id: r.id,
        senderName: r.sender_name,
        senderCompany: r.sender_company || '',
        senderRole: r.sender_role || 'Member',
        message: r.message || '',
        createdAt: r.created_at
      }))
    },
    marketplace: {
      hasStore: Boolean(store),
      storeName: store ? store.name : \`\${(user && user.name) || 'Your'} Store\`,
      totalProducts: userProducts.length,
      myProductsCount: myOwnProducts.length,
      wholesaleCount,
      retailCount,
      lowStockCount: lowStockProducts.length,
      lowStockThreshold: settings.marketAlertThreshold,
      ordersCount: relevantOrders.length,
      pendingOrdersCount: relevantOrders.filter(o => o.status === 'pending' || o.status === 'confirmed').length
    }
  };
}

function ensureUserSecretaryWelcome(user) {
  const userId = (user && user.id) || 'usr-admin';
  const userName = (user && user.name) ? user.name.split(/\\s+/)[0] : 'Partner';
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM secretary_messages WHERE user_id = ?').get(userId).cnt;
  if (existing > 0) return;

  const settings = getSecretarySettings(userId);
  const openInfo = suggestOpenCalendarDays(14, settings.includeWeekends, {
    userId,
    workStartHour: settings.workStartHour,
    workEndHour: settings.workEndHour,
    defaultSlotMinutes: settings.defaultSlotMinutes
  });
  const topOpen = openInfo.recommended.slice(0, 2);
  const snap = buildSecretaryWorkspaceSnapshot(user);

  const welcomeText = \`Hello \${userName}! I'm **\${settings.assistantName}**, your dedicated personal AI assistant on SEN.\\n\\nI can manage your:\\n• **Calendar & Reminders** (\${snap.calendar.upcomingCount} upcoming, \${snap.calendar.activeRemindersCount} reminders)\\n• **Associates & Connections** (\${snap.associates.totalCount} associates across \${snap.associates.countryCount} countries, \${snap.associates.pendingIncomingCount} pending requests)\\n• **Marketplace & Store** (\${snap.marketplace.totalProducts} products tracked, \${snap.marketplace.lowStockCount} low-stock alerts, \${snap.marketplace.ordersCount} orders)\\n\\nNext open days: \${topOpen.map(d => \`**\${d.label}** (\${d.date})\`).join(' and ') || 'available on request'}. Type any command or open **Parameters** to customize my name, tone, hours & alerts!\`;

  db.prepare(\`
    INSERT INTO secretary_messages (id, user_id, sender, message, actions_json)
    VALUES (?, ?, 'secretary', ?, ?)
  \`).run('sec-welcome-' + crypto.randomUUID(), userId, welcomeText, JSON.stringify(topOpen.map(d => ({
    type: 'suggest_open_day',
    date: d.date,
    label: d.label,
    availability: d.availability,
    availabilityLabel: d.availabilityLabel,
    startTime: d.recommendedSlot ? d.recommendedSlot.startTime : '10:30 AM',
    endTime: d.recommendedSlot ? d.recommendedSlot.endTime : '11:15 AM',
    freeSlotsCount: d.freeSlots.length
  }))));
}

function suggestOpenCalendarDays(daysAhead = 14, includeWeekends = false, opts = {}) {
  const now = new Date();
  const baseDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthAbbrs = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const userId = opts.userId || null;
  const startHr = Number.isFinite(Number(opts.workStartHour)) ? Number(opts.workStartHour) : 9;
  const endHr = Number.isFinite(Number(opts.workEndHour)) ? Number(opts.workEndHour) : 17;
  const slotLen = Math.max(15, Math.min(120, Number(opts.defaultSlotMinutes) || 45));

  const allApts = userId
    ? db.prepare("SELECT appointment_date, start_time, end_time, title, status FROM calendar_appointments WHERE user_id = ? OR user_id IS NULL OR user_id = ''").all(userId)
    : db.prepare('SELECT appointment_date, start_time, end_time, title, status FROM calendar_appointments').all();
  const allRems = userId
    ? db.prepare("SELECT reminder_date, reminder_time, title, status FROM calendar_reminders WHERE user_id = ? AND status != 'completed'").all(userId)
    : db.prepare("SELECT reminder_date, reminder_time, title, status FROM calendar_reminders WHERE status != 'completed'").all();

  const standardSlots = [];
  const startTotal = startHr * 60;
  const endTotal = endHr * 60;
  const step = Math.max(60, slotLen + 15);
  for (let m = startTotal; m + slotLen <= endTotal && standardSlots.length < 6; m += step) {
    standardSlots.push({
      start: minutesTo12h(m),
      end: minutesTo12h(m + slotLen),
      mins: m
    });
  }
  if (standardSlots.length === 0) {
    standardSlots.push({ start: '09:00 AM', end: '09:45 AM', mins: 540 });
    standardSlots.push({ start: '02:00 PM', end: '02:45 PM', mins: 840 });
  }

  const results = [];
  const limit = Math.max(3, Math.min(30, Number(daysAhead) || 14));

  for (let offset = 0; offset < limit; offset++) {
    const dt = new Date(baseDay.getFullYear(), baseDay.getMonth(), baseDay.getDate() + offset);
    const dow = dt.getDay();
    const isWeekend = dow === 0 || dow === 6;
    if (isWeekend && !includeWeekends) continue;

    const dateStr = formatYMD(dt);
    const dayApts = allApts.filter(a => a.appointment_date === dateStr && a.status !== 'cancelled');
    const dayRems = allRems.filter(r => r.reminder_date === dateStr);

    const occupiedRanges = dayApts.map(a => {
      const s = parseTimeToMinutes(a.start_time);
      const e = a.end_time ? parseTimeToMinutes(a.end_time) : s + slotLen;
      return [s, Math.max(s + 30, e)];
    });

    const freeSlots = standardSlots.filter(slot => {
      const slotStart = slot.mins;
      const slotEnd = slot.mins + slotLen;
      return !occupiedRanges.some(([os, oe]) => slotStart < oe && slotEnd > os);
    }).map(s => ({ startTime: s.start, endTime: s.end }));

    const availability = dayApts.length === 0
      ? 'wide_open'
      : (dayApts.length === 1 ? 'light' : (freeSlots.length > 0 ? 'partial' : 'full'));

    const friendlyRel = offset === 0 ? 'Today' : (offset === 1 ? 'Tomorrow' : dayNames[dow]);
    results.push({
      date: dateStr,
      dayName: dayNames[dow],
      label: \`\${friendlyRel}, \${monthAbbrs[dt.getMonth()]} \${dt.getDate()}\`,
      isWeekend,
      appointmentCount: dayApts.length,
      reminderCount: dayRems.length,
      availability,
      availabilityLabel: availability === 'wide_open' ? 'Wide Open' : (availability === 'light' ? 'Light Schedule' : (availability === 'partial' ? 'Limited Slots' : 'Fully Booked')),
      recommendedSlot: freeSlots[0] || null,
      freeSlots,
      existingTitles: dayApts.map(a => a.title)
    });
  }

  const rank = { wide_open: 0, light: 1, partial: 2, full: 3 };
  const ranked = results.slice().sort((a, b) => {
    if (rank[a.availability] !== rank[b.availability]) return rank[a.availability] - rank[b.availability];
    return a.date.localeCompare(b.date);
  });

  return {
    chronological: results,
    recommended: ranked.filter(d => d.freeSlots.length > 0).slice(0, 6)
  };
}

function parseNaturalDateFromText(text) {
  const lower = String(text || '').toLowerCase();
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const isoMatch = lower.match(/\\b(20\\d{2}-\\d{2}-\\d{2})\\b/);
  if (isoMatch) return isoMatch[1];

  if (/\\btoday\\b/.test(lower)) return formatYMD(base);
  if (/\\btomorrow\\b|\\btmrw\\b|\\btmr\\b/.test(lower)) {
    base.setDate(base.getDate() + 1);
    return formatYMD(base);
  }
  const inDaysMatch = lower.match(/\\bin\\s+(\\d{1,2})\\s+days?\\b/);
  if (inDaysMatch) {
    base.setDate(base.getDate() + parseInt(inDaysMatch[1], 10));
    return formatYMD(base);
  }

  const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < weekdays.length; i++) {
    const rx = new RegExp(\`\\\\b(?:next\\\\s+)?\${weekdays[i]}\\\\b\`);
    if (rx.test(lower)) {
      let diff = (i - base.getDay() + 7) % 7;
      if (diff === 0 || lower.includes(\`next \${weekdays[i]}\`)) diff = diff === 0 ? 7 : diff;
      base.setDate(base.getDate() + diff);
      return formatYMD(base);
    }
  }

  const months = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
    sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };
  const monthDayMatch = lower.match(/\\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b/);
  if (monthDayMatch) {
    const mIdx = months[monthDayMatch[1]];
    const dNum = parseInt(monthDayMatch[2], 10);
    let yr = base.getFullYear();
    const candidate = new Date(yr, mIdx, dNum);
    if (candidate < base) candidate.setFullYear(yr + 1);
    return formatYMD(candidate);
  }

  return null;
}

function parseNaturalTimeFromText(text) {
  const raw = String(text || '');
  const m12 = raw.match(/\\b(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)\\b/i);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const min = parseInt(m12[2] || '0', 10);
    const ap = m12[3].toUpperCase();
    if (h >= 1 && h <= 12 && min >= 0 && min < 60) {
      return \`\${String(h).padStart(2, '0')}:\${String(min).padStart(2, '0')} \${ap}\`;
    }
  }
  const m24 = raw.match(/\\b([01]?\\d|2[0-3]):([0-5]\\d)\\b/);
  if (m24) {
    const total = parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
    return minutesTo12h(total);
  }
  if (/\\bmorning\\b/i.test(raw)) return '09:30 AM';
  if (/\\bafternoon\\b/i.test(raw)) return '02:00 PM';
  if (/\\bevening\\b/i.test(raw)) return '05:00 PM';
  return null;
}

function runMySecretaryAgent(user, promptText) {
  const userId = (user && user.id) || 'usr-admin';
  const userName = (user && user.name) ? user.name.split(/\\s+/)[0] : 'Director';
  const isExec = Boolean(user && user.role === 'Executive Director');
  const text = String(promptText || '').trim();
  const lower = text.toLowerCase();

  const settings = getSecretarySettings(userId);
  const agentName = settings.assistantName || 'My Secretary';
  const leadMins = settings.defaultReminderLead !== undefined ? settings.defaultReminderLead : 30;
  const slotMins = settings.defaultSlotMinutes || 45;
  const openInfo = suggestOpenCalendarDays(14, settings.includeWeekends || lower.includes('weekend'), {
    userId,
    workStartHour: settings.workStartHour,
    workEndHour: settings.workEndHour,
    defaultSlotMinutes: slotMins
  });
  const todayStr = formatYMD(new Date());
  const allApts = db.prepare("SELECT * FROM calendar_appointments WHERE user_id = ? OR user_id IS NULL OR user_id = '' ORDER BY appointment_date ASC, start_time ASC").all(userId);
  const upcomingApts = allApts.filter(a => a.appointment_date >= todayStr && a.status !== 'cancelled');
  const activeReminders = db.prepare("SELECT * FROM calendar_reminders WHERE user_id = ? AND status IN ('active', 'snoozed') ORDER BY reminder_date ASC, reminder_time ASC").all(userId);

  const toneOpen = (prefix) => {
    if (settings.tone === 'concise') return '';
    if (settings.tone === 'friendly') return \`Sure thing, \${userName}! \`;
    if (settings.tone === 'proactive') return \`On it, \${userName}! \`;
    return prefix || \`Done, \${userName}. \`;
  };

  // A1: Accept or Deny incoming partner request
  const prRespondMatch = lower.match(/\\b(accept|approve|confirm|deny|decline|reject)\\b.*\\b(?:partner\\s+)?request\\b(?:\\s+from)?\\s*(.*)$/i)
    || lower.match(/\\b(accept|approve|deny|decline|reject)\\b\\s+([a-z][a-z\\s.'-]{1,40})$/i);
  if (prRespondMatch && (lower.includes('request') || lower.includes('partner') || lower.includes('connection'))) {
    const actionWord = prRespondMatch[1].toLowerCase();
    const decision = ['accept', 'approve', 'confirm'].includes(actionWord) ? 'accepted' : 'denied';
    const targetRaw = (prRespondMatch[2] || '').replace(/\\b(please|now|request|partner|from)\\b/gi, '').trim().toLowerCase();
    const prData = getUserPartnerRequestsForSecretary(user);
    const pendingIn = prData.incoming.filter(r => r.status === 'pending');

    if (pendingIn.length === 0) {
      return {
        intent: 'partner_request_none',
        reply: \`\${toneOpen('')}You have no pending incoming partner requests right now, \${userName}.\`,
        actions: [],
        openDays: openInfo.recommended
      };
    }

    const matchReq = targetRaw
      ? pendingIn.find(r => (r.sender_name || '').toLowerCase().includes(targetRaw) || (r.sender_company || '').toLowerCase().includes(targetRaw) || r.id.toLowerCase() === targetRaw)
      : pendingIn[0];

    if (!matchReq) {
      return {
        intent: 'partner_request_not_found',
        reply: \`I couldn't find a pending request matching "\${targetRaw}". Here are your pending incoming requests:\\n\\n\${pendingIn.map(r => \`• **\${r.sender_name}** (\${r.sender_company || r.sender_role})\`).join('\\n')}\`,
        actions: pendingIn.slice(0, 4).map(r => ({ type: 'partner_request_pending', id: r.id, senderName: r.sender_name, senderCompany: r.sender_company })),
        openDays: openInfo.recommended
      };
    }

    db.prepare("UPDATE partner_requests SET status = ?, responded_at = datetime('now') WHERE id = ?").run(decision, matchReq.id);
    try {
      db.prepare(\`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, ?, 0, 'directory', 'grid')
      \`).run(
        'notif-' + crypto.randomUUID(),
        matchReq.sender_id,
        decision === 'accepted' ? \`🤝 Partner Request Accepted: \${user.name}\` : \`Partner Request Update: \${user.name}\`,
        decision === 'accepted'
          ? \`\${user.name} accepted your partner request via \${agentName}. You can now collaborate directly!\`
          : \`\${user.name} declined your partner request at this time.\`,
        decision === 'accepted' ? 'Partner Connected 🤝' : 'Partner Update'
      );
    } catch (e) {}

    return {
      intent: 'respond_partner_request',
      mutated: 'associates',
      partnerRequestUpdated: { id: matchReq.id, status: decision },
      reply: \`\${toneOpen()}I have **\${decision}** the partner request from **\${matchReq.sender_name}**\${matchReq.sender_company ? \` (\${matchReq.sender_company})\` : ''}.\`,
      actions: [{ type: 'partner_request_responded', id: matchReq.id, senderName: matchReq.sender_name, status: decision }],
      openDays: openInfo.recommended
    };
  }

  // A2: Add a new associate directly to Associate Directory
  const addAssocMatch = text.match(/\\b(?:add|create|register)\\s+(?:a\\s+|new\\s+)?(?:associate|partner|vendor)\\s+([A-Z][a-zA-Z0-9\\s.'-]{1,60}?)(?:\\s+(?:at|from|company)\\s+([A-Za-z0-9\\s&.'-]{2,60}?))?(?:\\s+in\\s+([A-Za-z\\s]{2,40}?))?(?:\\s+(?:as|for|category|sector)\\s+([A-Za-z\\s&/-]{2,40}))?$/i);
  if (addAssocMatch && /\\b(associate|vendor)\\b/i.test(lower)) {
    const aName = addAssocMatch[1].trim();
    const aCompany = (addAssocMatch[2] || aName + ' Group').trim();
    const aCountry = (addAssocMatch[3] || 'Ghana').trim().split(/\\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    const aType = (addAssocMatch[4] || 'Commercial Partner').trim();
    const vendorId = 'vendor-' + crypto.randomUUID().slice(0, 12);
    const initials = aName.split(/\\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'AS';

    db.prepare(\`
      INSERT INTO vendors (id, name, company, type, country, phone, email, photo, activities, pricing)
      VALUES (?, ?, ?, ?, ?, '', '', ?, ?, ?)
    \`).run(
      vendorId, aName, aCompany, aType, aCountry, initials,
      JSON.stringify([\`\${aType} Services\`, 'Added via ' + agentName]),
      JSON.stringify([{ label: 'Initial Consultation', amount: \`\${settings.defaultCurrency} 500\` }])
    );

    const createdVendor = db.prepare('SELECT * FROM vendors WHERE id = ?').get(vendorId);
    return {
      intent: 'add_associate',
      mutated: 'associates',
      createdAssociate: createdVendor,
      reply: \`\${toneOpen()}Added **\${aName}** (**\${aCompany}**) to your Associate Directory:\\n\\n• **Country:** \${aCountry}\\n• **Category:** \${aType}\\n• **Status:** Listed & searchable across the directory.\`,
      actions: [{ type: 'associate_added', id: vendorId, name: aName, company: aCompany, country: aCountry }],
      openDays: openInfo.recommended
    };
  }

  // A3: Send a partner connection request
  const connectMatch = text.match(/\\b(?:connect\\s+with|send\\s+(?:a\\s+)?partner\\s+request\\s+to|add\\s+partner|request\\s+partnership\\s+with)\\s+([A-Za-z0-9\\s&.'-]{2,60})/i);
  if (connectMatch) {
    const query = connectMatch[1].replace(/\\b(please|as a partner|now|today)\\b.*$/i, '').trim();
    const vendor = db.prepare('SELECT * FROM vendors WHERE lower(name) LIKE ? OR lower(company) LIKE ? LIMIT 1')
      .get(\`%\${query.toLowerCase()}%\`, \`%\${query.toLowerCase()}%\`);
    const targetUser = !vendor
      ? db.prepare('SELECT id, name, company, email FROM users WHERE id != ? AND (lower(name) LIKE ? OR lower(company) LIKE ?) LIMIT 1')
          .get(userId, \`%\${query.toLowerCase()}%\`, \`%\${query.toLowerCase()}%\`)
      : null;

    if (!vendor && !targetUser) {
      return {
        intent: 'associate_not_found',
        reply: \`I couldn't find an associate or member matching **"\${query}"**. Try *"list associates"* to see available partners or *"add associate \${query} at Company in Ghana"*.\`,
        actions: [],
        openDays: openInfo.recommended
      };
    }

    const reqId = 'preq-' + crypto.randomUUID();
    const recName = vendor ? vendor.name : targetUser.name;
    const recComp = vendor ? vendor.company : (targetUser.company || '');
    const recEmail = vendor ? (vendor.email || '') : (targetUser.email || '');
    const recId = targetUser ? targetUser.id : (vendor ? vendor.id : '');
    const msg = \`Hi \${recName}, \${user.name || 'I'} would like to connect as verified business partners on SEN (sent via \${agentName}).\`;

    db.prepare(\`
      INSERT INTO partner_requests (
        id, sender_id, sender_name, sender_role, sender_company, sender_avatar,
        recipient_id, recipient_name, recipient_email, vendor_id, vendor_name, vendor_company, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    \`).run(
      reqId, userId, user.name || 'SEN Member', user.role || 'Business Partner', user.company || '', user.avatar || 'SM',
      recId, recName, recEmail, vendor ? vendor.id : '', vendor ? vendor.name : recName, recComp, msg
    );

    if (settings.autoFollowUpAssociates) {
      const fuDate = new Date();
      fuDate.setDate(fuDate.getDate() + 3);
      db.prepare(\`
        INSERT INTO calendar_reminders (
          id, user_id, appointment_id, title, reminder_date, reminder_time,
          lead_minutes, priority, channel, notes, status, created_by_agent
        ) VALUES (?, ?, '', ?, ?, '10:00 AM', ?, 'normal', 'both', ?, 'active', 1)
      \`).run('rem-' + crypto.randomUUID(), userId, \`Follow up partner request: \${recName}\`, formatYMD(fuDate), leadMins, \`Auto-follow-up set by \${agentName}.\`);
    }

    return {
      intent: 'send_partner_request',
      mutated: 'associates',
      createdPartnerRequest: { id: reqId, recipientName: recName, recipientCompany: recComp, status: 'pending' },
      reply: \`\${toneOpen()}Sent a partner connection request to **\${recName}** (\${recComp || 'SEN Associate'})\${settings.autoFollowUpAssociates ? ' and added a 3-day follow-up reminder on your calendar' : ''}!\`,
      actions: [{ type: 'partner_request_sent', id: reqId, recipientName: recName, recipientCompany: recComp }],
      openDays: openInfo.recommended
    };
  }

  // A4: Show pending partner requests / List or search associates
  const isAssocListIntent = /\\b(associates?|partners?\\s+in|partner\\s+requests?|pending\\s+requests?|directory|by\\s+country)\\b/i.test(lower)
    && !/\\b(schedule|book|remind|meeting|call|sync)\\b/i.test(lower);
  if (isAssocListIntent) {
    const prData = getUserPartnerRequestsForSecretary(user);
    const pendingIn = prData.incoming.filter(r => r.status === 'pending');

    if (/\\brequest/i.test(lower)) {
      let reply = \`\${toneOpen('Here are your partner requests, ' + userName + ':\\n\\n')}\`;
      reply += \`**Incoming Pending (\${pendingIn.length}):**\\n\`;
      reply += pendingIn.length
        ? pendingIn.map(r => \`• **\${r.sender_name}** (\${r.sender_company || r.sender_role}) — "\${(r.message || '').slice(0, 70)}"\`).join('\\n')
        : '• No pending incoming requests.';
      const pendingOut = prData.outgoing.filter(r => r.status === 'pending');
      reply += \`\\n\\n**Outgoing Pending (\${pendingOut.length}):**\\n\`;
      reply += pendingOut.length
        ? pendingOut.map(r => \`• **\${r.recipient_name}** (\${r.recipient_company || 'Associate'})\`).join('\\n')
        : '• No pending outgoing requests.';
      return {
        intent: 'list_partner_requests',
        reply,
        actions: pendingIn.slice(0, 4).map(r => ({ type: 'partner_request_pending', id: r.id, senderName: r.sender_name, senderCompany: r.sender_company })),
        openDays: openInfo.recommended
      };
    }

    const allVendors = db.prepare('SELECT id, name, company, type, country, email, phone FROM vendors ORDER BY country ASC, name ASC').all();
    const countryMatch = text.match(/\\bin\\s+([A-Za-z\\s]{3,30}?)(?:\\s|$|[.,!?])/i);
    let filtered = allVendors;
    let filterDesc = 'all countries';
    if (countryMatch) {
      const cTerm = countryMatch[1].trim().toLowerCase();
      const byC = allVendors.filter(v => (v.country || 'Ghana').toLowerCase().includes(cTerm));
      if (byC.length > 0) { filtered = byC; filterDesc = countryMatch[1].trim(); }
    } else {
      const catMatch = text.match(/\\b(logistics|creative|technology|tech|energy|solar|legal|finance|fintech|marketing|consulting|retail|wholesale|agro)\\b/i);
      if (catMatch) {
        const kw = catMatch[1].toLowerCase();
        const byCat = allVendors.filter(v => (v.type || '').toLowerCase().includes(kw) || (v.company || '').toLowerCase().includes(kw));
        if (byCat.length > 0) { filtered = byCat; filterDesc = catMatch[1]; }
      }
    }

    const countryCounts = {};
    allVendors.forEach(v => {
      const c = (v.country || 'Ghana').trim() || 'Ghana';
      countryCounts[c] = (countryCounts[c] || 0) + 1;
    });
    const summaryLine = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).map(([c, n]) => \`\${c} (\${n})\`).join(', ');
    const shown = filtered.slice(0, 6);
    const reply = \`\${toneOpen()}Found **\${filtered.length} associate\${filtered.length === 1 ? '' : 's'}** (\${filterDesc}):\\n\\n\${shown.map(v => \`• **\${v.name}** — \${v.company} • *\${v.type}* [\${v.country || 'Ghana'}]\`).join('\\n')}\\n\\n**Network by Country:** \${summaryLine || 'Ghana (0)'}\${pendingIn.length ? \`\\n\\n🔔 You also have **\${pendingIn.length}** pending incoming partner request\${pendingIn.length === 1 ? '' : 's'}.\` : ''}\`;

    return {
      intent: 'list_associates',
      reply,
      actions: shown.slice(0, 3).map(v => ({ type: 'associate_card', id: v.id, name: v.name, company: v.company, country: v.country || 'Ghana' })),
      openDays: openInfo.recommended
    };
  }

  // M1: List / Create a new product in the user's storefront
  const createProdMatch = text.match(/\\b(?:list|add|post|create|publish)\\s+(?:a\\s+|new\\s+)?(?:(wholesale|retail)\\s+)?(?:product|item|ware)\\s+["']?([^"']+?)["']?(?:\\s+(?:at|for|price)\\s*(?:[$₵£€]|USD|GHS)?\\s*(\\d+(?:\\.\\d{1,2})?))(?:\\s+(?:(wholesale|retail)))?(?:\\s+(?:stock|qty|quantity)\\s+(\\d+))?(?:\\s+(?:category|in)\\s+([A-Za-z\\s&]+))?$/i);
  if (createProdMatch) {
    const pTitle = createProdMatch[2].trim().slice(0, 120);
    const pPrice = parseFloat(createProdMatch[3]);
    const marketType = (createProdMatch[1] || createProdMatch[4] || 'retail').toLowerCase() === 'wholesale' ? 'wholesale' : 'retail';
    const stockQty = createProdMatch[5] ? Math.max(1, parseInt(createProdMatch[5], 10)) : (marketType === 'wholesale' ? 40 : 15);
    const category = (createProdMatch[6] || 'General Wares').trim().slice(0, 60);

    let store = db.prepare('SELECT id, whatsapp_number, name FROM stores WHERE user_id = ?').get(userId);
    if (!store) {
      const storeId = 'store-' + crypto.randomUUID();
      const wa = (user && user.phone) || '+233244000000';
      db.prepare(\`
        INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, location)
        VALUES (?, ?, ?, 'Personal SEN storefront', ?, ?, ?, ?, 'Accra, Ghana')
      \`).run(storeId, userId, \`\${user.name || 'Partner'}'s Store\`, \`Managed by \${agentName}.\`, wa, category, (user && user.avatar) || 'ST');
      store = { id: storeId, whatsapp_number: wa, name: \`\${user.name || 'Partner'}'s Store\` };
    }

    const prodId = 'prod-' + crypto.randomUUID();
    const minOrderQty = marketType === 'wholesale' ? 10 : 1;
    const wholesalePrice = marketType === 'wholesale' ? pPrice : 0;
    db.prepare(\`
      INSERT INTO products (
        id, store_id, user_id, title, description, price, currency, category, status, images_json, whatsapp_number,
        stock_qty, market_type, min_order_qty, wholesale_price, unit_label
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', '[]', ?, ?, ?, ?, ?, ?)
    \`).run(
      prodId, store.id, userId, pTitle, \`Listed via \${agentName} personal assistant.\`,
      pPrice, settings.defaultCurrency, category, store.whatsapp_number,
      stockQty, marketType, minOrderQty, wholesalePrice, marketType === 'wholesale' ? 'carton' : 'unit'
    );

    const createdProd = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
    return {
      intent: 'marketplace_create_product',
      mutated: 'marketplace',
      createdProduct: createdProd,
      reply: \`\${toneOpen()}Listed **\${pTitle}** in **\${store.name}**:\\n\\n• **Price:** \${settings.defaultCurrency} \${pPrice.toLocaleString()}\\n• **Market:** \${marketType.toUpperCase()}\${marketType === 'wholesale' ? \` (MOQ \${minOrderQty})\` : ''}\\n• **Stock:** \${stockQty} units\\n• **Category:** \${category}\`,
      actions: [{ type: 'product_created', id: prodId, title: pTitle, price: pPrice, currency: settings.defaultCurrency, marketType, stockQty }],
      openDays: openInfo.recommended
    };
  }

  // M2: Update product price or stock
  const priceUpdateMatch = text.match(/\\b(?:update|change|set)\\s+(?:the\\s+)?price\\s+(?:of|for)\\s+["']?([^"']+?)["']?\\s+to\\s+(?:[$₵£€]|USD|GHS)?\\s*(\\d+(?:\\.\\d{1,2})?)/i);
  if (priceUpdateMatch) {
    const kw = priceUpdateMatch[1].trim();
    const newPrice = parseFloat(priceUpdateMatch[2]);
    const prod = isExec
      ? db.prepare('SELECT * FROM products WHERE lower(title) LIKE ? LIMIT 1').get(\`%\${kw.toLowerCase()}%\`)
      : db.prepare('SELECT * FROM products WHERE user_id = ? AND lower(title) LIKE ? LIMIT 1').get(userId, \`%\${kw.toLowerCase()}%\`);
    if (!prod) {
      return {
        intent: 'marketplace_not_found',
        reply: \`I couldn't find a product you own matching **"\${kw}"**. Say *"show my products"* to list your active wares.\`,
        actions: [],
        openDays: openInfo.recommended
      };
    }
    db.prepare("UPDATE products SET price = ?, updated_at = datetime('now') WHERE id = ?").run(newPrice, prod.id);
    return {
      intent: 'marketplace_update_product',
      mutated: 'marketplace',
      reply: \`\${toneOpen()}Updated price of **\${prod.title}** from \${prod.currency} \${prod.price} to **\${prod.currency} \${newPrice}**.\`,
      actions: [{ type: 'product_updated', id: prod.id, title: prod.title, price: newPrice }],
      openDays: openInfo.recommended
    };
  }

  const stockUpdateMatch = text.match(/\\b(restock|set\\s+stock\\s+(?:of|for)|update\\s+stock\\s+(?:of|for))\\s+["']?([^"']+?)["']?\\s+(?:by|to)\\s+(\\d+)/i);
  if (stockUpdateMatch) {
    const isAdd = stockUpdateMatch[1].toLowerCase().includes('restock');
    const kw = stockUpdateMatch[2].trim();
    const qty = parseInt(stockUpdateMatch[3], 10);
    const prod = isExec
      ? db.prepare('SELECT * FROM products WHERE lower(title) LIKE ? LIMIT 1').get(\`%\${kw.toLowerCase()}%\`)
      : db.prepare('SELECT * FROM products WHERE user_id = ? AND lower(title) LIKE ? LIMIT 1').get(userId, \`%\${kw.toLowerCase()}%\`);
    if (!prod) {
      return {
        intent: 'marketplace_not_found',
        reply: \`I couldn't find a product you own matching **"\${kw}"** to restock.\`,
        actions: [],
        openDays: openInfo.recommended
      };
    }
    const nextQty = isAdd ? (Number(prod.stock_qty || 0) + qty) : qty;
    const nextStatus = nextQty > 0 ? 'in_stock' : 'out_of_stock';
    db.prepare("UPDATE products SET stock_qty = ?, status = ?, updated_at = datetime('now') WHERE id = ?").run(nextQty, nextStatus, prod.id);
    return {
      intent: 'marketplace_update_product',
      mutated: 'marketplace',
      reply: \`\${toneOpen()}Updated inventory for **\${prod.title}**: **\${nextQty} units** now in stock (\${isAdd ? \`+\${qty} added\` : 'set directly'}).\`,
      actions: [{ type: 'product_updated', id: prod.id, title: prod.title, stockQty: nextQty }],
      openDays: openInfo.recommended
    };
  }

  // M3: Marketplace order status update
  const ordUpdateMatch = text.match(/\\b(?:mark|set|update)\\s+order\\s+(ORD-[A-Z0-9-]+)\\s+(?:as|to)\\s+(pending|confirmed|shipped|delivered|cancelled)\\b/i);
  if (ordUpdateMatch) {
    const ordId = ordUpdateMatch[1].toUpperCase();
    const newStatus = ordUpdateMatch[2].toLowerCase();
    const existingOrd = db.prepare('SELECT * FROM marketplace_orders WHERE upper(id) = ?').get(ordId);
    if (!existingOrd) {
      return { intent: 'order_not_found', reply: \`I couldn't find order **\${ordId}**.\`, actions: [], openDays: openInfo.recommended };
    }
    db.prepare('UPDATE marketplace_orders SET status = ? WHERE id = ?').run(newStatus, existingOrd.id);
    return {
      intent: 'marketplace_order_updated',
      mutated: 'marketplace',
      reply: \`\${toneOpen()}Updated order **\${existingOrd.id}** status to **\${newStatus.toUpperCase()}**.\`,
      actions: [{ type: 'order_updated', id: existingOrd.id, status: newStatus }],
      openDays: openInfo.recommended
    };
  }

  // M4: Marketplace summary / low stock / products / orders / search
  const isMarketIntent = /\\b(marketplace|market|my\\s+store|my\\s+products|low\\s+stock|inventory|wholesale|retail|orders?)\\b/i.test(lower)
    && !/\\b(remind|schedule|book\\s+meeting)\\b/i.test(lower);
  if (isMarketIntent) {
    const snap = buildSecretaryWorkspaceSnapshot(user);
    if (/\\blow\\s+stock|inventory|alert/i.test(lower)) {
      const prods = (isExec
        ? db.prepare('SELECT * FROM products ORDER BY stock_qty ASC').all()
        : db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY stock_qty ASC').all(userId)
      ).filter(p => Number(p.stock_qty ?? 0) <= settings.marketAlertThreshold);
      if (prods.length === 0) {
        return {
          intent: 'marketplace_low_stock',
          reply: \`\${toneOpen()}All your tracked products are comfortably above your low-stock threshold (**\${settings.marketAlertThreshold} units**)!\`,
          actions: [],
          openDays: openInfo.recommended
        };
      }
      return {
        intent: 'marketplace_low_stock',
        reply: \`⚠️ **\${prods.length} product\${prods.length === 1 ? '' : 's'} at or below your threshold (\${settings.marketAlertThreshold} units):**\\n\\n\${prods.slice(0, 6).map(p => \`• **\${p.title}** — \${p.stock_qty} left (\${p.currency} \${p.price})\`).join('\\n')}\\n\\nSay *"restock product name by 20"* or adjust stock directly inside the **Marketplace** tab.\`,
        actions: prods.slice(0, 3).map(p => ({ type: 'product_low_stock', id: p.id, title: p.title, stockQty: p.stock_qty })),
        openDays: openInfo.recommended
      };
    }

    if (/\\border/i.test(lower)) {
      const orders = isExec
        ? db.prepare('SELECT * FROM marketplace_orders ORDER BY rowid DESC LIMIT 6').all()
        : db.prepare('SELECT * FROM marketplace_orders WHERE buyer_id = ? ORDER BY rowid DESC LIMIT 6').all(userId);
      if (orders.length === 0) {
        return { intent: 'marketplace_orders', reply: \`\${toneOpen()}No marketplace orders found yet for your account.\`, actions: [], openDays: openInfo.recommended };
      }
      return {
        intent: 'marketplace_orders',
        reply: \`📦 **Recent Marketplace Orders (\${orders.length}):**\\n\\n\${orders.map(o => \`• **\${o.id}** — \${o.currency} \${o.total_amount} [\${String(o.status).toUpperCase()}] • \${o.buyer_name}\`).join('\\n')}\`,
        actions: orders.slice(0, 3).map(o => ({ type: 'order_summary', id: o.id, status: o.status, totalAmount: o.total_amount })),
        openDays: openInfo.recommended
      };
    }

    let prods = isExec || /\\bsearch|find|browse\\b/i.test(lower)
      ? db.prepare('SELECT * FROM products ORDER BY rowid DESC').all()
      : db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY rowid DESC').all(userId);
    if (prods.length === 0) prods = db.prepare('SELECT * FROM products ORDER BY rowid DESC').all();
    if (/\\bwholesale\\b/i.test(lower) && !/\\bretail\\b/i.test(lower)) {
      prods = prods.filter(p => p.market_type === 'wholesale' || p.market_type === 'both');
    } else if (/\\bretail\\b/i.test(lower) && !/\\bwholesale\\b/i.test(lower)) {
      prods = prods.filter(p => !p.market_type || p.market_type === 'retail' || p.market_type === 'both');
    }
    const qMatch = text.match(/\\b(?:for|about)\\s+([A-Za-z0-9\\s]{2,30})/i);
    if (qMatch) {
      const kw = qMatch[1].trim().toLowerCase();
      const matched = prods.filter(p => (p.title || '').toLowerCase().includes(kw) || (p.category || '').toLowerCase().includes(kw));
      if (matched.length) prods = matched;
    }

    const shown = prods.slice(0, 5);
    const reply = \`🛒 **Marketplace Snapshot — \${snap.marketplace.storeName}**\\n• **Products:** \${snap.marketplace.totalProducts} (\${snap.marketplace.wholesaleCount} wholesale, \${snap.marketplace.retailCount} retail)\\n• **Low-Stock Alerts (≤\${settings.marketAlertThreshold}):** \${snap.marketplace.lowStockCount}\\n• **Orders:** \${snap.marketplace.ordersCount} (\${snap.marketplace.pendingOrdersCount} active)\\n\\n**Top Listings (\${shown.length}):**\\n\${shown.map(p => \`• **\${p.title}** — \${p.currency} \${p.price} • Stock: \${p.stock_qty ?? 0} [\${String(p.market_type || 'retail').toUpperCase()}]\`).join('\\n') || '• No listings yet — try: *"list product Organic Shea Butter price 45 retail stock 30"*'}\`;
    return { intent: 'marketplace_summary', reply, actions: [], openDays: openInfo.recommended };
  }

  // Intent 1: SET A REMINDER
  const isReminderIntent = /\\b(remind|reminder|don'?t forget|alert me|notify me|ping me|set a reminder|add reminder)\\b/i.test(lower)
    && !/\\b(show|list|what|check|my)\\s+(my\\s+)?reminders?\\b/i.test(lower);

  if (isReminderIntent) {
    const parsedDate = parseNaturalDateFromText(text) || (openInfo.chronological[0] ? openInfo.chronological[0].date : todayStr);
    const parsedTime = parseNaturalTimeFromText(text) || '09:00 AM';
    const priority = /\\b(urgent|asap|critical|immediately|important)\\b/i.test(lower) ? 'urgent' : 'high';

    let cleanTitle = text
      .replace(/^(please\\s+)?(my\\s+secretary[,:]?\\s*)?(set\\s+(?:a\\s+)?reminder\\s*(?:to|for|about)?\\b|remind\\s+me\\s*(?:to|about|for)?\\b|don'?t\\s+forget\\s*(?:to)?\\b|alert\\s+me\\s*(?:to|about)?\\b|notify\\s+me\\s*(?:to|about)?\\b)\\s*/i, '')
      .replace(/\\b(today|tomorrow|tmrw|tmr|next\\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|on\\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|on\\s+20\\d{2}-\\d{2}-\\d{2}|in\\s+\\d{1,2}\\s+days?)\\b/gi, '')
      .replace(/\\bat\\s+\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)\\b/gi, '')
      .replace(/\\b\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)\\b/gi, '')
      .replace(/\\b(in\\s+the\\s+)?(morning|afternoon|evening)\\b/gi, '')
      .replace(/^\\s*(to|about|for)\\b\\s*/i, '')
      .replace(/\\s+/g, ' ')
      .replace(/^[\\s,.:;-]+|[\\s,.:;-]+$/g, '');

    if (!cleanTitle || cleanTitle.length < 3) cleanTitle = 'Executive Calendar Follow-up';
    else cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

    const remId = 'rem-' + crypto.randomUUID();
    db.prepare(\`
      INSERT INTO calendar_reminders (
        id, user_id, appointment_id, title, reminder_date, reminder_time,
        lead_minutes, priority, channel, notes, status, created_by_agent
      ) VALUES (?, ?, '', ?, ?, ?, ?, ?, 'both', ?, 'active', 1)
    \`).run(remId, userId, cleanTitle, parsedDate, parsedTime, leadMins, priority, \`Scheduled by \${agentName} from: "\${text.slice(0, 180)}"\`);

    try {
      db.prepare(\`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, 'Calendar Reminder 🔔', 0, 'calendar', 'month')
      \`).run('notif-' + crypto.randomUUID(), userId, \`🔔 Reminder Set: \${cleanTitle}\`, \`\${agentName} set a \${priority} reminder for \${parsedDate} at \${parsedTime}.\`);
    } catch (e) {}

    const createdReminder = db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(remId);
    const reply = \`\${toneOpen()}I've set a \${priority === 'urgent' ? '🔥 urgent' : '🔔 high-priority'} reminder:\\n\\n• **\${cleanTitle}**\\n• **Date:** \${parsedDate} at **\${parsedTime}**\\n• **Alert:** \${leadMins} min before (per your personal settings)\`;

    return {
      intent: 'create_reminder',
      mutated: 'calendar',
      reply,
      createdReminder,
      actions: [{ type: 'reminder_created', id: remId, title: cleanTitle, date: parsedDate, time: parsedTime, priority }],
      openDays: openInfo.recommended
    };
  }

  // Intent 2: SCHEDULE AN APPOINTMENT
  const isScheduleIntent = /\\b(schedule|book|arrange|set up|create|add)\\b.*\\b(meeting|appointment|call|sync|session|review|closing|mentorship|catch-?up|intro)\\b/i.test(lower)
    || /\\b(meeting|appointment|call|sync)\\s+with\\b/i.test(lower);

  if (isScheduleIntent) {
    let targetDate = parseNaturalDateFromText(text);
    let chosenDay = null;
    if (targetDate) {
      chosenDay = openInfo.chronological.find(d => d.date === targetDate) || null;
    } else if (openInfo.recommended.length > 0) {
      chosenDay = openInfo.recommended[0];
      targetDate = chosenDay.date;
    } else {
      const tmr = new Date();
      tmr.setDate(tmr.getDate() + 1);
      targetDate = formatYMD(tmr);
    }

    let startTime = parseNaturalTimeFromText(text);
    if (!startTime) startTime = (chosenDay && chosenDay.recommendedSlot) ? chosenDay.recommendedSlot.startTime : '10:30 AM';
    const startMins = parseTimeToMinutes(startTime);
    const endTime = minutesTo12h(startMins + slotMins);

    let partnerName = 'SEN Partner';
    const withMatch = text.match(/\\bwith\\s+([A-Z][a-zA-Z0-9&'.-]*(?:\\s+[A-Z][a-zA-Z0-9&'.-]*){0,2})/);
    if (withMatch) {
      partnerName = withMatch[1].replace(/\\b(On|At|Tomorrow|Today|Next|For|About|In)\\b.*$/i, '').trim() || 'SEN Partner';
    } else {
      const withLower = text.match(/\\bwith\\s+([a-z][a-z0-9&'.-]*(?:\\s+[a-z][a-z0-9&'.-]*)?)/i);
      if (withLower) {
        const candidate = withLower[1].replace(/\\b(on|at|tomorrow|today|next|for|about|in)\\b.*$/i, '').trim();
        if (candidate && candidate.length > 1) {
          partnerName = candidate.split(/\\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }
      }
    }

    const matchedVendor = db.prepare('SELECT id, name, company, type, photo FROM vendors WHERE lower(name) LIKE ? OR lower(company) LIKE ? LIMIT 1')
      .get(\`%\${partnerName.toLowerCase()}%\`, \`%\${partnerName.toLowerCase()}%\`);
    const resolvedPartnerId = matchedVendor ? matchedVendor.id : ('partner-' + crypto.randomUUID().slice(0, 8));
    const resolvedPartnerName = matchedVendor ? matchedVendor.name : partnerName;
    const resolvedPartnerRole = matchedVendor ? \`\${matchedVendor.company || matchedVendor.type}\` : 'Commercial Partner';
    const resolvedAvatar = (matchedVendor && matchedVendor.photo && matchedVendor.photo.length <= 3)
      ? matchedVendor.photo
      : resolvedPartnerName.split(/\\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const aptType = /\\brfp|bid|tender|contract\\b/i.test(lower) ? 'rfp_review'
      : (/\\bescrow|payout|closing|payment\\b/i.test(lower) ? 'escrow_closing'
      : (/\\bmentor|coaching|advisor\\b/i.test(lower) ? 'mentorship' : 'partner_sync'));

    let title = '';
    const aboutMatch = text.match(/\\b(?:about|regarding|for|re:)\\s+([^,.!?]+)/i);
    if (aboutMatch) {
      const topic = aboutMatch[1].replace(/\\b(today|tomorrow|at\\s+\\d.*|on\\s+\\w.*)$/i, '').trim();
      title = topic ? \`\${topic.charAt(0).toUpperCase() + topic.slice(1)} — \${resolvedPartnerName}\` : '';
    }
    if (!title) {
      const typeTitles = {
        rfp_review: \`RFP & Contract Review with \${resolvedPartnerName}\`,
        escrow_closing: \`Escrow Closing Session with \${resolvedPartnerName}\`,
        mentorship: \`Executive Mentorship Session with \${resolvedPartnerName}\`,
        partner_sync: \`Executive Partner Sync with \${resolvedPartnerName}\`
      };
      title = typeTitles[aptType];
    }

    const aptId = 'apt-' + crypto.randomUUID();
    const notes = \`Scheduled automatically by \${agentName}. Request: "\${text.slice(0, 200)}"\`;
    const briefing = generateAiBriefing({
      id: aptId, partner_name: resolvedPartnerName, partner_role: resolvedPartnerRole, partner_avatar: resolvedAvatar,
      title, appointment_date: targetDate, start_time: startTime, end_time: endTime, type: aptType, notes
    });

    const autoRem = settings.autoRemindAppointments ? leadMins : 0;
    db.prepare(\`
      INSERT INTO calendar_appointments (
        id, user_id, partner_id, partner_name, partner_role, partner_avatar,
        title, appointment_date, start_time, end_time, type, location, meeting_link,
        notes, status, synced_from_partner, reminder_minutes, briefing_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Virtual Deal Studio', ?, ?, 'confirmed', 0, ?, ?)
    \`).run(
      aptId, userId, resolvedPartnerId, resolvedPartnerName, resolvedPartnerRole, resolvedAvatar,
      title, targetDate, startTime, endTime, aptType,
      \`https://sen.network/meet/\${aptId.slice(-6)}\`, notes, autoRem, JSON.stringify(briefing)
    );

    let createdReminder = null;
    const actions = [{ type: 'appointment_scheduled', id: aptId, title, date: targetDate, startTime, endTime, partnerName: resolvedPartnerName }];
    if (autoRem > 0) {
      const remId = 'rem-' + crypto.randomUUID();
      db.prepare(\`
        INSERT INTO calendar_reminders (
          id, user_id, appointment_id, title, reminder_date, reminder_time,
          lead_minutes, priority, channel, notes, status, created_by_agent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'high', 'both', ?, 'active', 1)
      \`).run(remId, userId, aptId, \`Upcoming: \${title}\`, targetDate, startTime, autoRem, \`Auto-reminder \${autoRem} mins before meeting with \${resolvedPartnerName}.\`);
      createdReminder = db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(remId);
      actions.push({ type: 'reminder_created', id: remId, title: \`Upcoming: \${title}\`, date: targetDate, time: startTime, priority: 'high' });
    }

    const createdAppointment = db.prepare('SELECT * FROM calendar_appointments WHERE id = ?').get(aptId);
    const pickedOpenNote = !parseNaturalDateFromText(text)
      ? \` (Auto-picked your next open slot within \${settings.workStartHour}:00–\${settings.workEndHour}:00!)\`
      : '';

    const reply = \`\${toneOpen('All booked, ' + userName + '!')}\${pickedOpenNote}\\n\\n• **Meeting:** \${title}\\n• **When:** \${targetDate} • **\${startTime} – \${endTime}** (\${slotMins} min)\\n• **Location:** Virtual Deal Studio\${autoRem > 0 ? \`\\n• **Auto-Reminder:** \${autoRem} min prior 🔔\` : ''}\`;

    return { intent: 'schedule_appointment', mutated: 'calendar', reply, createdAppointment, createdReminder, actions, openDays: openInfo.recommended };
  }

  // Intent 3: SUGGEST OPEN DAYS / AVAILABILITY
  const isOpenDaysIntent = /\\b(open\\s*days?|free\\s*days?|available|availability|suggest|when\\s+am\\s+i\\s+free|empty\\s+slots?|open\\s+slots?|best\\s+days?|next\\s+open)\\b/i.test(lower);
  if (isOpenDaysIntent) {
    const topDays = openInfo.recommended.slice(0, 5);
    if (topDays.length === 0) {
      return {
        intent: 'suggest_open_days',
        reply: \`Your next 14 days (\${settings.workStartHour}:00–\${settings.workEndHour}:00) look heavily booked, \${userName}! Enable weekends in **Parameters** to widen your options.\`,
        actions: [],
        openDays: []
      };
    }

    const lines = topDays.map((d, idx) =>
      \`\${idx + 1}. **\${d.label}** (\${d.date}) — *\${d.availabilityLabel}* • Slots: \${d.freeSlots.slice(0, 3).map(s => s.startTime).join(', ')}\`
    ).join('\\n');

    return {
      intent: 'suggest_open_days',
      reply: \`\${toneOpen()}Best open days (\${settings.workStartHour}:00–\${settings.workEndHour}:00, \${slotMins}m slots):\\n\\n\${lines}\`,
      actions: topDays.map(d => ({
        type: 'suggest_open_day',
        date: d.date, label: d.label, availability: d.availability, availabilityLabel: d.availabilityLabel,
        startTime: d.recommendedSlot ? d.recommendedSlot.startTime : '10:30 AM',
        endTime: d.recommendedSlot ? d.recommendedSlot.endTime : '11:15 AM',
        freeSlotsCount: d.freeSlots.length
      })),
      openDays: openInfo.recommended
    };
  }

  // Intent 4: MULTI-DOMAIN PERSONAL EXECUTIVE BRIEFING
  const isBriefIntent = /\\b(brief|summary|agenda|upcoming|today|what'?s\\s+on|my\\s+schedule|my\\s+reminders|check\\s+reminders|show\\s+reminders|status|overview)\\b/i.test(lower);
  if (isBriefIntent) {
    const snap = buildSecretaryWorkspaceSnapshot(user);
    const nextApts = upcomingApts.slice(0, 3);
    const nextRems = activeReminders.slice(0, 3);
    const bestOpen = openInfo.recommended[0];

    let reply = \`\${toneOpen()}**\${agentName} Personal Briefing** (\${settings.dailyBriefTime} digest)\\n\\n\`;
    reply += \`📅 **Calendar:** \${snap.calendar.todayCount} today, \${snap.calendar.upcomingCount} upcoming • \${snap.calendar.activeRemindersCount} active reminder\${snap.calendar.activeRemindersCount === 1 ? '' : 's'}\\n\`;
    if (nextApts.length > 0) reply += nextApts.map(a => \`  • \${a.appointment_date} \${a.start_time} — **\${a.title}**\`).join('\\n') + '\\n';
    if (nextRems.length > 0) reply += nextRems.map(r => \`  • 🔔 \${r.reminder_date} \${r.reminder_time} — \${r.title}\`).join('\\n') + '\\n';
    reply += \`\\n🤝 **Associates:** \${snap.associates.totalCount} across \${snap.associates.countryCount} countries • **\${snap.associates.pendingIncomingCount}** pending incoming request\${snap.associates.pendingIncomingCount === 1 ? '' : 's'}\\n\`;
    reply += \`🛒 **Marketplace:** \${snap.marketplace.totalProducts} products (\${snap.marketplace.wholesaleCount}W / \${snap.marketplace.retailCount}R) • **\${snap.marketplace.lowStockCount}** low-stock • **\${snap.marketplace.ordersCount}** orders\`;
    if (bestOpen) reply += \`\\n\\n🟢 **Next Wide-Open Day:** **\${bestOpen.label}** (\${bestOpen.date})\`;

    return {
      intent: 'briefing',
      reply,
      actions: bestOpen ? [{
        type: 'suggest_open_day',
        date: bestOpen.date, label: bestOpen.label, availability: bestOpen.availability, availabilityLabel: bestOpen.availabilityLabel,
        startTime: bestOpen.recommendedSlot ? bestOpen.recommendedSlot.startTime : '10:30 AM',
        endTime: bestOpen.recommendedSlot ? bestOpen.recommendedSlot.endTime : '11:15 AM',
        freeSlotsCount: bestOpen.freeSlots.length
      }] : [],
      openDays: openInfo.recommended
    };
  }

  const bestOpen = openInfo.recommended[0];
  const snap = buildSecretaryWorkspaceSnapshot(user);
  const reply = \`Hello \${userName}! I'm **\${agentName}**, your personal AI assistant (\${settings.tone} mode • \${settings.workStartHour}:00–\${settings.workEndHour}:00).\\n\\n\` +
    \`**Live Snapshot:** \${snap.calendar.activeRemindersCount} reminders • \${snap.associates.totalCount} associates (\${snap.associates.pendingIncomingCount} reqs) • \${snap.marketplace.totalProducts} market items (\${snap.marketplace.lowStockCount} low stock)\\n\\n\` +
    \`Try commanding me:\\n• *"Brief my day"*\\n• *"Suggest my open days"*\\n• *"Remind me tomorrow at 9:30 AM to review contracts"*\\n• *"Schedule a sync with Elena on my next open day"*\\n• *"Find associates in Ghana"* or *"Connect with Studio Frame"*\\n• *"List product Organic Shea Butter at 45 retail stock 30"*\\n• *"Check low stock"* or *"Show my orders"*\`;

  return {
    intent: 'help',
    reply,
    actions: bestOpen ? [{
      type: 'suggest_open_day',
      date: bestOpen.date, label: bestOpen.label, availability: bestOpen.availability, availabilityLabel: bestOpen.availabilityLabel,
      startTime: bestOpen.recommendedSlot ? bestOpen.recommendedSlot.startTime : '09:00 AM',
      endTime: bestOpen.recommendedSlot ? bestOpen.recommendedSlot.endTime : '09:45 AM',
      freeSlotsCount: bestOpen.freeSlots.length
    }] : [],
    openDays: openInfo.recommended
  };
}

try {
  const remCount = db.prepare('SELECT COUNT(*) as cnt FROM calendar_reminders').get().cnt;
  if (remCount === 0) {
    const today = new Date();
    const d0 = formatYMD(today);
    const tmr = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const d1 = formatYMD(tmr);
    const d3Date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3);
    const d3 = formatYMD(d3Date);

    const insRem = db.prepare(\`
      INSERT INTO calendar_reminders (
        id, user_id, appointment_id, title, reminder_date, reminder_time,
        lead_minutes, priority, channel, notes, status, created_by_agent
      ) VALUES (?, 'usr-admin', '', ?, ?, ?, ?, ?, 'both', ?, 'active', 1)
    \`);
    insRem.run('rem-seed-1', 'Review Post-Award Backdoor Verification Docs (c3)', d0, '11:00 AM', 30, 'urgent', 'Verify GRA Tax Clearance & Signed NDA inside Contracts Verification Vault.');
    insRem.run('rem-seed-2', 'Prepare Q1 Partner Expansion & Accra Solar Bid Notes', d1, '09:30 AM', 30, 'high', 'My Secretary auto-reminder ahead of executive partner sync.');
    insRem.run('rem-seed-3', 'Follow up on ORC Ghana Business Filing & Renewal', d3, '02:00 PM', 60, 'normal', 'Confirm Form 3 & beneficial ownership confirmation with legal counsel.');
  }
} catch (e) {
  console.error('Calendar reminders seed skipped:', e.message);
}

module.exports = {
  db,
  hashPassword,
  verifyPassword,
  generateAiBriefing,
  computeInternshipBidScore,
  runAiVcMatchmaking,
  CONTRACT_VERIFICATION_DOCS,
  suggestOpenCalendarDays,
  runMySecretaryAgent,
  getSecretarySettings,
  updateSecretarySettings,
  buildSecretaryWorkspaceSnapshot,
  ensureUserSecretaryWelcome,
  getUserPartnerRequestsForSecretary
};
`;

src = src.slice(0, startIdx) + replacement;
fs.writeFileSync(dbPath, src, 'utf8');
console.log('✓ Applied Personal AI Secretary multi-domain engine to db.js cleanly!');
