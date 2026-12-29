// server.js - Full-Stack REST API & Static Server for SEN Hub
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { WebSocketServer } = require('ws');
const {
  db, hashPassword, verifyPassword, generateAiBriefing, computeInternshipBidScore, runAiVcMatchmaking,
  CONTRACT_VERIFICATION_DOCS, suggestOpenCalendarDays, runMySecretaryAgent,
  getSecretarySettings, updateSecretarySettings, buildSecretaryWorkspaceSnapshot,
  ensureUserSecretaryWelcome, getUserPartnerRequestsForSecretary
} = require('./db');

const PORT = process.env.PORT || 3000;
function getRequestProtocol(req) {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const protocol = typeof forwardedProto === 'string' ? forwardedProto.split(',')[0].trim().toLowerCase() : '';
  return protocol === 'https' ? 'https' : (req.socket.encrypted ? 'https' : 'http');
}

const publicApiRoutes = new Set([
  'POST /api/auth/register', 'POST /api/auth/login', 'POST /api/auth/logout', 'GET /api/auth/me', 'POST /api/auth/reset-password',
  'GET /api/marketplace/products', 'GET /api/marketplace/stores',
  'GET /api/meetings', 'POST /api/meetings',
  'GET /api/internships',
  'GET /api/vc-match/investors', 'POST /api/vc-match/analyze', 'GET /api/vc-match/intros'
]);

// Helper to parse JSON request bodies
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;
    req.on('data', chunk => {
      if (tooLarge) return;
      body += chunk;
      if (body.length > 15e6) { // 15MB limit for marketplace wares & image uploads
        tooLarge = true;
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
      }
    });
    req.on('end', () => {
      if (tooLarge) return;
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

// JSON response helper
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function parseWebsiteLinks(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
  }
  return [];
}

function serializeUserRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    company: row.company || '',
    category: row.category || '',
    bio: row.bio || '',
    avatar: row.avatar || '',
    phone: row.phone || '',
    facebookHandle: row.facebook_handle || '',
    websiteLinks: parseWebsiteLinks(row.website_links),
    address: row.address || '',
    created_at: row.created_at || ''
  };
}

// Authentication helper: get session from request header
function getAuthUser(req) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;

  const session = db.prepare('SELECT user_id FROM sessions WHERE token = ?').get(token);
  if (!session) return null;

  const user = db.prepare('SELECT id, email, name, role, company, category, bio, avatar, phone, facebook_handle, website_links, address, created_at FROM users WHERE id = ?').get(session.user_id);
  return serializeUserRecord(user);
}

function sendParseError(res, err) {
  const statusCode = err.statusCode || (err.message === 'Invalid JSON payload' ? 400 : 500);
  return sendJSON(res, statusCode, { error: err.message });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname === '/api/health') {
    if (req.method !== 'GET') return sendJSON(res, 405, { error: 'Method not allowed' });
    return sendJSON(res, 200, { status: 'ok' });
  }

  const isPublicRoute = publicApiRoutes.has(`${req.method} ${pathname}`) ||
    (req.method === 'GET' && (
      pathname.startsWith('/api/marketplace/stores/') ||
      pathname.startsWith('/api/marketplace/products/') ||
      pathname.startsWith('/api/internships/')
    )) ||
    (req.method === 'POST' && /^\/api\/marketplace\/products\/[^/]+\/track$/.test(pathname));

  if (pathname.startsWith('/api/') && !isPublicRoute && pathname !== '/api/auth/ws-ticket') {
    if (!getAuthUser(req)) return sendJSON(res, 401, { error: 'Authentication required' });
  }

  if (pathname.startsWith('/api/') && pathname !== '/api/marketplace/products' && new URL(req.url, `http://${req.headers.host}`).search) {
    return sendJSON(res, 400, { error: 'Query parameters are not accepted on API requests' });
  }

  if (req.method === 'OPTIONS') {
    return sendJSON(res, 405, { error: 'Method not allowed' });
  }

  function requireUser() {
    const user = getAuthUser(req);
    if (!user) {
      sendJSON(res, 401, { error: 'Authentication required' });
      return null;
    }
    return user;
  }

  function requireAdmin(user) {
    if (user.role !== 'Executive Director') {
      sendJSON(res, 403, { error: 'Executive access required' });
      return false;
    }
    return true;
  }

  // ==========================================================================
  // AUTHENTICATION API ENDPOINTS
  // ==========================================================================

  // 1. POST /api/auth/register
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    try {
      const { email, password, name, role, company, category, listInDirectory, bio, country } = await parseBody(req);
      if (!email || !password || !name) {
        return sendJSON(res, 400, { error: 'Email, password, and name are required' });
      }
      if (typeof email !== 'string' || typeof name !== 'string' || typeof password !== 'string') return sendJSON(res, 400, { error: 'Account details must be valid text' });
      if (String(password).length < 10) return sendJSON(res, 400, { error: 'Password must be at least 10 characters' });
      if (String(email).length > 254 || String(name).trim().length > 100 || String(password).length > 1024) {
        return sendJSON(res, 400, { error: 'Account details exceed the allowed length' });
      }
      const normalizedEmail = String(email).toLowerCase().trim();
      if (typeof name !== 'string' || !name.trim() || typeof password !== 'string') return sendJSON(res, 400, { error: 'Name and password must be valid text' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return sendJSON(res, 400, { error: 'Enter a valid email address' });
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
      if (existing) {
        return sendJSON(res, 409, { error: 'An account with this email already exists' });
      }

      const userId = `usr-${crypto.randomUUID()}`;
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(password, salt);
      const userRole = role && typeof role === 'string' && role.trim() ? role.trim() : 'Business Partner';
      const userCompany = company && typeof company === 'string' && company.trim() ? company.trim() : name.trim();
      const userCategory = category && typeof category === 'string' && category.trim() ? category.trim() : 'Creative Services';
      const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'GU';

      db.prepare(`
        INSERT INTO users (id, email, password_hash, salt, name, role, company, category, bio, avatar)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(userId, normalizedEmail, hash, salt, name.trim(), userRole, userCompany, userCategory, bio || '', initials);

      // Automatically register into Vendor & Partner Directory
      if (listInDirectory !== false) {
        const vendorId = `vendor-${userId.replace(/^usr-/, '')}`;
        const activities = JSON.stringify([
          `${userCategory} Consultation`,
          'Commercial partner engagements',
          'Service delivery & collaboration'
        ]);
        const pricing = JSON.stringify([
          { label: 'Initial Consult', amount: '$250' }
        ]);

        db.prepare(`
          INSERT OR REPLACE INTO vendors (id, name, company, type, country, phone, email, photo, activities, gallery, pricing)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          vendorId,
          name.trim(),
          userCompany,
          userCategory,
          (typeof country === 'string' && country.trim()) ? country.trim().slice(0, 80) : 'Ghana',
          '',
          normalizedEmail,
          initials,
          activities,
          JSON.stringify([]),
          pricing
        );
      }

      // Create initial session
      const token = crypto.randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userId);

      const user = {
        id: userId,
        email: normalizedEmail,
        name: name.trim(),
        role: userRole,
        company: userCompany,
        category: userCategory,
        bio: bio || '',
        avatar: initials,
        phone: '',
        facebookHandle: '',
        websiteLinks: [],
        address: ''
      };
      return sendJSON(res, 201, { message: 'Registration successful', token, user });
    } catch (err) {
      console.error('Register error:', err);
      return sendParseError(res, err);
    }
  }

  // 2. POST /api/auth/login
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const { email, password } = await parseBody(req);
      if (!email || !password) {
        return sendJSON(res, 400, { error: 'Email and password are required' });
      }
      if (String(email).length > 254 || String(password).length > 1024) return sendJSON(res, 400, { error: 'Account details exceed the allowed length' });

      const userRecord = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
      if (!userRecord) {
        return sendJSON(res, 401, { error: 'Invalid email or password' });
      }

      if (typeof password !== 'string') return sendJSON(res, 400, { error: 'Password must be valid text' });
      const isValid = verifyPassword(password, userRecord.salt, userRecord.password_hash);
      if (!isValid) {
        return sendJSON(res, 401, { error: 'Invalid email or password' });
      }

      // Generate session token
      const token = crypto.randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userRecord.id);

      const user = serializeUserRecord(userRecord);

      return sendJSON(res, 200, { message: 'Login successful', token, user });
    } catch (err) {
      console.error('Login error:', err);
      return sendParseError(res, err);
    }
  }

  // 3. POST /api/auth/logout
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      db.prepare('DELETE FROM ws_tickets WHERE user_id NOT IN (SELECT user_id FROM sessions) AND expires_at >= ?').run(Date.now());
    }
    return sendJSON(res, 200, { message: 'Logged out successfully' });
  }

  // 4. GET /api/auth/me
  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const user = getAuthUser(req);
    if (!user) {
      return sendJSON(res, 401, { error: 'Unauthenticated' });
    }
    return sendJSON(res, 200, { user });
  }

  // 5. POST /api/auth/reset-password
  if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
    try {
      const { email, password } = await parseBody(req);
      if (!email || !password) {
        return sendJSON(res, 400, { error: 'Email and new password are required' });
      }
      if (typeof password !== 'string' || password.length < 6) {
        return sendJSON(res, 400, { error: 'New password must be at least 6 characters long' });
      }
      const userRecord = db.prepare('SELECT id, email, name FROM users WHERE email = ?').get(email.toLowerCase().trim());
      if (!userRecord) {
        return sendJSON(res, 404, { error: 'No account found with this email address' });
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(password, salt);
      db.prepare('UPDATE users SET salt = ?, password_hash = ? WHERE id = ?').run(salt, hash, userRecord.id);
      return sendJSON(res, 200, { message: 'Password reset successfully! You can now log in.' });
    } catch (err) {
      console.error('Password reset error:', err);
      return sendParseError(res, err);
    }
  }

  if (pathname.startsWith('/api/') && ![
    '/api/users', '/api/vendors', '/api/contracts', '/api/rfps', '/api/communities', '/api/communities/deleted', '/api/communities/undo-delete', '/api/communities/join-code', '/api/messages', '/api/mentor-projects', '/api/calendar-appointments', '/api/calendar-appointments/sync-partner', '/api/calendar-reminders', '/api/calendar-secretary/overview', '/api/calendar-secretary/open-days', '/api/calendar-secretary/chat', '/api/calendar-secretary/quick-book', '/api/calendar-secretary/clear', '/api/calendar-secretary/settings', '/api/calendar-secretary/associates', '/api/calendar-secretary/marketplace', '/api/calendar-secretary/action', '/api/theme-preferences', '/api/company-registrations', '/api/notifications',
    '/api/partner-requests',
    '/api/marketplace/stores', '/api/marketplace/products', '/api/marketplace/orders', '/api/meetings',
    '/api/internships',
    '/api/vc-match/investors', '/api/vc-match/analyze', '/api/vc-match/intros'
  ].includes(pathname) && !/^\/api\/(users|vendors|contracts|communities|mentor-projects|calendar-appointments|calendar-reminders|company-registrations|notifications|meetings|partner-requests|internships)\/[^/]+(\/read)?$/.test(pathname) &&
      !/^\/api\/vc-match\/intros\/[^/]+$/.test(pathname) &&
      !/^\/api\/internships\/[^/]+\/(apply|boost-bid|shortlist|award|bookmark)$/.test(pathname) &&
      !/^\/api\/internships\/applications\/[^/]+\/cv$/.test(pathname) &&
      !/^\/api\/partner-requests\/[^/]+\/(respond|accept|deny)$/.test(pathname) &&
      !/^\/api\/marketplace\/products\/[^/]+\/(reviews|track)$/.test(pathname) &&
      !/^\/api\/marketplace\/orders\/[^/]+$/.test(pathname) &&
      !/^\/api\/communities\/[^/]+\/restore$/.test(pathname) &&
      !/^\/api\/communities\/[^/]+\/members(\/[^/]+)?$/.test(pathname) &&
      !/^\/api\/meetings\/[^/]+\/(end|notes)$/.test(pathname) &&
      !/^\/api\/rfps\/[^/]+\/(bids|award|quick-undercut)$/.test(pathname) &&
      !/^\/api\/contracts\/[^/]+\/(award|documents)$/.test(pathname) &&
      !/^\/api\/contracts\/[^/]+\/documents\/[^/]+\/(download|verify)$/.test(pathname) &&
      !/^\/api\/mentor-projects\/[^/]+\/(apply|accept-mentor|milestones|progress-reports)$/.test(pathname) &&
      !/^\/api\/mentor-projects\/[^/]+\/milestones\/[^/]+$/.test(pathname) &&
      !/^\/api\/calendar-appointments\/sync-partner$/.test(pathname) &&
      !/^\/api\/calendar-appointments\/[^/]+\/(briefing|export-chat)$/.test(pathname) &&
      !/^\/api\/marketplace\/(stores|products)\/[^/]+$/.test(pathname) &&
      !/^\/api\/auth\/(register|login|logout|me|ws-ticket|reset-password)$/.test(pathname)) {
    return sendJSON(res, 404, { error: 'API route not found' });
  }

  // Every data API below this point requires a valid session, except public read-only catalog routes and video meetings.
  const isPublicCatalogGet = (req.method === 'GET' && (
    pathname === '/api/marketplace/products' ||
    pathname === '/api/marketplace/stores' ||
    pathname.startsWith('/api/marketplace/stores/') ||
    pathname.startsWith('/api/marketplace/products/') ||
    pathname === '/api/meetings' ||
    pathname.startsWith('/api/meetings/') ||
    pathname === '/api/internships' ||
    pathname.startsWith('/api/internships/') ||
    pathname === '/api/vc-match/investors' ||
    pathname === '/api/vc-match/intros'
  )) || (req.method === 'POST' && (
    pathname === '/api/meetings' ||
    pathname.startsWith('/api/meetings/') ||
    pathname === '/api/vc-match/analyze' ||
    /^\/api\/marketplace\/products\/[^/]+\/track$/.test(pathname)
  ));
  const isWsTicket = pathname === '/api/auth/ws-ticket';
  const authUser = pathname.startsWith('/api/') ? ((isPublicCatalogGet || isWsTicket) ? getAuthUser(req) : requireUser()) : null;
  if (pathname.startsWith('/api/') && !isPublicCatalogGet && !isWsTicket && !authUser) return;

  if (pathname === '/api/auth/ws-ticket') {
    if (req.method !== 'POST') return sendJSON(res, 405, { error: 'Method not allowed' });
    const expectedOrigin = `${getRequestProtocol(req)}://${req.headers.host}`;
    if (req.headers.origin && req.headers.origin !== expectedOrigin) return sendJSON(res, 403, { error: 'Origin not allowed' });
    const ticket = crypto.randomBytes(32).toString('hex');
    const effectiveUserId = authUser ? authUser.id : 'usr-guest';
    db.prepare('DELETE FROM ws_tickets WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO ws_tickets (token, user_id, expires_at) VALUES (?, ?, ?)').run(ticket, effectiveUserId, Date.now() + 60_000);
    return sendJSON(res, 201, { ticket });
  }

  // ==========================================================================
  // USER PROFILE API
  // ==========================================================================

  // GET /api/users — List SEN members for partner requests & invitations (safe fields only)
  if (req.method === 'GET' && pathname === '/api/users') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const rows = db.prepare('SELECT id, email, name, role, company, category, bio, avatar, phone, facebook_handle, website_links, address, created_at FROM users ORDER BY rowid ASC').all();
    return sendJSON(res, 200, rows.map(serializeUserRecord));
  }

  // PUT /api/users/:id — Update profile (name, role, company, bio, phone, facebookHandle, websiteLinks, address, avatar)
  if (req.method === 'PUT' && pathname.startsWith('/api/users/')) {
    try {
      const userId = decodeURIComponent(pathname.slice('/api/users/'.length));
      if (userId !== authUser.id && !requireAdmin(authUser)) return;
      const data = await parseBody(req);
      if (data.role !== undefined && !requireAdmin(authUser)) return;
      if (data.role !== undefined && !['Executive Director', 'Company Owner', 'Business Partner', 'Network Member', 'Student', 'Institutional Investor'].includes(data.role)) {
        return sendJSON(res, 400, { error: 'Invalid role' });
      }

      const existing = db.prepare('SELECT id, email FROM users WHERE id = ?').get(userId);
      if (!existing) return sendJSON(res, 404, { error: 'User not found' });
      if (data.name !== undefined && (typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length > 100)) return sendJSON(res, 400, { error: 'Name must be between 1 and 100 characters' });
      if (data.bio !== undefined && (typeof data.bio !== 'string' || data.bio.length > 1000)) return sendJSON(res, 400, { error: 'Bio must be 1000 characters or fewer' });
      if (data.company !== undefined && (typeof data.company !== 'string' || data.company.length > 120)) return sendJSON(res, 400, { error: 'Company name must be 120 characters or fewer' });
      if (data.phone !== undefined && (typeof data.phone !== 'string' || data.phone.length > 40)) return sendJSON(res, 400, { error: 'Telephone number must be 40 characters or fewer' });
      if (data.facebookHandle !== undefined && (typeof data.facebookHandle !== 'string' || data.facebookHandle.length > 120)) return sendJSON(res, 400, { error: 'Facebook handle must be 120 characters or fewer' });
      if (data.address !== undefined && (typeof data.address !== 'string' || data.address.length > 250)) return sendJSON(res, 400, { error: 'Address must be 250 characters or fewer' });

      let sanitizedLinksJson;
      if (data.websiteLinks !== undefined) {
        if (!Array.isArray(data.websiteLinks)) {
          return sendJSON(res, 400, { error: 'Website links must be a list' });
        }
        const cleanedLinks = [];
        for (const item of data.websiteLinks.slice(0, 10)) {
          if (!item || typeof item !== 'object') continue;
          const rawUrl = String(item.url || '').trim();
          if (!rawUrl) continue;
          let normalizedUrl = rawUrl;
          if (!/^https?:\/\//i.test(normalizedUrl)) {
            if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(normalizedUrl)) {
              normalizedUrl = 'https://' + normalizedUrl;
            } else {
              continue; // skip non-http schemes like javascript:
            }
          }
          const label = String(item.label || '').trim().slice(0, 60) || normalizedUrl.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0];
          cleanedLinks.push({ label, url: normalizedUrl.slice(0, 300) });
        }
        sanitizedLinksJson = JSON.stringify(cleanedLinks);
      }

      // Auto-derive avatar initials from updated name
      const newAvatar = data.name
        ? data.name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
        : undefined;

      if (userId === authUser.id && data.role !== undefined && data.role !== authUser.role) return sendJSON(res, 400, { error: 'Changing your own role is not allowed' });
      const fields = [];
      const values = [];
      if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name.trim()); }
      if (data.role !== undefined) { fields.push('role = ?'); values.push(data.role.trim()); }
      if (data.company !== undefined) { fields.push('company = ?'); values.push(data.company.trim()); }
      if (data.bio !== undefined) { fields.push('bio = ?'); values.push(data.bio.trim()); }
      if (data.phone !== undefined) { fields.push('phone = ?'); values.push(data.phone.trim()); }
      if (data.facebookHandle !== undefined) { fields.push('facebook_handle = ?'); values.push(data.facebookHandle.trim()); }
      if (sanitizedLinksJson !== undefined) { fields.push('website_links = ?'); values.push(sanitizedLinksJson); }
      if (data.address !== undefined) { fields.push('address = ?'); values.push(data.address.trim()); }
      if (newAvatar !== undefined) { fields.push('avatar = ?'); values.push(newAvatar); }

      if (fields.length === 0) return sendJSON(res, 400, { error: 'No fields provided to update' });

      values.push(userId);
      db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);

      // Sync basic contact info to matching directory vendor record if present
      if (existing.email && (data.phone !== undefined || data.name !== undefined || data.company !== undefined)) {
        try {
          if (data.phone !== undefined) db.prepare('UPDATE vendors SET phone = ? WHERE lower(email) = lower(?)').run(data.phone.trim(), existing.email);
          if (data.name !== undefined) db.prepare('UPDATE vendors SET name = ? WHERE lower(email) = lower(?)').run(data.name.trim(), existing.email);
          if (data.company !== undefined && data.company.trim()) db.prepare('UPDATE vendors SET company = ? WHERE lower(email) = lower(?)').run(data.company.trim(), existing.email);
        } catch (vErr) {}
      }

      const updated = db.prepare('SELECT id, email, name, role, company, category, bio, avatar, phone, facebook_handle, website_links, address, created_at FROM users WHERE id = ?').get(userId);
      return sendJSON(res, 200, { message: 'Profile updated', user: serializeUserRecord(updated) });
    } catch (err) {
      console.error('Profile update error:', err);
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // PER-USER THEME STUDIO PREFERENCES API (WEB + MOBILE APK SYNC)
  // ==========================================================================
  const DEFAULT_THEME_PREFS = {
    pack: 'default',
    mode: 'light',
    accent: 'teal',
    customBrandColor: '',
    surface: 'glass',
    density: 'comfortable',
    radius: 'modern',
    fontPair: 'modern',
    scheduleMode: 'off',
    highContrast: false,
    reducedMotion: false,
    colorBlindSafe: false,
    bgPreset: 'executive-teal',
    bgIntensity: 'balanced'
  };

  function sanitizeThemePrefs(raw = {}) {
    const allowedPacks = ['default', 'boardroom-gold', 'accra-heritage', 'swiss-paper', 'midnight-glass', 'coastal-mint', 'oled-black'];
    const allowedModes = ['light', 'dark'];
    const allowedAccents = ['teal', 'blue', 'violet', 'amber', 'emerald', 'rose', 'custom'];
    const allowedSurfaces = ['glass', 'solid', 'neumorphic'];
    const allowedDensities = ['comfortable', 'compact', 'touch'];
    const allowedRadii = ['sharp', 'modern', 'pill'];
    const allowedFonts = ['modern', 'editorial', 'legible'];
    const allowedSchedules = ['off', 'os', 'schedule'];
    const allowedBgPresets = ['executive-teal', 'minimal-slate', 'corporate-skyline', 'soft-mesh', 'clean-solid', 'custom'];
    const allowedBgIntensity = ['subtle', 'balanced', 'vivid'];
    const hexOk = typeof raw.customBrandColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.customBrandColor.trim());
    return {
      pack: allowedPacks.includes(raw.pack) ? raw.pack : DEFAULT_THEME_PREFS.pack,
      mode: allowedModes.includes(raw.mode) ? raw.mode : DEFAULT_THEME_PREFS.mode,
      accent: allowedAccents.includes(raw.accent) ? raw.accent : DEFAULT_THEME_PREFS.accent,
      customBrandColor: hexOk ? raw.customBrandColor.trim().toLowerCase() : '',
      surface: allowedSurfaces.includes(raw.surface) ? raw.surface : DEFAULT_THEME_PREFS.surface,
      density: allowedDensities.includes(raw.density) ? raw.density : DEFAULT_THEME_PREFS.density,
      radius: allowedRadii.includes(raw.radius) ? raw.radius : DEFAULT_THEME_PREFS.radius,
      fontPair: allowedFonts.includes(raw.fontPair) ? raw.fontPair : DEFAULT_THEME_PREFS.fontPair,
      scheduleMode: allowedSchedules.includes(raw.scheduleMode) ? raw.scheduleMode : DEFAULT_THEME_PREFS.scheduleMode,
      highContrast: Boolean(raw.highContrast),
      reducedMotion: Boolean(raw.reducedMotion),
      colorBlindSafe: Boolean(raw.colorBlindSafe),
      bgPreset: allowedBgPresets.includes(raw.bgPreset) ? raw.bgPreset : DEFAULT_THEME_PREFS.bgPreset,
      bgIntensity: allowedBgIntensity.includes(raw.bgIntensity) ? raw.bgIntensity : DEFAULT_THEME_PREFS.bgIntensity
    };
  }

  if (req.method === 'GET' && pathname === '/api/theme-preferences') {
    const uid = authUser ? authUser.id : 'usr-admin';
    const row = db.prepare('SELECT theme_prefs_json FROM users WHERE id = ?').get(uid);
    let parsed = {};
    if (row && row.theme_prefs_json) {
      try { parsed = JSON.parse(row.theme_prefs_json); } catch (e) {}
    }
    return sendJSON(res, 200, { prefs: sanitizeThemePrefs(parsed) });
  }

  if (req.method === 'PUT' && pathname === '/api/theme-preferences') {
    try {
      const uid = authUser ? authUser.id : 'usr-admin';
      const data = await parseBody(req);
      const prefs = sanitizeThemePrefs(data.prefs || data || {});
      db.prepare('UPDATE users SET theme_prefs_json = ? WHERE id = ?').run(JSON.stringify(prefs), uid);
      return sendJSON(res, 200, { message: 'Theme Studio preferences saved to your account!', prefs });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // ASSOCIATES & PARTNERS DIRECTORY API
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/vendors') {
    const rows = db.prepare('SELECT * FROM vendors ORDER BY rowid DESC').all();
    const vendors = rows.map(r => ({
      ...r,
      country: r.country || 'Ghana',
      activities: r.activities ? JSON.parse(r.activities) : [],
      pricing: r.pricing ? JSON.parse(r.pricing) : []
    }));
    return sendJSON(res, 200, vendors);
  }

  if (req.method === 'POST' && pathname === '/api/vendors') {
    try {
      if (!requireAdmin(authUser)) return;
      const data = await parseBody(req);
      if (![data.name, data.company, data.type].every(value => typeof value === 'string' && value.trim())) return sendJSON(res, 400, { error: 'Name, company, and type are required' });
      if ([data.name, data.company, data.type, data.country || '', data.phone || '', data.email || ''].some(value => value.length > 200)) return sendJSON(res, 400, { error: 'Associate details exceed the allowed length' });
      if (!Array.isArray(data.activities) || data.activities.length > 50 || !Array.isArray(data.pricing) || data.pricing.length > 50) return sendJSON(res, 400, { error: 'Associate activities and pricing must be lists of at most 50 items' });
      const id = `vendor-${crypto.randomUUID()}`;
      const country = (typeof data.country === 'string' && data.country.trim()) ? data.country.trim().slice(0, 80) : 'Ghana';
      db.prepare(`
        INSERT INTO vendors (id, name, company, type, country, phone, email, photo, activities, pricing)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.name || 'Anonymous',
        data.company || 'New Associate',
        data.type || 'General',
        country,
        data.phone || '',
        data.email || '',
        data.photo || '',
        JSON.stringify(data.activities || []),
        JSON.stringify(data.pricing || [])
      );
      return sendJSON(res, 201, { message: 'Associate created', id, country });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // DELETE /api/vendors/:id
  if (req.method === 'DELETE' && pathname.startsWith('/api/vendors/')) {
    try {
      if (!requireAdmin(authUser)) return;
      const vendorId = pathname.replace('/api/vendors/', '').trim();
      const existing = db.prepare('SELECT id FROM vendors WHERE id = ?').get(vendorId);
      if (!existing) return sendJSON(res, 404, { error: 'Vendor not found' });
      db.prepare('DELETE FROM vendors WHERE id = ?').run(vendorId);
      return sendJSON(res, 200, { message: 'Vendor deleted', id: vendorId });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // CONTRACTS API (WITH 1:1 ACTIVE BIDDING ROOMS & BACKDOOR VERIFICATION VAULT)
  // ==========================================================================
  const mandatoryDocTypes = CONTRACT_VERIFICATION_DOCS.filter(d => d.required).map(d => d.type);

  function serializeContractWithRoom(r) {
    let bidCount = 0;
    let leadingBid = null;
    if (r.rfp_id) {
      const bidRows = db.prepare('SELECT bid_amount FROM bids WHERE rfp_id = ?').all(r.rfp_id);
      bidCount = bidRows.length;
      if (bidRows.length > 0) {
        const nums = bidRows
          .map(b => Number(String(b.bid_amount || '').replace(/[^0-9.]/g, '')))
          .filter(n => Number.isFinite(n) && n > 0);
        if (nums.length > 0) {
          leadingBid = `$${Math.min(...nums).toLocaleString()}`;
        }
      }
    }
    const docs = db.prepare('SELECT doc_type, verification_status FROM contract_documents WHERE contract_id = ?').all(r.id);
    const uploadedSet = new Set();
    const verifiedSet = new Set();
    const rejectedSet = new Set();
    for (const d of docs) {
      if (mandatoryDocTypes.includes(d.doc_type)) {
        uploadedSet.add(d.doc_type);
        if (d.verification_status === 'verified') verifiedSet.add(d.doc_type);
        if (d.verification_status === 'rejected') rejectedSet.add(d.doc_type);
      }
    }
    return {
      id: r.id,
      title: r.title,
      vendorId: r.vendor_id,
      vendorName: r.vendor_name,
      value: r.value,
      status: r.status,
      date: r.date,
      sector: r.sector,
      description: r.description || '',
      rfpId: r.rfp_id || '',
      awardStatus: r.award_status || 'bidding',
      awardedBidId: r.awarded_bid_id || '',
      awardedVendorId: r.awarded_vendor_id || '',
      awardedVendorName: r.awarded_vendor_name || '',
      awardedAmount: r.awarded_amount || '',
      awardedAt: r.awarded_at || '',
      bidCount,
      leadingBid,
      verificationSummary: {
        mandatoryTotal: mandatoryDocTypes.length,
        uploadedMandatory: uploadedSet.size,
        verifiedMandatory: verifiedSet.size,
        rejectedMandatory: rejectedSet.size,
        totalDocs: docs.length,
        allMandatoryVerified: verifiedSet.size >= mandatoryDocTypes.length
      }
    };
  }

  function executeBackdoorAward(rfpId, bidId, actor) {
    const rfp = db.prepare('SELECT * FROM rfps WHERE id = ?').get(rfpId);
    const bid = db.prepare('SELECT * FROM bids WHERE id = ?').get(bidId);
    if (!rfp || !bid) return { status: 404, body: { error: 'RFP or Bid not found' } };
    if (bid.rfp_id !== rfpId) return { status: 400, body: { error: 'Bid does not belong to this bidding room' } };
    if (rfp.awarded_bid_id) return { status: 409, body: { error: 'This bidding room has already been awarded' } };

    let existingContract = null;
    if (rfp.contract_id) {
      existingContract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(rfp.contract_id);
    }
    if (!existingContract) {
      existingContract = db.prepare('SELECT * FROM contracts WHERE rfp_id = ?').get(rfpId);
    }

    const contractId = existingContract ? existingContract.id : `c-award-${crypto.randomUUID()}`;
    const notifId = `notif-${crypto.randomUUID()}`;
    const awardedAt = new Date().toISOString();

    db.exec('BEGIN TRANSACTION');
    try {
      db.prepare('UPDATE bids SET status = ? WHERE id = ?').run('accepted', bidId);
      db.prepare('UPDATE bids SET status = ? WHERE rfp_id = ? AND id != ?').run('rejected', rfpId, bidId);
      db.prepare('UPDATE rfps SET status = ?, awarded_bid_id = ?, contract_id = ? WHERE id = ?').run('awarded', bidId, contractId, rfpId);

      if (existingContract) {
        db.prepare(`
          UPDATE contracts
          SET vendor_id = ?, vendor_name = ?, value = ?, status = 'review',
              date = '🔒 Awarded • Pending Verification Docs',
              award_status = 'awarded_pending_docs',
              awarded_bid_id = ?, awarded_vendor_id = ?, awarded_vendor_name = ?,
              awarded_amount = ?, awarded_at = ?
          WHERE id = ?
        `).run(
          bid.vendor_id,
          bid.vendor_name,
          bid.bid_amount,
          bidId,
          bid.vendor_id,
          bid.vendor_name,
          bid.bid_amount,
          awardedAt,
          contractId
        );
      } else {
        db.prepare(`
          INSERT INTO contracts (
            id, title, vendor_id, vendor_name, value, status, date, sector, description, rfp_id,
            award_status, awarded_bid_id, awarded_vendor_id, awarded_vendor_name, awarded_amount, awarded_at
          ) VALUES (?, ?, ?, ?, ?, 'review', '🔒 Awarded • Pending Verification Docs', ?, ?, ?, 'awarded_pending_docs', ?, ?, ?, ?, ?)
        `).run(
          contractId,
          rfp.title,
          bid.vendor_id,
          bid.vendor_name,
          bid.bid_amount,
          rfp.sector || 'General Business',
          rfp.description || '',
          rfpId,
          bidId,
          bid.vendor_id,
          bid.vendor_name,
          bid.bid_amount,
          awardedAt
        );
      }

      db.prepare(`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, ?, 0, 'contracts', 'kanban')
      `).run(
        notifId,
        bid.vendor_id,
        `🏆 Backdoor Award Granted: ${rfp.title}`,
        `Your competitive bid of ${bid.bid_amount} for "${rfp.title}" was awarded! Open the Backdoor Verification Vault to upload your 4 mandatory compliance documents (ORC Certificate, GRA Tax Clearance, Signed NDA/Award Letter, and Director ID) so the contract can be cleared & activated.`,
        'Verification Required 🔒'
      );

      const chatMsgId = `msg-${crypto.randomUUID()}`;
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      try {
        db.prepare(`
          INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          chatMsgId,
          'vendor-questions',
          actor.id,
          'SEN Commercial Operations',
          `🔒 BACKDOOR AWARD ISSUED: "${rfp.title}" (${rfp.sector}) has been provisionally awarded to ${bid.vendor_name} at ${bid.bid_amount}. Mandatory compliance documents must now be uploaded and verified in the Backdoor Verification Vault before final contract activation.`,
          'system',
          timeStr
        );
      } catch (e) { /* ignore if room missing */ }

      db.exec('COMMIT');
    } catch (transErr) {
      db.exec('ROLLBACK');
      throw transErr;
    }

    const updatedRow = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
    const updatedContract = serializeContractWithRoom(updatedRow);

    const awardPayload = JSON.stringify({
      type: 'rfp_awarded',
      rfpId,
      rfpTitle: rfp.title,
      bidId,
      contractId,
      awardStatus: 'awarded_pending_docs',
      winningVendorId: bid.vendor_id,
      vendorName: bid.vendor_name,
      amount: bid.bid_amount,
      timeline: bid.timeline,
      proposal: bid.proposal,
      contract: updatedContract,
      notification: {
        id: notifId,
        targetUserId: bid.vendor_id,
        title: `🏆 Backdoor Award Granted: ${rfp.title}`,
        body: `Your bid of ${bid.bid_amount} was awarded. Please upload mandatory compliance documents for verification.`
      },
      timestamp: Date.now()
    });
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        try { client.send(awardPayload); } catch (e) {}
      }
    });

    return {
      status: 200,
      body: {
        message: 'Bid awarded backdoor! Contract moved to Pending Verification Docs.',
        contractId,
        rfpId,
        bidId,
        awardStatus: 'awarded_pending_docs',
        contract: updatedContract,
        notificationId: notifId
      }
    };
  }

  if (req.method === 'GET' && pathname === '/api/contracts') {
    const rows = db.prepare('SELECT * FROM contracts ORDER BY rowid DESC').all();
    return sendJSON(res, 200, rows.map(serializeContractWithRoom));
  }

  if (req.method === 'POST' && pathname === '/api/contracts') {
    try {
      if (!requireAdmin(authUser)) return;
      const data = await parseBody(req);
      if (![data.title, data.vendorName, data.value].every(value => typeof value === 'string' && value.trim())) return sendJSON(res, 400, { error: 'Title, vendor, and value are required' });
      if ([data.title, data.vendorName, data.value, data.date || '', data.sector || ''].some(value => value.length > 200)) return sendJSON(res, 400, { error: 'Contract details exceed the allowed length' });
      if (data.status && !['draft', 'review', 'active', 'expiring'].includes(data.status)) return sendJSON(res, 400, { error: 'Invalid contract stage' });
      const id = `c-${crypto.randomUUID()}`;
      const rfpId = `rfp-room-${id}`;
      const sector = (data.sector && data.sector.trim()) || 'General Business';
      const desc = (typeof data.description === 'string' && data.description.trim())
        ? data.description.trim().slice(0, 2000)
        : `Dedicated active competitive bidding room for "${data.title.trim()}" (${sector}). Vendors compete on commercial pricing, delivery SLA, and post-award compliance verification.`;
      const deadline = (typeof data.deadline === 'string' && data.deadline.trim())
        ? data.deadline.trim().slice(0, 60)
        : new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

      db.exec('BEGIN TRANSACTION');
      try {
        db.prepare(`
          INSERT INTO contracts (id, title, vendor_id, vendor_name, value, status, date, sector, description, rfp_id, award_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'bidding')
        `).run(
          id,
          data.title.trim(),
          data.vendorId || '',
          data.vendorName.trim(),
          data.value.trim(),
          data.status || 'draft',
          data.date || 'Bidding Open',
          sector,
          desc,
          rfpId
        );
        db.prepare(`
          INSERT INTO rfps (id, title, sector, budget_ceiling, deadline, description, status, contract_id)
          VALUES (?, ?, ?, ?, ?, ?, 'open', ?)
        `).run(rfpId, data.title.trim(), sector, data.value.trim(), deadline, desc, id);
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      return sendJSON(res, 201, { message: 'Contract & Active Bidding Room created', id, rfpId });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/contracts/:id/award — Backdoor award directly from a contract card / bidding room
  if (req.method === 'POST' && /^\/api\/contracts\/[^/]+\/award$/.test(pathname)) {
    try {
      if (!requireAdmin(authUser)) return;
      const contractId = pathname.split('/')[3];
      const { bidId } = await parseBody(req);
      if (!bidId || typeof bidId !== 'string') return sendJSON(res, 400, { error: 'bidId is required' });
      const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
      if (!contract) return sendJSON(res, 404, { error: 'Contract not found' });
      const rfpId = contract.rfp_id;
      if (!rfpId) return sendJSON(res, 400, { error: 'This contract does not have a linked bidding room' });
      const result = executeBackdoorAward(rfpId, bidId, authUser);
      return sendJSON(res, result.status, result.body);
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/contracts/:id/documents — Backdoor Verification Vault checklist + uploaded docs
  if (req.method === 'GET' && /^\/api\/contracts\/[^/]+\/documents$/.test(pathname)) {
    try {
      const contractId = pathname.split('/')[3];
      const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
      if (!contract) return sendJSON(res, 404, { error: 'Contract not found' });
      const docs = db.prepare(`
        SELECT id, contract_id, rfp_id, doc_type, doc_label, required, uploaded_by, uploaded_by_name,
               filename, mime, file_size, verification_status, reviewer_note, verified_by, verified_at, created_at
        FROM contract_documents
        WHERE contract_id = ?
        ORDER BY created_at DESC
      `).all(contractId).map(d => ({
        id: d.id,
        contractId: d.contract_id,
        rfpId: d.rfp_id,
        docType: d.doc_type,
        docLabel: d.doc_label,
        required: !!d.required,
        uploadedBy: d.uploaded_by,
        uploadedByName: d.uploaded_by_name,
        filename: d.filename,
        mime: d.mime,
        fileSize: d.file_size,
        verificationStatus: d.verification_status,
        reviewerNote: d.reviewer_note || '',
        verifiedBy: d.verified_by || '',
        verifiedAt: d.verified_at || '',
        createdAt: d.created_at
      }));
      const serialized = serializeContractWithRoom(contract);
      return sendJSON(res, 200, {
        contract: serialized,
        checklist: CONTRACT_VERIFICATION_DOCS,
        documents: docs,
        summary: serialized.verificationSummary
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/contracts/:id/documents — Upload or replace a required compliance verification document
  if (req.method === 'POST' && /^\/api\/contracts\/[^/]+\/documents$/.test(pathname)) {
    try {
      const contractId = pathname.split('/')[3];
      const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
      if (!contract) return sendJSON(res, 404, { error: 'Contract not found' });
      if (!contract.award_status || contract.award_status === 'bidding') {
        return sendJSON(res, 409, { error: 'This contract must be awarded backdoor before verification documents can be uploaded' });
      }

      const data = await parseBody(req);
      const docMeta = CONTRACT_VERIFICATION_DOCS.find(d => d.type === data.docType);
      if (!docMeta) return sendJSON(res, 400, { error: 'Invalid verification document type' });
      if (typeof data.filename !== 'string' || !data.filename.trim() || data.filename.length > 220) {
        return sendJSON(res, 400, { error: 'Valid filename is required' });
      }
      if (typeof data.fileData !== 'string' || !data.fileData.trim() || data.fileData.length > 10 * 1024 * 1024) {
        return sendJSON(res, 400, { error: 'Valid file payload (under 10MB) is required' });
      }

      const mime = typeof data.mime === 'string' && data.mime.trim() ? data.mime.trim().slice(0, 120) : 'application/octet-stream';
      const fileSize = Number.isFinite(Number(data.fileSize)) && Number(data.fileSize) >= 0 ? Math.round(Number(data.fileSize)) : data.fileData.length;
      const existingDoc = db.prepare('SELECT id FROM contract_documents WHERE contract_id = ? AND doc_type = ?').get(contractId, docMeta.type);
      const docId = existingDoc ? existingDoc.id : `cdoc-${crypto.randomUUID()}`;

      if (existingDoc) {
        db.prepare(`
          UPDATE contract_documents
          SET uploaded_by = ?, uploaded_by_name = ?, filename = ?, mime = ?, file_size = ?, file_data = ?,
              verification_status = 'pending', reviewer_note = '', verified_by = '', verified_at = '', created_at = datetime('now')
          WHERE id = ?
        `).run(authUser.id, authUser.name, data.filename.trim(), mime, fileSize, data.fileData, docId);
      } else {
        db.prepare(`
          INSERT INTO contract_documents (
            id, contract_id, rfp_id, doc_type, doc_label, required, uploaded_by, uploaded_by_name,
            filename, mime, file_size, file_data, verification_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `).run(
          docId,
          contractId,
          contract.rfp_id || '',
          docMeta.type,
          docMeta.label,
          docMeta.required ? 1 : 0,
          authUser.id,
          authUser.name,
          data.filename.trim(),
          mime,
          fileSize,
          data.fileData
        );
      }

      // Notify Executive Directors when a vendor uploads a compliance document
      if (authUser.role !== 'Executive Director') {
        const admins = db.prepare("SELECT id FROM users WHERE role = 'Executive Director'").all();
        const insNotif = db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'Doc Verification 📄', 0, 'contracts', 'kanban')
        `);
        for (const adm of admins) {
          insNotif.run(
            `notif-${crypto.randomUUID()}`,
            adm.id,
            `📄 Verification Doc Uploaded: ${contract.title}`,
            `${authUser.name} uploaded "${docMeta.label}" (${data.filename.trim()}) for post-award verification.`,
          );
        }
      }

      const updatedContract = serializeContractWithRoom(db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId));
      const payload = JSON.stringify({
        type: 'contract_doc_updated',
        contractId,
        docId,
        docType: docMeta.type,
        docLabel: docMeta.label,
        verificationStatus: 'pending',
        uploadedByName: authUser.name,
        summary: updatedContract.verificationSummary,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(payload); } catch (e) {}
        }
      });

      return sendJSON(res, 201, {
        message: 'Verification document uploaded and queued for review',
        id: docId,
        docType: docMeta.type,
        verificationStatus: 'pending',
        summary: updatedContract.verificationSummary
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/contracts/:id/documents/:docId/download — Retrieve full document payload for preview/download
  if (req.method === 'GET' && /^\/api\/contracts\/[^/]+\/documents\/[^/]+\/download$/.test(pathname)) {
    try {
      const parts = pathname.split('/');
      const contractId = parts[3];
      const docId = parts[5];
      const doc = db.prepare('SELECT * FROM contract_documents WHERE id = ? AND contract_id = ?').get(docId, contractId);
      if (!doc) return sendJSON(res, 404, { error: 'Verification document not found' });
      return sendJSON(res, 200, {
        id: doc.id,
        contractId: doc.contract_id,
        docType: doc.doc_type,
        docLabel: doc.doc_label,
        filename: doc.filename,
        mime: doc.mime,
        fileSize: doc.file_size,
        fileData: doc.file_data,
        verificationStatus: doc.verification_status,
        reviewerNote: doc.reviewer_note || '',
        uploadedByName: doc.uploaded_by_name || '',
        createdAt: doc.created_at
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // PUT /api/contracts/:id/documents/:docId/verify — Executive verification (Approve / Reject) with auto-clearance
  if (req.method === 'PUT' && /^\/api\/contracts\/[^/]+\/documents\/[^/]+\/verify$/.test(pathname)) {
    try {
      if (!requireAdmin(authUser)) return;
      const parts = pathname.split('/');
      const contractId = parts[3];
      const docId = parts[5];
      const data = await parseBody(req);
      const status = data.verificationStatus;
      if (!['verified', 'rejected'].includes(status)) {
        return sendJSON(res, 400, { error: 'verificationStatus must be "verified" or "rejected"' });
      }
      const reviewerNote = typeof data.reviewerNote === 'string' ? data.reviewerNote.trim().slice(0, 600) : '';
      const contract = db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId);
      if (!contract) return sendJSON(res, 404, { error: 'Contract not found' });
      const doc = db.prepare('SELECT * FROM contract_documents WHERE id = ? AND contract_id = ?').get(docId, contractId);
      if (!doc) return sendJSON(res, 404, { error: 'Verification document not found' });

      const verifiedAt = new Date().toISOString();
      db.prepare(`
        UPDATE contract_documents
        SET verification_status = ?, reviewer_note = ?, verified_by = ?, verified_at = ?
        WHERE id = ?
      `).run(status, reviewerNote, authUser.name, verifiedAt, docId);

      // Recompute mandatory clearance
      const allDocs = db.prepare('SELECT doc_type, verification_status FROM contract_documents WHERE contract_id = ?').all(contractId);
      const verifiedMandatorySet = new Set(
        allDocs.filter(d => mandatoryDocTypes.includes(d.doc_type) && d.verification_status === 'verified').map(d => d.doc_type)
      );
      const allMandatoryVerified = verifiedMandatorySet.size >= mandatoryDocTypes.length;
      let newAwardStatus = contract.award_status || 'awarded_pending_docs';

      if (allMandatoryVerified) {
        newAwardStatus = 'verified_active';
        db.prepare(`
          UPDATE contracts
          SET award_status = 'verified_active', status = 'active', date = '✅ Verified & Active'
          WHERE id = ?
        `).run(contractId);

        if (contract.awarded_vendor_id) {
          db.prepare(`
            INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
            VALUES (?, ?, ?, ?, 'Contract Cleared ✅', 0, 'contracts', 'kanban')
          `).run(
            `notif-${crypto.randomUUID()}`,
            contract.awarded_vendor_id,
            `✅ Verification Cleared & Contract Active: ${contract.title}`,
            `All ${mandatoryDocTypes.length} mandatory post-award documents have been verified by ${authUser.name}. Your contract (${contract.awarded_amount || contract.value}) is now fully cleared and active!`,
          );
        }

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        try {
          db.prepare(`
            INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
            VALUES (?, 'vendor-questions', ?, 'SEN Compliance Office', ?, 'system', ?)
          `).run(
            `msg-${crypto.randomUUID()}`,
            authUser.id,
            `✅ COMPLIANCE VERIFIED: All mandatory post-award documents for "${contract.title}" (${contract.awarded_vendor_name || contract.vendor_name}) passed executive verification. Contract is now cleared and Active.`,
            timeStr
          );
        } catch (e) {}
      } else if (status === 'rejected') {
        if (contract.award_status === 'verified_active' && mandatoryDocTypes.includes(doc.doc_type)) {
          newAwardStatus = 'awarded_pending_docs';
          db.prepare(`
            UPDATE contracts
            SET award_status = 'awarded_pending_docs', status = 'review', date = '🔒 Re-Verification Required'
            WHERE id = ?
          `).run(contractId);
        }
        if (contract.awarded_vendor_id) {
          db.prepare(`
            INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
            VALUES (?, ?, ?, ?, 'Action Required ⚠️', 0, 'contracts', 'kanban')
          `).run(
            `notif-${crypto.randomUUID()}`,
            contract.awarded_vendor_id,
            `⚠️ Document Re-Upload Needed: ${doc.doc_label}`,
            `Reviewer note for "${contract.title}": ${reviewerNote || 'Please upload a clearer or updated copy in the Backdoor Verification Vault.'}`,
          );
        }
      }

      const updatedContract = serializeContractWithRoom(db.prepare('SELECT * FROM contracts WHERE id = ?').get(contractId));
      const wsMsg = JSON.stringify({
        type: allMandatoryVerified ? 'contract_verified_complete' : 'contract_doc_updated',
        contractId,
        contractTitle: contract.title,
        docId,
        docType: doc.doc_type,
        verificationStatus: status,
        reviewerNote,
        awardStatus: newAwardStatus,
        allMandatoryVerified,
        summary: updatedContract.verificationSummary,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(wsMsg); } catch (e) {}
        }
      });

      return sendJSON(res, 200, {
        message: allMandatoryVerified
          ? 'Document verified — All mandatory docs cleared! Contract is now Active.'
          : (status === 'verified' ? 'Document approved and verified.' : 'Document rejected — vendor notified to re-upload.'),
        docId,
        verificationStatus: status,
        reviewerNote,
        awardStatus: newAwardStatus,
        allMandatoryVerified,
        contract: updatedContract
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  if (req.method === 'PUT' && /^\/api\/contracts\/[^/]+$/.test(pathname)) {
    try {
      if (!requireAdmin(authUser)) return;
      const contractId = pathname.replace('/api/contracts/', '').trim();
      const data = await parseBody(req);
      if (data.status && !['draft', 'review', 'active', 'expiring'].includes(data.status)) return sendJSON(res, 400, { error: 'Invalid contract stage' });
      if (!data.status) return sendJSON(res, 400, { error: 'Contract stage is required' });
      if (data.date !== undefined && (typeof data.date !== 'string' || data.date.length > 200)) return sendJSON(res, 400, { error: 'Contract date is invalid' });
      const existing = db.prepare('SELECT id FROM contracts WHERE id = ?').get(contractId);
      if (!existing) return sendJSON(res, 404, { error: 'Contract not found' });
      if (data.status) {
        db.prepare('UPDATE contracts SET status = ?, date = ? WHERE id = ?').run(data.status, data.date || '', contractId);
      }
      return sendJSON(res, 200, { message: 'Contract updated' });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // DELETE /api/contracts/:id
  if (req.method === 'DELETE' && /^\/api\/contracts\/[^/]+$/.test(pathname)) {
    try {
      if (!requireAdmin(authUser)) return;
      const contractId = pathname.replace('/api/contracts/', '').trim();
      const existing = db.prepare('SELECT id, rfp_id FROM contracts WHERE id = ?').get(contractId);
      if (!existing) return sendJSON(res, 404, { error: 'Contract not found' });
      db.prepare('DELETE FROM contract_documents WHERE contract_id = ?').run(contractId);
      db.prepare('DELETE FROM contracts WHERE id = ?').run(contractId);
      if (existing.rfp_id && existing.rfp_id.startsWith('rfp-room-')) {
        db.prepare('DELETE FROM bids WHERE rfp_id = ?').run(existing.rfp_id);
        db.prepare('DELETE FROM rfps WHERE id = ?').run(existing.rfp_id);
      }
      return sendJSON(res, 200, { message: 'Contract deleted', id: contractId });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // CONTRACT BIDDING & RFPS API
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/rfps') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const rfpRows = db.prepare('SELECT * FROM rfps ORDER BY rowid DESC').all();
    const rfps = rfpRows.map(r => {
      const bids = db.prepare('SELECT * FROM bids WHERE rfp_id = ? ORDER BY rowid ASC').all(r.id);
      return {
        id: r.id,
        title: r.title,
        sector: r.sector,
        budgetCeiling: r.budget_ceiling,
        deadline: r.deadline,
        description: r.description,
        status: r.status,
        awardedBidId: r.awarded_bid_id,
        contractId: r.contract_id || '',
        bids: bids.map(b => ({
          id: b.id,
          rfpId: b.rfp_id,
          vendorId: b.vendor_id,
          vendorName: b.vendor_name,
          bidAmount: b.bid_amount,
          timeline: b.timeline,
          proposal: b.proposal,
          status: b.status,
          createdAt: b.created_at
        }))
      };
    });
    return sendJSON(res, 200, rfps);
  }

  if (req.method === 'POST' && pathname === '/api/rfps') {
    try {
      if (!requireAdmin(authUser)) return;
      const data = await parseBody(req);
      if (typeof data.title !== 'string' || !data.title.trim()) return sendJSON(res, 400, { error: 'RFP title is required' });
      const id = `rfp-${crypto.randomUUID()}`;
      const budget = typeof data.budgetCeiling === 'string' && data.budgetCeiling.trim() ? data.budgetCeiling.trim() :
        (Number.isFinite(Number(data.budget_ceiling)) && Number(data.budget_ceiling) > 0 ? `$${Number(data.budget_ceiling).toLocaleString()}` : '$10,000');
      db.prepare(`
        INSERT INTO rfps (id, title, sector, budget_ceiling, deadline, description, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.title,
        data.sector || 'General',
        budget,
        data.deadline || 'Dec 31, 2026',
        data.description || 'Scope details upon inquiry.',
        'open'
      );
      return sendJSON(res, 201, { message: 'RFP created', id });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  if (req.method === 'POST' && pathname.endsWith('/bids') && pathname.startsWith('/api/rfps/')) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const rfpId = pathname.split('/')[3];
      const data = await parseBody(req);
      const rfp = db.prepare('SELECT id, status, title FROM rfps WHERE id = ?').get(rfpId);
      if (!rfp) return sendJSON(res, 404, { error: 'RFP not found' });
      if (rfp.status !== 'open') return sendJSON(res, 409, { error: 'This RFP is no longer accepting bids' });
      if (![data.vendorName, data.bidAmount, data.timeline, data.proposal].every(value => typeof value === 'string' && value.trim())) return sendJSON(res, 400, { error: 'Vendor, amount, timeline, and proposal are required' });
      const parsedAmount = Number(String(data.bidAmount).replace(/[^0-9.]/g, ''));
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || data.timeline.length > 120 || data.proposal.length > 5000 || data.vendorName.length > 200) return sendJSON(res, 400, { error: 'Bid details are invalid or too long' });
      const bidId = `bid-${crypto.randomUUID()}`;
      const vendorName = (data.vendorName && data.vendorName.trim()) || authUser.name;
      const formattedAmount = `$${parsedAmount.toLocaleString()}`;
      db.prepare(`
        INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        bidId,
        rfpId,
        authUser.id,
        vendorName,
        formattedAmount,
        data.timeline.trim(),
        data.proposal.trim(),
        'submitted'
      );

      const newBid = {
        id: bidId,
        rfpId,
        vendorId: authUser.id,
        vendorName,
        bidAmount: formattedAmount,
        timeline: data.timeline.trim(),
        proposal: data.proposal.trim(),
        status: 'submitted',
        createdAt: new Date().toISOString()
      };

      // Real-time broadcast to all connected WebSocket clients
      const broadcastPayload = JSON.stringify({
        type: 'bid_placed',
        rfpId,
        rfpTitle: rfp.title,
        bid: newBid,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(broadcastPayload); } catch (e) {}
        }
      });

      return sendJSON(res, 201, { message: 'Bid submitted successfully', id: bidId, bid: newBid });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // Quick Competitive Undercut Endpoint
  if (req.method === 'POST' && pathname.endsWith('/quick-undercut') && pathname.startsWith('/api/rfps/')) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const rfpId = pathname.split('/')[3];
      const rfp = db.prepare('SELECT id, status, title, budget_ceiling FROM rfps WHERE id = ?').get(rfpId);
      if (!rfp) return sendJSON(res, 404, { error: 'RFP not found' });
      if (rfp.status !== 'open') return sendJSON(res, 409, { error: 'This RFP is no longer accepting bids' });

      const data = await parseBody(req).catch(() => ({}));
      const existingBids = db.prepare('SELECT * FROM bids WHERE rfp_id = ?').all(rfpId);
      
      let targetPrice;
      if (existingBids.length > 0) {
        const amounts = existingBids.map(b => Number(String(b.bid_amount).replace(/[^0-9.]/g, ''))).filter(n => Number.isFinite(n) && n > 0);
        const lowest = Math.min(...amounts);
        const decrement = Number(data.decrementAmount) || Math.max(250, Math.round(lowest * 0.05));
        targetPrice = Math.max(100, lowest - decrement);
      } else {
        const ceiling = Number(String(rfp.budget_ceiling).replace(/[^0-9.]/g, '')) || 10000;
        targetPrice = Math.max(100, Math.round(ceiling * 0.92));
      }

      const bidId = `bid-${crypto.randomUUID()}`;
      const vendorName = (data.vendorName && data.vendorName.trim()) || authUser.name;
      const formattedAmount = `$${targetPrice.toLocaleString()}`;
      const timeline = (data.timeline && data.timeline.trim()) || '2 Weeks (Fast-track)';
      const proposal = (data.proposal && data.proposal.trim()) || `Competitive expedited counter-bid submitted by ${vendorName}. Guaranteed on-time SLA and full milestone compliance.`;

      db.prepare(`
        INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        bidId,
        rfpId,
        authUser.id,
        vendorName,
        formattedAmount,
        timeline,
        proposal,
        'submitted'
      );

      const newBid = {
        id: bidId,
        rfpId,
        vendorId: authUser.id,
        vendorName,
        bidAmount: formattedAmount,
        timeline,
        proposal,
        status: 'submitted',
        createdAt: new Date().toISOString()
      };

      const broadcastPayload = JSON.stringify({
        type: 'bid_placed',
        rfpId,
        rfpTitle: rfp.title,
        bid: newBid,
        isUndercut: true,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(broadcastPayload); } catch (e) {}
        }
      });

      return sendJSON(res, 201, { message: 'Competitive counter-bid placed!', id: bidId, bid: newBid });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  if (req.method === 'POST' && pathname.endsWith('/award') && pathname.startsWith('/api/rfps/')) {
    try {
      if (!requireAdmin(authUser)) return;
      const rfpId = pathname.split('/')[3];
      const { bidId } = await parseBody(req);
      const result = executeBackdoorAward(rfpId, bidId, authUser);
      return sendJSON(res, result.status, result.body);
    } catch (err) {
      return sendJSON(res, err.statusCode || 500, { error: err.message });
    }
  }

  // ==========================================================================
  // NOTIFICATIONS API
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/notifications') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? OR user_id IS NULL ORDER BY rowid DESC LIMIT 50').all(authUser.id);
    return sendJSON(res, 200, rows);
  }

  if (req.method === 'PUT' && pathname.startsWith('/api/notifications/') && pathname.endsWith('/read')) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const notifId = pathname.split('/')[3];
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(notifId);
    return sendJSON(res, 200, { success: true });
  }

  // ==========================================================================
  // PARTNER ADD REQUESTS API (Send, Accept, Deny, Cancel + Real-Time WS Push)
  // ==========================================================================
  function serializePartnerRequest(r) {
    if (!r) return null;
    return {
      id: r.id,
      senderId: r.sender_id,
      senderName: r.sender_name,
      senderRole: r.sender_role || 'Network Member',
      senderCompany: r.sender_company || '',
      senderAvatar: r.sender_avatar || (r.sender_name ? r.sender_name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'SN'),
      recipientId: r.recipient_id || '',
      recipientName: r.recipient_name,
      recipientEmail: r.recipient_email || '',
      vendorId: r.vendor_id || '',
      vendorName: r.vendor_name || '',
      vendorCompany: r.vendor_company || '',
      message: r.message || '',
      status: r.status || 'pending',
      createdAt: r.created_at,
      respondedAt: r.responded_at || null
    };
  }

  // GET /api/partner-requests — Fetch incoming & outgoing partner requests for current user
  if (req.method === 'GET' && pathname === '/api/partner-requests') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const isExec = authUser.role === 'Executive Director';
    const allRows = db.prepare('SELECT * FROM partner_requests ORDER BY rowid DESC').all();
    const serialized = allRows.map(serializePartnerRequest);

    const incoming = serialized.filter(r =>
      r.senderId !== authUser.id && (
        r.recipientId === authUser.id ||
        (r.recipientEmail && authUser.email && r.recipientEmail.toLowerCase() === authUser.email.toLowerCase()) ||
        (isExec && (!r.recipientId || r.recipientId.startsWith('v-')))
      )
    );
    const outgoing = serialized.filter(r => r.senderId === authUser.id);

    return sendJSON(res, 200, { incoming, outgoing, all: [...incoming, ...outgoing] });
  }

  // POST /api/partner-requests — Create a new partner request and broadcast via WebSocket
  if (req.method === 'POST' && pathname === '/api/partner-requests') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    try {
      const data = await parseBody(req);
      let recipientId = (data.recipientId || '').trim();
      let recipientName = (data.recipientName || data.vendorName || data.vendorCompany || '').trim();
      let recipientEmail = (data.recipientEmail || '').trim().toLowerCase();
      const vendorId = (data.vendorId || '').trim();
      const vendorName = (data.vendorName || '').trim();
      const vendorCompany = (data.vendorCompany || '').trim();
      const message = (data.message || '').trim().slice(0, 500) || `Hi ${recipientName || 'there'}, I would like to connect as verified business partners on SEN.`;

      // Resolve recipient against users table if matching ID or email
      let targetUser = null;
      if (recipientId) {
        targetUser = db.prepare('SELECT id, name, email, company FROM users WHERE id = ?').get(recipientId);
      }
      if (!targetUser && recipientEmail) {
        targetUser = db.prepare('SELECT id, name, email, company FROM users WHERE lower(email) = ?').get(recipientEmail);
      }
      if (!targetUser && vendorId) {
        const vendorRow = db.prepare('SELECT * FROM vendors WHERE id = ?').get(vendorId);
        if (vendorRow) {
          if (!recipientName) recipientName = vendorRow.name || vendorRow.company;
          if (!recipientEmail && vendorRow.email) recipientEmail = vendorRow.email.toLowerCase();
          targetUser = vendorRow.email ? db.prepare('SELECT id, name, email, company FROM users WHERE lower(email) = ?').get(vendorRow.email.toLowerCase()) : null;
        }
      }

      if (targetUser) {
        recipientId = targetUser.id;
        if (!recipientName) recipientName = targetUser.name;
        if (!recipientEmail) recipientEmail = targetUser.email;
      }

      if (!recipientName) {
        return sendJSON(res, 400, { error: 'Please select a partner or user to send a request to.' });
      }
      if (recipientId && recipientId === authUser.id) {
        return sendJSON(res, 400, { error: 'You cannot send a partner request to yourself.' });
      }

      // Prevent duplicate pending request to same recipient or vendor
      const existingPending = db.prepare(`
        SELECT id FROM partner_requests
        WHERE sender_id = ? AND status = 'pending'
          AND ((recipient_id != '' AND recipient_id = ?) OR (vendor_id != '' AND vendor_id = ?))
      `).get(authUser.id, recipientId || '__none__', vendorId || '__none__');

      if (existingPending) {
        return sendJSON(res, 409, { error: 'A pending partner request has already been sent to this partner.' });
      }

      const reqId = 'preq-' + crypto.randomUUID();
      const senderAvatar = authUser.avatar || (authUser.name ? authUser.name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'SN');
      const senderCompany = authUser.company || (authUser.role === 'Executive Director' ? 'SEN Executive Network' : 'SEN Member');

      db.prepare(`
        INSERT INTO partner_requests (
          id, sender_id, sender_name, sender_role, sender_company, sender_avatar,
          recipient_id, recipient_name, recipient_email, vendor_id, vendor_name, vendor_company,
          message, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', datetime('now'))
      `).run(
        reqId, authUser.id, authUser.name, authUser.role || 'Network Member', senderCompany, senderAvatar,
        recipientId || (vendorId || null), recipientName, recipientEmail, vendorId, vendorName || recipientName, vendorCompany,
        message
      );

      const createdRow = db.prepare('SELECT * FROM partner_requests WHERE id = ?').get(reqId);
      const created = serializePartnerRequest(createdRow);

      // Persist notification for recipient
      const notifId = 'notif-preq-' + Date.now();
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, 'partners', 0, 'directory', 'grid')
      `).run(
        notifId,
        recipientId || null,
        `🤝 Partner Request from ${authUser.name}`,
        `${authUser.name} (${senderCompany}) wants to add you as a partner: "${message}"`
      );

      // Real-time WebSocket broadcast
      const wsPayload = JSON.stringify({
        type: 'partner_request_created',
        request: created,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(wsPayload); } catch (e) {}
        }
      });

      return sendJSON(res, 201, { message: `Partner request sent to ${recipientName}!`, request: created });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/partner-requests/:id/respond (or PUT .../accept or .../deny)
  if ((req.method === 'POST' || req.method === 'PUT') && /^\/api\/partner-requests\/[^/]+\/(respond|accept|deny)$/.test(pathname)) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    try {
      const parts = pathname.split('/');
      const reqId = decodeURIComponent(parts[3]);
      const verb = parts[4];
      let action = verb === 'accept' ? 'accept' : (verb === 'deny' ? 'deny' : '');
      if (!action) {
        const data = await parseBody(req);
        action = (data.action || '').toLowerCase();
      }
      if (action !== 'accept' && action !== 'deny') {
        return sendJSON(res, 400, { error: 'Action must be "accept" or "deny".' });
      }

      const existing = db.prepare('SELECT * FROM partner_requests WHERE id = ?').get(reqId);
      if (!existing) return sendJSON(res, 404, { error: 'Partner request not found' });
      if (existing.status !== 'pending') {
        return sendJSON(res, 400, { error: `Partner request has already been ${existing.status}.` });
      }

      const isRecipient = existing.recipient_id === authUser.id ||
        (existing.recipient_email && authUser.email && existing.recipient_email.toLowerCase() === authUser.email.toLowerCase());
      const isVendorDirected = !existing.recipient_id || existing.recipient_id.startsWith('v-');
      if (!isRecipient && authUser.role !== 'Executive Director' && !isVendorDirected) {
        return sendJSON(res, 403, { error: 'Not authorized to respond to this partner request' });
      }

      const newStatus = action === 'accept' ? 'accepted' : 'denied';
      db.prepare(`UPDATE partner_requests SET status = ?, responded_at = datetime('now') WHERE id = ?`).run(newStatus, reqId);

      let syncedAppointment = null;
      if (action === 'accept') {
        // Automatically schedule partner onboarding kickoff on Business Calendar
        try {
          const d = new Date();
          d.setDate(d.getDate() + 1);
          const autoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const aptId = 'apt-preq-' + Date.now();
          const partnerLabel = existing.sender_name || existing.vendor_name || 'New Partner';
          const aptTitle = `Partner Onboarding Kickoff with ${partnerLabel}`;
          db.prepare(`
            INSERT INTO calendar_appointments (
              id, user_id, partner_id, partner_name, partner_role, partner_avatar,
              title, appointment_date, start_time, end_time, type, location, meeting_link, notes, status, synced_from_partner
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'partner_sync', 'Virtual Deal Studio (Room #2)', ?, ?, 'confirmed', 1)
          `).run(
            aptId,
            authUser.id,
            existing.sender_id || existing.vendor_id || 'partner',
            partnerLabel,
            existing.sender_company || existing.sender_role || 'Verified Partner',
            existing.sender_avatar || 'PT',
            aptTitle,
            autoDate,
            '10:00 AM',
            '10:45 AM',
            `https://sen.network/meet/${encodeURIComponent(partnerLabel.toLowerCase().replace(/[^a-z0-9]/g, ''))}`,
            `Auto-scheduled kickoff after ${authUser.name} accepted partner request from ${partnerLabel}.`
          );
          syncedAppointment = { id: aptId, title: aptTitle, appointmentDate: autoDate };
        } catch (calErr) {
          console.error('Optional calendar sync failed:', calErr.message);
        }

        // Notify sender of acceptance
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'partners', 0, 'directory', 'grid')
        `).run(
          'notif-preq-acc-' + Date.now(),
          existing.sender_id,
          `🎉 Partner Request Accepted by ${authUser.name}`,
          `${authUser.name} accepted your partner request! You are now connected as active SEN partners.`
        );
      } else {
        // Notify sender of denial
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'partners', 0, 'directory', 'grid')
        `).run(
          'notif-preq-den-' + Date.now(),
          existing.sender_id,
          `Partner Request Declined`,
          `${authUser.name} declined your partner request at this time.`
        );
      }

      const updatedRow = db.prepare('SELECT * FROM partner_requests WHERE id = ?').get(reqId);
      const updated = serializePartnerRequest(updatedRow);

      // Broadcast real-time update to all connected WebSocket clients
      const wsPayload = JSON.stringify({
        type: 'partner_request_responded',
        request: updated,
        action,
        responderId: authUser.id,
        responderName: authUser.name,
        syncedAppointment,
        timestamp: Date.now()
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          try { client.send(wsPayload); } catch (e) {}
        }
      });

      return sendJSON(res, 200, {
        message: action === 'accept' ? `Partnership with ${updated.senderName} accepted!` : `Partner request from ${updated.senderName} declined.`,
        request: updated,
        syncedAppointment
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // DELETE /api/partner-requests/:id — Cancel outgoing pending request
  if (req.method === 'DELETE' && /^\/api\/partner-requests\/[^/]+$/.test(pathname)) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const reqId = decodeURIComponent(pathname.split('/')[3]);
    const existing = db.prepare('SELECT * FROM partner_requests WHERE id = ?').get(reqId);
    if (!existing) return sendJSON(res, 404, { error: 'Partner request not found' });
    if (existing.sender_id !== authUser.id && authUser.role !== 'Executive Director') {
      return sendJSON(res, 403, { error: 'Not authorized to cancel this request' });
    }
    db.prepare('DELETE FROM partner_requests WHERE id = ?').run(reqId);
    const wsPayload = JSON.stringify({ type: 'partner_request_cancelled', requestId: reqId, timestamp: Date.now() });
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        try { client.send(wsPayload); } catch (e) {}
      }
    });
    return sendJSON(res, 200, { success: true, id: reqId });
  }

  // ==========================================================================
  // MENTOR MATCH, VENTURES & PROGRESS TRACKING API
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/mentor-projects') {
    const projects = db.prepare('SELECT * FROM mentor_projects ORDER BY rowid DESC').all();
    const result = projects.map(p => {
      const milestones = db.prepare('SELECT * FROM project_milestones WHERE project_id = ? ORDER BY rowid ASC').all(p.id);
      const reports = db.prepare('SELECT * FROM project_progress_reports WHERE project_id = ? ORDER BY rowid DESC').all(p.id);
      const applications = db.prepare('SELECT * FROM mentor_applications WHERE project_id = ? ORDER BY rowid DESC').all(p.id);
      return {
        id: p.id,
        title: p.title,
        founderId: p.founder_id,
        founderName: p.founder_name,
        founderRole: p.founder_role,
        founderEmail: p.founder_email,
        founderAvatar: p.founder_avatar,
        category: p.category,
        stage: p.stage,
        summary: p.summary,
        targetMarket: p.target_market,
        fundingStatus: p.funding_status,
        mentorshipNeeds: p.mentorship_needs,
        deckUrl: p.deck_url,
        problemStatement: p.problem_statement || '',
        solutionStatement: p.solution_statement || '',
        tractionMetric: p.traction_metric || '',
        pitchVideoUrl: p.pitch_video_url || '',
        status: p.status,
        mentorId: p.mentor_id,
        mentorName: p.mentor_name,
        mentorTitle: p.mentor_title,
        mentorAvatar: p.mentor_avatar,
        mentorEmail: p.mentor_email,
        progressPct: p.progress_pct,
        health: p.health,
        createdAt: p.created_at,
        milestones: milestones.map(m => ({
          id: m.id,
          projectId: m.project_id,
          title: m.title,
          description: m.description,
          targetDate: m.target_date,
          owner: m.owner,
          status: m.status,
          completedAt: m.completed_at,
          createdAt: m.created_at
        })),
        reports: reports.map(r => ({
          id: r.id,
          projectId: r.project_id,
          authorId: r.author_id,
          authorName: r.author_name,
          authorRole: r.author_role,
          period: r.period,
          wins: r.wins,
          challenges: r.challenges,
          kpis: r.kpis,
          mentorFeedback: r.mentor_feedback,
          progressPct: r.progress_pct,
          health: r.health,
          createdAt: r.created_at
        })),
        applications: applications.map(a => ({
          id: a.id,
          projectId: a.project_id,
          applicantId: a.applicant_id,
          applicantName: a.applicant_name,
          applicantTitle: a.applicant_title,
          applicantEmail: a.applicant_email,
          applicantAvatar: a.applicant_avatar,
          expertise: a.expertise,
          commitmentHours: a.commitment_hours,
          proposal: a.proposal,
          linkedinUrl: a.linkedin_url,
          status: a.status,
          createdAt: a.created_at
        }))
      };
    });
    return sendJSON(res, 200, result);
  }

  // POST /api/mentor-projects — List a new business idea / venture
  if (req.method === 'POST' && pathname === '/api/mentor-projects') {
    try {
      const data = await parseBody(req);
      if (!data.title || !data.title.trim()) return sendJSON(res, 400, { error: 'Idea title is required' });
      const id = 'proj-' + crypto.randomUUID();
      const founderName = data.founderName || (authUser ? authUser.name : 'Founder');
      const founderRole = data.founderRole || (authUser ? authUser.role : 'Founder & CEO');
      const founderEmail = data.founderEmail || (authUser ? authUser.email : 'contact@sen.hub');
      const founderAvatar = (founderName.split(' ').map(n => n[0]).join('').slice(0, 2)).toUpperCase();

      db.prepare(`
        INSERT INTO mentor_projects (
          id, title, founder_id, founder_name, founder_role, founder_email, founder_avatar,
          category, stage, summary, target_market, funding_status, mentorship_needs, deck_url,
          problem_statement, solution_statement, traction_metric, pitch_video_url,
          status, progress_pct, health
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seeking_mentor', 15, 'on_track')
      `).run(
        id,
        data.title.trim(),
        authUser ? authUser.id : 'usr-founder',
        founderName,
        founderRole,
        founderEmail,
        founderAvatar,
        data.category || 'Technology & Innovation',
        data.stage || 'Ideation & Concept',
        data.summary || data.description || 'Venture summary pending.',
        data.targetMarket || 'General Market',
        data.fundingStatus || 'Bootstrapped',
        data.mentorshipNeeds || 'GTM Strategy, Technical Architecture, Fundraising',
        data.deckUrl || '',
        data.problemStatement || data.problem || '',
        data.solutionStatement || data.solution || '',
        data.tractionMetric || data.traction || '',
        data.pitchVideoUrl || data.pitchVideo || ''
      );

      // Create default starter milestone
      const mId = 'm-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO project_milestones (id, project_id, title, description, target_date, owner, status)
        VALUES (?, ?, 'Establish Project Charter & Mentor Alignment', 'Define 90-day execution objectives and bi-weekly sync cadence', 'Next 30 Days', 'Founder', 'in_progress')
      `).run(mId, id);

      return sendJSON(res, 201, { id, title: data.title, message: 'Business idea listed successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to create business idea: ' + e.message });
    }
  }

  // POST /api/mentor-projects/:id/apply — Experienced user applies to mentor
  if (req.method === 'POST' && pathname.startsWith('/api/mentor-projects/') && pathname.endsWith('/apply')) {
    try {
      const parts = pathname.split('/');
      const projectId = parts[3];
      const project = db.prepare('SELECT * FROM mentor_projects WHERE id = ?').get(projectId);
      if (!project) return sendJSON(res, 404, { error: 'Project not found' });

      const data = await parseBody(req);
      if (!data.proposal || !data.proposal.trim()) return sendJSON(res, 400, { error: 'Mentorship proposal is required' });

      const appId = 'app-' + crypto.randomUUID();
      const applicantName = data.applicantName || (authUser ? authUser.name : 'Senior Mentor');
      const applicantTitle = data.applicantTitle || (authUser ? authUser.role : 'Industry Veteran');
      const applicantEmail = data.applicantEmail || (authUser ? authUser.email : 'mentor@sen.network');
      const applicantAvatar = (applicantName.split(' ').map(n => n[0]).join('').slice(0, 2)).toUpperCase();

      db.prepare(`
        INSERT INTO mentor_applications (
          id, project_id, applicant_id, applicant_name, applicant_title, applicant_email, applicant_avatar,
          expertise, commitment_hours, proposal, linkedin_url, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `).run(
        appId,
        projectId,
        authUser ? authUser.id : 'usr-mentor',
        applicantName,
        applicantTitle,
        applicantEmail,
        applicantAvatar,
        data.expertise || 'Executive Strategy & Growth',
        data.commitmentHours || '2 hours / week',
        data.proposal.trim(),
        data.linkedinUrl || '',
      );

      return sendJSON(res, 201, { id: appId, message: 'Mentorship application submitted successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to submit application: ' + e.message });
    }
  }

  // POST /api/mentor-projects/:id/accept-mentor — Founder accepts mentor application
  if (req.method === 'POST' && pathname.startsWith('/api/mentor-projects/') && pathname.endsWith('/accept-mentor')) {
    try {
      const parts = pathname.split('/');
      const projectId = parts[3];
      const data = await parseBody(req);
      const appId = data.applicationId;
      if (!appId) return sendJSON(res, 400, { error: 'applicationId is required' });

      const application = db.prepare('SELECT * FROM mentor_applications WHERE id = ? AND project_id = ?').get(appId, projectId);
      if (!application) return sendJSON(res, 404, { error: 'Application not found for this project' });

      // Mark application accepted
      db.prepare("UPDATE mentor_applications SET status = 'accepted' WHERE id = ?").run(appId);
      // Mark other pending applications declined or keep pending
      db.prepare("UPDATE mentor_applications SET status = 'declined' WHERE project_id = ? AND id != ? AND status = 'pending'").run(projectId, appId);

      // Update project with mentor info & active status
      db.prepare(`
        UPDATE mentor_projects
        SET status = 'mentorship_active',
            mentor_id = ?,
            mentor_name = ?,
            mentor_title = ?,
            mentor_avatar = ?,
            mentor_email = ?
        WHERE id = ?
      `).run(
        application.applicant_id,
        application.applicant_name,
        application.applicant_title,
        application.applicant_avatar,
        application.applicant_email,
        projectId
      );

      // Create initial progress report logging the match
      const repId = 'rep-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO project_progress_reports (
          id, project_id, author_id, author_name, author_role, period, wins, challenges, kpis, mentor_feedback, progress_pct, health
        ) VALUES (?, ?, ?, ?, 'System / Mentor Match', 'Kickoff Sprint', 'Official Mentor Match Established! Founder & Mentor paired.', 'Establish kickoff sync agenda and confirm 90-day milestone deliverables.', 'Milestones Planned: 4', 'Looking forward to collaborating and accelerating this venture.', 25, 'on_track')
      `).run(repId, projectId, application.applicant_id, application.applicant_name);

      return sendJSON(res, 200, { message: 'Mentor accepted and paired with venture!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to accept mentor: ' + e.message });
    }
  }

  // POST /api/mentor-projects/:id/milestones — Add milestone
  if (req.method === 'POST' && pathname.startsWith('/api/mentor-projects/') && pathname.endsWith('/milestones')) {
    try {
      const parts = pathname.split('/');
      const projectId = parts[3];
      const data = await parseBody(req);
      if (!data.title || !data.title.trim()) return sendJSON(res, 400, { error: 'Milestone title is required' });

      const mId = 'm-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO project_milestones (id, project_id, title, description, target_date, owner, status)
        VALUES (?, ?, ?, ?, ?, ?, 'in_progress')
      `).run(
        mId,
        projectId,
        data.title.trim(),
        data.description || '',
        data.targetDate || 'Next 30 Days',
        data.owner || 'Founder'
      );

      // Recalculate progress %
      const allM = db.prepare('SELECT status FROM project_milestones WHERE project_id = ?').all(projectId);
      const completed = allM.filter(x => x.status === 'completed').length;
      const pct = Math.min(100, Math.round((completed / (allM.length || 1)) * 100));
      db.prepare('UPDATE mentor_projects SET progress_pct = ? WHERE id = ?').run(pct, projectId);

      return sendJSON(res, 201, { id: mId, progressPct: pct, message: 'Milestone added successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to add milestone: ' + e.message });
    }
  }

  // PUT /api/mentor-projects/:id/milestones/:mId — Toggle milestone status
  if (req.method === 'PUT' && pathname.startsWith('/api/mentor-projects/') && pathname.includes('/milestones/')) {
    try {
      const parts = pathname.split('/');
      const projectId = parts[3];
      const mId = parts[5];
      const data = await parseBody(req);
      const newStatus = data.status || 'completed';
      const completedAt = newStatus === 'completed' ? new Date().toISOString() : null;

      db.prepare('UPDATE project_milestones SET status = ?, completed_at = ? WHERE id = ? AND project_id = ?').run(
        newStatus,
        completedAt,
        mId,
        projectId
      );

      // Recalculate progress %
      const allM = db.prepare('SELECT status FROM project_milestones WHERE project_id = ?').all(projectId);
      const completed = allM.filter(x => x.status === 'completed').length;
      const pct = Math.min(100, Math.round((completed / (allM.length || 1)) * 100));
      db.prepare('UPDATE mentor_projects SET progress_pct = ? WHERE id = ?').run(pct, projectId);

      return sendJSON(res, 200, { status: newStatus, progressPct: pct, message: 'Milestone status updated!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to update milestone: ' + e.message });
    }
  }

  // POST /api/mentor-projects/:id/progress-reports — Submit Progress Report
  if (req.method === 'POST' && pathname.startsWith('/api/mentor-projects/') && pathname.endsWith('/progress-reports')) {
    try {
      const parts = pathname.split('/');
      const projectId = parts[3];
      const data = await parseBody(req);
      if (!data.wins || !data.wins.trim()) return sendJSON(res, 400, { error: 'Progress report wins / achievements are required' });

      const repId = 'rep-' + crypto.randomUUID();
      const authorName = data.authorName || (authUser ? authUser.name : 'Founder');
      const authorRole = data.authorRole || (authUser ? authUser.role : 'Founder');
      const period = data.period || 'Weekly Progress Review';
      const progressPct = Number.isFinite(Number(data.progressPct)) ? Number(data.progressPct) : 50;
      const health = data.health || 'on_track';

      db.prepare(`
        INSERT INTO project_progress_reports (
          id, project_id, author_id, author_name, author_role, period, wins, challenges, kpis, mentor_feedback, progress_pct, health
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        repId,
        projectId,
        authUser ? authUser.id : 'usr-author',
        authorName,
        authorRole,
        period,
        data.wins.trim(),
        data.challenges || 'No active blockers reported.',
        data.kpis || 'Milestones on schedule.',
        data.mentorFeedback || 'Keep executing on target deliverables.',
        progressPct,
        health
      );

      // Update project health & progress %
      db.prepare('UPDATE mentor_projects SET progress_pct = ?, health = ? WHERE id = ?').run(progressPct, health, projectId);

      return sendJSON(res, 201, { id: repId, message: 'Progress report submitted successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to submit report: ' + e.message });
    }
  }

  // ==========================================================================
  // BUSINESS CALENDAR & PARTNER APPOINTMENTS SYNC API
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/calendar-appointments') {
    const appointments = db.prepare('SELECT * FROM calendar_appointments ORDER BY appointment_date ASC, start_time ASC').all();
    const result = appointments.map(a => ({
      id: a.id,
      userId: a.user_id,
      partnerId: a.partner_id,
      partnerName: a.partner_name,
      partnerRole: a.partner_role,
      partnerAvatar: a.partner_avatar,
      title: a.title,
      appointmentDate: a.appointment_date,
      startTime: a.start_time,
      endTime: a.end_time,
      type: a.type,
      location: a.location,
      meetingLink: a.meeting_link,
      notes: a.notes,
      status: a.status,
      syncedFromPartner: Boolean(a.synced_from_partner),
      reminderMinutes: a.reminder_minutes !== undefined && a.reminder_minutes !== null ? Number(a.reminder_minutes) : 30,
      briefing: a.briefing_json ? JSON.parse(a.briefing_json) : null,
      createdAt: a.created_at
    }));
    return sendJSON(res, 200, result);
  }

  // POST /api/calendar-appointments — Create business appointment (with optional auto-reminder)
  if (req.method === 'POST' && pathname === '/api/calendar-appointments') {
    try {
      const data = await parseBody(req);
      if (!data.title || !data.title.trim()) return sendJSON(res, 400, { error: 'Appointment title is required' });
      if (!data.appointmentDate) return sendJSON(res, 400, { error: 'Appointment date is required' });

      const id = 'apt-' + crypto.randomUUID();
      const partnerName = data.partnerName || 'SEN Partner';
      const partnerAvatar = data.partnerAvatar || (partnerName.split(' ').map(n => n[0]).join('').slice(0, 2)).toUpperCase();
      const reminderMinutes = data.reminderMinutes !== undefined ? Math.max(0, Number(data.reminderMinutes) || 0) : 30;
      const startTime = data.startTime || '10:00 AM';

      db.prepare(`
        INSERT INTO calendar_appointments (
          id, user_id, partner_id, partner_name, partner_role, partner_avatar,
          title, appointment_date, start_time, end_time, type, location, meeting_link,
          notes, status, synced_from_partner, reminder_minutes, briefing_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        authUser ? authUser.id : 'usr-admin',
        data.partnerId || 'partner-gen',
        partnerName,
        data.partnerRole || 'Commercial Partner',
        partnerAvatar,
        data.title.trim(),
        data.appointmentDate,
        startTime,
        data.endTime || '10:45 AM',
        data.type || 'partner_sync',
        data.location || 'Virtual Deal Studio',
        data.meetingLink || 'https://sen.network/meet/partner-sync',
        data.notes || '',
        data.status || 'confirmed',
        data.syncedFromPartner ? 1 : 0,
        reminderMinutes,
        JSON.stringify(generateAiBriefing({
          id,
          partner_name: partnerName,
          partner_role: data.partnerRole || 'Commercial Partner',
          partner_avatar: partnerAvatar,
          title: data.title.trim(),
          appointment_date: data.appointmentDate,
          start_time: startTime,
          end_time: data.endTime || '10:45 AM',
          type: data.type || 'partner_sync',
          notes: data.notes || ''
        }))
      );

      let createdReminderId = null;
      if (reminderMinutes > 0) {
        createdReminderId = 'rem-' + crypto.randomUUID();
        db.prepare(`
          INSERT INTO calendar_reminders (
            id, user_id, appointment_id, title, reminder_date, reminder_time,
            lead_minutes, priority, channel, notes, status, created_by_agent
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'high', 'both', ?, 'active', 0)
        `).run(
          createdReminderId,
          authUser ? authUser.id : 'usr-admin',
          id,
          `Upcoming: ${data.title.trim()}`,
          data.appointmentDate,
          startTime,
          reminderMinutes,
          `Auto-reminder ${reminderMinutes} min before meeting with ${partnerName}.`
        );
      }

      return sendJSON(res, 201, { id, reminderId: createdReminderId, title: data.title, message: 'Appointment scheduled successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to schedule appointment: ' + e.message });
    }
  }

  // POST /api/calendar-appointments/sync-partner — Auto-sync appointment when adding a partner
  if (req.method === 'POST' && pathname === '/api/calendar-appointments/sync-partner') {
    try {
      const data = await parseBody(req);
      const partnerName = data.partnerName || 'New Partner';
      const partnerRole = data.partnerRole || data.company || 'Enterprise Partner';
      const partnerAvatar = data.partnerAvatar || (partnerName.split(' ').map(n => n[0]).join('').slice(0, 2)).toUpperCase();
      const partnerId = data.partnerId || 'partner-' + crypto.randomUUID();

      // Compute auto-scheduled date (tomorrow or next business day)
      const now = new Date();
      now.setDate(now.getDate() + 1);
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const autoDate = data.appointmentDate || `${year}-${month}-${day}`;

      const id = 'apt-' + crypto.randomUUID();
      const title = data.title || `Partner Kickoff & Ecosystem Onboarding with ${partnerName}`;

      db.prepare(`
        INSERT INTO calendar_appointments (
          id, user_id, partner_id, partner_name, partner_role, partner_avatar,
          title, appointment_date, start_time, end_time, type, location, meeting_link,
          notes, status, synced_from_partner
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 1)
      `).run(
        id,
        authUser ? authUser.id : 'usr-admin',
        partnerId,
        partnerName,
        partnerRole,
        partnerAvatar,
        title,
        autoDate,
        data.startTime || '10:00 AM',
        data.endTime || '10:45 AM',
        'partner_sync',
        data.location || 'Virtual Deal Studio (Room #2)',
        `https://sen.network/meet/${encodeURIComponent(partnerName.toLowerCase().replace(/[^a-z0-9]/g, ''))}`,
        data.notes || `Auto-synced kickoff sync following partner network connection with ${partnerName}.`
      );

      return sendJSON(res, 201, {
        id,
        title,
        appointmentDate: autoDate,
        startTime: '10:00 AM',
        partnerName,
        message: `Partner kickoff appointment auto-synced to calendar for ${autoDate}!`
      });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to sync partner appointment: ' + e.message });
    }
  }

  // PUT /api/calendar-appointments/:id — Update appointment
  if (req.method === 'PUT' && pathname.startsWith('/api/calendar-appointments/')) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      const data = await parseBody(req);

      db.prepare(`
        UPDATE calendar_appointments
        SET status = COALESCE(?, status),
            notes = COALESCE(?, notes),
            appointment_date = COALESCE(?, appointment_date),
            start_time = COALESCE(?, start_time)
        WHERE id = ?
      `).run(data.status || null, data.notes || null, data.appointmentDate || null, data.startTime || null, id);

      return sendJSON(res, 200, { id, message: 'Appointment updated successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to update appointment: ' + e.message });
    }
  }


  // GET /api/calendar-appointments/:id/briefing — Fetch or generate AI Executive Briefing Dossier
  if (req.method === 'GET' && /^\/api\/calendar-appointments\/[^/]+\/briefing$/.test(pathname)) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      const row = db.prepare('SELECT * FROM calendar_appointments WHERE id = ?').get(id);
      if (!row) return sendJSON(res, 404, { error: 'Appointment not found' });

      let briefing = null;
      if (row.briefing_json) {
        try { briefing = JSON.parse(row.briefing_json); } catch (_) {}
      }

      if (!briefing) {
        briefing = generateAiBriefing(row);
        db.prepare('UPDATE calendar_appointments SET briefing_json = ? WHERE id = ?').run(JSON.stringify(briefing), id);
      }

      return sendJSON(res, 200, briefing);
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to retrieve AI briefing: ' + e.message });
    }
  }

  // POST /api/calendar-appointments/:id/briefing — Regenerate AI Executive Briefing with custom guidance
  if (req.method === 'POST' && /^\/api\/calendar-appointments\/[^/]+\/briefing$/.test(pathname)) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      const row = db.prepare('SELECT * FROM calendar_appointments WHERE id = ?').get(id);
      if (!row) return sendJSON(res, 404, { error: 'Appointment not found' });

      const body = await parseBody(req).catch(() => ({}));
      const briefing = generateAiBriefing(row, body.prompt || '');
      db.prepare('UPDATE calendar_appointments SET briefing_json = ? WHERE id = ?').run(JSON.stringify(briefing), id);

      return sendJSON(res, 200, briefing);
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to regenerate AI briefing: ' + e.message });
    }
  }

  // POST /api/calendar-appointments/:id/export-chat — Export Executive Briefing Dossier into Deal Studio Chat
  if (req.method === 'POST' && /^\/api\/calendar-appointments\/[^/]+\/export-chat$/.test(pathname)) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      const row = db.prepare('SELECT * FROM calendar_appointments WHERE id = ?').get(id);
      if (!row) return sendJSON(res, 404, { error: 'Appointment not found' });

      let briefing = null;
      if (row.briefing_json) {
        try { briefing = JSON.parse(row.briefing_json); } catch (_) {}
      }
      if (!briefing) {
        briefing = generateAiBriefing(row);
      }

      const msgId = 'msg-' + crypto.randomUUID();
      const roomId = 'nda-deal-studio';
      const summaryText = `🤖 **SEN Meeting Concierge AI Dossier** for *${briefing.meetingTitle}* (${briefing.meetingDate} at ${briefing.meetingTime})\n\n**Partner:** ${briefing.partnerName} (${briefing.partnerRole})\n**Status:** ${briefing.urgency} | ${briefing.trustScore}\n\n**Deal Context:** ${briefing.dossier.dealContext}\n\n**Strategic Objectives:**\n${briefing.strategicObjectives.map(o => '• ' + o).join('\n')}\n\n**Recommended Close:** ${briefing.recommendedClose}`;

      db.prepare(`
        INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(
        msgId,
        roomId,
        authUser ? authUser.id : 'usr-admin',
        'Meeting Concierge (AI)',
        summaryText,
        'system'
      );

      return sendJSON(res, 200, {
        success: true,
        messageId: msgId,
        roomId,
        message: 'Executive Briefing exported to Deal Studio Chat stream!'
      });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to export briefing to chat: ' + e.message });
    }
  }

    // DELETE /api/calendar-appointments/:id — Delete appointment
  if (req.method === 'DELETE' && pathname.startsWith('/api/calendar-appointments/')) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      db.prepare('DELETE FROM calendar_reminders WHERE appointment_id = ?').run(id);
      db.prepare('DELETE FROM calendar_appointments WHERE id = ?').run(id);
      return sendJSON(res, 200, { id, message: 'Appointment removed from calendar!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to remove appointment: ' + e.message });
    }
  }

  // ==========================================================================
  // CALENDAR REMINDERS & "MY SECRETARY" AI CALENDAR AGENT API
  // ==========================================================================
  function serializeCalendarReminder(r) {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isToday = r.reminder_date === todayStr;
    const isOverdue = r.status === 'active' && r.reminder_date < todayStr;
    return {
      id: r.id,
      userId: r.user_id || '',
      appointmentId: r.appointment_id || '',
      title: r.title,
      reminderDate: r.reminder_date,
      reminderTime: r.reminder_time,
      leadMinutes: Number(r.lead_minutes) || 0,
      priority: r.priority || 'high',
      channel: r.channel || 'both',
      notes: r.notes || '',
      status: r.status || 'active',
      snoozedUntil: r.snoozed_until || '',
      createdByAgent: Boolean(r.created_by_agent),
      isToday,
      isOverdue,
      createdAt: r.created_at
    };
  }

  function broadcastCalendarEvent(type, extra = {}) {
    const payload = JSON.stringify({ type, timestamp: Date.now(), ...extra });
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        try { client.send(payload); } catch (e) {}
      }
    });
  }

  // GET /api/calendar-reminders (STRICTLY PER-USER)
  if (req.method === 'GET' && pathname === '/api/calendar-reminders') {
    const uid = authUser ? authUser.id : 'usr-admin';
    const rows = db.prepare('SELECT * FROM calendar_reminders WHERE user_id = ? ORDER BY CASE status WHEN \'active\' THEN 0 WHEN \'snoozed\' THEN 1 ELSE 2 END, reminder_date ASC, reminder_time ASC').all(uid);
    return sendJSON(res, 200, rows.map(serializeCalendarReminder));
  }

  // POST /api/calendar-reminders
  if (req.method === 'POST' && pathname === '/api/calendar-reminders') {
    try {
      const data = await parseBody(req);
      if (typeof data.title !== 'string' || !data.title.trim()) return sendJSON(res, 400, { error: 'Reminder title is required' });
      if (typeof data.reminderDate !== 'string' || !data.reminderDate.trim()) return sendJSON(res, 400, { error: 'Reminder date is required' });
      const priority = ['normal', 'high', 'urgent'].includes(data.priority) ? data.priority : 'high';
      const leadMinutes = Math.max(0, Math.min(10080, Number(data.leadMinutes ?? 30) || 0));
      const reminderTime = (typeof data.reminderTime === 'string' && data.reminderTime.trim()) ? data.reminderTime.trim().slice(0, 30) : '09:00 AM';
      const notes = typeof data.notes === 'string' ? data.notes.trim().slice(0, 800) : '';
      const id = 'rem-' + crypto.randomUUID();

      db.prepare(`
        INSERT INTO calendar_reminders (
          id, user_id, appointment_id, title, reminder_date, reminder_time,
          lead_minutes, priority, channel, notes, status, created_by_agent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'both', ?, 'active', 0)
      `).run(
        id,
        authUser ? authUser.id : 'usr-admin',
        typeof data.appointmentId === 'string' ? data.appointmentId.trim() : '',
        data.title.trim().slice(0, 200),
        data.reminderDate.trim().slice(0, 20),
        reminderTime,
        leadMinutes,
        priority,
        notes
      );

      const created = serializeCalendarReminder(db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(id));
      broadcastCalendarEvent('calendar_reminder_updated', { reminder: created, action: 'created' });
      return sendJSON(res, 201, { message: 'Calendar reminder set!', id, reminder: created });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // PUT /api/calendar-reminders/:id — Update, complete, or snooze a reminder
  if (req.method === 'PUT' && /^\/api\/calendar-reminders\/[^/]+$/.test(pathname)) {
    try {
      const id = pathname.split('/')[3];
      const existing = db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(id);
      if (!existing) return sendJSON(res, 404, { error: 'Reminder not found' });
      const data = await parseBody(req);

      let nextStatus = existing.status;
      if (data.status && ['active', 'snoozed', 'triggered', 'completed'].includes(data.status)) {
        nextStatus = data.status;
      }
      let snoozedUntil = existing.snoozed_until || '';
      if (data.snoozeMinutes && Number(data.snoozeMinutes) > 0) {
        nextStatus = 'snoozed';
        snoozedUntil = new Date(Date.now() + Number(data.snoozeMinutes) * 60000).toISOString();
      } else if (nextStatus === 'completed' || nextStatus === 'active') {
        snoozedUntil = '';
      }

      db.prepare(`
        UPDATE calendar_reminders
        SET title = COALESCE(?, title),
            reminder_date = COALESCE(?, reminder_date),
            reminder_time = COALESCE(?, reminder_time),
            priority = COALESCE(?, priority),
            notes = COALESCE(?, notes),
            status = ?,
            snoozed_until = ?
        WHERE id = ?
      `).run(
        typeof data.title === 'string' && data.title.trim() ? data.title.trim().slice(0, 200) : null,
        typeof data.reminderDate === 'string' && data.reminderDate.trim() ? data.reminderDate.trim().slice(0, 20) : null,
        typeof data.reminderTime === 'string' && data.reminderTime.trim() ? data.reminderTime.trim().slice(0, 30) : null,
        ['normal', 'high', 'urgent'].includes(data.priority) ? data.priority : null,
        typeof data.notes === 'string' ? data.notes.trim().slice(0, 800) : null,
        nextStatus,
        snoozedUntil,
        id
      );

      const updated = serializeCalendarReminder(db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(id));
      broadcastCalendarEvent('calendar_reminder_updated', { reminder: updated, action: 'updated' });
      return sendJSON(res, 200, { message: 'Reminder updated!', reminder: updated });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // DELETE /api/calendar-reminders/:id
  if (req.method === 'DELETE' && /^\/api\/calendar-reminders\/[^/]+$/.test(pathname)) {
    try {
      const id = pathname.split('/')[3];
      const existing = db.prepare('SELECT id FROM calendar_reminders WHERE id = ?').get(id);
      if (!existing) return sendJSON(res, 404, { error: 'Reminder not found' });
      db.prepare('DELETE FROM calendar_reminders WHERE id = ?').run(id);
      broadcastCalendarEvent('calendar_reminder_updated', { id, action: 'deleted' });
      return sendJSON(res, 200, { message: 'Reminder removed!', id });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/calendar-secretary/open-days — User-personalized open business days & slots
  if (req.method === 'GET' && pathname === '/api/calendar-secretary/open-days') {
    const uid = authUser ? authUser.id : 'usr-admin';
    const settings = getSecretarySettings(uid);
    const openData = suggestOpenCalendarDays(14, settings.includeWeekends, {
      userId: uid,
      workStartHour: settings.workStartHour,
      workEndHour: settings.workEndHour,
      defaultSlotMinutes: settings.defaultSlotMinutes
    });
    return sendJSON(res, 200, openData);
  }

  // GET /api/calendar-secretary/settings — Personal AI Secretary parameters for signed-in user
  if (req.method === 'GET' && pathname === '/api/calendar-secretary/settings') {
    const uid = authUser ? authUser.id : 'usr-admin';
    return sendJSON(res, 200, { settings: getSecretarySettings(uid) });
  }

  // PUT /api/calendar-secretary/settings — Save personal AI Secretary parameters per user
  if (req.method === 'PUT' && pathname === '/api/calendar-secretary/settings') {
    try {
      const uid = authUser ? authUser.id : 'usr-admin';
      const data = await parseBody(req);
      const settings = updateSecretarySettings(uid, data || {});
      return sendJSON(res, 200, { message: `${settings.assistantName} parameters saved!`, settings });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/calendar-secretary/associates — Associates & partner requests managed by Personal Secretary
  if (req.method === 'GET' && pathname === '/api/calendar-secretary/associates') {
    const vendors = db.prepare('SELECT id, name, company, type, country, email, phone, photo FROM vendors ORDER BY country ASC, name ASC').all().map(v => ({
      ...v,
      country: v.country || 'Ghana'
    }));
    const pr = getUserPartnerRequestsForSecretary(authUser);
    const byCountry = {};
    vendors.forEach(v => {
      const c = v.country || 'Ghana';
      byCountry[c] = (byCountry[c] || 0) + 1;
    });
    return sendJSON(res, 200, {
      totalCount: vendors.length,
      countries: Object.entries(byCountry).sort((a, b) => b[1] - a[1]).map(([country, count]) => ({ country, count })),
      associates: vendors,
      incomingRequests: pr.incoming.map(r => ({
        id: r.id,
        senderId: r.sender_id,
        senderName: r.sender_name,
        senderRole: r.sender_role,
        senderCompany: r.sender_company || '',
        message: r.message || '',
        status: r.status,
        createdAt: r.created_at
      })),
      outgoingRequests: pr.outgoing.map(r => ({
        id: r.id,
        recipientId: r.recipient_id,
        recipientName: r.recipient_name,
        recipientCompany: r.recipient_company || '',
        message: r.message || '',
        status: r.status,
        createdAt: r.created_at
      }))
    });
  }

  // GET /api/calendar-secretary/marketplace — User's storefront, products, low-stock alerts & orders
  if (req.method === 'GET' && pathname === '/api/calendar-secretary/marketplace') {
    const uid = authUser ? authUser.id : 'usr-admin';
    const isExec = Boolean(authUser && authUser.role === 'Executive Director');
    const settings = getSecretarySettings(uid);
    const store = db.prepare('SELECT * FROM stores WHERE user_id = ?').get(uid) || null;
    const products = (isExec
      ? db.prepare('SELECT p.*, s.name as store_name FROM products p LEFT JOIN stores s ON p.store_id = s.id ORDER BY p.rowid DESC').all()
      : db.prepare('SELECT p.*, s.name as store_name FROM products p LEFT JOIN stores s ON p.store_id = s.id WHERE p.user_id = ? ORDER BY p.rowid DESC').all(uid)
    ).map(p => ({
      id: p.id,
      title: p.title,
      price: Number(p.price) || 0,
      wholesalePrice: Number(p.wholesale_price) || 0,
      currency: p.currency || settings.defaultCurrency,
      category: p.category || 'General',
      marketType: p.market_type || 'retail',
      stockQty: Number(p.stock_qty ?? 0),
      status: p.status || 'in_stock',
      storeName: p.store_name || (store ? store.name : 'SEN Store'),
      isLowStock: Number(p.stock_qty ?? 0) <= settings.marketAlertThreshold
    }));
    const orders = (isExec
      ? db.prepare('SELECT * FROM marketplace_orders ORDER BY rowid DESC LIMIT 40').all()
      : db.prepare('SELECT * FROM marketplace_orders WHERE buyer_id = ? ORDER BY rowid DESC LIMIT 40').all(uid)
    ).map(o => ({
      id: o.id,
      buyerName: o.buyer_name,
      currency: o.currency,
      totalAmount: Number(o.total_amount) || 0,
      status: o.status,
      createdAt: o.created_at
    }));
    return sendJSON(res, 200, {
      store: store ? { id: store.id, name: store.name, location: store.location, category: store.category } : null,
      lowStockThreshold: settings.marketAlertThreshold,
      defaultCurrency: settings.defaultCurrency,
      lowStockCount: products.filter(p => p.isLowStock).length,
      products,
      orders
    });
  }

  // POST /api/calendar-secretary/action — Direct 1-click personal assistant action (associates / marketplace)
  if (req.method === 'POST' && pathname === '/api/calendar-secretary/action') {
    try {
      const uid = authUser ? authUser.id : 'usr-admin';
      const isExec = Boolean(authUser && authUser.role === 'Executive Director');
      const settings = getSecretarySettings(uid);
      const data = await parseBody(req);
      const action = String(data.action || '');

      if (action === 'add_associate') {
        const name = String(data.name || '').trim().slice(0, 120);
        const company = String(data.company || '').trim().slice(0, 120);
        const country = String(data.country || 'Ghana').trim().slice(0, 60) || 'Ghana';
        const type = String(data.type || 'Commercial Partner').trim().slice(0, 80);
        const phone = String(data.phone || '').trim().slice(0, 40);
        const email = String(data.email || '').trim().slice(0, 120);
        if (!name || !company) return sendJSON(res, 400, { error: 'Associate name and company are required' });
        const id = 'vendor-' + crypto.randomUUID().slice(0, 12);
        const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'AS';
        db.prepare(`
          INSERT INTO vendors (id, name, company, type, country, phone, email, photo, activities, pricing)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, name, company, type, country, phone, email, initials, JSON.stringify([`${type} Services`, `Added by ${settings.assistantName}`]), JSON.stringify([]));
        broadcastCalendarEvent('calendar_reminder_updated', { action: 'associate_added', id });
        return sendJSON(res, 201, { message: `Added associate ${name} (${country})!`, id });
      }

      if (action === 'send_partner_request') {
        const vendorId = String(data.vendorId || '').trim();
        const vendor = vendorId ? db.prepare('SELECT * FROM vendors WHERE id = ?').get(vendorId) : null;
        if (!vendor) return sendJSON(res, 404, { error: 'Associate not found' });
        const reqId = 'preq-' + crypto.randomUUID();
        const msg = String(data.message || `Hi ${vendor.name}, I'd love to connect as business partners on SEN (via ${settings.assistantName}).`).slice(0, 400);
        db.prepare(`
          INSERT INTO partner_requests (
            id, sender_id, sender_name, sender_role, sender_company, sender_avatar,
            recipient_id, recipient_name, recipient_email, vendor_id, vendor_name, vendor_company, message, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `).run(reqId, uid, authUser.name, authUser.role, authUser.company || '', authUser.avatar || 'SM', vendor.id, vendor.name, vendor.email || '', vendor.id, vendor.name, vendor.company, msg);
        if (settings.autoFollowUpAssociates) {
          const fu = new Date(); fu.setDate(fu.getDate() + 3);
          db.prepare(`
            INSERT INTO calendar_reminders (id, user_id, appointment_id, title, reminder_date, reminder_time, lead_minutes, priority, channel, notes, status, created_by_agent)
            VALUES (?, ?, '', ?, ?, '10:00 AM', ?, 'normal', 'both', ?, 'active', 1)
          `).run('rem-' + crypto.randomUUID(), uid, `Follow up partner request: ${vendor.name}`, `${fu.getFullYear()}-${String(fu.getMonth() + 1).padStart(2, '0')}-${String(fu.getDate()).padStart(2, '0')}`, settings.defaultReminderLead, `Auto-follow-up set by ${settings.assistantName}`);
        }
        broadcastCalendarEvent('calendar_reminder_updated', { action: 'partner_request_sent', id: reqId });
        return sendJSON(res, 201, { message: `Partner request sent to ${vendor.name}!`, id: reqId });
      }

      if (action === 'respond_partner_request') {
        const reqId = String(data.requestId || '').trim();
        const decision = data.decision === 'accepted' ? 'accepted' : 'denied';
        const existing = db.prepare('SELECT * FROM partner_requests WHERE id = ?').get(reqId);
        if (!existing) return sendJSON(res, 404, { error: 'Partner request not found' });
        db.prepare("UPDATE partner_requests SET status = ?, responded_at = datetime('now') WHERE id = ?").run(decision, reqId);
        broadcastCalendarEvent('calendar_reminder_updated', { action: 'partner_request_responded', id: reqId, status: decision });
        return sendJSON(res, 200, { message: `Partner request ${decision}!`, id: reqId, status: decision });
      }

      if (action === 'create_product') {
        const title = String(data.title || '').trim().slice(0, 140);
        const price = parseFloat(data.price);
        if (!title || !Number.isFinite(price) || price < 0) return sendJSON(res, 400, { error: 'Valid product title and price are required' });
        const marketType = ['retail', 'wholesale', 'both'].includes(data.marketType) ? data.marketType : 'retail';
        const stockQty = Math.max(0, parseInt(data.stockQty, 10) || 15);
        const category = String(data.category || 'General Wares').trim().slice(0, 60);
        const currency = String(data.currency || settings.defaultCurrency).slice(0, 6);
        let store = db.prepare('SELECT * FROM stores WHERE user_id = ?').get(uid);
        if (!store) {
          const storeId = 'store-' + crypto.randomUUID();
          const wa = (authUser && authUser.phone) || '+233244000000';
          db.prepare(`
            INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, location)
            VALUES (?, ?, ?, 'Personal SEN storefront', ?, ?, ?, ?, 'Accra, Ghana')
          `).run(storeId, uid, `${authUser.name}'s Store`, `Managed by ${settings.assistantName}.`, wa, category, authUser.avatar || 'ST');
          store = db.prepare('SELECT * FROM stores WHERE id = ?').get(storeId);
        }
        const prodId = 'prod-' + crypto.randomUUID();
        const moq = marketType === 'retail' ? 1 : Math.max(2, parseInt(data.minOrderQty, 10) || 10);
        const wp = marketType === 'retail' ? 0 : Math.round(price * 0.85 * 100) / 100;
        db.prepare(`
          INSERT INTO products (
            id, store_id, user_id, title, description, price, currency, category, status, images_json, whatsapp_number,
            stock_qty, market_type, min_order_qty, wholesale_price, unit_label
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, ?, ?, ?)
        `).run(prodId, store.id, uid, title, `Listed via ${settings.assistantName}.`, price, currency, category, stockQty > 0 ? 'in_stock' : 'out_of_stock', store.whatsapp_number, stockQty, marketType, moq, wp, marketType === 'wholesale' ? 'carton' : 'unit');
        broadcastCalendarEvent('marketplace_product_added', { productId: prodId });
        return sendJSON(res, 201, { message: `Listed "${title}" in ${store.name}!`, id: prodId });
      }

      if (action === 'update_product') {
        const prodId = String(data.productId || '').trim();
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
        if (!existing) return sendJSON(res, 404, { error: 'Product not found' });
        if (existing.user_id !== uid && !isExec) return sendJSON(res, 403, { error: 'You can only update your own products' });
        const nextPrice = data.price !== undefined && Number.isFinite(Number(data.price)) ? Number(data.price) : existing.price;
        const nextStock = data.stockQty !== undefined && Number.isFinite(Number(data.stockQty)) ? Math.max(0, Math.round(Number(data.stockQty))) : existing.stock_qty;
        const nextStatus = nextStock > 0 ? 'in_stock' : 'out_of_stock';
        db.prepare("UPDATE products SET price = ?, stock_qty = ?, status = ?, updated_at = datetime('now') WHERE id = ?").run(nextPrice, nextStock, nextStatus, prodId);
        broadcastCalendarEvent('calendar_reminder_updated', { action: 'product_updated', productId: prodId });
        return sendJSON(res, 200, { message: `Updated ${existing.title} (${existing.currency} ${nextPrice}, stock ${nextStock})!`, id: prodId });
      }

      if (action === 'update_order_status') {
        const orderId = String(data.orderId || '').trim();
        const status = String(data.status || '').trim();
        if (!['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
          return sendJSON(res, 400, { error: 'Invalid order status' });
        }
        const existing = db.prepare('SELECT * FROM marketplace_orders WHERE id = ?').get(orderId);
        if (!existing) return sendJSON(res, 404, { error: 'Order not found' });
        db.prepare('UPDATE marketplace_orders SET status = ? WHERE id = ?').run(status, orderId);
        return sendJSON(res, 200, { message: `Order ${orderId} marked ${status.toUpperCase()}!`, id: orderId, status });
      }

      return sendJSON(res, 400, { error: 'Unsupported assistant action' });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/calendar-secretary/overview — Strictly PER-USER Personal AI Secretary state
  if (req.method === 'GET' && pathname === '/api/calendar-secretary/overview') {
    const uid = authUser ? authUser.id : 'usr-admin';
    ensureUserSecretaryWelcome(authUser || { id: uid, name: 'Director' });
    const settings = getSecretarySettings(uid);
    const openData = suggestOpenCalendarDays(14, settings.includeWeekends, {
      userId: uid,
      workStartHour: settings.workStartHour,
      workEndHour: settings.workEndHour,
      defaultSlotMinutes: settings.defaultSlotMinutes
    });
    const reminders = db.prepare('SELECT * FROM calendar_reminders WHERE user_id = ? ORDER BY CASE status WHEN \'active\' THEN 0 WHEN \'snoozed\' THEN 1 ELSE 2 END, reminder_date ASC, reminder_time ASC')
      .all(uid).map(serializeCalendarReminder);
    const messages = db.prepare('SELECT * FROM secretary_messages WHERE user_id = ? ORDER BY rowid ASC LIMIT 60').all(uid).map(m => {
      let actions = [];
      try { actions = JSON.parse(m.actions_json || '[]'); } catch (e) {}
      return {
        id: m.id,
        sender: m.sender,
        message: m.message,
        actions,
        createdAt: m.created_at
      };
    });
    const workspace = buildSecretaryWorkspaceSnapshot(authUser || { id: uid, name: 'Director' });
    const activeReminders = reminders.filter(r => r.status === 'active' || r.status === 'snoozed');
    const dueReminders = activeReminders.filter(r => r.isToday || r.isOverdue);
    return sendJSON(res, 200, {
      userId: uid,
      agentName: settings.assistantName,
      settings,
      workspace,
      status: 'online',
      activeRemindersCount: activeReminders.length,
      dueRemindersCount: dueReminders.length,
      dueReminders,
      reminders,
      openDays: openData.recommended,
      allDays: openData.chronological,
      messages
    });
  }

  // POST /api/calendar-secretary/chat — Send command/question to user's Personal AI Secretary
  if (req.method === 'POST' && pathname === '/api/calendar-secretary/chat') {
    try {
      const uid = authUser ? authUser.id : 'usr-admin';
      const data = await parseBody(req);
      if (typeof data.message !== 'string' || !data.message.trim()) {
        return sendJSON(res, 400, { error: 'Please type a request for your assistant' });
      }
      const prompt = data.message.trim().slice(0, 1200);
      const userMsgId = 'sec-u-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO secretary_messages (id, user_id, sender, message, actions_json)
        VALUES (?, ?, 'user', ?, '[]')
      `).run(userMsgId, uid, prompt);

      const agentResult = runMySecretaryAgent(authUser, prompt);
      const botMsgId = 'sec-a-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO secretary_messages (id, user_id, sender, message, actions_json)
        VALUES (?, ?, 'secretary', ?, ?)
      `).run(botMsgId, uid, agentResult.reply, JSON.stringify(agentResult.actions || []));

      if (agentResult.mutated || agentResult.createdAppointment || agentResult.createdReminder) {
        broadcastCalendarEvent('calendar_reminder_updated', {
          intent: agentResult.intent,
          mutated: agentResult.mutated || null,
          appointmentId: agentResult.createdAppointment ? agentResult.createdAppointment.id : null,
          reminderId: agentResult.createdReminder ? agentResult.createdReminder.id : null
        });
      }

      return sendJSON(res, 200, {
        userMessageId: userMsgId,
        secretaryMessageId: botMsgId,
        intent: agentResult.intent,
        mutated: agentResult.mutated || null,
        reply: agentResult.reply,
        actions: agentResult.actions || [],
        openDays: agentResult.openDays || [],
        createdAppointment: agentResult.createdAppointment || null,
        createdReminder: agentResult.createdReminder ? serializeCalendarReminder(agentResult.createdReminder) : null,
        createdAssociate: agentResult.createdAssociate || null,
        createdProduct: agentResult.createdProduct || null,
        createdPartnerRequest: agentResult.createdPartnerRequest || null
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/calendar-secretary/quick-book — 1-click schedule into user's suggested open day
  if (req.method === 'POST' && pathname === '/api/calendar-secretary/quick-book') {
    try {
      const uid = authUser ? authUser.id : 'usr-admin';
      const settings = getSecretarySettings(uid);
      const data = await parseBody(req);
      if (!data.date || typeof data.date !== 'string') return sendJSON(res, 400, { error: 'Target open date is required' });
      const title = (typeof data.title === 'string' && data.title.trim()) ? data.title.trim().slice(0, 180) : 'Executive Partner Strategy Sync';
      const partnerName = (typeof data.partnerName === 'string' && data.partnerName.trim()) ? data.partnerName.trim().slice(0, 120) : 'SEN Executive Partner';
      const startTime = (typeof data.startTime === 'string' && data.startTime.trim()) ? data.startTime.trim().slice(0, 20) : '10:30 AM';
      const endTime = (typeof data.endTime === 'string' && data.endTime.trim()) ? data.endTime.trim().slice(0, 20) : '11:15 AM';
      const aptType = ['partner_sync', 'rfp_review', 'escrow_closing', 'mentorship'].includes(data.type) ? data.type : 'partner_sync';
      const aptId = 'apt-' + crypto.randomUUID();
      const partnerAvatar = partnerName.split(/\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'SP';
      const notes = (typeof data.notes === 'string' && data.notes.trim())
        ? data.notes.trim().slice(0, 800)
        : `Booked into an open calendar slot recommended by ${settings.assistantName}.`;
      const autoRem = settings.autoRemindAppointments ? settings.defaultReminderLead : 0;

      db.prepare(`
        INSERT INTO calendar_appointments (
          id, user_id, partner_id, partner_name, partner_role, partner_avatar,
          title, appointment_date, start_time, end_time, type, location, meeting_link,
          notes, status, synced_from_partner, reminder_minutes, briefing_json
        ) VALUES (?, ?, ?, ?, 'Commercial Partner', ?, ?, ?, ?, ?, ?, 'Virtual Deal Studio', ?, ?, 'confirmed', 0, ?, ?)
      `).run(
        aptId, uid, 'partner-' + crypto.randomUUID().slice(0, 8), partnerName, partnerAvatar,
        title, data.date.trim(), startTime, endTime, aptType,
        `https://sen.network/meet/${aptId.slice(-6)}`, notes, autoRem,
        JSON.stringify(generateAiBriefing({
          id: aptId, partner_name: partnerName, partner_role: 'Commercial Partner', partner_avatar: partnerAvatar,
          title, appointment_date: data.date.trim(), start_time: startTime, end_time: endTime, type: aptType, notes
        }))
      );

      let remId = null;
      if (autoRem > 0) {
        remId = 'rem-' + crypto.randomUUID();
        db.prepare(`
          INSERT INTO calendar_reminders (
            id, user_id, appointment_id, title, reminder_date, reminder_time,
            lead_minutes, priority, channel, notes, status, created_by_agent
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'high', 'both', ?, 'active', 1)
        `).run(remId, uid, aptId, `Upcoming: ${title}`, data.date.trim(), startTime, autoRem, `Auto-reminder set by ${settings.assistantName} ${autoRem} min before ${title}.`);
      }

      const confirmText = `Booked your open slot! **${title}** with **${partnerName}** is confirmed for **${data.date.trim()}** (${startTime} – ${endTime})${autoRem > 0 ? ` with an automatic ${autoRem}-minute reminder 🔔` : ''}.`;
      db.prepare(`
        INSERT INTO secretary_messages (id, user_id, sender, message, actions_json)
        VALUES (?, ?, 'secretary', ?, ?)
      `).run('sec-qb-' + crypto.randomUUID(), uid, confirmText, JSON.stringify([
        { type: 'appointment_scheduled', id: aptId, title, date: data.date.trim(), startTime, endTime, partnerName }
      ]));

      broadcastCalendarEvent('calendar_reminder_updated', { appointmentId: aptId, reminderId: remId, action: 'quick_booked' });

      return sendJSON(res, 201, {
        message: 'Open slot booked!',
        appointmentId: aptId,
        reminderId: remId,
        reply: confirmText
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/calendar-secretary/clear — Reset ONLY the signed-in user's chat thread
  if (req.method === 'POST' && pathname === '/api/calendar-secretary/clear') {
    const uid = authUser ? authUser.id : 'usr-admin';
    const settings = getSecretarySettings(uid);
    db.prepare('DELETE FROM secretary_messages WHERE user_id = ?').run(uid);
    ensureUserSecretaryWelcome(authUser || { id: uid, name: 'Director' });
    const latest = db.prepare('SELECT message FROM secretary_messages WHERE user_id = ? ORDER BY rowid DESC LIMIT 1').get(uid);
    return sendJSON(res, 200, { message: `${settings.assistantName} conversation reset`, reply: latest ? latest.message : '' });
  }


  // ==========================================================================
  // COMPANY REGISTRATION API (RGD / ORC GHANA)
  // ==========================================================================
  // GET /api/company-registrations — List all registered entities & applications
  if (req.method === 'GET' && pathname === '/api/company-registrations') {
    try {
      const rows = db.prepare('SELECT * FROM company_registrations ORDER BY created_at DESC').all();
      const result = rows.map(r => ({
        id: r.id,
        userId: r.user_id,
        companyName: r.company_name,
        altNames: r.alt_names ? JSON.parse(r.alt_names) : [],
        registrationType: r.registration_type,
        sector: r.sector,
        statedCapital: r.stated_capital,
        isVip: Boolean(r.is_vip),
        directors: r.directors ? JSON.parse(r.directors) : [],
        secretaryName: r.secretary_name,
        auditorName: r.auditor_name,
        digitalAddress: r.digital_address,
        principalActivity: r.principal_activity,
        status: r.status,
        certificateNumber: r.certificate_number,
        tinNumber: r.tin_number,
        submissionNotes: r.submission_notes,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }));
      return sendJSON(res, 200, result);
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to fetch company registrations: ' + e.message });
    }
  }

  // POST /api/company-registrations — Create a new company registration application
  if (req.method === 'POST' && pathname === '/api/company-registrations') {
    try {
      const data = await parseBody(req);
      if (!data.companyName || !data.companyName.trim()) {
        return sendJSON(res, 400, { error: 'Proposed company name is required' });
      }
      if (!data.registrationType) {
        return sendJSON(res, 400, { error: 'Registration type is required' });
      }

      const id = 'reg-' + crypto.randomUUID();
      const altNames = Array.isArray(data.altNames) ? JSON.stringify(data.altNames) : JSON.stringify([data.altName1, data.altName2].filter(Boolean));
      const directors = Array.isArray(data.directors) ? JSON.stringify(data.directors) : JSON.stringify(data.directors ? [data.directors] : []);

      db.prepare(`
        INSERT INTO company_registrations (
          id, user_id, company_name, alt_names, registration_type, sector, stated_capital,
          is_vip, directors, secretary_name, auditor_name, digital_address, principal_activity,
          status, certificate_number, tin_number, submission_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        authUser ? authUser.id : 'usr-admin',
        data.companyName.trim(),
        altNames,
        data.registrationType,
        data.sector || 'General Commercial',
        data.statedCapital || 'GHS 10,000',
        data.isVip ? 1 : 0,
        directors,
        data.secretaryName || '',
        data.auditorName || '',
        data.digitalAddress || 'GA-000-0000',
        data.principalActivity || '',
        data.status || 'draft',
        data.certificateNumber || '',
        data.tinNumber || '',
        data.submissionNotes || 'Drafted via SEN Workspace ORC Portal'
      );

      return sendJSON(res, 201, {
        id,
        companyName: data.companyName.trim(),
        status: data.status || 'draft',
        message: 'Company registration dossier created successfully!'
      });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to create registration application: ' + e.message });
    }
  }

  // PUT /api/company-registrations/:id — Update registration details or status
  if (req.method === 'PUT' && pathname.startsWith('/api/company-registrations/')) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      const data = await parseBody(req);

      const existing = db.prepare('SELECT * FROM company_registrations WHERE id = ?').get(id);
      if (!existing) return sendJSON(res, 404, { error: 'Registration record not found' });

      const status = data.status || existing.status;
      const certNum = data.certificateNumber !== undefined ? data.certificateNumber : existing.certificate_number;
      const tinNum = data.tinNumber !== undefined ? data.tinNumber : existing.tin_number;
      const notes = data.submissionNotes !== undefined ? data.submissionNotes : existing.submission_notes;
      const isVip = data.isVip !== undefined ? (data.isVip ? 1 : 0) : existing.is_vip;

      db.prepare(`
        UPDATE company_registrations
        SET status = ?, certificate_number = ?, tin_number = ?, submission_notes = ?, is_vip = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(status, certNum, tinNum, notes, isVip, id);

      return sendJSON(res, 200, { id, status, message: 'Registration record updated successfully!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to update registration: ' + e.message });
    }
  }

  // DELETE /api/company-registrations/:id — Delete registration application
  if (req.method === 'DELETE' && pathname.startsWith('/api/company-registrations/')) {
    try {
      const parts = pathname.split('/');
      const id = parts[3];
      db.prepare('DELETE FROM company_registrations WHERE id = ?').run(id);
      return sendJSON(res, 200, { id, message: 'Registration record removed!' });
    } catch (e) {
      return sendJSON(res, 500, { error: 'Failed to delete registration: ' + e.message });
    }
  }

    // ==========================================================================
  // COMMUNITIES & DISCUSSIONS API
  // ==========================================================================
  function serializeCommunityRoom(r) {
    if (!r) return null;
    const msgs = db.prepare('SELECT * FROM messages WHERE room_id = ? ORDER BY rowid ASC').all(r.id);
    const memberRows = db.prepare(`
      SELECT u.id, u.name, u.email, u.role, u.avatar
      FROM community_members cm
      JOIN users u ON u.id = cm.user_id
      WHERE cm.room_id = ?
      ORDER BY u.name ASC
    `).all(r.id);
    let participants = [];
    try { participants = r.participants ? JSON.parse(r.participants) : []; } catch (e) {}
    if (r.is_private && memberRows.length > 0) {
      const merged = new Set(memberRows.map(m => m.name));
      participants.forEach(p => { if (p) merged.add(p); });
      participants = Array.from(merged);
    }
    return {
      id: r.id,
      name: r.name,
      isPrivate: Boolean(r.is_private),
      securityTag: r.security_tag,
      topic: r.topic,
      inviteCode: r.invite_code || '',
      createdBy: r.created_by || '',
      participants,
      members: memberRows,
      messages: msgs.map(m => ({
        id: m.id,
        userId: m.user_id || '',
        author: m.author,
        text: m.text,
        from: m.from_type,
        time: m.time
      }))
    };
  }

  function pushWsToUserIds(userIds, payloadObj) {
    const idSet = new Set(userIds.filter(Boolean));
    if (idSet.size === 0) return;
    const payload = JSON.stringify(payloadObj);
    wss.clients.forEach(client => {
      if (client.readyState === 1 && client._senUser && idSet.has(client._senUser.id)) {
        try { client.send(payload); } catch (e) {}
      }
    });
  }

  if (req.method === 'GET' && pathname === '/api/communities') {
    const allRows = authUser.role === 'Executive Director'
      ? db.prepare('SELECT * FROM communities ORDER BY rowid ASC').all()
      : db.prepare(`SELECT c.* FROM communities c WHERE c.is_private = 0 OR EXISTS (
          SELECT 1 FROM community_members cm WHERE cm.room_id = c.id AND cm.user_id = ?
        ) ORDER BY c.rowid ASC`).all(authUser.id);
    return sendJSON(res, 200, allRows.map(serializeCommunityRoom));
  }

  // POST /api/communities/join-code — Join a private chatroom instantly via Invite Code
  if (req.method === 'POST' && pathname === '/api/communities/join-code') {
    try {
      const data = await parseBody(req);
      const rawCode = String(data.inviteCode || '').trim().toUpperCase();
      if (!rawCode) return sendJSON(res, 400, { error: 'Enter a valid Private Chatroom invite code (e.g. SEN-8K4P2M).' });
      const roomRow = db.prepare('SELECT * FROM communities WHERE is_private = 1 AND UPPER(invite_code) = ?').get(rawCode);
      if (!roomRow) return sendJSON(res, 404, { error: 'No private chatroom found with that invite code.' });

      const already = db.prepare('SELECT 1 FROM community_members WHERE room_id = ? AND user_id = ?').get(roomRow.id, authUser.id);
      db.prepare('INSERT OR IGNORE INTO community_members (room_id, user_id) VALUES (?, ?)').run(roomRow.id, authUser.id);

      let parts = [];
      try { parts = JSON.parse(roomRow.participants || '[]'); } catch (e) {}
      if (!parts.includes(authUser.name)) {
        parts.push(authUser.name);
        db.prepare('UPDATE communities SET participants = ? WHERE id = ?').run(JSON.stringify(parts), roomRow.id);
      }

      if (!already) {
        const msgId = `m-${crypto.randomUUID()}`;
        const joinText = `👋 ${authUser.name} joined this private live chatroom.`;
        const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        db.prepare(`
          INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
          VALUES (?, ?, ?, ?, ?, 'system', ?)
        `).run(msgId, roomRow.id, authUser.id, 'SEN Live Chat', joinText, nowTime);

        const joinPayload = JSON.stringify({
          type: 'new_message',
          roomId: roomRow.id,
          message: { id: msgId, userId: '', author: 'SEN Live Chat', text: joinText, from: 'system', time: nowTime }
        });
        wss.clients.forEach(c => {
          if (c.readyState === 1 && c._senRoomId === roomRow.id) c.send(joinPayload);
        });
      }

      const fullRoom = serializeCommunityRoom(db.prepare('SELECT * FROM communities WHERE id = ?').get(roomRow.id));
      const updatePayload = JSON.stringify({ type: 'room_members_updated', roomId: fullRoom.id, room: fullRoom });
      wss.clients.forEach(c => {
        if (c.readyState === 1 && c._senRoomId === fullRoom.id) c.send(updatePayload);
      });
      return sendJSON(res, 200, { message: `Joined private chatroom "${fullRoom.name}"!`, room: fullRoom });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/communities/:id/members — Invite member(s) into an existing Private Chatroom
  const roomMemberPostMatch = pathname.match(/^\/api\/communities\/([^/]+)\/members$/);
  if (req.method === 'POST' && roomMemberPostMatch) {
    try {
      const roomId = decodeURIComponent(roomMemberPostMatch[1]);
      const roomRow = db.prepare('SELECT * FROM communities WHERE id = ?').get(roomId);
      if (!roomRow) return sendJSON(res, 404, { error: 'Chatroom not found' });
      if (!roomRow.is_private) return sendJSON(res, 400, { error: 'Public channels are already open to all members.' });

      const isMember = Boolean(db.prepare('SELECT 1 FROM community_members WHERE room_id = ? AND user_id = ?').get(roomId, authUser.id));
      if (!isMember && roomRow.created_by !== authUser.id && authUser.role !== 'Executive Director') {
        return sendJSON(res, 403, { error: 'Only members of this private chatroom can invite others.' });
      }

      const data = await parseBody(req);
      const targetUserIds = Array.isArray(data.userIds) ? data.userIds : (data.userId ? [data.userId] : []);
      const targetEmails = Array.isArray(data.emails) ? data.emails : (data.email ? [data.email] : []);

      const addedUsers = [];
      const insertMember = db.prepare('INSERT OR IGNORE INTO community_members (room_id, user_id) VALUES (?, ?)');
      for (const uid of targetUserIds) {
        const u = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(String(uid).trim());
        if (u) {
          insertMember.run(roomId, u.id);
          addedUsers.push(u);
        }
      }
      for (const em of targetEmails) {
        const cleanEm = String(em || '').toLowerCase().trim();
        if (!cleanEm) continue;
        const u = db.prepare('SELECT id, name, email FROM users WHERE LOWER(email) = ?').get(cleanEm);
        if (u) {
          insertMember.run(roomId, u.id);
          if (!addedUsers.some(x => x.id === u.id)) addedUsers.push(u);
        }
      }

      if (addedUsers.length === 0) {
        return sendJSON(res, 404, { error: 'No matching SEN user account found for that email/selection.' });
      }

      let parts = [];
      try { parts = JSON.parse(roomRow.participants || '[]'); } catch (e) {}
      addedUsers.forEach(u => { if (!parts.includes(u.name)) parts.push(u.name); });
      db.prepare('UPDATE communities SET participants = ? WHERE id = ?').run(JSON.stringify(parts), roomId);

      const fullRoom = serializeCommunityRoom(db.prepare('SELECT * FROM communities WHERE id = ?').get(roomId));
      pushWsToUserIds(addedUsers.map(u => u.id), { type: 'private_room_invited', room: fullRoom, invitedBy: authUser.name });

      // Notify invited members
      for (const u of addedUsers) {
        try {
          db.prepare(`
            INSERT INTO notifications (id, user_id, title, body, category, action_tab, action_mode)
            VALUES (?, ?, ?, ?, 'chat', 'discussions', 'live')
          `).run(`notif-${crypto.randomUUID().slice(0, 8)}`, u.id, `Invited to Private Chat: ${fullRoom.name}`, `${authUser.name} added you to a live private chatroom.`);
        } catch (nErr) {}
      }

      const updP = JSON.stringify({ type: 'room_members_updated', roomId, room: fullRoom });
      wss.clients.forEach(c => { if (c.readyState === 1 && c._senRoomId === roomId) c.send(updP); });
      return sendJSON(res, 200, { message: `Invited ${addedUsers.map(u => u.name).join(', ')} to live chat!`, room: fullRoom, added: addedUsers });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // DELETE /api/communities/:id/members/:userId — Remove member or leave private chatroom
  const roomMemberDelMatch = pathname.match(/^\/api\/communities\/([^/]+)\/members\/([^/]+)$/);
  if (req.method === 'DELETE' && roomMemberDelMatch) {
    const roomId = decodeURIComponent(roomMemberDelMatch[1]);
    const targetUid = decodeURIComponent(roomMemberDelMatch[2]);
    const roomRow = db.prepare('SELECT * FROM communities WHERE id = ?').get(roomId);
    if (!roomRow) return sendJSON(res, 404, { error: 'Chatroom not found' });
    if (targetUid !== authUser.id && roomRow.created_by !== authUser.id && authUser.role !== 'Executive Director') {
      return sendJSON(res, 403, { error: 'Only the room creator or Executive Director can remove members.' });
    }
    const targetUser = db.prepare('SELECT name FROM users WHERE id = ?').get(targetUid);
    db.prepare('DELETE FROM community_members WHERE room_id = ? AND user_id = ?').run(roomId, targetUid);
    if (targetUser) {
      let parts = [];
      try { parts = JSON.parse(roomRow.participants || '[]'); } catch (e) {}
      parts = parts.filter(p => p !== targetUser.name);
      db.prepare('UPDATE communities SET participants = ? WHERE id = ?').run(JSON.stringify(parts), roomId);
    }
    const fullRoom = serializeCommunityRoom(db.prepare('SELECT * FROM communities WHERE id = ?').get(roomId));
    const updP = JSON.stringify({ type: 'room_members_updated', roomId, room: fullRoom });
    wss.clients.forEach(c => { if (c.readyState === 1 && c._senRoomId === roomId) c.send(updP); });
    return sendJSON(res, 200, { success: true, room: fullRoom });
  }

  if (req.method === 'POST' && pathname === '/api/communities') {
    try {
      const data = await parseBody(req);
      const id = `room-${crypto.randomUUID()}`;
      if (typeof data.name !== 'string' || !data.name.trim()) return sendJSON(res, 400, { error: 'Room name is required' });
      if (data.name.trim().length > 120 || typeof data.topic !== 'undefined' && (typeof data.topic !== 'string' || data.topic.length > 500)) return sendJSON(res, 400, { error: 'Room details exceed the allowed length' });
      if (data.isPrivate && Array.isArray(data.invitedEmails) && data.invitedEmails.length > 50) return sendJSON(res, 400, { error: 'A private room can invite up to 50 members' });
      const inviteCode = data.isPrivate ? ('SEN-' + crypto.randomBytes(3).toString('hex').toUpperCase()) : '';
      db.prepare(`
        INSERT INTO communities (id, name, is_private, security_tag, topic, participants, invite_code, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.name.trim(),
        data.isPrivate ? 1 : 0,
        data.securityTag || (data.isPrivate ? 'Private Live Chat' : 'Public'),
        (data.topic || '').trim(),
        JSON.stringify([...new Set([...(data.isPrivate ? [] : Array.isArray(data.participants) ? data.participants : []), authUser.name])]),
        inviteCode,
        authUser.id
      );
      const invitedUserIdsToNotify = [];
      if (data.isPrivate) {
        db.prepare('INSERT OR IGNORE INTO community_members (room_id, user_id) VALUES (?, ?)').run(id, authUser.id);
        const invitedEmails = Array.isArray(data.invitedEmails) ? data.invitedEmails : [];
        const invitedUserIds = Array.isArray(data.invitedUserIds) ? data.invitedUserIds : [];
        const currentParticipants = [authUser.name];
        const insertMember = db.prepare('INSERT OR IGNORE INTO community_members (room_id, user_id) VALUES (?, ?)');
        for (const uid of invitedUserIds) {
          const member = db.prepare('SELECT id, name FROM users WHERE id = ?').get(String(uid).trim());
          if (!member) continue;
          insertMember.run(id, member.id);
          if (!currentParticipants.includes(member.name)) currentParticipants.push(member.name);
          if (member.id !== authUser.id) invitedUserIdsToNotify.push(member.id);
        }
        for (const email of invitedEmails) {
          if (typeof email !== 'string') continue;
          const member = db.prepare('SELECT id, name FROM users WHERE LOWER(email) = ?').get(email.toLowerCase().trim());
          if (!member) continue;
          insertMember.run(id, member.id);
          if (!currentParticipants.includes(member.name)) currentParticipants.push(member.name);
          if (member.id !== authUser.id && !invitedUserIdsToNotify.includes(member.id)) invitedUserIdsToNotify.push(member.id);
        }
        db.prepare('UPDATE communities SET participants = ? WHERE id = ?').run(JSON.stringify(currentParticipants), id);
      }

      const fullRoom = serializeCommunityRoom(db.prepare('SELECT * FROM communities WHERE id = ?').get(id));
      if (data.isPrivate && invitedUserIdsToNotify.length > 0) {
        pushWsToUserIds(invitedUserIdsToNotify, { type: 'private_room_invited', room: fullRoom, invitedBy: authUser.name });
        for (const uid of invitedUserIdsToNotify) {
          try {
            db.prepare(`
              INSERT INTO notifications (id, user_id, title, body, category, action_tab, action_mode)
              VALUES (?, ?, ?, ?, 'chat', 'discussions', 'live')
            `).run(`notif-${crypto.randomUUID().slice(0, 8)}`, uid, `New Private Chatroom: ${fullRoom.name}`, `${authUser.name} invited you to a live private chatroom.`);
          } catch (nErr) {}
        }
      }
      return sendJSON(res, 201, { message: 'Room created', id, inviteCode, room: fullRoom });
    } catch (err) {
      return sendJSON(res, err.statusCode || 500, { error: err.message });
    }
  }

  // GET /api/communities/deleted — List recently deleted rooms available for restoration
  if (req.method === 'GET' && pathname === '/api/communities/deleted') {
    const deleted = db.prepare('SELECT id, name, is_private, security_tag, topic, participants, deleted_at FROM deleted_communities ORDER BY deleted_at DESC').all();
    return sendJSON(res, 200, deleted.map(d => ({
      id: d.id,
      name: d.name,
      isPrivate: Boolean(d.is_private),
      securityTag: d.security_tag,
      topic: d.topic,
      participants: d.participants ? JSON.parse(d.participants) : [],
      deletedAt: d.deleted_at
    })));
  }

  // POST /api/communities/undo-delete OR POST /api/communities/:id/restore — Undo deletion of a room
  if (req.method === 'POST' && (pathname === '/api/communities/undo-delete' || (pathname.startsWith('/api/communities/') && pathname.endsWith('/restore')))) {
    try {
      if (authUser.role !== 'Executive Director') return sendJSON(res, 403, { error: 'Executive access required to restore rooms' });
      let roomId = null;
      if (pathname === '/api/communities/undo-delete') {
        const data = await parseBody(req).catch(() => ({}));
        roomId = data.id || null;
      } else {
        const parts = pathname.split('/');
        roomId = decodeURIComponent(parts[3]);
      }

      let deleted = null;
      if (roomId && roomId !== 'last' && roomId !== 'latest') {
        deleted = db.prepare('SELECT * FROM deleted_communities WHERE id = ?').get(roomId);
      }
      if (!deleted) {
        deleted = db.prepare('SELECT * FROM deleted_communities ORDER BY deleted_at DESC LIMIT 1').get();
      }

      if (!deleted) {
        // If nothing in deleted_communities, check if nda-deal-studio needs restoration
        const existingNda = db.prepare('SELECT id FROM communities WHERE id = ?').get('nda-deal-studio');
        if (!existingNda) {
          db.prepare(`
            INSERT OR IGNORE INTO communities (id, name, is_private, security_tag, topic, participants, created_at)
            VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
          `).run('nda-deal-studio', 'NDA Collab: Studio Frame', 1, 'Strict NDA', 'Restricted brand redesign deliverables and confidential IP assets.', JSON.stringify(['Jordan Miles', 'Alex Mercer']));
          db.prepare(`
            INSERT OR IGNORE INTO messages (id, room_id, author, text, from_type, time)
            VALUES (?, ?, ?, ?, ?, ?)
          `).run('m8', 'nda-deal-studio', 'Jordan Miles (Studio Frame)', '🔒 Confidential draft guidelines have been synced. Room access is limited to approved members.', 'private', 'Yesterday');
          db.prepare(`
            INSERT OR IGNORE INTO community_members (room_id, user_id)
            SELECT 'nda-deal-studio', u.id FROM users u WHERE u.email IN ('admin@sen.hub', 'partner@sen.hub')
          `).run();
          return sendJSON(res, 200, {
            message: 'Restored discussion room successfully',
            room: {
              id: 'nda-deal-studio',
              name: 'NDA Collab: Studio Frame',
              isPrivate: true,
              securityTag: 'Strict NDA',
              topic: 'Restricted brand redesign deliverables and confidential IP assets.',
              participants: ['Jordan Miles', 'Alex Mercer'],
              messages: [{ id: 'm8', author: 'Jordan Miles (Studio Frame)', text: '🔒 Confidential draft guidelines have been synced. Room access is limited to approved members.', from: 'private', time: 'Yesterday' }]
            }
          });
        }
        return sendJSON(res, 404, { error: 'No deleted discussion room found to restore' });
      }

      // Restore room into communities
      db.prepare(`
        INSERT OR REPLACE INTO communities (id, name, is_private, security_tag, topic, participants, created_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(deleted.id, deleted.name, deleted.is_private, deleted.security_tag, deleted.topic, deleted.participants);

      // Restore its messages
      let restoredMessages = [];
      try {
        const msgs = JSON.parse(deleted.messages_json || '[]');
        const insMsg = db.prepare('INSERT OR IGNORE INTO messages (id, room_id, user_id, author, text, from_type, time, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        msgs.forEach(m => insMsg.run(m.id, deleted.id, m.user_id, m.author, m.text, m.from_type, m.time, m.created_at || new Date().toISOString()));
        restoredMessages = msgs.map(m => ({ id: m.id, author: m.author, text: m.text, from: m.from_type, time: m.time }));
      } catch (e) {}

      // Restore its members
      try {
        const members = JSON.parse(deleted.members_json || '[]');
        const insMem = db.prepare('INSERT OR IGNORE INTO community_members (room_id, user_id) VALUES (?, ?)');
        members.forEach(mem => insMem.run(deleted.id, mem.user_id));
      } catch (e) {}

      // Remove from deleted_communities
      db.prepare('DELETE FROM deleted_communities WHERE id = ?').run(deleted.id);

      return sendJSON(res, 200, {
        message: 'Discussion room restored successfully',
        room: {
          id: deleted.id,
          name: deleted.name,
          isPrivate: Boolean(deleted.is_private),
          securityTag: deleted.security_tag,
          topic: deleted.topic,
          participants: deleted.participants ? JSON.parse(deleted.participants) : [],
          messages: restoredMessages
        }
      });
    } catch (err) {
      return sendJSON(res, 500, { error: 'Failed to restore room: ' + err.message });
    }
  }

  // DELETE /api/communities/:id — Delete room with automatic archive snapshot for undo
  if (req.method === 'DELETE' && pathname.startsWith('/api/communities/')) {
    try {
      const roomId = decodeURIComponent(pathname.slice('/api/communities/'.length));
      const existing = db.prepare('SELECT * FROM communities WHERE id = ?').get(roomId);
      if (!existing) return sendJSON(res, 404, { error: 'Room not found' });
      if (authUser.role !== 'Executive Director') return sendJSON(res, 403, { error: 'Executive access required to delete rooms' });

      // Archive snapshot before deletion to allow 1-click Undo
      const msgs = db.prepare('SELECT * FROM messages WHERE room_id = ?').all(roomId);
      const members = db.prepare('SELECT * FROM community_members WHERE room_id = ?').all(roomId);
      db.prepare(`
        INSERT OR REPLACE INTO deleted_communities (
          id, name, is_private, security_tag, topic, participants, messages_json, members_json, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(
        existing.id,
        existing.name,
        existing.is_private,
        existing.security_tag,
        existing.topic,
        existing.participants,
        JSON.stringify(msgs),
        JSON.stringify(members)
      );

      db.prepare('DELETE FROM communities WHERE id = ?').run(roomId);
      return sendJSON(res, 200, {
        message: 'Room deleted',
        id: roomId,
        canUndo: true,
        room: {
          id: existing.id,
          name: existing.name,
          isPrivate: Boolean(existing.is_private),
          topic: existing.topic
        }
      });
    } catch (err) {
      return sendJSON(res, err.statusCode || 500, { error: err.message });
    }
  }

  if (req.method === 'POST' && pathname === '/api/messages') {
    try {
      const data = await parseBody(req);
      if (typeof data.roomId !== 'string' || data.roomId.length > 200) return sendJSON(res, 400, { error: 'Room is invalid' });
      const room = db.prepare('SELECT is_private FROM communities WHERE id = ?').get(data.roomId);
      if (!room) return sendJSON(res, 404, { error: 'Room not found' });
      if (room.is_private && authUser.role !== 'Executive Director' && !db.prepare('SELECT 1 FROM community_members WHERE room_id = ? AND user_id = ?').get(data.roomId, authUser.id)) return sendJSON(res, 403, { error: 'Private room access denied' });
      if (typeof data.text !== 'string' || !data.text.trim() || data.text.length > 10000) return sendJSON(res, 400, { error: 'Message text must be between 1 and 10000 characters' });
      const id = `m-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.roomId,
        authUser.id,
        authUser.name,
        data.text.trim(),
        'user',
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );

      // Broadcast to WebSocket clients in this room
      const sentMessage = {
        id,
        userId: authUser.id,
        author: authUser.name,
        text: data.text.trim(),
        from: 'user',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      const payload = JSON.stringify({
        type: 'new_message',
        roomId: data.roomId,
        message: sentMessage
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1 && client._senRoomId === data.roomId) {
          client.send(payload);
        }
      });

      return sendJSON(res, 201, { message: 'Message sent', item: sentMessage });
    } catch (err) {
      return sendJSON(res, err.statusCode || 500, { error: err.message });
    }
  }

  // ==========================================================================
  // SEN MARKET PLACE & WARES STOREFRONTS API
  // ==========================================================================

  // 1. GET /api/marketplace/stores
  if (req.method === 'GET' && pathname === '/api/marketplace/stores') {
    const stores = db.prepare(`
      SELECT s.*, u.name as owner_name, u.role as owner_role, u.avatar as owner_avatar, u.email as owner_email,
        (SELECT COUNT(*) FROM products p WHERE p.store_id = s.id) as product_count
      FROM stores s
      JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `).all();
    return sendJSON(res, 200, stores);
  }

  // 2. GET /api/marketplace/stores/:id
  const storeDetailMatch = pathname.match(/^\/api\/marketplace\/stores\/([^/]+)$/);
  if (req.method === 'GET' && storeDetailMatch) {
    const storeId = storeDetailMatch[1];
    const store = db.prepare(`
      SELECT s.*, u.name as owner_name, u.role as owner_role, u.avatar as owner_avatar, u.email as owner_email,
        (SELECT COUNT(*) FROM products p WHERE p.store_id = s.id) as product_count
      FROM stores s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `).get(storeId);
    if (!store) return sendJSON(res, 404, { error: 'Store not found' });
    const products = db.prepare('SELECT * FROM products WHERE store_id = ? ORDER BY created_at DESC').all(storeId);
    const parsedProducts = products.map(p => ({
      ...p,
      images: p.images_json ? JSON.parse(p.images_json) : []
    }));
    return sendJSON(res, 200, { store, products: parsedProducts });
  }

  // 3. POST /api/marketplace/stores (Open or Update Store)
  if (req.method === 'POST' && pathname === '/api/marketplace/stores') {
    try {
      const data = await parseBody(req);
      if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
        return sendJSON(res, 400, { error: 'Store name is required' });
      }
      if (!data.whatsapp_number || typeof data.whatsapp_number !== 'string' || !data.whatsapp_number.trim()) {
        return sendJSON(res, 400, { error: 'WhatsApp phone number is required to receive orders' });
      }

      const existingStore = db.prepare('SELECT id FROM stores WHERE user_id = ?').get(authUser.id);
      let storeId;
      if (existingStore) {
        storeId = existingStore.id;
        db.prepare(`
          UPDATE stores
          SET name = ?, tagline = ?, description = ?, whatsapp_number = ?, category = ?, logo = ?, banner = ?, location = ?, updated_at = datetime('now')
          WHERE id = ?
        `).run(
          data.name.trim(),
          (data.tagline || '').trim(),
          (data.description || '').trim(),
          data.whatsapp_number.trim(),
          data.category || 'General Wares',
          data.logo || authUser.avatar || 'ST',
          data.banner || '',
          data.location || 'Accra, Ghana',
          storeId
        );
      } else {
        storeId = `store-${crypto.randomUUID()}`;
        db.prepare(`
          INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, banner, location)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          storeId,
          authUser.id,
          data.name.trim(),
          (data.tagline || '').trim(),
          (data.description || '').trim(),
          data.whatsapp_number.trim(),
          data.category || 'General Wares',
          data.logo || authUser.avatar || 'ST',
          data.banner || '',
          data.location || 'Accra, Ghana'
        );
      }

      const updatedStore = db.prepare(`
        SELECT s.*, u.name as owner_name, u.role as owner_role, u.avatar as owner_avatar, u.email as owner_email,
          (SELECT COUNT(*) FROM products p WHERE p.store_id = s.id) as product_count
        FROM stores s
        JOIN users u ON s.user_id = u.id
        WHERE s.id = ?
      `).get(storeId);

      const payload = JSON.stringify({
        type: 'marketplace_store_updated',
        store: updatedStore
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(payload);
      });

      return sendJSON(res, 200, { message: 'Store storefront saved successfully', store: updatedStore });
    } catch (err) {
      console.error('Error saving store:', err);
      return sendJSON(res, 500, { error: err.message });
    }
  }

  // 4. GET /api/marketplace/products
  if (req.method === 'GET' && pathname === '/api/marketplace/products') {
    const category = url.searchParams.get('category');
    const storeId = url.searchParams.get('storeId');
    const search = url.searchParams.get('search');
    const marketType = url.searchParams.get('marketType');

    let query = `
      SELECT p.*, s.name as store_name, s.logo as store_logo, s.location as store_location,
        s.whatsapp_number as store_default_whatsapp, u.name as seller_name, u.avatar as seller_avatar,
        COALESCE((SELECT ROUND(AVG(rating), 1) FROM product_reviews pr WHERE pr.product_id = p.id), 0) as avg_rating,
        COALESCE((SELECT COUNT(*) FROM product_reviews pr WHERE pr.product_id = p.id), 0) as review_count
      FROM products p
      JOIN stores s ON p.store_id = s.id
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'all') {
      query += ' AND (p.category = ? OR s.category = ?)';
      params.push(category, category);
    }
    if (storeId) {
      query += ' AND p.store_id = ?';
      params.push(storeId);
    }
    if (marketType === 'wholesale') {
      query += " AND p.market_type IN ('wholesale', 'both')";
    } else if (marketType === 'retail') {
      query += " AND (p.market_type IS NULL OR p.market_type IN ('retail', 'both'))";
    }
    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      query += ' AND (LOWER(p.title) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(s.name) LIKE ?)';
      params.push(term, term, term);
    }

    query += ' ORDER BY p.created_at DESC';
    const rows = db.prepare(query).all(...params);
    const products = rows.map(r => ({
      ...r,
      images: r.images_json ? JSON.parse(r.images_json) : []
    }));
    return sendJSON(res, 200, products);
  }

  // 5. POST /api/marketplace/products (Upload New Wares)
  if (req.method === 'POST' && pathname === '/api/marketplace/products') {
    try {
      const data = await parseBody(req);
      if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
        return sendJSON(res, 400, { error: 'Product title is required' });
      }
      const price = parseFloat(data.price);
      if (isNaN(price) || price < 0) {
        return sendJSON(res, 400, { error: 'Valid product price is required' });
      }

      // Find or create store for user
      let store = db.prepare('SELECT id, whatsapp_number FROM stores WHERE user_id = ?').get(authUser.id);
      if (!store) {
        const storeId = `store-${crypto.randomUUID()}`;
        const defaultWa = data.whatsapp_number || '+233244000000';
        db.prepare(`
          INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, location)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          storeId,
          authUser.id,
          `${authUser.name}'s Wares Store`,
          'Direct seller & artisan storefront',
          'Welcome to my SEN marketplace storefront.',
          defaultWa,
          data.category || 'General Wares',
          authUser.avatar || 'ST',
          'Accra, Ghana'
        );
        store = { id: storeId, whatsapp_number: defaultWa };
      }

      const productId = `prod-${crypto.randomUUID()}`;
      const images = Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
      const whatsapp = data.whatsapp_number || store.whatsapp_number || '+233244000000';
      const marketTypeVal = ['retail', 'wholesale', 'both'].includes(String(data.market_type || '').toLowerCase())
        ? String(data.market_type).toLowerCase()
        : 'retail';
      const minOrderQty = marketTypeVal === 'retail'
        ? 1
        : Math.max(2, parseInt(data.min_order_qty, 10) || 10);
      const wholesalePrice = marketTypeVal === 'retail'
        ? 0
        : (Number.isFinite(parseFloat(data.wholesale_price)) && parseFloat(data.wholesale_price) > 0
            ? parseFloat(data.wholesale_price)
            : Math.round(price * 0.8 * 100) / 100);
      const unitLabel = String(data.unit_label || (marketTypeVal === 'wholesale' ? 'carton' : 'unit')).trim().slice(0, 30) || 'unit';

      db.prepare(`
        INSERT INTO products (
          id, store_id, user_id, title, description, price, currency, category, status, images_json, whatsapp_number,
          market_type, min_order_qty, wholesale_price, unit_label
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        productId,
        store.id,
        authUser.id,
        data.title.trim(),
        (data.description || '').trim(),
        price,
        data.currency || 'GHS',
        data.category || 'General',
        data.status || 'in_stock',
        JSON.stringify(images),
        whatsapp.trim(),
        marketTypeVal,
        minOrderQty,
        wholesalePrice,
        unitLabel
      );

      const createdProduct = db.prepare(`
        SELECT p.*, s.name as store_name, s.logo as store_logo, s.location as store_location,
          s.whatsapp_number as store_default_whatsapp, u.name as seller_name, u.avatar as seller_avatar
        FROM products p
        JOIN stores s ON p.store_id = s.id
        JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
      `).get(productId);

      createdProduct.images = images;

      const payload = JSON.stringify({
        type: 'marketplace_product_added',
        product: createdProduct
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(payload);
      });

      return sendJSON(res, 201, { message: 'Product wares listed successfully', product: createdProduct });
    } catch (err) {
      console.error('Error adding product:', err);
      return sendJSON(res, 500, { error: err.message });
    }
  }

  // 6. PUT /api/marketplace/products/:id (Edit Product)
  const productPutMatch = pathname.match(/^\/api\/marketplace\/products\/([^/]+)$/);
  if (req.method === 'PUT' && productPutMatch) {
    try {
      const prodId = productPutMatch[1];
      const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
      if (!existing) return sendJSON(res, 404, { error: 'Product not found' });
      if (existing.user_id !== authUser.id && authUser.role !== 'Executive Director') {
        return sendJSON(res, 403, { error: 'Permission denied: only product owner or Executive Director can edit this product' });
      }

      const data = await parseBody(req);
      const title = data.title !== undefined ? String(data.title).trim() : existing.title;
      const description = data.description !== undefined ? String(data.description).trim() : existing.description;
      const price = data.price !== undefined ? parseFloat(data.price) : existing.price;
      const currency = data.currency || existing.currency;
      const category = data.category || existing.category;
      const status = data.status || existing.status;
      const whatsapp = data.whatsapp_number || existing.whatsapp_number;
      const images = Array.isArray(data.images) ? data.images : (existing.images_json ? JSON.parse(existing.images_json) : []);
      const marketTypeVal = data.market_type !== undefined && ['retail', 'wholesale', 'both'].includes(String(data.market_type).toLowerCase())
        ? String(data.market_type).toLowerCase()
        : (existing.market_type || 'retail');
      const minOrderQty = data.min_order_qty !== undefined
        ? Math.max(1, parseInt(data.min_order_qty, 10) || 1)
        : (Number(existing.min_order_qty) || 1);
      const wholesalePrice = data.wholesale_price !== undefined
        ? Math.max(0, parseFloat(data.wholesale_price) || 0)
        : (Number(existing.wholesale_price) || 0);
      const unitLabel = data.unit_label !== undefined
        ? String(data.unit_label || 'unit').trim().slice(0, 30)
        : (existing.unit_label || 'unit');

      db.prepare(`
        UPDATE products
        SET title = ?, description = ?, price = ?, currency = ?, category = ?, status = ?, whatsapp_number = ?, images_json = ?,
            market_type = ?, min_order_qty = ?, wholesale_price = ?, unit_label = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(
        title,
        description,
        price,
        currency,
        category,
        status,
        whatsapp,
        JSON.stringify(images),
        marketTypeVal,
        minOrderQty,
        wholesalePrice,
        unitLabel,
        prodId
      );

      const updated = db.prepare(`
        SELECT p.*, s.name as store_name, s.logo as store_logo, s.location as store_location,
          s.whatsapp_number as store_default_whatsapp, u.name as seller_name, u.avatar as seller_avatar
        FROM products p
        JOIN stores s ON p.store_id = s.id
        JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
      `).get(prodId);
      updated.images = images;

      const payload = JSON.stringify({
        type: 'marketplace_product_updated',
        product: updated
      });
      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(payload);
      });

      return sendJSON(res, 200, { message: 'Product updated successfully', product: updated });
    } catch (err) {
      console.error('Error updating product:', err);
      return sendJSON(res, 500, { error: err.message });
    }
  }

  // 7. DELETE /api/marketplace/products/:id (Delete Product)
  const productDeleteMatch = pathname.match(/^\/api\/marketplace\/products\/([^/]+)$/);
  if (req.method === 'DELETE' && productDeleteMatch) {
    const prodId = productDeleteMatch[1];
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
    if (!existing) return sendJSON(res, 404, { error: 'Product not found' });
    if (existing.user_id !== authUser.id && authUser.role !== 'Executive Director') {
      return sendJSON(res, 403, { error: 'Permission denied: only product owner or Executive Director can remove this item' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(prodId);

    const payload = JSON.stringify({
      type: 'marketplace_product_deleted',
      productId: prodId
    });
    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(payload);
    });

    return sendJSON(res, 200, { message: 'Product removed from marketplace', productId: prodId });
  }

  // 8. GET /api/marketplace/products/:id/reviews
  const prodReviewsMatch = pathname.match(/^\/api\/marketplace\/products\/([^/]+)\/reviews$/);
  if (req.method === 'GET' && prodReviewsMatch) {
    const prodId = decodeURIComponent(prodReviewsMatch[1]);
    const rows = db.prepare('SELECT * FROM product_reviews WHERE product_id = ? ORDER BY rowid DESC').all(prodId);
    return sendJSON(res, 200, rows);
  }

  // 9. POST /api/marketplace/products/:id/reviews
  if (req.method === 'POST' && prodReviewsMatch) {
    if (!authUser) return sendJSON(res, 401, { error: 'Sign in to submit a verified review' });
    try {
      const prodId = decodeURIComponent(prodReviewsMatch[1]);
      const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(prodId);
      if (!prod) return sendJSON(res, 404, { error: 'Product not found' });
      const data = await parseBody(req);
      const rating = Math.round(Number(data.rating));
      const comment = String(data.comment || '').trim();
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) return sendJSON(res, 400, { error: 'Rating must be between 1 and 5 stars' });
      if (!comment || comment.length > 600) return sendJSON(res, 400, { error: 'Please write a short review (1–600 characters)' });

      const revId = 'rev-' + crypto.randomUUID();
      db.prepare('INSERT INTO product_reviews (id, product_id, user_id, reviewer_name, rating, comment) VALUES (?, ?, ?, ?, ?, ?)')
        .run(revId, prodId, authUser.id, authUser.name, rating, comment);

      const stats = db.prepare('SELECT ROUND(AVG(rating), 1) as avg_rating, COUNT(*) as review_count FROM product_reviews WHERE product_id = ?').get(prodId);
      const review = db.prepare('SELECT * FROM product_reviews WHERE id = ?').get(revId);
      return sendJSON(res, 201, { review, avg_rating: stats.avg_rating || rating, review_count: stats.review_count || 1 });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // 10. POST /api/marketplace/products/:id/track (Seller Analytics: view / whatsapp_click)
  const prodTrackMatch = pathname.match(/^\/api\/marketplace\/products\/([^/]+)\/track$/);
  if (req.method === 'POST' && prodTrackMatch) {
    try {
      const prodId = decodeURIComponent(prodTrackMatch[1]);
      const data = await parseBody(req);
      const evt = data && data.event === 'whatsapp_click' ? 'whatsapp_click' : 'view';
      if (evt === 'whatsapp_click') {
        db.prepare('UPDATE products SET whatsapp_clicks = COALESCE(whatsapp_clicks, 0) + 1 WHERE id = ?').run(prodId);
      } else {
        db.prepare('UPDATE products SET views_count = COALESCE(views_count, 0) + 1 WHERE id = ?').run(prodId);
      }
      const updated = db.prepare('SELECT views_count, whatsapp_clicks FROM products WHERE id = ?').get(prodId);
      return sendJSON(res, 200, { success: true, ...(updated || {}) });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // 11. GET /api/marketplace/orders
  if (req.method === 'GET' && pathname === '/api/marketplace/orders') {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const rows = authUser.role === 'Executive Director'
      ? db.prepare('SELECT * FROM marketplace_orders ORDER BY rowid DESC LIMIT 100').all()
      : db.prepare('SELECT * FROM marketplace_orders WHERE buyer_id = ? ORDER BY rowid DESC LIMIT 50').all(authUser.id);
    return sendJSON(res, 200, rows.map(r => ({
      ...r,
      items: r.items_json ? JSON.parse(r.items_json) : []
    })));
  }

  // 12. POST /api/marketplace/orders (Save Consolidated Cart Order)
  if (req.method === 'POST' && pathname === '/api/marketplace/orders') {
    if (!authUser) return sendJSON(res, 401, { error: 'Sign in to place and track an order' });
    try {
      const data = await parseBody(req);
      if (!Array.isArray(data.items) || data.items.length === 0) {
        return sendJSON(res, 400, { error: 'Cart must contain at least one item' });
      }
      const orderId = 'ORD-' + Date.now().toString().slice(-6) + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
      const totalAmount = Number(data.totalAmount) || data.items.reduce((s, it) => s + (Number(it.price || 0) * Number(it.qty || 1)), 0);
      const currency = String(data.currency || 'GHS').slice(0, 8);
      const buyerPhone = String(data.buyerPhone || authUser.phone || '').slice(0, 40);
      const deliveryAddress = String(data.deliveryAddress || authUser.address || '').slice(0, 250);
      const notes = String(data.notes || '').slice(0, 500);

      db.prepare(`
        INSERT INTO marketplace_orders (id, buyer_id, buyer_name, buyer_phone, delivery_address, notes, currency, total_amount, items_json, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
      `).run(orderId, authUser.id, authUser.name, buyerPhone, deliveryAddress, notes, currency, totalAmount, JSON.stringify(data.items));

      const created = db.prepare('SELECT * FROM marketplace_orders WHERE id = ?').get(orderId);
      return sendJSON(res, 201, {
        message: `Order ${orderId} confirmed!`,
        order: { ...created, items: JSON.parse(created.items_json || '[]') }
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // 13. PUT /api/marketplace/orders/:id
  const orderUpdateMatch = pathname.match(/^\/api\/marketplace\/orders\/([^/]+)$/);
  if (req.method === 'PUT' && orderUpdateMatch) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    try {
      const orderId = decodeURIComponent(orderUpdateMatch[1]);
      const data = await parseBody(req);
      const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
      if (!allowed.includes(data.status)) return sendJSON(res, 400, { error: 'Invalid order status' });
      db.prepare('UPDATE marketplace_orders SET status = ? WHERE id = ?').run(data.status, orderId);
      return sendJSON(res, 200, { success: true, id: orderId, status: data.status });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // VIDEO MEETINGS API (SEN MEET / ZOOM REPLICA)
  // ==========================================================================
  if (req.method === 'GET' && pathname === '/api/meetings') {
    const meetings = db.prepare('SELECT * FROM video_meetings ORDER BY scheduled_date ASC, start_time ASC').all();
    return sendJSON(res, 200, meetings.map(m => {
      try { m.settings = JSON.parse(m.settings_json || '{}'); } catch(e) { m.settings = {}; }
      return m;
    }));
  }

  if (req.method === 'POST' && pathname === '/api/meetings') {
    try {
      const data = await parseBody(req);
      const user = authUser || { id: 'usr-admin', name: 'Alex Rivera (Host)' };
      const id = data.id || `meet-${Date.now()}`;
      // Zoom-format 10-11 digit meeting number (e.g. 849 2039 1102)
      const num1 = Math.floor(100 + Math.random() * 900);
      const num2 = Math.floor(1000 + Math.random() * 9000);
      const num3 = Math.floor(1000 + Math.random() * 9000);
      const meetingNumber = data.meetingNumber || `${num1} ${num2} ${num3}`;
      const passcode = data.passcode || String(Math.floor(100000 + Math.random() * 900000));
      const topic = data.topic || 'SEN Video Conference';
      const meetingType = data.meetingType || 'instant';
      const scheduledDate = data.scheduledDate || new Date().toISOString().split('T')[0];
      const startTime = data.startTime || '10:00 AM';
      const durationMinutes = Number(data.durationMinutes) || 45;
      const status = data.status || (meetingType === 'instant' ? 'active' : 'scheduled');
      const settingsJson = JSON.stringify(data.settings || {
        waitingRoom: true,
        allowShareScreen: true,
        muteOnEntry: false,
        hostVideo: true,
        participantVideo: true
      });
      const notes = data.notes || '';

      db.prepare(`
        INSERT INTO video_meetings (
          id, meeting_number, topic, host_id, host_name, passcode,
          meeting_type, scheduled_date, start_time, duration_minutes,
          status, settings_json, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, meetingNumber, topic, user.id, user.name, passcode,
        meetingType, scheduledDate, startTime, durationMinutes,
        status, settingsJson, notes
      );

      const created = db.prepare('SELECT * FROM video_meetings WHERE id = ?').get(id);
      try { created.settings = JSON.parse(created.settings_json || '{}'); } catch(e) { created.settings = {}; }

      // Broadcast meeting creation
      const payload = JSON.stringify({ type: 'meeting_created', meeting: created });
      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(payload);
      });

      return sendJSON(res, 201, created);
    } catch(err) {
      console.error('Create meeting error:', err);
      return sendParseError(res, err);
    }
  }

  if (req.method === 'GET' && pathname.startsWith('/api/meetings/')) {
    const meetId = pathname.replace('/api/meetings/', '');
    const meeting = db.prepare('SELECT * FROM video_meetings WHERE id = ? OR meeting_number = ?').get(meetId, meetId);
    if (!meeting) return sendJSON(res, 404, { error: 'Meeting not found' });
    try { meeting.settings = JSON.parse(meeting.settings_json || '{}'); } catch(e) { meeting.settings = {}; }
    return sendJSON(res, 200, meeting);
  }

  if (req.method === 'POST' && pathname.endsWith('/end') && pathname.startsWith('/api/meetings/')) {
    const meetId = pathname.replace('/api/meetings/', '').replace('/end', '');
    db.prepare('UPDATE video_meetings SET status = ? WHERE id = ?').run('ended', meetId);
    const payload = JSON.stringify({ type: 'meeting_ended', meetingId: meetId });
    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(payload);
    });
    return sendJSON(res, 200, { success: true, meetingId: meetId });
  }

  if (req.method === 'POST' && pathname.endsWith('/notes') && pathname.startsWith('/api/meetings/')) {
    const meetId = pathname.replace('/api/meetings/', '').replace('/notes', '');
    try {
      const data = await parseBody(req);
      db.prepare('UPDATE video_meetings SET notes = ? WHERE id = ?').run(data.notes || '', meetId);
      return sendJSON(res, 200, { success: true, meetingId: meetId, notes: data.notes });
    } catch(err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // INTERNSHIP PORTAL & COMPETITIVE STUDENT BIDDING API
  // ==========================================================================

  function serializeInternshipRow(row) {
    if (!row) return null;
    let skills = [];
    try { skills = JSON.parse(row.skills_json || '[]'); } catch (e) { skills = []; }
    const apps = db.prepare(`
      SELECT id, internship_id, student_id, student_name, student_email, student_avatar,
             university, gpa, proposed_stipend, availability_hours, start_date,
             matched_skills_json, skill_match_pct, competitive_score, pitch, portfolio_url,
             cv_filename, cv_mime, cv_size, status, created_at, updated_at
      FROM internship_applications
      WHERE internship_id = ?
      ORDER BY
        CASE WHEN status = 'awarded' THEN 0 WHEN status = 'shortlisted' THEN 1 ELSE 2 END ASC,
        competitive_score DESC,
        proposed_stipend ASC,
        created_at ASC
    `).all(row.id);

    const rankedApps = apps.map((a, idx) => {
      let matchedSkills = [];
      try { matchedSkills = JSON.parse(a.matched_skills_json || '[]'); } catch (e) {}
      return {
        id: a.id,
        internshipId: a.internship_id,
        studentId: a.student_id,
        studentName: a.student_name,
        studentEmail: a.student_email || '',
        studentAvatar: a.student_avatar || 'ST',
        university: a.university || '',
        gpa: a.gpa || '',
        proposedStipend: Number(a.proposed_stipend) || 0,
        availabilityHours: Number(a.availability_hours) || 30,
        startDate: a.start_date || 'Immediate',
        matchedSkills,
        skillMatchPct: Number(a.skill_match_pct) || 0,
        competitiveScore: Number(a.competitive_score) || 0,
        pitch: a.pitch || '',
        portfolioUrl: a.portfolio_url || '',
        hasCv: Boolean(a.cv_filename),
        cvFilename: a.cv_filename || '',
        cvMime: a.cv_mime || '',
        cvSize: Number(a.cv_size) || 0,
        status: a.status || 'active',
        rank: idx + 1,
        createdAt: a.created_at,
        updatedAt: a.updated_at
      };
    });

    return {
      id: row.id,
      companyOwnerId: row.company_owner_id,
      companyName: row.company_name,
      ownerName: row.owner_name,
      title: row.title,
      department: row.department,
      location: row.location || 'Accra, Ghana',
      workMode: row.work_mode || 'Hybrid',
      duration: row.duration || '3 Months',
      stipendCeiling: Number(row.stipend_ceiling) || 0,
      currency: row.currency || 'GHS',
      skills,
      description: row.description || '',
      slots: Number(row.slots) || 1,
      deadline: row.deadline,
      status: row.status || 'open',
      awardedApplicationId: row.awarded_application_id || null,
      listingType: row.listing_type || 'internship',
      experienceLevel: row.experience_level || 'Entry / Student',
      salaryPeriod: row.salary_period || '/mo',
      benefits: row.benefits || '',
      applicationMode: row.application_mode || 'competitive_bid',
      requirements: row.requirements || '',
      createdAt: row.created_at,
      applications: rankedApps
    };
  }

  function attachBookmarkFlags(items) {
    if (!authUser) return items.map(it => ({ ...it, isSaved: false }));
    const savedRows = db.prepare('SELECT internship_id FROM job_bookmarks WHERE user_id = ?').all(authUser.id);
    const savedSet = new Set(savedRows.map(r => r.internship_id));
    return items.map(it => ({ ...it, isSaved: savedSet.has(it.id) }));
  }

  function broadcastWsEvent(payloadObj) {
    const serialized = JSON.stringify(payloadObj);
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        try { client.send(serialized); } catch (e) {}
      }
    });
  }

  function isCompanyOwnerRole(user) {
    if (!user) return false;
    return String(user.role || '').trim().toLowerCase() !== 'student';
  }

  function isStudentRole(user) {
    if (!user) return false;
    return String(user.role || '').trim().toLowerCase() === 'student';
  }

  // GET /api/internships — List all internships & job postings with ranked competitive bids
  if (req.method === 'GET' && pathname === '/api/internships') {
    const rows = db.prepare('SELECT * FROM internships ORDER BY CASE WHEN status = \'open\' THEN 0 ELSE 1 END ASC, created_at DESC').all();
    return sendJSON(res, 200, attachBookmarkFlags(rows.map(serializeInternshipRow)));
  }

  // POST /api/internships/:id/bookmark — Save / unsave a job or internship per user
  if (req.method === 'POST' && /^\/api\/internships\/[^/]+\/bookmark$/.test(pathname)) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const intId = decodeURIComponent(pathname.split('/')[3]);
    const exists = db.prepare('SELECT id FROM internships WHERE id = ?').get(intId);
    if (!exists) return sendJSON(res, 404, { error: 'Opportunity not found' });
    const cur = db.prepare('SELECT 1 FROM job_bookmarks WHERE user_id = ? AND internship_id = ?').get(authUser.id, intId);
    if (cur) {
      db.prepare('DELETE FROM job_bookmarks WHERE user_id = ? AND internship_id = ?').run(authUser.id, intId);
      return sendJSON(res, 200, { saved: false, id: intId });
    }
    db.prepare('INSERT OR IGNORE INTO job_bookmarks (user_id, internship_id) VALUES (?, ?)').run(authUser.id, intId);
    return sendJSON(res, 200, { saved: true, id: intId });
  }

  // GET /api/internships/applications/:appId/cv — Download / Preview student CV
  if (req.method === 'GET' && /^\/api\/internships\/applications\/[^/]+\/cv$/.test(pathname)) {
    const appId = decodeURIComponent(pathname.split('/')[4]);
    const row = db.prepare('SELECT id, student_name, university, cv_filename, cv_mime, cv_size, cv_data FROM internship_applications WHERE id = ?').get(appId);
    if (!row) return sendJSON(res, 404, { error: 'Application not found' });
    if (!row.cv_data) return sendJSON(res, 404, { error: 'No CV file uploaded for this application' });
    return sendJSON(res, 200, {
      id: row.id,
      studentName: row.student_name,
      university: row.university || '',
      cvFilename: row.cv_filename || 'Candidate_CV',
      cvMime: row.cv_mime || 'application/octet-stream',
      cvSize: Number(row.cv_size) || 0,
      cvData: row.cv_data
    });
  }

  // GET /api/internships/:id — Single internship detail
  if (req.method === 'GET' && /^\/api\/internships\/[^/]+$/.test(pathname)) {
    const intId = decodeURIComponent(pathname.slice('/api/internships/'.length));
    const row = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
    if (!row) return sendJSON(res, 404, { error: 'Internship opportunity not found' });
    return sendJSON(res, 200, serializeInternshipRow(row));
  }

  // POST /api/internships — Company Owner posts a new internship opportunity
  if (req.method === 'POST' && pathname === '/api/internships') {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      if (!isCompanyOwnerRole(authUser)) {
        return sendJSON(res, 403, { error: 'Only Company Owners and Business Partners can post internship opportunities.' });
      }
      const data = await parseBody(req);
      const title = String(data.title || '').trim().slice(0, 140);
      const companyName = String(data.companyName || authUser.company || authUser.name || '').trim().slice(0, 120);
      const department = String(data.department || 'Software Engineering').trim().slice(0, 80);
      const location = String(data.location || 'Accra, Ghana').trim().slice(0, 100);
      const workMode = ['Remote', 'Hybrid', 'On-site'].includes(data.workMode) ? data.workMode : 'Hybrid';
      const duration = String(data.duration || '3 Months').trim().slice(0, 50);
      const stipendCeiling = Number(data.stipendCeiling);
      const currency = ['GHS', 'USD', 'GBP', 'NGN'].includes(data.currency) ? data.currency : 'GHS';
      const slots = Math.min(20, Math.max(1, parseInt(data.slots, 10) || 1));
      const deadline = String(data.deadline || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)).trim().slice(0, 20);
      const description = String(data.description || '').trim().slice(0, 2000);
      const rawSkills = Array.isArray(data.skills)
        ? data.skills
        : String(data.skills || '').split(',');
      const skills = rawSkills.map(s => String(s || '').trim()).filter(Boolean).slice(0, 10);

      if (!title || !description || !Number.isFinite(stipendCeiling) || stipendCeiling <= 0) {
        return sendJSON(res, 400, { error: 'Title, valid monthly stipend ceiling, and role description are required.' });
      }

      const id = `int-${crypto.randomUUID().slice(0, 8)}`;
      const listingType = ['internship', 'full_time', 'part_time', 'contract', 'graduate_trainee'].includes(data.listingType) ? data.listingType : 'internship';
      const experienceLevel = String(data.experienceLevel || (listingType === 'internship' ? 'Entry / Student' : 'Mid-Level (3-5 yrs)')).trim().slice(0, 60);
      const salaryPeriod = ['/mo', '/yr', '/hr', 'fixed'].includes(data.salaryPeriod) ? data.salaryPeriod : '/mo';
      const benefits = String(data.benefits || '').trim().slice(0, 400);
      const applicationMode = ['competitive_bid', 'direct_apply'].includes(data.applicationMode) ? data.applicationMode : 'competitive_bid';
      const requirements = String(data.requirements || '').trim().slice(0, 1200);

      db.prepare(`
        INSERT INTO internships (
          id, company_owner_id, company_name, owner_name, title, department, location,
          work_mode, duration, stipend_ceiling, currency, skills_json, description, slots, deadline, status,
          listing_type, experience_level, salary_period, benefits, application_mode, requirements
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?, ?, ?)
      `).run(
        id, authUser.id, companyName, authUser.name, title, department, location,
        workMode, duration, stipendCeiling, currency, JSON.stringify(skills), description, slots, deadline,
        listingType, experienceLevel, salaryPeriod, benefits, applicationMode, requirements
      );

      const created = attachBookmarkFlags([serializeInternshipRow(db.prepare('SELECT * FROM internships WHERE id = ?').get(id))])[0];
      broadcastWsEvent({ type: 'internship_created', internship: created });
      return sendJSON(res, 201, created);
    } catch (err) {
      console.error('Create internship error:', err);
      return sendParseError(res, err);
    }
  }

  // DELETE /api/internships/:id — Remove internship (Owner or Executive Director)
  if (req.method === 'DELETE' && /^\/api\/internships\/[^/]+$/.test(pathname)) {
    if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
    const intId = decodeURIComponent(pathname.slice('/api/internships/'.length));
    const existing = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
    if (!existing) return sendJSON(res, 404, { error: 'Internship not found' });
    if (existing.company_owner_id !== authUser.id && authUser.role !== 'Executive Director') {
      return sendJSON(res, 403, { error: 'Only the posting company owner or Executive Director can delete this internship.' });
    }
    db.prepare('DELETE FROM internships WHERE id = ?').run(intId);
    broadcastWsEvent({ type: 'internship_deleted', internshipId: intId });
    return sendJSON(res, 200, { success: true, id: intId });
  }

  // POST /api/internships/:id/apply — Student submits or updates a competitive bid + CV upload
  if (req.method === 'POST' && /^\/api\/internships\/[^/]+\/apply$/.test(pathname)) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const intId = decodeURIComponent(pathname.split('/')[3]);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
      if (!internship) return sendJSON(res, 404, { error: 'Opportunity not found' });
      const isJobPosting = Boolean(internship.listing_type && internship.listing_type !== 'internship');
      if (!isJobPosting && !isStudentRole(authUser)) {
        return sendJSON(res, 403, { error: "Only accounts listed under the 'Student' role can bid on Student Internships. Anyone signed in can apply for Job Postings!" });
      }
      if (internship.status !== 'open') {
        return sendJSON(res, 400, { error: 'This opportunity is already closed or awarded.' });
      }

      const data = await parseBody(req);
      const proposedStipend = Number(data.proposedStipend);
      const availabilityHours = Math.min(40, Math.max(10, parseInt(data.availabilityHours, 10) || 30));
      const startDate = String(data.startDate || 'Immediate').trim().slice(0, 60);
      const university = String(data.university || authUser.company || '').trim().slice(0, 140);
      const gpa = String(data.gpa || '').trim().slice(0, 30);
      const pitch = String(data.pitch || '').trim().slice(0, 1500);
      const portfolioUrl = String(data.portfolioUrl || '').trim().slice(0, 300);

      if (!Number.isFinite(proposedStipend) || proposedStipend <= 0 || !pitch) {
        return sendJSON(res, 400, { error: 'Please provide a valid monthly stipend bid and a competitive pitch.' });
      }

      let requiredSkills = [];
      try { requiredSkills = JSON.parse(internship.skills_json || '[]'); } catch (e) {}
      const rawMatched = Array.isArray(data.matchedSkills) ? data.matchedSkills : [];
      const matchedSkills = rawMatched.map(s => String(s || '').trim()).filter(Boolean).slice(0, 15);

      const existingApp = db.prepare('SELECT * FROM internship_applications WHERE internship_id = ? AND student_id = ?').get(intId, authUser.id);

      let cvFilename = existingApp ? (existingApp.cv_filename || '') : '';
      let cvMime = existingApp ? (existingApp.cv_mime || '') : '';
      let cvSize = existingApp ? (Number(existingApp.cv_size) || 0) : 0;
      let cvData = existingApp ? (existingApp.cv_data || '') : '';

      if (data.cvData && typeof data.cvData === 'string') {
        if (data.cvData.length > 7_500_000) {
          return sendJSON(res, 413, { error: 'CV file is too large. Maximum allowed file size is 5 MB.' });
        }
        if (!/^data:[a-zA-Z0-9.+/-]+;base64,/.test(data.cvData)) {
          return sendJSON(res, 400, { error: 'Invalid CV file format. Please upload a valid PDF, DOC, DOCX, TXT, or image file.' });
        }
        cvData = data.cvData;
        cvFilename = String(data.cvFilename || 'Resume_CV.pdf').trim().slice(0, 160);
        cvMime = String(data.cvMime || 'application/pdf').trim().slice(0, 100);
        cvSize = Math.max(1, parseInt(data.cvSize, 10) || Math.round(cvData.length * 0.75));
      }

      if (!cvData) {
        return sendJSON(res, 400, { error: 'Please upload your CV / Resume before submitting your competitive bid.' });
      }

      const { skillMatchPct, competitiveScore } = computeInternshipBidScore(requiredSkills, internship.stipend_ceiling, {
        matchedSkills,
        proposedStipend,
        availabilityHours,
        hasCv: Boolean(cvData),
        portfolioUrl
      });

      let appId;
      let isUpdate = false;
      if (existingApp) {
        appId = existingApp.id;
        isUpdate = true;
        db.prepare(`
          UPDATE internship_applications
          SET university = ?, gpa = ?, proposed_stipend = ?, availability_hours = ?, start_date = ?,
              matched_skills_json = ?, skill_match_pct = ?, competitive_score = ?, pitch = ?, portfolio_url = ?,
              cv_filename = ?, cv_mime = ?, cv_size = ?, cv_data = ?, updated_at = datetime('now')
          WHERE id = ?
        `).run(
          university, gpa, proposedStipend, availabilityHours, startDate,
          JSON.stringify(matchedSkills), skillMatchPct, competitiveScore, pitch, portfolioUrl,
          cvFilename, cvMime, cvSize, cvData, appId
        );
      } else {
        appId = `iapp-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare(`
          INSERT INTO internship_applications (
            id, internship_id, student_id, student_name, student_email, student_avatar,
            university, gpa, proposed_stipend, availability_hours, start_date,
            matched_skills_json, skill_match_pct, competitive_score, pitch, portfolio_url,
            cv_filename, cv_mime, cv_size, cv_data, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `).run(
          appId, intId, authUser.id, authUser.name, authUser.email, authUser.avatar || 'ST',
          university, gpa, proposedStipend, availabilityHours, startDate,
          JSON.stringify(matchedSkills), skillMatchPct, competitiveScore, pitch, portfolioUrl,
          cvFilename, cvMime, cvSize, cvData
        );
      }

      // Notify company owner
      try {
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'internships', 'internships', 'arena')
        `).run(
          `notif-${crypto.randomUUID().slice(0, 8)}`,
          internship.company_owner_id || 'usr-admin',
          isUpdate ? `Updated Bid: ${internship.title}` : `New Competitive Bid: ${internship.title}`,
          `${authUser.name} ${isUpdate ? 'sharpened their bid' : 'entered the arena'} at ${internship.currency} ${proposedStipend.toLocaleString()}/mo (Score: ${competitiveScore} pts, CV attached).`
        );
      } catch (nErr) {}

      const updatedInternship = serializeInternshipRow(db.prepare('SELECT * FROM internships WHERE id = ?').get(intId));
      const placedApp = updatedInternship.applications.find(a => a.id === appId);
      broadcastWsEvent({
        type: 'internship_bid_placed',
        internshipId: intId,
        internship: updatedInternship,
        application: placedApp,
        isUpdate
      });
      return sendJSON(res, isUpdate ? 200 : 201, { internship: updatedInternship, application: placedApp, isUpdate });
    } catch (err) {
      console.error('Internship apply error:', err);
      return sendParseError(res, err);
    }
  }

  // POST /api/internships/:id/boost-bid — 1-Click Competitive Counter-Bid for Students
  if (req.method === 'POST' && /^\/api\/internships\/[^/]+\/boost-bid$/.test(pathname)) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const intId = decodeURIComponent(pathname.split('/')[3]);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
      if (!internship) return sendJSON(res, 404, { error: 'Opportunity not found' });
      const isJobPosting = Boolean(internship.listing_type && internship.listing_type !== 'internship');
      if (!isJobPosting && !isStudentRole(authUser)) {
        return sendJSON(res, 403, { error: 'Only Student accounts can place competitive internship counter-bids.' });
      }
      if (internship.status !== 'open') return sendJSON(res, 400, { error: 'Opportunity arena is closed.' });

      const existingApp = db.prepare('SELECT * FROM internship_applications WHERE internship_id = ? AND student_id = ?').get(intId, authUser.id);
      if (!existingApp) {
        return sendJSON(res, 400, { error: 'Submit your initial application with your CV first before using Smart Counter-Bid.' });
      }

      const data = await parseBody(req);
      const minStipend = Math.max(100, Math.round(Number(internship.stipend_ceiling) * 0.45));
      const currentLowest = db.prepare('SELECT MIN(proposed_stipend) as minBid FROM internship_applications WHERE internship_id = ?').get(intId)?.minBid || internship.stipend_ceiling;
      const targetStipend = Number.isFinite(Number(data.proposedStipend)) && Number(data.proposedStipend) > 0
        ? Number(data.proposedStipend)
        : Math.max(minStipend, Math.round(Math.min(existingApp.proposed_stipend, currentLowest) * 0.94));
      const targetHours = Math.min(40, Math.max(Number(existingApp.availability_hours) || 30, parseInt(data.availabilityHours, 10) || Math.min(40, (Number(existingApp.availability_hours) || 30) + 4)));

      let requiredSkills = [];
      let matchedSkills = [];
      try { requiredSkills = JSON.parse(internship.skills_json || '[]'); } catch (e) {}
      try { matchedSkills = JSON.parse(existingApp.matched_skills_json || '[]'); } catch (e) {}

      const { skillMatchPct, competitiveScore } = computeInternshipBidScore(requiredSkills, internship.stipend_ceiling, {
        matchedSkills,
        proposedStipend: targetStipend,
        availabilityHours: targetHours,
        hasCv: Boolean(existingApp.cv_filename),
        portfolioUrl: existingApp.portfolio_url
      });

      db.prepare(`
        UPDATE internship_applications
        SET proposed_stipend = ?, availability_hours = ?, skill_match_pct = ?, competitive_score = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(targetStipend, targetHours, skillMatchPct, competitiveScore, existingApp.id);

      const updatedInternship = serializeInternshipRow(db.prepare('SELECT * FROM internships WHERE id = ?').get(intId));
      const boostedApp = updatedInternship.applications.find(a => a.id === existingApp.id);
      broadcastWsEvent({
        type: 'internship_bid_placed',
        internshipId: intId,
        internship: updatedInternship,
        application: boostedApp,
        isUpdate: true,
        isBoost: true
      });
      return sendJSON(res, 200, { internship: updatedInternship, application: boostedApp });
    } catch (err) {
      console.error('Internship boost-bid error:', err);
      return sendParseError(res, err);
    }
  }

  // POST /api/internships/:id/shortlist — Company Owner shortlists or un-shortlists a student
  if (req.method === 'POST' && /^\/api\/internships\/[^/]+\/shortlist$/.test(pathname)) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const intId = decodeURIComponent(pathname.split('/')[3]);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
      if (!internship) return sendJSON(res, 404, { error: 'Internship not found' });
      if (!isCompanyOwnerRole(authUser) || (internship.company_owner_id && internship.company_owner_id !== authUser.id && authUser.role !== 'Executive Director')) {
        return sendJSON(res, 403, { error: 'Only the hosting company owner or Executive Director can shortlist candidates.' });
      }
      const { applicationId } = await parseBody(req);
      const app = db.prepare('SELECT * FROM internship_applications WHERE id = ? AND internship_id = ?').get(applicationId, intId);
      if (!app) return sendJSON(res, 404, { error: 'Application not found' });
      if (app.status === 'awarded') return sendJSON(res, 400, { error: 'Candidate has already been awarded this internship.' });

      const nextStatus = app.status === 'shortlisted' ? 'active' : 'shortlisted';
      db.prepare("UPDATE internship_applications SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, app.id);

      const updatedInternship = serializeInternshipRow(db.prepare('SELECT * FROM internships WHERE id = ?').get(intId));
      broadcastWsEvent({ type: 'internship_updated', internship: updatedInternship });
      return sendJSON(res, 200, { internship: updatedInternship, status: nextStatus });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/internships/:id/award — Company Owner awards the internship to the winning student
  if (req.method === 'POST' && /^\/api\/internships\/[^/]+\/award$/.test(pathname)) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const intId = decodeURIComponent(pathname.split('/')[3]);
      const internship = db.prepare('SELECT * FROM internships WHERE id = ?').get(intId);
      if (!internship) return sendJSON(res, 404, { error: 'Internship not found' });
      if (!isCompanyOwnerRole(authUser) || (internship.company_owner_id && internship.company_owner_id !== authUser.id && authUser.role !== 'Executive Director')) {
        return sendJSON(res, 403, { error: 'Only the hosting company owner or Executive Director can award this internship.' });
      }
      const { applicationId } = await parseBody(req);
      const app = db.prepare('SELECT * FROM internship_applications WHERE id = ? AND internship_id = ?').get(applicationId, intId);
      if (!app) return sendJSON(res, 404, { error: 'Candidate application not found' });

      db.prepare("UPDATE internship_applications SET status = 'awarded', updated_at = datetime('now') WHERE id = ?").run(app.id);
      const awardedCount = db.prepare("SELECT COUNT(*) as c FROM internship_applications WHERE internship_id = ? AND status = 'awarded'").get(intId).c;
      const nextIntStatus = awardedCount >= (Number(internship.slots) || 1) ? 'awarded' : 'open';
      db.prepare('UPDATE internships SET status = ?, awarded_application_id = ? WHERE id = ?').run(nextIntStatus, app.id, intId);

      // Notify winning student
      try {
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'internships', 'internships', 'arena')
        `).run(
          `notif-${crypto.randomUUID().slice(0, 8)}`,
          app.student_id || null,
          `Internship Awarded: ${internship.title}`,
          `Congratulations ${app.student_name}! ${internship.company_name} awarded you the internship at ${internship.currency} ${Number(app.proposed_stipend).toLocaleString()}/mo.`
        );
      } catch (nErr) {}

      const updatedInternship = serializeInternshipRow(db.prepare('SELECT * FROM internships WHERE id = ?').get(intId));
      broadcastWsEvent({
        type: 'internship_awarded',
        internshipId: intId,
        internship: updatedInternship,
        winnerName: app.student_name,
        applicationId: app.id
      });
      return sendJSON(res, 200, { internship: updatedInternship, awardedApplicationId: app.id });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // SEN AI VC MATCHMAKING API
  // ==========================================================================

  // GET /api/vc-match/investors — List all curated active VCs
  if (req.method === 'GET' && pathname === '/api/vc-match/investors') {
    const rows = db.prepare('SELECT * FROM vc_investors ORDER BY rowid ASC').all();
    const list = rows.map(row => {
      let stages = [], sectors = [], geographies = [], notablePortfolio = [];
      try { stages = JSON.parse(row.stages_json || '[]'); } catch (e) {}
      try { sectors = JSON.parse(row.sectors_json || '[]'); } catch (e) {}
      try { geographies = JSON.parse(row.geographies_json || '[]'); } catch (e) {}
      try { notablePortfolio = JSON.parse(row.notable_portfolio_json || '[]'); } catch (e) {}
      return {
        id: row.id,
        name: row.name,
        partnerLead: row.partner_lead,
        logoCode: row.logo_code,
        hqRegion: row.hq_region,
        geographies,
        stages,
        sectors,
        minCheckUsd: Number(row.min_check_usd) || 0,
        maxCheckUsd: Number(row.max_check_usd) || 0,
        minArrUsd: Number(row.min_arr_usd) || 0,
        sweetSpotArrUsd: Number(row.sweet_spot_arr_usd) || 0,
        fundSize: row.fund_size,
        thesis: row.thesis,
        whatTheyLookFor: row.what_they_look_for,
        notablePortfolio,
        pacing: row.pacing,
        warmIntroPath: row.warm_intro_path,
        website: row.website
      };
    });
    return sendJSON(res, 200, list);
  }

  // POST /api/vc-match/investors — Add a new VC firm to the curated database
  if (req.method === 'POST' && pathname === '/api/vc-match/investors') {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const data = await parseBody(req);
      const name = String(data.name || '').trim().slice(0, 120);
      const partnerLead = String(data.partnerLead || authUser.name || '').trim().slice(0, 100);
      const hqRegion = String(data.hqRegion || 'Accra / Global').trim().slice(0, 100);
      const thesis = String(data.thesis || '').trim().slice(0, 1000);
      const whatTheyLookFor = String(data.whatTheyLookFor || 'Strong B2B traction and resilient founding teams.').trim().slice(0, 600);
      if (!name || !thesis) {
        return sendJSON(res, 400, { error: 'VC fund name and investment thesis are required.' });
      }
      const stages = Array.isArray(data.stages) && data.stages.length ? data.stages : ['Pre-Seed', 'Seed'];
      const sectors = Array.isArray(data.sectors) && data.sectors.length ? data.sectors : ['B2B SaaS', 'AI-Native'];
      const geographies = Array.isArray(data.geographies) && data.geographies.length ? data.geographies : ['Africa / Ghana', 'Global'];
      const portfolio = Array.isArray(data.notablePortfolio)
        ? data.notablePortfolio
        : String(data.notablePortfolio || '').split(',').map(s => s.trim()).filter(Boolean);
      const minCheck = Math.max(10000, Number(data.minCheckUsd) || 100000);
      const maxCheck = Math.max(minCheck, Number(data.maxCheckUsd) || 2000000);
      const minArr = Math.max(0, Number(data.minArrUsd) || 0);
      const fundSize = String(data.fundSize || '$50M Fund').trim().slice(0, 60);
      const website = String(data.website || '').trim().slice(0, 200);
      const logoCode = name.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'VC';
      const id = `vc-${crypto.randomUUID().slice(0, 8)}`;

      db.prepare(`
        INSERT INTO vc_investors (
          id, name, partner_lead, logo_code, hq_region, geographies_json, stages_json, sectors_json,
          min_check_usd, max_check_usd, min_arr_usd, sweet_spot_arr_usd, fund_size, thesis,
          what_they_look_for, notable_portfolio_json, pacing, warm_intro_path, website
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, name, partnerLead, logoCode, hqRegion,
        JSON.stringify(geographies), JSON.stringify(stages), JSON.stringify(sectors),
        minCheck, maxCheck, minArr, Math.max(200000, minArr * 2), fundSize, thesis,
        whatTheyLookFor, JSON.stringify(portfolio), 'Active • SEN Verified', 'SEN Investor Syndicate', website
      );

      return sendJSON(res, 201, {
        id, name, partnerLead, logoCode, hqRegion, geographies, stages, sectors,
        minCheckUsd: minCheck, maxCheckUsd: maxCheck, minArrUsd: minArr, fundSize, thesis,
        whatTheyLookFor, notablePortfolio: portfolio, pacing: 'Active • SEN Verified',
        warmIntroPath: 'SEN Investor Syndicate', website
      });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // POST /api/vc-match/analyze — Run AI VC Matchmaking, Deck Readiness & Valuation Engine
  if (req.method === 'POST' && pathname === '/api/vc-match/analyze') {
    try {
      const data = await parseBody(req);
      const profile = {
        startupName: String(data.startupName || 'My Venture').trim().slice(0, 120),
        founderName: (authUser && authUser.name) ? authUser.name : String(data.founderName || 'Founder').trim().slice(0, 100),
        stage: String(data.stage || 'Seed').trim(),
        sector: String(data.sector || 'B2B SaaS').trim(),
        geography: String(data.geography || 'Africa / Ghana').trim(),
        arrUsd: Math.max(0, Number(data.arrUsd) || 0),
        growthPct: Math.max(0, Number(data.growthPct) || 0),
        targetRaiseUsd: Math.max(25000, Number(data.targetRaiseUsd) || 500000),
        pitchSummary: String(data.pitchSummary || '').trim().slice(0, 1500),
        deckFilename: String(data.deckFilename || '').trim().slice(0, 160),
        hasDeck: Boolean(data.hasDeck || data.deckFilename)
      };

      const investorRows = db.prepare('SELECT * FROM vc_investors ORDER BY rowid ASC').all();
      const result = runAiVcMatchmaking(profile, investorRows);

      // Persist match profile snapshot
      try {
        db.prepare(`
          INSERT INTO vc_match_profiles (
            id, user_id, startup_name, stage, sector, geography, arr_usd, growth_pct,
            target_raise_usd, pitch_summary, deck_filename, fundability_score, valuation_low_usd, valuation_high_usd
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          `vcprof-${crypto.randomUUID().slice(0, 8)}`,
          authUser ? authUser.id : 'usr-guest',
          profile.startupName, profile.stage, profile.sector, profile.geography,
          profile.arrUsd, profile.growthPct, profile.targetRaiseUsd, profile.pitchSummary,
          profile.deckFilename, result.fundabilityScore, result.valuationLowUsd, result.valuationHighUsd
        );
      } catch (pErr) {}

      return sendJSON(res, 200, { profile, ...result });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // GET /api/vc-match/intros — List Warm Intro Pipeline requests
  if (req.method === 'GET' && pathname === '/api/vc-match/intros') {
    const rows = db.prepare('SELECT * FROM vc_intro_requests ORDER BY created_at DESC').all();
    return sendJSON(res, 200, rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      founderName: r.founder_name,
      startupName: r.startup_name,
      vcId: r.vc_id,
      vcName: r.vc_name,
      partnerLead: r.partner_lead,
      fitScore: Number(r.fit_score) || 0,
      stage: r.stage,
      arrUsd: Number(r.arr_usd) || 0,
      targetRaiseUsd: Number(r.target_raise_usd) || 0,
      introNote: r.intro_note,
      deckFilename: r.deck_filename || '',
      status: r.status || 'requested',
      createdAt: r.created_at,
      updatedAt: r.updated_at
    })));
  }

  // POST /api/vc-match/intros — Submit a Warm Intro Request to a matched VC
  if (req.method === 'POST' && pathname === '/api/vc-match/intros') {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Please sign in to send a Warm Intro Request.' });
      const data = await parseBody(req);
      const vcId = String(data.vcId || '').trim();
      const vc = db.prepare('SELECT * FROM vc_investors WHERE id = ?').get(vcId);
      if (!vc) return sendJSON(res, 404, { error: 'Selected VC investor not found.' });

      const startupName = String(data.startupName || authUser.company || authUser.name).trim().slice(0, 120);
      const introNote = String(data.introNote || '').trim().slice(0, 1500);
      if (!introNote) return sendJSON(res, 400, { error: 'Please include a short warm intro note for the VC partner.' });

      const id = `vcintro-${crypto.randomUUID().slice(0, 8)}`;
      const fitScore = Math.min(99, Math.max(1, parseInt(data.fitScore, 10) || 85));
      const stage = String(data.stage || 'Seed').trim().slice(0, 40);
      const arrUsd = Math.max(0, Number(data.arrUsd) || 0);
      const targetRaiseUsd = Math.max(0, Number(data.targetRaiseUsd) || 0);
      const deckFilename = String(data.deckFilename || '').trim().slice(0, 160);

      db.prepare(`
        INSERT INTO vc_intro_requests (
          id, user_id, founder_name, startup_name, vc_id, vc_name, partner_lead,
          fit_score, stage, arr_usd, target_raise_usd, intro_note, deck_filename, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')
      `).run(
        id, authUser.id, authUser.name, startupName, vc.id, vc.name, vc.partner_lead,
        fitScore, stage, arrUsd, targetRaiseUsd, introNote, deckFilename
      );

      // Log notification
      try {
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, body, category, action_tab, action_mode)
          VALUES (?, ?, ?, ?, 'vc', 'vc-match', 'intros')
        `).run(
          `notif-${crypto.randomUUID().slice(0, 8)}`,
          authUser.id,
          `Warm Intro Queued: ${vc.name}`,
          `Your ${stage} intro dossier for ${startupName} (${fitScore}% AI Fit) was routed via ${vc.warm_intro_path}.`
        );
      } catch (nErr) {}

      const created = {
        id, userId: authUser.id, founderName: authUser.name, startupName,
        vcId: vc.id, vcName: vc.name, partnerLead: vc.partner_lead,
        fitScore, stage, arrUsd, targetRaiseUsd, introNote, deckFilename,
        status: 'requested', createdAt: new Date().toISOString()
      };
      broadcastWsEvent({ type: 'vc_intro_created', intro: created });
      return sendJSON(res, 201, created);
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // PUT /api/vc-match/intros/:id — Advance Warm Intro status
  if (req.method === 'PUT' && /^\/api\/vc-match\/intros\/[^/]+$/.test(pathname)) {
    try {
      if (!authUser) return sendJSON(res, 401, { error: 'Authentication required' });
      const introId = decodeURIComponent(pathname.slice('/api/vc-match/intros/'.length));
      const existing = db.prepare('SELECT * FROM vc_intro_requests WHERE id = ?').get(introId);
      if (!existing) return sendJSON(res, 404, { error: 'Intro request not found' });
      const { status } = await parseBody(req);
      const valid = ['requested', 'reviewing', 'intro_sent', 'meeting_booked'];
      if (!valid.includes(status)) return sendJSON(res, 400, { error: 'Invalid pipeline status' });
      db.prepare("UPDATE vc_intro_requests SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, introId);
      return sendJSON(res, 200, { success: true, id: introId, status });
    } catch (err) {
      return sendParseError(res, err);
    }
  }

  // ==========================================================================
  // STATIC FILE SERVING
  // ==========================================================================
  let requestedPath;
  try {
    if (pathname === '/' || pathname === '/web' || pathname === '/meetings' || pathname.startsWith('/meet')) {
      requestedPath = 'index.html';
    } else {
      requestedPath = decodeURIComponent(pathname).replace(/^\/+/, '');
    }
  } catch {
    return sendJSON(res, 400, { error: 'Invalid path' });
  }
  const filePath = path.resolve(__dirname, requestedPath);
  if (filePath !== __dirname && !filePath.startsWith(__dirname + path.sep)) {
    return sendJSON(res, 403, { error: 'Forbidden' });
  }
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
  };
  if (!mimeTypes[ext] || path.basename(filePath).startsWith('.') || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return sendJSON(res, 404, { error: 'Not found' });
  }

  const contentType = mimeTypes[ext];
  res.writeHead(200, { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(filePath).pipe(res);
});

// ==========================================================================
// WEBSOCKET SERVER — Real-time chat per room
// ==========================================================================
const wss = new WebSocketServer({ server });
const activeRoomCalls = new Map(); // roomId -> { callId, roomId, roomName, startedBy, startedAt, participants: Map<userId, obj> }

function getSerializedRoomCall(roomId) {
  const call = activeRoomCalls.get(roomId);
  if (!call || call.participants.size === 0) {
    activeRoomCalls.delete(roomId);
    return { active: false, roomId, participants: [] };
  }
  return {
    active: true,
    callId: call.callId,
    roomId: call.roomId,
    roomName: call.roomName,
    startedBy: call.startedBy,
    startedAt: call.startedAt,
    participants: Array.from(call.participants.values())
  };
}

function broadcastRoomCallStatus(roomId) {
  const statusObj = { type: 'room_call_status', ...getSerializedRoomCall(roomId) };
  const payload = JSON.stringify(statusObj);
  wss.clients.forEach(c => {
    if (c.readyState === 1 && (c._senRoomId === roomId || c._senCallRoomId === roomId)) {
      try { c.send(payload); } catch (e) {}
    }
  });
}

wss.on('connection', (ws, req) => {
  const origin = req.headers.origin;
  const expectedOrigin = `${getRequestProtocol(req)}://${req.headers.host}`;
  if (origin && origin !== expectedOrigin) return ws.close(1008, 'Origin not allowed');
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const token = requestUrl.searchParams.get('ticket') || '';
  const wsTicket = db.prepare('SELECT user_id FROM ws_tickets WHERE token = ? AND expires_at >= ?').get(token, Date.now());
  if (!wsTicket) return ws.close(1008, 'WebSocket ticket unavailable');
  db.prepare('DELETE FROM ws_tickets WHERE token = ?').run(token);
  const user = wsTicket.user_id === 'usr-guest'
    ? { id: 'usr-guest', email: 'guest@sen.internal', name: 'SEN Guest Visitor', role: 'Guest' }
    : db.prepare('SELECT id, email, name, role, bio, avatar FROM users WHERE id = ?').get(wsTicket.user_id);
  if (!user) return ws.close(1008, 'Authentication required');
  ws._senUser = user;
  ws.send(JSON.stringify({ type: 'connection_ready', userId: user.id, role: user.role }));
  function broadcastRoomPresence(roomId) {
    if (!roomId) return;
    const onlineMap = new Map();
    wss.clients.forEach(c => {
      if (c.readyState === 1 && c._senRoomId === roomId && c._senUser) {
        onlineMap.set(c._senUser.id, c._senUser.name || 'Member');
      }
    });
    const onlineUsers = Array.from(onlineMap.values());
    const p = JSON.stringify({ type: 'room_presence', roomId, onlineCount: onlineUsers.length, onlineUsers });
    wss.clients.forEach(c => {
      if (c.readyState === 1 && c._senRoomId === roomId) {
        try { c.send(p); } catch (e) {}
      }
    });
  }

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'join' && msg.roomId) {
        const prevRoom = ws._senRoomId;
        const room = db.prepare('SELECT is_private FROM communities WHERE id = ?').get(msg.roomId);
        if (!room || (room.is_private && user.role !== 'Executive Director' && !db.prepare('SELECT 1 FROM community_members WHERE room_id = ? AND user_id = ?').get(msg.roomId, user.id))) {
          ws.send(JSON.stringify({ type: 'error', error: 'Room access denied' }));
          ws._senRoomId = null;
          if (prevRoom) broadcastRoomPresence(prevRoom);
          return;
        }
        ws._senRoomId = msg.roomId;
        if (prevRoom && prevRoom !== msg.roomId) broadcastRoomPresence(prevRoom);
        broadcastRoomPresence(msg.roomId);
        // Send current active video call status for this room if any
        ws.send(JSON.stringify({ type: 'room_call_status', ...getSerializedRoomCall(msg.roomId) }));
      } else if (msg.type === 'leave') {
        const prevRoom = ws._senRoomId;
        ws._senRoomId = null;
        if (prevRoom) broadcastRoomPresence(prevRoom);
      } else if (msg.type === 'call_join' && msg.roomId) {
        const room = db.prepare('SELECT id, name, is_private FROM communities WHERE id = ?').get(msg.roomId);
        if (!room || (room.is_private && user.role !== 'Executive Director' && !db.prepare('SELECT 1 FROM community_members WHERE room_id = ? AND user_id = ?').get(msg.roomId, user.id))) {
          ws.send(JSON.stringify({ type: 'error', error: 'Access denied for this room video call' }));
          return;
        }
        let call = activeRoomCalls.get(msg.roomId);
        const isBrandNewCall = !call || call.participants.size === 0;
        if (isBrandNewCall) {
          call = {
            callId: `call-${crypto.randomUUID().slice(0, 8)}`,
            roomId: room.id,
            roomName: room.name,
            startedBy: user.name || 'Member',
            startedAt: Date.now(),
            participants: new Map()
          };
          activeRoomCalls.set(msg.roomId, call);
        }
        const existingPeers = Array.from(call.participants.values()).filter(p => p.userId !== user.id);
        const selfParticipant = {
          userId: user.id,
          name: user.name || 'Member',
          avatar: user.avatar || (user.name || 'M').slice(0, 2).toUpperCase(),
          role: user.role || 'Member',
          audioEnabled: msg.audioEnabled !== false,
          videoEnabled: msg.videoEnabled !== false,
          screenSharing: false,
          handRaised: false
        };
        call.participants.set(user.id, selfParticipant);
        ws._senCallRoomId = msg.roomId;
        ws._senRoomId = msg.roomId;

        // Send roster of existing peers to newcomer so newcomer initiates WebRTC offers
        ws.send(JSON.stringify({
          type: 'call_roster',
          roomId: msg.roomId,
          callId: call.callId,
          startedAt: call.startedAt,
          peers: existingPeers,
          self: selfParticipant
        }));

        // Notify existing peers in call
        const joinedP = JSON.stringify({
          type: 'call_peer_joined',
          roomId: msg.roomId,
          participant: selfParticipant
        });
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senCallRoomId === msg.roomId) {
            try { c.send(joinedP); } catch (e) {}
          }
        });

        // Broadcast room call banner status to everyone in the room
        broadcastRoomCallStatus(msg.roomId);

        // Log a system notice in chat when a new live call starts
        if (isBrandNewCall) {
          try {
            const msgId = `m-${crypto.randomUUID()}`;
            const modeTxt = msg.videoEnabled === false ? 'voice call' : 'video call';
            const sysText = `📹 ${selfParticipant.name} started a live ${modeTxt} in this room — click "Join Live Call" above to connect.`;
            const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            db.prepare(`
              INSERT INTO messages (id, room_id, user_id, author, text, from_type, time)
              VALUES (?, ?, ?, 'SEN Live Call', ?, 'system', ?)
            `).run(msgId, room.id, user.id, sysText, nowTime);
            const sysPayload = JSON.stringify({
              type: 'new_message',
              roomId: room.id,
              message: { id: msgId, userId: '', author: 'SEN Live Call', text: sysText, from: 'system', time: nowTime }
            });
            wss.clients.forEach(c => {
              if (c.readyState === 1 && c._senRoomId === room.id) {
                try { c.send(sysPayload); } catch (e) {}
              }
            });
          } catch (sysErr) {}
        }
      } else if (msg.type === 'call_signal' && msg.roomId && msg.targetUserId) {
        if (ws._senCallRoomId !== msg.roomId) return;
        const relay = JSON.stringify({
          type: 'call_signal',
          roomId: msg.roomId,
          fromUserId: user.id,
          fromName: user.name || 'Member',
          signalType: msg.signalType,
          payload: msg.payload
        });
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senCallRoomId === msg.roomId && c._senUser && c._senUser.id === msg.targetUserId) {
            try { c.send(relay); } catch (e) {}
          }
        });
      } else if (msg.type === 'call_media_state' && msg.roomId) {
        const call = activeRoomCalls.get(msg.roomId);
        if (call && call.participants.has(user.id)) {
          const p = call.participants.get(user.id);
          if (msg.audioEnabled !== undefined) p.audioEnabled = Boolean(msg.audioEnabled);
          if (msg.videoEnabled !== undefined) p.videoEnabled = Boolean(msg.videoEnabled);
          if (msg.screenSharing !== undefined) p.screenSharing = Boolean(msg.screenSharing);
          if (msg.handRaised !== undefined) p.handRaised = Boolean(msg.handRaised);
          const stateP = JSON.stringify({
            type: 'call_peer_media_state',
            roomId: msg.roomId,
            userId: user.id,
            audioEnabled: p.audioEnabled,
            videoEnabled: p.videoEnabled,
            screenSharing: p.screenSharing,
            handRaised: p.handRaised
          });
          wss.clients.forEach(c => {
            if (c !== ws && c.readyState === 1 && c._senCallRoomId === msg.roomId) {
              try { c.send(stateP); } catch (e) {}
            }
          });
        }
      } else if (msg.type === 'call_reaction' && msg.roomId && msg.emoji) {
        if (ws._senCallRoomId !== msg.roomId) return;
        const reactP = JSON.stringify({
          type: 'call_reaction',
          roomId: msg.roomId,
          userId: user.id,
          userName: user.name || 'Member',
          emoji: String(msg.emoji).slice(0, 8)
        });
        wss.clients.forEach(c => {
          if (c.readyState === 1 && c._senCallRoomId === msg.roomId) {
            try { c.send(reactP); } catch (e) {}
          }
        });
      } else if (msg.type === 'call_leave') {
        const targetCallRoom = msg.roomId || ws._senCallRoomId;
        ws._senCallRoomId = null;
        if (targetCallRoom) {
          const call = activeRoomCalls.get(targetCallRoom);
          if (call) {
            call.participants.delete(user.id);
            const leftP = JSON.stringify({ type: 'call_peer_left', roomId: targetCallRoom, userId: user.id, name: user.name });
            wss.clients.forEach(c => {
              if (c !== ws && c.readyState === 1 && c._senCallRoomId === targetCallRoom) {
                try { c.send(leftP); } catch (e) {}
              }
            });
            if (call.participants.size === 0) activeRoomCalls.delete(targetCallRoom);
            broadcastRoomCallStatus(targetCallRoom);
          }
        }
      } else if (msg.type === 'typing' && msg.roomId && ws._senRoomId === msg.roomId) {
        const tp = JSON.stringify({
          type: 'room_typing',
          roomId: msg.roomId,
          userId: user.id,
          userName: user.name || 'Member',
          isTyping: Boolean(msg.isTyping)
        });
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senRoomId === msg.roomId) {
            try { c.send(tp); } catch (e) {}
          }
        });
      } else if (msg.type === 'meeting_join' && msg.meetingId) {
        ws._senMeetingId = msg.meetingId;
        const joinP = JSON.stringify({
          type: 'meeting_participant_joined',
          meetingId: msg.meetingId,
          participant: {
            id: user.id || `usr-${Date.now()}`,
            name: msg.name || user.name || 'Participant',
            avatar: user.avatar || 'GU',
            role: msg.role || 'Attendee'
          }
        });
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senMeetingId === msg.meetingId) {
            c.send(joinP);
          }
        });
      } else if (msg.type === 'meeting_leave') {
        const targetMeeting = ws._senMeetingId;
        ws._senMeetingId = null;
        if (targetMeeting) {
          const leaveP = JSON.stringify({
            type: 'meeting_participant_left',
            meetingId: targetMeeting,
            participantId: user.id
          });
          wss.clients.forEach(c => {
            if (c !== ws && c.readyState === 1 && c._senMeetingId === targetMeeting) {
              c.send(leaveP);
            }
          });
        }
      } else if (msg.type === 'meeting_chat' || msg.type === 'meeting_reaction' || msg.type === 'meeting_hand_raise' || msg.type === 'meeting_signal') {
        const fwdP = JSON.stringify(msg);
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senMeetingId === (msg.meetingId || ws._senMeetingId)) {
            c.send(fwdP);
          }
        });
      }
    } catch (e) { /* ignore malformed control messages */ }
  });
  ws.on('close', () => {
    const prevRoom = ws._senRoomId;
    const prevCallRoom = ws._senCallRoomId;
    ws._senRoomId = null;
    ws._senCallRoomId = null;
    if (prevCallRoom) {
      const call = activeRoomCalls.get(prevCallRoom);
      if (call) {
        call.participants.delete(user.id);
        const leftP = JSON.stringify({ type: 'call_peer_left', roomId: prevCallRoom, userId: user.id, name: user.name });
        wss.clients.forEach(c => {
          if (c !== ws && c.readyState === 1 && c._senCallRoomId === prevCallRoom) {
            try { c.send(leftP); } catch (e) {}
          }
        });
        if (call.participants.size === 0) activeRoomCalls.delete(prevCallRoom);
        broadcastRoomCallStatus(prevCallRoom);
      }
    }
    if (prevRoom) broadcastRoomPresence(prevRoom);
  });
  ws.on('error', (err) => console.error('WS error:', err.message));
});

server.listen(PORT, () => {
  console.log(`SEN Full-Stack Hub running with SQLite at http://localhost:${PORT}`);
  console.log(`WebSocket real-time chat active on ws://localhost:${PORT}`);
});
