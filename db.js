// db.js - SQLite Database Initialization & Helper for SEN Hub
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'sen.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);

// Enable WAL mode and foreign keys for high performance
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// 1. Create Schema Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    company TEXT,
    category TEXT,
    bio TEXT,
    avatar TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ws_tickets (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS vendors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    company TEXT NOT NULL,
    type TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    photo TEXT,
    activities TEXT,
    pricing TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contracts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vendor_id TEXT,
    vendor_name TEXT,
    value TEXT NOT NULL,
    status TEXT NOT NULL,
    date TEXT,
    sector TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS communities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_private INTEGER DEFAULT 0,
    security_tag TEXT,
    topic TEXT,
    participants TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS community_members (
    room_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    PRIMARY KEY (room_id, user_id),
    FOREIGN KEY (room_id) REFERENCES communities(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    user_id TEXT,
    author TEXT NOT NULL,
    text TEXT NOT NULL,
    from_type TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (room_id) REFERENCES communities(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS rfps (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    sector TEXT NOT NULL,
    budget_ceiling TEXT NOT NULL,
    deadline TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    awarded_bid_id TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS mentor_projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    founder_id TEXT,
    founder_name TEXT NOT NULL,
    founder_role TEXT,
    founder_email TEXT,
    founder_avatar TEXT,
    category TEXT NOT NULL,
    stage TEXT NOT NULL,
    summary TEXT NOT NULL,
    target_market TEXT,
    funding_status TEXT,
    mentorship_needs TEXT,
    deck_url TEXT,
    status TEXT NOT NULL DEFAULT 'seeking_mentor',
    mentor_id TEXT,
    mentor_name TEXT,
    mentor_title TEXT,
    mentor_avatar TEXT,
    mentor_email TEXT,
    progress_pct INTEGER DEFAULT 0,
    health TEXT DEFAULT 'on_track',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS mentor_applications (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    applicant_id TEXT,
    applicant_name TEXT NOT NULL,
    applicant_title TEXT NOT NULL,
    applicant_email TEXT,
    applicant_avatar TEXT,
    expertise TEXT NOT NULL,
    commitment_hours TEXT NOT NULL,
    proposal TEXT NOT NULL,
    linkedin_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES mentor_projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS project_milestones (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    target_date TEXT,
    owner TEXT DEFAULT 'Founder',
    status TEXT NOT NULL DEFAULT 'in_progress',
    completed_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES mentor_projects(id) ON DELETE CASCADE
  );


  CREATE TABLE IF NOT EXISTS calendar_appointments (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    partner_id TEXT,
    partner_name TEXT NOT NULL,
    partner_role TEXT,
    partner_avatar TEXT,
    title TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'partner_sync',
    location TEXT DEFAULT 'Virtual Deal Studio',
    meeting_link TEXT,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'confirmed',
    synced_from_partner INTEGER DEFAULT 0,
    briefing_json TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS project_progress_reports (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    author_id TEXT,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    period TEXT NOT NULL,
    wins TEXT NOT NULL,
    challenges TEXT,
    kpis TEXT,
    mentor_feedback TEXT,
    progress_pct INTEGER DEFAULT 0,
    health TEXT DEFAULT 'on_track',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES mentor_projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS company_registrations (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    company_name TEXT NOT NULL,
    alt_names TEXT,
    registration_type TEXT NOT NULL,
    sector TEXT,
    stated_capital TEXT,
    is_vip INTEGER DEFAULT 0,
    directors TEXT,
    secretary_name TEXT,
    auditor_name TEXT,
    digital_address TEXT,
    principal_activity TEXT,
    status TEXT DEFAULT 'draft',
    certificate_number TEXT,
    tin_number TEXT,
    submission_notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bids (
    id TEXT PRIMARY KEY,
    rfp_id TEXT NOT NULL,
    vendor_id TEXT,
    vendor_name TEXT NOT NULL,
    bid_amount TEXT NOT NULL,
    timeline TEXT NOT NULL,
    proposal TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (rfp_id) REFERENCES rfps(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    category TEXT DEFAULT 'deals',
    is_read INTEGER DEFAULT 0,
    action_tab TEXT DEFAULT 'contracts',
    action_mode TEXT DEFAULT 'kanban',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    tagline TEXT,
    description TEXT,
    whatsapp_number TEXT NOT NULL,
    category TEXT DEFAULT 'General Wares',
    logo TEXT,
    banner TEXT,
    location TEXT DEFAULT 'Accra, Ghana',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    currency TEXT DEFAULT 'GHS',
    category TEXT DEFAULT 'General',
    status TEXT DEFAULT 'in_stock',
    images_json TEXT DEFAULT '[]',
    whatsapp_number TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS video_meetings (
    id TEXT PRIMARY KEY,
    meeting_number TEXT NOT NULL,
    topic TEXT NOT NULL,
    host_id TEXT,
    host_name TEXT NOT NULL,
    passcode TEXT,
    meeting_type TEXT DEFAULT 'instant',
    scheduled_date TEXT,
    start_time TEXT,
    duration_minutes INTEGER DEFAULT 45,
    status TEXT DEFAULT 'scheduled',
    settings_json TEXT,
    notes TEXT,
    recording_url TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS partner_requests (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_role TEXT DEFAULT 'Network Member',
    sender_company TEXT DEFAULT '',
    sender_avatar TEXT DEFAULT '',
    recipient_id TEXT,
    recipient_name TEXT NOT NULL,
    recipient_email TEXT DEFAULT '',
    vendor_id TEXT,
    vendor_name TEXT DEFAULT '',
    vendor_company TEXT DEFAULT '',
    message TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    responded_at TEXT
  );
`);

// Migration: Ensure products table has analytics, stock, flash deal discount, and wholesale/retail market columns
try { db.exec('ALTER TABLE products ADD COLUMN views_count INTEGER DEFAULT 0;'); } catch (e) { }
try { db.exec('ALTER TABLE products ADD COLUMN whatsapp_clicks INTEGER DEFAULT 0;'); } catch (e) { }
try { db.exec('ALTER TABLE products ADD COLUMN discount_pct INTEGER DEFAULT 0;'); } catch (e) { }
try { db.exec('ALTER TABLE products ADD COLUMN stock_qty INTEGER DEFAULT 12;'); } catch (e) { }
try { db.exec("ALTER TABLE products ADD COLUMN market_type TEXT DEFAULT 'retail';"); } catch (e) { }
try { db.exec('ALTER TABLE products ADD COLUMN min_order_qty INTEGER DEFAULT 1;'); } catch (e) { }
try { db.exec('ALTER TABLE products ADD COLUMN wholesale_price REAL DEFAULT 0;'); } catch (e) { }
try { db.exec("ALTER TABLE products ADD COLUMN unit_label TEXT DEFAULT 'unit';"); } catch (e) { }

// Seed dedicated Wholesale Market bulk listings & dual-channel products if none exist yet
try {
  const wholesaleCount = db.prepare("SELECT COUNT(*) as c FROM products WHERE market_type IN ('wholesale', 'both')").get().c;
  if (wholesaleCount === 0) {
    const stores = db.prepare('SELECT id, user_id, whatsapp_number FROM stores ORDER BY rowid ASC').all();
    const s0 = stores[0];
    const s1 = stores[1] || s0;
    if (s0) {
      const insWs = db.prepare(`
        INSERT INTO products (
          id, store_id, user_id, title, description, price, currency, category, status,
          images_json, whatsapp_number, views_count, whatsapp_clicks, discount_pct, stock_qty,
          market_type, min_order_qty, wholesale_price, unit_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', '[]', ?, ?, ?, ?, ?, 'wholesale', ?, ?, ?)
      `);
      const wsSeeds = [
        [
          'prod-ws-shea-25kg', s0.id, s0.user_id,
          'Unrefined Northern Shea Butter — 25kg Export Cartons',
          'Grade-A cold-pressed unrefined Ghanaian shea butter packed in food-safe 25kg export cartons for cosmetic labs, distributors, and supermarkets. Direct cooperative pricing.',
          780, 'GHS', 'Food & Agro', s0.whatsapp_number || '+233245550190', 142, 31, 10, 60,
          10, 620, 'carton'
        ],
        [
          'prod-ws-kente-lot', s1.id, s1.user_id,
          'Bonwire Handwoven Kente Stoles — Boutique Wholesale Lot',
          'Authentic double-weave Bonwire royal Kente stoles curated for bridal boutiques, corporate gifting agencies, and diaspora resellers. Custom color-way batches available.',
          450, 'GHS', 'Fashion & Apparel', s1.whatsapp_number || '+233504128820', 118, 26, 0, 85,
          15, 340, 'set'
        ],
        [
          'prod-ws-solar-pallet', s0.id, s0.user_id,
          'Portable LiFePO4 Solar Power Stations — B2B Reseller Pallet',
          '500Wh commercial-grade solar backup stations with dual AC outlets and fast USB-C PD. Supplied directly to electronics retailers, clinics, and office resellers.',
          1450, 'GHS', 'Tech & Gear', s0.whatsapp_number || '+233245550190', 164, 39, 15, 40,
          10, 1180, 'unit'
        ],
        [
          'prod-ws-baobab-drum', s1.id, s1.user_id,
          'Cold-Pressed Baobab & Moringa Oil — 20L Salon Bulk Drums',
          '100% pure cold-pressed West African botanical oils bottled in sealed 20-liter industrial drums for spas, haircare formulators, and wholesale beauty hubs.',
          610, 'GHS', 'Beauty & Wellness', s1.whatsapp_number || '+233504128820', 96, 19, 0, 35,
          5, 490, 'drum'
        ]
      ];
      wsSeeds.forEach(row => insWs.run(...row));

      // Upgrade 2 existing retail products to 'both' (available in Retail 1+ and Wholesale MOQ 10+)
      const retailProds = db.prepare("SELECT id, price FROM products WHERE market_type = 'retail' ORDER BY rowid ASC LIMIT 2").all();
      retailProds.forEach(rp => {
        const bulkUnit = Math.max(10, Math.round(Number(rp.price || 100) * 0.78));
        db.prepare("UPDATE products SET market_type = 'both', min_order_qty = 10, wholesale_price = ?, unit_label = 'unit' WHERE id = ?")
          .run(bulkUnit, rp.id);
      });
    }
  }
} catch (e) {
  console.error('Wholesale marketplace seed skipped:', e.message);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS product_reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    user_id TEXT,
    reviewer_name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS marketplace_orders (
    id TEXT PRIMARY KEY,
    buyer_id TEXT,
    buyer_name TEXT NOT NULL,
    buyer_phone TEXT DEFAULT '',
    delivery_address TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    currency TEXT DEFAULT 'GHS',
    total_amount REAL NOT NULL,
    items_json TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed realistic Flash Deals, initial views/clicks, and verified starter reviews
try {
  const existingProds = db.prepare('SELECT id, views_count, discount_pct FROM products ORDER BY rowid ASC').all();
  existingProds.forEach((p, idx) => {
    if (!p.views_count) {
      const views = 34 + ((idx * 27) % 140);
      const clicks = 6 + ((idx * 5) % 24);
      const disc = idx < 3 ? (idx === 0 ? 20 : (idx === 1 ? 15 : 25)) : 0;
      const stock = idx % 3 === 0 ? 4 : 15;
      db.prepare('UPDATE products SET views_count = ?, whatsapp_clicks = ?, discount_pct = ?, stock_qty = ? WHERE id = ?')
        .run(views, clicks, disc, stock, p.id);
    }
  });

  const revCount = db.prepare('SELECT COUNT(*) as c FROM product_reviews').get().c;
  if (revCount === 0 && existingProds.length > 0) {
    const insRev = db.prepare('INSERT INTO product_reviews (id, product_id, user_id, reviewer_name, rating, comment) VALUES (?, ?, ?, ?, ?, ?)');
    const sampleReviews = [
      ['rev-seed-1', existingProds[0].id, 'usr-admin', 'Alex Mercer', 5, 'Outstanding craftsmanship and super fast delivery across Accra. Highly recommended SEN verified merchant!'],
      ['rev-seed-2', existingProds[0].id, 'usr-partner', 'Jordan Miles', 5, 'Ordered corporate gift units via WhatsApp — seamless communication and premium packaging.'],
      ['rev-seed-3', existingProds[Math.min(1, existingProds.length - 1)].id, 'usr-guest', 'Nia Carter', 4, 'Great value and authentic quality. Will definitely order again for our Q4 executive summit.'],
      ['rev-seed-4', existingProds[Math.min(2, existingProds.length - 1)].id, 'usr-admin', 'Elena Rostova', 5, 'Responsive seller, transparent pricing, and exact match to the photos.']
    ];
    sampleReviews.forEach(r => insRev.run(...r));
  }
} catch (e) { }

// Migration: Ensure communities table supports private chatroom invite codes and creator tracking
try { db.exec("ALTER TABLE communities ADD COLUMN invite_code TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE communities ADD COLUMN created_by TEXT DEFAULT '';"); } catch (e) { }
try {
  const privRooms = db.prepare("SELECT id, invite_code FROM communities WHERE is_private = 1").all();
  for (const r of privRooms) {
    if (!r.invite_code) {
      const code = 'SEN-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      db.prepare('UPDATE communities SET invite_code = ? WHERE id = ?').run(code, r.id);
    }
  }
} catch (e) { }

// Migration: Ensure vendors table has country column and seed countries for default associates
try { db.exec("ALTER TABLE vendors ADD COLUMN country TEXT DEFAULT 'Ghana';"); } catch (e) { }
try {
  const countryMap = {
    'northline-market': 'Ghana',
    'studio-frame': 'United Kingdom',
    'harbor-table': 'United Arab Emirates',
    'signal-works': 'United States',
    'bright-ledger': 'Ghana'
  };
  for (const [vid, ctry] of Object.entries(countryMap)) {
    db.prepare("UPDATE vendors SET country = ? WHERE id = ? AND (country IS NULL OR country = '' OR country = 'Ghana')").run(ctry, vid);
  }
} catch (e) { }

// Migration: Ensure users table has company, category, and rich profile contact columns
try { db.exec('ALTER TABLE users ADD COLUMN company TEXT;'); } catch (e) { }
try { db.exec('ALTER TABLE users ADD COLUMN category TEXT;'); } catch (e) { }
try { db.exec("ALTER TABLE users ADD COLUMN phone TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE users ADD COLUMN facebook_handle TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE users ADD COLUMN website_links TEXT DEFAULT '[]';"); } catch (e) { }
try { db.exec("ALTER TABLE users ADD COLUMN address TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE users ADD COLUMN theme_prefs_json TEXT DEFAULT '{}';"); } catch (e) { }

// Seed default rich profile contact details for demo accounts if not yet filled
try {
  const adminProfile = db.prepare("SELECT id, phone FROM users WHERE email = 'admin@sen.hub'").get();
  if (adminProfile && !adminProfile.phone) {
    db.prepare(`
      UPDATE users
      SET phone = ?, facebook_handle = ?, website_links = ?, address = ?
      WHERE id = ?
    `).run(
      '+233 24 555 0190',
      '@SENExecutiveHub',
      JSON.stringify([
        { label: 'SEN Official Portal', url: 'https://sen.network' },
        { label: 'Executive Portfolio', url: 'https://sen.network/executive' }
      ]),
      '14 Independence Avenue, Airport City, Accra, Ghana',
      adminProfile.id
    );
  }
  const partnerProfile = db.prepare("SELECT id, phone FROM users WHERE email = 'partner@sen.hub'").get();
  if (partnerProfile && !partnerProfile.phone) {
    db.prepare(`
      UPDATE users
      SET phone = ?, facebook_handle = ?, website_links = ?, address = ?
      WHERE id = ?
    `).run(
      '+233 50 412 8820',
      '@StudioFrameSEN',
      JSON.stringify([
        { label: 'Studio Frame Website', url: 'https://studioframe.example' }
      ]),
      '22 Oxford Street, Osu, Accra, Ghana',
      partnerProfile.id
    );
  }
} catch (e) { }
try { db.exec('ALTER TABLE mentor_projects ADD COLUMN problem_statement TEXT;'); } catch (e) { }
try { db.exec('ALTER TABLE mentor_projects ADD COLUMN solution_statement TEXT;'); } catch (e) { }
try { db.exec('ALTER TABLE mentor_projects ADD COLUMN traction_metric TEXT;'); } catch (e) { }
try { db.exec('ALTER TABLE mentor_projects ADD COLUMN pitch_video_url TEXT;'); } catch (e) { }

// Populate initial pitch details for seed projects if empty
try {
  db.prepare(`
    UPDATE mentor_projects 
    SET problem_statement = ?, solution_statement = ?, traction_metric = ?, pitch_video_url = ?
    WHERE id = ? AND (problem_statement IS NULL OR problem_statement = '')
  `).run(
    'Mid-market manufacturing suppliers and logistics operators face mandatory EU CSRD audit mandates but lack enterprise carbon accounting software tailored to their supply chains.',
    'Automated Scope-3 carbon accounting platform with 1-click ERP connectors (SAP/NetSuite) and pre-certified EU audit export packages.',
    '$36k ARR | 2 Paid Pilots | 140k freight entries processed | 48,000 MT CO2e tracked',
    'https://greenledger.io/pitch-preview',
    'proj-greenledger'
  );
  db.prepare(`
    UPDATE mentor_projects 
    SET problem_statement = ?, solution_statement = ?, traction_metric = ?, pitch_video_url = ?
    WHERE id = ? AND (problem_statement IS NULL OR problem_statement = '')
  `).run(
    'Primary care physicians spend 35% of their working day manually reviewing siloed electronic health records, risking missed contraindications and diagnostic delays.',
    'Zero-latency clinical intelligence assistant that synthesizes cross-specialty labs, patient history, and medication interactions before patient consults.',
    '99.2% clinical benchmark accuracy | 5,000 validated cases | 8 pilot clinic waitlist',
    'https://novahealth.ai/demo-video',
    'proj-novahealth'
  );
  db.prepare(`
    UPDATE mentor_projects 
    SET problem_statement = ?, solution_statement = ?, traction_metric = ?, pitch_video_url = ?
    WHERE id = ? AND (problem_statement IS NULL OR problem_statement = '')
  `).run(
    'Cross-border engineering consortia and global contract networks lose 3-5% in payment escrow delays, dispute arbitration friction, and high bank wire fees.',
    'Decentralized milestone escrow vaults and instant multicurrency settlement rails tied automatically to contract verification checkpoints.',
    '$3.82M monthly volume | 118 active enterprise consortia | 0.4% dispute rate',
    'https://finsignal.io/protocol-walkthrough',
    'proj-finsignal'
  );
  db.prepare(`
    UPDATE mentor_projects 
    SET problem_statement = ?, solution_statement = ?, traction_metric = ?, pitch_video_url = ?
    WHERE id = ? AND (problem_statement IS NULL OR problem_statement = '')
  `).run(
    'Artisan maritime craftsmen and coastal homeware producers have world-class craftsmanship but lack digital marketing channels, fulfillment infrastructure, and wholesale buyer access.',
    'Curated multi-vendor digital commerce marketplace and consolidated eco-fulfillment hub providing direct B2C distribution and corporate gifting access.',
    '16 signed artisan LOIs | 1,840 waitlist subscribers | 54 initial sample SKUs',
    'https://vesselcommerce.co/founder-story',
    'proj-vessel'
  );
} catch (e) { }

// Deleted Communities Archive Table (enables instant undo and restore)
db.exec(`
  CREATE TABLE IF NOT EXISTS deleted_communities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_private INTEGER DEFAULT 0,
    security_tag TEXT,
    topic TEXT,
    participants TEXT,
    messages_json TEXT,
    members_json TEXT,
    deleted_at TEXT DEFAULT (datetime('now'))
  );
`);

// Ensure default core discussion rooms (including nda-deal-studio) are restored if deleted
try {
  const existingNda = db.prepare('SELECT id FROM communities WHERE id = ?').get('nda-deal-studio');
  if (!existingNda) {
    db.prepare(`
      INSERT OR IGNORE INTO communities (id, name, is_private, security_tag, topic, participants, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'nda-deal-studio',
      'NDA Collab: Studio Frame',
      1,
      'Strict NDA',
      'Restricted brand redesign deliverables and confidential IP assets.',
      JSON.stringify(['Jordan Miles', 'Alex Mercer']),
      '2026-11-11 11:37:06'
    );
    db.prepare(`
      INSERT OR IGNORE INTO messages (id, room_id, author, text, from_type, time)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'm8',
      'nda-deal-studio',
      'Jordan Miles (Studio Frame)',
      '🔒 Confidential draft guidelines have been synced. Room access is limited to approved members.',
      'private',
      'Yesterday'
    );
  }
} catch (e) { }

// Convert demo room invitations into identity-bound memberships. Display names alone
// are not an authorization credential because anyone can register with the same name.
const inviteMigration = db.prepare(`
  INSERT OR IGNORE INTO community_members (room_id, user_id)
  SELECT c.id, u.id
  FROM communities c JOIN users u ON
    (c.id = 'exec-boardroom' AND u.email = 'admin@sen.hub') OR
    (c.id = 'nda-deal-studio' AND u.email IN ('admin@sen.hub', 'partner@sen.hub'))
`);

// Password hashing utilities
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password, salt, storedHash) {
  const hash = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// 2. Pre-seed Default Users
const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
if (userCount === 0) {
  const demoPassword = process.env.SEN_DEMO_PASSWORD || 'password123';
  const seedUsers = [
    {
      id: 'usr-admin',
      email: 'admin@sen.hub',
      password: demoPassword,
      name: 'Fafali Kpogli',
      role: 'Executive Director',
      bio: 'Leading SEN Ecosystem strategy & institutional operations.',
      avatar: 'FK'
    },
    {
      id: 'usr-partner',
      email: 'partner@sen.hub',
      password: demoPassword,
      name: 'Jordan Miles',
      role: 'Business Partner',
      bio: 'Studio Frame founder & commercial collaboration lead.',
      avatar: 'JM'
    },
    {
      id: 'usr-guest',
      email: 'guest@sen.hub',
      password: demoPassword,
      name: 'Guest User',
      role: 'Network Member',
      bio: 'Exploring prospective partner services and active pipeline deals.',
      avatar: 'GU'
    }
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, salt, name, role, bio, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedUsers.forEach(u => {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(u.password, salt);
    insertUser.run(u.id, u.email, hash, salt, u.name, u.role, u.bio, u.avatar);
  });
}

// Ensure core demo/executive accounts (including Fafali & Elena) exist on fresh cloud databases
try {
  const seedPwd = process.env.SEN_DEMO_PASSWORD || 'password123';
  const extraAccounts = [
    {
      id: 'usr-fafali-exec',
      email: 'formycandy@gmail.com',
      name: 'Fafali Kpogli',
      role: 'Executive Director',
      company: 'SEN Executive Network',
      category: 'General Business',
      bio: 'Founder & Executive Director of SEN Hub.',
      avatar: 'FK',
      phone: '+233 24 555 0190',
      address: 'Airport City, Accra, Ghana'
    },
    {
      id: 'usr-1794398302348',
      email: 'elena@sen.hub',
      name: 'Elena Rostova',
      role: 'Institutional Investor',
      company: 'Vanguard SEN Capital',
      category: 'Finance',
      bio: 'Managing Partner at Vanguard SEN Capital backing high-growth B2B ventures.',
      avatar: 'ER',
      phone: '+44 20 7946 0821',
      address: 'London / Accra'
    }
  ];
  for (const acc of extraAccounts) {
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(acc.email);
    if (!exists) {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(seedPwd, salt);
      db.prepare(`
        INSERT INTO users (id, email, password_hash, salt, name, role, company, category, bio, avatar, phone, address)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(acc.id, acc.email, hash, salt, acc.name, acc.role, acc.company, acc.category, acc.bio, acc.avatar, acc.phone, acc.address);
    }
  }
} catch (e) {
  console.error('Extra account seed skipped:', e.message);
}

// Default demo credentials maintenance: ensure standard demo accounts and personal account always resolve to password123
const defaultDemoPassword = process.env.SEN_DEMO_PASSWORD || 'password123';
const demoEmails = ['admin@sen.hub', 'partner@sen.hub', 'guest@sen.hub', 'formycandy@gmail.com', 'elena@sen.hub', 'student@sen.hub', 'ama.student@sen.hub'];
if (process.env.NODE_ENV !== 'production') {
  for (const email of demoEmails) {
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (user) {
      const salt = crypto.randomBytes(16).toString('hex');
      db.prepare('UPDATE users SET salt = ?, password_hash = ? WHERE id = ?').run(salt, hashPassword(defaultDemoPassword, salt), user.id);
    }
  }
}

// 3. Pre-seed Vendors
const vendorCount = db.prepare('SELECT count(*) as count FROM vendors').get().count;
if (vendorCount === 0) {
  const seedVendors = [
    {
      id: "northline-market",
      name: "Amina Blake",
      company: "Northline Market",
      type: "Retail",
      phone: "(555) 014-1022",
      email: "amina@northline.example",
      photo: "AB",
      activities: JSON.stringify(["Pop-up retail planning", "Product sourcing", "In-store promotion support"]),
      pricing: JSON.stringify([{ label: "Retail consult", amount: "$250" }, { label: "Campaign setup", amount: "$650" }])
    },
    {
      id: "studio-frame",
      name: "Jordan Miles",
      company: "Studio Frame",
      type: "Creative Services",
      phone: "(555) 014-1188",
      email: "jordan@studioframe.example",
      photo: "JM",
      activities: JSON.stringify(["Brand identity design", "Campaign art direction", "Social asset systems"]),
      pricing: JSON.stringify([{ label: "Logo refresh", amount: "$800" }, { label: "Campaign kit", amount: "$1,500" }])
    },
    {
      id: "harbor-table",
      name: "Priya Shah",
      company: "Harbor Table",
      type: "Hospitality",
      phone: "(555) 014-2091",
      email: "priya@harbortable.example",
      photo: "PS",
      activities: JSON.stringify(["Event hosting", "Menu partnerships", "Guest experience planning"]),
      pricing: JSON.stringify([{ label: "Private tasting", amount: "$120" }, { label: "Event package", amount: "$2,000" }])
    },
    {
      id: "signal-works",
      name: "Mateo Cruz",
      company: "Signal Works",
      type: "Technology",
      phone: "(555) 014-3130",
      email: "mateo@signalworks.example",
      photo: "MC",
      activities: JSON.stringify(["Website setup", "Business automation", "Analytics dashboards"]),
      pricing: JSON.stringify([{ label: "Site audit", amount: "$300" }, { label: "Automation build", amount: "$1,200" }])
    },
    {
      id: "bright-ledger",
      name: "Nia Carter",
      company: "Bright Ledger",
      type: "Finance",
      phone: "(555) 014-4498",
      email: "nia@brightledger.example",
      photo: "NC",
      activities: JSON.stringify(["Bookkeeping", "Invoice review", "Monthly financial reporting"]),
      pricing: JSON.stringify([{ label: "Monthly books", amount: "$450" }, { label: "Finance review", amount: "$275" }])
    }
  ];

  const insertVendor = db.prepare(`
    INSERT INTO vendors (id, name, company, type, phone, email, photo, activities, pricing)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedVendors.forEach(v => {
    insertVendor.run(v.id, v.name, v.company, v.type, v.phone, v.email, v.photo, v.activities, v.pricing);
  });
  console.log('Pre-seeded default vendor directory');
}

// 4. Pre-seed Contracts
const contractCount = db.prepare('SELECT count(*) as count FROM contracts').get().count;
if (contractCount === 0) {
  const seedContracts = [
    { id: "c1", title: "Enterprise Network SLA", vendor_id: "signal-works", vendor_name: "Signal Works", value: "$12,400", status: "active", date: "Renews Oct 2026", sector: "Technology" },
    { id: "c2", title: "Brand Identity Asset Kit", vendor_id: "studio-frame", vendor_name: "Studio Frame", value: "$4,500", status: "active", date: "Signed Aug 2026", sector: "Creative Services" },
    { id: "c3", title: "Pop-up Retail Logistics Scope", vendor_id: "northline-market", vendor_name: "Northline Market", value: "$6,250", status: "review", date: "Under Review", sector: "Retail" },
    { id: "c4", title: "Catering & Event Retainer", vendor_id: "harbor-table", vendor_name: "Harbor Table", value: "$5,300", status: "draft", date: "Drafting", sector: "Hospitality" }
  ];

  const insertContract = db.prepare(`
    INSERT INTO contracts (id, title, vendor_id, vendor_name, value, status, date, sector)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedContracts.forEach(c => {
    insertContract.run(c.id, c.title, c.vendor_id, c.vendor_name, c.value, c.status, c.date, c.sector);
  });
  console.log('Pre-seeded default contracts pipeline');
}

// 5. Pre-seed Communities & Messages
const communityCount = db.prepare('SELECT count(*) as count FROM communities').get().count;
if (communityCount === 0) {
  const seedCommunities = [
    {
      id: "launch-planning",
      name: "Launch Planning",
      is_private: 0,
      security_tag: "Public",
      topic: "Coordinate timelines, announcements, and rollout updates.",
      participants: JSON.stringify(["All Network Partners"]),
      messages: [
        { id: "m1", author: "SEN Mod", text: "Welcome to Launch Planning. Share all deployment dates and blockers here.", from_type: "community", time: "9:00 AM" },
        { id: "m2", author: "Alex Mercer", text: "Can we confirm the brand assets before the next vendor call?", from_type: "user", time: "9:15 AM" },
        { id: "m3", author: "Studio Frame", text: "Yes! All brand kit assets and color swatches are uploaded.", from_type: "community", time: "9:18 AM" }
      ]
    },
    {
      id: "vendor-questions",
      name: "Vendor Q&A Hub",
      is_private: 0,
      security_tag: "Public",
      topic: "Ask vendors about availability, pricing packages, and SLAs.",
      participants: JSON.stringify(["All Network Partners"]),
      messages: [
        { id: "m4", author: "SEN Mod", text: "Use this space for cross-vendor coordination and inquiries.", from_type: "community", time: "Yesterday" }
      ]
    },
    {
      id: "exec-boardroom",
      name: "Executive Boardroom",
      is_private: 1,
      security_tag: "Boardroom Executive",
      topic: "Confidential Q3 financial milestones and partner equity review.",
      participants: JSON.stringify(["Amina Blake", "Mateo Cruz", "Nia Carter", "Alex Mercer"]),
      messages: [
        { id: "m5", author: "Nia Carter (Bright Ledger)", text: "🔒 Welcome to the private discussion pane. Q3 financial projections are ready for review.", from_type: "private", time: "10:30 AM" },
        { id: "m6", author: "Alex Mercer", text: "Reviewed the numbers. The commercial margin looks strong.", from_type: "user", time: "10:45 AM" },
        { id: "m7", author: "Mateo Cruz (Signal Works)", text: "Agreed. Our infrastructure expansion budget aligns with this.", from_type: "private", time: "11:00 AM" }
      ]
    },
    {
      id: "nda-deal-studio",
      name: "NDA Collab: Studio Frame",
      is_private: 1,
      security_tag: "Strict NDA",
      topic: "Restricted brand redesign deliverables and confidential IP assets.",
      participants: JSON.stringify(["Jordan Miles", "Alex Mercer"]),
      messages: [
        { id: "m8", author: "Jordan Miles (Studio Frame)", text: "🔒 Confidential draft guidelines have been synced. Room access is limited to approved members.", from_type: "private", time: "Yesterday" }
      ]
    }
  ];

  const insertComm = db.prepare(`
    INSERT INTO communities (id, name, is_private, security_tag, topic, participants)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMsg = db.prepare(`
    INSERT INTO messages (id, room_id, author, text, from_type, time)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  seedCommunities.forEach(comm => {
    insertComm.run(comm.id, comm.name, comm.is_private, comm.security_tag, comm.topic, comm.participants);
    comm.messages.forEach(m => {
      insertMsg.run(m.id, comm.id, m.author, m.text, m.from_type, m.time);
    });
  });
  console.log('Pre-seeded default communities and discussion messages');
}

inviteMigration.run();

// 6. Pre-seed Contract Bidding & RFPs
const rfpCount = db.prepare('SELECT count(*) as count FROM rfps').get().count;
if (rfpCount === 0) {
  const seedRfps = [
    {
      id: "rfp-1",
      title: "Q4 Flagship Retail Pop-up Buildout",
      sector: "Retail",
      budget_ceiling: "$16,500",
      deadline: "Nov 30, 2026",
      description: "Design, fabricate, and install turnkey experiential display pods and eco-fixtures for a multi-brand pop-up corridor.",
      status: "open",
      bids: [
        {
          id: "bid-101",
          vendor_id: "northline-market",
          vendor_name: "Northline Market (Amina Blake)",
          bid_amount: "$15,200",
          timeline: "2.5 Weeks",
          proposal: "Turnkey modular eco-friendly wood fixtures, rapid deployment rigging, and full storefront staging.",
          status: "submitted"
        },
        {
          id: "bid-102",
          vendor_id: "studio-frame",
          vendor_name: "Studio Frame (Jordan Miles)",
          bid_amount: "$16,000",
          timeline: "3 Weeks",
          proposal: "High-visibility retail architectural branding, lighting fixtures, and integrated signage installation.",
          status: "submitted"
        }
      ]
    },
    {
      id: "rfp-2",
      title: "Brand Narrative & Interactive Asset Refresh",
      sector: "Creative Services",
      budget_ceiling: "$7,500",
      deadline: "Dec 15, 2026",
      description: "Comprehensive brand guideline expansion, video bumper kit, social tokens, and interactive investor deck templates.",
      status: "open",
      bids: [
        {
          id: "bid-201",
          vendor_id: "studio-frame",
          vendor_name: "Studio Frame (Jordan Miles)",
          bid_amount: "$6,800",
          timeline: "14 Days",
          proposal: "Complete brand design system refresh with Figma token sync, motion bumper assets, and guidelines export.",
          status: "shortlisted"
        }
      ]
    },
    {
      id: "rfp-3",
      title: "Automated Partner Invoicing & Revenue Analytics Engine",
      sector: "Technology",
      budget_ceiling: "$12,000",
      deadline: "Dec 05, 2026",
      description: "Develop serverless integration connecting payment gateways, accounting reconciliation, and real-time partner revenue ledger.",
      status: "open",
      bids: [
        {
          id: "bid-301",
          vendor_id: "signal-works",
          vendor_name: "Signal Works (Mateo Cruz)",
          bid_amount: "$11,400",
          timeline: "18 Days",
          proposal: "Node.js + SQLite event-driven microservice with webhook pipeline, automated ledger generation, and audit logging.",
          status: "submitted"
        }
      ]
    }
  ];

  const insertRfp = db.prepare(`
    INSERT INTO rfps (id, title, sector, budget_ceiling, deadline, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertBid = db.prepare(`
    INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedRfps.forEach(rfp => {
    insertRfp.run(rfp.id, rfp.title, rfp.sector, rfp.budget_ceiling, rfp.deadline, rfp.description, rfp.status);
    (rfp.bids || []).forEach(b => {
      insertBid.run(b.id, rfp.id, b.vendor_id, b.vendor_name, b.bid_amount, b.timeline, b.proposal, b.status);
    });
  });
  console.log('Pre-seeded default RFPs and competitive vendor bids');
}

// 7. Pre-seed Mentor Match Projects & Progress Tracking
const projectCount = db.prepare('SELECT count(*) as count FROM mentor_projects').get().count;
if (projectCount === 0) {
  const seedProjects = [
    {
      id: "proj-greenledger",
      title: "GreenLedger ESG Compliance",
      founder_id: "usr-maya",
      founder_name: "Maya Lin",
      founder_role: "Founder & CEO",
      founder_email: "maya@greenledger.io",
      founder_avatar: "ML",
      category: "ClimateTech & ESG",
      stage: "Early Traction",
      summary: "Automated Scope-3 carbon accounting and CSRD compliance reporting platform for mid-market suppliers and logistics operators.",
      target_market: "Mid-market manufacturing & European B2B logistics",
      funding_status: "Seed Stage ($400k Raised)",
      mentorship_needs: "Enterprise B2B Pricing, Regulatory Audit Readiness, Design System UX for Carbon Dashboards",
      deck_url: "https://greenledger.io/deck",
      status: "mentorship_active",
      mentor_id: "elena-rostova",
      mentor_name: "Elena Rostova",
      mentor_title: "Principal Creative Director, Studio Frame",
      mentor_avatar: "ER",
      mentor_email: "elena@studioframe.design",
      progress_pct: 72,
      health: "on_track",
      milestones: [
        { id: "m-gl-1", title: "Finalize CSRD Audit Template Generator", description: "Standardize compliant export reports for EU corporate buyers", target_date: "Oct 15, 2026", owner: "Founder", status: "completed" },
        { id: "m-gl-2", title: "Ship Automated ERP Integration (SAP / NetSuite)", description: "Direct API connector to ingest supply chain freight manifests", target_date: "Nov 05, 2026", owner: "Founder", status: "completed" },
        { id: "m-gl-3", title: "Pilot with 5 Mid-Market Supply Chain Vendors", description: "Live proof-of-concept testing with SEN logistics network members", target_date: "Dec 10, 2026", owner: "Co-Deliverable", status: "in_progress" },
        { id: "m-gl-4", title: "Close Seed Round Capital ($1.2M Target)", description: "Finalize term sheets with Climate Capital syndicate", target_date: "Jan 30, 2027", owner: "Founder", status: "todo" }
      ],
      reports: [
        {
          id: "rep-gl-1",
          author_name: "Maya Lin",
          author_role: "Founder",
          period: "Sprint 4 (Nov 15, 2026)",
          wins: "Closed 2 paid pilot agreements ($18k ARR each). ERP data connector processed 140,000 shipment entries without lag.",
          challenges: "Enterprise customers requesting custom SOC-2 reports before enabling live API keys.",
          kpis: "Active Suppliers: 12 (+4), Carbon Scopes Tracked: 48,000 MT, ARR: $36,000",
          mentor_feedback: "Elena advised streamlining the onboarding wizard into 3 steps instead of 7, and offered introductions to two SOC-2 fast-track auditors.",
          progress_pct: 65,
          health: "on_track"
        },
        {
          id: "rep-gl-2",
          author_name: "Elena Rostova",
          author_role: "Mentor",
          period: "Sprint 5 Bi-Weekly Review (Nov 24, 2026)",
          wins: "Redesigned carbon audit dashboard UI completed. Great user feedback on new export clarity.",
          challenges: "Need to tighten sales conversion funnel and prioritize enterprise security FAQ deck.",
          kpis: "Pipeline Value: $140,000, Customer NPS: 88, Pilot Retention: 100%",
          mentor_feedback: "Focus next sprint entirely on getting the remaining 3 pilots live before pitching the VC syndicate.",
          progress_pct: 72,
          health: "on_track"
        }
      ],
      applications: [
        {
          id: "app-gl-1",
          applicant_id: "marcus-thorne",
          applicant_name: "Marcus Thorne",
          applicant_title: "Head of Retail Operations, Northline Market",
          applicant_email: "marcus@northlinemarket.com",
          applicant_avatar: "MT",
          expertise: "Sustainable Supply Chains, Physical Distribution, Vendor Partnerships",
          commitment_hours: "2 hours / week",
          proposal: "Happy to advise on supplier onboarding friction and test GreenLedger with our 60+ artisan suppliers at Northline.",
          linkedin_url: "https://linkedin.com/in/marcus-thorne-retail",
          status: "pending"
        }
      ]
    },
    {
      id: "proj-novahealth",
      title: "NovaHealth AI Diagnostics",
      founder_id: "usr-tariq",
      founder_name: "Dr. Tariq Vance",
      founder_role: "Chief Medical Officer & Founder",
      founder_email: "tariq@novahealth.ai",
      founder_avatar: "TV",
      category: "HealthTech & AI",
      stage: "Prototype / MVP",
      summary: "LLM-driven preventative clinical assistant that cross-analyzes patient histories, lab markers, and drug-drug interactions before consults.",
      target_market: "Outpatient primary care clinics & telemedicine providers",
      funding_status: "Pre-Seed ($150k Grants)",
      mentorship_needs: "HIPAA Security Certification, Hospital Procurement Cycles, B2B Tiered SaaS Pricing Matrix",
      deck_url: "https://novahealth.ai/deck",
      status: "seeking_mentor",
      mentor_id: null,
      mentor_name: null,
      mentor_title: null,
      mentor_avatar: null,
      mentor_email: null,
      progress_pct: 35,
      health: "needs_attention",
      milestones: [
        { id: "m-nh-1", title: "Complete Clinical Diagnostic Benchmark (99.2% Accuracy)", description: "Validated against 5,000 anonymized clinical case files", target_date: "Oct 28, 2026", owner: "Founder", status: "completed" },
        { id: "m-nh-2", title: "HIPAA & SOC-2 Type 1 Infrastructure Audit", description: "Implement zero-knowledge encryption on medical record ingest", target_date: "Dec 15, 2026", owner: "Founder", status: "in_progress" },
        { id: "m-nh-3", title: "Launch Clinic Beta Pilot (3 Practices)", description: "Live clinician workflow deployment and usability evaluation", target_date: "Jan 20, 2027", owner: "Founder", status: "todo" }
      ],
      reports: [
        {
          id: "rep-nh-1",
          author_name: "Dr. Tariq Vance",
          author_role: "Founder",
          period: "Alpha Milestone Review (Nov 18, 2026)",
          wins: "Diagnostic prompt model achieved 99.2% concordance with board-certified physicians. Response latency under 800ms.",
          challenges: "Need veteran guidance on hospital IT security questionnaires and legal indemnification clauses.",
          kpis: "Test Cases Evaluated: 5,000, Latency: 780ms, Pilot Waitlist: 8 Clinics",
          mentor_feedback: "Seeking an experienced healthtech operator or hospital sales director to join as lead mentor.",
          progress_pct: 35,
          health: "needs_attention"
        }
      ],
      applications: [
        {
          id: "app-nh-1",
          applicant_id: "dr-chen",
          applicant_name: "Dr. Sarah Chen",
          applicant_title: "HealthTech Venture Partner, ex-Verily Clinical Lead",
          applicant_email: "sarah.chen@healthvc.partners",
          applicant_avatar: "SC",
          expertise: "Clinical Informatics, FDA & HIPAA Regulatory Approvals, Provider Sales",
          commitment_hours: "3 hours / month + Bi-weekly sync",
          proposal: "I've guided 4 digital health startups through hospital security procurement and can help structure your institutional pilots.",
          linkedin_url: "https://linkedin.com/in/sarah-chen-health",
          status: "pending"
        },
        {
          id: "app-nh-2",
          applicant_id: "david-oc",
          applicant_name: "David O'Connor",
          applicant_title: "VP of Enterprise Health Sales, MedScale",
          applicant_email: "david.oc@medscale.net",
          applicant_avatar: "DO",
          expertise: "Health System RFP Bidding, Enterprise SaaS Contracts, EHR Integration",
          commitment_hours: "2 hours / week",
          proposal: "Can assist in developing your pricing tiers and introduce NovaHealth directly to 3 regional health system CIOs.",
          linkedin_url: "https://linkedin.com/in/david-oconnor-med",
          status: "pending"
        }
      ]
    },
    {
      id: "proj-finsignal",
      title: "FinSignal Escrow Rails",
      founder_id: "usr-liam",
      founder_name: "Liam Koster",
      founder_role: "Co-Founder & CTO",
      founder_email: "liam@finsignal.io",
      founder_avatar: "LK",
      category: "Fintech & Web3",
      stage: "Scaling & Growth",
      summary: "Smart contract milestone escrow protocol and instant cross-border settlement rails for multinational contractor consortia.",
      target_market: "Enterprise consortia, freelance networks & cross-border IT agencies",
      funding_status: "Series A ($3.5M Closed)",
      mentorship_needs: "Commercial Banking Partnership, Escrow Dispute Shield Policies, Enterprise Consortia Onboarding",
      deck_url: "https://finsignal.io/architecture",
      status: "mentorship_active",
      mentor_id: "alex-rivera",
      mentor_name: "Alex Rivera",
      mentor_title: "Founder & Executive Director, SEN Collective",
      mentor_avatar: "AR",
      mentor_email: "alex.rivera@sen.network",
      progress_pct: 85,
      health: "on_track",
      milestones: [
        { id: "m-fs-1", title: "Deploy Multi-Currency Escrow Vaults", description: "Audited smart contracts deployed on Ethereum & Base L2", target_date: "Sep 20, 2026", owner: "Founder", status: "completed" },
        { id: "m-fs-2", title: "SOC-2 Type 2 Attestation & Penetration Test", description: "Zero high-severity findings from Trail of Bits security audit", target_date: "Oct 30, 2026", owner: "Founder", status: "completed" },
        { id: "m-fs-3", title: "Integrate SEN Network RFP Auto-Escrow Trigger", description: "Automatic funding of escrow upon commercial RFP bid award", target_date: "Dec 01, 2026", owner: "Co-Deliverable", status: "in_progress" },
        { id: "m-fs-4", title: "$5M Monthly Processed Volume Milestone", description: "Scale liquidity pools to support 100+ parallel corporate agreements", target_date: "Jan 15, 2027", owner: "Co-Deliverable", status: "in_progress" }
      ],
      reports: [
        {
          id: "rep-fs-1",
          author_name: "Liam Koster",
          author_role: "Founder",
          period: "Q4 Sprint 6 Review (Nov 20, 2026)",
          wins: "Total Escrow Volume surpassed $3.8M. Zero dispute arbitration failures across 240 processed contractor milestones.",
          challenges: "Optimizing fiat off-ramp fees for Latin American and Southeast Asian engineering contractors.",
          kpis: "Monthly Volume: $3.82M (+34%), Active Contracts: 118, Dispute Rate: 0.4%",
          mentor_feedback: "Alex connected FinSignal to Tier-1 correspondent banking partner in London, saving 120bps on cross-border FX fees.",
          progress_pct: 85,
          health: "on_track"
        }
      ],
      applications: []
    },
    {
      id: "proj-vessel",
      title: "Vessel Coastal Commerce",
      founder_id: "usr-kira",
      founder_name: "Kira Sutherland",
      founder_role: "Founder & Creative Director",
      founder_email: "kira@vesselcommerce.co",
      founder_avatar: "KS",
      category: "Retail & D2C",
      stage: "Ideation & Concept",
      summary: "Curated direct-to-consumer digital marketplace connecting independent coastal artisans, maritime craftsmen, and sustainable homeware producers.",
      target_market: "Conscious coastal consumers & boutique interior designers",
      funding_status: "Bootstrapped ($35k Founder Capital)",
      mentorship_needs: "Inventory Logistics, Maker Acquisition Strategy, Packaging & Sustainability Audits",
      deck_url: "https://vesselcommerce.co/brand-deck",
      status: "seeking_mentor",
      mentor_id: null,
      mentor_name: null,
      mentor_title: null,
      mentor_avatar: null,
      mentor_email: null,
      progress_pct: 20,
      health: "on_track",
      milestones: [
        { id: "m-vc-1", title: "Curate Initial 25 Founding Coastal Artisan Brands", description: "Confirm letters of intent with ceramicists, textile makers, and woodworkers", target_date: "Dec 12, 2026", owner: "Founder", status: "in_progress" },
        { id: "m-vc-2", title: "Build Headless Shopify & Stripe Express Storefront", description: "Custom editorial digital catalog and multi-vendor payout split engine", target_date: "Jan 15, 2027", owner: "Founder", status: "todo" },
        { id: "m-vc-3", title: "Secure Warehousing & Consolidated Eco-Packaging Partner", description: "Zero-plastic fulfillment hub for regional coastal distribution", target_date: "Feb 28, 2027", owner: "Founder", status: "todo" }
      ],
      reports: [
        {
          id: "rep-vc-1",
          author_name: "Kira Sutherland",
          author_role: "Founder",
          period: "Concept Validation (Nov 10, 2026)",
          wins: "16 artisan makers signed pre-launch partnership agreements. Instagram waitlist reached 1,800 organic followers.",
          challenges: "Determining whether to use dropshipping vs centralized micro-fulfillment to maintain packaging quality.",
          kpis: "Artisan LOIs: 16 / 25, Waitlist: 1,840, Sample SKUs: 54",
          mentor_feedback: "Seeking mentorship from an experienced retail/e-commerce operator to finalize logistics strategy.",
          progress_pct: 20,
          health: "on_track"
        }
      ],
      applications: [
        {
          id: "app-vc-1",
          applicant_id: "julian-hayes",
          applicant_name: "Chef Julian Hayes",
          applicant_title: "Executive Chef & Founder, Harbor Table",
          applicant_email: "julian@harbortable.co",
          applicant_avatar: "JH",
          expertise: "Boutique Sourcing, Hospitality Retail, Coastal Purveyor Networks",
          commitment_hours: "2 hours / week",
          proposal: "We source from dozens of coastal producers and have extensive experience in high-end culinary & pantry merchandising.",
          linkedin_url: "https://linkedin.com/in/chef-julian-hayes",
          status: "pending"
        }
      ]
    }
  ];

  const insertProj = db.prepare(`
    INSERT INTO mentor_projects (
      id, title, founder_id, founder_name, founder_role, founder_email, founder_avatar,
      category, stage, summary, target_market, funding_status, mentorship_needs, deck_url,
      status, mentor_id, mentor_name, mentor_title, mentor_avatar, mentor_email, progress_pct, health
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertApp = db.prepare(`
    INSERT INTO mentor_applications (
      id, project_id, applicant_id, applicant_name, applicant_title, applicant_email, applicant_avatar,
      expertise, commitment_hours, proposal, linkedin_url, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMilestone = db.prepare(`
    INSERT INTO project_milestones (
      id, project_id, title, description, target_date, owner, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertReport = db.prepare(`
    INSERT INTO project_progress_reports (
      id, project_id, author_id, author_name, author_role, period, wins, challenges, kpis, mentor_feedback, progress_pct, health
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedProjects.forEach(p => {
    insertProj.run(
      p.id, p.title, p.founder_id, p.founder_name, p.founder_role, p.founder_email, p.founder_avatar,
      p.category, p.stage, p.summary, p.target_market, p.funding_status, p.mentorship_needs, p.deck_url,
      p.status, p.mentor_id, p.mentor_name, p.mentor_title, p.mentor_avatar, p.mentor_email, p.progress_pct, p.health
    );

    (p.milestones || []).forEach(m => {
      insertMilestone.run(m.id, p.id, m.title, m.description, m.target_date, m.owner, m.status);
    });

    (p.reports || []).forEach(r => {
      insertReport.run(r.id, p.id, p.founder_id, r.author_name, r.author_role, r.period, r.wins, r.challenges, r.kpis, r.mentor_feedback, r.progress_pct, r.health);
    });

    (p.applications || []).forEach(a => {
      insertApp.run(a.id, p.id, a.applicant_id, a.applicant_name, a.applicant_title, a.applicant_email, a.applicant_avatar, a.expertise, a.commitment_hours, a.proposal, a.linkedin_url, a.status);
    });
  });

  console.log("Seeded 4 Mentor Match projects with milestones, reports, and applications!");
}

// 8. Pre-seed Business Calendar Appointments & Partner Syncs
const appointmentCount = db.prepare('SELECT count(*) as count FROM calendar_appointments').get().count;
if (appointmentCount === 0) {
  const seedAppointments = [
    {
      id: "apt-1",
      user_id: "usr-admin",
      partner_id: "studio-frame",
      partner_name: "Elena Rostova",
      partner_role: "Principal Creative Director, Studio Frame",
      partner_avatar: "ER",
      title: "Partner Kickoff & Ecosystem Onboarding Sync",
      appointment_date: "2026-11-26",
      start_time: "10:00 AM",
      end_time: "10:45 AM",
      type: "partner_sync",
      location: "Virtual Deal Studio (Room #3)",
      meeting_link: "https://sen.network/meet/elena-sync",
      notes: "Review Q4 brand identity guidelines, component tokens sync CLI, and priority client review portal milestones.",
      status: "confirmed",
      synced_from_partner: 1
    },
    {
      id: "apt-2",
      user_id: "usr-admin",
      partner_id: "sen-collective",
      partner_name: "Alex Rivera",
      partner_role: "Founder & Executive Director, SEN",
      partner_avatar: "AR",
      title: "Q4 Commercial RFP Allocation & Consortium Bidding Review",
      appointment_date: "2026-11-27",
      start_time: "02:00 PM",
      end_time: "03:00 PM",
      type: "rfp_review",
      location: "Metro Center Financial District, Suite 1200",
      meeting_link: "https://sen.network/meet/executive-board",
      notes: "Evaluate submitted bids for the $16,500 retail buildout and finalize contractor legal escrow protection.",
      status: "confirmed",
      synced_from_partner: 0
    },
    {
      id: "apt-3",
      user_id: "usr-admin",
      partner_id: "northline-market",
      partner_name: "Marcus Thorne",
      partner_role: "Head of Retail Operations, Northline",
      partner_avatar: "MT",
      title: "Turnkey Pop-Up Space Logistics & Artisan Merchandising Briefing",
      appointment_date: "2026-11-29",
      start_time: "11:30 AM",
      end_time: "12:15 PM",
      type: "partner_sync",
      location: "West Market Commons Shed 3 / Hybrid Zoom",
      meeting_link: "https://sen.network/meet/northline-sync",
      notes: "Review POS hardware setup, weekend vendor schedule, and artisan maker revenue split arrangements.",
      status: "confirmed",
      synced_from_partner: 1
    },
    {
      id: "apt-4",
      user_id: "usr-admin",
      partner_id: "finsignal",
      partner_name: "Liam Koster",
      partner_role: "Co-Founder & CTO, FinSignal Escrow",
      partner_avatar: "LK",
      title: "Escrow Smart Payout & Milestone Dispute Shield Checkpoint",
      appointment_date: "2026-12-02",
      start_time: "03:30 PM",
      end_time: "04:15 PM",
      type: "escrow_closing",
      location: "Virtual Deal Studio",
      meeting_link: "https://sen.network/meet/finsignal-escrow",
      notes: "Verify multi-sig cryptographic approvals for $38,000 contractor milestone payout.",
      status: "confirmed",
      synced_from_partner: 0
    },
    {
      id: "apt-5",
      user_id: "usr-admin",
      partner_id: "harbor-table",
      partner_name: "Chef Julian Hayes",
      partner_role: "Executive Chef & Founder, Harbor Table",
      partner_avatar: "JH",
      title: "Private Dining & Corporate Retainer Hospitality Strategy",
      appointment_date: "2026-12-05",
      start_time: "01:00 PM",
      end_time: "02:00 PM",
      type: "partner_sync",
      location: "Pier 4 Harbor Promenade, Waterfront",
      meeting_link: "https://sen.network/meet/harbor-table-sync",
      notes: "Finalize bespoke culinary packages for corporate delegates and confirm Michelin-selected tasting options.",
      status: "confirmed",
      synced_from_partner: 1
    }
  ];

  const insertApt = db.prepare(`
    INSERT INTO calendar_appointments (
      id, user_id, partner_id, partner_name, partner_role, partner_avatar,
      title, appointment_date, start_time, end_time, type, location, meeting_link,
      notes, status, synced_from_partner
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedAppointments.forEach(a => {
    insertApt.run(
      a.id, a.user_id, a.partner_id, a.partner_name, a.partner_role, a.partner_avatar,
      a.title, a.appointment_date, a.start_time, a.end_time, a.type, a.location, a.meeting_link,
      a.notes, a.status, a.synced_from_partner
    );
  });

  console.log("Seeded 5 Business Calendar appointments with partner syncs!");
}

// 8b. Pre-seed Video Meetings (SEN Meet / Zoom Replica)
const videoMeetingCount = db.prepare('SELECT count(*) as count FROM video_meetings').get().count;
if (videoMeetingCount === 0) {
  const seedVideoMeetings = [
    {
      id: "meet-exec-board",
      meeting_number: "849 2039 1102",
      topic: "Executive Boardroom: Q3 Financial & Equity Milestones",
      host_id: "usr-admin",
      host_name: "Alex Rivera (Host)",
      passcode: "492018",
      meeting_type: "scheduled",
      scheduled_date: "2026-11-30",
      start_time: "10:30 AM",
      duration_minutes: 60,
      status: "scheduled",
      settings_json: JSON.stringify({ waitingRoom: true, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true }),
      notes: "Confidential review of Q3 balance sheets, escrow milestone release authorizations, and partner equity expansion."
    },
    {
      id: "meet-elena-sync",
      meeting_number: "912 4051 8831",
      topic: "Studio Frame: Brand Guidelines & Design Tokens Sync",
      host_id: "usr-admin",
      host_name: "Elena Rostova",
      passcode: "882190",
      meeting_type: "scheduled",
      scheduled_date: "2026-12-01",
      start_time: "02:00 PM",
      duration_minutes: 45,
      status: "scheduled",
      settings_json: JSON.stringify({ waitingRoom: false, allowShareScreen: true, muteOnEntry: true, hostVideo: true, participantVideo: true }),
      notes: "Walkthrough of design tokens CSS export, brand color palettes, and component library documentation."
    },
    {
      id: "meet-finsignal-escrow",
      meeting_number: "721 9904 3144",
      topic: "FinSignal: Smart Escrow Dispute Shield & Payout Rails",
      host_id: "usr-admin",
      host_name: "Liam Koster",
      passcode: "314400",
      meeting_type: "scheduled",
      scheduled_date: "2026-12-02",
      start_time: "03:30 PM",
      duration_minutes: 45,
      status: "scheduled",
      settings_json: JSON.stringify({ waitingRoom: true, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true }),
      notes: "Review multi-sig cryptographic approvals for contractor milestone releases."
    }
  ];

  const insertMeeting = db.prepare(`
    INSERT INTO video_meetings (
      id, meeting_number, topic, host_id, host_name, passcode,
      meeting_type, scheduled_date, start_time, duration_minutes,
      status, settings_json, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedVideoMeetings.forEach(m => {
    insertMeeting.run(
      m.id, m.meeting_number, m.topic, m.host_id, m.host_name, m.passcode,
      m.meeting_type, m.scheduled_date, m.start_time, m.duration_minutes,
      m.status, m.settings_json, m.notes
    );
  });

  console.log("Seeded 3 SEN Video Meetings (Zoom Replica)!");
}


// Seed company_registrations if empty
const companyRegCount = db.prepare('SELECT count(*) as count FROM company_registrations').get().count;
if (companyRegCount === 0) {
  const seedRegs = [
    {
      id: "reg-1",
      user_id: "usr-admin",
      company_name: "SEN Ecosystem Network Ghana Ltd",
      alt_names: JSON.stringify(["SEN Digital Platform Ghana Ltd", "SEN Innovation Labs Ltd"]),
      registration_type: "ltd_shares",
      sector: "Technology & Enterprise Software",
      stated_capital: "GHS 50,000",
      is_vip: 1,
      directors: JSON.stringify([
        { name: "Alex Rivera", pin: "GHA-718293041-9", resident: true, nationality: "Ghanaian", role: "Executive Director" },
        { name: "Elena Rostova", pin: "GHA-928172635-4", resident: true, nationality: "Ghanaian", role: "Creative Director" }
      ]),
      secretary_name: "Kow Mensah & Associates (Chartered Secretaries)",
      auditor_name: "Pistis & Partners Audit (ICAG Certified)",
      digital_address: "GA-183-9024 (Metro Center, High Street, Accra)",
      principal_activity: "Enterprise business networking platform, supply chain digital escrow and commercial vendor directory services.",
      status: "incorporated",
      certificate_number: "CS-2026-094821",
      tin_number: "C0062948123",
      submission_notes: "Form 3 and Standard Constitution filed with ORC. Certified True Copies collected."
    },
    {
      id: "reg-2",
      user_id: "usr-admin",
      company_name: "FinSignal Escrow Rails (Ghana) Ltd",
      alt_names: JSON.stringify(["FinSignal Pay Ghana Ltd", "FinSignal Settlement Systems Ltd"]),
      registration_type: "ltd_shares",
      sector: "Fintech & Web3 Settlement",
      stated_capital: "GHS 100,000",
      is_vip: 0,
      directors: JSON.stringify([
        { name: "Liam Koster", pin: "GHA-558291038-2", resident: false, nationality: "Dutch", role: "Director & CTO" },
        { name: "Kwame Adjei", pin: "GHA-119283746-5", resident: true, nationality: "Ghanaian", role: "Managing Director" }
      ]),
      secretary_name: "Accra Corporate Secretarial Services",
      auditor_name: "KPMG Ghana (ICAG Certified)",
      digital_address: "GA-492-1102 (Airport Residential Area, Accra)",
      principal_activity: "Smart contract milestone settlement protocol and cross-border commercial escrow services.",
      status: "name_reserved",
      certificate_number: "",
      tin_number: "P0081928341",
      submission_notes: "Name search approved. Reservation code #RES-2026-449 valid for 60 days."
    },
    {
      id: "reg-3",
      user_id: "usr-admin",
      company_name: "AfroCraft Artisan Maker Collective",
      alt_names: JSON.stringify(["Ghana Artisan Guild LBG", "AfroCraft Heritage Foundation"]),
      registration_type: "lbg_guarantee",
      sector: "Creative Services & Cultural Heritage",
      stated_capital: "Guarantee (GHS 500/member)",
      is_vip: 0,
      directors: JSON.stringify([
        { name: "Marcus Thorne", pin: "GHA-338291029-7", resident: true, nationality: "Ghanaian", role: "Trustee & Director" },
        { name: "Chef Julian Hayes", pin: "GHA-448291039-1", resident: true, nationality: "Ghanaian", role: "Trustee & Director" }
      ]),
      secretary_name: "Esi Sutherland Chambers",
      auditor_name: "Baker Tilly Andah & Andah",
      digital_address: "GA-044-8832 (Jamestown Arts Quarter, Accra)",
      principal_activity: "Non-profit trade development, vocational artisan training, and international exhibition of Ghanaian handicraft makers.",
      status: "staged",
      certificate_number: "",
      tin_number: "",
      submission_notes: "Form 3B drafted with non-profit object clauses and auditor consent attached."
    }
  ];

  const insertReg = db.prepare(`
    INSERT INTO company_registrations (
      id, user_id, company_name, alt_names, registration_type, sector, stated_capital,
      is_vip, directors, secretary_name, auditor_name, digital_address, principal_activity,
      status, certificate_number, tin_number, submission_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedRegs.forEach(r => {
    insertReg.run(
      r.id, r.user_id, r.company_name, r.alt_names, r.registration_type, r.sector, r.stated_capital,
      r.is_vip, r.directors, r.secretary_name, r.auditor_name, r.digital_address, r.principal_activity,
      r.status, r.certificate_number, r.tin_number, r.submission_notes
    );
  });

  console.log("Seeded 3 company registration records for ORC Ghana!");
}


// ============================================================================
// 9. Pre-seed SEN Market Place Stores & Wares Showcase
// ============================================================================
const storeCount = db.prepare('SELECT count(*) as count FROM stores').get().count;
if (storeCount === 0) {
  const adminUser = db.prepare("SELECT id FROM users WHERE email = 'admin@sen.hub'").get();
  const fafaliUser = db.prepare("SELECT id FROM users WHERE email = 'formycandy@gmail.com'").get();
  const partnerUser = db.prepare("SELECT id FROM users WHERE email = 'partner@sen.hub'").get();
  const guestUser = db.prepare("SELECT id FROM users WHERE email = 'guest@sen.hub'").get();
  const elenaUser = db.prepare("SELECT id FROM users WHERE email = 'elena@sen.hub'").get();

  const adminId = adminUser ? adminUser.id : 'usr-admin';
  const fafaliId = fafaliUser ? fafaliUser.id : adminId;
  const partnerId = partnerUser ? partnerUser.id : 'usr-partner';
  const guestId = guestUser ? guestUser.id : 'usr-guest';
  const elenaId = elenaUser ? elenaUser.id : 'usr-elena';

  const seedStores = [
    {
      id: 'store-kpogli',
      user_id: fafaliId,
      name: 'Kpogli Heritage Textiles & Attire',
      tagline: 'Handwoven Bonwire Kente, Indigo Cottons, and Modern Artisanal Attire',
      description: 'Authentic West African heritage textiles, custom bespoke tailoring, and ceremonial accessories curated by Fafali Kpogli.',
      whatsapp_number: '+233244123456',
      category: 'Fashion & Apparel',
      logo: 'FK',
      banner: 'linear-gradient(135deg, #090e14 0%, #064e4b 60%, #0f766e 100%)',
      location: 'Osu & Airport City, Accra, Ghana'
    },
    {
      id: 'store-studioframe',
      user_id: partnerId,
      name: 'Studio Frame Creative Gear & Tech',
      tagline: 'Pro Audio Acoustic Panels, 4K Field Gear & Creative Studio Tools',
      description: 'Engineered acoustic diffusion, creator monitors, and workspace productivity gear for African digital agencies.',
      whatsapp_number: '+233201987654',
      category: 'Tech & Gear',
      logo: 'JM',
      banner: 'linear-gradient(135deg, #18181b 0%, #27272a 60%, #3b82f6 100%)',
      location: 'Cantonments, Accra, Ghana'
    },
    {
      id: 'store-northline',
      user_id: guestId,
      name: 'Northline Natural Apothecary',
      tagline: 'Pure Northern Ghana Whipped Shea, Baobab Oils & Botanical Extracts',
      description: 'Wild-harvested organic botanical beauty and wellness formulations sourced directly from women cooperatives in Tamale.',
      whatsapp_number: '+233552345678',
      category: 'Beauty & Wellness',
      logo: 'NA',
      banner: 'linear-gradient(135deg, #14532d 0%, #166534 60%, #22c55e 100%)',
      location: 'Tamale / Accra, Ghana'
    },
    {
      id: 'store-volta',
      user_id: elenaId,
      name: 'Volta Bronze Castings & Ceramics',
      tagline: 'Lost-Wax Cast Bronze Sculptures & Architectural Terracotta Vessels',
      description: 'Contemporary African sculptural artifacts, museum-grade lost-wax bronze castings, and custom architectural ceramics.',
      whatsapp_number: '+233261112233',
      category: 'Art & Handcrafts',
      logo: 'ER',
      banner: 'linear-gradient(135deg, #7c2d12 0%, #9a3412 60%, #f97316 100%)',
      location: 'High Street Arts Centre, Accra, Ghana'
    }
  ];

  const insertStore = db.prepare(`
    INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, banner, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedStores.forEach(s => {
    insertStore.run(s.id, s.user_id, s.name, s.tagline, s.description, s.whatsapp_number, s.category, s.logo, s.banner, s.location);
  });

  const toSvgDataUri = (svg) => 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');

  const seedProducts = [
    {
      id: 'prod-1',
      store_id: 'store-kpogli',
      user_id: fafaliId,
      title: 'Royal Bonwire Kente Stole (Gold, Navy & Crimson)',
      description: 'Exquisite double-weave ceremonial Kente cloth handwoven by master artisans in Bonwire, Ashanti Region. Features classic geometric motifs symbolizing wisdom, leadership, and royalty.',
      price: 850.00,
      currency: 'GHS',
      category: 'Fashion & Apparel',
      status: 'in_stock',
      whatsapp_number: '+233244123456',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="kente" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="50%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#991b1b"/></linearGradient></defs><rect width="400" height="300" fill="#18181b"/><rect x="40" y="30" width="320" height="240" rx="12" fill="url(#kente)"/><path d="M60 50 L100 90 L60 130 L100 170 L60 210 L100 250" stroke="#fbbf24" stroke-width="8" fill="none"/><path d="M120 50 L160 90 L120 130 L160 170 L120 210 L160 250" stroke="#fbbf24" stroke-width="8" fill="none"/><path d="M240 50 L280 90 L240 130 L280 170 L240 210 L280 250" stroke="#fbbf24" stroke-width="8" fill="none"/><path d="M300 50 L340 90 L300 130 L340 170 L300 210 L340 250" stroke="#fbbf24" stroke-width="8" fill="none"/><text x="200" y="160" font-family="sans-serif" font-weight="900" font-size="20" fill="#ffffff" text-anchor="middle">ROYAL BONWIRE KENTE</text></svg>')
      ])
    },
    {
      id: 'prod-2',
      store_id: 'store-kpogli',
      user_id: fafaliId,
      title: 'Hand-Dyed Organic Indigo Linen Kimono Jacket',
      description: 'Lightweight, breathable 100% natural linen jacket dyed with fermented indigenous indigo leaf vats. Tailored with dropped shoulders, clean reinforced stitching, and deep utility pockets.',
      price: 620.00,
      currency: 'GHS',
      category: 'Fashion & Apparel',
      status: 'in_stock',
      whatsapp_number: '+233244123456',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="indigo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="50%" stop-color="#312e81"/><stop offset="100%" stop-color="#4338ca"/></linearGradient></defs><rect width="400" height="300" fill="#0f172a"/><rect x="40" y="30" width="320" height="240" rx="12" fill="url(#indigo)"/><circle cx="200" cy="150" r="70" fill="none" stroke="#818cf8" stroke-width="4" stroke-dasharray="8 6"/><text x="200" y="155" font-family="sans-serif" font-weight="900" font-size="19" fill="#e0e7ff" text-anchor="middle">INDIGO LINEN KIMONO</text></svg>')
      ])
    },
    {
      id: 'prod-3',
      store_id: 'store-kpogli',
      user_id: fafaliId,
      title: 'Handcrafted Beaded Leather Babouche Slippers',
      description: 'Soft full-grain calf leather mule slides featuring hand-stitched glass beadwork. Cushioned orthopedic footbed for premium day-to-evening comfort.',
      price: 340.00,
      currency: 'GHS',
      category: 'Fashion & Apparel',
      status: 'limited',
      whatsapp_number: '+233244123456',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="leather" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#451a03"/><stop offset="60%" stop-color="#78350f"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><rect width="400" height="300" fill="#1c1917"/><rect x="40" y="30" width="320" height="240" rx="12" fill="url(#leather)"/><ellipse cx="160" cy="150" rx="45" ry="85" fill="#92400e" stroke="#fde68a" stroke-width="4"/><ellipse cx="240" cy="150" rx="45" ry="85" fill="#92400e" stroke="#fde68a" stroke-width="4"/><text x="200" y="270" font-family="sans-serif" font-weight="800" font-size="16" fill="#fef3c7" text-anchor="middle">BEADED LEATHER SLIDES</text></svg>')
      ])
    },
    {
      id: 'prod-4',
      store_id: 'store-studioframe',
      user_id: partnerId,
      title: 'Studio Frame Geometric Cedar Acoustic Diffuser Panel (Pair)',
      description: 'Precision-milled geometric cedar acoustic sound dampeners engineered to eliminate flutter echo while preserving studio vocal presence. 60cm x 60cm with wall brackets.',
      price: 1200.00,
      currency: 'GHS',
      category: 'Tech & Gear',
      status: 'in_stock',
      whatsapp_number: '+233201987654',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#27272a"/><stop offset="60%" stop-color="#3f3f46"/><stop offset="100%" stop-color="#52525b"/></linearGradient></defs><rect width="400" height="300" fill="#18181b"/><rect x="50" y="40" width="140" height="180" rx="8" fill="url(#wood)" stroke="#38bdf8" stroke-width="3"/><rect x="210" y="40" width="140" height="180" rx="8" fill="url(#wood)" stroke="#38bdf8" stroke-width="3"/><text x="200" y="260" font-family="sans-serif" font-weight="800" font-size="16" fill="#e0f2fe" text-anchor="middle">STUDIO DIFFUSER PANELS</text></svg>')
      ])
    },
    {
      id: 'prod-5',
      store_id: 'store-studioframe',
      user_id: partnerId,
      title: '4K Ultra-Bright Director Wireless Monitor Rig (2200 Nits)',
      description: '7-inch daylight viewable 2200-nit video monitor with HDMI/SDI loop-through and low-latency wireless transmission up to 150m. Compatible with Sony, Canon, and Blackmagic.',
      price: 3450.00,
      currency: 'GHS',
      category: 'Tech & Gear',
      status: 'made_to_order',
      whatsapp_number: '+233201987654',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#09090b"/><rect x="40" y="40" width="320" height="200" rx="10" fill="#18181b" stroke="#0284c7" stroke-width="4"/><rect x="60" y="60" width="280" height="160" rx="6" fill="#0f172a"/><circle cx="200" cy="140" r="40" fill="#0284c7" opacity="0.3"/><text x="200" y="145" font-family="sans-serif" font-weight="900" font-size="18" fill="#38bdf8" text-anchor="middle">4K DIRECTOR MONITOR</text><text x="200" y="270" font-family="sans-serif" font-weight="700" font-size="14" fill="#94a3b8" text-anchor="middle">2200 NITS WIRELESS RIG</text></svg>')
      ])
    },
    {
      id: 'prod-6',
      store_id: 'store-northline',
      user_id: guestId,
      title: 'Whipped Northern Shea Butter & Frankincense (250g Jar)',
      description: 'Unrefined Grade-A raw shea butter from Tamale, whipped with golden jojoba, baobab seed oil, and wild frankincense resin. Deeply restorative for dry skin, hair follicles, and stretch marks.',
      price: 145.00,
      currency: 'GHS',
      category: 'Beauty & Wellness',
      status: 'in_stock',
      whatsapp_number: '+233552345678',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="shea" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14532d"/><stop offset="50%" stop-color="#15803d"/><stop offset="100%" stop-color="#22c55e"/></linearGradient></defs><rect width="400" height="300" fill="#052e16"/><rect x="40" y="30" width="320" height="240" rx="12" fill="url(#shea)"/><circle cx="200" cy="130" r="60" fill="#fef08a" stroke="#ca8a04" stroke-width="5"/><text x="200" y="138" font-family="sans-serif" font-weight="900" font-size="18" fill="#713f12" text-anchor="middle">RAW SHEA 250G</text><text x="200" y="250" font-family="sans-serif" font-weight="700" font-size="15" fill="#dcfce7" text-anchor="middle">TAMALE BOTANICALS</text></svg>')
      ])
    },
    {
      id: 'prod-7',
      store_id: 'store-northline',
      user_id: guestId,
      title: 'Wild-Harvested Baobab & Moringa Face Oil (50ml)',
      description: 'Cold-pressed high potency nutrient elixir. Packed with Vitamin C, oleic acid, and sterols to boost natural skin elasticity and protect against urban pollution.',
      price: 180.00,
      currency: 'GHS',
      category: 'Beauty & Wellness',
      status: 'in_stock',
      whatsapp_number: '+233552345678',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#064e3b"/><rect x="140" y="50" width="120" height="180" rx="20" fill="#047857" stroke="#a7f3d0" stroke-width="4"/><rect x="180" y="25" width="40" height="30" fill="#d1fae5"/><text x="200" y="145" font-family="sans-serif" font-weight="900" font-size="16" fill="#ffffff" text-anchor="middle">BAOBAB OIL</text><text x="200" y="260" font-family="sans-serif" font-weight="700" font-size="14" fill="#6ee7b7" text-anchor="middle">50ML ORGANIC ELIXIR</text></svg>')
      ])
    },
    {
      id: 'prod-8',
      store_id: 'store-volta',
      user_id: elenaId,
      title: 'Adinkra Gye Nyame Lost-Wax Cast Bronze Sculpture',
      description: 'Solid hand-cast bronze desktop statuette mounted on an aged mahogany pedestal. Cast using the ancestral lost-wax casting technique. Height: 24cm, Weight: 1.8kg.',
      price: 980.00,
      currency: 'GHS',
      category: 'Art & Handcrafts',
      status: 'limited',
      whatsapp_number: '+233261112233',
      images_json: JSON.stringify([
        toSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="bronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#78350f"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><rect width="400" height="300" fill="#1c1917"/><rect x="40" y="30" width="320" height="240" rx="12" fill="url(#bronze)"/><circle cx="200" cy="130" r="50" fill="#451a03" stroke="#fef3c7" stroke-width="4"/><text x="200" y="137" font-family="serif" font-weight="900" font-size="22" fill="#fef3c7" text-anchor="middle">GYE NYAME</text><text x="200" y="250" font-family="sans-serif" font-weight="800" font-size="15" fill="#ffedd5" text-anchor="middle">LOST-WAX CAST BRONZE</text></svg>')
      ])
    }
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (id, store_id, user_id, title, description, price, currency, category, status, whatsapp_number, images_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedProducts.forEach(p => {
    insertProduct.run(p.id, p.store_id, p.user_id, p.title, p.description, p.price, p.currency, p.category, p.status, p.whatsapp_number, p.images_json);
  });

  console.log('Pre-seeded 4 default stores and 8 marketplace products!');
}


// ============================================================================
// AI MEETING CONCIERGE — EXECUTIVE BRIEFING DOSSIER GENERATOR
// ============================================================================
function generateAiBriefing(apt, customPrompt = "") {
  const pName = apt.partner_name || apt.partnerName || "SEN Partner";
  const pRole = apt.partner_role || apt.partnerRole || "Commercial Partner";
  const pAvatar = apt.partner_avatar || apt.partnerAvatar || (pName.split(' ').map(n => n[0]).join('').slice(0, 2)).toUpperCase();
  const mTitle = apt.title || "Business Appointment";
  const mType = apt.type || "partner_sync";
  const mDate = apt.appointment_date || apt.appointmentDate || "2026-11-26";
  const mTime = apt.start_time || apt.startTime || "10:00 AM";
  const notes = apt.notes || "";
  const aptId = apt.id || "apt-gen";

  // Contextual lookups from SQLite database
  let matchedContract = null;
  try {
    matchedContract = db.prepare(
      "SELECT * FROM contracts WHERE vendor_name LIKE ? OR title LIKE ? LIMIT 1"
    ).get('%' + pName.split(' ')[0] + '%', '%' + mTitle.split(' ')[0] + '%');
  } catch (_) { }

  let matchedProject = null;
  try {
    matchedProject = db.prepare(
      "SELECT * FROM mentor_projects WHERE founder_name LIKE ? OR mentor_name LIKE ? OR title LIKE ? LIMIT 1"
    ).get('%' + pName.split(' ')[0] + '%', '%' + pName.split(' ')[0] + '%', '%' + mTitle.split(' ')[0] + '%');
  } catch (_) { }

  let urgency = "High Strategic Value";
  let trustScore = "98% Verified Ecosystem Partner";
  let dealContextSummary = "";
  let strategicObjectives = [];
  let talkingPoints = [];
  let risksAndWatchouts = [];
  let recommendedClose = "";
  let followUpDraft = "";

  if (mType === "partner_sync") {
    urgency = "Network Expansion Priority";
    dealContextSummary = matchedContract
      ? "Active Contract: " + matchedContract.title + " (" + matchedContract.value + ") — Status: " + matchedContract.status.toUpperCase() + " (" + matchedContract.date + "). Renewal/expansion window is currently active."
      : "New partner connection established on SEN Network. Focus is ecosystem alignment, co-marketing, and RFP syndication opportunities.";

    strategicObjectives = [
      "Establish clear cross-network collaboration protocols with " + pName + ".",
      "Integrate active capabilities into the SEN Brand Gallery & Vendor Directory.",
      "Explore joint bidding consortia on upcoming Q4 enterprise RFPs."
    ];

    talkingPoints = [
      {
        topic: "Syndication & Service Scope",
        prompt: "What specific throughput or project load can " + pRole + " allocate to SEN ecosystem opportunities over the next 60 days?",
        rationale: "Ensures delivery SLAs and prevents over-committing resources."
      },
      {
        topic: "Contractual Retainer Alignment",
        prompt: matchedContract
          ? "Given our current contract (" + matchedContract.title + "), how should we structure the annual renewal tier to unlock bundled RFP perks?"
          : "What retainer or project milestones provide the fastest turnaround for initial joint client work?",
        rationale: "Accelerates commercial revenue and shortens deal negotiation cycles."
      },
      {
        topic: "Escrow & Dispute Shield Protection",
        prompt: "Our escrow rails disburse 50% on milestone approval with a 48h automatic dispute shield. Does that align with your payment policies?",
        rationale: "Establishes transparent financial expectations early."
      }
    ];

    risksAndWatchouts = [
      "Ensure deliverables scope is explicitly mapped to prevent unpaid revisions.",
      "Confirm lead time requirements before committing partner to fast-track enterprise RFP bids."
    ];

    recommendedClose = "Secure verbal commitment on master collaboration MoU and set Friday 5:00 PM deadline for escrow milestone deposit initialization.";

    followUpDraft = [
      "Hi " + pName.split(' ')[0] + ",",
      "",
      "Thank you for the productive kickoff meeting today! As discussed, we are excited to align " + pRole + " with our network ecosystem.",
      "",
      "Key Takeaways & Action Items:",
      "1. Network Onboarding: Profile and capabilities are verified in the SEN directory.",
      "2. Commercial Scope: Moving forward with structured milestone agreements to optimize turnaround times.",
      "3. Escrow Rails: Milestone agreements and escrow allocations will be uploaded for review by end of week.",
      "",
      "Looking forward to a high-impact partnership!",
      "",
      "Best regards,",
      "Executive Director, SEN Network"
    ].join("\n");

  } else if (mType === "rfp_review") {
    urgency = "Contract Allocation Critical";
    dealContextSummary = "High-value competitive RFP review session. Total allocation budget in review: $16,500 - $45,000. Decision will award prime contractor and subcontractor milestone packages.";

    strategicObjectives = [
      "Evaluate submitted proposals against technical milestones and delivery timeline constraints.",
      "Negotiate subcontractor pricing splits to maximize gross margin for the SEN consortium.",
      "Finalize contractor escrow milestones and legal dispute shield protections."
    ];

    talkingPoints = [
      {
        topic: "Deliverable Milestones & Acceptance Criteria",
        prompt: "What measurable acceptance criteria will determine the Phase 1 milestone release for this RFP?",
        rationale: "Removes subjectivity from escrow disbursements."
      },
      {
        topic: "Cost Allocation & Consortium Split",
        prompt: "Can we structure a 15% holdback until final client sign-off, offset by accelerated Phase 1 funding?",
        rationale: "Guarantees vendor accountability through project completion."
      },
      {
        topic: "Risk Mitigation",
        prompt: "What is your fallback timeline if third-party supply chain delays impact the schedule?",
        rationale: "Protects against SLA breach penalties from the client."
      }
    ];

    risksAndWatchouts = [
      "Ambiguous milestone definitions could trigger dispute holdbacks in escrow.",
      "Verify that all subcontractors carry verified liability coverage before award execution."
    ];

    recommendedClose = "Formally approve the awarded vendor proposal and schedule milestone escrow lock for Monday 10:00 AM.";

    followUpDraft = [
      "Hi " + pName.split(' ')[0] + ",",
      "",
      "Thank you for the in-depth RFP review session. We have evaluated the bids and finalized the milestone structure.",
      "",
      "Next Steps:",
      "1. RFP Award Contract drafted and staged for digital signature.",
      "2. Phase 1 escrow vault will be funded upon counter-signing.",
      "3. Initial sprint kickoff scheduled for next week.",
      "",
      "Best regards,",
      "Executive Review Board, SEN Network"
    ].join("\n");

  } else if (mType === "escrow_closing") {
    urgency = "High-Stakes Financial Settlement";
    dealContextSummary = matchedProject
      ? "Escrow Smart Settlement Checkpoint for " + matchedProject.title + " (" + matchedProject.funding_status + "). Milestones completed: " + matchedProject.progress_pct + "%. Verified dispute-free disbursement."
      : "Milestone Escrow Closing & Dispute Shield verification. Checking all deliverable proofs before releasing automated payout to partner account.";

    strategicObjectives = [
      "Verify 100% completion of milestone acceptance criteria with digital sign-offs.",
      "Review dispute shield metrics to confirm zero open client grievances.",
      "Execute automated escrow disbursement and issue digital certificate of completion."
    ];

    talkingPoints = [
      {
        topic: "Milestone Audit & Acceptance",
        prompt: "Have all stakeholder sign-offs been logged in the audit trail for this milestone package?",
        rationale: "Mandatory pre-requisite for automated payout release."
      },
      {
        topic: "Escrow Fee Reconciliation",
        prompt: "Are both parties aligned on the net settlement amount after standard network processing fees?",
        rationale: "Prevents accounting friction post-settlement."
      },
      {
        topic: "Future Milestone Allocation",
        prompt: "Should we roll over the escrow security deposit into the upcoming Q1 milestone pool?",
        rationale: "Retains capital in ecosystem and accelerates future project phases."
      }
    ];

    risksAndWatchouts = [
      "Ensure final tax compliance and invoice documentation are attached to the escrow record.",
      "Confirm bank routing / digital wallet addresses before triggering irreversible settlement."
    ];

    recommendedClose = "Authorize 1-click escrow payout release and generate the verified closing ledger.";

    followUpDraft = [
      "Hi " + pName.split(' ')[0] + ",",
      "",
      "Congratulations on successfully completing the milestone deliverables! We are pleased to confirm that the escrow closing review passed without objections.",
      "",
      "Summary:",
      "- Deliverable Acceptance: 100% verified",
      "- Escrow Disbursement: Authorized and executed via settlement rails",
      "- Ledger Transaction ID: Available in your SEN portal",
      "",
      "Thank you for your outstanding execution!",
      "",
      "Best regards,",
      "Escrow Operations, SEN Network"
    ].join("\n");

  } else {
    urgency = "Mentorship & Venture Checkpoint";
    dealContextSummary = matchedProject
      ? "Mentorship checkpoint for venture: " + matchedProject.title + " (Founder: " + matchedProject.founder_name + "). Current Health: " + matchedProject.health.toUpperCase() + " with " + matchedProject.progress_pct + "% milestones completed."
      : "Executive mentorship & strategic project review session focusing on roadmap velocity, fundraising, and team scaling.";

    strategicObjectives = [
      "Assess progress on core milestone deliverables over the preceding sprint.",
      "Identify blockers in commercial go-to-market or fundraising pipelines.",
      "Set measurable 14-day sprint goals and assign mentor action items."
    ];

    talkingPoints = [
      {
        topic: "Milestone Velocity",
        prompt: "What is currently the single largest bottleneck slowing down roadmap delivery?",
        rationale: "Focuses discussion on high-leverage solutions."
      },
      {
        topic: "Capital & Runway",
        prompt: "How is your current cash runway, and what strategic intros can we make to accelerate your next round?",
        rationale: "Directly assists venture survival and scaling."
      },
      {
        topic: "Customer Acquisition",
        prompt: "What pilot customer commitments have been secured since our last session?",
        rationale: "Validates commercial traction with hard metrics."
      }
    ];

    risksAndWatchouts = [
      "Watch for founder burnout and scope creep on non-core features.",
      "Verify that intellectual property assignments are fully executed across all contractors."
    ];

    recommendedClose = "Agree on the top 2 priorities for the next sprint and log milestone deadlines in Mentor Match.";

    followUpDraft = [
      "Hi " + pName.split(' ')[0] + ",",
      "",
      "Great mentorship checkpoint today! Here is our agreed summary for the upcoming sprint:",
      "",
      "Sprint Goals:",
      "1. Focus 80% bandwidth on resolving the core customer acquisition bottleneck.",
      "2. Milestone updates to be logged in Mentor Match by Friday.",
      "3. Next check-in scheduled in 14 days.",
      "",
      "Keep up the great momentum!",
      "",
      "Best regards,",
      "Mentor Match, SEN Network"
    ].join("\n");
  }

  // Pre-seed specialized context for the 5 seeded appointments
  if (aptId === "apt-1" || pName.includes("Elena Rostova")) {
    dealContextSummary = "Studio Frame has an active contract #c2: Brand Identity Asset Kit ($4,500) expiring in 30 days! Top talking point: Transition Elena's agency into an annual multi-brand syndication retainer ($18,000 ARR).";
  } else if (aptId === "apt-2" || pName.includes("Alex Rivera")) {
    dealContextSummary = "Executive Director Alex Rivera reviewing the $16,500 Retail Buildout RFP submissions and contractor legal escrow protection. Primary goal is approving prime contractor selection.";
  } else if (aptId === "apt-3" || pName.includes("Marcus Thorne")) {
    dealContextSummary = "Northline Market has active scope contract #c3: Pop-up Retail Logistics ($6,250) currently under review. Focus is finalizing POS hardware setup and maker revenue splits.";
  } else if (aptId === "apt-4" || pName.includes("Liam Koster")) {
    dealContextSummary = "FinSignal Escrow Rails (Series A, $3.5M Closed, 85% milestones completed). Reviewing dispute shield policies and releasing $32,500 contractor milestone escrow.";
  } else if (aptId === "apt-5" || pName.includes("Julian Hayes")) {
    dealContextSummary = "Harbor Table has contract #c4: Catering & Event Retainer ($5,300) in drafting phase. Objective: finalize Michelin-selected tasting packages for corporate executive delegates.";
  }

  return {
    appointmentId: aptId,
    partnerName: pName,
    partnerRole: pRole,
    partnerAvatar: pAvatar,
    meetingTitle: mTitle,
    meetingDate: mDate,
    meetingTime: mTime,
    meetingType: mType,
    urgency: urgency,
    trustScore: trustScore,
    dossier: {
      summary: pName + " (" + pRole + ") is a verified partner in the SEN ecosystem. This executive briefing was compiled by the SEN Meeting Concierge AI Agent by analyzing partner profile records, contract history, and ecosystem activity.",
      dealContext: dealContextSummary,
      escrowHealth: "Excellent — Verified 100% milestone signoff history with active dispute shield protection.",
      communicationStyle: "Executive, decisive, values structured milestone accountability and prompt escrow settlement."
    },
    strategicObjectives: strategicObjectives,
    talkingPoints: talkingPoints,
    risksAndWatchouts: risksAndWatchouts,
    recommendedClose: recommendedClose,
    followUpDraft: followUpDraft,
    generatedAt: new Date().toISOString()
  };
}


// Seed initial partner requests if empty so users can immediately test accepting/denying requests
try {
  const prCount = db.prepare('SELECT COUNT(*) as count FROM partner_requests').get().count;
  if (prCount === 0) {
    const insertPr = db.prepare(`
      INSERT INTO partner_requests (
        id, sender_id, sender_name, sender_role, sender_company, sender_avatar,
        recipient_id, recipient_name, recipient_email, vendor_id, vendor_name, vendor_company,
        message, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);

    insertPr.run(
      'preq-seed-1',
      'usr-partner',
      'Jordan Miles',
      'Business Partner',
      'Studio Frame',
      'JM',
      'usr-admin',
      'Alex Mercer',
      'admin@sen.hub',
      'v-2',
      'Jordan Miles',
      'Studio Frame',
      'Requesting preferred executive partnership status to collaborate on Q4 brand & digital transformation projects.',
      'pending'
    );

    insertPr.run(
      'preq-seed-2',
      'usr-1794398302348',
      'Elena Rostova',
      'Institutional Investor',
      'Vanguard Ventures',
      'ER',
      'usr-admin',
      'Alex Mercer',
      'admin@sen.hub',
      'v-3',
      'Elena Rostova',
      'Vanguard Ventures',
      'Would love to connect as strategic capital & commercial deal partners on SEN.',
      'pending'
    );

    insertPr.run(
      'preq-seed-3',
      'usr-admin',
      'Alex Mercer',
      'Executive Director',
      'SEN Executive Network',
      'AM',
      'usr-partner',
      'Jordan Miles',
      'partner@sen.hub',
      'v-1',
      'Amina Blake',
      'Northline Market',
      'Inviting Studio Frame to join our preferred commercial partner alliance with fast-track escrow.',
      'pending'
    );
  }
} catch (e) {
  console.error('Partner requests seed skipped:', e.message);
}

// ============================================================================
// INTERNSHIP PORTAL: SCHEMA, SCORING ENGINE & SEED DATA
// ============================================================================
db.exec(`
  CREATE TABLE IF NOT EXISTS internships (
    id TEXT PRIMARY KEY,
    company_owner_id TEXT,
    company_name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    location TEXT DEFAULT 'Accra, Ghana',
    work_mode TEXT DEFAULT 'Hybrid',
    duration TEXT DEFAULT '3 Months',
    stipend_ceiling REAL NOT NULL,
    currency TEXT DEFAULT 'GHS',
    skills_json TEXT DEFAULT '[]',
    description TEXT NOT NULL,
    slots INTEGER DEFAULT 1,
    deadline TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    awarded_application_id TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS internship_applications (
    id TEXT PRIMARY KEY,
    internship_id TEXT NOT NULL,
    student_id TEXT,
    student_name TEXT NOT NULL,
    student_email TEXT DEFAULT '',
    student_avatar TEXT DEFAULT '',
    university TEXT DEFAULT '',
    gpa TEXT DEFAULT '',
    proposed_stipend REAL NOT NULL,
    availability_hours INTEGER DEFAULT 35,
    start_date TEXT DEFAULT 'Immediate',
    matched_skills_json TEXT DEFAULT '[]',
    skill_match_pct INTEGER DEFAULT 0,
    competitive_score REAL DEFAULT 0,
    pitch TEXT NOT NULL,
    portfolio_url TEXT DEFAULT '',
    cv_filename TEXT DEFAULT '',
    cv_mime TEXT DEFAULT '',
    cv_size INTEGER DEFAULT 0,
    cv_data TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS job_bookmarks (
    user_id TEXT NOT NULL,
    internship_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, internship_id),
    FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
  );
`);

// Expand internships table to also power full-time, part-time, contract & graduate trainee Job Postings
try { db.exec("ALTER TABLE internships ADD COLUMN listing_type TEXT DEFAULT 'internship';"); } catch (e) {}
try { db.exec("ALTER TABLE internships ADD COLUMN experience_level TEXT DEFAULT 'Entry / Student';"); } catch (e) {}
try { db.exec("ALTER TABLE internships ADD COLUMN salary_period TEXT DEFAULT '/mo';"); } catch (e) {}
try { db.exec("ALTER TABLE internships ADD COLUMN benefits TEXT DEFAULT '';"); } catch (e) {}
try { db.exec("ALTER TABLE internships ADD COLUMN application_mode TEXT DEFAULT 'competitive_bid';"); } catch (e) {}
try { db.exec("ALTER TABLE internships ADD COLUMN requirements TEXT DEFAULT '';"); } catch (e) {}

// Seed realistic Job Postings alongside existing Internships if not yet present
try {
  const jobSeeds = [
    {
      id: 'job-seed-1',
      company_owner_id: 'usr-admin',
      company_name: 'SEN Digital Labs',
      owner_name: 'Fafali Kpogli',
      title: 'Senior Full-Stack Engineer (Fintech & Escrow)',
      department: 'Software Engineering',
      location: 'Accra, Ghana / Remote',
      work_mode: 'Remote',
      duration: 'Permanent',
      stipend_ceiling: 3200,
      currency: 'USD',
      skills: ['Node.js', 'SQLite/PostgreSQL', 'REST APIs', 'WebSockets', 'Security'],
      description: 'Architect and scale SEN Hub commercial escrow rails, real-time bidding rooms, and multi-tenant mobile APIs serving pan-African enterprises.',
      slots: 2,
      daysAhead: 21,
      listing_type: 'full_time',
      experience_level: 'Senior (5+ yrs)',
      salary_period: '/mo',
      benefits: 'Health cover, Equity options, Remote home-office stipend, Annual summit travel',
      application_mode: 'competitive_bid',
      requirements: '5+ years building production Node.js/TypeScript APIs, experience with real-time WebSockets and payment/escrow workflows.'
    },
    {
      id: 'job-seed-2',
      company_owner_id: 'usr-admin',
      company_name: 'Northline Market',
      owner_name: 'Fafali Kpogli',
      title: 'Commercial Partnerships Manager (West Africa)',
      department: 'Marketing & Growth',
      location: 'Accra / Lagos',
      work_mode: 'Hybrid',
      duration: 'Permanent',
      stipend_ceiling: 2400,
      currency: 'USD',
      skills: ['B2B Sales', 'Enterprise Deals', 'Negotiation', 'Partnerships', 'CRM'],
      description: 'Lead onboarding of wholesale suppliers, retail buyers, and institutional buyers across Ghana, Nigeria, and Ivory Coast.',
      slots: 1,
      daysAhead: 18,
      listing_type: 'full_time',
      experience_level: 'Mid-Level (3-5 yrs)',
      salary_period: '/mo',
      benefits: 'Commission bonus pool, Regional travel allowance, Comprehensive medical plan',
      application_mode: 'direct_apply',
      requirements: 'Proven track record closing B2B distribution or marketplace partnerships in West Africa.'
    },
    {
      id: 'job-seed-3',
      company_owner_id: 'usr-admin',
      company_name: 'Signal Works',
      owner_name: 'Fafali Kpogli',
      title: 'Solar Microgrid Field Engineer',
      department: 'Operations & Supply Chain',
      location: 'Tema & Accra, Ghana',
      work_mode: 'On-site',
      duration: '12 Months',
      stipend_ceiling: 1950,
      currency: 'USD',
      skills: ['Solar PV', 'LiFePO4 Storage', 'Electrical QA', 'Site Commissioning', 'Safety'],
      description: 'Oversee installation, commissioning, and SLA maintenance for commercial 120kW solar + storage microgrids across partner warehouses.',
      slots: 2,
      daysAhead: 15,
      listing_type: 'contract',
      experience_level: 'Mid-Level (3-5 yrs)',
      salary_period: '/mo',
      benefits: 'Transport & field per diem, Renewal option, Performance completion bonus',
      application_mode: 'competitive_bid',
      requirements: 'Degree/HND in Electrical Engineering and 3+ years commissioning commercial PV systems.'
    },
    {
      id: 'job-seed-4',
      company_owner_id: 'usr-admin',
      company_name: 'Bright Ledger Advisory',
      owner_name: 'Fafali Kpogli',
      title: 'Supply Chain & Financial Compliance Analyst',
      department: 'Finance & Analytics',
      location: 'Accra, Ghana',
      work_mode: 'Hybrid',
      duration: '12 Months',
      stipend_ceiling: 950,
      currency: 'USD',
      skills: ['Excel Modeling', 'Financial Analysis', 'GRA/ORC Compliance', 'Reporting', 'SQL'],
      description: 'Rotate across trade finance, contract compliance audits, and cold-chain margin analytics alongside senior advisory directors.',
      slots: 3,
      daysAhead: 25,
      listing_type: 'graduate_trainee',
      experience_level: 'Junior (1-2 yrs)',
      salary_period: '/mo',
      benefits: 'Paid mentorship track, Fast-track full-time conversion, Exam sponsorship',
      application_mode: 'competitive_bid',
      requirements: 'Recent graduate in Finance, Accounting, Economics, or Industrial Engineering.'
    },
    {
      id: 'job-seed-5',
      company_owner_id: 'usr-partner',
      company_name: 'Studio Frame',
      owner_name: 'Elena Vance',
      title: 'Brand & Motion Designer (Summits & Commerce)',
      department: 'Product Design',
      location: 'Remote (GMT/WAT)',
      work_mode: 'Remote',
      duration: 'Ongoing Part-Time',
      stipend_ceiling: 850,
      currency: 'USD',
      skills: ['Figma', 'Motion Graphics', 'Brand Identity', 'Social Campaigns', 'After Effects'],
      description: 'Craft high-converting launch assets, pitch decks, and motion reels for SEN Annual Commercial Summit and wholesale seller storefronts.',
      slots: 1,
      daysAhead: 12,
      listing_type: 'part_time',
      experience_level: 'Mid-Level (3-5 yrs)',
      salary_period: '/mo',
      benefits: 'Flexible hours (20 hrs/wk), Creative software allowance, Portfolio credit',
      application_mode: 'direct_apply',
      requirements: 'Strong motion & brand design portfolio with fast turnaround habits.'
    }
  ];

  const insJob = db.prepare(`
    INSERT OR IGNORE INTO internships (
      id, company_owner_id, company_name, owner_name, title, department, location,
      work_mode, duration, stipend_ceiling, currency, skills_json, description, slots, deadline, status,
      listing_type, experience_level, salary_period, benefits, application_mode, requirements
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?, ?, ?)
  `);

  for (const j of jobSeeds) {
    const dl = new Date(Date.now() + j.daysAhead * 86400000).toISOString().slice(0, 10);
    insJob.run(
      j.id, j.company_owner_id, j.company_name, j.owner_name, j.title, j.department, j.location,
      j.work_mode, j.duration, j.stipend_ceiling, j.currency, JSON.stringify(j.skills), j.description,
      j.slots, dl, j.listing_type, j.experience_level, j.salary_period, j.benefits, j.application_mode, j.requirements
    );
  }
} catch (e) {
  console.error('Job postings seed skipped:', e.message);
}

function computeInternshipBidScore(requiredSkills, stipendCeiling, { matchedSkills = [], proposedStipend = 0, availabilityHours = 30, hasCv = false, portfolioUrl = '' } = {}) {
  const req = Array.isArray(requiredSkills) ? requiredSkills : [];
  const matched = Array.isArray(matchedSkills) ? matchedSkills : [];
  const skillMatchPct = req.length > 0
    ? Math.min(100, Math.round((matched.length / req.length) * 100))
    : 100;
  const skillPoints = (skillMatchPct / 100) * 40; // up to 40 pts

  const ceiling = Math.max(1, Number(stipendCeiling) || 1000);
  const bid = Math.max(0, Number(proposedStipend) || 0);
  let stipendPoints = 0;
  if (bid <= ceiling) {
    const savingsRatio = Math.min(0.45, Math.max(0, (ceiling - bid) / ceiling));
    stipendPoints = 16 + (savingsRatio / 0.45) * 14; // 16..30 pts
  } else {
    const overRatio = Math.min(1, (bid - ceiling) / ceiling);
    stipendPoints = Math.max(4, 14 - overRatio * 12);
  }

  const hrs = Math.min(40, Math.max(10, Number(availabilityHours) || 20));
  const availabilityPoints = (hrs / 40) * 15; // up to 15 pts
  const cvPoints = hasCv ? 13 : 0; // 13 pts for verified CV
  const portfolioPoints = (portfolioUrl && String(portfolioUrl).trim().length > 6) ? 2 : 0; // 2 pts bonus

  const total = Math.min(100, Math.round((skillPoints + stipendPoints + availabilityPoints + cvPoints + portfolioPoints) * 10) / 10);
  return { skillMatchPct, competitiveScore: total };
}

// Seed realistic Student demo accounts if not present
try {
  const demoPwd = process.env.SEN_DEMO_PASSWORD || 'password123';
  const studentSeeds = [
    {
      id: 'usr-student-kwame',
      email: 'student@sen.hub',
      name: 'Kwame Boateng',
      role: 'Student',
      company: 'KNUST — BSc Computer Science (Final Year)',
      category: 'Technology',
      bio: 'Final-year Computer Science student focused on full-stack TypeScript, Node.js, and fintech systems across West Africa.',
      avatar: 'KB',
      phone: '+233 24 881 4021',
      address: 'Kumasi / Accra, Ghana'
    },
    {
      id: 'usr-student-ama',
      email: 'ama.student@sen.hub',
      name: 'Ama Mensah',
      role: 'Student',
      company: 'University of Ghana — Business & Data Analytics',
      category: 'Finance',
      bio: 'Honor-roll Business Administration & Data Analytics student passionate about venture finance, SQL modeling, and product growth.',
      avatar: 'AM',
      phone: '+233 50 722 9104',
      address: 'East Legon, Accra, Ghana'
    }
  ];
  for (const stu of studentSeeds) {
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(stu.email);
    if (!exists) {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(demoPwd, salt);
      db.prepare(`
        INSERT INTO users (id, email, password_hash, salt, name, role, company, category, bio, avatar, phone, address)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(stu.id, stu.email, hash, salt, stu.name, stu.role, stu.company, stu.category, stu.bio, stu.avatar, stu.phone, stu.address);
    }
  }
} catch (e) {
  console.error('Student account seed skipped:', e.message);
}

// Seed initial internships & competitive student applications if empty
try {
  const internCount = db.prepare('SELECT COUNT(*) as count FROM internships').get().count;
  if (internCount === 0) {
    const makeSampleCv = (name, uni, gpa, focus, skills, exp) => {
      const txt = [
        `CURRICULUM VITAE — ${name.toUpperCase()}`,
        `============================================================`,
        `Institution : ${uni}`,
        `Academic GPA: ${gpa}`,
        `Focus Track : ${focus}`,
        `Key Skills  : ${skills.join(', ')}`,
        ``,
        `SELECTED PROJECTS & EXPERIENCE`,
        `------------------------------------------------------------`,
        ...exp.map((line, i) => `${i + 1}. ${line}`),
        ``,
        `Verified via SEN Internship Portal`
      ].join('\n');
      const b64 = Buffer.from(txt, 'utf8').toString('base64');
      return {
        filename: `${name.replace(/\s+/g, '_')}_CV.txt`,
        mime: 'text/plain',
        size: Buffer.byteLength(txt, 'utf8'),
        data: `data:text/plain;base64,${b64}`
      };
    };

    const today = new Date();
    const daysFromNow = (d) => new Date(today.getTime() + d * 86400000).toISOString().slice(0, 10);

    const seedInternships = [
      {
        id: 'int-seed-1',
        company_owner_id: 'usr-admin',
        company_name: 'SEN Digital Labs',
        owner_name: 'Fafali Kpogli',
        title: 'Full-Stack Engineering Intern (Fintech & Real-Time Apps)',
        department: 'Software Engineering',
        location: 'Accra, Ghana',
        work_mode: 'Hybrid',
        duration: '4 Months',
        stipend_ceiling: 3200,
        currency: 'GHS',
        skills: ['JavaScript', 'Node.js', 'SQL / SQLite', 'REST APIs', 'UI/UX Polish'],
        description: 'Build production features for SEN Hub commerce, live bidding engines, and mobile web experiences directly alongside our senior product engineers. Fast-track full-time offer for top performers.',
        slots: 2,
        deadline: daysFromNow(9),
        status: 'open'
      },
      {
        id: 'int-seed-2',
        company_owner_id: 'usr-partner',
        company_name: 'Studio Frame',
        owner_name: 'Jordan Miles',
        title: 'Product Design & Brand Systems Intern',
        department: 'Product Design',
        location: 'Accra / London (Remote)',
        work_mode: 'Remote',
        duration: '3 Months',
        stipend_ceiling: 2600,
        currency: 'GHS',
        skills: ['Figma', 'Design Systems', 'Prototyping', 'Brand Storytelling', 'Motion UI'],
        description: 'Co-design executive campaign systems, interactive prototypes, and high-converting digital storefronts for Pan-African & UK luxury partner brands.',
        slots: 1,
        deadline: daysFromNow(6),
        status: 'open'
      },
      {
        id: 'int-seed-3',
        company_owner_id: 'usr-admin',
        company_name: 'Bright Ledger Advisory',
        owner_name: 'Fafali Kpogli',
        title: 'Venture Finance & Deal Analytics Intern',
        department: 'Finance & Analytics',
        location: 'Airport City, Accra',
        work_mode: 'On-site',
        duration: '6 Months',
        stipend_ceiling: 3500,
        currency: 'GHS',
        skills: ['Financial Modeling', 'Excel / Sheets', 'Due Diligence', 'SQL / BI', 'Pitch Decks'],
        description: 'Support deal structuring, escrow cashflow modeling, and investor due-diligence dossiers across active SEN commercial contracts and SME accelerator cohorts.',
        slots: 1,
        deadline: daysFromNow(12),
        status: 'open'
      },
      {
        id: 'int-seed-4',
        company_owner_id: 'usr-partner',
        company_name: 'Northline Market',
        owner_name: 'Jordan Miles',
        title: 'Growth Marketing & E-Commerce Operations Intern',
        department: 'Marketing & Growth',
        location: 'Osu, Accra',
        work_mode: 'Hybrid',
        duration: '3 Months',
        stipend_ceiling: 2200,
        currency: 'GHS',
        skills: ['Digital Campaigns', 'WhatsApp Commerce', 'Analytics', 'Copywriting', 'Vendor Onboarding'],
        description: 'Drive merchant acquisition, flash-deal launch campaigns, and conversion optimization for verified SEN Market Place storefronts.',
        slots: 2,
        deadline: daysFromNow(15),
        status: 'open'
      }
    ];

    const insInt = db.prepare(`
      INSERT INTO internships (
        id, company_owner_id, company_name, owner_name, title, department, location,
        work_mode, duration, stipend_ceiling, currency, skills_json, description, slots, deadline, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of seedInternships) {
      insInt.run(
        item.id, item.company_owner_id, item.company_name, item.owner_name,
        item.title, item.department, item.location, item.work_mode, item.duration,
        item.stipend_ceiling, item.currency, JSON.stringify(item.skills),
        item.description, item.slots, item.deadline, item.status
      );
    }

    const seedApps = [
      {
        id: 'iapp-seed-1',
        internship_id: 'int-seed-1',
        student_id: 'usr-student-kwame',
        student_name: 'Kwame Boateng',
        student_email: 'student@sen.hub',
        student_avatar: 'KB',
        university: 'KNUST — BSc Computer Science',
        gpa: '3.85 / 4.0',
        proposed_stipend: 2500,
        availability_hours: 38,
        start_date: 'Immediate',
        matched_skills: ['JavaScript', 'Node.js', 'SQL / SQLite', 'REST APIs', 'UI/UX Polish'],
        pitch: 'Built two live Node.js + WebSocket campus fintech tools serving 1,400+ students. Ready to ship clean full-stack features from Week 1 with zero ramp-up friction.',
        portfolio_url: 'https://github.com/kwame-dev',
        cv: makeSampleCv('Kwame Boateng', 'KNUST Computer Science', '3.85 / 4.0', 'Full-Stack Engineering', ['JavaScript', 'Node.js', 'SQLite', 'REST APIs', 'WebSockets'], [
          'Lead Engineer, CampusPay GH — real-time mobile wallet split-bill engine (1,400 active users).',
          'Software Intern, Accra Tech Hub — refactored REST checkout APIs, cutting p95 latency by 42%.',
          'Winner, West Africa Student Hackathon 2025 (Best Real-Time Commerce App).'
        ]),
        status: 'shortlisted'
      },
      {
        id: 'iapp-seed-2',
        internship_id: 'int-seed-1',
        student_id: 'usr-stu-kofi',
        student_name: 'Kofi Asante',
        student_email: 'kofi.asante@ashesi.edu.gh',
        student_avatar: 'KA',
        university: 'Ashesi University — Computer Engineering',
        gpa: '3.78 / 4.0',
        proposed_stipend: 2250,
        availability_hours: 35,
        start_date: 'In 1 Week',
        matched_skills: ['JavaScript', 'Node.js', 'SQL / SQLite', 'REST APIs'],
        pitch: 'Strong systems thinker with hands-on SQL optimization and API security testing experience. Willing to commit flexible hours for sprint launches.',
        portfolio_url: 'https://kofiasante.dev',
        cv: makeSampleCv('Kofi Asante', 'Ashesi University', '3.78 / 4.0', 'Systems & Backend Engineering', ['JavaScript', 'Node.js', 'SQL', 'Docker', 'REST APIs'], [
          'Built inventory sync microservice for 3 local SMEs using Node.js and SQLite.',
          'Teaching Assistant, Data Structures & Algorithms (Ashesi CS Dept).'
        ]),
        status: 'active'
      },
      {
        id: 'iapp-seed-3',
        internship_id: 'int-seed-1',
        student_id: 'usr-stu-efua',
        student_name: 'Efua Darko',
        student_email: 'efua.d@ug.edu.gh',
        student_avatar: 'ED',
        university: 'University of Ghana — Information Technology',
        gpa: '3.65 / 4.0',
        proposed_stipend: 2800,
        availability_hours: 30,
        start_date: 'Next Month',
        matched_skills: ['JavaScript', 'REST APIs', 'UI/UX Polish'],
        pitch: 'Frontend specialist with a sharp eye for responsive mobile dashboards and accessibility.',
        portfolio_url: 'https://efuadarko.design',
        cv: makeSampleCv('Efua Darko', 'University of Ghana', '3.65 / 4.0', 'Frontend Engineering', ['JavaScript', 'CSS Grid', 'REST APIs', 'Accessibility'], [
          'Redesigned University Student Guild portal for mobile-first adoption (+68% mobile engagement).'
        ]),
        status: 'active'
      },
      {
        id: 'iapp-seed-4',
        internship_id: 'int-seed-2',
        student_id: 'usr-student-ama',
        student_name: 'Ama Mensah',
        student_email: 'ama.student@sen.hub',
        student_avatar: 'AM',
        university: 'University of Ghana — Digital Media & Business',
        gpa: '3.91 / 4.0',
        proposed_stipend: 2100,
        availability_hours: 36,
        start_date: 'Immediate',
        matched_skills: ['Figma', 'Design Systems', 'Prototyping', 'Brand Storytelling'],
        pitch: 'Created full interactive Figma design systems for 4 Accra lifestyle startups. Excited to elevate Studio Frame partner storefronts.',
        portfolio_url: 'https://behance.net/amamensah',
        cv: makeSampleCv('Ama Mensah', 'University of Ghana', '3.91 / 4.0', 'Product Design & Strategy', ['Figma', 'Design Systems', 'Prototyping', 'Brand Storytelling'], [
          'Product Design Fellow, Accra Creative Collective — delivered 18-component Figma UI kit.',
          'Brand Designer for 3 Ghanaian fashion & skincare labels.'
        ]),
        status: 'shortlisted'
      },
      {
        id: 'iapp-seed-5',
        internship_id: 'int-seed-2',
        student_id: 'usr-stu-yaw',
        student_name: 'Yaw Osei',
        student_email: 'yaw.osei@lancaster.edu.gh',
        student_avatar: 'YO',
        university: 'Lancaster University Ghana — Visual Design',
        gpa: '3.72 / 4.0',
        proposed_stipend: 1950,
        availability_hours: 40,
        start_date: 'Immediate',
        matched_skills: ['Figma', 'Prototyping', 'Motion UI'],
        pitch: 'Motion-first UI prototyper specializing in micro-interactions and high-energy launch campaigns.',
        portfolio_url: 'https://dribbble.com/yawmotion',
        cv: makeSampleCv('Yaw Osei', 'Lancaster University Ghana', '3.72 / 4.0', 'Motion & Product Design', ['Figma', 'After Effects', 'Prototyping', 'Motion UI'], [
          'Created animated product launches for 2 fintech mobile apps in Accra.'
        ]),
        status: 'active'
      },
      {
        id: 'iapp-seed-6',
        internship_id: 'int-seed-3',
        student_id: 'usr-student-ama',
        student_name: 'Ama Mensah',
        student_email: 'ama.student@sen.hub',
        student_avatar: 'AM',
        university: 'University of Ghana Business School',
        gpa: '3.91 / 4.0',
        proposed_stipend: 2850,
        availability_hours: 38,
        start_date: 'Immediate',
        matched_skills: ['Financial Modeling', 'Excel / Sheets', 'Due Diligence', 'SQL / BI', 'Pitch Decks'],
        pitch: 'Top 3% in Corporate Finance & Econometrics. Built 3-statement valuation models and SQL KPI dashboards for student investment club.',
        portfolio_url: 'https://linkedin.com/in/ama-mensah-fin',
        cv: makeSampleCv('Ama Mensah', 'University of Ghana Business School', '3.91 / 4.0', 'Venture Finance & Analytics', ['Financial Modeling', 'Excel', 'Due Diligence', 'SQL', 'Pitch Decks'], [
          'Senior Equity Analyst, UG Student Investment Fund (managed GHS 120k mock portfolio, +21% YoY).',
          'CFA Research Challenge Regional Finalist 2025.'
        ]),
        status: 'shortlisted'
      },
      {
        id: 'iapp-seed-7',
        internship_id: 'int-seed-4',
        student_id: 'usr-student-kwame',
        student_name: 'Kwame Boateng',
        student_email: 'student@sen.hub',
        student_avatar: 'KB',
        university: 'KNUST — Computer Science & Entrepreneurship',
        gpa: '3.85 / 4.0',
        proposed_stipend: 1750,
        availability_hours: 30,
        start_date: 'Immediate',
        matched_skills: ['Digital Campaigns', 'WhatsApp Commerce', 'Analytics', 'Vendor Onboarding'],
        pitch: 'Combines technical analytics tracking with hands-on WhatsApp commerce automation to drive measurable merchant conversions.',
        portfolio_url: 'https://github.com/kwame-dev',
        cv: makeSampleCv('Kwame Boateng', 'KNUST', '3.85 / 4.0', 'Growth & Commerce Tech', ['WhatsApp Commerce', 'Analytics', 'Digital Campaigns', 'Vendor Onboarding'], [
          'Grew student marketplace WhatsApp orders by 3.2x in one semester using automated order funnels.'
        ]),
        status: 'active'
      }
    ];

    const insApp = db.prepare(`
      INSERT INTO internship_applications (
        id, internship_id, student_id, student_name, student_email, student_avatar,
        university, gpa, proposed_stipend, availability_hours, start_date,
        matched_skills_json, skill_match_pct, competitive_score, pitch, portfolio_url,
        cv_filename, cv_mime, cv_size, cv_data, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const byId = Object.fromEntries(seedInternships.map(i => [i.id, i]));
    for (const a of seedApps) {
      const parent = byId[a.internship_id];
      const { skillMatchPct, competitiveScore } = computeInternshipBidScore(parent.skills, parent.stipend_ceiling, {
        matchedSkills: a.matched_skills,
        proposedStipend: a.proposed_stipend,
        availabilityHours: a.availability_hours,
        hasCv: Boolean(a.cv && a.cv.data),
        portfolioUrl: a.portfolio_url
      });
      insApp.run(
        a.id, a.internship_id, a.student_id, a.student_name, a.student_email, a.student_avatar,
        a.university, a.gpa, a.proposed_stipend, a.availability_hours, a.start_date,
        JSON.stringify(a.matched_skills), skillMatchPct, competitiveScore, a.pitch, a.portfolio_url,
        a.cv.filename, a.cv.mime, a.cv.size, a.cv.data, a.status
      );
    }
  }
} catch (e) {
  console.error('Internship Portal seed skipped:', e.message);
}

// ============================================================================
// SEN AI VC MATCHMAKING ENGINE — SCHEMA, SEED & SCORER
// ============================================================================
db.exec(`
  CREATE TABLE IF NOT EXISTS vc_investors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    partner_lead TEXT NOT NULL,
    logo_code TEXT NOT NULL,
    hq_region TEXT NOT NULL,
    geographies_json TEXT DEFAULT '[]',
    stages_json TEXT DEFAULT '[]',
    sectors_json TEXT DEFAULT '[]',
    min_check_usd REAL DEFAULT 100000,
    max_check_usd REAL DEFAULT 2000000,
    min_arr_usd REAL DEFAULT 0,
    sweet_spot_arr_usd REAL DEFAULT 500000,
    fund_size TEXT DEFAULT '$100M',
    thesis TEXT NOT NULL,
    what_they_look_for TEXT NOT NULL,
    notable_portfolio_json TEXT DEFAULT '[]',
    pacing TEXT DEFAULT 'Active • 8–12 deals/yr',
    warm_intro_path TEXT DEFAULT 'SEN Ecosystem Syndicate',
    website TEXT DEFAULT '',
    active_status TEXT DEFAULT 'actively_deploying',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vc_match_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    startup_name TEXT NOT NULL,
    stage TEXT NOT NULL,
    sector TEXT NOT NULL,
    geography TEXT NOT NULL,
    arr_usd REAL DEFAULT 0,
    growth_pct REAL DEFAULT 0,
    target_raise_usd REAL DEFAULT 500000,
    pitch_summary TEXT DEFAULT '',
    deck_filename TEXT DEFAULT '',
    fundability_score INTEGER DEFAULT 0,
    valuation_low_usd REAL DEFAULT 0,
    valuation_high_usd REAL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vc_intro_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    founder_name TEXT NOT NULL,
    startup_name TEXT NOT NULL,
    vc_id TEXT NOT NULL,
    vc_name TEXT NOT NULL,
    partner_lead TEXT DEFAULT '',
    fit_score INTEGER DEFAULT 0,
    stage TEXT DEFAULT 'Seed',
    arr_usd REAL DEFAULT 0,
    target_raise_usd REAL DEFAULT 0,
    intro_note TEXT NOT NULL,
    deck_filename TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'requested',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

try {
  const vcCount = db.prepare('SELECT COUNT(*) as c FROM vc_investors').get().c;
  if (vcCount === 0) {
    const seedVcs = [
      {
        id: 'vc-cloud-operator-fund',
        name: 'CloudScale Operator Fund',
        partner_lead: 'Marcus Vance',
        logo_code: 'CS',
        hq_region: 'San Francisco, USA',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Seed', 'Series A'],
        sectors: ['B2B SaaS', 'AI-Native', 'Developer Tools'],
        min_check_usd: 250000,
        max_check_usd: 2500000,
        min_arr_usd: 250000,
        sweet_spot_arr_usd: 1000000,
        fund_size: '$160M+',
        thesis: 'Operator-led B2B SaaS & AI-native cloud fund investing alongside top institutional leads once early repeatable revenue is proven.',
        what_they_look_for: 'Clear $100M+ ARR path, high net revenue retention (110%+), product velocity, and founder-led B2B sales grit.',
        portfolio: ['Gorgias', 'Talkdesk', 'Algolia', 'Salesloft', 'Owner.com'],
        pacing: 'Active • 10–14 deals/yr',
        warm_intro_path: 'SEN B2B Founder Syndicate',
        website: 'https://sen.network/vc-syndicate'
      },
      {
        id: 'vc-point-nine',
        name: 'Point Nine Capital',
        partner_lead: 'Christoph Janz',
        logo_code: 'P9',
        hq_region: 'Berlin, Germany',
        geographies: ['Europe / UK', 'North America', 'Global'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['B2B SaaS', 'AI-Native', 'Commerce & Marketplaces', 'Developer Tools'],
        min_check_usd: 500000,
        max_check_usd: 5000000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 350000,
        fund_size: '$180M Fund VI',
        thesis: 'High-conviction early-stage B2B SaaS and digital marketplace specialist famously known for the SaaS Funding Napkin.',
        what_they_look_for: 'Product-led or sharp inbound motion, exceptional founder-market fit, and crisp cohort retention metrics.',
        portfolio: ['Zendesk', 'Algolia', 'Loom', 'Docplanner', 'Mambu'],
        pacing: 'Active • 12–16 deals/yr',
        warm_intro_path: 'European SaaS Co-Investor Desk',
        website: 'https://www.pointnine.com'
      },
      {
        id: 'vc-bessemer',
        name: 'Bessemer Venture Partners',
        partner_lead: 'Byron Deeter',
        logo_code: 'BV',
        hq_region: 'San Francisco / London',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Seed', 'Series A', 'Series B+'],
        sectors: ['B2B SaaS', 'AI-Native', 'Developer Tools', 'Enterprise Infra', 'HealthTech'],
        min_check_usd: 1000000,
        max_check_usd: 25000000,
        min_arr_usd: 500000,
        sweet_spot_arr_usd: 2500000,
        fund_size: '$18B+ AUM',
        thesis: 'Pioneering Cloud 100 & AI Roadmap investor backing category-defining enterprise software and vertical AI leaders globally.',
        what_they_look_for: 'Best-in-class efficiency score, rapid AI workflow adoption, and deep moat in mission-critical enterprise systems.',
        portfolio: ['Shopify', 'Twilio', 'Toast', 'Canva', 'ServiceTitan'],
        pacing: 'Active • 35+ deals/yr',
        warm_intro_path: 'SEN Institutional Investor Desk',
        website: 'https://www.bvp.com'
      },
      {
        id: 'vc-20vc',
        name: '20VC',
        partner_lead: 'Harry Stebbings',
        logo_code: '20',
        hq_region: 'London, UK',
        geographies: ['Europe / UK', 'North America', 'Global'],
        stages: ['Pre-Seed', 'Seed', 'Series A'],
        sectors: ['B2B SaaS', 'AI-Native', 'Fintech', 'Commerce & Marketplaces'],
        min_check_usd: 250000,
        max_check_usd: 4000000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 500000,
        fund_size: '$400M Fund III',
        thesis: 'High-velocity global seed and Series A fund leveraging media reach and founder community to accelerate GTM and hiring.',
        what_they_look_for: 'Relentless founder execution speed, magnetic storytelling, and early signs of breakout organic customer pull.',
        portfolio: ['Sorare', 'Tripledot', 'ElevenLabs', 'Linktree', 'Runna'],
        pacing: 'Very Active • 20+ deals/yr',
        warm_intro_path: 'Global Operator Network',
        website: 'https://www.thetwentyminutevc.com'
      },
      {
        id: 'vc-scale-vp',
        name: 'Scale Venture Partners',
        partner_lead: "Rory O'Driscoll",
        logo_code: 'SV',
        hq_region: 'Foster City, USA',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Series A', 'Series B+'],
        sectors: ['B2B SaaS', 'AI-Native', 'Enterprise Infra', 'Developer Tools'],
        min_check_usd: 5000000,
        max_check_usd: 25000000,
        min_arr_usd: 1500000,
        sweet_spot_arr_usd: 4000000,
        fund_size: '$900M Fund VIII',
        thesis: 'Cognitive enterprise and B2B software scale-up specialist focusing on the repeatable GTM inflection point from $2M to $50M ARR.',
        what_they_look_for: 'Predictable sales machine, strong magic number (>0.8), sub-18 month CAC payback, and enterprise AI pull.',
        portfolio: ['DocuSign', 'Box', 'Bill.com', 'Honeycomb', 'BigID'],
        pacing: 'Active • 8–10 leads/yr',
        warm_intro_path: 'Series A Enterprise Syndicate',
        website: 'https://www.scalevp.com'
      },
      {
        id: 'vc-insight-partners',
        name: 'Insight Partners',
        partner_lead: 'Jeff Horing',
        logo_code: 'IP',
        hq_region: 'New York, USA',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Series A', 'Series B+'],
        sectors: ['B2B SaaS', 'AI-Native', 'Fintech', 'Enterprise Infra'],
        min_check_usd: 10000000,
        max_check_usd: 50000000,
        min_arr_usd: 3000000,
        sweet_spot_arr_usd: 8000000,
        fund_size: '$90B+ AUM',
        thesis: 'ScaleUp software investor pairing growth equity with Insight Onsite operational playbooks across sales, pricing, and M&A.',
        what_they_look_for: 'Proven $3M+ ARR scale, >80% YoY growth, 75%+ gross margins, and category leadership potential.',
        portfolio: ['Monday.com', 'Wiz', 'Shopify', 'Veeam', 'Postman'],
        pacing: 'Active • High-Velocity ScaleUp',
        warm_intro_path: 'SEN Growth Equity Bridge',
        website: 'https://www.insightpartners.com'
      },
      {
        id: 'vc-cowboy-ventures',
        name: 'Cowboy Ventures',
        partner_lead: 'Aileen Lee',
        logo_code: 'CV',
        hq_region: 'Palo Alto, USA',
        geographies: ['North America', 'Global'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['B2B SaaS', 'AI-Native', 'Fintech', 'Enterprise Infra'],
        min_check_usd: 500000,
        max_check_usd: 4000000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 300000,
        fund_size: '$260M Fund IV',
        thesis: 'Lead seed investor backing digital-native workflow automation, applied AI, and modern enterprise software teams.',
        what_they_look_for: 'Deep customer empathy, non-obvious wedge into legacy B2B workflows, and thoughtful diverse founding teams.',
        portfolio: ['Guild', 'Drata', 'Textio', 'Vic.ai', 'Fountain'],
        pacing: 'Active • 8–12 leads/yr',
        warm_intro_path: 'Seed Founder Referral Track',
        website: 'https://www.cowboy.vc'
      },
      {
        id: 'vc-bloomberg-beta',
        name: 'Bloomberg Beta',
        partner_lead: 'Roy Bahat',
        logo_code: 'BB',
        hq_region: 'San Francisco / NYC',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['AI-Native', 'B2B SaaS', 'Developer Tools', 'Enterprise Infra'],
        min_check_usd: 250000,
        max_check_usd: 2000000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 150000,
        fund_size: '$375M+ AUM',
        thesis: 'First-check venture fund obsessively focused on machine intelligence and the future of work.',
        what_they_look_for: 'AI-first product architecture, bold technical founders, and clear 10x productivity unlock for teams.',
        portfolio: ['Figma', 'Flexport', 'Weights & Biases', 'MasterClass', 'Livepeer'],
        pacing: 'Active • 15+ first checks/yr',
        warm_intro_path: 'AI Technical Founders Circle',
        website: 'https://www.bloombergbeta.com'
      },
      {
        id: 'vc-y-combinator',
        name: 'Y Combinator',
        partner_lead: 'Garry Tan & Partners',
        logo_code: 'YC',
        hq_region: 'San Francisco, USA',
        geographies: ['Global', 'North America', 'Africa / Ghana', 'Europe / UK'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['AI-Native', 'B2B SaaS', 'Fintech', 'Developer Tools', 'Commerce & Marketplaces', 'HealthTech'],
        min_check_usd: 500000,
        max_check_usd: 500000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 100000,
        fund_size: 'Standard $500K Deal',
        thesis: 'World-leading startup accelerator backing relentless technical founders globally—including top Ghanaian & African breakouts like Paystack and Flutterwave.',
        what_they_look_for: 'Make something people want: rapid weekly iteration, real users talking to founders, and massive global or regional markets.',
        portfolio: ['Stripe', 'Airbnb', 'Paystack', 'Flutterwave', 'Coinbase'],
        pacing: '4 Batches / Year',
        warm_intro_path: 'YC Alumni & SEN Prep Track',
        website: 'https://www.ycombinator.com'
      },
      {
        id: 'vc-tlcom-capital',
        name: 'TLcom Capital',
        partner_lead: 'Maurizio Caio & Omobola Johnson',
        logo_code: 'TL',
        hq_region: 'Lagos / Nairobi / London',
        geographies: ['Africa / Ghana', 'Global'],
        stages: ['Seed', 'Series A', 'Series B+'],
        sectors: ['Fintech', 'B2B SaaS', 'Commerce & Marketplaces', 'Enterprise Infra', 'HealthTech'],
        min_check_usd: 500000,
        max_check_usd: 10000000,
        min_arr_usd: 150000,
        sweet_spot_arr_usd: 800000,
        fund_size: '$154M TIDE Africa II',
        thesis: 'Premier Pan-African VC partnering with high-growth technology founders solving massive commercial friction across Africa.',
        what_they_look_for: 'Strong unit economics, pan-African expansion playbook, disciplined governance, and proven local monetization.',
        portfolio: ['Andela', 'Twiga Foods', 'Autochek', 'uLesson', 'SeamlessHR'],
        pacing: 'Active • Flagship Africa Leads',
        warm_intro_path: 'SEN West Africa Executive Syndicate',
        website: 'https://tlcomcapital.com'
      },
      {
        id: 'vc-partech-africa',
        name: 'Partech Africa',
        partner_lead: 'Tidjane Dème & Cyril Collon',
        logo_code: 'PA',
        hq_region: 'Dakar / Nairobi / Paris',
        geographies: ['Africa / Ghana', 'Europe / UK', 'Global'],
        stages: ['Seed', 'Series A', 'Series B+'],
        sectors: ['Fintech', 'B2B SaaS', 'Commerce & Marketplaces', 'Climate & Energy'],
        min_check_usd: 1000000,
        max_check_usd: 15000000,
        min_arr_usd: 300000,
        sweet_spot_arr_usd: 1500000,
        fund_size: '€280M Africa Fund II',
        thesis: 'Largest Africa-dedicated tech VC fund backing category leaders in B2B commerce, digital finance, mobility, and enterprise software.',
        what_they_look_for: 'Multi-country scalability across West/East/North Africa, strong net margins, and Series A/B institutional readiness.',
        portfolio: ['Wave', 'TradeDepot', 'Yoco', 'Reliance Health', 'Nomba'],
        pacing: 'Active • Pan-African Lead',
        warm_intro_path: 'SEN Institutional Partner Bridge',
        website: 'https://partech.com'
      },
      {
        id: 'vc-norrsken22',
        name: 'Norrsken22',
        partner_lead: 'Natalie Kolbe & Lexi Novitske',
        logo_code: 'N2',
        hq_region: 'Cape Town / Lagos / Accra',
        geographies: ['Africa / Ghana', 'Global'],
        stages: ['Series A', 'Series B+'],
        sectors: ['Fintech', 'B2B SaaS', 'AI-Native', 'Climate & Energy', 'Commerce & Marketplaces'],
        min_check_usd: 3000000,
        max_check_usd: 15000000,
        min_arr_usd: 1000000,
        sweet_spot_arr_usd: 3000000,
        fund_size: '$205M Tech Growth Fund',
        thesis: 'Africa tech growth fund backed by 30+ unicorn founders (Klarna, Delivery Hero, iZettle) scaling profitable B2B and fintech giants.',
        what_they_look_for: 'Clear product-market fit ($1M+ ARR), strong B2B retention, and measurable economic impact across African markets.',
        portfolio: ['TymeBank', 'Sabi', 'Smile ID', 'Shara'],
        pacing: 'Active • High-Conviction Growth',
        warm_intro_path: 'Accra / Lagos Growth Syndicate',
        website: 'https://www.norrsken22.com'
      },
      {
        id: 'vc-launch-africa',
        name: 'Launch Africa Ventures',
        partner_lead: 'Zachariah George',
        logo_code: 'LA',
        hq_region: 'Cape Town / Mauritius',
        geographies: ['Africa / Ghana'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['B2B SaaS', 'Fintech', 'Commerce & Marketplaces', 'HealthTech', 'Climate & Energy'],
        min_check_usd: 100000,
        max_check_usd: 500000,
        min_arr_usd: 25000,
        sweet_spot_arr_usd: 180000,
        fund_size: '$36M+ Active Seed',
        thesis: 'One of Africa’s most active B2B and B2B2C seed funds bridging the critical pre-seed to Series A funding gap across 20+ African countries.',
        what_they_look_for: 'Early commercial traction in Ghana/Nigeria/Kenya/SA, lean burn rate, and scalable B2B distribution.',
        portfolio: ['Kuda', 'Fido', 'MarketForce', 'Workpay', 'Umba'],
        pacing: 'Very Active • 25+ deals/yr',
        warm_intro_path: 'SEN Pan-African Seed Channel',
        website: 'https://www.launchafrica.vc'
      },
      {
        id: 'vc-future-africa',
        name: 'Future Africa',
        partner_lead: 'Iyinoluwa Aboyeji',
        logo_code: 'FA',
        hq_region: 'Lagos / Accra / Remote',
        geographies: ['Africa / Ghana'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['Fintech', 'B2B SaaS', 'AI-Native', 'Commerce & Marketplaces', 'Climate & Energy'],
        min_check_usd: 50000,
        max_check_usd: 500000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 120000,
        fund_size: 'Active Collective + Fund',
        thesis: 'Founder-led early-stage fund turning Africa’s biggest challenges into global businesses with coaching and syndicate co-investment.',
        what_they_look_for: 'Mission-driven local founders with unfair market insight, bold execution, and rapid early customer validation.',
        portfolio: ['Moove', 'Eden Life', 'Stears', 'Bamboo', 'Chaka'],
        pacing: 'Active • Pre-Seed / Seed',
        warm_intro_path: 'West Africa Founder Network',
        website: 'https://www.future.africa'
      },
      {
        id: 'vc-ingressive-capital',
        name: 'Ingressive Capital',
        partner_lead: 'Maya Horgan Famodu',
        logo_code: 'IC',
        hq_region: 'Lagos / Accra',
        geographies: ['Africa / Ghana'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['B2B SaaS', 'Fintech', 'Developer Tools', 'AI-Native', 'Commerce & Marketplaces'],
        min_check_usd: 100000,
        max_check_usd: 500000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 150000,
        fund_size: '$50M Fund II',
        thesis: 'High-support pre-seed and seed fund targeting tech-enabled startups in Ghana, Nigeria, Kenya, Egypt, and Morocco.',
        what_they_look_for: 'Strong technical co-founder, clear revenue model in West/East Africa, and high capital efficiency.',
        portfolio: ['Paystack', 'Mono', 'Bamboo', 'Tizeti', 'Carry1st'],
        pacing: 'Active • West Africa Focus',
        warm_intro_path: 'Accra Tech Ecosystem Desk',
        website: 'https://ingressivecapital.com'
      },
      {
        id: 'vc-ventures-platform',
        name: 'Ventures Platform',
        partner_lead: 'Kola Aina',
        logo_code: 'VP',
        hq_region: 'Abuja / Lagos / Accra',
        geographies: ['Africa / Ghana'],
        stages: ['Pre-Seed', 'Seed'],
        sectors: ['Fintech', 'B2B SaaS', 'HealthTech', 'Commerce & Marketplaces', 'Enterprise Infra'],
        min_check_usd: 100000,
        max_check_usd: 1000000,
        min_arr_usd: 10000,
        sweet_spot_arr_usd: 200000,
        fund_size: '$46M Pan-African Fund',
        thesis: 'Discovery fund investing early in market-creating innovations that democratize prosperity across Africa.',
        what_they_look_for: 'Deep operational resilience, non-consumption market creation, and strong B2B/fintech compliance readiness.',
        portfolio: ['Paystack', 'PiggyVest', 'ThriveAgric', 'Remedial Health', 'Mono'],
        pacing: 'Active • 15+ deals/yr',
        warm_intro_path: 'SEN Founder Accelerator Intro',
        website: 'https://www.venturesplatform.com'
      },
      {
        id: 'vc-sequoia-arc',
        name: 'Sequoia Capital (Arc & Seed)',
        partner_lead: 'Sequoia Seed Partners',
        logo_code: 'SQ',
        hq_region: 'Menlo Park / London',
        geographies: ['North America', 'Europe / UK', 'Global'],
        stages: ['Pre-Seed', 'Seed', 'Series A'],
        sectors: ['AI-Native', 'B2B SaaS', 'Developer Tools', 'Enterprise Infra', 'Fintech'],
        min_check_usd: 500000,
        max_check_usd: 12000000,
        min_arr_usd: 0,
        sweet_spot_arr_usd: 500000,
        fund_size: 'Evergreen Global Fund',
        thesis: 'Helping the daring build legendary companies from idea to IPO, with dedicated Arc cohorts for AI & outlier technical teams.',
        what_they_look_for: 'Outlier ambition, unique technical insight, category-redefining AI/software wedge, and obsessive customer focus.',
        portfolio: ['Stripe', 'Linear', 'Harvey', 'Clay', 'Vanta'],
        pacing: 'Selective • High Conviction',
        warm_intro_path: 'Global Alumni Referral Track',
        website: 'https://www.sequoiacap.com'
      },
      {
        id: 'vc-vanguard-sen',
        name: 'Vanguard SEN Capital',
        partner_lead: 'Elena Rostova',
        logo_code: 'VS',
        hq_region: 'Accra / London / Dubai',
        geographies: ['Africa / Ghana', 'Europe / UK', 'Global'],
        stages: ['Pre-Seed', 'Seed', 'Series A'],
        sectors: ['B2B SaaS', 'Fintech', 'Commerce & Marketplaces', 'AI-Native', 'Climate & Energy'],
        min_check_usd: 150000,
        max_check_usd: 2500000,
        min_arr_usd: 20000,
        sweet_spot_arr_usd: 400000,
        fund_size: '$45M SEN Syndicate',
        thesis: 'Native SEN Ecosystem institutional co-investor backing verified SEN founders with direct corporate contract distribution and escrow rails.',
        what_they_look_for: 'Active SEN Hub traction, ORC Ghana or UK/US entity readiness, clear B2B pipeline, and transparent financial metrics.',
        portfolio: ['FinSignal Escrow', 'Northline Market', 'Studio Frame Cloud'],
        pacing: 'Priority Fast-Track for SEN Founders',
        warm_intro_path: 'Direct Inside SEN Hub (24h SLA)',
        website: 'https://sen.network'
      }
    ];

    const insVc = db.prepare(`
      INSERT INTO vc_investors (
        id, name, partner_lead, logo_code, hq_region, geographies_json, stages_json, sectors_json,
        min_check_usd, max_check_usd, min_arr_usd, sweet_spot_arr_usd, fund_size, thesis,
        what_they_look_for, notable_portfolio_json, pacing, warm_intro_path, website
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const v of seedVcs) {
      insVc.run(
        v.id, v.name, v.partner_lead, v.logo_code, v.hq_region,
        JSON.stringify(v.geographies), JSON.stringify(v.stages), JSON.stringify(v.sectors),
        v.min_check_usd, v.max_check_usd, v.min_arr_usd, v.sweet_spot_arr_usd,
        v.fund_size, v.thesis, v.what_they_look_for, JSON.stringify(v.portfolio),
        v.pacing, v.warm_intro_path, v.website
      );
    }
  }

  // Seed 2 starter Warm Intro Pipeline records so the pipeline tab looks alive immediately
  const introCount = db.prepare('SELECT COUNT(*) as c FROM vc_intro_requests').get().c;
  if (introCount === 0) {
    const insIntro = db.prepare(`
      INSERT INTO vc_intro_requests (
        id, user_id, founder_name, startup_name, vc_id, vc_name, partner_lead,
        fit_score, stage, arr_usd, target_raise_usd, intro_note, deck_filename, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insIntro.run(
      'vcintro-seed-1', 'usr-admin', 'Fafali Kpogli', 'SEN Commerce Cloud',
      'vc-vanguard-sen', 'Vanguard SEN Capital', 'Elena Rostova',
      96, 'Seed', 420000, 1200000,
      'Growing 210% YoY across 85+ verified B2B storefronts in Accra & London. Looking to lead our $1.2M Seed round.',
      'SEN_Commerce_Seed_Deck.pdf', 'meeting_booked'
    );
    insIntro.run(
      'vcintro-seed-2', 'usr-admin', 'Fafali Kpogli', 'SEN Commerce Cloud',
      'vc-tlcom-capital', 'TLcom Capital', 'Maurizio Caio & Omobola Johnson',
      91, 'Seed', 420000, 1200000,
      'Pan-African B2B commerce + escrow settlement rail with 118% NRR and rapid West African SME adoption.',
      'SEN_Commerce_Seed_Deck.pdf', 'intro_sent'
    );
  }
} catch (e) {
  console.error('AI VC Matchmaking seed skipped:', e.message);
}

function runAiVcMatchmaking(profile, investorRows) {
  const stage = String(profile.stage || 'Seed').trim();
  const sector = String(profile.sector || 'B2B SaaS').trim();
  const geography = String(profile.geography || 'Africa / Ghana').trim();
  const arrUsd = Math.max(0, Number(profile.arrUsd) || 0);
  const growthPct = Math.max(0, Number(profile.growthPct) || 0);
  const targetRaiseUsd = Math.max(25000, Number(profile.targetRaiseUsd) || 500000);
  const hasDeck = Boolean(profile.hasDeck || profile.deckFilename);
  const pitchSummary = String(profile.pitchSummary || '').trim();
  const isAiKeyword = sector.toLowerCase().includes('ai') || /\b(ai|llm|agent|copilot|machine learning|automation)\b/i.test(pitchSummary);

  const stageOrder = ['Pre-Seed', 'Seed', 'Series A', 'Series B+'];
  const stageIdx = Math.max(0, stageOrder.indexOf(stage));

  // 1. Estimate Pre-Money Valuation & Multiples (B2B/AI benchmark heuristic)
  let baseMultiple = stage === 'Pre-Seed' ? 14 : (stage === 'Seed' ? 11 : (stage === 'Series A' ? 9.5 : 8));
  if (growthPct >= 200) baseMultiple += 4.5;
  else if (growthPct >= 120) baseMultiple += 2.5;
  else if (growthPct >= 60) baseMultiple += 1.0;
  if (isAiKeyword) baseMultiple += 2.0;

  let valLow = 0;
  let valHigh = 0;
  if (arrUsd >= 100000) {
    valLow = Math.round((arrUsd * Math.max(4, baseMultiple - 2.5)) / 50000) * 50000;
    valHigh = Math.round((arrUsd * (baseMultiple + 2.5)) / 50000) * 50000;
  } else {
    // Early pre-revenue / <$100K ARR benchmark by raise size (typical 15%-22% dilution)
    valLow = Math.round((targetRaiseUsd * 3.5) / 50000) * 50000;
    valHigh = Math.round((targetRaiseUsd * 5.5) / 50000) * 50000;
  }
  valLow = Math.max(valLow, targetRaiseUsd * 2.5);
  valHigh = Math.max(valHigh, valLow + Math.max(500000, targetRaiseUsd * 1.5));

  // 2. Fundability / Deck Readiness Score (0–100)
  let tractionScore = 10;
  if (stage === 'Pre-Seed') tractionScore = arrUsd >= 50000 ? 28 : (arrUsd >= 10000 ? 22 : 16);
  else if (stage === 'Seed') tractionScore = arrUsd >= 400000 ? 29 : (arrUsd >= 150000 ? 24 : 15);
  else if (stage === 'Series A') tractionScore = arrUsd >= 1500000 ? 30 : (arrUsd >= 750000 ? 22 : 12);
  else tractionScore = arrUsd >= 4000000 ? 30 : 18;

  const velocityScore = growthPct >= 180 ? 25 : (growthPct >= 100 ? 20 : (growthPct >= 50 ? 14 : 9));
  const deckScore = hasDeck ? 20 : 8;
  const narrativeScore = pitchSummary.length >= 60 ? 15 : (pitchSummary.length >= 20 ? 11 : 6);
  const capitalFitScore = (targetRaiseUsd <= Math.max(1000000, arrUsd * 5)) ? 10 : 6;
  const fundabilityScore = Math.min(99, Math.max(38, tractionScore + velocityScore + deckScore + narrativeScore + capitalFitScore));

  const readinessTier = fundabilityScore >= 85
    ? 'Top Decile — Institutional Ready'
    : (fundabilityScore >= 70 ? 'Strong Seed/A Momentum' : 'Early Validation — Tighten Metrics');

  // 3. Score every VC investor across 5 weighted dimensions
  const matches = investorRows.map(row => {
    let stages = [];
    let sectors = [];
    let geos = [];
    let portfolio = [];
    try { stages = JSON.parse(row.stages_json || '[]'); } catch (e) { }
    try { sectors = JSON.parse(row.sectors_json || '[]'); } catch (e) { }
    try { geos = JSON.parse(row.geographies_json || '[]'); } catch (e) { }
    try { portfolio = JSON.parse(row.notable_portfolio_json || '[]'); } catch (e) { }

    // A. Stage Fit (25 pts)
    let stagePts = 5;
    if (stages.includes(stage)) {
      stagePts = 25;
    } else {
      const hasAdjacent = stages.some(s => Math.abs(stageOrder.indexOf(s) - stageIdx) === 1);
      stagePts = hasAdjacent ? 14 : 4;
    }

    // B. Sector & AI Fit (25 pts)
    let sectorPts = 6;
    if (sectors.includes(sector)) {
      sectorPts = 25;
    } else if (isAiKeyword && sectors.includes('AI-Native')) {
      sectorPts = 21;
    } else if (sectors.includes('B2B SaaS') && ['Developer Tools', 'Enterprise Infra', 'Fintech'].includes(sector)) {
      sectorPts = 15;
    }

    // C. Check Size Fit (20 pts) — typical lead check is 30%–100% of target raise
    const minC = Number(row.min_check_usd) || 100000;
    const maxC = Number(row.max_check_usd) || 2000000;
    const desiredLeadMin = targetRaiseUsd * 0.25;
    const desiredLeadMax = targetRaiseUsd * 1.15;
    let checkPts = 6;
    if (maxC >= desiredLeadMin && minC <= desiredLeadMax) {
      checkPts = (targetRaiseUsd >= minC && targetRaiseUsd <= maxC * 1.6) ? 20 : 16;
    } else if (maxC >= targetRaiseUsd * 0.15 && minC <= targetRaiseUsd * 1.8) {
      checkPts = 11;
    }

    // D. ARR & Traction Fit (15 pts)
    const minArr = Number(row.min_arr_usd) || 0;
    const sweetArr = Math.max(100000, Number(row.sweet_spot_arr_usd) || 300000);
    let arrPts = 7;
    if (arrUsd >= minArr) {
      arrPts = arrUsd >= sweetArr * 0.65 ? 15 : 12;
    } else if (arrUsd >= minArr * 0.5) {
      arrPts = 9;
    } else {
      arrPts = 4;
    }

    // E. Geography Fit (15 pts)
    let geoPts = 5;
    if (geos.includes(geography)) {
      geoPts = 15;
    } else if (geos.includes('Global') || geography === 'Global') {
      geoPts = 13;
    }

    const fitScore = Math.min(99, Math.round(stagePts + sectorPts + checkPts + arrPts + geoPts));

    // Build tailored AI Match Rationale bullets
    const reasons = [];
    if (stagePts === 25) reasons.push(`Active ${stage} lead/co-investor matching your current round.`);
    else if (stagePts >= 14) reasons.push(`Flexible adjacent-stage appetite (${stages.join(', ')}).`);

    if (sectorPts === 25) reasons.push(`Core thesis focus in ${sector}.`);
    else if (isAiKeyword && sectors.includes('AI-Native')) reasons.push(`Strong AI-native thesis synergy with your product narrative.`);

    if (checkPts >= 16) reasons.push(`Check band ($${(minC / 1000).toLocaleString()}K–$${(maxC >= 1000000 ? (maxC / 1000000) + 'M' : (maxC / 1000) + 'K')}) aligns directly with your $${(targetRaiseUsd >= 1000000 ? (targetRaiseUsd / 1000000).toFixed(2) + 'M' : Math.round(targetRaiseUsd / 1000) + 'K')} raise.`);
    if (geoPts >= 13) reasons.push(`Actively deploys in ${geos.includes(geography) ? geography : 'global cross-border hubs'}.`);
    if (arrUsd >= minArr && arrUsd > 0) reasons.push(`Your $${arrUsd.toLocaleString()} ARR clears their typical entry threshold.`);

    const emailDraft = [
      `Subject: ${profile.startupName || 'Our Startup'} — ${stage} (${sector}, $${arrUsd.toLocaleString()} ARR, ${growthPct}% YoY)`,
      ``,
      `Hi ${String(row.partner_lead || '').split('&')[0].trim()},`,
      ``,
      `We're raising a $${targetRaiseUsd.toLocaleString()} ${stage} round for ${profile.startupName || 'our company'} (${sector}, based in ${geography}).`,
      `Current traction: $${arrUsd.toLocaleString()} ARR growing ${growthPct}% YoY. ${pitchSummary ? pitchSummary : 'We are building high-retention B2B software with strong customer pull.'}`,
      ``,
      `Given ${row.name}'s thesis around ${row.thesis.slice(0, 110)}... and portfolio companies like ${portfolio.slice(0, 2).join(' & ')}, I'd love to share our ${hasDeck ? 'deck (' + (profile.deckFilename || 'attached') + ')' : 'brief deck'} for a 15-minute intro.`,
      ``,
      `Best regards,`,
      `${profile.founderName || 'Founder'}`
    ].join('\n');

    return {
      id: row.id,
      name: row.name,
      partnerLead: row.partner_lead,
      logoCode: row.logo_code,
      hqRegion: row.hq_region,
      geographies: geos,
      stages,
      sectors,
      minCheckUsd: minC,
      maxCheckUsd: maxC,
      minArrUsd: minArr,
      sweetSpotArrUsd: sweetArr,
      fundSize: row.fund_size,
      thesis: row.thesis,
      whatTheyLookFor: row.what_they_look_for,
      notablePortfolio: portfolio,
      pacing: row.pacing,
      warmIntroPath: row.warm_intro_path,
      website: row.website,
      fitScore,
      breakdown: { stagePts, sectorPts, checkPts, arrPts, geoPts },
      reasons: reasons.slice(0, 4),
      outreachDraft: emailDraft
    };
  });

  matches.sort((a, b) => b.fitScore - a.fitScore);

  // 4. Simulated VC Partner Panel Feedback
  const partnerFeedback = [
    {
      persona: 'SaaS Operator Partner',
      firm: 'B2B Cloud Lens',
      verdict: fundabilityScore >= 80 ? 'Strong Lean-In' : 'Sharpen Metrics',
      comment: arrUsd >= 250000
        ? `At $${arrUsd.toLocaleString()} ARR and ${growthPct}% YoY growth, you're past the noise floor. Lead your first 3 slides with Net Revenue Retention and logo churn so partners see durability.`
        : `At $${arrUsd.toLocaleString()} ARR, investors are underwriting velocity and design-partner logos. Highlight weekly active usage and 3 signed customer case studies upfront.`
    },
    {
      persona: 'Institutional Series A Lead',
      firm: 'Metrics & Valuation Lens',
      verdict: targetRaiseUsd <= valHigh * 0.35 ? 'Clean Round Sizing' : 'Check Dilution',
      comment: `Raising $${targetRaiseUsd.toLocaleString()} implies a pre-money range of $${(valLow / 1000000).toFixed(1)}M–$${(valHigh / 1000000).toFixed(1)}M. ${hasDeck ? 'Your uploaded deck boosts credibility — ensure slide 9 spells out 18-month ARR milestones this capital unlocks.' : 'Upload your PDF pitch deck so institutional partners can verify TAM, unit economics, and 18-month milestones.'}`
    },
    {
      persona: 'Regional & Global Syndicate Lead',
      firm: `${geography} Deployment Lens`,
      verdict: matches.filter(m => m.fitScore >= 80).length >= 3 ? 'High Match Density' : 'Targeted Outreach',
      comment: `You have ${matches.filter(m => m.fitScore >= 80).length} high-conviction VC matches (80%+ fit) actively deploying in ${sector}. Sequence warm intros in batches of 5 to create natural round momentum.`
    }
  ];

  return {
    fundabilityScore,
    readinessTier,
    estimatedMultiple: Math.round(baseMultiple * 10) / 10,
    valuationLowUsd: valLow,
    valuationHighUsd: valHigh,
    strongMatchCount: matches.filter(m => m.fitScore >= 80).length,
    partnerFeedback,
    matches
  };
}

// ============================================================================
// CONTRACTS PIPELINE POPULATION, 1:1 ACTIVE BIDDING ROOMS & DOC VERIFICATION VAULT
// ============================================================================
try { db.exec("ALTER TABLE contracts ADD COLUMN description TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN rfp_id TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN awarded_bid_id TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN awarded_vendor_id TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN awarded_vendor_name TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN awarded_amount TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN award_status TEXT DEFAULT 'bidding';"); } catch (e) { }
try { db.exec("ALTER TABLE contracts ADD COLUMN awarded_at TEXT DEFAULT '';"); } catch (e) { }
try { db.exec("ALTER TABLE rfps ADD COLUMN contract_id TEXT DEFAULT '';"); } catch (e) { }

db.exec(`
  CREATE TABLE IF NOT EXISTS contract_documents (
    id TEXT PRIMARY KEY,
    contract_id TEXT NOT NULL,
    rfp_id TEXT DEFAULT '',
    doc_type TEXT NOT NULL,
    doc_label TEXT NOT NULL,
    required INTEGER DEFAULT 1,
    uploaded_by TEXT DEFAULT '',
    uploaded_by_name TEXT DEFAULT '',
    filename TEXT NOT NULL,
    mime TEXT DEFAULT '',
    file_size INTEGER DEFAULT 0,
    file_data TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending',
    reviewer_note TEXT DEFAULT '',
    verified_by TEXT DEFAULT '',
    verified_at TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
  );
`);

const CONTRACT_VERIFICATION_DOCS = [
  { type: 'orc_cert', label: 'ORC Certificate of Incorporation / Business Registration', required: true, hint: 'Official ORC Ghana (Form 3 / Form A) or equivalent corporate registration certificate.' },
  { type: 'tax_clearance', label: 'GRA Tax Clearance Certificate (TCC)', required: true, hint: 'Valid Tax Clearance Certificate confirming active tax standing with GRA.' },
  { type: 'signed_nda_award', label: 'Signed NDA & Backdoor Award Acceptance Letter', required: true, hint: 'Countersigned non-disclosure agreement and formal acceptance of awarded bid terms.' },
  { type: 'beneficial_owner_id', label: 'Director Ghana Card & Beneficial Ownership (BO1/BO2)', required: true, hint: 'Valid Ghana Card / Passport copy of lead signatory and beneficial ownership confirmation.' },
  { type: 'performance_bond', label: 'Performance Bond / Bank Escrow Mandate', required: false, hint: 'Optional bank guarantee, insurance cover, or escrow settlement mandate.' }
];

try {
  // Populate expanded pipeline contracts across Draft, Review, Active, and Expiring/Renewal
  const extraContracts = [
    {
      id: 'c5',
      title: 'Accra Solar Microgrid Installation (Phase II)',
      vendor_id: 'signal-works',
      vendor_name: 'Signal Works',
      value: '$48,000',
      status: 'draft',
      date: 'Open Bidding • Q1 2027',
      sector: 'Renewable Energy',
      description: 'Turnkey 120kW commercial solar + LiFePO4 storage installation across 3 SEN partner warehouse depots in Accra and Tema.'
    },
    {
      id: 'c6',
      title: 'West Africa Cold-Chain Agro Logistics Corridor',
      vendor_id: 'northline-market',
      vendor_name: 'Northline Market',
      value: '$34,500',
      status: 'review',
      date: 'Bidding Active • 7d left',
      sector: 'Logistics & Supply Chain',
      description: 'Temperature-controlled transport, customs brokerage, and port clearance for 18 monthly agro-export shipments (Accra–Abidjan–Lagos).'
    },
    {
      id: 'c7',
      title: 'Multi-Currency Escrow & Payment Gateway Audit',
      vendor_id: 'bright-ledger',
      vendor_name: 'Bright Ledger Advisory',
      value: '$19,800',
      status: 'draft',
      date: 'Bidding Open',
      sector: 'Fintech & Compliance',
      description: 'End-to-end PCI-DSS security review, Bank of Ghana regulatory readiness, and automated ledger reconciliation for SEN commerce rails.'
    },
    {
      id: 'c8',
      title: 'Pan-African Executive Brand & Summit Production',
      vendor_id: 'studio-frame',
      vendor_name: 'Studio Frame',
      value: '$22,000',
      status: 'active',
      date: 'Active • Milestone 2',
      sector: 'Creative Services',
      description: 'Full visual identity, 4K livestream broadcast production, exhibition booths, and sponsor collateral for SEN Annual Commercial Summit.'
    },
    {
      id: 'c9',
      title: 'Enterprise Cloud Backup & Zero-Trust SOC Retainer',
      vendor_id: 'signal-works',
      vendor_name: 'Signal Works',
      value: '$16,200',
      status: 'expiring',
      date: 'Renewal Bidding Open',
      sector: 'Technology',
      description: '24/7 managed SOC threat monitoring, automated disaster recovery, and SLA 99.95% uptime commitment for SEN enterprise members.'
    }
  ];

  const insExtraC = db.prepare(`
    INSERT OR IGNORE INTO contracts (id, title, vendor_id, vendor_name, value, status, date, sector, description, award_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'bidding')
  `);
  for (const ec of extraContracts) {
    insExtraC.run(ec.id, ec.title, ec.vendor_id, ec.vendor_name, ec.value, ec.status, ec.date, ec.sector, ec.description);
  }

  // Ensure EVERY contract in the pipeline has a dedicated 1:1 Active Bidding Room in rfps + starter competitive bids
  const allContracts = db.prepare('SELECT * FROM contracts ORDER BY rowid ASC').all();
  const bidderPool = [
    { id: 'usr-partner', name: 'Studio Frame Collective', timeline: '4 Weeks' },
    { id: 'northline-market', name: 'Northline Commercial Ops', timeline: '5 Weeks' },
    { id: 'signal-works', name: 'Signal Works Engineering', timeline: '3 Weeks' },
    { id: 'bright-ledger', name: 'Bright Ledger Advisory', timeline: '6 Weeks' },
    { id: 'harbor-table', name: 'Harbor Enterprise Group', timeline: '4 Weeks' }
  ];

  const todayMs = Date.now();
  allContracts.forEach((c, idx) => {
    let linkedRfpId = c.rfp_id;
    if (!linkedRfpId) {
      linkedRfpId = `rfp-room-${c.id}`;
      const existingRfp = db.prepare('SELECT id FROM rfps WHERE id = ?').get(linkedRfpId);
      const deadlineStr = new Date(todayMs + (8 + (idx * 3) % 18) * 86400000).toISOString().slice(0, 10);
      const desc = c.description || `Dedicated competitive bidding room for "${c.title}" (${c.sector || 'Commercial'}). Vendors compete on price, delivery SLA, and compliance readiness.`;
      if (!existingRfp) {
        db.prepare(`
          INSERT INTO rfps (id, title, sector, budget_ceiling, deadline, description, status, contract_id)
          VALUES (?, ?, ?, ?, ?, ?, 'open', ?)
        `).run(linkedRfpId, c.title, c.sector || 'General Business', c.value || '$10,000', deadlineStr, desc, c.id);
      } else {
        db.prepare('UPDATE rfps SET contract_id = ? WHERE id = ?').run(c.id, linkedRfpId);
      }
      db.prepare('UPDATE contracts SET rfp_id = ?, description = COALESCE(NULLIF(description, \'\'), ?) WHERE id = ?').run(linkedRfpId, desc, c.id);
    }

    // Seed 2-3 competitive starter bids per contract bidding room if none exist yet
    const existingBidCnt = db.prepare('SELECT COUNT(*) as cnt FROM bids WHERE rfp_id = ?').get(linkedRfpId).cnt;
    if (existingBidCnt === 0) {
      const ceilingNum = parseFloat(String(c.value || '10000').replace(/[^0-9.]/g, '')) || 10000;
      const insBid = db.prepare(`
        INSERT INTO bids (id, rfp_id, vendor_id, vendor_name, bid_amount, timeline, proposal, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'submitted')
      `);
      const factors = [0.95, 0.89, 0.84];
      for (let bIdx = 0; bIdx < 3; bIdx++) {
        const bidder = bidderPool[(idx + bIdx) % bidderPool.length];
        const quote = Math.max(500, Math.round((ceilingNum * factors[bIdx]) / 50) * 50);
        const bidId = `bid-seed-${c.id}-${bIdx + 1}`;
        const propText = bIdx === 2
          ? `Competitive value bid with dedicated Accra project manager, milestone escrow guarantees, and full ORC/GRA compliance documents ready for immediate verification.`
          : (bIdx === 1
            ? `Streamlined delivery proposal offering ${bidder.timeline} turnaround with weekly progress reporting and 12-month warranty.`
            : `Comprehensive turnkey execution package backed by senior SEN verified specialists.`);
        insBid.run(bidId, linkedRfpId, bidder.id, bidder.name, `$${quote.toLocaleString()}`, bidder.timeline, propText);
      }
    }
  });

  // Pre-seed one contract (c3) in "awarded_pending_docs" with 2 sample uploaded compliance docs so Backdoor Verification Vault can be tested right away
  const c3 = db.prepare("SELECT * FROM contracts WHERE id = 'c3'").get();
  if (c3 && (!c3.award_status || c3.award_status === 'bidding')) {
    const c3RfpId = c3.rfp_id || 'rfp-room-c3';
    const winningBid = db.prepare('SELECT * FROM bids WHERE rfp_id = ? ORDER BY rowid DESC LIMIT 1').get(c3RfpId);
    if (winningBid) {
      db.prepare("UPDATE bids SET status = 'accepted' WHERE id = ?").run(winningBid.id);
      db.prepare("UPDATE bids SET status = 'rejected' WHERE rfp_id = ? AND id != ?").run(c3RfpId, winningBid.id);
      db.prepare("UPDATE rfps SET status = 'awarded', awarded_bid_id = ? WHERE id = ?").run(winningBid.id, c3RfpId);
      db.prepare(`
        UPDATE contracts
        SET status = 'review', date = '🔒 Awarded • Pending Verification Docs',
            award_status = 'awarded_pending_docs', awarded_bid_id = ?, awarded_vendor_id = ?,
            awarded_vendor_name = ?, awarded_amount = ?, awarded_at = datetime('now')
        WHERE id = 'c3'
      `).run(winningBid.id, winningBid.vendor_id || 'usr-partner', winningBid.vendor_name, winningBid.bid_amount);

      const sampleDoc1 = 'data:text/plain;base64,' + Buffer.from('OFFICIAL ORC GHANA CERTIFICATE OF INCORPORATION\nEntity: ' + winningBid.vendor_name + '\nAct: Companies Act, 2019 (Act 992)\nStatus: Active & Good Standing').toString('base64');
      const sampleDoc2 = 'data:text/plain;base64,' + Buffer.from('GHANA REVENUE AUTHORITY (GRA)\nTAX CLEARANCE CERTIFICATE (TCC)\nTaxpayer: ' + winningBid.vendor_name + '\nStatus: Cleared for Commercial Tender Verification').toString('base64');

      const insDoc = db.prepare(`
        INSERT OR IGNORE INTO contract_documents (
          id, contract_id, rfp_id, doc_type, doc_label, required, uploaded_by, uploaded_by_name,
          filename, mime, file_size, file_data, verification_status, reviewer_note, verified_by, verified_at
        ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, 'text/plain', ?, ?, ?, ?, ?, ?)
      `);
      insDoc.run('cdoc-seed-1', 'c3', c3RfpId, 'orc_cert', 'ORC Certificate of Incorporation / Business Registration', winningBid.vendor_id || 'usr-partner', winningBid.vendor_name, 'ORC_Certificate_Verified.txt', 165, sampleDoc1, 'verified', 'Verified against ORC registry.', 'Fafali Kpogli', new Date().toISOString());
      insDoc.run('cdoc-seed-2', 'c3', c3RfpId, 'tax_clearance', 'GRA Tax Clearance Certificate (TCC)', winningBid.vendor_id || 'usr-partner', winningBid.vendor_name, 'GRA_Tax_Clearance_2026.txt', 142, sampleDoc2, 'pending', '', '', '');
    }
  }
} catch (e) {
  console.error('Contracts bidding room & verification seed skipped:', e.message);
}

// ============================================================================
// CALENDAR REMINDERS & "MY SECRETARY" AI CALENDAR AGENT ENGINE
// ============================================================================
try { db.exec("ALTER TABLE calendar_appointments ADD COLUMN reminder_minutes INTEGER DEFAULT 30;"); } catch (e) { }

db.exec(`
  CREATE TABLE IF NOT EXISTS calendar_reminders (
    id TEXT PRIMARY KEY,
    user_id TEXT DEFAULT '',
    appointment_id TEXT DEFAULT '',
    title TEXT NOT NULL,
    reminder_date TEXT NOT NULL,
    reminder_time TEXT NOT NULL DEFAULT '09:00 AM',
    lead_minutes INTEGER DEFAULT 30,
    priority TEXT NOT NULL DEFAULT 'high',
    channel TEXT NOT NULL DEFAULT 'both',
    notes TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    snoozed_until TEXT DEFAULT '',
    created_by_agent INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS secretary_messages (
    id TEXT PRIMARY KEY,
    user_id TEXT DEFAULT '',
    sender TEXT NOT NULL,
    message TEXT NOT NULL,
    actions_json TEXT DEFAULT '[]',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

function formatYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 540; // 9:00 AM default
  const raw = String(timeStr).trim().toUpperCase();
  const m12 = raw.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const mins = parseInt(m12[2] || '0', 10);
    const meridiem = m12[3];
    if (meridiem === 'PM' && h !== 12) h += 12;
    if (meridiem === 'AM' && h === 12) h = 0;
    return h * 60 + mins;
  }
  const m24 = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (m24) {
    return parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
  }
  return 540;
}

function minutesTo12h(totalMins) {
  const clamped = ((totalMins % 1440) + 1440) % 1440;
  let h = Math.floor(clamped / 60);
  const m = clamped % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

// ============================================================================
// PERSONAL AI SECRETARY SETTINGS, HELPERS & MULTI-DOMAIN ASSISTANT ENGINE
// ============================================================================
db.exec(`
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
`);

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

  db.prepare(`
    UPDATE secretary_settings
    SET assistant_name = ?, tone = ?, work_start_hour = ?, work_end_hour = ?,
        include_weekends = ?, default_slot_minutes = ?, default_reminder_lead = ?,
        auto_remind_appointments = ?, auto_follow_up_associates = ?,
        market_alert_threshold = ?, default_currency = ?, daily_brief_time = ?,
        focus_areas_json = ?, persona_notes = ?, updated_at = datetime('now')
    WHERE user_id = ?
  `).run(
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
      storeName: store ? store.name : `${(user && user.name) || 'Your'} Store`,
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
  const userName = (user && user.name) ? user.name.split(/\s+/)[0] : 'Partner';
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

  const welcomeText = `Hello ${userName}! I'm **${settings.assistantName}**, your dedicated personal AI assistant on SEN.\n\nI can manage your:\n• **Calendar & Reminders** (${snap.calendar.upcomingCount} upcoming, ${snap.calendar.activeRemindersCount} reminders)\n• **Associates & Connections** (${snap.associates.totalCount} associates across ${snap.associates.countryCount} countries, ${snap.associates.pendingIncomingCount} pending requests)\n• **Marketplace & Store** (${snap.marketplace.totalProducts} products tracked, ${snap.marketplace.lowStockCount} low-stock alerts, ${snap.marketplace.ordersCount} orders)\n\nNext open days: ${topOpen.map(d => `**${d.label}** (${d.date})`).join(' and ') || 'available on request'}. Type any command or open **Parameters** to customize my name, tone, hours & alerts!`;

  db.prepare(`
    INSERT INTO secretary_messages (id, user_id, sender, message, actions_json)
    VALUES (?, ?, 'secretary', ?, ?)
  `).run('sec-welcome-' + crypto.randomUUID(), userId, welcomeText, JSON.stringify(topOpen.map(d => ({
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
      label: `${friendlyRel}, ${monthAbbrs[dt.getMonth()]} ${dt.getDate()}`,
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

  const isoMatch = lower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];

  if (/\btoday\b/.test(lower)) return formatYMD(base);
  if (/\btomorrow\b|\btmrw\b|\btmr\b/.test(lower)) {
    base.setDate(base.getDate() + 1);
    return formatYMD(base);
  }
  const inDaysMatch = lower.match(/\bin\s+(\d{1,2})\s+days?\b/);
  if (inDaysMatch) {
    base.setDate(base.getDate() + parseInt(inDaysMatch[1], 10));
    return formatYMD(base);
  }

  const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < weekdays.length; i++) {
    const rx = new RegExp(`\\b(?:next\\s+)?${weekdays[i]}\\b`);
    if (rx.test(lower)) {
      let diff = (i - base.getDay() + 7) % 7;
      if (diff === 0 || lower.includes(`next ${weekdays[i]}`)) diff = diff === 0 ? 7 : diff;
      base.setDate(base.getDate() + diff);
      return formatYMD(base);
    }
  }

  const months = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
    sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };
  const monthDayMatch = lower.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?\b/);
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
  const m12 = raw.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const min = parseInt(m12[2] || '0', 10);
    const ap = m12[3].toUpperCase();
    if (h >= 1 && h <= 12 && min >= 0 && min < 60) {
      return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ap}`;
    }
  }
  const m24 = raw.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (m24) {
    const total = parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
    return minutesTo12h(total);
  }
  if (/\bmorning\b/i.test(raw)) return '09:30 AM';
  if (/\bafternoon\b/i.test(raw)) return '02:00 PM';
  if (/\bevening\b/i.test(raw)) return '05:00 PM';
  return null;
}

function runMySecretaryAgent(user, promptText) {
  const userId = (user && user.id) || 'usr-admin';
  const userName = (user && user.name) ? user.name.split(/\s+/)[0] : 'Director';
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
    if (settings.tone === 'friendly') return `Sure thing, ${userName}! `;
    if (settings.tone === 'proactive') return `On it, ${userName}! `;
    return prefix || `Done, ${userName}. `;
  };

  // A1: Accept or Deny incoming partner request
  const prRespondMatch = lower.match(/\b(accept|approve|confirm|deny|decline|reject)\b.*\b(?:partner\s+)?request\b(?:\s+from)?\s*(.*)$/i)
    || lower.match(/\b(accept|approve|deny|decline|reject)\b\s+([a-z][a-z\s.'-]{1,40})$/i);
  if (prRespondMatch && (lower.includes('request') || lower.includes('partner') || lower.includes('connection'))) {
    const actionWord = prRespondMatch[1].toLowerCase();
    const decision = ['accept', 'approve', 'confirm'].includes(actionWord) ? 'accepted' : 'denied';
    const targetRaw = (prRespondMatch[2] || '').replace(/\b(please|now|request|partner|from)\b/gi, '').trim().toLowerCase();
    const prData = getUserPartnerRequestsForSecretary(user);
    const pendingIn = prData.incoming.filter(r => r.status === 'pending');

    if (pendingIn.length === 0) {
      return {
        intent: 'partner_request_none',
        reply: `${toneOpen('')}You have no pending incoming partner requests right now, ${userName}.`,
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
        reply: `I couldn't find a pending request matching "${targetRaw}". Here are your pending incoming requests:\n\n${pendingIn.map(r => `• **${r.sender_name}** (${r.sender_company || r.sender_role})`).join('\n')}`,
        actions: pendingIn.slice(0, 4).map(r => ({ type: 'partner_request_pending', id: r.id, senderName: r.sender_name, senderCompany: r.sender_company })),
        openDays: openInfo.recommended
      };
    }

    db.prepare("UPDATE partner_requests SET status = ?, responded_at = datetime('now') WHERE id = ?").run(decision, matchReq.id);
    try {
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, ?, 0, 'directory', 'grid')
      `).run(
        'notif-' + crypto.randomUUID(),
        matchReq.sender_id,
        decision === 'accepted' ? `🤝 Partner Request Accepted: ${user.name}` : `Partner Request Update: ${user.name}`,
        decision === 'accepted'
          ? `${user.name} accepted your partner request via ${agentName}. You can now collaborate directly!`
          : `${user.name} declined your partner request at this time.`,
        decision === 'accepted' ? 'Partner Connected 🤝' : 'Partner Update'
      );
    } catch (e) {}

    return {
      intent: 'respond_partner_request',
      mutated: 'associates',
      partnerRequestUpdated: { id: matchReq.id, status: decision },
      reply: `${toneOpen()}I have **${decision}** the partner request from **${matchReq.sender_name}**${matchReq.sender_company ? ` (${matchReq.sender_company})` : ''}.`,
      actions: [{ type: 'partner_request_responded', id: matchReq.id, senderName: matchReq.sender_name, status: decision }],
      openDays: openInfo.recommended
    };
  }

  // A2: Add a new associate directly to Associate Directory
  const addAssocMatch = text.match(/\b(?:add|create|register)\s+(?:a\s+|new\s+)?(?:associate|partner|vendor)\s+([A-Z][a-zA-Z0-9\s.'-]{1,60}?)(?:\s+(?:at|from|company)\s+([A-Za-z0-9\s&.'-]{2,60}?))?(?:\s+in\s+([A-Za-z\s]{2,40}?))?(?:\s+(?:as|for|category|sector)\s+([A-Za-z\s&/-]{2,40}))?$/i);
  if (addAssocMatch && /\b(associate|vendor)\b/i.test(lower)) {
    const aName = addAssocMatch[1].trim();
    const aCompany = (addAssocMatch[2] || aName + ' Group').trim();
    const aCountry = (addAssocMatch[3] || 'Ghana').trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    const aType = (addAssocMatch[4] || 'Commercial Partner').trim();
    const vendorId = 'vendor-' + crypto.randomUUID().slice(0, 12);
    const initials = aName.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'AS';

    db.prepare(`
      INSERT INTO vendors (id, name, company, type, country, phone, email, photo, activities, pricing)
      VALUES (?, ?, ?, ?, ?, '', '', ?, ?, ?)
    `).run(
      vendorId, aName, aCompany, aType, aCountry, initials,
      JSON.stringify([`${aType} Services`, 'Added via ' + agentName]),
      JSON.stringify([{ label: 'Initial Consultation', amount: `${settings.defaultCurrency} 500` }])
    );

    const createdVendor = db.prepare('SELECT * FROM vendors WHERE id = ?').get(vendorId);
    return {
      intent: 'add_associate',
      mutated: 'associates',
      createdAssociate: createdVendor,
      reply: `${toneOpen()}Added **${aName}** (**${aCompany}**) to your Associate Directory:\n\n• **Country:** ${aCountry}\n• **Category:** ${aType}\n• **Status:** Listed & searchable across the directory.`,
      actions: [{ type: 'associate_added', id: vendorId, name: aName, company: aCompany, country: aCountry }],
      openDays: openInfo.recommended
    };
  }

  // A3: Send a partner connection request
  const connectMatch = text.match(/\b(?:connect\s+with|send\s+(?:a\s+)?partner\s+request\s+to|add\s+partner|request\s+partnership\s+with)\s+([A-Za-z0-9\s&.'-]{2,60})/i);
  if (connectMatch) {
    const query = connectMatch[1].replace(/\b(please|as a partner|now|today)\b.*$/i, '').trim();
    const vendor = db.prepare('SELECT * FROM vendors WHERE lower(name) LIKE ? OR lower(company) LIKE ? LIMIT 1')
      .get(`%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`);
    const targetUser = !vendor
      ? db.prepare('SELECT id, name, company, email FROM users WHERE id != ? AND (lower(name) LIKE ? OR lower(company) LIKE ?) LIMIT 1')
          .get(userId, `%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`)
      : null;

    if (!vendor && !targetUser) {
      return {
        intent: 'associate_not_found',
        reply: `I couldn't find an associate or member matching **"${query}"**. Try *"list associates"* to see available partners or *"add associate ${query} at Company in Ghana"*.`,
        actions: [],
        openDays: openInfo.recommended
      };
    }

    const reqId = 'preq-' + crypto.randomUUID();
    const recName = vendor ? vendor.name : targetUser.name;
    const recComp = vendor ? vendor.company : (targetUser.company || '');
    const recEmail = vendor ? (vendor.email || '') : (targetUser.email || '');
    const recId = targetUser ? targetUser.id : (vendor ? vendor.id : '');
    const msg = `Hi ${recName}, ${user.name || 'I'} would like to connect as verified business partners on SEN (sent via ${agentName}).`;

    db.prepare(`
      INSERT INTO partner_requests (
        id, sender_id, sender_name, sender_role, sender_company, sender_avatar,
        recipient_id, recipient_name, recipient_email, vendor_id, vendor_name, vendor_company, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(
      reqId, userId, user.name || 'SEN Member', user.role || 'Business Partner', user.company || '', user.avatar || 'SM',
      recId, recName, recEmail, vendor ? vendor.id : '', vendor ? vendor.name : recName, recComp, msg
    );

    if (settings.autoFollowUpAssociates) {
      const fuDate = new Date();
      fuDate.setDate(fuDate.getDate() + 3);
      db.prepare(`
        INSERT INTO calendar_reminders (
          id, user_id, appointment_id, title, reminder_date, reminder_time,
          lead_minutes, priority, channel, notes, status, created_by_agent
        ) VALUES (?, ?, '', ?, ?, '10:00 AM', ?, 'normal', 'both', ?, 'active', 1)
      `).run('rem-' + crypto.randomUUID(), userId, `Follow up partner request: ${recName}`, formatYMD(fuDate), leadMins, `Auto-follow-up set by ${agentName}.`);
    }

    return {
      intent: 'send_partner_request',
      mutated: 'associates',
      createdPartnerRequest: { id: reqId, recipientName: recName, recipientCompany: recComp, status: 'pending' },
      reply: `${toneOpen()}Sent a partner connection request to **${recName}** (${recComp || 'SEN Associate'})${settings.autoFollowUpAssociates ? ' and added a 3-day follow-up reminder on your calendar' : ''}!`,
      actions: [{ type: 'partner_request_sent', id: reqId, recipientName: recName, recipientCompany: recComp }],
      openDays: openInfo.recommended
    };
  }

  // A4: Show pending partner requests / List or search associates
  const isAssocListIntent = /\b(associates?|partners?\s+in|partner\s+requests?|pending\s+requests?|directory|by\s+country)\b/i.test(lower)
    && !/\b(schedule|book|remind|meeting|call|sync)\b/i.test(lower);
  if (isAssocListIntent) {
    const prData = getUserPartnerRequestsForSecretary(user);
    const pendingIn = prData.incoming.filter(r => r.status === 'pending');

    if (/\brequest/i.test(lower)) {
      let reply = `${toneOpen('Here are your partner requests, ' + userName + ':\n\n')}`;
      reply += `**Incoming Pending (${pendingIn.length}):**\n`;
      reply += pendingIn.length
        ? pendingIn.map(r => `• **${r.sender_name}** (${r.sender_company || r.sender_role}) — "${(r.message || '').slice(0, 70)}"`).join('\n')
        : '• No pending incoming requests.';
      const pendingOut = prData.outgoing.filter(r => r.status === 'pending');
      reply += `\n\n**Outgoing Pending (${pendingOut.length}):**\n`;
      reply += pendingOut.length
        ? pendingOut.map(r => `• **${r.recipient_name}** (${r.recipient_company || 'Associate'})`).join('\n')
        : '• No pending outgoing requests.';
      return {
        intent: 'list_partner_requests',
        reply,
        actions: pendingIn.slice(0, 4).map(r => ({ type: 'partner_request_pending', id: r.id, senderName: r.sender_name, senderCompany: r.sender_company })),
        openDays: openInfo.recommended
      };
    }

    const allVendors = db.prepare('SELECT id, name, company, type, country, email, phone FROM vendors ORDER BY country ASC, name ASC').all();
    const countryMatch = text.match(/\bin\s+([A-Za-z\s]{3,30}?)(?:\s|$|[.,!?])/i);
    let filtered = allVendors;
    let filterDesc = 'all countries';
    if (countryMatch) {
      const cTerm = countryMatch[1].trim().toLowerCase();
      const byC = allVendors.filter(v => (v.country || 'Ghana').toLowerCase().includes(cTerm));
      if (byC.length > 0) { filtered = byC; filterDesc = countryMatch[1].trim(); }
    } else {
      const catMatch = text.match(/\b(logistics|creative|technology|tech|energy|solar|legal|finance|fintech|marketing|consulting|retail|wholesale|agro)\b/i);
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
    const summaryLine = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} (${n})`).join(', ');
    const shown = filtered.slice(0, 6);
    const reply = `${toneOpen()}Found **${filtered.length} associate${filtered.length === 1 ? '' : 's'}** (${filterDesc}):\n\n${shown.map(v => `• **${v.name}** — ${v.company} • *${v.type}* [${v.country || 'Ghana'}]`).join('\n')}\n\n**Network by Country:** ${summaryLine || 'Ghana (0)'}${pendingIn.length ? `\n\n🔔 You also have **${pendingIn.length}** pending incoming partner request${pendingIn.length === 1 ? '' : 's'}.` : ''}`;

    return {
      intent: 'list_associates',
      reply,
      actions: shown.slice(0, 3).map(v => ({ type: 'associate_card', id: v.id, name: v.name, company: v.company, country: v.country || 'Ghana' })),
      openDays: openInfo.recommended
    };
  }

  // M1: List / Create a new product in the user's storefront
  const createProdMatch = text.match(/\b(?:list|add|post|create|publish)\s+(?:a\s+|new\s+)?(?:(wholesale|retail)\s+)?(?:product|item|ware)\s+["']?([^"']+?)["']?(?:\s+(?:at|for|price)\s*(?:[$₵£€]|USD|GHS)?\s*(\d+(?:\.\d{1,2})?))(?:\s+(?:(wholesale|retail)))?(?:\s+(?:stock|qty|quantity)\s+(\d+))?(?:\s+(?:category|in)\s+([A-Za-z\s&]+))?$/i);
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
      db.prepare(`
        INSERT INTO stores (id, user_id, name, tagline, description, whatsapp_number, category, logo, location)
        VALUES (?, ?, ?, 'Personal SEN storefront', ?, ?, ?, ?, 'Accra, Ghana')
      `).run(storeId, userId, `${user.name || 'Partner'}'s Store`, `Managed by ${agentName}.`, wa, category, (user && user.avatar) || 'ST');
      store = { id: storeId, whatsapp_number: wa, name: `${user.name || 'Partner'}'s Store` };
    }

    const prodId = 'prod-' + crypto.randomUUID();
    const minOrderQty = marketType === 'wholesale' ? 10 : 1;
    const wholesalePrice = marketType === 'wholesale' ? pPrice : 0;
    db.prepare(`
      INSERT INTO products (
        id, store_id, user_id, title, description, price, currency, category, status, images_json, whatsapp_number,
        stock_qty, market_type, min_order_qty, wholesale_price, unit_label
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', '[]', ?, ?, ?, ?, ?, ?)
    `).run(
      prodId, store.id, userId, pTitle, `Listed via ${agentName} personal assistant.`,
      pPrice, settings.defaultCurrency, category, store.whatsapp_number,
      stockQty, marketType, minOrderQty, wholesalePrice, marketType === 'wholesale' ? 'carton' : 'unit'
    );

    const createdProd = db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
    return {
      intent: 'marketplace_create_product',
      mutated: 'marketplace',
      createdProduct: createdProd,
      reply: `${toneOpen()}Listed **${pTitle}** in **${store.name}**:\n\n• **Price:** ${settings.defaultCurrency} ${pPrice.toLocaleString()}\n• **Market:** ${marketType.toUpperCase()}${marketType === 'wholesale' ? ` (MOQ ${minOrderQty})` : ''}\n• **Stock:** ${stockQty} units\n• **Category:** ${category}`,
      actions: [{ type: 'product_created', id: prodId, title: pTitle, price: pPrice, currency: settings.defaultCurrency, marketType, stockQty }],
      openDays: openInfo.recommended
    };
  }

  // M2: Update product price or stock
  const priceUpdateMatch = text.match(/\b(?:update|change|set)\s+(?:the\s+)?price\s+(?:of|for)\s+["']?([^"']+?)["']?\s+to\s+(?:[$₵£€]|USD|GHS)?\s*(\d+(?:\.\d{1,2})?)/i);
  if (priceUpdateMatch) {
    const kw = priceUpdateMatch[1].trim();
    const newPrice = parseFloat(priceUpdateMatch[2]);
    const prod = isExec
      ? db.prepare('SELECT * FROM products WHERE lower(title) LIKE ? LIMIT 1').get(`%${kw.toLowerCase()}%`)
      : db.prepare('SELECT * FROM products WHERE user_id = ? AND lower(title) LIKE ? LIMIT 1').get(userId, `%${kw.toLowerCase()}%`);
    if (!prod) {
      return {
        intent: 'marketplace_not_found',
        reply: `I couldn't find a product you own matching **"${kw}"**. Say *"show my products"* to list your active wares.`,
        actions: [],
        openDays: openInfo.recommended
      };
    }
    db.prepare("UPDATE products SET price = ?, updated_at = datetime('now') WHERE id = ?").run(newPrice, prod.id);
    return {
      intent: 'marketplace_update_product',
      mutated: 'marketplace',
      reply: `${toneOpen()}Updated price of **${prod.title}** from ${prod.currency} ${prod.price} to **${prod.currency} ${newPrice}**.`,
      actions: [{ type: 'product_updated', id: prod.id, title: prod.title, price: newPrice }],
      openDays: openInfo.recommended
    };
  }

  const stockUpdateMatch = text.match(/\b(restock|set\s+stock\s+(?:of|for)|update\s+stock\s+(?:of|for))\s+["']?([^"']+?)["']?\s+(?:by|to)\s+(\d+)/i);
  if (stockUpdateMatch) {
    const isAdd = stockUpdateMatch[1].toLowerCase().includes('restock');
    const kw = stockUpdateMatch[2].trim();
    const qty = parseInt(stockUpdateMatch[3], 10);
    const prod = isExec
      ? db.prepare('SELECT * FROM products WHERE lower(title) LIKE ? LIMIT 1').get(`%${kw.toLowerCase()}%`)
      : db.prepare('SELECT * FROM products WHERE user_id = ? AND lower(title) LIKE ? LIMIT 1').get(userId, `%${kw.toLowerCase()}%`);
    if (!prod) {
      return {
        intent: 'marketplace_not_found',
        reply: `I couldn't find a product you own matching **"${kw}"** to restock.`,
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
      reply: `${toneOpen()}Updated inventory for **${prod.title}**: **${nextQty} units** now in stock (${isAdd ? `+${qty} added` : 'set directly'}).`,
      actions: [{ type: 'product_updated', id: prod.id, title: prod.title, stockQty: nextQty }],
      openDays: openInfo.recommended
    };
  }

  // M3: Marketplace order status update
  const ordUpdateMatch = text.match(/\b(?:mark|set|update)\s+order\s+(ORD-[A-Z0-9-]+)\s+(?:as|to)\s+(pending|confirmed|shipped|delivered|cancelled)\b/i);
  if (ordUpdateMatch) {
    const ordId = ordUpdateMatch[1].toUpperCase();
    const newStatus = ordUpdateMatch[2].toLowerCase();
    const existingOrd = db.prepare('SELECT * FROM marketplace_orders WHERE upper(id) = ?').get(ordId);
    if (!existingOrd) {
      return { intent: 'order_not_found', reply: `I couldn't find order **${ordId}**.`, actions: [], openDays: openInfo.recommended };
    }
    db.prepare('UPDATE marketplace_orders SET status = ? WHERE id = ?').run(newStatus, existingOrd.id);
    return {
      intent: 'marketplace_order_updated',
      mutated: 'marketplace',
      reply: `${toneOpen()}Updated order **${existingOrd.id}** status to **${newStatus.toUpperCase()}**.`,
      actions: [{ type: 'order_updated', id: existingOrd.id, status: newStatus }],
      openDays: openInfo.recommended
    };
  }

  // M4: Marketplace summary / low stock / products / orders / search
  const isMarketIntent = /\b(marketplace|market|my\s+store|my\s+products|low\s+stock|inventory|wholesale|retail|orders?)\b/i.test(lower)
    && !/\b(remind|schedule|book\s+meeting)\b/i.test(lower);
  if (isMarketIntent) {
    const snap = buildSecretaryWorkspaceSnapshot(user);
    if (/\blow\s+stock|inventory|alert/i.test(lower)) {
      const prods = (isExec
        ? db.prepare('SELECT * FROM products ORDER BY stock_qty ASC').all()
        : db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY stock_qty ASC').all(userId)
      ).filter(p => Number(p.stock_qty ?? 0) <= settings.marketAlertThreshold);
      if (prods.length === 0) {
        return {
          intent: 'marketplace_low_stock',
          reply: `${toneOpen()}All your tracked products are comfortably above your low-stock threshold (**${settings.marketAlertThreshold} units**)!`,
          actions: [],
          openDays: openInfo.recommended
        };
      }
      return {
        intent: 'marketplace_low_stock',
        reply: `⚠️ **${prods.length} product${prods.length === 1 ? '' : 's'} at or below your threshold (${settings.marketAlertThreshold} units):**\n\n${prods.slice(0, 6).map(p => `• **${p.title}** — ${p.stock_qty} left (${p.currency} ${p.price})`).join('\n')}\n\nSay *"restock product name by 20"* or adjust stock directly inside the **Marketplace** tab.`,
        actions: prods.slice(0, 3).map(p => ({ type: 'product_low_stock', id: p.id, title: p.title, stockQty: p.stock_qty })),
        openDays: openInfo.recommended
      };
    }

    if (/\border/i.test(lower)) {
      const orders = isExec
        ? db.prepare('SELECT * FROM marketplace_orders ORDER BY rowid DESC LIMIT 6').all()
        : db.prepare('SELECT * FROM marketplace_orders WHERE buyer_id = ? ORDER BY rowid DESC LIMIT 6').all(userId);
      if (orders.length === 0) {
        return { intent: 'marketplace_orders', reply: `${toneOpen()}No marketplace orders found yet for your account.`, actions: [], openDays: openInfo.recommended };
      }
      return {
        intent: 'marketplace_orders',
        reply: `📦 **Recent Marketplace Orders (${orders.length}):**\n\n${orders.map(o => `• **${o.id}** — ${o.currency} ${o.total_amount} [${String(o.status).toUpperCase()}] • ${o.buyer_name}`).join('\n')}`,
        actions: orders.slice(0, 3).map(o => ({ type: 'order_summary', id: o.id, status: o.status, totalAmount: o.total_amount })),
        openDays: openInfo.recommended
      };
    }

    let prods = isExec || /\bsearch|find|browse\b/i.test(lower)
      ? db.prepare('SELECT * FROM products ORDER BY rowid DESC').all()
      : db.prepare('SELECT * FROM products WHERE user_id = ? ORDER BY rowid DESC').all(userId);
    if (prods.length === 0) prods = db.prepare('SELECT * FROM products ORDER BY rowid DESC').all();
    if (/\bwholesale\b/i.test(lower) && !/\bretail\b/i.test(lower)) {
      prods = prods.filter(p => p.market_type === 'wholesale' || p.market_type === 'both');
    } else if (/\bretail\b/i.test(lower) && !/\bwholesale\b/i.test(lower)) {
      prods = prods.filter(p => !p.market_type || p.market_type === 'retail' || p.market_type === 'both');
    }
    const qMatch = text.match(/\b(?:for|about)\s+([A-Za-z0-9\s]{2,30})/i);
    if (qMatch) {
      const kw = qMatch[1].trim().toLowerCase();
      const matched = prods.filter(p => (p.title || '').toLowerCase().includes(kw) || (p.category || '').toLowerCase().includes(kw));
      if (matched.length) prods = matched;
    }

    const shown = prods.slice(0, 5);
    const reply = `🛒 **Marketplace Snapshot — ${snap.marketplace.storeName}**\n• **Products:** ${snap.marketplace.totalProducts} (${snap.marketplace.wholesaleCount} wholesale, ${snap.marketplace.retailCount} retail)\n• **Low-Stock Alerts (≤${settings.marketAlertThreshold}):** ${snap.marketplace.lowStockCount}\n• **Orders:** ${snap.marketplace.ordersCount} (${snap.marketplace.pendingOrdersCount} active)\n\n**Top Listings (${shown.length}):**\n${shown.map(p => `• **${p.title}** — ${p.currency} ${p.price} • Stock: ${p.stock_qty ?? 0} [${String(p.market_type || 'retail').toUpperCase()}]`).join('\n') || '• No listings yet — try: *"list product Organic Shea Butter price 45 retail stock 30"*'}`;
    return { intent: 'marketplace_summary', reply, actions: [], openDays: openInfo.recommended };
  }

  // Intent 1: SET A REMINDER
  const isReminderIntent = /\b(remind|reminder|don'?t forget|alert me|notify me|ping me|set a reminder|add reminder)\b/i.test(lower)
    && !/\b(show|list|what|check|my)\s+(my\s+)?reminders?\b/i.test(lower);

  if (isReminderIntent) {
    const parsedDate = parseNaturalDateFromText(text) || (openInfo.chronological[0] ? openInfo.chronological[0].date : todayStr);
    const parsedTime = parseNaturalTimeFromText(text) || '09:00 AM';
    const priority = /\b(urgent|asap|critical|immediately|important)\b/i.test(lower) ? 'urgent' : 'high';

    let cleanTitle = text
      .replace(/^(please\s+)?(my\s+secretary[,:]?\s*)?(set\s+(?:a\s+)?reminder\s*(?:to|for|about)?\b|remind\s+me\s*(?:to|about|for)?\b|don'?t\s+forget\s*(?:to)?\b|alert\s+me\s*(?:to|about)?\b|notify\s+me\s*(?:to|about)?\b)\s*/i, '')
      .replace(/\b(today|tomorrow|tmrw|tmr|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|on\s+20\d{2}-\d{2}-\d{2}|in\s+\d{1,2}\s+days?)\b/gi, '')
      .replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
      .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
      .replace(/\b(in\s+the\s+)?(morning|afternoon|evening)\b/gi, '')
      .replace(/^\s*(to|about|for)\b\s*/i, '')
      .replace(/\s+/g, ' ')
      .replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '');

    if (!cleanTitle || cleanTitle.length < 3) cleanTitle = 'Executive Calendar Follow-up';
    else cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

    const remId = 'rem-' + crypto.randomUUID();
    db.prepare(`
      INSERT INTO calendar_reminders (
        id, user_id, appointment_id, title, reminder_date, reminder_time,
        lead_minutes, priority, channel, notes, status, created_by_agent
      ) VALUES (?, ?, '', ?, ?, ?, ?, ?, 'both', ?, 'active', 1)
    `).run(remId, userId, cleanTitle, parsedDate, parsedTime, leadMins, priority, `Scheduled by ${agentName} from: "${text.slice(0, 180)}"`);

    try {
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, body, category, is_read, action_tab, action_mode)
        VALUES (?, ?, ?, ?, 'Calendar Reminder 🔔', 0, 'calendar', 'month')
      `).run('notif-' + crypto.randomUUID(), userId, `🔔 Reminder Set: ${cleanTitle}`, `${agentName} set a ${priority} reminder for ${parsedDate} at ${parsedTime}.`);
    } catch (e) {}

    const createdReminder = db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(remId);
    const reply = `${toneOpen()}I've set a ${priority === 'urgent' ? '🔥 urgent' : '🔔 high-priority'} reminder:\n\n• **${cleanTitle}**\n• **Date:** ${parsedDate} at **${parsedTime}**\n• **Alert:** ${leadMins} min before (per your personal settings)`;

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
  const isScheduleIntent = /\b(schedule|book|arrange|set up|create|add)\b.*\b(meeting|appointment|call|sync|session|review|closing|mentorship|catch-?up|intro)\b/i.test(lower)
    || /\b(meeting|appointment|call|sync)\s+with\b/i.test(lower);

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
    const withMatch = text.match(/\bwith\s+([A-Z][a-zA-Z0-9&'.-]*(?:\s+[A-Z][a-zA-Z0-9&'.-]*){0,2})/);
    if (withMatch) {
      partnerName = withMatch[1].replace(/\b(On|At|Tomorrow|Today|Next|For|About|In)\b.*$/i, '').trim() || 'SEN Partner';
    } else {
      const withLower = text.match(/\bwith\s+([a-z][a-z0-9&'.-]*(?:\s+[a-z][a-z0-9&'.-]*)?)/i);
      if (withLower) {
        const candidate = withLower[1].replace(/\b(on|at|tomorrow|today|next|for|about|in)\b.*$/i, '').trim();
        if (candidate && candidate.length > 1) {
          partnerName = candidate.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }
      }
    }

    const matchedVendor = db.prepare('SELECT id, name, company, type, photo FROM vendors WHERE lower(name) LIKE ? OR lower(company) LIKE ? LIMIT 1')
      .get(`%${partnerName.toLowerCase()}%`, `%${partnerName.toLowerCase()}%`);
    const resolvedPartnerId = matchedVendor ? matchedVendor.id : ('partner-' + crypto.randomUUID().slice(0, 8));
    const resolvedPartnerName = matchedVendor ? matchedVendor.name : partnerName;
    const resolvedPartnerRole = matchedVendor ? `${matchedVendor.company || matchedVendor.type}` : 'Commercial Partner';
    const resolvedAvatar = (matchedVendor && matchedVendor.photo && matchedVendor.photo.length <= 3)
      ? matchedVendor.photo
      : resolvedPartnerName.split(/\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const aptType = /\brfp|bid|tender|contract\b/i.test(lower) ? 'rfp_review'
      : (/\bescrow|payout|closing|payment\b/i.test(lower) ? 'escrow_closing'
      : (/\bmentor|coaching|advisor\b/i.test(lower) ? 'mentorship' : 'partner_sync'));

    let title = '';
    const aboutMatch = text.match(/\b(?:about|regarding|for|re:)\s+([^,.!?]+)/i);
    if (aboutMatch) {
      const topic = aboutMatch[1].replace(/\b(today|tomorrow|at\s+\d.*|on\s+\w.*)$/i, '').trim();
      title = topic ? `${topic.charAt(0).toUpperCase() + topic.slice(1)} — ${resolvedPartnerName}` : '';
    }
    if (!title) {
      const typeTitles = {
        rfp_review: `RFP & Contract Review with ${resolvedPartnerName}`,
        escrow_closing: `Escrow Closing Session with ${resolvedPartnerName}`,
        mentorship: `Executive Mentorship Session with ${resolvedPartnerName}`,
        partner_sync: `Executive Partner Sync with ${resolvedPartnerName}`
      };
      title = typeTitles[aptType];
    }

    const aptId = 'apt-' + crypto.randomUUID();
    const notes = `Scheduled automatically by ${agentName}. Request: "${text.slice(0, 200)}"`;
    const briefing = generateAiBriefing({
      id: aptId, partner_name: resolvedPartnerName, partner_role: resolvedPartnerRole, partner_avatar: resolvedAvatar,
      title, appointment_date: targetDate, start_time: startTime, end_time: endTime, type: aptType, notes
    });

    const autoRem = settings.autoRemindAppointments ? leadMins : 0;
    db.prepare(`
      INSERT INTO calendar_appointments (
        id, user_id, partner_id, partner_name, partner_role, partner_avatar,
        title, appointment_date, start_time, end_time, type, location, meeting_link,
        notes, status, synced_from_partner, reminder_minutes, briefing_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Virtual Deal Studio', ?, ?, 'confirmed', 0, ?, ?)
    `).run(
      aptId, userId, resolvedPartnerId, resolvedPartnerName, resolvedPartnerRole, resolvedAvatar,
      title, targetDate, startTime, endTime, aptType,
      `https://sen.network/meet/${aptId.slice(-6)}`, notes, autoRem, JSON.stringify(briefing)
    );

    let createdReminder = null;
    const actions = [{ type: 'appointment_scheduled', id: aptId, title, date: targetDate, startTime, endTime, partnerName: resolvedPartnerName }];
    if (autoRem > 0) {
      const remId = 'rem-' + crypto.randomUUID();
      db.prepare(`
        INSERT INTO calendar_reminders (
          id, user_id, appointment_id, title, reminder_date, reminder_time,
          lead_minutes, priority, channel, notes, status, created_by_agent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'high', 'both', ?, 'active', 1)
      `).run(remId, userId, aptId, `Upcoming: ${title}`, targetDate, startTime, autoRem, `Auto-reminder ${autoRem} mins before meeting with ${resolvedPartnerName}.`);
      createdReminder = db.prepare('SELECT * FROM calendar_reminders WHERE id = ?').get(remId);
      actions.push({ type: 'reminder_created', id: remId, title: `Upcoming: ${title}`, date: targetDate, time: startTime, priority: 'high' });
    }

    const createdAppointment = db.prepare('SELECT * FROM calendar_appointments WHERE id = ?').get(aptId);
    const pickedOpenNote = !parseNaturalDateFromText(text)
      ? ` (Auto-picked your next open slot within ${settings.workStartHour}:00–${settings.workEndHour}:00!)`
      : '';

    const reply = `${toneOpen('All booked, ' + userName + '!')}${pickedOpenNote}\n\n• **Meeting:** ${title}\n• **When:** ${targetDate} • **${startTime} – ${endTime}** (${slotMins} min)\n• **Location:** Virtual Deal Studio${autoRem > 0 ? `\n• **Auto-Reminder:** ${autoRem} min prior 🔔` : ''}`;

    return { intent: 'schedule_appointment', mutated: 'calendar', reply, createdAppointment, createdReminder, actions, openDays: openInfo.recommended };
  }

  // Intent 3: SUGGEST OPEN DAYS / AVAILABILITY
  const isOpenDaysIntent = /\b(open\s*days?|free\s*days?|available|availability|suggest|when\s+am\s+i\s+free|empty\s+slots?|open\s+slots?|best\s+days?|next\s+open)\b/i.test(lower);
  if (isOpenDaysIntent) {
    const topDays = openInfo.recommended.slice(0, 5);
    if (topDays.length === 0) {
      return {
        intent: 'suggest_open_days',
        reply: `Your next 14 days (${settings.workStartHour}:00–${settings.workEndHour}:00) look heavily booked, ${userName}! Enable weekends in **Parameters** to widen your options.`,
        actions: [],
        openDays: []
      };
    }

    const lines = topDays.map((d, idx) =>
      `${idx + 1}. **${d.label}** (${d.date}) — *${d.availabilityLabel}* • Slots: ${d.freeSlots.slice(0, 3).map(s => s.startTime).join(', ')}`
    ).join('\n');

    return {
      intent: 'suggest_open_days',
      reply: `${toneOpen()}Best open days (${settings.workStartHour}:00–${settings.workEndHour}:00, ${slotMins}m slots):\n\n${lines}`,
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
  const isBriefIntent = /\b(brief|summary|agenda|upcoming|today|what'?s\s+on|my\s+schedule|my\s+reminders|check\s+reminders|show\s+reminders|status|overview)\b/i.test(lower);
  if (isBriefIntent) {
    const snap = buildSecretaryWorkspaceSnapshot(user);
    const nextApts = upcomingApts.slice(0, 3);
    const nextRems = activeReminders.slice(0, 3);
    const bestOpen = openInfo.recommended[0];

    let reply = `${toneOpen()}**${agentName} Personal Briefing** (${settings.dailyBriefTime} digest)\n\n`;
    reply += `📅 **Calendar:** ${snap.calendar.todayCount} today, ${snap.calendar.upcomingCount} upcoming • ${snap.calendar.activeRemindersCount} active reminder${snap.calendar.activeRemindersCount === 1 ? '' : 's'}\n`;
    if (nextApts.length > 0) reply += nextApts.map(a => `  • ${a.appointment_date} ${a.start_time} — **${a.title}**`).join('\n') + '\n';
    if (nextRems.length > 0) reply += nextRems.map(r => `  • 🔔 ${r.reminder_date} ${r.reminder_time} — ${r.title}`).join('\n') + '\n';
    reply += `\n🤝 **Associates:** ${snap.associates.totalCount} across ${snap.associates.countryCount} countries • **${snap.associates.pendingIncomingCount}** pending incoming request${snap.associates.pendingIncomingCount === 1 ? '' : 's'}\n`;
    reply += `🛒 **Marketplace:** ${snap.marketplace.totalProducts} products (${snap.marketplace.wholesaleCount}W / ${snap.marketplace.retailCount}R) • **${snap.marketplace.lowStockCount}** low-stock • **${snap.marketplace.ordersCount}** orders`;
    if (bestOpen) reply += `\n\n🟢 **Next Wide-Open Day:** **${bestOpen.label}** (${bestOpen.date})`;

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
  const reply = `Hello ${userName}! I'm **${agentName}**, your personal AI assistant (${settings.tone} mode • ${settings.workStartHour}:00–${settings.workEndHour}:00).\n\n` +
    `**Live Snapshot:** ${snap.calendar.activeRemindersCount} reminders • ${snap.associates.totalCount} associates (${snap.associates.pendingIncomingCount} reqs) • ${snap.marketplace.totalProducts} market items (${snap.marketplace.lowStockCount} low stock)\n\n` +
    `Try commanding me:\n• *"Brief my day"*\n• *"Suggest my open days"*\n• *"Remind me tomorrow at 9:30 AM to review contracts"*\n• *"Schedule a sync with Elena on my next open day"*\n• *"Find associates in Ghana"* or *"Connect with Studio Frame"*\n• *"List product Organic Shea Butter at 45 retail stock 30"*\n• *"Check low stock"* or *"Show my orders"*`;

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

    const insRem = db.prepare(`
      INSERT INTO calendar_reminders (
        id, user_id, appointment_id, title, reminder_date, reminder_time,
        lead_minutes, priority, channel, notes, status, created_by_agent
      ) VALUES (?, 'usr-admin', '', ?, ?, ?, ?, ?, 'both', ?, 'active', 1)
    `);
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
