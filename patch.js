const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

// Fix 1: Vendor card grid footer - add delete button
const oldVendorFooter = '              <div class="vendor-card-footer">\n                <span class="vendor-pricing-peek">From ${escapeHtml(startingPrice)}</span>\n                <button class="btn-view-profile" type="button">Inspect & Chat &rarr;</button>\n              </div>';

const newVendorFooter = '              <div class="vendor-card-footer">\n                <span class="vendor-pricing-peek">From ${escapeHtml(startingPrice)}</span>\n                <div style="display:flex;gap:6px;align-items:center;">\n                  <button class="btn-view-profile" type="button">Inspect & Chat &rarr;</button>\n                  <button class="btn-delete-vendor" type="button" data-delete-vendor-id="${escapeHtml(c.id)}" title="Remove vendor" style="padding:6px 8px;background:var(--rose-soft);color:var(--rose);border:none;border-radius:var(--radius-sm);cursor:pointer;font-size:0.75rem;font-weight:700;">&#10005;</button>\n                </div>\n              </div>';

if (content.includes(oldVendorFooter)) {
  content = content.replace(oldVendorFooter, newVendorFooter);
  console.log('SUCCESS: vendor card grid footer updated');
} else {
  console.log('MISS: vendor card grid footer not found');
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('Done. Total size:', fs.statSync('index.html').size, 'bytes');
