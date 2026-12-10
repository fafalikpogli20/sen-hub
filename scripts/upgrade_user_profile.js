const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

console.log('=== UPGRADING USER PROFILE WITH CONTACT, SOCIALS, LINKS & SEN PRODUCTS ===');

// ---------------------------------------------------------------------------
// 1. Inject CSS Styles for User Profile Showcase, Website Links Editor & Products Grid
// ---------------------------------------------------------------------------
const profileCss = `
    /* ==========================================================================
       USER PROFILE SHOWCASE, CONTACT LINKS & SEN PRODUCTS DIRECTORY
       ========================================================================== */
    .profile-showcase-card {
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.08) 0%, var(--bg-surface) 55%, rgba(20, 184, 166, 0.06) 100%);
      border: 1.5px solid rgba(15, 118, 110, 0.22);
      border-radius: var(--radius-xl);
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: var(--shadow-sm);
    }

    .profile-showcase-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .profile-showcase-identity {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      min-width: 0;
      flex: 1 1 280px;
    }

    .profile-showcase-avatar {
      width: 60px;
      height: 60px;
      border-radius: var(--radius-lg);
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
      color: #fff;
      font-size: 1.35rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 6px 18px rgba(15, 118, 110, 0.28);
    }

    .profile-contact-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
    }

    .profile-contact-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      min-width: 0;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }

    .profile-contact-item:hover {
      border-color: var(--primary-light);
      transform: translateY(-1px);
    }

    .profile-contact-icon {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: var(--primary-soft);
      color: var(--primary);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      font-size: 0.95rem;
    }

    .profile-website-chips {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .profile-website-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-full);
      background: var(--bg-surface);
      border: 1px solid rgba(15, 118, 110, 0.28);
      color: var(--primary);
      font-size: 0.76rem;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .profile-website-chip:hover {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }

    .profile-link-row {
      display: grid;
      grid-template-columns: minmax(110px, 0.85fr) minmax(150px, 1.35fr) auto;
      gap: 8px;
      align-items: center;
    }

    .btn-remove-link-row {
      border: 1px solid rgba(225, 29, 72, 0.25);
      background: rgba(225, 29, 72, 0.08);
      color: var(--rose);
      border-radius: var(--radius-sm);
      width: 34px;
      height: 34px;
      cursor: pointer;
      font-weight: 800;
      display: grid;
      place-items: center;
    }

    .btn-remove-link-row:hover {
      background: rgba(225, 29, 72, 0.18);
    }

    .profile-products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
      margin-top: 12px;
    }

    .profile-product-link-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
    }

    .profile-product-link-card:hover {
      border-color: var(--primary-light);
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .profile-product-link-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
    }

    .profile-product-thumb {
      width: 54px;
      height: 54px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.12), rgba(20, 184, 166, 0.2));
      display: grid;
      place-items: center;
      overflow: hidden;
      flex-shrink: 0;
      font-size: 1.5rem;
    }

    .profile-product-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .profile-product-link-footer {
      padding: 10px 12px;
      border-top: 1px solid var(--border-color);
      background: var(--bg-surface);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
    }

    @media (max-width: 640px) {
      .profile-link-row {
        grid-template-columns: 1fr;
      }
    }
`;

if (!html.includes('.profile-showcase-card')) {
  const styleIdx = html.indexOf('  </style>');
  if (styleIdx === -1) throw new Error('Could not find </style>');
  html = html.slice(0, styleIdx) + profileCss + '\n' + html.slice(styleIdx);
  console.log('[✓] Injected User Profile & SEN Products Links CSS');
}

// ---------------------------------------------------------------------------
// 2. Inject Live User Profile Showcase Card + Upgraded Profile Form + SEN Products Links Card
// ---------------------------------------------------------------------------
const oldProfileCardAnchor = `              <!-- Profile Settings -->
          <div class="settings-card">
                <div class="settings-card-header">
                  <h3>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Partner Identity Profile
                  </h3>
                  <p>Updates your name and role badge across the platform</p>
                </div>

                <form id="form-settings-profile" style="display: flex; flex-direction: column; gap: 14px;">
                  <div class="form-group">
                    <label for="settings-input-name">Full Name</label>
                    <input class="form-control" id="settings-input-name" type="text" value="Guest User" required />
                  </div>

                  <div class="form-group">
                    <label for="settings-input-role">Business Role / Title</label>
                    <input class="form-control" id="settings-input-role" type="text" value="Business Partner" disabled required />
                  </div>

                  <div class="form-group">
                    <label for="settings-input-bio">Organization / Bio</label>
                    <input class="form-control" id="settings-input-bio" type="text" value="SEN Partner & Network Member" />
                  </div>

                  <button class="btn-primary" type="submit" style="align-self: flex-start; margin-top: 4px;">
                    Save Profile Updates
                  </button>
                </form>
              </div>`;

const newProfileMarkup = `              <!-- Live Executive User Profile Showcase Card -->
              <div class="profile-showcase-card" id="profile-live-showcase" style="grid-column: 1 / -1;">
                <div class="profile-showcase-top">
                  <div class="profile-showcase-identity">
                    <div class="profile-showcase-avatar" id="profile-card-avatar">AM</div>
                    <div style="min-width: 0; flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                        <h3 id="profile-card-name" style="font-size: 1.25rem; font-weight: 800; margin: 0; color: var(--text-main);">Guest User</h3>
                        <span class="status-badge active" id="profile-card-role">Member</span>
                        <span id="profile-card-company-badge" style="font-size: 0.74rem; font-weight: 700; color: var(--primary); background: var(--primary-soft); padding: 3px 10px; border-radius: 999px; display: none;"></span>
                      </div>
                      <p id="profile-card-bio" style="font-size: 0.84rem; color: var(--text-muted); line-height: 1.5; margin: 6px 0 0 0; max-width: 740px;">
                        Sign in and complete your profile to display your executive bio, contact info, social handles, and listed SEN products.
                      </p>
                    </div>
                  </div>
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <button type="button" class="btn-secondary" id="btn-copy-user-profile-summary" style="font-size: 0.76rem; padding: 7px 12px;">
                      📋 Copy Profile Info
                    </button>
                  </div>
                </div>

                <!-- Contact Details Grid: Telephone, Facebook, Address -->
                <div class="profile-contact-grid" id="profile-card-contacts">
                  <div class="profile-contact-item">
                    <div class="profile-contact-icon">📞</div>
                    <div style="min-width: 0;">
                      <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.04em;">Telephone</div>
                      <div id="profile-card-phone" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Not added yet</div>
                    </div>
                  </div>

                  <div class="profile-contact-item">
                    <div class="profile-contact-icon" style="background: rgba(24, 119, 242, 0.12); color: #1877f2;">f</div>
                    <div style="min-width: 0;">
                      <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.04em;">Facebook Handle</div>
                      <div id="profile-card-facebook" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Not added yet</div>
                    </div>
                  </div>

                  <div class="profile-contact-item">
                    <div class="profile-contact-icon" style="background: rgba(217, 119, 6, 0.12); color: #d97706;">📍</div>
                    <div style="min-width: 0;">
                      <div style="font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.04em;">Business Address</div>
                      <div id="profile-card-address" style="font-size: 0.82rem; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Not added yet</div>
                    </div>
                  </div>
                </div>

                <!-- Website Links Row -->
                <div>
                  <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 6px;">🌐 Website Links</div>
                  <div class="profile-website-chips" id="profile-card-websites">
                    <span style="font-size: 0.78rem; color: var(--text-muted);">No website links added yet.</span>
                  </div>
                </div>
              </div>

              <!-- Profile Settings Editor -->
              <div class="settings-card">
                <div class="settings-card-header">
                  <h3>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Edit User Profile &amp; Contact Details
                  </h3>
                  <p>Update your identity, telephone, Facebook handle, address, bio, and website links</p>
                </div>

                <form id="form-settings-profile" style="display: flex; flex-direction: column; gap: 12px;">
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                    <div class="form-group">
                      <label for="settings-input-name">Full Name *</label>
                      <input class="form-control" id="settings-input-name" type="text" value="Guest User" required />
                    </div>

                    <div class="form-group">
                      <label for="settings-input-role">Business Role / Title</label>
                      <input class="form-control" id="settings-input-role" type="text" value="Business Partner" disabled required />
                    </div>
                  </div>

                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                    <div class="form-group">
                      <label for="settings-input-company">Organization / Company</label>
                      <input class="form-control" id="settings-input-company" type="text" placeholder="e.g. SEN Executive Network" />
                    </div>

                    <div class="form-group">
                      <label for="settings-input-phone">Telephone Number</label>
                      <input class="form-control" id="settings-input-phone" type="tel" placeholder="e.g. +233 24 555 0190" />
                    </div>
                  </div>

                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                    <div class="form-group">
                      <label for="settings-input-facebook">Facebook Handle</label>
                      <input class="form-control" id="settings-input-facebook" type="text" placeholder="e.g. @YourHandle or facebook.com/page" />
                    </div>

                    <div class="form-group">
                      <label for="settings-input-address">Address</label>
                      <input class="form-control" id="settings-input-address" type="text" placeholder="e.g. 14 Independence Ave, Accra, Ghana" />
                    </div>
                  </div>

                  <div class="form-group">
                    <label for="settings-input-bio">Bio</label>
                    <textarea class="form-control" id="settings-input-bio" rows="3" placeholder="Share your professional bio, business mission, and areas of expertise..." style="resize: vertical; min-height: 74px;"></textarea>
                  </div>

                  <!-- Dynamic Website Links Builder -->
                  <div class="form-group">
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
                      <label style="margin: 0;">Website Links</label>
                      <button type="button" class="btn-secondary" id="btn-add-profile-website-link" style="padding: 4px 10px; font-size: 0.72rem; font-weight: 700;">
                        + Add Website Link
                      </button>
                    </div>
                    <div id="profile-website-links-list" style="display: flex; flex-direction: column; gap: 8px;"></div>
                  </div>

                  <button class="btn-primary" type="submit" style="align-self: flex-start; margin-top: 4px;">
                    Save Profile Updates
                  </button>
                </form>
              </div>`;

if (!html.includes('id="profile-live-showcase"')) {
  if (!html.includes(oldProfileCardAnchor)) {
    throw new Error('Could not find oldProfileCardAnchor in index.html');
  }
  html = html.replace(oldProfileCardAnchor, newProfileMarkup);
  console.log('[✓] Added Live Profile Showcase Card & Upgraded Profile Form');
}

// ---------------------------------------------------------------------------
// 3. Add "SEN Products Listed & Direct Links" Card inside Settings Grid (before Data Management)
// ---------------------------------------------------------------------------
const dataMgmtAnchor = `              <!-- Data Management -->
              <div class="settings-card" style="grid-column: 1/-1;">`;

const senProductsCardHtml = `              <!-- Listed SEN Products & Direct Links Card -->
              <div class="settings-card" id="profile-sen-products-card" style="grid-column: 1/-1;">
                <div class="settings-card-header" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
                  <div>
                    <h3>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                      Links to SEN Products Listed
                    </h3>
                    <p>Quick access and shareable links to all SEN Market Place products and your personal listings</p>
                  </div>

                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <div class="contracts-view-switcher">
                      <button type="button" class="c-view-pill active" id="btn-profile-prod-all" data-profile-prod-filter="all">
                        All SEN Products (<span id="profile-prod-all-count">0</span>)
                      </button>
                      <button type="button" class="c-view-pill" id="btn-profile-prod-mine" data-profile-prod-filter="mine">
                        My Listings (<span id="profile-prod-mine-count">0</span>)
                      </button>
                    </div>
                    <button type="button" class="btn-secondary" id="btn-profile-open-marketplace" style="font-size: 0.76rem; padding: 6px 12px;">
                      Open Market Place &rarr;
                    </button>
                    <button type="button" class="btn-primary" id="btn-profile-post-product" style="font-size: 0.76rem; padding: 6px 12px;">
                      + List Product
                    </button>
                  </div>
                </div>

                <div class="profile-products-grid" id="profile-sen-products-grid">
                  <!-- Populated dynamically by renderProfileSenProducts() -->
                </div>
              </div>

` + dataMgmtAnchor;

if (!html.includes('id="profile-sen-products-card"')) {
  if (!html.includes(dataMgmtAnchor)) {
    throw new Error('Could not find dataMgmtAnchor');
  }
  html = html.replace(dataMgmtAnchor, senProductsCardHtml);
  console.log('[✓] Added SEN Products Listed & Direct Links Card to User Profile');
}

// ---------------------------------------------------------------------------
// 4. Upgrade renderSettingsView() to populate all new profile fields & products
// ---------------------------------------------------------------------------
const oldRenderSettings = `    /* --- SETTINGS HUB RENDERER --- */
    function renderSettingsView() {
      document.getElementById("settings-input-name").value = state.isAuthenticated ? (state.user.name || "Member") : "Guest User";
      document.getElementById("settings-input-role").value = state.isAuthenticated ? (state.user.role || "Member") : "Click to Sign In";
      document.getElementById("settings-input-bio").value = state.isAuthenticated ? (state.user.bio || "") : "";`;

const newRenderSettings = `    /* --- SETTINGS HUB RENDERER --- */
    function renderSettingsView() {
      const u = state.user || {};
      const nameInput = document.getElementById("settings-input-name");
      const roleInput = document.getElementById("settings-input-role");
      const companyInput = document.getElementById("settings-input-company");
      const phoneInput = document.getElementById("settings-input-phone");
      const fbInput = document.getElementById("settings-input-facebook");
      const addrInput = document.getElementById("settings-input-address");
      const bioInput = document.getElementById("settings-input-bio");

      if (nameInput) nameInput.value = state.isAuthenticated ? (u.name || "Member") : "Guest User";
      if (roleInput) roleInput.value = state.isAuthenticated ? (u.role || "Member") : "Click to Sign In";
      if (companyInput) companyInput.value = state.isAuthenticated ? (u.company || "") : "";
      if (phoneInput) phoneInput.value = state.isAuthenticated ? (u.phone || "") : "";
      if (fbInput) fbInput.value = state.isAuthenticated ? (u.facebookHandle || u.facebook_handle || "") : "";
      if (addrInput) addrInput.value = state.isAuthenticated ? (u.address || "") : "";
      if (bioInput) bioInput.value = state.isAuthenticated ? (u.bio || "") : "";

      if (typeof renderProfileWebsiteLinksEditor === "function") {
        renderProfileWebsiteLinksEditor(state.isAuthenticated ? (u.websiteLinks || u.website_links || []) : []);
      }
      if (typeof renderProfileShowcaseCard === "function") {
        renderProfileShowcaseCard();
      }
      if (typeof renderProfileSenProducts === "function") {
        renderProfileSenProducts();
      }`;

if (!html.includes(oldRenderSettings)) {
  throw new Error('Could not find oldRenderSettings');
}
html = html.replace(oldRenderSettings, newRenderSettings);
console.log('[✓] Upgraded renderSettingsView() with rich profile fields and products');

// ---------------------------------------------------------------------------
// 5. Upgrade Profile Form Submit Handler & Add Profile Showcase / Website Links / SEN Products Engine
// ---------------------------------------------------------------------------
const oldProfileSubmit = `      // 22. Profile Form in Settings
      document.getElementById("form-settings-profile").addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!requireSignedIn()) return;
        const updates = {
          name: document.getElementById("settings-input-name").value.trim() || "Guest User",
          bio: document.getElementById("settings-input-bio").value.trim()
        };
        if (state.isAuthenticated) {
          try {
            const saved = await api.updateProfile(state.user.id, updates);
            if (!saved) throw new Error("Profile could not be saved");
            state.user = { ...state.user, ...saved };
          } catch (error) {
            showToast(error.message || "Profile could not be saved", "error");
            return;
          }
        } else {
          showToast("Sign in to save profile changes", "error");
          return;
        }
        saveUserProfile();
        updateUserUI();
        showToast("Profile settings saved successfully!");
      });`;

const newProfileSubmitAndEngine = `      // 22. Profile Form & Rich User Profile Showcase Engine
      function normalizeSafeHttpUrl(rawUrl) {
        const val = String(rawUrl || "").trim();
        if (!val) return "";
        if (/^https?:\\/\\//i.test(val)) return val;
        if (/^[a-z0-9.-]+\\.[a-z]{2,}/i.test(val)) return "https://" + val;
        return "";
      }

      function formatFacebookProfileUrl(handle) {
        const val = String(handle || "").trim();
        if (!val) return "";
        if (/^https?:\\/\\//i.test(val)) return val;
        const cleanHandle = val.replace(/^@+/, "").replace(/^(www\\.)?facebook\\.com\\//i, "").replace(/^fb\\.com\\//i, "").trim();
        if (!cleanHandle) return "";
        return "https://www.facebook.com/" + encodeURIComponent(cleanHandle);
      }

      function addProfileWebsiteLinkRow(label = "", url = "") {
        const list = document.getElementById("profile-website-links-list");
        if (!list) return;
        const row = document.createElement("div");
        row.className = "profile-link-row";
        row.innerHTML = \`
          <input class="form-control profile-link-label" type="text" placeholder="Label (e.g. Website, Store)" value="\${escapeHtml(label)}" />
          <input class="form-control profile-link-url" type="text" placeholder="https://example.com" value="\${escapeHtml(url)}" />
          <button type="button" class="btn-remove-link-row" title="Remove link">&times;</button>
        \`;
        row.querySelector(".btn-remove-link-row").addEventListener("click", () => {
          row.remove();
          if (list.children.length === 0) addProfileWebsiteLinkRow("", "");
        });
        list.appendChild(row);
      }

      function renderProfileWebsiteLinksEditor(links) {
        const list = document.getElementById("profile-website-links-list");
        if (!list) return;
        list.innerHTML = "";
        let parsed = [];
        if (Array.isArray(links)) parsed = links;
        else if (typeof links === "string") {
          try { parsed = JSON.parse(links) || []; } catch (e) { parsed = []; }
        }
        if (parsed.length === 0) {
          addProfileWebsiteLinkRow("", "");
        } else {
          parsed.forEach(item => addProfileWebsiteLinkRow(item.label || "", item.url || ""));
        }
      }

      function collectProfileWebsiteLinks() {
        const rows = document.querySelectorAll("#profile-website-links-list .profile-link-row");
        const links = [];
        rows.forEach(row => {
          const label = row.querySelector(".profile-link-label")?.value?.trim() || "";
          const rawUrl = row.querySelector(".profile-link-url")?.value?.trim() || "";
          const safeUrl = normalizeSafeHttpUrl(rawUrl);
          if (safeUrl) {
            links.push({
              label: label || safeUrl.replace(/^https?:\\/\\/(www\\.)?/i, "").split("/")[0],
              url: safeUrl
            });
          }
        });
        return links;
      }

      function renderProfileShowcaseCard() {
        const u = state.user || {};
        const signedIn = !!state.isAuthenticated;

        const avatarEl = document.getElementById("profile-card-avatar");
        const nameEl = document.getElementById("profile-card-name");
        const roleEl = document.getElementById("profile-card-role");
        const compBadge = document.getElementById("profile-card-company-badge");
        const bioEl = document.getElementById("profile-card-bio");
        const phoneEl = document.getElementById("profile-card-phone");
        const fbEl = document.getElementById("profile-card-facebook");
        const addrEl = document.getElementById("profile-card-address");
        const sitesEl = document.getElementById("profile-card-websites");

        const displayName = signedIn ? (u.name || "Member") : "Guest User";
        if (avatarEl) avatarEl.textContent = signedIn ? (u.avatar || getInitials(displayName)) : "GU";
        if (nameEl) nameEl.textContent = displayName;
        if (roleEl) roleEl.textContent = signedIn ? (u.role || "Member") : "Guest Mode";

        if (compBadge) {
          if (signedIn && u.company) {
            compBadge.textContent = u.company;
            compBadge.style.display = "inline-block";
          } else {
            compBadge.style.display = "none";
          }
        }

        if (bioEl) {
          bioEl.textContent = (signedIn && u.bio)
            ? u.bio
            : "Add your executive bio below to share your mission, capabilities, and business focus across SEN.";
        }

        if (phoneEl) {
          if (signedIn && u.phone) {
            const cleanTel = u.phone.replace(/[^+0-9]/g, "");
            phoneEl.innerHTML = \`<a href="tel:\${escapeHtml(cleanTel)}" style="color: var(--primary); text-decoration: none;">\${escapeHtml(u.phone)}</a>\`;
          } else {
            phoneEl.innerHTML = '<span style="color: var(--text-muted); font-weight: 500;">Not added yet</span>';
          }
        }

        if (fbEl) {
          const fbHandle = signedIn ? (u.facebookHandle || u.facebook_handle || "") : "";
          const fbUrl = formatFacebookProfileUrl(fbHandle);
          if (fbHandle && fbUrl) {
            fbEl.innerHTML = \`<a href="\${escapeHtml(fbUrl)}" target="_blank" rel="noopener noreferrer" style="color: #1877f2; text-decoration: none;">\${escapeHtml(fbHandle)} &nearr;</a>\`;
          } else {
            fbEl.innerHTML = '<span style="color: var(--text-muted); font-weight: 500;">Not added yet</span>';
          }
        }

        if (addrEl) {
          if (signedIn && u.address) {
            const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u.address);
            addrEl.innerHTML = \`<a href="\${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--text-main); text-decoration: none;" title="Open address on Google Maps">\${escapeHtml(u.address)} &nearr;</a>\`;
          } else {
            addrEl.innerHTML = '<span style="color: var(--text-muted); font-weight: 500;">Not added yet</span>';
          }
        }

        if (sitesEl) {
          let links = [];
          if (signedIn) {
            if (Array.isArray(u.websiteLinks)) links = u.websiteLinks;
            else if (typeof u.website_links === "string") {
              try { links = JSON.parse(u.website_links) || []; } catch (e) {}
            }
          }
          if (!links.length) {
            sitesEl.innerHTML = '<span style="font-size: 0.78rem; color: var(--text-muted);">No website links added yet. Add links in the form below.</span>';
          } else {
            sitesEl.innerHTML = links.map(l => {
              const safeUrl = normalizeSafeHttpUrl(l.url);
              if (!safeUrl) return "";
              return \`<a class="profile-website-chip" href="\${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"><span>🔗 \${escapeHtml(l.label || safeUrl)}</span><span>&nearr;</span></a>\`;
            }).join("");
          }
        }
      }

      let _profileProductsFilter = "all";

      async function renderProfileSenProducts(filterOverride) {
        if (filterOverride) _profileProductsFilter = filterOverride;
        const grid = document.getElementById("profile-sen-products-grid");
        if (!grid) return;

        // Ensure marketplace products are fetched even if user navigated straight to Settings
        if (!state.marketplaceProducts || state.marketplaceProducts.length === 0) {
          try {
            const res = await fetch("/api/marketplace/products", { headers: apiHeaders() });
            if (res.ok) state.marketplaceProducts = await res.json();
          } catch (e) {}
        }

        const allProducts = state.marketplaceProducts || [];
        const myProducts = state.isAuthenticated && state.user && state.user.id
          ? allProducts.filter(p => p.user_id === state.user.id || (state.myStore && p.store_id === state.myStore.id))
          : [];

        const allCountEl = document.getElementById("profile-prod-all-count");
        const mineCountEl = document.getElementById("profile-prod-mine-count");
        if (allCountEl) allCountEl.textContent = allProducts.length;
        if (mineCountEl) mineCountEl.textContent = myProducts.length;

        document.querySelectorAll("[data-profile-prod-filter]").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.profileProdFilter === _profileProductsFilter);
        });

        const list = _profileProductsFilter === "mine" ? myProducts : allProducts;

        if (!list.length) {
          grid.innerHTML = \`
            <div style="grid-column: 1 / -1; padding: 28px 16px; text-align: center; background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-lg);">
              <div style="font-size: 1.8rem; margin-bottom: 6px;">🛍️</div>
              <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); margin-bottom: 4px;">
                \${_profileProductsFilter === "mine" ? "You have not listed any SEN products yet" : "No SEN products listed yet"}
              </div>
              <div style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 12px;">
                Publish your wares in the SEN Market Place and direct links will appear right here on your profile.
              </div>
              <button type="button" class="btn-primary" onclick="switchView('marketplace'); if (typeof openAddProductModal === 'function') openAddProductModal();" style="font-size: 0.76rem; padding: 6px 14px;">
                + List Your First Product
              </button>
            </div>
          \`;
          return;
        }

        grid.innerHTML = list.map(p => {
          let imgs = [];
          try {
            imgs = Array.isArray(p.images) ? p.images : (typeof p.images === "string" ? JSON.parse(p.images || "[]") : []);
          } catch (e) {}
          const firstImg = imgs.length ? (typeof safeImgSrc === "function" ? safeImgSrc(imgs[0]) : imgs[0]) : "";
          const thumbHtml = firstImg && (firstImg.startsWith("data:image/") || firstImg.startsWith("http"))
            ? \`<img src="\${firstImg}" alt="\${escapeHtml(p.title)}" />\`
            : "📦";
          const priceStr = \`\${escapeHtml(p.currency || "GHS")} \${Number(p.price || 0).toLocaleString()}\`;
          const productDeepLink = \`\${window.location.origin}/?tab=marketplace&product=\${encodeURIComponent(p.id)}\`;

          return \`
            <div class="profile-product-link-card">
              <div class="profile-product-link-head">
                <div class="profile-product-thumb">\${thumbHtml}</div>
                <div style="min-width: 0; flex: 1;">
                  <div style="font-size: 0.84rem; font-weight: 800; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="\${escapeHtml(p.title)}">
                    \${escapeHtml(p.title)}
                  </div>
                  <div style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    🏪 \${escapeHtml(p.store_name || "SEN Store")} &bull; \${escapeHtml(p.category || "General")}
                  </div>
                  <div style="font-size: 0.82rem; font-weight: 800; color: var(--emerald); margin-top: 2px;">
                    \${priceStr}
                  </div>
                </div>
              </div>
              <div class="profile-product-link-footer">
                <a href="\${escapeHtml(productDeepLink)}" class="btn-view-profile" data-open-sen-product="\${escapeHtml(p.id)}" style="font-size: 0.72rem; padding: 5px 10px; text-decoration: none;">
                  Open Product &nearr;
                </a>
                <button type="button" class="btn-secondary" data-copy-sen-product-link="\${escapeHtml(productDeepLink)}" style="font-size: 0.7rem; padding: 5px 9px;">
                  🔗 Copy Link
                </button>
              </div>
            </div>
          \`;
        }).join("");
      }

      // Bind User Profile Website Links & SEN Products Controls
      document.getElementById("btn-add-profile-website-link")?.addEventListener("click", () => {
        addProfileWebsiteLinkRow("", "");
      });

      document.querySelectorAll("[data-profile-prod-filter]").forEach(btn => {
        btn.addEventListener("click", () => {
          renderProfileSenProducts(btn.dataset.profileProdFilter);
        });
      });

      document.getElementById("btn-profile-open-marketplace")?.addEventListener("click", () => {
        switchView("marketplace");
      });

      document.getElementById("btn-profile-post-product")?.addEventListener("click", () => {
        switchView("marketplace");
        if (typeof openAddProductModal === "function") openAddProductModal();
      });

      document.getElementById("btn-copy-user-profile-summary")?.addEventListener("click", async () => {
        const u = state.user || {};
        const lines = [
          \`\${u.name || 'SEN Member'} (\${u.role || 'Member'})\`,
          u.company ? \`Company: \${u.company}\` : "",
          u.phone ? \`Telephone: \${u.phone}\` : "",
          (u.facebookHandle || u.facebook_handle) ? \`Facebook: \${formatFacebookProfileUrl(u.facebookHandle || u.facebook_handle)}\` : "",
          u.address ? \`Address: \${u.address}\` : "",
          u.bio ? \`Bio: \${u.bio}\` : "",
          ...(Array.isArray(u.websiteLinks) ? u.websiteLinks.map(l => \`\${l.label}: \${l.url}\`) : [])
        ].filter(Boolean).join("\\n");
        try {
          await navigator.clipboard.writeText(lines);
          showToast("Profile details copied to clipboard!", "success");
        } catch (e) {
          showToast("Could not access clipboard", "info");
        }
      });

      document.getElementById("profile-sen-products-grid")?.addEventListener("click", async (e) => {
        const openLink = e.target.closest("[data-open-sen-product]");
        if (openLink) {
          e.preventDefault();
          const pid = openLink.dataset.openSenProduct;
          switchView("marketplace");
          setTimeout(() => {
            if (typeof openProductDetailModal === "function") openProductDetailModal(pid);
          }, 120);
          return;
        }
        const copyBtn = e.target.closest("[data-copy-sen-product-link]");
        if (copyBtn) {
          const url = copyBtn.dataset.copySenProductLink;
          try {
            await navigator.clipboard.writeText(url);
            showToast("SEN product link copied to clipboard!", "success");
          } catch (err) {
            showToast(url, "info");
          }
        }
      });

      // Handle shared product deep-links (?tab=marketplace&product=...)
      (function handleProductDeepLinkOnLoad() {
        try {
          const params = new URLSearchParams(window.location.search);
          const pid = params.get("product");
          if (pid) {
            switchView("marketplace");
            const tryOpen = async () => {
              if (!state.marketplaceProducts || !state.marketplaceProducts.length) {
                const res = await fetch("/api/marketplace/products");
                if (res.ok) state.marketplaceProducts = await res.json();
              }
              if (typeof openProductDetailModal === "function") openProductDetailModal(pid);
            };
            setTimeout(tryOpen, 450);
          }
        } catch (e) {}
      })();

      document.getElementById("form-settings-profile").addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!requireSignedIn()) return;
        const updates = {
          name: document.getElementById("settings-input-name").value.trim() || "Guest User",
          company: document.getElementById("settings-input-company")?.value.trim() || "",
          phone: document.getElementById("settings-input-phone")?.value.trim() || "",
          facebookHandle: document.getElementById("settings-input-facebook")?.value.trim() || "",
          address: document.getElementById("settings-input-address")?.value.trim() || "",
          bio: document.getElementById("settings-input-bio").value.trim(),
          websiteLinks: collectProfileWebsiteLinks()
        };
        if (state.isAuthenticated) {
          try {
            const saved = await api.updateProfile(state.user.id, updates);
            if (!saved) throw new Error("Profile could not be saved");
            state.user = { ...state.user, ...saved };
          } catch (error) {
            showToast(error.message || "Profile could not be saved", "error");
            return;
          }
        } else {
          showToast("Sign in to save profile changes", "error");
          return;
        }
        saveUserProfile();
        updateUserUI();
        renderSettingsView();
        if (window.SenAudio && SenAudio.success) SenAudio.success();
        showToast("User profile updated & saved to database!", "success");
      });`;

if (!html.includes(oldProfileSubmit)) {
  throw new Error('Could not find oldProfileSubmit');
}
html = html.replace(oldProfileSubmit, newProfileSubmitAndEngine);
console.log('[✓] Wired full User Profile editor, showcase, website links & SEN product links');

// Save index.html
fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully saved index.html (' + html.length + ' bytes)');

// Validate all script blocks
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
console.log('>>> USER PROFILE UPGRADE COMPLETE <<<');
