// scripts/split_marketplace_wholesale_retail.js
// Splits SEN Market Place into dedicated Wholesale Markets (B2B Bulk & MOQ)
// and Retail Markets (B2C Single Units) across switcher UI, product cards, cart, and listing form.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="mkt-market-split-switcher"')) {
  console.log('Wholesale / Retail split already installed in index.html — skipping.');
  process.exit(0);
}

function replaceOnce(source, anchor, replacement, label) {
  const idx = source.indexOf(anchor);
  if (idx === -1) {
    throw new Error(`Anchor not found for [${label}]`);
  }
  return source.slice(0, idx) + replacement + source.slice(idx + anchor.length);
}

// ============================================================================
// 1. CSS STYLES FOR WHOLESALE & RETAIL MARKET SPLIT
// ============================================================================
const splitCss = `
    /* =========================================================================
       SEN MARKET PLACE — WHOLESALE MARKETS vs. RETAIL MARKETS SPLIT
       ========================================================================= */
    .mkt-split-switcher {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 14px;
      margin-bottom: 18px;
      align-items: stretch;
    }
    .mkt-division-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 20px;
      border-radius: var(--radius-xl);
      background: var(--bg-surface);
      border: 2px solid var(--border-color);
      cursor: pointer;
      text-align: left;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      position: relative;
      overflow: hidden;
    }
    .mkt-division-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    .mkt-division-card.is-retail.active {
      border-color: #10b981;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), var(--bg-surface) 70%);
      box-shadow: 0 10px 26px rgba(16, 185, 129, 0.16);
    }
    .mkt-division-card.is-wholesale.active {
      border-color: #d97706;
      background: linear-gradient(135deg, rgba(217, 119, 6, 0.12), var(--bg-surface) 70%);
      box-shadow: 0 10px 26px rgba(217, 119, 6, 0.16);
    }
    .mkt-division-all-btn {
      padding: 12px 16px;
      border-radius: var(--radius-xl);
      background: var(--bg-surface);
      border: 2px solid var(--border-color);
      color: var(--text-muted);
      font-weight: 800;
      font-size: 0.78rem;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 110px;
      transition: all 0.18s ease;
    }
    .mkt-division-all-btn.active {
      border-color: var(--primary);
      color: var(--primary);
      background: rgba(15, 118, 110, 0.08);
    }
    .mkt-division-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px 16px;
      border-radius: var(--radius-lg);
      margin-bottom: 16px;
      font-size: 0.8rem;
      border: 1px solid var(--border-color);
      background: var(--bg-subtle);
    }
    .mkt-division-banner.mode-wholesale {
      background: linear-gradient(90deg, rgba(217, 119, 6, 0.12), rgba(16, 42, 67, 0.06));
      border-color: rgba(217, 119, 6, 0.35);
    }
    .mkt-division-banner.mode-retail {
      background: linear-gradient(90deg, rgba(16, 185, 129, 0.12), rgba(15, 118, 110, 0.04));
      border-color: rgba(16, 185, 129, 0.35);
    }
    .mkt-channel-badge {
      font-size: 0.64rem;
      font-weight: 900;
      padding: 2px 8px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .mkt-channel-badge.wholesale {
      background: rgba(217, 119, 6, 0.94);
      color: #ffffff;
    }
    .mkt-channel-badge.retail {
      background: rgba(16, 185, 129, 0.92);
      color: #ffffff;
    }
    .mkt-channel-badge.both {
      background: linear-gradient(135deg, #10b981, #d97706);
      color: #ffffff;
    }
    .mkt-moq-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.71rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: var(--radius-sm);
      background: rgba(217, 119, 6, 0.12);
      color: #b45309;
      border: 1px solid rgba(217, 119, 6, 0.25);
      margin-bottom: 6px;
    }
    @media (max-width: 820px) {
      .mkt-split-switcher {
        grid-template-columns: 1fr;
      }
      .mkt-division-all-btn {
        flex-direction: row;
        padding: 10px 14px;
      }
    }
`;

html = replaceOnce(html, '</style>', splitCss + '\n  </style>', 'Wholesale/Retail CSS');

// ============================================================================
// 2. HERO SUBTITLE + WHOLESALE / RETAIL DIVISION SWITCHER IN #view-marketplace
// ============================================================================
const heroAnchor = `<h2 style="font-size: 1.85rem; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 8px; line-height: 1.2;">SEN Market Place</h2>`;
const heroReplacement = `<h2 style="font-size: 1.85rem; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 8px; line-height: 1.2;">SEN Market Place &bull; Wholesale &amp; Retail Markets</h2>`;
html = replaceOnce(html, heroAnchor, heroReplacement, 'Marketplace hero heading');

const flashStripAnchor = `            <!-- Flash Deals & Featured Spotlight Banner -->
            <div class="mkt-flash-banner" id="mkt-flash-deals-strip" style="display: none;">`;

const marketSwitcherHtml = `            <!-- Wholesale Markets vs. Retail Markets Split Gateway -->
            <div class="mkt-split-switcher" id="mkt-market-split-switcher" role="tablist" aria-label="Choose Retail or Wholesale Market">
              <button type="button" class="mkt-division-card is-retail active" data-mkt-channel="retail" role="tab" aria-selected="true">
                <div style="display: flex; align-items: center; gap: 13px; min-width: 0;">
                  <div style="width: 46px; height: 46px; border-radius: 14px; background: linear-gradient(135deg, #10b981, #0f766e); color: #fff; display: grid; place-items: center; font-size: 1.4rem; flex-shrink: 0;">🛍️</div>
                  <div style="min-width: 0;">
                    <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                      <strong style="font-size: 1.02rem; font-weight: 900; color: var(--text-main);">Retail Markets</strong>
                      <span style="font-size: 0.66rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.16); color: #059669;">B2C &bull; Single Units</span>
                    </div>
                    <span style="font-size: 0.76rem; color: var(--text-muted); display: block; margin-top: 2px;">Buy 1+ items directly from verified storefronts via Cart or WhatsApp</span>
                  </div>
                </div>
                <div style="text-align: right; flex-shrink: 0;">
                  <strong id="count-mkt-retail" style="font-size: 1.35rem; font-weight: 900; color: #059669; display: block; line-height: 1;">0</strong>
                  <span style="font-size: 0.66rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Listings</span>
                </div>
              </button>

              <button type="button" class="mkt-division-card is-wholesale" data-mkt-channel="wholesale" role="tab" aria-selected="false">
                <div style="display: flex; align-items: center; gap: 13px; min-width: 0;">
                  <div style="width: 46px; height: 46px; border-radius: 14px; background: linear-gradient(135deg, #d97706, #102a43); color: #fff; display: grid; place-items: center; font-size: 1.4rem; flex-shrink: 0;">🏭</div>
                  <div style="min-width: 0;">
                    <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                      <strong style="font-size: 1.02rem; font-weight: 900; color: var(--text-main);">Wholesale Markets</strong>
                      <span style="font-size: 0.66rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: rgba(217, 119, 6, 0.16); color: #b45309;">B2B &bull; Bulk &amp; MOQ</span>
                    </div>
                    <span style="font-size: 0.76rem; color: var(--text-muted); display: block; margin-top: 2px;">Factory-direct pallets, cartons &amp; trade bulk tiers with MOQ pricing</span>
                  </div>
                </div>
                <div style="text-align: right; flex-shrink: 0;">
                  <strong id="count-mkt-wholesale" style="font-size: 1.35rem; font-weight: 900; color: #d97706; display: block; line-height: 1;">0</strong>
                  <span style="font-size: 0.66rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Bulk Lots</span>
                </div>
              </button>

              <button type="button" class="mkt-division-all-btn" data-mkt-channel="all" role="tab" aria-selected="false" title="Show both Retail and Wholesale together">
                <span style="font-size: 1.05rem;">🌐</span>
                <span>All Markets</span>
              </button>
            </div>

            <!-- Dynamic Active Market Channel Strip -->
            <div class="mkt-division-banner mode-retail" id="mkt-division-context-banner">
              <div style="display: flex; align-items: center; gap: 9px; flex-wrap: wrap;">
                <strong id="mkt-division-banner-title" style="color: var(--text-main);">🛍️ Retail Market Active</strong>
                <span id="mkt-division-banner-desc" style="color: var(--text-muted);">Showing direct-to-consumer single-unit wares with instant checkout.</span>
              </div>
              <button type="button" class="btn-secondary" id="btn-mkt-post-in-channel" style="font-size: 0.74rem; padding: 6px 12px; font-weight: 800;">+ List in Retail Market</button>
            </div>

` + flashStripAnchor;

html = replaceOnce(html, flashStripAnchor, marketSwitcherHtml, 'Wholesale/Retail switcher HTML');

// ============================================================================
// 3. ADD MARKET CHANNEL, MOQ & WHOLESALE PRICE FIELDS TO #form-mkt-product
// ============================================================================
const prodPriceAnchor = `          <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 12px;">
            <div class="form-group">
              <label>Currency *</label>
              <select class="form-control" id="prod-form-currency" required>
                <option value="GHS">GHS (GH₵)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="NGN">NGN (₦)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Price *</label>
              <input class="form-control" id="prod-form-price" type="number" step="0.01" min="0" placeholder="e.g. 850.00" required />
            </div>
          </div>`;

const prodPriceReplacement = `          <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 12px;">
            <div class="form-group">
              <label>Market Channel *</label>
              <select class="form-control" id="prod-form-market-type" required>
                <option value="retail">🛍️ Retail Market (Single Units / B2C)</option>
                <option value="wholesale">🏭 Wholesale Market (Bulk / B2B MOQ)</option>
                <option value="both">⚡ Both Retail &amp; Wholesale Markets</option>
              </select>
            </div>
            <div class="form-group">
              <label>Unit Label</label>
              <select class="form-control" id="prod-form-unit-label">
                <option value="unit">per unit</option>
                <option value="piece">per piece</option>
                <option value="carton">per carton</option>
                <option value="pack">per pack</option>
                <option value="set">per set</option>
                <option value="drum">per drum</option>
                <option value="kg">per kg</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 12px;">
            <div class="form-group">
              <label>Currency *</label>
              <select class="form-control" id="prod-form-currency" required>
                <option value="GHS">GHS (GH₵)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="NGN">NGN (₦)</option>
              </select>
            </div>
            <div class="form-group">
              <label id="prod-form-price-label">Retail / Standard Unit Price *</label>
              <input class="form-control" id="prod-form-price" type="number" step="0.01" min="0" placeholder="e.g. 850.00" required />
            </div>
          </div>

          <div id="prod-form-wholesale-fields" style="display: none; grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px; border-radius: var(--radius-md); background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.28); margin-bottom: 14px;">
            <div class="form-group" style="margin: 0;">
              <label style="color: #b45309;">Wholesale Bulk Unit Price</label>
              <input class="form-control" id="prod-form-wholesale-price" type="number" step="0.01" min="0" placeholder="e.g. 620.00" />
            </div>
            <div class="form-group" style="margin: 0;">
              <label style="color: #b45309;">Minimum Order Qty (MOQ)</label>
              <input class="form-control" id="prod-form-moq" type="number" min="2" step="1" value="10" placeholder="e.g. 10" />
            </div>
          </div>`;

html = replaceOnce(html, prodPriceAnchor, prodPriceReplacement, 'Add market_type/MOQ fields to product form');

// ============================================================================
// 4. UPDATE JS: PRICING, CART MOQ, CARD BADGES, FILTERING, MODAL & STORE TAGS
// ============================================================================
html = replaceOnce(
  html,
  `    function getDiscountedUnitPrice(prod) {
      const base = Number(prod.price) || 0;
      const disc = Number(prod.discount_pct) || 0;
      return disc > 0 ? base * (1 - disc / 100) : base;
    }`,
  `    state.mktMarketChannel = state.mktMarketChannel || "retail";

    function isWholesaleViewForProd(prod) {
      const mt = String(prod.market_type || "retail").toLowerCase();
      return state.mktMarketChannel === "wholesale" || mt === "wholesale";
    }

    function getDiscountedUnitPrice(prod) {
      const useWholesale = isWholesaleViewForProd(prod) && Number(prod.wholesale_price) > 0;
      const base = useWholesale ? Number(prod.wholesale_price) : (Number(prod.price) || 0);
      const disc = useWholesale ? 0 : (Number(prod.discount_pct) || 0);
      return disc > 0 ? base * (1 - disc / 100) : base;
    }`,
  'Wholesale-aware unit price helper'
);

html = replaceOnce(
  html,
  `      const existing = state.mktCart.find(i => i.id === productId);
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
      showToast(\`🛒 Added "\${prod.title}" to Cart!\`, "success");`,
  `      const wholesaleMode = isWholesaleViewForProd(prod);
      const stepQty = wholesaleMode ? Math.max(1, Number(prod.min_order_qty) || 1) : 1;
      const unitLbl = prod.unit_label || "unit";
      const existing = state.mktCart.find(i => i.id === productId);
      if (existing) {
        existing.qty += wholesaleMode ? stepQty : 1;
        existing.price = getDiscountedUnitPrice(prod);
      } else {
        let imgs = [];
        try { imgs = Array.isArray(prod.images) ? prod.images : JSON.parse(prod.images || "[]"); } catch(e) {}
        state.mktCart.push({
          id: prod.id,
          title: prod.title + (wholesaleMode ? \` [Wholesale MOQ \${stepQty} \${unitLbl}s]\` : ""),
          price: getDiscountedUnitPrice(prod),
          currency: prod.currency || "GHS",
          store_name: prod.store_name || "SEN Store",
          whatsapp_number: prod.whatsapp_number || prod.store_default_whatsapp || "+233244000000",
          image: imgs[0] || "",
          qty: stepQty
        });
      }
      saveMktCart();
      renderMktCartDrawer();
      if (window.SenAudio && SenAudio.success) SenAudio.success();
      showToast(
        wholesaleMode
          ? \`🏭 Added \${stepQty} \${unitLbl}(s) (Wholesale MOQ) of "\${prod.title}" to Cart!\`
          : \`🛒 Added "\${prod.title}" to Cart!\`,
        "success"
      );`,
  'Wholesale MOQ-aware addToMktCart'
);

// Update product card badge & wholesale MOQ price display
html = replaceOnce(
  html,
  `              <span class="mkt-badge-status in_stock">\${escapeHtml(p.category || 'Wares')}</span>
              \${disc > 0 ? \`<span class="mkt-discount-pill">-\${disc}% OFF</span>\` : ''}`,
  `              <span class="mkt-channel-badge \${escapeHtml(p.market_type || 'retail')}">\${p.market_type === 'wholesale' ? '🏭 Wholesale' : (p.market_type === 'both' ? '⚡ Retail &amp; Wholesale' : '🛍️ Retail')}</span>
              <span class="mkt-badge-status in_stock">\${escapeHtml(p.category || 'Wares')}</span>
              \${disc > 0 && !isWholesaleViewForProd(p) ? \`<span class="mkt-discount-pill">-\${disc}% OFF</span>\` : ''}`,
  'Product card channel badge'
);

html = replaceOnce(
  html,
  `            <p class="mkt-product-desc">\${escapeHtml(p.description || '')}</p>
            <div class="mkt-product-footer">
              <div>
                <span style="font-size: 0.66rem; color: var(--text-muted); display: block; text-transform: uppercase; font-weight: 700;">Price</span>
                <span class="mkt-product-price">\${formatMktPrice(salePrice, p.currency || 'GHS')}</span>
                \${disc > 0 ? \`<span style="font-size: 0.68rem; color: var(--text-muted); text-decoration: line-through; display: block;">\${formatMktPrice(p.price, p.currency || 'GHS')}</span>\` : ''}
              </div>`,
  `            \${(isWholesaleViewForProd(p) || p.market_type === 'wholesale' || (p.market_type === 'both' && state.mktMarketChannel === 'all')) ? \`<div class="mkt-moq-pill">📦 Min. Order: \${Math.max(1, Number(p.min_order_qty) || 10)} \${escapeHtml(p.unit_label || 'unit')}s &bull; Bulk: \${formatMktPrice(Number(p.wholesale_price) > 0 ? p.wholesale_price : p.price, p.currency || 'GHS')}/\${escapeHtml(p.unit_label || 'unit')}</div>\` : ''}
            <p class="mkt-product-desc">\${escapeHtml(p.description || '')}</p>
            <div class="mkt-product-footer">
              <div>
                <span style="font-size: 0.66rem; color: var(--text-muted); display: block; text-transform: uppercase; font-weight: 700;">\${isWholesaleViewForProd(p) ? ('Wholesale / ' + escapeHtml(p.unit_label || 'unit')) : ('Retail / ' + escapeHtml(p.unit_label || 'unit'))}</span>
                <span class="mkt-product-price">\${formatMktPrice(salePrice, p.currency || 'GHS')}</span>
                \${(isWholesaleViewForProd(p) && Number(p.wholesale_price) > 0 && Number(p.price) > Number(p.wholesale_price)) ? \`<span style="font-size: 0.68rem; color: var(--text-muted); text-decoration: line-through; display: block;">Retail: \${formatMktPrice(p.price, p.currency || 'GHS')}</span>\` : (disc > 0 && !isWholesaleViewForProd(p) ? \`<span style="font-size: 0.68rem; color: var(--text-muted); text-decoration: line-through; display: block;">\${formatMktPrice(p.price, p.currency || 'GHS')}</span>\` : '')}
              </div>`,
  'Product card wholesale MOQ & price display'
);

// Filter renderMarketplaceProducts by state.mktMarketChannel and update live Wholesale/Retail counters
html = replaceOnce(
  html,
  `      let products = (state.marketplaceProducts || []).slice();

      if (state.marketplaceCategoryFilter && state.marketplaceCategoryFilter !== "all") {`,
  `      const allProds = state.marketplaceProducts || [];
      const retailCount = allProds.filter(p => !p.market_type || p.market_type === "retail" || p.market_type === "both").length;
      const wholesaleCount = allProds.filter(p => p.market_type === "wholesale" || p.market_type === "both").length;
      const elRetCount = document.getElementById("count-mkt-retail");
      const elWsCount = document.getElementById("count-mkt-wholesale");
      if (elRetCount) elRetCount.textContent = String(retailCount);
      if (elWsCount) elWsCount.textContent = String(wholesaleCount);

      let products = allProds.slice();
      if (state.mktMarketChannel === "retail") {
        products = products.filter(p => !p.market_type || p.market_type === "retail" || p.market_type === "both");
      } else if (state.mktMarketChannel === "wholesale") {
        products = products.filter(p => p.market_type === "wholesale" || p.market_type === "both");
      }

      const waresCountEl = document.getElementById("count-mkt-products");
      if (waresCountEl) waresCountEl.textContent = String(products.length);

      if (state.marketplaceCategoryFilter && state.marketplaceCategoryFilter !== "all") {`,
  'Filter products by Wholesale/Retail channel'
);

// Update openAddProductModal to populate market_type, wholesale_price, min_order_qty, unit_label
html = replaceOnce(
  html,
  `      const priceInput = document.getElementById("prod-form-price");
      const waInput = document.getElementById("prod-form-whatsapp");`,
  `      const priceInput = document.getElementById("prod-form-price");
      const marketTypeInput = document.getElementById("prod-form-market-type");
      const wsPriceInput = document.getElementById("prod-form-wholesale-price");
      const moqInput = document.getElementById("prod-form-moq");
      const unitLabelInput = document.getElementById("prod-form-unit-label");
      const waInput = document.getElementById("prod-form-whatsapp");`,
  'openAddProductModal field refs'
);

html = replaceOnce(
  html,
  `        if (priceInput) priceInput.value = prod.price || "";
        if (waInput) waInput.value = prod.whatsapp_number || myStore.whatsapp_number || "";`,
  `        if (priceInput) priceInput.value = prod.price || "";
        if (marketTypeInput) marketTypeInput.value = prod.market_type || "retail";
        if (wsPriceInput) wsPriceInput.value = prod.wholesale_price || "";
        if (moqInput) moqInput.value = prod.min_order_qty || 10;
        if (unitLabelInput) unitLabelInput.value = prod.unit_label || "unit";
        if (typeof window.syncProdFormMarketFields === "function") window.syncProdFormMarketFields();
        if (waInput) waInput.value = prod.whatsapp_number || myStore.whatsapp_number || "";`,
  'openAddProductModal edit values'
);

html = replaceOnce(
  html,
  `        if (priceInput) priceInput.value = "";
        if (waInput) waInput.value = myStore.whatsapp_number || "";`,
  `        if (priceInput) priceInput.value = "";
        if (marketTypeInput) marketTypeInput.value = state.mktMarketChannel === "wholesale" ? "wholesale" : "retail";
        if (wsPriceInput) wsPriceInput.value = "";
        if (moqInput) moqInput.value = "10";
        if (unitLabelInput) unitLabelInput.value = state.mktMarketChannel === "wholesale" ? "carton" : "unit";
        if (typeof window.syncProdFormMarketFields === "function") window.syncProdFormMarketFields();
        if (waInput) waInput.value = myStore.whatsapp_number || "";`,
  'openAddProductModal new listing defaults'
);

// Include wholesale/retail fields in form submit payload
html = replaceOnce(
  html,
  `            price: parseFloat(document.getElementById("prod-form-price").value) || 0,
            whatsapp_number: document.getElementById("prod-form-whatsapp").value.trim(),`,
  `            price: parseFloat(document.getElementById("prod-form-price").value) || 0,
            market_type: document.getElementById("prod-form-market-type")?.value || "retail",
            wholesale_price: parseFloat(document.getElementById("prod-form-wholesale-price")?.value) || 0,
            min_order_qty: parseInt(document.getElementById("prod-form-moq")?.value, 10) || 1,
            unit_label: document.getElementById("prod-form-unit-label")?.value || "unit",
            whatsapp_number: document.getElementById("prod-form-whatsapp").value.trim(),`,
  'Product form submit wholesale/retail payload'
);

// Update Active Stores cards to display Retail & Wholesale badges
html = replaceOnce(
  html,
  `                <span style="font-weight: 700; color: var(--primary);">📦 \${storeProds.length} Wares Listed</span>`,
  `                <span style="font-weight: 700; color: var(--primary); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  <span>📦 \${storeProds.length} Wares</span>
                  \${storeProds.some(p => p.market_type === 'wholesale' || p.market_type === 'both') ? '<span class="mkt-channel-badge wholesale">Wholesale</span>' : ''}
                  \${storeProds.some(p => !p.market_type || p.market_type === 'retail' || p.market_type === 'both') ? '<span class="mkt-channel-badge retail">Retail</span>' : ''}
                </span>`,
  'Store card Wholesale/Retail badges'
);

// Inject Wholesale/Retail switcher controller before </script>
const splitControllerJs = `
    // =========================================================================
    // WHOLESALE MARKETS vs. RETAIL MARKETS CONTROLLER
    // =========================================================================
    (function initMarketplaceChannelSplit() {
      function syncProdFormMarketFields() {
        const sel = document.getElementById("prod-form-market-type");
        const wsBox = document.getElementById("prod-form-wholesale-fields");
        const priceLbl = document.getElementById("prod-form-price-label");
        if (!sel || !wsBox) return;
        const val = sel.value;
        wsBox.style.display = (val === "wholesale" || val === "both") ? "grid" : "none";
        if (priceLbl) {
          priceLbl.textContent = val === "wholesale" ? "Standard Reference Price *" : "Retail Single-Unit Price *";
        }
      }
      window.syncProdFormMarketFields = syncProdFormMarketFields;

      document.getElementById("prod-form-market-type")?.addEventListener("change", syncProdFormMarketFields);

      function setMarketplaceChannel(channel) {
        state.mktMarketChannel = ["retail", "wholesale", "all"].includes(channel) ? channel : "retail";
        document.querySelectorAll("[data-mkt-channel]").forEach(btn => {
          const isAct = btn.getAttribute("data-mkt-channel") === state.mktMarketChannel;
          btn.classList.toggle("active", isAct);
          btn.setAttribute("aria-selected", isAct ? "true" : "false");
        });

        const banner = document.getElementById("mkt-division-context-banner");
        const titleEl = document.getElementById("mkt-division-banner-title");
        const descEl = document.getElementById("mkt-division-banner-desc");
        const ctaBtn = document.getElementById("btn-mkt-post-in-channel");

        if (banner && titleEl && descEl) {
          banner.classList.remove("mode-retail", "mode-wholesale");
          if (state.mktMarketChannel === "wholesale") {
            banner.classList.add("mode-wholesale");
            titleEl.textContent = "🏭 Wholesale Markets (B2B Bulk & Trade Pricing)";
            descEl.textContent = "Showing factory-direct cartons, reseller pallets & MOQ bulk tiers. Adding to cart automatically applies MOQ quantities.";
            if (ctaBtn) ctaBtn.textContent = "+ List Bulk Lot in Wholesale";
          } else if (state.mktMarketChannel === "retail") {
            banner.classList.add("mode-retail");
            titleEl.textContent = "🛍️ Retail Markets (Direct-to-Consumer Single Units)";
            descEl.textContent = "Showing single-unit wares ready for instant Cart & WhatsApp checkout with no minimum order.";
            if (ctaBtn) ctaBtn.textContent = "+ List Item in Retail Market";
          } else {
            titleEl.textContent = "🌐 All SEN Markets (Retail + Wholesale Combined)";
            descEl.textContent = "Browsing both single-unit retail wares and B2B wholesale bulk lots together.";
            if (ctaBtn) ctaBtn.textContent = "+ Post Wares on Sale";
          }
        }

        if (state.activeMarketplaceTab !== "products") {
          state.activeMarketplaceTab = "products";
        }
        renderMarketplaceView();
      }

      document.querySelectorAll("[data-mkt-channel]").forEach(btn => {
        btn.addEventListener("click", () => {
          setMarketplaceChannel(btn.getAttribute("data-mkt-channel"));
        });
      });

      document.getElementById("btn-mkt-post-in-channel")?.addEventListener("click", () => {
        openAddProductModal(null);
      });

      window.setMarketplaceChannel = setMarketplaceChannel;
      setTimeout(() => {
        if (typeof renderMarketplaceProducts === "function") renderMarketplaceProducts();
      }, 450);
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + splitControllerJs + '\n  </script>', 'Wholesale/Retail JS Controller');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully split SEN Market Place into Wholesale Markets and Retail Markets!');
