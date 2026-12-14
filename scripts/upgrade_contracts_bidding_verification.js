// scripts/upgrade_contracts_bidding_verification.js
// Upgrades index.html with per-contract Active Bidding Rooms, Competitive Bidding UI,
// and Post-Award Backdoor Document Verification Vault.
const fs = require('node:fs');
const path = require('node:path');

const htmlPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// 1. Inject CSS (idempotent)
const CSS_MARKER = '/* === CONTRACT ACTIVE BIDDING ROOM & BACKDOOR VERIFICATION VAULT === */';
const cssBlock = `
    ${CSS_MARKER}
    .contract-room-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px dashed var(--border-color);
    }
    .btn-contract-bid-room {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(15, 118, 110, 0.35);
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.12), rgba(5, 150, 105, 0.08));
      color: var(--teal, #0f766e);
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .btn-contract-bid-room:hover {
      background: linear-gradient(135deg, rgba(15, 118, 110, 0.22), rgba(5, 150, 105, 0.15));
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.18);
    }
    .btn-contract-bid-room .room-live-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
      display: inline-block;
      flex-shrink: 0;
    }
    .btn-contract-vault {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(217, 119, 6, 0.45);
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(217, 119, 6, 0.08));
      color: #b45309;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .btn-contract-vault:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(217, 119, 6, 0.2);
    }
    .btn-contract-vault.is-verified {
      border-color: rgba(16, 185, 129, 0.45);
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(5, 150, 105, 0.08));
      color: #047857;
    }
    body.dark-theme .btn-contract-vault {
      color: #fbbf24;
    }
    body.dark-theme .btn-contract-vault.is-verified {
      color: #34d399;
    }
    .cbr-modal-card {
      max-width: 980px;
      width: 95vw;
    }
    .cbr-tabs-bar {
      display: flex;
      gap: 8px;
      padding: 10px 20px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border-color);
      flex-wrap: wrap;
    }
    .cbr-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-muted);
      font-size: 0.78rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .cbr-tab-btn.active {
      background: linear-gradient(135deg, #0f766e, #059669);
      color: #fff;
      border-color: transparent;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.25);
    }
    .cbr-tab-btn.vault-tab.active {
      background: linear-gradient(135deg, #d97706, #b45309);
      box-shadow: 0 4px 12px rgba(217, 119, 6, 0.28);
    }
    .cbr-kpi-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    @media (max-width: 720px) {
      .cbr-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .cbr-kpi-box {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 10px 12px;
    }
    .cbr-kpi-label {
      font-size: 0.66rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      display: block;
      margin-bottom: 3px;
    }
    .cbr-kpi-val {
      font-size: 1.05rem;
      font-weight: 900;
      color: var(--text-main);
    }
    .cbr-arena-grid {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 820px) {
      .cbr-arena-grid { grid-template-columns: 1fr; }
    }
    .cbr-bid-row {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .cbr-bid-row.is-leader {
      border: 1.5px solid #10b981;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.06), var(--bg-surface));
    }
    .cbr-bid-row.is-winner {
      border: 2px solid #059669;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), var(--bg-surface));
      box-shadow: 0 6px 18px rgba(5, 150, 105, 0.15);
    }
    .cbr-vault-banner {
      padding: 14px 16px;
      border-radius: var(--radius-md);
      border: 1.5px solid rgba(217, 119, 6, 0.4);
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(217, 119, 6, 0.04));
      margin-bottom: 14px;
    }
    .cbr-vault-banner.is-cleared {
      border-color: rgba(16, 185, 129, 0.5);
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(5, 150, 105, 0.04));
    }
    .cbr-doc-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 13px 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .cbr-doc-card.status-verified {
      border-left: 4px solid #10b981;
    }
    .cbr-doc-card.status-pending {
      border-left: 4px solid #f59e0b;
    }
    .cbr-doc-card.status-rejected {
      border-left: 4px solid #e11d48;
    }
    .cbr-doc-card.status-missing {
      border-left: 4px solid #94a3b8;
    }
    .cbr-doc-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .cbr-doc-status-pill.verified { background: rgba(16, 185, 129, 0.15); color: #059669; }
    .cbr-doc-status-pill.pending { background: rgba(245, 158, 11, 0.18); color: #b45309; }
    .cbr-doc-status-pill.rejected { background: rgba(225, 29, 72, 0.15); color: #e11d48; }
    .cbr-doc-status-pill.missing { background: var(--bg-subtle); color: var(--text-muted); border: 1px solid var(--border-color); }
`;

if (!html.includes(CSS_MARKER)) {
  const styleCloseIdx = html.indexOf('</style>');
  if (styleCloseIdx === -1) throw new Error('Could not find </style> in index.html');
  html = html.slice(0, styleCloseIdx) + cssBlock + '\n  ' + html.slice(styleCloseIdx);
  console.log('✓ Injected Bidding Room & Verification Vault CSS');
} else {
  console.log('• CSS already present, skipping');
}

// 2. Upgrade renderContractsView matchingRfp, Kanban card room buttons, count-expiring, and Table buttons
const OLD_MATCH_KANBAN = `        // Correlate with RFP or bids if available
        const matchingRfp = (state.rfps || []).find(r => 
          (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
          (r.awardedBidId && c.id.startsWith("c-award")) ||
          (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
        );`;

const NEW_MATCH_KANBAN = `        // Correlate with dedicated 1:1 Active Bidding Room (rfpId) or fallback heuristics
        const matchingRfp = (state.rfps || []).find(r =>
          (c.rfpId && r.id === c.rfpId) || (r.contractId && r.contractId === c.id)
        ) || (state.rfps || []).find(r =>
          (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
          (r.awardedBidId && c.id.startsWith("c-award")) ||
          (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
        );`;

if (html.includes(OLD_MATCH_KANBAN)) {
  html = html.replace(OLD_MATCH_KANBAN, NEW_MATCH_KANBAN);
  console.log('✓ Upgraded Kanban 1:1 Bidding Room lookup');
}

const OLD_KANBAN_META = `          <div class="contract-meta-row">
            <span class="contract-value">\${escapeHtml(c.value)}</span>
            <span class="contract-date">\${escapeHtml(c.date)}</span>
          </div>`;

const NEW_KANBAN_META = `          <div class="contract-meta-row">
            <span class="contract-value">\${escapeHtml(c.value)}</span>
            <span class="contract-date">\${escapeHtml(c.date)}</span>
          </div>

          <div class="contract-room-bar">
            <button type="button" class="btn-contract-bid-room" data-open-contract-room="\${escapeHtml(c.id)}">
              <span class="room-live-dot"></span>
              <span>\${c.awardStatus === 'bidding' || !c.awardStatus ? \`⚔️ Bidding Room (\${rfpBids.length || c.bidCount || 0}\${winningBid ? ' • Lead ' + escapeHtml(winningBid.bidAmount) : (c.leadingBid ? ' • Lead ' + escapeHtml(c.leadingBid) : '')})\` : \`🏆 Awarded Room (\${escapeHtml(c.awardedAmount || c.value)})\`}</span>
            </button>
            \${c.awardStatus === 'awarded_pending_docs' ? \`
              <button type="button" class="btn-contract-vault" data-open-contract-vault="\${escapeHtml(c.id)}">
                <span>🔒 Verify Docs (\${c.verificationSummary ? c.verificationSummary.verifiedMandatory : 0}/\${c.verificationSummary ? c.verificationSummary.mandatoryTotal : 4})</span>
              </button>
            \` : (c.awardStatus === 'verified_active' ? \`
              <button type="button" class="btn-contract-vault is-verified" data-open-contract-vault="\${escapeHtml(c.id)}">
                <span>✅ Verified Vault</span>
              </button>
            \` : '')}
          </div>`;

if (html.includes(OLD_KANBAN_META) && !html.includes('data-open-contract-room')) {
  html = html.replace(OLD_KANBAN_META, NEW_KANBAN_META);
  console.log('✓ Added Active Bidding Room & Backdoor Vault buttons to Kanban cards');
}

// Ensure click handler ignores clicks on our new buttons
const OLD_CARD_CLICK = `if (e.target.closest("select, button:not(.btn-toggle-contract-expand), a, input, textarea, .card-stage-mover, .btn-delete-contract, [data-open-vendor]")) {`;
const NEW_CARD_CLICK = `if (e.target.closest("select, button:not(.btn-toggle-contract-expand), a, input, textarea, .card-stage-mover, .btn-delete-contract, [data-open-vendor], [data-open-contract-room], [data-open-contract-vault]")) {`;
if (html.includes(OLD_CARD_CLICK)) {
  html = html.replace(OLD_CARD_CLICK, NEW_CARD_CLICK);
  console.log('✓ Excluded Bidding Room & Vault buttons from card expand toggle');
}

// Fix count-expiring counter
const OLD_COUNTERS = `      const countDraft = document.getElementById("count-draft");
      const countReview = document.getElementById("count-review");
      const countActive = document.getElementById("count-active");
      if (countDraft) countDraft.textContent = counts.draft;
      if (countReview) countReview.textContent = counts.review;
      if (countActive) countActive.textContent = counts.active;`;

const NEW_COUNTERS = `      const countDraft = document.getElementById("count-draft");
      const countReview = document.getElementById("count-review");
      const countActive = document.getElementById("count-active");
      const countExpiring = document.getElementById("count-expiring");
      if (countDraft) countDraft.textContent = counts.draft;
      if (countReview) countReview.textContent = counts.review;
      if (countActive) countActive.textContent = counts.active;
      if (countExpiring) countExpiring.textContent = counts.expiring;`;

if (html.includes(OLD_COUNTERS)) {
  html = html.replace(OLD_COUNTERS, NEW_COUNTERS);
  console.log('✓ Fixed count-expiring pipeline counter');
}

// Upgrade Table View lookup + action buttons
const OLD_TABLE_MATCH = `          const matchingRfp = (state.rfps || []).find(r => 
            (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
            (r.awardedBidId && c.id.startsWith("c-award")) ||
            (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
          );`;

const NEW_TABLE_MATCH = `          const matchingRfp = (state.rfps || []).find(r =>
            (c.rfpId && r.id === c.rfpId) || (r.contractId && r.contractId === c.id)
          ) || (state.rfps || []).find(r =>
            (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
            (r.awardedBidId && c.id.startsWith("c-award")) ||
            (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
          );`;

if (html.includes(OLD_TABLE_MATCH)) {
  html = html.replace(OLD_TABLE_MATCH, NEW_TABLE_MATCH);
  console.log('✓ Upgraded Table view 1:1 Bidding Room lookup');
}

const OLD_TABLE_ACTIONS = `                <div style="display:flex; gap:6px; align-items:center;">
                  <button class="btn-toggle-table-expand" data-contract-id="\${escapeHtml(c.id)}" type="button" style="padding: 4px 8px; font-size: 0.72rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); cursor: pointer; color: var(--primary); font-weight: 700;">
                    \${isExpanded ? 'Hide' : 'Details'}
                  </button>
                  <button class="btn-view-profile tab-link" data-tab="discussions" data-room-id="exec-boardroom" type="button">Discuss &rarr;</button>
                  \${canManageRecords() ? \`<button class="btn-delete-contract" type="button" data-delete-contract-id="\${escapeHtml(c.id)}" title="Delete contract" style="padding: 5px 8px; background: var(--rose-soft); color: var(--rose); border: none; border-radius: var(--radius-sm); cursor: pointer; font-size: 0.72rem; font-weight: 700;">✕</button>\` : ""}
                </div>`;

const NEW_TABLE_ACTIONS = `                <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                  <button class="btn-contract-bid-room" data-open-contract-room="\${escapeHtml(c.id)}" type="button" style="flex:0 0 auto; padding: 4px 9px; font-size: 0.7rem;">
                    <span>⚔️ Bid Room (\${rfpBids.length || c.bidCount || 0})</span>
                  </button>
                  \${c.awardStatus === 'awarded_pending_docs' ? \`
                    <button class="btn-contract-vault" data-open-contract-vault="\${escapeHtml(c.id)}" type="button" style="flex:0 0 auto; padding: 4px 9px; font-size: 0.7rem;">
                      <span>🔒 Verify (\${c.verificationSummary ? c.verificationSummary.verifiedMandatory : 0}/\${c.verificationSummary ? c.verificationSummary.mandatoryTotal : 4})</span>
                    </button>
                  \` : (c.awardStatus === 'verified_active' ? \`
                    <button class="btn-contract-vault is-verified" data-open-contract-vault="\${escapeHtml(c.id)}" type="button" style="flex:0 0 auto; padding: 4px 9px; font-size: 0.7rem;">
                      <span>✅ Verified</span>
                    </button>
                  \` : '')}
                  <button class="btn-toggle-table-expand" data-contract-id="\${escapeHtml(c.id)}" type="button" style="padding: 4px 8px; font-size: 0.72rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); cursor: pointer; color: var(--primary); font-weight: 700;">
                    \${isExpanded ? 'Hide' : 'Details'}
                  </button>
                  \${canManageRecords() ? \`<button class="btn-delete-contract" type="button" data-delete-contract-id="\${escapeHtml(c.id)}" title="Delete contract" style="padding: 5px 8px; background: var(--rose-soft); color: var(--rose); border: none; border-radius: var(--radius-sm); cursor: pointer; font-size: 0.72rem; font-weight: 700;">✕</button>\` : ""}
                </div>`;

if (html.includes(OLD_TABLE_ACTIONS)) {
  html = html.replace(OLD_TABLE_ACTIONS, NEW_TABLE_ACTIONS);
  console.log('✓ Added Bidding Room & Vault buttons to Contracts Table View');
}

// 3. Upgrade WS handlers for bid_placed, rfp_awarded, contract_doc_updated, and contract_verified_complete
const OLD_WS_BID_REFRESH = `          if (state.activeView === "contracts") {
            if (state.contractsViewMode === "bidding") {
              renderBiddingView();
              highlightRfpCard(packet.rfpId);
            } else {
              renderContractsView();
            }
          }
        }
        return;
      }`;

const NEW_WS_BID_REFRESH = `          if (state.activeView === "contracts") {
            if (state.contractsViewMode === "bidding") {
              renderBiddingView();
              highlightRfpCard(packet.rfpId);
            } else {
              renderContractsView();
            }
          }
          if (typeof window.refreshOpenContractBiddingRoom === "function") {
            window.refreshOpenContractBiddingRoom(null, packet.rfpId);
          }
        }
        return;
      }`;

if (html.includes(OLD_WS_BID_REFRESH) && !html.includes('refreshOpenContractBiddingRoom')) {
  html = html.replace(OLD_WS_BID_REFRESH, NEW_WS_BID_REFRESH);
  console.log('✓ Wired live bid_placed WS refresh into Bidding Room modal');
}

const OLD_WS_AWARD_UPDATE = `        if (packet.contract) {
          const exists = (state.contracts || []).some(c => c.id === packet.contract.id);
          if (!exists) {
            state.contracts.unshift(packet.contract);
          }
        }`;

const NEW_WS_AWARD_UPDATE = `        if (packet.contract) {
          const existingIdx = (state.contracts || []).findIndex(c => c.id === packet.contract.id);
          if (existingIdx >= 0) {
            state.contracts[existingIdx] = packet.contract;
          } else {
            state.contracts.unshift(packet.contract);
          }
        }
        if (typeof window.refreshOpenContractBiddingRoom === "function") {
          window.refreshOpenContractBiddingRoom(packet.contractId, packet.rfpId);
        }`;

if (html.includes(OLD_WS_AWARD_UPDATE)) {
  html = html.replace(OLD_WS_AWARD_UPDATE, NEW_WS_AWARD_UPDATE);
  console.log('✓ Upgraded WS rfp_awarded to update existing contract in-place');
}

const WS_DOC_MARKER = '// 3b. Real-time Backdoor Verification Vault Events';
if (!html.includes(WS_DOC_MARKER)) {
  const anchor = '      // 3. Real-time RFP Awarded Event';
  const wsDocBlock = `      ${WS_DOC_MARKER}
      if (packet.type === "contract_doc_updated" || packet.type === "contract_verified_complete") {
        if (typeof window.syncContractsAndVaultFromServer === "function") {
          window.syncContractsAndVaultFromServer(packet.contractId);
        }
        if (packet.type === "contract_verified_complete") {
          showToast(\`✅ Verification Cleared: "\${packet.contractTitle || 'Contract'}" is now Verified & Active!\`, "success", 6500);
          if (typeof showTheatricalCelebration === "function") {
            showTheatricalCelebration("✅ COMPLIANCE VERIFIED!", \`All mandatory documents verified for "\${packet.contractTitle || 'Contract'}". Agreement is now Active!\`, "✅");
          }
        } else {
          showToast(\`📄 Verification Vault updated (\${packet.verificationStatus || 'pending'})\`, "info", 3800);
        }
        return;
      }

      `;
  const idx = html.indexOf(anchor);
  if (idx === -1) throw new Error('Could not find WS rfp_awarded anchor');
  html = html.slice(0, idx) + wsDocBlock + html.slice(idx);
  console.log('✓ Added WS contract_doc_updated & contract_verified_complete handlers');
}

// 4. Inject #modal-contract-bid-room HTML before </body>
const MODAL_MARKER = '<!-- Modal: Contract Active Bidding Room & Backdoor Verification Vault -->';
const modalHtml = `
  ${MODAL_MARKER}
  <div class="modal-backdrop" id="modal-contract-bid-room">
    <div class="modal-card cbr-modal-card">
      <div class="modal-header" style="background: linear-gradient(135deg, rgba(15, 118, 110, 0.1), rgba(5, 150, 105, 0.03)); border-bottom: 1px solid var(--border-color);">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span id="cbr-header-badge" style="font-size: 0.66rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: rgba(16, 185, 129, 0.16); color: #059669; text-transform: uppercase;">LIVE BIDDING ROOM</span>
            <span id="cbr-header-sector" style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted);">Commercial Scope</span>
          </div>
          <h3 id="cbr-modal-title" style="font-size: 1.15rem; font-weight: 900; margin: 4px 0 2px;">Contract Active Bidding Room</h3>
          <span id="cbr-modal-subtitle" style="font-size: 0.75rem; color: var(--text-muted);">Competitive vendor bidding &amp; post-award compliance verification</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-contract-bid-room" type="button">&times;</button>
      </div>

      <div class="cbr-tabs-bar">
        <button type="button" class="cbr-tab-btn active" id="cbr-tab-btn-bidding" data-cbr-tab="bidding">
          <span>⚔️ Active Bidding Room</span>
          <span id="cbr-tab-bids-badge" style="background: rgba(255,255,255,0.22); padding: 1px 7px; border-radius: 999px; font-size: 0.68rem;">0</span>
        </button>
        <button type="button" class="cbr-tab-btn vault-tab" id="cbr-tab-btn-vault" data-cbr-tab="vault">
          <span>🔒 Backdoor Verification Vault</span>
          <span id="cbr-tab-vault-badge" style="background: rgba(255,255,255,0.22); padding: 1px 7px; border-radius: 999px; font-size: 0.68rem;">0/4</span>
        </button>
      </div>

      <div class="modal-body" id="cbr-modal-body" style="max-height: 72vh; overflow-y: auto; padding: 18px 20px;">
        <!-- Rendered dynamically by Contract Bidding Room & Verification Engine -->
      </div>

      <div class="modal-footer" style="justify-content: space-between;">
        <span id="cbr-footer-hint" style="font-size: 0.74rem; color: var(--text-muted);">Live WebSocket quotes &amp; backdoor compliance gate active.</span>
        <button type="button" class="btn-secondary" data-close-modal="modal-contract-bid-room">Close Room</button>
      </div>
    </div>
  </div>
`;

if (!html.includes(MODAL_MARKER)) {
  const bodyCloseIdx = html.lastIndexOf('</body>');
  if (bodyCloseIdx === -1) throw new Error('Could not find </body>');
  html = html.slice(0, bodyCloseIdx) + modalHtml + '\n' + html.slice(bodyCloseIdx);
  console.log('✓ Injected #modal-contract-bid-room markup');
}

// 5. Inject Contract Bidding Room & Backdoor Verification Vault JS Engine before </script>
const JS_MARKER = '// === CONTRACT ACTIVE BIDDING ROOM & BACKDOOR VERIFICATION VAULT ENGINE ===';
const jsEngine = `
    ${JS_MARKER}
    (function () {
      const cbrState = {
        contractId: null,
        rfpId: null,
        activeTab: "bidding",
        vaultData: null,
        loadingVault: false
      };

      function authHeadersJson() {
        const h = { "Content-Type": "application/json" };
        if (state.authToken) h["Authorization"] = "Bearer " + state.authToken;
        return h;
      }

      function authHeadersOnly() {
        const h = {};
        if (state.authToken) h["Authorization"] = "Bearer " + state.authToken;
        return h;
      }

      function parseDollar(val) {
        const n = parseFloat(String(val || "0").replace(/[^0-9.]/g, ""));
        return Number.isFinite(n) ? n : 0;
      }

      function formatBytes(bytes) {
        const n = Number(bytes) || 0;
        if (n < 1024) return n + " B";
        if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
        return (n / (1024 * 1024)).toFixed(2) + " MB";
      }

      function getLinkedContractAndRfp(contractId) {
        const contract = (state.contracts || []).find(c => c.id === contractId);
        if (!contract) return { contract: null, rfp: null };
        const rfp = (state.rfps || []).find(r =>
          (contract.rfpId && r.id === contract.rfpId) || (r.contractId && r.contractId === contract.id)
        ) || (state.rfps || []).find(r =>
          contract.title && r.title && (
            contract.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) ||
            r.title.toLowerCase().includes(contract.title.toLowerCase().slice(0, 16))
          )
        );
        return { contract, rfp };
      }

      async function syncContractsAndRfps() {
        if (!state.authToken) return;
        try {
          const [cRes, rRes] = await Promise.all([
            fetch("/api/contracts", { headers: authHeadersOnly() }),
            fetch("/api/rfps", { headers: authHeadersOnly() })
          ]);
          if (cRes.ok) state.contracts = await cRes.json();
          if (rRes.ok) state.rfps = await rRes.json();
          if (typeof renderContractsView === "function" && state.activeView === "contracts") {
            renderContractsView();
          }
          if (typeof renderOverviewView === "function" && state.activeView === "overview") {
            renderOverviewView();
          }
        } catch (e) {}
      }

      async function loadVaultData(contractId) {
        if (!state.authToken) return null;
        cbrState.loadingVault = true;
        try {
          const res = await fetch("/api/contracts/" + encodeURIComponent(contractId) + "/documents", {
            headers: authHeadersOnly()
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || "Failed to load verification vault");
          }
          const data = await res.json();
          cbrState.vaultData = data;
          if (data.contract) {
            const idx = (state.contracts || []).findIndex(c => c.id === data.contract.id);
            if (idx >= 0) state.contracts[idx] = data.contract;
          }
          return data;
        } finally {
          cbrState.loadingVault = false;
        }
      }

      function updateTabsHeader(contract, rfp) {
        const bids = rfp ? (rfp.bids || []) : [];
        const badgeBids = document.getElementById("cbr-tab-bids-badge");
        const badgeVault = document.getElementById("cbr-tab-vault-badge");
        const headerBadge = document.getElementById("cbr-header-badge");
        const headerSector = document.getElementById("cbr-header-sector");
        const titleEl = document.getElementById("cbr-modal-title");
        const subEl = document.getElementById("cbr-modal-subtitle");
        const tabBidBtn = document.getElementById("cbr-tab-btn-bidding");
        const tabVaultBtn = document.getElementById("cbr-tab-btn-vault");

        if (badgeBids) badgeBids.textContent = String(bids.length);
        const sum = (cbrState.vaultData && cbrState.vaultData.summary) || contract.verificationSummary || { verifiedMandatory: 0, mandatoryTotal: 4 };
        if (badgeVault) {
          badgeVault.textContent = contract.awardStatus === "bidding"
            ? "LOCKED"
            : (sum.verifiedMandatory + "/" + sum.mandatoryTotal);
        }

        if (tabBidBtn) tabBidBtn.classList.toggle("active", cbrState.activeTab === "bidding");
        if (tabVaultBtn) tabVaultBtn.classList.toggle("active", cbrState.activeTab === "vault");

        if (titleEl) titleEl.textContent = contract.title || "Commercial Agreement";
        if (headerSector) headerSector.textContent = (contract.sector || "Commercial Scope") + " • Stage: " + String(contract.status || "draft").toUpperCase();

        if (headerBadge) {
          if (contract.awardStatus === "verified_active") {
            headerBadge.textContent = "✅ VERIFIED & ACTIVE";
            headerBadge.style.background = "rgba(16, 185, 129, 0.18)";
            headerBadge.style.color = "#059669";
          } else if (contract.awardStatus === "awarded_pending_docs") {
            headerBadge.textContent = "🔒 AWARDED • DOC VERIFICATION REQUIRED";
            headerBadge.style.background = "rgba(245, 158, 11, 0.2)";
            headerBadge.style.color = "#b45309";
          } else {
            headerBadge.textContent = "⚔️ LIVE COMPETITIVE BIDDING ROOM";
            headerBadge.style.background = "rgba(15, 118, 110, 0.16)";
            headerBadge.style.color = "#0f766e";
          }
        }
        if (subEl) {
          subEl.textContent = contract.description || (rfp && rfp.description) || "Dedicated competitive bidding room with post-award backdoor document verification.";
        }
      }

      function renderBiddingTab(contract, rfp) {
        const ceilingNum = parseDollar((rfp && rfp.budgetCeiling) || contract.value);
        const rawBids = rfp ? (rfp.bids || []).slice() : [];
        rawBids.forEach(b => { b._num = parseDollar(b.bidAmount || b.bid_amount); });
        rawBids.sort((a, b) => a._num - b._num);

        const isAwarded = (contract.awardStatus && contract.awardStatus !== "bidding") || (rfp && rfp.status === "awarded");
        const lowestNum = rawBids.length ? rawBids[0]._num : ceilingNum;
        const savingsPct = ceilingNum > 0 && rawBids.length ? Math.max(0, Math.round(((ceilingNum - lowestNum) / ceilingNum) * 100)) : 0;
        const isExec = state.user && state.user.role === "Executive Director";
        const defaultVendorName = (state.user && (state.user.company || state.user.name)) || "";
        const suggestedBid = rawBids.length ? Math.max(100, Math.round(lowestNum * 0.95)) : Math.max(100, Math.round(ceilingNum * 0.92));

        return \`
          <div class="cbr-kpi-strip">
            <div class="cbr-kpi-box">
              <span class="cbr-kpi-label">Contract Ceiling</span>
              <span class="cbr-kpi-val">\${escapeHtml((rfp && rfp.budgetCeiling) || contract.value)}</span>
            </div>
            <div class="cbr-kpi-box">
              <span class="cbr-kpi-label">\${isAwarded ? 'Awarded Amount' : 'Leading Bid (#1)'}</span>
              <span class="cbr-kpi-val" style="color: #059669;">\${isAwarded ? escapeHtml(contract.awardedAmount || contract.value) : (rawBids.length ? escapeHtml(rawBids[0].bidAmount) : 'No Bids Yet')}</span>
            </div>
            <div class="cbr-kpi-box">
              <span class="cbr-kpi-label">Competitive Savings</span>
              <span class="cbr-kpi-val" style="color: #0f766e;">\${savingsPct}% Below Ceiling</span>
            </div>
            <div class="cbr-kpi-box">
              <span class="cbr-kpi-label">Active Competing Bids</span>
              <span class="cbr-kpi-val">\${rawBids.length} Quotes</span>
            </div>
          </div>

          <div class="cbr-arena-grid">
            <!-- Left: Live Ranked Leaderboard -->
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong style="font-size: 0.88rem; color: var(--text-main);">📊 Live Ranked Bids (Lowest Quote Leads)</strong>
                <span style="font-size: 0.72rem; color: var(--text-muted);">Deadline: \${escapeHtml((rfp && rfp.deadline) || contract.date || 'Open')}</span>
              </div>

              \${rawBids.length === 0 ? \`
                <div style="padding: 28px; text-align: center; border-radius: var(--radius-md); border: 1px dashed var(--border-color); color: var(--text-muted); font-size: 0.82rem;">
                  No bids submitted in this room yet. Be the first vendor to set the benchmark price!
                </div>
              \` : rawBids.map((b, idx) => {
                const isWinner = b.status === "accepted" || (rfp && rfp.awardedBidId === b.id) || (contract.awardedBidId === b.id);
                const isLeader = !isAwarded && idx === 0;
                const bidSave = ceilingNum > 0 ? Math.max(0, Math.round(((ceilingNum - b._num) / ceilingNum) * 100)) : 0;
                return \`
                  <div class="cbr-bid-row \${isWinner ? 'is-winner' : (isLeader ? 'is-leader' : '')}">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; flex-wrap: wrap;">
                      <div>
                        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                          <span style="font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: \${isWinner ? '#059669' : (isLeader ? 'rgba(16,185,129,0.16)' : 'var(--bg-subtle)')}; color: \${isWinner ? '#fff' : (isLeader ? '#059669' : 'var(--text-muted)')};">
                            \${isWinner ? '🏆 AWARDED BACKDOOR WINNER' : (isLeader ? '🥇 #1 LEADING BID' : '🏅 RANK #' + (idx + 1))}
                          </span>
                          <strong style="font-size: 0.88rem; color: var(--text-main);">\${escapeHtml(b.vendorName)}</strong>
                        </div>
                        <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">
                          ⏱️ Delivery SLA: <strong>\${escapeHtml(b.timeline)}</strong> • \${bidSave}% under ceiling
                        </div>
                      </div>
                      <div style="text-align: right;">
                        <div style="font-size: 1.08rem; font-weight: 900; color: #059669;">\${escapeHtml(b.bidAmount)}</div>
                        \${isExec && !isAwarded ? \`
                          <button type="button" class="btn-primary" data-cbr-award-bid="\${escapeHtml(b.id)}" style="margin-top: 4px; padding: 4px 10px; font-size: 0.7rem; background: linear-gradient(135deg, #d97706, #b45309); border: none;">
                            🏆 Award Backdoor
                          </button>
                        \` : ''}
                      </div>
                    </div>
                    <p style="margin: 0; font-size: 0.76rem; color: var(--text-muted); line-height: 1.45; background: var(--bg-subtle); padding: 7px 10px; border-radius: var(--radius-sm);">
                      \${escapeHtml(b.proposal)}
                    </p>
                  </div>
                \`;
              }).join("")}
            </div>

            <!-- Right: Competitive Bid Submission & Quick Undercut OR Award Status -->
            <div style="display: flex; flex-direction: column; gap: 12px;">
              \${isAwarded ? \`
                <div class="cbr-vault-banner \${contract.awardStatus === 'verified_active' ? 'is-cleared' : ''}" style="margin-bottom: 0;">
                  <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: \${contract.awardStatus === 'verified_active' ? '#059669' : '#b45309'}; margin-bottom: 4px;">
                    \${contract.awardStatus === 'verified_active' ? '✅ Backdoor Award &amp; Compliance Cleared' : '🔒 Backdoor Award Issued — Verification Required'}
                  </div>
                  <h4 style="margin: 0 0 6px; font-size: 1rem;">Winner: \${escapeHtml(contract.awardedVendorName || contract.vendorName)}</h4>
                  <p style="margin: 0 0 12px; font-size: 0.78rem; color: var(--text-muted); line-height: 1.45;">
                    Awarded at <strong style="color: var(--text-main);">\${escapeHtml(contract.awardedAmount || contract.value)}</strong>.
                    \${contract.awardStatus === 'verified_active'
                      ? 'All mandatory ORC, Tax Clearance, NDA, and Director ID documents have been verified. This agreement is fully active.'
                      : 'Bidding is now closed. The winning vendor must upload all mandatory verification documents in the Backdoor Verification Vault for executive sign-off before activation.'}
                  </p>
                  <button type="button" class="btn-primary" id="btn-cbr-goto-vault" style="width: 100%; justify-content: center; background: \${contract.awardStatus === 'verified_active' ? 'linear-gradient(135deg, #059669, #0f766e)' : 'linear-gradient(135deg, #d97706, #b45309)'}; border: none;">
                    🔒 Open Backdoor Verification Vault &rarr;
                  </button>
                </div>
              \` : \`
                <!-- Quick Undercut Card -->
                <div style="padding: 13px 14px; border-radius: var(--radius-md); background: linear-gradient(135deg, rgba(15, 118, 110, 0.1), rgba(16, 185, 129, 0.05)); border: 1.5px solid rgba(15, 118, 110, 0.35);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <strong style="font-size: 0.84rem; color: #0f766e;">⚡ 1-Click Competitive Undercut</strong>
                    <span style="font-size: 0.7rem; font-weight: 800; color: #059669;">Beat #1 by 5%</span>
                  </div>
                  <p style="margin: 0 0 10px; font-size: 0.74rem; color: var(--text-muted); line-height: 1.4;">
                    Instantly submit a counter-bid at ~<strong>$\${suggestedBid.toLocaleString()}</strong> to claim Rank #1 in real time.
                  </p>
                  <button type="button" class="btn-primary" id="btn-cbr-quick-undercut" style="width: 100%; justify-content: center; background: linear-gradient(135deg, #0f766e, #059669); border: none;">
                    ⚡ Place Instant Undercut (~$\${suggestedBid.toLocaleString()})
                  </button>
                </div>

                <!-- Custom Bid Form -->
                <form id="form-cbr-submit-bid" style="padding: 14px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 10px;">
                  <strong style="font-size: 0.85rem; color: var(--text-main);">✍️ Submit Competitive Quote</strong>
                  <div class="form-group" style="margin: 0;">
                    <label style="font-size: 0.72rem;">Company / Bidding Entity *</label>
                    <input type="text" id="cbr-bid-vendor" class="form-control" required value="\${escapeHtml(defaultVendorName)}" placeholder="Your company name" />
                  </div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div class="form-group" style="margin: 0;">
                      <label style="font-size: 0.72rem;">Quote Amount (USD) *</label>
                      <input type="number" id="cbr-bid-amount" class="form-control" required min="100" step="50" value="\${suggestedBid}" />
                    </div>
                    <div class="form-group" style="margin: 0;">
                      <label style="font-size: 0.72rem;">Delivery Timeline *</label>
                      <input type="text" id="cbr-bid-timeline" class="form-control" required value="3 Weeks" placeholder="e.g. 3 Weeks" />
                    </div>
                  </div>
                  <div class="form-group" style="margin: 0;">
                    <label style="font-size: 0.72rem;">Technical Proposal &amp; Compliance Readiness *</label>
                    <textarea id="cbr-bid-proposal" class="form-control" rows="3" required placeholder="Outline SLA guarantees, milestones, and confirm ORC/GRA verification docs are ready..."></textarea>
                  </div>
                  <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;">
                    🚀 Submit Competitive Bid
                  </button>
                </form>
              \`}
            </div>
          </div>
        \`;
      }

      function renderVaultTab(contract) {
        const isAwarded = contract.awardStatus && contract.awardStatus !== "bidding";
        const vault = cbrState.vaultData;
        const checklist = (vault && vault.checklist) || [
          { type: "orc_cert", label: "ORC Certificate of Incorporation / Business Registration", required: true, hint: "Official ORC Ghana (Form 3 / Form A) or equivalent corporate registration certificate." },
          { type: "tax_clearance", label: "GRA Tax Clearance Certificate (TCC)", required: true, hint: "Valid Tax Clearance Certificate confirming active tax standing with GRA." },
          { type: "signed_nda_award", label: "Signed NDA & Backdoor Award Acceptance Letter", required: true, hint: "Countersigned non-disclosure agreement and formal acceptance of awarded bid terms." },
          { type: "beneficial_owner_id", label: "Director Ghana Card & Beneficial Ownership (BO1/BO2)", required: true, hint: "Valid Ghana Card / Passport copy of lead signatory and beneficial ownership confirmation." },
          { type: "performance_bond", label: "Performance Bond / Bank Escrow Mandate", required: false, hint: "Optional bank guarantee, insurance cover, or escrow settlement mandate." }
        ];

        if (!isAwarded) {
          return \`
            <div class="cbr-vault-banner">
              <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: #b45309; margin-bottom: 4px;">🔒 Post-Award Backdoor Gate (Currently Locked)</div>
              <h4 style="margin: 0 0 6px; font-size: 1.02rem;">Awaiting Backdoor Bid Award</h4>
              <p style="margin: 0 0 12px; font-size: 0.8rem; color: var(--text-muted); line-height: 1.5;">
                Once Executive Leadership awards a winning bid inside the <strong>Active Bidding Room</strong>, this private Backdoor Verification Vault automatically unlocks for the winning vendor. All <strong>4 mandatory compliance documents</strong> below must be uploaded and verified before the contract clears into Active Execution.
              </p>
              <button type="button" class="btn-secondary" id="btn-cbr-back-to-bidding">⚔️ Return to Active Bidding Room</button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              \${checklist.map((item, idx) => \`
                <div class="cbr-doc-card status-missing" style="opacity: 0.82;">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <strong style="font-size: 0.86rem;">\${idx + 1}. \${escapeHtml(item.label)}</strong>
                    <span class="cbr-doc-status-pill missing">\${item.required ? 'MANDATORY AFTER AWARD' : 'OPTIONAL'}</span>
                  </div>
                  <div style="font-size: 0.74rem; color: var(--text-muted);">\${escapeHtml(item.hint || '')}</div>
                </div>
              \`).join("")}
            </div>
          \`;
        }

        const docs = (vault && vault.documents) || [];
        const docByType = {};
        docs.forEach(d => { docByType[d.docType] = d; });
        const summary = (vault && vault.summary) || contract.verificationSummary || { mandatoryTotal: 4, uploadedMandatory: 0, verifiedMandatory: 0, allMandatoryVerified: false };
        const pct = summary.mandatoryTotal > 0 ? Math.round((summary.verifiedMandatory / summary.mandatoryTotal) * 100) : 0;
        const isExec = state.user && state.user.role === "Executive Director";
        const isCleared = contract.awardStatus === "verified_active" || summary.allMandatoryVerified;

        return \`
          <div class="cbr-vault-banner \${isCleared ? 'is-cleared' : ''}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
              <div>
                <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: \${isCleared ? '#059669' : '#b45309'};">
                  \${isCleared ? '✅ ALL MANDATORY DOCUMENTS VERIFIED — CONTRACT ACTIVE' : '🔒 BACKDOOR POST-AWARD COMPLIANCE VERIFICATION'}
                </div>
                <h4 style="margin: 3px 0 4px; font-size: 1.02rem;">Awarded Partner: \${escapeHtml(contract.awardedVendorName || contract.vendorName)} • \${escapeHtml(contract.awardedAmount || contract.value)}</h4>
                <p style="margin: 0; font-size: 0.76rem; color: var(--text-muted);">
                  \${isCleared
                    ? 'Compliance dossier is complete and approved. The commercial contract has been cleared into the Active / Executed pipeline.'
                    : 'Upload all 4 mandatory verification documents below (PDF, PNG, JPG, DOCX, or TXT up to 7MB). Once Executive Leadership verifies all 4, the contract activates automatically.'}
                </p>
              </div>
              <div style="text-align: right; min-width: 140px;">
                <div style="font-size: 1.25rem; font-weight: 900; color: \${isCleared ? '#059669' : '#b45309'};">\${summary.verifiedMandatory} / \${summary.mandatoryTotal}</div>
                <span style="font-size: 0.68rem; font-weight: 700; color: var(--text-muted);">Mandatory Verified (\${summary.uploadedMandatory}/\${summary.mandatoryTotal} Uploaded)</span>
              </div>
            </div>
            <div style="height: 8px; background: rgba(0,0,0,0.08); border-radius: 999px; overflow: hidden; margin-top: 10px;">
              <div style="height: 100%; width: \${pct}%; background: \${isCleared ? 'linear-gradient(90deg, #10b981, #059669)' : 'linear-gradient(90deg, #f59e0b, #d97706)'}; transition: width 0.35s ease; border-radius: 999px;"></div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            \${checklist.map((item, idx) => {
              const doc = docByType[item.type];
              const st = doc ? doc.verificationStatus : "missing";
              const pillLabel = st === "verified" ? "✅ Verified" : (st === "pending" ? "⏳ Pending Executive Review" : (st === "rejected" ? "❌ Re-Upload Requested" : "⬜ Awaiting Upload"));
              return \`
                <div class="cbr-doc-card status-\${st}">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
                    <div style="flex: 1 1 260px;">
                      <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                        <strong style="font-size: 0.88rem; color: var(--text-main);">\${idx + 1}. \${escapeHtml(item.label)}</strong>
                        <span style="font-size: 0.64rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: \${item.required ? 'rgba(225, 29, 72, 0.12)' : 'var(--bg-subtle)'}; color: \${item.required ? '#e11d48' : 'var(--text-muted)'};">
                          \${item.required ? 'REQUIRED' : 'OPTIONAL'}
                        </span>
                      </div>
                      <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 2px;">\${escapeHtml(item.hint || '')}</div>
                    </div>
                    <span class="cbr-doc-status-pill \${st}">\${pillLabel}</span>
                  </div>

                  \${doc ? \`
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; background: var(--bg-subtle); padding: 8px 11px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                      <div style="font-size: 0.75rem;">
                        <strong>📄 \${escapeHtml(doc.filename)}</strong>
                        <span style="color: var(--text-muted); margin-left: 6px;">(\${formatBytes(doc.fileSize)}) • Uploaded by \${escapeHtml(doc.uploadedByName || 'Partner')}</span>
                        \${doc.reviewerNote ? \`<div style="margin-top: 3px; color: \${st === 'rejected' ? '#e11d48' : '#059669'}; font-weight: 700;">💬 Reviewer Note: \${escapeHtml(doc.reviewerNote)}</div>\` : ''}
                        \${doc.verifiedBy && st === 'verified' ? \`<div style="margin-top: 2px; font-size: 0.7rem; color: #059669;">✓ Verified by \${escapeHtml(doc.verifiedBy)}</div>\` : ''}
                      </div>
                      <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
                        <button type="button" class="btn-secondary" data-cbr-preview-doc="\${escapeHtml(doc.id)}" style="padding: 5px 10px; font-size: 0.72rem;">👁️ Preview / Download</button>
                        <button type="button" class="btn-secondary" data-cbr-trigger-upload="\${escapeHtml(item.type)}" style="padding: 5px 10px; font-size: 0.72rem;">🔄 Replace File</button>
                        \${isExec && st !== 'verified' ? \`
                          <button type="button" class="btn-primary" data-cbr-verify-doc="\${escapeHtml(doc.id)}" data-cbr-verify-action="verified" style="padding: 5px 10px; font-size: 0.72rem; background: #059669; border: none;">✅ Verify</button>
                        \` : ''}
                        \${isExec && st !== 'rejected' ? \`
                          <button type="button" class="btn-secondary" data-cbr-verify-doc="\${escapeHtml(doc.id)}" data-cbr-verify-action="rejected" style="padding: 5px 10px; font-size: 0.72rem; color: #e11d48; border-color: rgba(225,29,72,0.35);">❌ Reject</button>
                        \` : ''}
                      </div>
                    </div>
                  \` : \`
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; background: var(--bg-subtle); padding: 9px 12px; border-radius: var(--radius-sm); border: 1px dashed var(--border-color);">
                      <span style="font-size: 0.74rem; color: var(--text-muted);">No file uploaded yet. Accepted: PDF, JPG, PNG, DOCX, TXT (max 7MB)</span>
                      <button type="button" class="btn-primary" data-cbr-trigger-upload="\${escapeHtml(item.type)}" style="padding: 6px 12px; font-size: 0.74rem; background: linear-gradient(135deg, #0f766e, #059669); border: none;">
                        📤 Upload Document
                      </button>
                    </div>
                  \`}
                  <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt" data-cbr-file-input="\${escapeHtml(item.type)}" style="display: none;" />
                </div>
              \`;
            }).join("")}
          </div>
        \`;
      }

      function renderModalBody() {
        const bodyEl = document.getElementById("cbr-modal-body");
        if (!bodyEl || !cbrState.contractId) return;
        const { contract, rfp } = getLinkedContractAndRfp(cbrState.contractId);
        if (!contract) {
          bodyEl.innerHTML = '<div style="padding: 30px; text-align: center; color: var(--text-muted);">Contract record not found.</div>';
          return;
        }
        cbrState.rfpId = (rfp && rfp.id) || contract.rfpId || null;
        updateTabsHeader(contract, rfp);

        if (cbrState.activeTab === "vault") {
          bodyEl.innerHTML = renderVaultTab(contract);
        } else {
          bodyEl.innerHTML = renderBiddingTab(contract, rfp);
        }
        bindModalBodyEvents(contract, rfp);
      }

      function bindModalBodyEvents(contract, rfp) {
        const bodyEl = document.getElementById("cbr-modal-body");
        if (!bodyEl) return;

        // Jump to vault or back to bidding
        bodyEl.querySelector("#btn-cbr-goto-vault")?.addEventListener("click", async () => {
          cbrState.activeTab = "vault";
          await loadVaultData(contract.id).catch(() => {});
          renderModalBody();
        });
        bodyEl.querySelector("#btn-cbr-back-to-bidding")?.addEventListener("click", () => {
          cbrState.activeTab = "bidding";
          renderModalBody();
        });

        // Quick Undercut (-5%)
        bodyEl.querySelector("#btn-cbr-quick-undercut")?.addEventListener("click", async (e) => {
          const btn = e.currentTarget;
          if (!state.authToken) { showToast("Please sign in to place a competitive bid.", "warning"); return; }
          if (!rfp) { showToast("Bidding room is syncing — try again in a moment.", "warning"); return; }
          btn.disabled = true;
          const origText = btn.textContent;
          btn.textContent = "⚡ Submitting counter-bid...";
          try {
            const res = await fetch("/api/rfps/" + encodeURIComponent(rfp.id) + "/quick-undercut", {
              method: "POST",
              headers: authHeadersJson(),
              body: JSON.stringify({
                vendorName: (state.user && (state.user.company || state.user.name)) || "SEN Partner"
              })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not place quick undercut");
            showToast("⚡ Competitive undercut placed at " + (data.bid && data.bid.bidAmount) + "!", "success");
            await syncContractsAndRfps();
            renderModalBody();
          } catch (err) {
            showToast(err.message, "error");
            btn.disabled = false;
            btn.textContent = origText;
          }
        });

        // Submit Custom Competitive Bid Form
        bodyEl.querySelector("#form-cbr-submit-bid")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (!state.authToken) { showToast("Please sign in to submit a bid.", "warning"); return; }
          if (!rfp) { showToast("No linked bidding room found.", "error"); return; }
          const vendorName = (document.getElementById("cbr-bid-vendor")?.value || "").trim();
          const amountVal = (document.getElementById("cbr-bid-amount")?.value || "").trim();
          const timeline = (document.getElementById("cbr-bid-timeline")?.value || "").trim();
          const proposal = (document.getElementById("cbr-bid-proposal")?.value || "").trim();
          if (!vendorName || !amountVal || !timeline || !proposal) {
            showToast("Please fill all competitive bid fields.", "warning");
            return;
          }
          try {
            const res = await fetch("/api/rfps/" + encodeURIComponent(rfp.id) + "/bids", {
              method: "POST",
              headers: authHeadersJson(),
              body: JSON.stringify({ vendorName, bidAmount: "$" + Number(amountVal).toLocaleString(), timeline, proposal })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to submit bid");
            showToast("🚀 Competitive bid submitted (" + (data.bid && data.bid.bidAmount) + ")!", "success");
            await syncContractsAndRfps();
            renderModalBody();
          } catch (err) {
            showToast(err.message, "error");
          }
        });

        // Executive Backdoor Award buttons
        bodyEl.querySelectorAll("[data-cbr-award-bid]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const bidId = btn.dataset.cbrAwardBid;
            if (!confirm("Award this bid backdoor? Bidding will close and the Backdoor Verification Vault will unlock requiring mandatory compliance documents before final activation.")) return;
            btn.disabled = true;
            btn.textContent = "Awarding...";
            try {
              const res = await fetch("/api/contracts/" + encodeURIComponent(contract.id) + "/award", {
                method: "POST",
                headers: authHeadersJson(),
                body: JSON.stringify({ bidId })
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Award failed");
              showToast("🏆 Backdoor award issued! Upload mandatory verification documents to activate.", "success", 6000);
              if (typeof playAwardChime === "function") playAwardChime();
              await syncContractsAndRfps();
              cbrState.activeTab = "vault";
              await loadVaultData(contract.id).catch(() => {});
              renderModalBody();
            } catch (err) {
              showToast(err.message, "error");
              btn.disabled = false;
              btn.textContent = "🏆 Award Backdoor";
            }
          });
        });

        // Trigger file input upload
        bodyEl.querySelectorAll("[data-cbr-trigger-upload]").forEach(btn => {
          btn.addEventListener("click", () => {
            const docType = btn.dataset.cbrTriggerUpload;
            const inp = bodyEl.querySelector('input[data-cbr-file-input="' + docType + '"]');
            if (inp) inp.click();
          });
        });

        // Handle file upload -> base64 -> POST /api/contracts/:id/documents
        bodyEl.querySelectorAll("input[data-cbr-file-input]").forEach(inp => {
          inp.addEventListener("change", () => {
            const file = inp.files && inp.files[0];
            const docType = inp.dataset.cbrFileInput;
            if (!file) return;
            if (file.size > 7 * 1024 * 1024) {
              showToast("File exceeds 7MB limit. Please compress or pick a smaller document.", "warning");
              inp.value = "";
              return;
            }
            const reader = new FileReader();
            reader.onload = async () => {
              try {
                showToast("📤 Uploading " + file.name + " to Backdoor Verification Vault...", "info", 2500);
                const res = await fetch("/api/contracts/" + encodeURIComponent(contract.id) + "/documents", {
                  method: "POST",
                  headers: authHeadersJson(),
                  body: JSON.stringify({
                    docType,
                    filename: file.name,
                    mime: file.type || "application/octet-stream",
                    fileSize: file.size,
                    fileData: reader.result
                  })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Document upload failed");
                showToast("✅ Uploaded " + file.name + " for verification!", "success");
                await loadVaultData(contract.id);
                await syncContractsAndRfps();
                renderModalBody();
              } catch (err) {
                showToast(err.message, "error");
              }
            };
            reader.readAsDataURL(file);
          });
        });

        // Preview / Download Document via #modal-cv-viewer
        bodyEl.querySelectorAll("[data-cbr-preview-doc]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const docId = btn.dataset.cbrPreviewDoc;
            try {
              const res = await fetch("/api/contracts/" + encodeURIComponent(contract.id) + "/documents/" + encodeURIComponent(docId) + "/download", {
                headers: authHeadersOnly()
              });
              const doc = await res.json();
              if (!res.ok) throw new Error(doc.error || "Could not load document");

              const titleEl = document.getElementById("cv-viewer-title");
              const metaEl = document.getElementById("cv-viewer-meta");
              const previewBody = document.getElementById("cv-viewer-body");
              const dlBtn = document.getElementById("cv-viewer-download-btn");
              if (titleEl) titleEl.textContent = "📄 " + (doc.docLabel || doc.filename);
              if (metaEl) metaEl.textContent = doc.filename + " • " + formatBytes(doc.fileSize) + " • Uploaded by " + (doc.uploadedByName || "Partner");
              if (dlBtn) {
                dlBtn.href = doc.fileData;
                dlBtn.setAttribute("download", doc.filename || "verification-document");
                dlBtn.textContent = "⬇️ Download Document";
              }
              if (previewBody) {
                const mime = String(doc.mime || "").toLowerCase();
                if (mime.includes("pdf") || String(doc.fileData).startsWith("data:application/pdf")) {
                  previewBody.innerHTML = '<iframe src="' + doc.fileData + '" style="width:100%;height:58vh;border:1px solid var(--border-color);border-radius:8px;background:#fff;"></iframe>';
                } else if (mime.startsWith("image/") || String(doc.fileData).startsWith("data:image/")) {
                  previewBody.innerHTML = '<div style="text-align:center;"><img src="' + doc.fileData + '" alt="Verification Document" style="max-width:100%;max-height:58vh;border-radius:8px;border:1px solid var(--border-color);" /></div>';
                } else if (mime.startsWith("text/") || String(doc.fileData).startsWith("data:text/")) {
                  let decoded = "";
                  try {
                    const b64 = String(doc.fileData).split(",")[1] || "";
                    decoded = atob(b64);
                  } catch (e) { decoded = "Click Download Document below to open this file."; }
                  previewBody.innerHTML = '<pre style="white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;font-size:0.82rem;background:var(--bg-surface);padding:16px;border-radius:8px;border:1px solid var(--border-color);margin:0;">' + escapeHtml(decoded) + '</pre>';
                } else {
                  previewBody.innerHTML = '<div style="text-align:center;padding:34px 16px;"><div style="font-size:2.4rem;margin-bottom:8px;">📎</div><strong>' + escapeHtml(doc.filename) + '</strong><p style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;">Inline preview is unavailable for this format. Click <strong>Download Document</strong> below to inspect it locally.</p></div>';
                }
              }
              openModal("modal-cv-viewer");
            } catch (err) {
              showToast(err.message, "error");
            }
          });
        });

        // Executive Verify / Reject buttons
        bodyEl.querySelectorAll("[data-cbr-verify-doc]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const docId = btn.dataset.cbrVerifyDoc;
            const action = btn.dataset.cbrVerifyAction;
            let reviewerNote = "";
            if (action === "rejected") {
              reviewerNote = prompt("Enter reason / instructions for the vendor to re-upload this document:", "Document is expired or unclear — please upload a fresh copy.") || "";
              if (!reviewerNote.trim()) return;
            } else {
              reviewerNote = "Verified & approved by Executive Director.";
            }
            btn.disabled = true;
            try {
              const res = await fetch("/api/contracts/" + encodeURIComponent(contract.id) + "/documents/" + encodeURIComponent(docId) + "/verify", {
                method: "PUT",
                headers: authHeadersJson(),
                body: JSON.stringify({ verificationStatus: action, reviewerNote })
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Verification update failed");
              showToast(data.message || "Verification updated", data.allMandatoryVerified ? "success" : "info", 5500);
              if (data.allMandatoryVerified && typeof playAwardChime === "function") playAwardChime();
              await loadVaultData(contract.id);
              await syncContractsAndRfps();
              renderModalBody();
            } catch (err) {
              showToast(err.message, "error");
              btn.disabled = false;
            }
          });
        });
      }

      async function openContractBiddingRoom(contractId, initialTab) {
        if (!state.authToken) {
          showToast("Please sign in to access Contract Bidding Rooms & Verification Vaults.", "warning");
          if (typeof openModal === "function") openModal("modal-auth");
          return;
        }
        cbrState.contractId = contractId;
        cbrState.activeTab = initialTab === "vault" ? "vault" : "bidding";
        cbrState.vaultData = null;
        openModal("modal-contract-bid-room");
        renderModalBody();
        await syncContractsAndRfps();
        const { contract } = getLinkedContractAndRfp(contractId);
        if (contract && contract.awardStatus && contract.awardStatus !== "bidding") {
          await loadVaultData(contractId).catch(() => {});
        }
        renderModalBody();
      }

      // Tab switching inside #modal-contract-bid-room
      document.querySelectorAll("[data-cbr-tab]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const tab = btn.dataset.cbrTab;
          cbrState.activeTab = tab;
          if (tab === "vault" && cbrState.contractId) {
            const { contract } = getLinkedContractAndRfp(cbrState.contractId);
            if (contract && contract.awardStatus && contract.awardStatus !== "bidding") {
              await loadVaultData(cbrState.contractId).catch(() => {});
            }
          }
          renderModalBody();
        });
      });

      // Delegated clicks for Kanban cards and Table rows
      document.addEventListener("click", (e) => {
        const openRoomBtn = e.target.closest("[data-open-contract-room]");
        if (openRoomBtn) {
          e.stopPropagation();
          openContractBiddingRoom(openRoomBtn.dataset.openContractRoom, "bidding");
          return;
        }
        const openVaultBtn = e.target.closest("[data-open-contract-vault]");
        if (openVaultBtn) {
          e.stopPropagation();
          openContractBiddingRoom(openVaultBtn.dataset.openContractVault, "vault");
        }
      });

      window.openContractBiddingRoom = openContractBiddingRoom;
      window.refreshOpenContractBiddingRoom = async function (contractId, rfpId) {
        const modal = document.getElementById("modal-contract-bid-room");
        if (!modal || !modal.classList.contains("open")) return;
        const matchesContract = contractId && cbrState.contractId === contractId;
        const matchesRfp = rfpId && cbrState.rfpId === rfpId;
        if (matchesContract || matchesRfp) {
          if (cbrState.activeTab === "vault" && cbrState.contractId) {
            await loadVaultData(cbrState.contractId).catch(() => {});
          }
          renderModalBody();
        }
      };
      window.syncContractsAndVaultFromServer = async function (contractId) {
        await syncContractsAndRfps();
        const modal = document.getElementById("modal-contract-bid-room");
        if (modal && modal.classList.contains("open") && cbrState.contractId === contractId) {
          await loadVaultData(contractId).catch(() => {});
          renderModalBody();
        }
      };
    })();
`;

if (!html.includes(JS_MARKER)) {
  const scriptCloseIdx = html.lastIndexOf('</script>');
  if (scriptCloseIdx === -1) throw new Error('Could not find </script>');
  html = html.slice(0, scriptCloseIdx) + jsEngine + '\n  ' + html.slice(scriptCloseIdx);
  console.log('✓ Injected Contract Bidding Room & Backdoor Verification Vault JS Engine');
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('=== DONE: index.html upgraded cleanly ===');
