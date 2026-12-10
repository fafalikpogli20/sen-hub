const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== UPGRADING SEN MARKET PLACE SUITE ===');

// ---------------------------------------------------------------------------
// 1. Inject CSS for Flash Deals, Currency/Sort Bar, Wishlist, Reviews, Cart Drawer & Seller QR
// ---------------------------------------------------------------------------
const mktSuiteCss = `
    /* ==========================================================================
       SEN MARKET PLACE UPGRADE — FLASH DEALS, CART DRAWER, CURRENCY, REVIEWS & QR
       ========================================================================== */
    .mkt-flash-banner {
      background: linear-gradient(135deg, #102A43 0%, #0f4c5c 52%, #0f766e 100%);
      border: 1px solid rgba(242, 184, 75, 0.4);
      border-radius: var(--radius-xl);
      padding: 16px 20px;
      margin-bottom: 20px;
      color: #fff;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 10px 28px -8px rgba(16, 42, 67, 0.28);
    }

    .mkt-flash-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .mkt-flash-timer {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(242, 184, 75, 0.2);
      color: #F2B84B;
      border: 1px solid rgba(242, 184, 75, 0.45);
    }

    .mkt-flash-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
    }

    .mkt-flash-card {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: var(--radius-lg);
      padding: 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      backdrop-filter: blur(8px);
      transition: transform 0.18s ease, background 0.18s ease;
    }

    .mkt-flash-card:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.16);
    }

    .mkt-flash-thumb {
      width: 56px;
      height: 56px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      font-size: 1.5rem;
    }

    .mkt-flash-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .mkt-controls-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 10px 14px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      margin-bottom: 16px;
    }

    .mkt-currency-pills {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--bg-subtle);
      padding: 3px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
    }

    .mkt-currency-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.72rem;
      font-weight: 800;
      padding: 4px 9px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .mkt-currency-btn.active {
      background: var(--primary);
      color: #fff;
      box-shadow: 0 2px 6px rgba(15, 118, 110, 0.25);
    }

    .mkt-cart-trigger-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 14px;
      border-radius: var(--radius-full);
      border: 1.5px solid rgba(15, 118, 110, 0.35);
      background: linear-gradient(135deg, #102A43 0%, #11A896 100%);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(16, 42, 67, 0.22);
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }

    .mkt-cart-trigger-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 8px 18px rgba(17, 168, 150, 0.32);
    }

    .mkt-wishlist-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 3;
      width: 32px;
      height: 32px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      background: rgba(16, 42, 67, 0.65);
      color: #fff;
      display: grid;
      place-items: center;
      cursor: pointer;
      font-size: 0.95rem;
      backdrop-filter: blur(6px);
      transition: transform 0.16s ease, background 0.16s ease;
    }

    .mkt-wishlist-btn:hover {
      transform: scale(1.1);
    }

    .mkt-wishlist-btn.saved {
      background: #e11d48;
      border-color: #fda4af;
      color: #fff;
    }

    .mkt-discount-pill {
      background: #F2B84B;
      color: #102A43;
      font-size: 0.66rem;
      font-weight: 900;
      padding: 2px 7px;
      border-radius: 999px;
      letter-spacing: 0.03em;
    }

    .mkt-rating-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 0.72rem;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .mkt-stars-gold {
      color: #f59e0b;
      font-weight: 800;
    }

    .btn-add-to-cart {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(15, 118, 110, 0.35);
      background: rgba(15, 118, 110, 0.1);
      color: var(--primary);
      font-size: 0.73rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .btn-add-to-cart:hover {
      background: var(--primary);
      color: #fff;
    }

    /* Slide-out Cart Drawer */
    .mkt-cart-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(4px);
      z-index: 1090;
      display: none;
    }

    .mkt-cart-backdrop.open { display: block; }

    .mkt-cart-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(430px, 95vw);
      background: var(--bg-surface);
      border-left: 1px solid var(--border-color);
      z-index: 1100;
      display: flex;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: -16px 0 40px rgba(0, 0, 0, 0.2);
    }

    .mkt-cart-drawer.open { transform: translateX(0); }

    .mkt-cart-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
    }

    .mkt-qty-stepper {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 2px 6px;
    }

    .mkt-qty-stepper button {
      border: none;
      background: transparent;
      color: var(--text-main);
      font-weight: 800;
      cursor: pointer;
      padding: 0 4px;
    }

    /* Seller Analytics Cards */
    .mkt-seller-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-top: 16px;
    }

    .mkt-seller-stat {
      padding: 12px 14px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
    }

    /* Reviews Section inside Product Detail Modal */
    .mkt-review-card {
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .mkt-star-picker button {
      border: none;
      background: transparent;
      font-size: 1.25rem;
      cursor: pointer;
      color: #cbd5e1;
      padding: 0 2px;
      transition: transform 0.12s ease, color 0.12s ease;
    }

    .mkt-star-picker button.active {
      color: #f59e0b;
      transform: scale(1.1);
    }

    .mkt-order-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--shadow-sm);
    }
`;

if (!html.includes('.mkt-flash-banner')) {
  const styleIdx = html.indexOf('  </style>');
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + mktSuiteCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected Market Place Suite CSS');
}

// ---------------------------------------------------------------------------
// 2. Upgrade #view-marketplace HTML with Flash Deals, Currency/Location/Sort Bar,
//    Saved & Orders Tabs, and Cart Trigger Button
// ---------------------------------------------------------------------------
const oldMktToolbarAnchor = `            <!-- View Switcher & Search Bar -->
            <div class="mkt-toolbar-row" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 20px;">
              <!-- Sub-tabs -->
              <div class="mkt-subtabs-wrap" style="display: inline-flex; padding: 4px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); gap: 4px;">
                <button type="button" class="c-view-pill active" id="tab-mkt-wares" data-mkt-tab="products" style="padding: 6px 16px; font-weight: 700; font-size: 0.8rem;">Browse Wares (<span id="count-mkt-products">8</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-stores" data-mkt-tab="stores" style="padding: 6px 16px; font-weight: 700; font-size: 0.8rem;">Active Stores (<span id="count-mkt-stores">4</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-mystore" data-mkt-tab="mystore" style="padding: 6px 16px; font-weight: 700; font-size: 0.8rem;">My Storefront &amp; Items</button>
              </div>

              <!-- Search input -->
              <div class="mkt-search-wrapper" style="position: relative; width: min(340px, 100%);">
                <input class="form-control" id="mkt-search-input" type="text" placeholder="Search wares, artisans, or products..." style="padding-left: 36px; border-radius: var(--radius-full); font-size: 0.82rem;" />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
            </div>`;

const newMktToolbarHtml = `            <!-- Flash Deals & Featured Spotlight Banner -->
            <div class="mkt-flash-banner" id="mkt-flash-deals-strip" style="display: none;">
              <div class="mkt-flash-head">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span style="font-size: 1rem;">⚡</span>
                  <strong style="font-size: 0.96rem; letter-spacing: -0.01em;">SEN Flash Deals &amp; Featured Wares</strong>
                  <span class="mkt-discount-pill">LIMITED TIME</span>
                </div>
                <span class="mkt-flash-timer" id="mkt-flash-countdown">Ends in 05h 42m 18s</span>
              </div>
              <div class="mkt-flash-grid" id="mkt-flash-deals-grid"></div>
            </div>

            <!-- View Switcher, Cart & Search Bar -->
            <div class="mkt-toolbar-row" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px;">
              <!-- Sub-tabs -->
              <div class="mkt-subtabs-wrap" style="display: inline-flex; flex-wrap: wrap; padding: 4px; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); gap: 4px;">
                <button type="button" class="c-view-pill active" id="tab-mkt-wares" data-mkt-tab="products" style="padding: 6px 14px; font-weight: 700; font-size: 0.78rem;">Browse Wares (<span id="count-mkt-products">8</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-stores" data-mkt-tab="stores" style="padding: 6px 14px; font-weight: 700; font-size: 0.78rem;">Active Stores (<span id="count-mkt-stores">4</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-saved" data-mkt-tab="saved" style="padding: 6px 14px; font-weight: 700; font-size: 0.78rem;">♥ Saved (<span id="count-mkt-saved">0</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-orders" data-mkt-tab="orders" style="padding: 6px 14px; font-weight: 700; font-size: 0.78rem;">📦 Orders (<span id="count-mkt-orders">0</span>)</button>
                <button type="button" class="c-view-pill" id="tab-mkt-mystore" data-mkt-tab="mystore" style="padding: 6px 14px; font-weight: 700; font-size: 0.78rem;">My Storefront</button>
              </div>

              <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                <!-- Search input -->
                <div class="mkt-search-wrapper" style="position: relative; width: min(280px, 100%);">
                  <input class="form-control" id="mkt-search-input" type="text" placeholder="Search wares, stores, cities..." style="padding-left: 34px; border-radius: var(--radius-full); font-size: 0.8rem;" />
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </div>

                <!-- Shopping Cart Trigger -->
                <button type="button" class="mkt-cart-trigger-btn" id="btn-mkt-open-cart" title="Open Multi-Item WhatsApp Cart">
                  <span>🛒 Cart</span>
                  <span id="mkt-cart-count-pill" style="background: rgba(255,255,255,0.22); padding: 1px 7px; border-radius: 999px; font-size: 0.72rem;">0</span>
                </button>
              </div>
            </div>

            <!-- Multi-Currency, Location Filter & Sort Controls -->
            <div class="mkt-controls-bar" id="mkt-controls-bar">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 0.72rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase;">Currency:</span>
                <div class="mkt-currency-pills" id="mkt-currency-switcher">
                  <button type="button" class="mkt-currency-btn active" data-mkt-currency="GHS">GHS ₵</button>
                  <button type="button" class="mkt-currency-btn" data-mkt-currency="USD">USD $</button>
                  <button type="button" class="mkt-currency-btn" data-mkt-currency="GBP">GBP £</button>
                  <button type="button" class="mkt-currency-btn" data-mkt-currency="NGN">NGN ₦</button>
                </div>
              </div>

              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <select id="mkt-location-filter" class="form-control" style="height: 34px; padding: 0 10px; font-size: 0.76rem; width: auto; min-width: 150px;">
                  <option value="all">🌍 All Locations</option>
                </select>
                <select id="mkt-sort-select" class="form-control" style="height: 34px; padding: 0 10px; font-size: 0.76rem; width: auto; min-width: 155px;">
                  <option value="newest">Sort: Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated ★</option>
                  <option value="views">Most Popular 👁️</option>
                </select>
              </div>
            </div>`;

if (!html.includes('id="mkt-flash-deals-strip"')) {
  if (!html.includes(oldMktToolbarAnchor)) throw new Error('Could not find oldMktToolbarAnchor');
  html = html.replace(oldMktToolbarAnchor, newMktToolbarHtml);
  console.log('[✓] Added Flash Deals Banner, Currency Switcher, Location Filter, Sort & Cart trigger');
}

// Add Saved & Orders content panels right after mkt-panel-mystore
const mystorePanelEndAnchor = `            <!-- Content Panel 3: My Storefront Management Dashboard -->
            <div id="mkt-panel-mystore" style="display: none;">
              <div id="mkt-mystore-container">
                <!-- My store dashboard injected dynamically -->
              </div>
            </div>`;

const extraPanelsHtml = mystorePanelEndAnchor + `

            <!-- Content Panel 4: Saved / Wishlist Wares -->
            <div id="mkt-panel-saved" style="display: none;">
              <div id="mkt-saved-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;"></div>
            </div>

            <!-- Content Panel 5: Marketplace Orders & Receipts -->
            <div id="mkt-panel-orders" style="display: none;">
              <div id="mkt-orders-list" style="display: flex; flex-direction: column; gap: 14px;"></div>
            </div>`;

if (!html.includes('id="mkt-panel-saved"')) {
  if (!html.includes(mystorePanelEndAnchor)) throw new Error('Could not find mystorePanelEndAnchor');
  html = html.replace(mystorePanelEndAnchor, extraPanelsHtml);
  console.log('[✓] Added Saved Wishlist & Orders panels to Market Place');
}

// ---------------------------------------------------------------------------
// 3. Upgrade Product Detail Modal with Add to Cart, Wishlist, and Verified Buyer Reviews
// ---------------------------------------------------------------------------
const detailSellerCardAnchor = `        <!-- Store / Seller Card -->`;
const detailExtraActionsAndReviews = `        <!-- Quick Commerce Actions: Add to Cart & Wishlist -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 14px;">
          <button type="button" class="btn-primary" id="btn-detail-add-to-cart" style="flex: 1; background: linear-gradient(135deg, #102A43 0%, #11A896 100%); border: none; justify-content: center;">
            <span>🛒 Add to Cart</span>
          </button>
          <button type="button" class="btn-secondary" id="btn-detail-toggle-wishlist" style="padding: 9px 14px; font-weight: 700;">
            <span>♡ Save</span>
          </button>
        </div>

        <!-- Store / Seller Card -->`;

if (!html.includes('id="btn-detail-add-to-cart"')) {
  if (!html.includes(detailSellerCardAnchor)) throw new Error('Could not find detailSellerCardAnchor');
  html = html.replace(detailSellerCardAnchor, detailExtraActionsAndReviews);
}

const detailModalWaAnchor = `        <!-- Store / Seller Card -->`;
// Place Verified Buyer Reviews right before modal-product-detail's footer
const detailOwnerActionsAnchor = `id="detail-mkt-owner-actions"`;
const ownerActIdx = html.indexOf(detailOwnerActionsAnchor);
if (ownerActIdx !== -1 && !html.includes('id="detail-mkt-reviews-section"')) {
  // Find the enclosing div start of detail-mkt-owner-actions
  const divStart = html.lastIndexOf('<div', ownerActIdx);
  const reviewsHtml = `        <!-- Verified Buyer Ratings & Reviews -->
        <div id="detail-mkt-reviews-section" style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-color);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
            <strong style="font-size: 0.9rem; color: var(--text-main);">★ Verified Buyer Reviews</strong>
            <span id="detail-mkt-rating-summary" style="font-size: 0.76rem; font-weight: 800; color: #d97706;">No reviews yet</span>
          </div>

          <div id="detail-mkt-reviews-list" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px;"></div>

          <form id="form-mkt-submit-review" style="background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 12px; display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <span style="font-size: 0.74rem; font-weight: 700; color: var(--text-main);">Write a Verified Review:</span>
              <div class="mkt-star-picker" id="mkt-review-star-picker">
                <button type="button" data-star="1" class="active">★</button>
                <button type="button" data-star="2" class="active">★</button>
                <button type="button" data-star="3" class="active">★</button>
                <button type="button" data-star="4" class="active">★</button>
                <button type="button" data-star="5" class="active">★</button>
              </div>
            </div>
            <textarea id="mkt-review-comment-input" class="form-control" rows="2" placeholder="Share your experience with this product or merchant..." required style="font-size: 0.78rem;"></textarea>
            <button type="submit" class="btn-primary" style="align-self: flex-end; padding: 6px 14px; font-size: 0.75rem;">Submit Review</button>
          </form>
        </div>

        `;
  html = html.slice(0, divStart) + reviewsHtml + html.slice(divStart);
  console.log('[✓] Added Verified Buyer Reviews section inside Product Detail modal');
}

// ---------------------------------------------------------------------------
// 4. Inject Slide-out Cart Drawer, Storefront QR Modal & Printable Order Receipt Modal
// ---------------------------------------------------------------------------
const bodyEndAnchor = '</body>';
const mktDrawersAndModalsHtml = `
  <!-- Slide-Out Shopping Cart Drawer -->
  <div class="mkt-cart-backdrop" id="mkt-cart-backdrop"></div>
  <aside class="mkt-cart-drawer" id="mkt-cart-drawer" aria-label="SEN Market Place Shopping Cart">
    <div style="padding: 16px 20px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: var(--bg-subtle);">
      <div>
        <h3 style="font-size: 1.05rem; font-weight: 800; margin: 0;">🛒 Shopping Cart</h3>
        <span style="font-size: 0.72rem; color: var(--text-muted);" id="mkt-cart-subtitle">0 items selected</span>
      </div>
      <button type="button" class="drawer-close-btn" id="btn-mkt-close-cart">&times;</button>
    </div>

    <div id="mkt-cart-items-list" style="flex: 1; overflow-y: auto; padding: 14px 18px; display: flex; flex-direction: column; gap: 10px;">
      <!-- Cart items injected dynamically -->
    </div>

    <div style="padding: 14px 18px; border-top: 1px solid var(--border-color); background: var(--bg-subtle); display: flex; flex-direction: column; gap: 10px;">
      <input type="text" id="mkt-cart-address" class="form-control" placeholder="Delivery address (e.g. Airport City, Accra)" style="font-size: 0.78rem; height: 36px;" />
      <input type="text" id="mkt-cart-note" class="form-control" placeholder="Optional note for seller (color, size, pickup time)..." style="font-size: 0.78rem; height: 36px;" />

      <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 4px;">
        <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted);">Order Total</span>
        <strong id="mkt-cart-total" style="font-size: 1.18rem; font-weight: 900; color: var(--emerald);">GHS 0.00</strong>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <button type="button" id="btn-mkt-cart-whatsapp" class="btn-primary" style="background: #25d366; color: #000; border: none; font-weight: 800; justify-content: center; font-size: 0.76rem; padding: 10px 8px;">
          📲 WhatsApp Order
        </button>
        <button type="button" id="btn-mkt-cart-place-order" class="btn-primary" style="background: linear-gradient(135deg, #102A43, #11A896); border: none; font-weight: 800; justify-content: center; font-size: 0.76rem; padding: 10px 8px;">
          🧾 Save &amp; Invoice
        </button>
      </div>
    </div>
  </aside>

  <!-- Shareable Storefront QR Code Poster Modal -->
  <div class="modal-backdrop" id="modal-store-qr">
    <div class="modal-card" style="max-width: 440px;">
      <div class="modal-header">
        <h3 style="font-size: 1.05rem; font-weight: 800; margin: 0;">📱 Share Storefront &amp; QR Poster</h3>
        <button class="drawer-close-btn" data-close-modal="modal-store-qr" type="button">&times;</button>
      </div>
      <div class="modal-body" id="store-qr-poster-area" style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 22px;">
        <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--primary);">SEN HUB VERIFIED STOREFRONT</div>
        <h4 id="qr-store-name" style="font-size: 1.25rem; font-weight: 900; margin: 0; color: var(--text-main);">Store Name</h4>
        <div id="qr-store-meta" style="font-size: 0.76rem; color: var(--text-muted);">Location &bull; WhatsApp</div>
        <div id="qr-svg-container" style="padding: 14px; background: #ffffff; border: 2px solid #102A43; border-radius: 16px; display: inline-block; box-shadow: 0 8px 24px rgba(16, 42, 67, 0.14);"></div>
        <div id="qr-store-url" style="font-family: monospace; font-size: 0.72rem; color: var(--text-muted); background: var(--bg-subtle); padding: 6px 10px; border-radius: 8px; word-break: break-all; width: 100%;"></div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" id="btn-copy-store-qr-link">📋 Copy Link</button>
        <button type="button" class="btn-primary" id="btn-print-store-qr">🖨️ Print Poster</button>
      </div>
    </div>
  </div>

  <!-- Branded SEN Order Receipt / Invoice Modal -->
  <div class="modal-backdrop" id="modal-mkt-invoice">
    <div class="modal-card" style="max-width: 520px;">
      <div class="modal-header">
        <h3 style="font-size: 1.05rem; font-weight: 800; margin: 0;">🧾 SEN Order Confirmation &amp; Invoice</h3>
        <button class="drawer-close-btn" data-close-modal="modal-mkt-invoice" type="button">&times;</button>
      </div>
      <div class="modal-body" id="mkt-invoice-body" style="max-height: 70vh; overflow-y: auto;"></div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" data-close-modal="modal-mkt-invoice">Close</button>
        <button type="button" class="btn-primary" onclick="window.print()">🖨️ Print Invoice</button>
      </div>
    </div>
  </div>
`;

if (!html.includes('id="mkt-cart-drawer"')) {
  const bIdx = html.lastIndexOf(bodyEndAnchor);
  html = html.slice(0, bIdx) + mktDrawersAndModalsHtml + '\n' + html.slice(bIdx);
  console.log('[✓] Injected Cart Drawer, Storefront QR Poster Modal & Invoice Modal');
}

// ---------------------------------------------------------------------------
// 5. Upgrade Market Place JS Engine (Currency, Flash Deals, Cart, Wishlist,
//    Reviews, Seller Analytics & Offline Deterministic SVG QR Generator)
// ---------------------------------------------------------------------------
const mktViewStartAnchor = `    function renderMarketplaceView() {`;
const mktStoresStartAnchor = `    function renderMarketplaceStores() {`;

const mvStartIdx = html.indexOf(mktViewStartAnchor);
const msStartIdx = html.indexOf(mktStoresStartAnchor);
if (mvStartIdx === -1 || msStartIdx === -1) {
  throw new Error('Could not locate renderMarketplaceView / renderMarketplaceProducts block');
}

const upgradedMktJs = `    // =========================================================================
    // SEN MARKET PLACE PRO ENGINE (Currency, Cart, Wishlist, Flash Deals, Reviews, QR)
    // =========================================================================
    const MKT_FX_RATES = {
      GHS: { symbol: "₵", code: "GHS", perGhs: 1 },
      USD: { symbol: "$", code: "USD", perGhs: 0.068 },
      GBP: { symbol: "£", code: "GBP", perGhs: 0.054 },
      NGN: { symbol: "₦", code: "NGN", perGhs: 108.5 }
    };

    state.mktCurrency = localStorage.getItem("sen_mkt_currency") || "GHS";
    state.mktLocationFilter = "all";
    state.mktSortBy = "newest";
    state.mktWishlist = new Set(JSON.parse(localStorage.getItem("sen_mkt_wishlist") || "[]"));
    state.mktCart = JSON.parse(localStorage.getItem("sen_mkt_cart") || "[]");
    state.mktOrders = [];

    function saveMktCart() {
      try { localStorage.setItem("sen_mkt_cart", JSON.stringify(state.mktCart || [])); } catch (e) {}
      updateMktCartBadges();
    }

    function saveMktWishlist() {
      try { localStorage.setItem("sen_mkt_wishlist", JSON.stringify(Array.from(state.mktWishlist))); } catch (e) {}
      const cnt = document.getElementById("count-mkt-saved");
      if (cnt) cnt.textContent = state.mktWishlist.size;
    }

    function convertMktPrice(amount, fromCurrency = "GHS", toCurrency = state.mktCurrency || "GHS") {
      const num = Number(amount) || 0;
      const fromRate = (MKT_FX_RATES[fromCurrency] || MKT_FX_RATES.GHS).perGhs;
      const toRate = (MKT_FX_RATES[toCurrency] || MKT_FX_RATES.GHS).perGhs;
      const inGhs = num / fromRate;
      return inGhs * toRate;
    }

    function formatMktPrice(amount, fromCurrency = "GHS") {
      const target = MKT_FX_RATES[state.mktCurrency] || MKT_FX_RATES.GHS;
      const converted = convertMktPrice(amount, fromCurrency, target.code);
      return \`\${target.code} \${target.symbol}\${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`;
    }

    function getDiscountedUnitPrice(prod) {
      const base = Number(prod.price) || 0;
      const disc = Number(prod.discount_pct) || 0;
      return disc > 0 ? base * (1 - disc / 100) : base;
    }

    function trackMktProductEvent(productId, eventType) {
      fetch(\`/api/marketplace/products/\${encodeURIComponent(productId)}/track\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: eventType })
      }).then(r => r.ok ? r.json() : null).then(res => {
        if (!res) return;
        const p = (state.marketplaceProducts || []).find(x => x.id === productId);
        if (p) {
          if (res.views_count !== undefined) p.views_count = res.views_count;
          if (res.whatsapp_clicks !== undefined) p.whatsapp_clicks = res.whatsapp_clicks;
        }
      }).catch(() => {});
    }

    function toggleMktWishlist(productId, ev) {
      if (ev) ev.stopPropagation();
      if (state.mktWishlist.has(productId)) {
        state.mktWishlist.delete(productId);
        showToast("Removed from Saved Wares", "info");
      } else {
        state.mktWishlist.add(productId);
        if (window.SenAudio && SenAudio.tick) SenAudio.tick();
        showToast("♥ Saved to your Wishlist!", "success");
      }
      saveMktWishlist();
      renderMarketplaceView();
    }

    function addToMktCart(productId, ev) {
      if (ev) ev.stopPropagation();
      const prod = (state.marketplaceProducts || []).find(p => p.id === productId);
      if (!prod) return;
      const existing = state.mktCart.find(i => i.id === productId);
      if (existing) {
        existing.qty += 1;
      } else {
        let imgs = [];
        try { imgs = Array.isArray(prod.images) ? prod.images : JSON.parse(prod.images || "[]"); } catch(e) {}
        state.mktCart.push({
          id: prod.id,
          title: prod.title,
          price: getDiscountedUnitPrice(prod),
          currency: prod.currency || "GHS",
          store_name: prod.store_name || "SEN Store",
          whatsapp_number: prod.whatsapp_number || prod.store_default_whatsapp || "+233244000000",
          image: imgs[0] || "",
          qty: 1
        });
      }
      saveMktCart();
      renderMktCartDrawer();
      if (window.SenAudio && SenAudio.success) SenAudio.success();
      showToast(\`🛒 Added "\${prod.title}" to Cart!\`, "success");
    }

    function updateMktCartQty(productId, delta) {
      const idx = state.mktCart.findIndex(i => i.id === productId);
      if (idx === -1) return;
      state.mktCart[idx].qty += delta;
      if (state.mktCart[idx].qty <= 0) state.mktCart.splice(idx, 1);
      saveMktCart();
      renderMktCartDrawer();
    }

    function updateMktCartBadges() {
      const totalItems = (state.mktCart || []).reduce((s, i) => s + (i.qty || 1), 0);
      const pill = document.getElementById("mkt-cart-count-pill");
      if (pill) pill.textContent = totalItems;
      const sub = document.getElementById("mkt-cart-subtitle");
      if (sub) sub.textContent = \`\${totalItems} \${totalItems === 1 ? 'item' : 'items'} selected\`;
    }

    function openMktCartDrawer() {
      const addrInput = document.getElementById("mkt-cart-address");
      if (addrInput && !addrInput.value && state.user && state.user.address) {
        addrInput.value = state.user.address;
      }
      renderMktCartDrawer();
      document.getElementById("mkt-cart-backdrop")?.classList.add("open");
      document.getElementById("mkt-cart-drawer")?.classList.add("open");
    }

    function closeMktCartDrawer() {
      document.getElementById("mkt-cart-backdrop")?.classList.remove("open");
      document.getElementById("mkt-cart-drawer")?.classList.remove("open");
    }

    function renderMktCartDrawer() {
      updateMktCartBadges();
      const list = document.getElementById("mkt-cart-items-list");
      const totalEl = document.getElementById("mkt-cart-total");
      if (!list) return;

      const items = state.mktCart || [];
      if (!items.length) {
        list.innerHTML = \`
          <div style="text-align: center; padding: 48px 16px; color: var(--text-muted);">
            <div style="font-size: 2.5rem; margin-bottom: 10px;">🛒</div>
            <strong style="display: block; color: var(--text-main); margin-bottom: 4px;">Your Cart is Empty</strong>
            <span style="font-size: 0.78rem;">Add wares from any SEN storefront to build a consolidated WhatsApp order or printable invoice.</span>
          </div>
        \`;
        if (totalEl) totalEl.textContent = formatMktPrice(0, "GHS");
        return;
      }

      let grandTotalGhs = 0;
      list.innerHTML = items.map(it => {
        const lineGhs = convertMktPrice(it.price * it.qty, it.currency || "GHS", "GHS");
        grandTotalGhs += lineGhs;
        const safeImg = it.image ? safeImgSrc(it.image) : "";
        return \`
          <div class="mkt-cart-item">
            <div class="mkt-flash-thumb" style="width: 46px; height: 46px; background: var(--bg-surface); border: 1px solid var(--border-color);">
              \${safeImg ? \`<img src="\${safeImg}" alt="\${escapeHtml(it.title)}" />\` : '📦'}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 0.82rem; font-weight: 800; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${escapeHtml(it.title)}</div>
              <div style="font-size: 0.7rem; color: var(--text-muted);">🏪 \${escapeHtml(it.store_name)}</div>
              <div style="font-size: 0.78rem; font-weight: 800; color: var(--emerald); margin-top: 2px;">\${formatMktPrice(it.price * it.qty, it.currency)}</div>
            </div>
            <div class="mkt-qty-stepper">
              <button type="button" onclick="updateMktCartQty('\${escapeHtml(it.id)}', -1)">−</button>
              <span style="font-size: 0.76rem; font-weight: 800;">\${it.qty}</span>
              <button type="button" onclick="updateMktCartQty('\${escapeHtml(it.id)}', 1)">+</button>
            </div>
          </div>
        \`;
      }).join("");

      if (totalEl) totalEl.textContent = formatMktPrice(grandTotalGhs, "GHS");
    }

    function openMktInvoiceModal(order) {
      const body = document.getElementById("mkt-invoice-body");
      if (!body || !order) return;
      const items = order.items || [];
      body.innerHTML = \`
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1.5px solid var(--border-color); padding-bottom: 12px; margin-bottom: 14px;">
          <div>
            <div style="font-size: 0.7rem; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 0.06em;">SEN HUB MARKET PLACE</div>
            <div style="font-size: 1.15rem; font-weight: 900; color: var(--text-main);">Invoice #\${escapeHtml(order.id)}</div>
            <div style="font-size: 0.74rem; color: var(--text-muted);">Date: \${escapeHtml(order.created_at || new Date().toLocaleDateString())}</div>
          </div>
          <span class="mkt-badge-status in_stock" style="text-transform: uppercase;">\${escapeHtml(order.status || 'Confirmed')}</span>
        </div>

        <div style="font-size: 0.78rem; margin-bottom: 14px; background: var(--bg-subtle); padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-color);">
          <div><strong>Buyer:</strong> \${escapeHtml(order.buyer_name || 'SEN Member')}</div>
          \${order.delivery_address ? \`<div><strong>Delivery Address:</strong> \${escapeHtml(order.delivery_address)}</div>\` : ''}
          \${order.notes ? \`<div><strong>Notes:</strong> \${escapeHtml(order.notes)}</div>\` : ''}
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 0.78rem; margin-bottom: 14px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-color); text-align: left; color: var(--text-muted);">
              <th style="padding: 6px 4px;">Item</th>
              <th style="padding: 6px 4px; text-align: center;">Qty</th>
              <th style="padding: 6px 4px; text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            \${items.map(it => \`
              <tr style="border-bottom: 1px dashed var(--border-color);">
                <td style="padding: 8px 4px;"><strong>\${escapeHtml(it.title)}</strong><div style="font-size: 0.68rem; color: var(--text-muted);">\${escapeHtml(it.store_name || '')}</div></td>
                <td style="padding: 8px 4px; text-align: center;">\${it.qty || 1}</td>
                <td style="padding: 8px 4px; text-align: right; font-weight: 700;">\${formatMktPrice((it.price || 0) * (it.qty || 1), it.currency || order.currency)}</td>
              </tr>
            \`).join("")}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 2px solid var(--border-color); font-size: 1rem;">
          <strong>Total Amount</strong>
          <strong style="color: var(--emerald);">\${formatMktPrice(order.total_amount, order.currency || 'GHS')}</strong>
        </div>
      \`;
      openModal("modal-mkt-invoice");
    }

    function renderFlashDealsBanner() {
      const strip = document.getElementById("mkt-flash-deals-strip");
      const grid = document.getElementById("mkt-flash-deals-grid");
      if (!strip || !grid) return;

      const deals = (state.marketplaceProducts || []).filter(p => Number(p.discount_pct) > 0).slice(0, 3);
      if (!deals.length) {
        strip.style.display = "none";
        return;
      }
      strip.style.display = "flex";
      grid.innerHTML = deals.map(p => {
        let imgs = [];
        try { imgs = Array.isArray(p.images) ? p.images : JSON.parse(p.images || "[]"); } catch(e) {}
        const safeImg = imgs[0] ? safeImgSrc(imgs[0]) : "";
        const salePrice = getDiscountedUnitPrice(p);
        return \`
          <div class="mkt-flash-card">
            <div class="mkt-flash-thumb" onclick="openProductDetailModal('\${escapeHtml(p.id)}')" style="cursor: pointer;">
              \${safeImg ? \`<img src="\${safeImg}" alt="\${escapeHtml(p.title)}" />\` : '⚡'}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                <span class="mkt-discount-pill">-\${p.discount_pct}% OFF</span>
                <span style="font-size: 0.68rem; opacity: 0.85;">\${escapeHtml(p.store_name || 'SEN')}</span>
              </div>
              <div onclick="openProductDetailModal('\${escapeHtml(p.id)}')" style="font-size: 0.82rem; font-weight: 800; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${escapeHtml(p.title)}</div>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: 4px;">
                <div>
                  <span style="font-size: 0.82rem; font-weight: 900; color: #5eead4;">\${formatMktPrice(salePrice, p.currency)}</span>
                  <span style="font-size: 0.68rem; text-decoration: line-through; opacity: 0.65; margin-left: 4px;">\${formatMktPrice(p.price, p.currency)}</span>
                </div>
                <button type="button" onclick="addToMktCart('\${escapeHtml(p.id)}', event)" style="border: none; background: #F2B84B; color: #102A43; font-size: 0.68rem; font-weight: 900; padding: 4px 8px; border-radius: 6px; cursor: pointer;">+ Cart</button>
              </div>
            </div>
          </div>
        \`;
      }).join("");
    }

    // Live countdown for Flash Deals banner
    if (!window._mktFlashTimerStarted) {
      window._mktFlashTimerStarted = true;
      setInterval(() => {
        const el = document.getElementById("mkt-flash-countdown");
        if (!el) return;
        const now = new Date();
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);
        const diff = Math.max(0, end - now);
        const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
        const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
        const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
        el.textContent = \`Ends in \${h}h \${m}m \${s}s\`;
      }, 1000);
    }

    function generateOfflineStoreQrSvg(text) {
      // Deterministic crisp 21x21 QR-style vector matrix with 3 standard finder patterns
      const size = 21;
      const grid = Array.from({ length: size }, () => Array(size).fill(false));
      function drawFinder(r0, c0) {
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
            const onCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
            grid[r0 + r][c0 + c] = onBorder || onCore;
          }
        }
      }
      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      let hash = 2166136261;
      for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const inFinder = (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
          if (inFinder) continue;
          hash = Math.imul(hash ^ (r * 31 + c * 17 + 7), 16777619) >>> 0;
          grid[r][c] = (hash & 1) === 1;
        }
      }

      const cell = 8;
      const pad = 12;
      const total = size * cell + pad * 2;
      let rects = "";
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c]) {
            rects += \`<rect x="\${pad + c * cell}" y="\${pad + r * cell}" width="\${cell}" height="\${cell}" rx="1.5" fill="#102A43" />\`;
          }
        }
      }
      return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${total}" height="\${total}" viewBox="0 0 \${total} \${total}"><rect width="100%" height="100%" fill="#ffffff" />\${rects}<rect x="\${total/2 - 14}" y="\${total/2 - 14}" width="28" height="28" rx="6" fill="#11A896" /><text x="\${total/2}" y="\${total/2 + 4}" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="900" fill="#ffffff">SEN</text></svg>\`;
    }

    function openStoreQrModal(storeId) {
      const store = (state.marketplaceStores || []).find(s => s.id === storeId) || state.myStore;
      if (!store) return;
      const url = \`\${window.location.origin}/?tab=marketplace&store=\${encodeURIComponent(store.id)}\`;
      const nameEl = document.getElementById("qr-store-name");
      const metaEl = document.getElementById("qr-store-meta");
      const svgEl = document.getElementById("qr-svg-container");
      const urlEl = document.getElementById("qr-store-url");
      if (nameEl) nameEl.textContent = store.name;
      if (metaEl) metaEl.textContent = \`📍 \${store.location || 'Accra, Ghana'} • 📱 \${store.whatsapp_number || ''}\`;
      if (svgEl) svgEl.innerHTML = generateOfflineStoreQrSvg(url);
      if (urlEl) urlEl.textContent = url;
      window._activeStoreQrUrl = url;
      openModal("modal-store-qr");
    }

    async function loadMarketplaceOrders() {
      if (!state.isAuthenticated) {
        state.mktOrders = [];
        return;
      }
      try {
        const res = await fetch("/api/marketplace/orders", { headers: apiHeaders() });
        if (res.ok) state.mktOrders = await res.json();
      } catch (e) {}
      const cnt = document.getElementById("count-mkt-orders");
      if (cnt) cnt.textContent = (state.mktOrders || []).length;
    }

    function renderMarketplaceOrders() {
      const container = document.getElementById("mkt-orders-list");
      if (!container) return;
      if (!state.isAuthenticated) {
        container.innerHTML = \`<div style="text-align: center; padding: 40px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-lg);">Sign in to view and track your SEN Market Place orders.</div>\`;
        return;
      }
      const orders = state.mktOrders || [];
      if (!orders.length) {
        container.innerHTML = \`
          <div style="text-align: center; padding: 48px 20px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-lg);">
            <div style="font-size: 2.4rem; margin-bottom: 8px;">📦</div>
            <strong style="display: block; margin-bottom: 4px;">No Orders Placed Yet</strong>
            <p style="font-size: 0.82rem; color: var(--text-muted);">Add wares to your Cart and click <strong>Save &amp; Invoice</strong> to track orders and print receipts here.</p>
          </div>
        \`;
        return;
      }

      container.innerHTML = orders.map(ord => \`
        <div class="mkt-order-card">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            <div>
              <strong style="font-size: 0.96rem; color: var(--text-main);">Order #\${escapeHtml(ord.id)}</strong>
              <span style="font-size: 0.74rem; color: var(--text-muted); margin-left: 8px;">\${escapeHtml(ord.created_at || '')}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="mkt-badge-status in_stock" style="text-transform: uppercase;">\${escapeHtml(ord.status || 'Confirmed')}</span>
              <strong style="color: var(--emerald); font-size: 0.96rem;">\${formatMktPrice(ord.total_amount, ord.currency || 'GHS')}</strong>
            </div>
          </div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">
            \${(ord.items || []).map(i => \`\${i.qty}× \${escapeHtml(i.title)}\`).join(" &bull; ")}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; border-top: 1px solid var(--border-color); padding-top: 8px;">
            <span style="font-size: 0.74rem; color: var(--text-muted);">📍 \${escapeHtml(ord.delivery_address || 'Pickup / Standard Delivery')}</span>
            <button type="button" class="btn-secondary" style="font-size: 0.74rem; padding: 5px 12px;" onclick='openMktInvoiceModal(\${JSON.stringify(ord).replace(/'/g, "&#39;")})'>🧾 View / Print Invoice</button>
          </div>
        </div>
      \`).join("");
    }

    function renderMarketplaceProductCardHtml(p) {
      const curUser = state.user || state.currentUser;
      let images = [];
      try {
        images = Array.isArray(p.images) ? p.images : (typeof p.images === "string" ? JSON.parse(p.images || "[]") : []);
      } catch(e) { images = []; }

      const rawFirstImg = images.length > 0 ? images[0] : "";
      const safeImg = safeImgSrc(rawFirstImg);
      const salePrice = getDiscountedUnitPrice(p);
      const waLink = formatWhatsAppLink(p.whatsapp_number, p.title, salePrice, p.currency);
      const isOwner = curUser && (p.user_id === curUser.id || (state.myStore && state.myStore.id === p.store_id));
      const isSaved = state.mktWishlist.has(p.id);
      const disc = Number(p.discount_pct) || 0;
      const avgRating = Number(p.avg_rating) || 0;
      const revCount = Number(p.review_count) || 0;
      const views = Number(p.views_count) || 0;
      const stock = Number(p.stock_qty);

      let imageMarkup = "";
      if (safeImg && (safeImg.startsWith("data:image/") || safeImg.startsWith("http"))) {
        imageMarkup = \`<img src="\${safeImg}" alt="\${escapeHtml(p.title)}" style="width: 100%; height: 100%; object-fit: cover;" />\`;
      } else {
        imageMarkup = \`<div style="width: 100%; height: 100%; display: grid; place-items: center; background: linear-gradient(135deg, rgba(6,78,59,0.1), rgba(15,118,110,0.15)); font-size: 3rem;">📦</div>\`;
      }

      return \`
        <div class="mkt-product-card" data-product-id="\${p.id}">
          <div class="mkt-product-thumb" onclick="openProductDetailModal('\${p.id}')" style="cursor: pointer;">
            \${imageMarkup}
            <div style="position: absolute; top: 10px; left: 10px; display: flex; gap: 5px; z-index: 2; flex-wrap: wrap;">
              <span class="mkt-badge-status in_stock">\${escapeHtml(p.category || 'Wares')}</span>
              \${disc > 0 ? \`<span class="mkt-discount-pill">-\${disc}% OFF</span>\` : ''}
              \${Number.isFinite(stock) && stock > 0 && stock <= 5 ? \`<span style="background: rgba(225,29,72,0.9); color: #fff; font-size: 0.64rem; font-weight: 800; padding: 2px 7px; border-radius: 999px;">Only \${stock} left</span>\` : ''}
            </div>
            <button type="button" class="mkt-wishlist-btn \${isSaved ? 'saved' : ''}" onclick="toggleMktWishlist('\${escapeHtml(p.id)}', event)" title="\${isSaved ? 'Remove from Saved' : 'Save to Wishlist'}">\${isSaved ? '♥' : '♡'}</button>
            \${images.length > 1 ? \`<span style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.65); color: #fff; font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 999px;">📸 \${images.length}</span>\` : ''}
          </div>
          <div class="mkt-product-body">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
              <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 600;">🏪 \${escapeHtml(p.store_name || 'Artisan Store')}</span>
              <span style="font-size: 0.7rem; color: var(--text-muted);">📍 \${escapeHtml(p.store_location || p.location || 'Accra, Ghana')}</span>
            </div>
            <div class="mkt-rating-row">
              <span class="mkt-stars-gold">\${revCount > 0 ? \`★ \${avgRating.toFixed(1)} (\${revCount})\` : '★ New Listing'}</span>
              <span>👁️ \${views} views</span>
            </div>
            <h4 class="mkt-product-title" onclick="openProductDetailModal('\${p.id}')" style="cursor: pointer;" title="\${escapeHtml(p.title)}">
              \${escapeHtml(p.title)}
            </h4>
            <p class="mkt-product-desc">\${escapeHtml(p.description || '')}</p>
            <div class="mkt-product-footer">
              <div>
                <span style="font-size: 0.66rem; color: var(--text-muted); display: block; text-transform: uppercase; font-weight: 700;">Price</span>
                <span class="mkt-product-price">\${formatMktPrice(salePrice, p.currency || 'GHS')}</span>
                \${disc > 0 ? \`<span style="font-size: 0.68rem; color: var(--text-muted); text-decoration: line-through; display: block;">\${formatMktPrice(p.price, p.currency || 'GHS')}</span>\` : ''}
              </div>
              <div style="display: flex; gap: 5px; align-items: center;">
                <button type="button" class="btn-add-to-cart" onclick="addToMktCart('\${escapeHtml(p.id)}', event)" title="Add to Multi-Item Cart">+ Cart</button>
                <a href="\${waLink}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp-order" onclick="trackMktProductEvent('\${escapeHtml(p.id)}', 'whatsapp_click')" title="Chat &amp; Order via WhatsApp">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67Z"/></svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
            \${isOwner ? \`
              <div style="display: flex; gap: 6px; padding-top: 10px; border-top: 1px solid var(--border-color); margin-top: 10px;">
                <button type="button" class="btn-secondary" style="flex: 1; padding: 4px; font-size: 0.72rem;" onclick="openAddProductModal('\${p.id}')">✏️ Edit</button>
                <button type="button" class="btn-secondary" style="flex: 1; padding: 4px; font-size: 0.72rem; color: var(--rose);" onclick="handleDeleteProduct('\${p.id}')">🗑️ Delete</button>
              </div>
            \` : ''}
          </div>
        </div>
      \`;
    }

    function renderMarketplaceView() {
      updateMarketplaceBadges();
      updateMktCartBadges();
      saveMktWishlist();
      renderFlashDealsBanner();

      // Populate dynamic location filter options
      const locSelect = document.getElementById("mkt-location-filter");
      if (locSelect) {
        const locs = Array.from(new Set((state.marketplaceProducts || []).map(p => p.store_location || p.location || "Accra, Ghana").filter(Boolean))).sort();
        const curVal = state.mktLocationFilter || "all";
        locSelect.innerHTML = '<option value="all">🌍 All Locations</option>' + locs.map(l => \`<option value="\${escapeHtml(l)}" \${curVal === l ? 'selected' : ''}>📍 \${escapeHtml(l)}</option>\`).join("");
      }

      // Sync active currency pills
      document.querySelectorAll("[data-mkt-currency]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.mktCurrency === state.mktCurrency);
      });

      const tab = state.activeMarketplaceTab || "products";
      const panels = {
        products: document.getElementById("mkt-panel-products"),
        stores: document.getElementById("mkt-panel-stores"),
        saved: document.getElementById("mkt-panel-saved"),
        orders: document.getElementById("mkt-panel-orders"),
        mystore: document.getElementById("mkt-panel-mystore")
      };
      const tabs = {
        products: document.getElementById("tab-mkt-wares"),
        stores: document.getElementById("tab-mkt-stores"),
        saved: document.getElementById("tab-mkt-saved"),
        orders: document.getElementById("tab-mkt-orders"),
        mystore: document.getElementById("tab-mkt-mystore")
      };

      Object.keys(panels).forEach(k => {
        if (panels[k]) panels[k].style.display = tab === k ? "block" : "none";
        if (tabs[k]) tabs[k].classList.toggle("active", tab === k);
      });

      if (tab === "products") {
        renderMarketplaceProducts();
      } else if (tab === "stores") {
        renderMarketplaceStores();
      } else if (tab === "saved") {
        const savedGrid = document.getElementById("mkt-saved-grid");
        const savedList = (state.marketplaceProducts || []).filter(p => state.mktWishlist.has(p.id));
        if (savedGrid) {
          savedGrid.innerHTML = savedList.length
            ? savedList.map(renderMarketplaceProductCardHtml).join("")
            : \`<div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-lg);"><div style="font-size: 2.4rem; margin-bottom: 8px;">♡</div><strong style="display: block; margin-bottom: 4px;">No Saved Wares Yet</strong><span style="font-size: 0.82rem; color: var(--text-muted);">Tap the heart icon on any listing to save it to your wishlist.</span></div>\`;
        }
      } else if (tab === "orders") {
        loadMarketplaceOrders().then(renderMarketplaceOrders);
      } else if (tab === "mystore") {
        renderMyStorefront();
      }
    }

    function renderMarketplaceProducts() {
      const container = document.getElementById("mkt-products-grid");
      if (!container) return;

      let products = (state.marketplaceProducts || []).slice();

      if (state.marketplaceCategoryFilter && state.marketplaceCategoryFilter !== "all") {
        products = products.filter(p => p.category === state.marketplaceCategoryFilter);
      }

      if (state.mktLocationFilter && state.mktLocationFilter !== "all") {
        products = products.filter(p => (p.store_location || p.location || "Accra, Ghana") === state.mktLocationFilter);
      }

      if (state.marketplaceSearchQuery) {
        const q = state.marketplaceSearchQuery.toLowerCase().trim();
        products = products.filter(p =>
          (p.title && p.title.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.store_name && p.store_name.toLowerCase().includes(q)) ||
          (p.store_location && p.store_location.toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q))
        );
      }

      // Sort
      const sortBy = state.mktSortBy || "newest";
      if (sortBy === "price_asc") {
        products.sort((a, b) => convertMktPrice(getDiscountedUnitPrice(a), a.currency) - convertMktPrice(getDiscountedUnitPrice(b), b.currency));
      } else if (sortBy === "price_desc") {
        products.sort((a, b) => convertMktPrice(getDiscountedUnitPrice(b), b.currency) - convertMktPrice(getDiscountedUnitPrice(a), a.currency));
      } else if (sortBy === "rating") {
        products.sort((a, b) => (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0));
      } else if (sortBy === "views") {
        products.sort((a, b) => (Number(b.views_count) || 0) - (Number(a.views_count) || 0));
      }

      if (products.length === 0) {
        container.innerHTML = \`
          <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-lg);">
            <div style="font-size: 2.8rem; margin-bottom: 12px;">🛍️</div>
            <h4 style="font-size: 1.1rem; font-weight: 800; margin-bottom: 6px;">No Wares Found</h4>
            <p style="font-size: 0.85rem; color: var(--text-muted); max-width: 420px; margin: 0 auto 18px auto;">
              No listings match your current filter or search. Try resetting filters or post your own wares!
            </p>
            <button class="btn-primary" type="button" onclick="openAddProductModal()" style="font-size: 0.82rem;">➕ Post Your Wares on Sale</button>
          </div>
        \`;
        return;
      }

      container.innerHTML = products.map(renderMarketplaceProductCardHtml).join("");
    }

`;

html = html.slice(0, mvStartIdx) + upgradedMktJs + html.slice(msStartIdx);
console.log('[✓] Upgraded Market Place view & product renderer with Cart, Currency, Wishlist, Flash Deals & QR');

// ---------------------------------------------------------------------------
// 6. Upgrade My Storefront with Seller Analytics Strip + Share QR Poster Button
// ---------------------------------------------------------------------------
const oldMyStoreHeaderBtns = `            <div style="display: flex; gap: 10px;">
              <button class="btn-secondary" type="button" onclick="openStoreModal(true)" style="font-size: 0.8rem;">
                ✏️ Edit Store Profile
              </button>
              <button class="btn-primary" type="button" onclick="openAddProductModal()" style="font-size: 0.8rem;">
                ➕ Upload New Wares
              </button>
            </div>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; margin: 0; max-width: 800px;">
            \${escapeHtml(myStore.description || myStore.tagline || 'Storefront description')}
          </p>
        </div>`;

const newMyStoreHeaderBtns = `            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn-secondary" type="button" onclick="openStoreQrModal('\${escapeHtml(myStore.id)}')" style="font-size: 0.8rem; border-color: rgba(15, 118, 110, 0.35); color: var(--primary); font-weight: 700;">
                📱 Share &amp; QR Poster
              </button>
              <button class="btn-secondary" type="button" onclick="openStoreModal(true)" style="font-size: 0.8rem;">
                ✏️ Edit Store
              </button>
              <button class="btn-primary" type="button" onclick="openAddProductModal()" style="font-size: 0.8rem;">
                ➕ Upload Wares
              </button>
            </div>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; margin: 0; max-width: 800px;">
            \${escapeHtml(myStore.description || myStore.tagline || 'Storefront description')}
          </p>
          <!-- Seller Analytics Mini-Dashboard -->
          <div class="mkt-seller-stats-grid">
            <div class="mkt-seller-stat">
              <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">👁️ Total Views</div>
              <div style="font-size: 1.35rem; font-weight: 900; color: var(--text-main); margin-top: 2px;">\${myProducts.reduce((s, x) => s + (Number(x.views_count) || 0), 0).toLocaleString()}</div>
            </div>
            <div class="mkt-seller-stat">
              <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">💬 WhatsApp Clicks</div>
              <div style="font-size: 1.35rem; font-weight: 900; color: #25d366; margin-top: 2px;">\${myProducts.reduce((s, x) => s + (Number(x.whatsapp_clicks) || 0), 0).toLocaleString()}</div>
            </div>
            <div class="mkt-seller-stat">
              <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">★ Store Rating</div>
              <div style="font-size: 1.35rem; font-weight: 900; color: #f59e0b; margin-top: 2px;">\${(() => { const rated = myProducts.filter(x => Number(x.review_count) > 0); return rated.length ? (rated.reduce((s, x) => s + Number(x.avg_rating), 0) / rated.length).toFixed(1) + ' ★' : 'New'; })()}</div>
            </div>
            <div class="mkt-seller-stat">
              <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted);">📦 Active Wares</div>
              <div style="font-size: 1.35rem; font-weight: 900; color: var(--primary); margin-top: 2px;">\${myProducts.length}</div>
            </div>
          </div>
        </div>`;

if (!html.includes('openStoreQrModal(')) {
  if (!html.includes(oldMyStoreHeaderBtns)) throw new Error('Could not find oldMyStoreHeaderBtns');
  html = html.replace(oldMyStoreHeaderBtns, newMyStoreHeaderBtns);
  console.log('[✓] Added Seller Analytics Mini-Dashboard & Share QR Poster button to My Storefront');
}

// ---------------------------------------------------------------------------
// 7. Upgrade openProductDetailModal() to Track Views, Load Reviews, & Wire Cart/Wishlist
// ---------------------------------------------------------------------------
const oldDetailEndAnchor = `      if (priceEl) priceEl.textContent = \`\${prod.currency || 'GHS'} \${Number(prod.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`;`;

const newDetailEndReplacement = `      const salePrice = getDiscountedUnitPrice(prod);
      if (priceEl) priceEl.textContent = formatMktPrice(salePrice, prod.currency || 'GHS');

      // Track product view analytics & wire Detail Cart/Wishlist/Reviews
      window._activeDetailProductId = prod.id;
      trackMktProductEvent(prod.id, "view");

      const detailAddCart = document.getElementById("btn-detail-add-to-cart");
      if (detailAddCart) {
        detailAddCart.onclick = () => addToMktCart(prod.id);
      }
      const detailWish = document.getElementById("btn-detail-toggle-wishlist");
      if (detailWish) {
        const updateWishLabel = () => {
          const saved = state.mktWishlist.has(prod.id);
          detailWish.innerHTML = saved ? '<span>♥ Saved</span>' : '<span>♡ Save</span>';
          detailWish.style.color = saved ? '#e11d48' : '';
        };
        updateWishLabel();
        detailWish.onclick = () => { toggleMktWishlist(prod.id); updateWishLabel(); };
      }

      loadAndRenderProductReviews(prod.id);`;

if (!html.includes('loadAndRenderProductReviews(prod.id);')) {
  if (!html.includes(oldDetailEndAnchor)) throw new Error('Could not find oldDetailEndAnchor');
  html = html.replace(oldDetailEndAnchor, newDetailEndReplacement);
  console.log('[✓] Hooked view tracking, Cart, Wishlist, and Reviews into Product Detail modal');
}

// ---------------------------------------------------------------------------
// 8. Inject Event Listeners for Currency, Location, Sort, Cart Checkout, Reviews & QR
// ---------------------------------------------------------------------------
const scriptCloseIdx = html.lastIndexOf('</script>');
const mktSuiteBindingsJs = `
    // =========================================================================
    // MARKET PLACE SUITE CONTROLLERS (Cart, Currency, Reviews, QR & Deep Links)
    // =========================================================================
    let _selectedReviewRating = 5;

    async function loadAndRenderProductReviews(productId) {
      const listEl = document.getElementById("detail-mkt-reviews-list");
      const summaryEl = document.getElementById("detail-mkt-rating-summary");
      if (!listEl) return;
      listEl.innerHTML = '<div style="font-size: 0.76rem; color: var(--text-muted);">Loading reviews...</div>';
      try {
        const res = await fetch(\`/api/marketplace/products/\${encodeURIComponent(productId)}/reviews\`);
        const reviews = res.ok ? await res.json() : [];
        if (!reviews.length) {
          if (summaryEl) summaryEl.textContent = "No reviews yet — be the first!";
          listEl.innerHTML = '<div style="font-size: 0.76rem; color: var(--text-muted); padding: 8px 0;">No buyer reviews submitted yet.</div>';
          return;
        }
        const avg = (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1);
        if (summaryEl) summaryEl.textContent = \`★ \${avg} (\${reviews.length} verified \${reviews.length === 1 ? 'review' : 'reviews'})\`;
        listEl.innerHTML = reviews.map(r => \`
          <div class="mkt-review-card">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <strong style="font-size: 0.78rem; color: var(--text-main);">\${escapeHtml(r.reviewer_name)}</strong>
              <span style="color: #f59e0b; font-size: 0.78rem;">\${'★'.repeat(Number(r.rating || 5))}\${'☆'.repeat(5 - Number(r.rating || 5))}</span>
            </div>
            <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0; line-height: 1.45;">\${escapeHtml(r.comment)}</p>
          </div>
        \`).join("");
      } catch (e) {
        listEl.innerHTML = '';
      }
    }

    (function bindMarketplaceProSuiteControls() {
      // Currency Switcher
      document.getElementById("mkt-currency-switcher")?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mkt-currency]");
        if (!btn) return;
        state.mktCurrency = btn.dataset.mktCurrency;
        try { localStorage.setItem("sen_mkt_currency", state.mktCurrency); } catch (err) {}
        renderMarketplaceView();
        renderMktCartDrawer();
        if (window.SenAudio && SenAudio.tick) SenAudio.tick();
        showToast(\`Prices converted to \${state.mktCurrency}\`, "info");
      });

      // Location Filter & Sort Dropdown
      document.getElementById("mkt-location-filter")?.addEventListener("change", (e) => {
        state.mktLocationFilter = e.target.value || "all";
        renderMarketplaceProducts();
      });

      document.getElementById("mkt-sort-select")?.addEventListener("change", (e) => {
        state.mktSortBy = e.target.value || "newest";
        renderMarketplaceProducts();
      });

      // Cart Drawer Open / Close
      document.getElementById("btn-mkt-open-cart")?.addEventListener("click", openMktCartDrawer);
      document.getElementById("btn-mkt-close-cart")?.addEventListener("click", closeMktCartDrawer);
      document.getElementById("mkt-cart-backdrop")?.addEventListener("click", closeMktCartDrawer);

      // Consolidated Multi-Item WhatsApp Checkout
      document.getElementById("btn-mkt-cart-whatsapp")?.addEventListener("click", () => {
        const items = state.mktCart || [];
        if (!items.length) return showToast("Add at least one item to your cart first", "info");
        const addr = document.getElementById("mkt-cart-address")?.value.trim() || "";
        const note = document.getElementById("mkt-cart-note")?.value.trim() || "";
        const grandGhs = items.reduce((s, it) => s + convertMktPrice(it.price * it.qty, it.currency || "GHS", "GHS"), 0);
        const lines = [
          "Hello! I would like to place a SEN Market Place order:",
          "",
          ...items.map((it, idx) => \`\${idx + 1}. \${it.qty}x \${it.title} (\${it.store_name}) — \${formatMktPrice(it.price * it.qty, it.currency)}\`),
          "",
          \`Total: \${formatMktPrice(grandGhs, "GHS")}\`,
          addr ? \`Delivery Address: \${addr}\` : "",
          note ? \`Note: \${note}\` : ""
        ].filter(Boolean).join("\\n");

        const targetPhone = (items[0].whatsapp_number || "+233244000000").replace(/[^0-9]/g, "");
        items.forEach(it => trackMktProductEvent(it.id, "whatsapp_click"));
        window.open(\`https://wa.me/\${targetPhone}?text=\${encodeURIComponent(lines)}\`, "_blank", "noopener,noreferrer");
      });

      // Save Order & Generate Printable SEN Invoice
      document.getElementById("btn-mkt-cart-place-order")?.addEventListener("click", async () => {
        if (!requireSignedIn()) return;
        const items = state.mktCart || [];
        if (!items.length) return showToast("Your cart is empty", "info");
        const deliveryAddress = document.getElementById("mkt-cart-address")?.value.trim() || "";
        const notes = document.getElementById("mkt-cart-note")?.value.trim() || "";
        const totalGhs = items.reduce((s, it) => s + convertMktPrice(it.price * it.qty, it.currency || "GHS", "GHS"), 0);
        try {
          const res = await fetch("/api/marketplace/orders", {
            method: "POST",
            headers: apiHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ items, totalAmount: totalGhs, currency: "GHS", deliveryAddress, notes })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Order could not be placed");
          state.mktCart = [];
          saveMktCart();
          closeMktCartDrawer();
          await loadMarketplaceOrders();
          if (window.SenAudio && SenAudio.success) SenAudio.success();
          showToast(\`🎉 \${data.message}\`, "success");
          openMktInvoiceModal(data.order);
        } catch (err) {
          showToast(err.message || "Failed to place order", "error");
        }
      });

      // Interactive Star Rating Picker & Review Form Submission
      const starPicker = document.getElementById("mkt-review-star-picker");
      if (starPicker) {
        starPicker.addEventListener("click", (e) => {
          const b = e.target.closest("[data-star]");
          if (!b) return;
          _selectedReviewRating = Number(b.dataset.star) || 5;
          starPicker.querySelectorAll("[data-star]").forEach(s => {
            s.classList.toggle("active", Number(s.dataset.star) <= _selectedReviewRating);
          });
        });
      }

      document.getElementById("form-mkt-submit-review")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!requireSignedIn()) return;
        const prodId = window._activeDetailProductId;
        const commentEl = document.getElementById("mkt-review-comment-input");
        const comment = commentEl?.value.trim() || "";
        if (!prodId || !comment) return;
        try {
          const res = await fetch(\`/api/marketplace/products/\${encodeURIComponent(prodId)}/reviews\`, {
            method: "POST",
            headers: apiHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ rating: _selectedReviewRating, comment })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Review submission failed");
          if (commentEl) commentEl.value = "";
          const prod = (state.marketplaceProducts || []).find(p => p.id === prodId);
          if (prod) {
            prod.avg_rating = data.avg_rating;
            prod.review_count = data.review_count;
          }
          await loadAndRenderProductReviews(prodId);
          renderMarketplaceView();
          if (window.SenAudio && SenAudio.success) SenAudio.success();
          showToast("★ Verified review published!", "success");
        } catch (err) {
          showToast(err.message || "Could not submit review", "error");
        }
      });

      // Storefront QR Poster Buttons
      document.getElementById("btn-copy-store-qr-link")?.addEventListener("click", async () => {
        if (!window._activeStoreQrUrl) return;
        try {
          await navigator.clipboard.writeText(window._activeStoreQrUrl);
          showToast("Storefront link copied to clipboard!", "success");
        } catch (e) {
          showToast(window._activeStoreQrUrl, "info");
        }
      });

      document.getElementById("btn-print-store-qr")?.addEventListener("click", () => {
        window.print();
      });

      // Handle Storefront deep-link (?tab=marketplace&store=...)
      try {
        const params = new URLSearchParams(window.location.search);
        const storeId = params.get("store");
        if (storeId) {
          setTimeout(() => {
            switchView("marketplace");
            state.activeMarketplaceTab = "stores";
            renderMarketplaceView();
          }, 400);
        }
      } catch (e) {}
    })();
`;

if (!html.includes('bindMarketplaceProSuiteControls')) {
  html = html.slice(0, scriptCloseIdx) + mktSuiteBindingsJs + '\n  ' + html.slice(scriptCloseIdx);
  console.log('[✓] Wired Market Place Pro Suite event listeners & deep-link handlers');
}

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
console.log('>>> MARKET PLACE UPGRADE SUITE COMPLETE <<<');
