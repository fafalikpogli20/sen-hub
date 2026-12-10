// scripts/apply_expandable_contracts_and_bidding.js
const fs = require('fs');
const vm = require('vm');

console.log('=== PREPARING FULL EXPANDABLE CONTRACTS & LIVE BIDDING ENGINE ===');
let html = fs.readFileSync('index.html', 'utf8');

// The replacement code for lines between renderContractsView and highlightContract
const newContractsAndBiddingCode = `    /* --- CONTRACTS PIPELINE RENDERER (Kanban & Table with Expandable Details) --- */
    function renderContractsView() {
      const stages = ["draft", "review", "active", "expiring"];
      const counts = { draft: 0, review: 0, active: 0, expiring: 0 };

      stages.forEach(st => {
        const stack = document.getElementById(\`kanban-\${st}\`);
        if (!stack) return;
        stack.innerHTML = "";
        stack.dataset.stage = st;

        // HTML5 Drag-and-drop target handlers
        stack.ondragover = (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          stack.classList.add("drag-over");
        };
        stack.ondragleave = () => {
          stack.classList.remove("drag-over");
        };
        stack.ondrop = (e) => {
          e.preventDefault();
          stack.classList.remove("drag-over");
          const contractId = e.dataTransfer.getData("text/plain");
          if (contractId) {
            moveContractToStage(contractId, st);
          }
        };
      });

      state.contracts.forEach((c) => {
        const st = c.status || "draft";
        if (counts[st] !== undefined) counts[st]++;

        const stack = document.getElementById(\`kanban-\${st}\`);
        if (!stack) return;

        const isExpanded = state.expandedContractIds && state.expandedContractIds.has(c.id);

        const card = document.createElement("div");
        card.className = \`contract-card \${isExpanded ? "is-expanded" : ""}\`;
        card.id = \`contract-card-\${c.id}\`;
        card.dataset.contractId = c.id;
        card.setAttribute("draggable", isExpanded ? "false" : "true");

        // Drag handlers for card
        card.addEventListener("dragstart", (e) => {
          if (isExpanded) { e.preventDefault(); return; }
          e.dataTransfer.setData("text/plain", c.id);
          e.dataTransfer.effectAllowed = "move";
          card.classList.add("dragging");
        });
        card.addEventListener("dragend", () => {
          card.classList.remove("dragging");
          document.querySelectorAll(".kanban-cards-stack").forEach(s => s.classList.remove("drag-over"));
        });

        // Click on card to toggle expansion (ignoring clicks on select, button, or link)
        card.addEventListener("click", (e) => {
          if (e.target.closest("select, button, a, input, textarea, .card-stage-mover, .btn-delete-contract, [data-open-vendor]")) {
            return;
          }
          if (state.expandedContractIds.has(c.id)) {
            state.expandedContractIds.delete(c.id);
          } else {
            state.expandedContractIds.add(c.id);
          }
          renderContractsView();
        });

        // Correlate with RFP or bids if available
        const matchingRfp = (state.rfps || []).find(r => 
          (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
          (r.awardedBidId && c.id.startsWith("c-award")) ||
          (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
        );

        const rfpBids = matchingRfp ? (matchingRfp.bids || []).slice() : [];
        rfpBids.forEach(b => {
          b._num = parseFloat(String(b.bidAmount || b.bid_amount || 0).replace(/[^0-9.]/g, '')) || 0;
        });
        rfpBids.sort((a, b) => a._num - b._num);
        const winningBid = rfpBids.find(b => b.status === "accepted" || b.id === matchingRfp?.awardedBidId) || rfpBids[0];

        const milestoneProgress = c.status === "active" ? 75 : (c.status === "expiring" ? 100 : (c.status === "review" ? 50 : 25));

        card.innerHTML = \`
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
            <div class="contract-title">\${escapeHtml(c.title)}</div>
            <div style="display:flex;gap:4px;align-items:center;">
              <select class="card-stage-mover" data-contract-id="\${escapeHtml(c.id)}" title="Move Stage" style="font-size: 0.68rem; padding: 2px 4px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-muted); cursor: pointer;">
                <option value="draft" \${c.status === 'draft' ? 'selected' : ''}>Draft</option>
                <option value="review" \${c.status === 'review' ? 'selected' : ''}>Review</option>
                <option value="active" \${c.status === 'active' ? 'selected' : ''}>Active</option>
                <option value="expiring" \${c.status === 'expiring' ? 'selected' : ''}>Expiring</option>
              </select>
              <button class="btn-delete-contract" type="button" data-delete-contract-id="\${escapeHtml(c.id)}" title="Delete" style="padding:2px 6px;background:var(--rose-soft);color:var(--rose);border:none;border-radius:var(--radius-sm);cursor:pointer;font-size:0.72rem;font-weight:700;">✕</button>
            </div>
          </div>
          <div class="contract-vendor-link" data-open-vendor="\${escapeHtml(c.vendorId)}">&bull; Partner: \${escapeHtml(c.vendorName)} &rarr;</div>
          <div class="contract-meta-row">
            <span class="contract-value">\${escapeHtml(c.value)}</span>
            <span class="contract-date">\${escapeHtml(c.date)}</span>
          </div>

          <!-- Click to Expand/Collapse Toggle Pill -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px; padding-top: 4px; border-top: 1px dashed var(--border-color);">
            <button type="button" class="contract-expand-pill btn-toggle-contract-expand" data-contract-id="\${escapeHtml(c.id)}" style="border:none; cursor:pointer;">
              <span>\${isExpanded ? '▲ Collapse Details' : '🔍 Full Details & Bids ▼'}</span>
            </button>
            <span style="font-size: 0.65rem; color: var(--text-muted); font-weight: 600;">\${escapeHtml(c.sector || 'Commercial Scope')}</span>
          </div>

          \${isExpanded ? \`
            <!-- EXPANDED FULL DETAILS & BIDDING STATUS PANEL -->
            <div class="contract-expanded-panel">
              <!-- Scope of Deliverables -->
              <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.45; background: var(--bg-subtle); padding: 8px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                <strong style="color: var(--text-main); display: block; margin-bottom: 2px;">📋 Scope &amp; Commercial Terms:</strong>
                <span>\${escapeHtml(c.description || matchingRfp?.description || 'Executed commercial agreement under SEN framework with automated milestone verification, dispute arbitration shield, and escrow settlement.')}</span>
              </div>

              <!-- Milestone Escrow Progress -->
              <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 8px 10px;">
                <div style="display: flex; justify-content: space-between; font-size: 0.72rem; font-weight: 700; margin-bottom: 4px;">
                  <span>Milestone Escrow Progress</span>
                  <span style="color: var(--emerald);">\${milestoneProgress}% Verified</span>
                </div>
                <div style="height: 6px; background: var(--bg-muted); border-radius: 999px; overflow: hidden;">
                  <div style="width: \${milestoneProgress}%; height: 100%; background: var(--emerald); border-radius: 999px; transition: width 0.3s ease;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.65rem; color: var(--text-muted); margin-top: 4px;">
                  <span>M1: Kickoff (25%)</span>
                  <span>M2: Sprint (50%)</span>
                  <span>M3: Signoff (25%)</span>
                </div>
              </div>

              <!-- Bidding & Winning User Details -->
              \${rfpBids.length > 0 ? \`
                <div style="background: var(--bg-surface); border: 1.5px solid var(--emerald); border-radius: var(--radius-md); padding: 10px 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="font-size: 0.95rem;">🏆</span>
                      <div>
                        <span style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--emerald); letter-spacing: 0.04em;">Winning Bidder</span>
                        <strong style="font-size: 0.82rem; display: block; color: var(--text-main);">\${escapeHtml(winningBid?.vendorName || c.vendorName)}</strong>
                      </div>
                    </div>
                    <div style="text-align: right;">
                      <div style="font-size: 0.92rem; font-weight: 800; color: var(--emerald);">\${escapeHtml(winningBid?.bidAmount || c.value)}</div>
                      <span style="font-size: 0.65rem; color: var(--text-muted);">Winning Quote</span>
                    </div>
                  </div>

                  <div style="font-size: 0.7rem; color: var(--text-muted); margin: 6px 0 4px; font-weight: 700;">
                    All Bid Amounts So Far (\${rfpBids.length} quotes submitted):
                  </div>
                  <div style="display: flex; flex-direction: column; gap: 4px;">
                    \${rfpBids.map((b, idx) => \`
                      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.68rem; background: var(--bg-subtle); padding: 5px 8px; border-radius: var(--radius-sm); border: 1px solid \${b.status === 'accepted' ? 'var(--emerald)' : 'var(--border-color)'};">
                        <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
                          <span>\${b.status === 'accepted' ? '🏆 Winner' : (idx === 0 ? '🥇 #1 Lead' : \`🥉 #\${idx+1}\`)}</span>
                          <strong style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">\${escapeHtml(b.vendorName)}</strong>
                          <span style="color: var(--text-muted);">&bull; \${escapeHtml(b.timeline)}</span>
                        </div>
                        <strong style="color: var(--emerald); margin-left: 6px;">\${escapeHtml(b.bidAmount)}</strong>
                      </div>
                    \`).join("")}
                  </div>
                </div>
              \` : \`
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 8px 10px; font-size: 0.72rem; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <span style="color: var(--text-muted);">Assigned Contractor:</span>
                    <strong style="color: var(--text-main); margin-left: 4px;">\${escapeHtml(c.vendorName)}</strong>
                  </div>
                  <span class="badge" style="background: rgba(16, 185, 129, 0.12); color: var(--emerald); font-weight: 700;">Direct Executed Deal</span>
                </div>
              \`}

              <!-- Action Buttons -->
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; padding-top: 6px; border-top: 1px dashed var(--border-color);">
                <button type="button" class="btn-secondary tab-link" data-tab="discussions" data-room-id="exec-boardroom" style="font-size: 0.7rem; padding: 4px 10px;">
                  💬 Discuss in Room
                </button>
                <button type="button" class="btn-secondary btn-toggle-contract-expand" data-contract-id="\${escapeHtml(c.id)}" style="font-size: 0.7rem; padding: 4px 10px;">
                  ▲ Collapse
                </button>
              </div>
            </div>
          \` : ""}
        \`;
        stack.appendChild(card);
      });

      // Update counters
      const countDraft = document.getElementById("count-draft");
      const countReview = document.getElementById("count-review");
      const countActive = document.getElementById("count-active");
      if (countDraft) countDraft.textContent = counts.draft;
      if (countReview) countReview.textContent = counts.review;
      if (countActive) countActive.textContent = counts.active;

      // Table View
      const tbody = document.getElementById("contracts-table-tbody");
      if (tbody) {
        tbody.innerHTML = state.contracts.map(c => {
          const isExpanded = state.expandedContractIds && state.expandedContractIds.has(c.id);
          const matchingRfp = (state.rfps || []).find(r => 
            (c.title && r.title && (c.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 16)) || r.title.toLowerCase().includes(c.title.toLowerCase().slice(0, 16)))) ||
            (r.awardedBidId && c.id.startsWith("c-award")) ||
            (c.vendorName && r.bids && r.bids.some(b => b.vendorName === c.vendorName && b.status === "accepted"))
          );
          const rfpBids = matchingRfp ? (matchingRfp.bids || []).slice() : [];
          rfpBids.forEach(b => {
            b._num = parseFloat(String(b.bidAmount || b.bid_amount || 0).replace(/[^0-9.]/g, '')) || 0;
          });
          rfpBids.sort((a, b) => a._num - b._num);
          const winningBid = rfpBids.find(b => b.status === "accepted" || b.id === matchingRfp?.awardedBidId) || rfpBids[0];

          return \`
            <tr id="contract-tr-\${c.id}" class="\${isExpanded ? 'is-expanded highlight-pulse' : ''}">
              <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <button type="button" class="btn-toggle-table-expand" data-contract-id="\${escapeHtml(c.id)}" style="border: 1px solid var(--border-color); background: var(--bg-surface); border-radius: var(--radius-sm); font-size: 0.68rem; padding: 2px 6px; cursor: pointer; color: var(--primary); font-weight: 700;">
                    \${isExpanded ? '▲' : '▼'}
                  </button>
                  <div>
                    <strong>\${escapeHtml(c.title)}</strong>
                    <div style="font-size: 0.72rem; color: var(--text-muted);">\${escapeHtml(c.sector || 'General Business')}</div>
                  </div>
                </div>
              </td>
              <td>
                <a href="#directory" class="contract-vendor-link" data-open-vendor="\${escapeHtml(c.vendorId)}">\${escapeHtml(c.vendorName)} &rarr;</a>
              </td>
              <td><strong style="color: var(--emerald);">\${escapeHtml(c.value)}</strong></td>
              <td>
                <select class="contract-stage-select" data-contract-id="\${escapeHtml(c.id)}" style="background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 4px 8px; font-size: 0.76rem; font-weight: 700; color: var(--text-main); cursor: pointer;">
                  <option value="draft" \${c.status === 'draft' ? 'selected' : ''}>DRAFT</option>
                  <option value="review" \${c.status === 'review' ? 'selected' : ''}>UNDER REVIEW</option>
                  <option value="active" \${c.status === 'active' ? 'selected' : ''}>ACTIVE</option>
                  <option value="expiring" \${c.status === 'expiring' ? 'selected' : ''}>EXPIRING</option>
                </select>
              </td>
              <td>\${escapeHtml(c.date)}</td>
              <td>
                <div style="display:flex; gap:6px; align-items:center;">
                  <button class="btn-toggle-table-expand" data-contract-id="\${escapeHtml(c.id)}" type="button" style="padding: 4px 8px; font-size: 0.72rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); cursor: pointer; color: var(--primary); font-weight: 700;">
                    \${isExpanded ? 'Hide' : 'Details'}
                  </button>
                  <button class="btn-view-profile tab-link" data-tab="discussions" data-room-id="exec-boardroom" type="button">Discuss &rarr;</button>
                  \${canManageRecords() ? \`<button class="btn-delete-contract" type="button" data-delete-contract-id="\${escapeHtml(c.id)}" title="Delete contract" style="padding: 5px 8px; background: var(--rose-soft); color: var(--rose); border: none; border-radius: var(--radius-sm); cursor: pointer; font-size: 0.72rem; font-weight: 700;">✕</button>\` : ""}
                </div>
              </td>
            </tr>
            \${isExpanded ? \`
              <tr class="contract-table-expanded-row" id="contract-tr-expanded-\${c.id}">
                <td colspan="6">
                  <div style="display: flex; flex-direction: column; gap: 8px;">
                    <div style="font-size: 0.76rem; color: var(--text-muted); line-height: 1.45;">
                      <strong style="color: var(--text-main);">Scope &amp; Deliverables:</strong> \${escapeHtml(c.description || matchingRfp?.description || 'Executed commercial agreement with milestone escrow settlement, dispute resolution protection, and active pipeline tracking.')}
                    </div>
                    \${rfpBids.length > 0 ? \`
                      <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 8px 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                          <span style="font-size: 0.72rem; font-weight: 800; color: var(--emerald);">🏆 Winning Bidder: \${escapeHtml(winningBid?.vendorName || c.vendorName)} (\${escapeHtml(winningBid?.bidAmount || c.value)})</span>
                          <span style="font-size: 0.7rem; color: var(--text-muted);">\${rfpBids.length} Competitive Bids Received So Far</span>
                        </div>
                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                          \${rfpBids.map((b, idx) => \`
                            <span style="font-size: 0.68rem; background: var(--bg-subtle); border: 1px solid var(--border-color); padding: 2px 7px; border-radius: var(--radius-sm);">
                              \${b.status === 'accepted' ? '🏆' : (idx === 0 ? '🥇' : '🥈')} \${escapeHtml(b.vendorName)}: <strong style="color: var(--emerald);">\${escapeHtml(b.bidAmount)}</strong> (\${escapeHtml(b.timeline)})
                            </span>
                          \`).join("")}
                        </div>
                      </div>
                    \` : ""}
                  </div>
                </td>
              </tr>
            \` : ""}
          \`;
        }).join("");
      }
    }

    function formatRfpCountdown(deadlineStr) {
      if (!deadlineStr) return "Open Round";
      const deadlineDate = new Date(deadlineStr);
      if (isNaN(deadlineDate.getTime())) {
        return deadlineStr;
      }
      const now = new Date();
      const diff = deadlineDate.getTime() - now.getTime();
      if (diff <= 0) return "Round Concluded";
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      if (days > 0) {
        return \`\${days}d \${String(hours).padStart(2, '0')}h \${String(minutes).padStart(2, '0')}m \${String(seconds).padStart(2, '0')}s\`;
      }
      return \`\${String(hours).padStart(2, '0')}h \${String(minutes).padStart(2, '0')}m \${String(seconds).padStart(2, '0')}s\`;
    }

    let _countdownInterval = null;
    function startBiddingCountdowns() {
      if (_countdownInterval) clearInterval(_countdownInterval);
      _countdownInterval = setInterval(() => {
        document.querySelectorAll(".bidding-deadline-countdown").forEach(el => {
          const dl = el.dataset.deadline;
          if (dl) el.textContent = formatRfpCountdown(dl);
        });
      }, 1000);
    }

    function renderBidMatrix(rfpId) {
      const rfp = (state.rfps || []).find(r => r.id === rfpId);
      if (!rfp) return;

      const titleEl = document.getElementById("matrix-modal-title");
      const subEl = document.getElementById("matrix-modal-subtitle");
      const bodyEl = document.getElementById("matrix-modal-body");
      if (titleEl) titleEl.textContent = \`Bid Matrix: \${rfp.title}\`;
      if (subEl) subEl.textContent = \`Ceiling: \${rfp.budgetCeiling || rfp.budget_ceiling} • Deadline: \${rfp.deadline} • Sector: \${rfp.sector}\`;

      const rawBids = (rfp.bids || []).slice();
      rawBids.forEach(b => {
        b._num = parseFloat(String(b.bidAmount || b.bid_amount || 0).replace(/[^0-9.]/g, '')) || 0;
      });
      rawBids.sort((a, b) => a._num - b._num);

      if (rawBids.length === 0) {
        bodyEl.innerHTML = \`<div style="text-align: center; padding: 40px; color: var(--text-muted);">No competitive bids submitted yet for this RFP.</div>\`;
        openModal("modal-bid-matrix");
        return;
      }

      const ceiling = parseFloat(String(rfp.budgetCeiling || rfp.budget_ceiling || 0).replace(/[^0-9.]/g, '')) || 0;
      const isAwarded = rfp.status === "awarded";

      bodyEl.innerHTML = \`
        <div style="overflow-x: auto;">
          <table class="contracts-table" style="min-width: 680px; font-size: 0.8rem;">
            <thead>
              <tr>
                <th style="width: 140px;">Evaluation Criteria</th>
                \${rawBids.map((b, i) => {
                  const isLeader = i === 0 && !isAwarded;
                  const isWinner = b.status === "accepted" || (rfp.awardedBidId || rfp.awarded_bid_id) === b.id;
                  return \`
                    <th style="background: \${isWinner ? 'rgba(16, 185, 129, 0.1)' : (isLeader ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-subtle)')}; border-bottom: 2px solid \${isWinner || isLeader ? 'var(--emerald)' : 'var(--border-color)'};">
                      <div style="display: flex; flex-direction: column; gap: 4px;">
                        <span style="font-size: 0.88rem; font-weight: 800; color: var(--text-main);">\${escapeHtml(b.vendorName || b.vendor_name)}</span>
                        \${isWinner ? '<span class="bid-rank-pill pill-winner">🏆 AWARDED WINNER</span>' :
                          (isLeader ? '<span class="bid-rank-pill pill-leader">🥇 #1 LEADING BID</span>' :
                          (i === 1 ? \`<span class="bid-rank-pill pill-contender">🥈 #2 CONTENDER</span>\` :
                          \`<span class="bid-rank-pill pill-outbid">🥉 #\${i+1} OUTBID</span>\`))}
                      </div>
                    </th>
                  \`;
                }).join("")}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="font-weight: 700;">Bid Quote &amp; Price</td>
                \${rawBids.map((b, i) => {
                  const savings = ceiling > b._num ? ceiling - b._num : 0;
                  const pct = ceiling > 0 ? Math.round((savings / ceiling) * 100) : 0;
                  return \`
                    <td>
                      <div style="font-size: 1.1rem; font-weight: 800; color: var(--emerald);">\${escapeHtml(b.bidAmount || b.bid_amount)}</div>
                      <div style="font-size: 0.72rem; color: var(--text-muted);">Saves $\${savings.toLocaleString()} (\${pct}%) vs ceiling</div>
                    </td>
                  \`;
                }).join("")}
              </tr>
              <tr>
                <td style="font-weight: 700;">Delivery SLA &amp; Timeline</td>
                \${rawBids.map(b => \`
                  <td>
                    <strong style="color: var(--text-main);">\${escapeHtml(b.timeline || 'Standard')}</strong>
                    <div style="font-size: 0.72rem; color: var(--teal);">⚡ Guaranteed SLA</div>
                  </td>
                \`).join("")}
              </tr>
              <tr>
                <td style="font-weight: 700;">Proposal Pitch &amp; Strategy</td>
                \${rawBids.map(b => \`
                  <td>
                    <p style="font-size: 0.76rem; color: var(--text-muted); line-height: 1.45; margin: 0;">"\${escapeHtml(b.proposal || '')}"</p>
                  </td>
                \`).join("")}
              </tr>
              <tr>
                <td style="font-weight: 700;">Executive Decision</td>
                \${rawBids.map(b => {
                  const isWinner = b.status === "accepted" || (rfp.awardedBidId || rfp.awarded_bid_id) === b.id;
                  if (isWinner) {
                    return \`<td><span class="bid-rank-pill pill-winner">✓ Active Contract in Pipeline</span></td>\`;
                  }
                  if (isAwarded) {
                    return \`<td><span style="font-size: 0.74rem; color: var(--text-muted);">Round Closed</span></td>\`;
                  }
                  if (canManageRecords()) {
                    return \`
                      <td>
                        <button class="btn-primary btn-award-bid" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" data-bid-id="\${escapeHtml(b.id)}" data-vendor-name="\${escapeHtml(b.vendorName || b.vendor_name)}" data-amount="\${escapeHtml(b.bidAmount || b.bid_amount)}" style="font-size: 0.75rem; padding: 6px 12px; background: var(--emerald); box-shadow: none;">
                          <span>Accept &amp; Award ⚡</span>
                        </button>
                      </td>
                    \`;
                  }
                  return \`<td><span style="font-size: 0.74rem; color: var(--text-muted);">Executive review pending</span></td>\`;
                }).join("")}
              </tr>
            </tbody>
          </table>
        </div>
      \`;
      openModal("modal-bid-matrix");
    }

    /* --- EXPANDABLE BIDDING VIEW WITH REAL-TIME LIVE BIDS & WINNER SPOTLIGHT --- */
    function renderBiddingView() {
      const container = document.getElementById("rfp-cards-list");
      if (!container) return;

      const rfps = state.rfps || [];
      const openRfps = rfps.filter(r => r.status === "open");
      const awardedRfps = rfps.filter(r => r.status === "awarded");
      const totalCeiling = rfps.reduce((sum, r) => sum + (parseFloat(String(r.budgetCeiling || r.budget_ceiling || 0).replace(/[^0-9.]/g, "")) || 0), 0);
      const allBids = rfps.flatMap(r => r.bids || []);

      // Update KPI metrics
      const kpiActive = document.getElementById("kpi-rfp-active");
      if (kpiActive) kpiActive.textContent = openRfps.length;

      const kpiCeiling = document.getElementById("kpi-rfp-ceiling");
      if (kpiCeiling) kpiCeiling.textContent = \`$\${totalCeiling.toLocaleString()}\`;

      const kpiBids = document.getElementById("kpi-rfp-bids");
      if (kpiBids) kpiBids.textContent = allBids.length;

      const kpiAwarded = document.getElementById("kpi-rfp-awarded");
      if (kpiAwarded) kpiAwarded.textContent = awardedRfps.length;

      const badgeRfpCount = document.getElementById("badge-rfp-count");
      if (badgeRfpCount) badgeRfpCount.textContent = openRfps.length;

      if (typeof renderBiddingTicker === "function") renderBiddingTicker();
      startBiddingCountdowns();

      if (!rfps.length) {
        container.innerHTML = \`
          <div style="text-align: center; padding: 48px 20px; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius-xl);">
            <div style="font-size: 2rem; margin-bottom: 8px;">📑</div>
            <h4 style="font-size: 1rem; font-weight: 700; margin-bottom: 6px;">No Active RFPs in Network</h4>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 16px;">Publish a Request for Proposal to invite competitive vendor quotes across the SEN partner ecosystem.</p>
            <button class="btn-primary" type="button" onclick="document.getElementById('btn-create-rfp-modal').click()">Post New RFP</button>
          </div>
        \`;
        return;
      }

      container.innerHTML = rfps.map(rfp => {
        const ceilingStr = rfp.budgetCeiling || rfp.budget_ceiling || "—";
        const ceilingNum = parseFloat(String(ceilingStr).replace(/[^0-9.]/g, "")) || 0;
        const isAwarded = rfp.status === "awarded";
        const rawBids = (rfp.bids || []).slice();

        // Parse numerical amounts & sort ascending (lowest price = leading reverse auction rank)
        rawBids.forEach(b => {
          b._num = parseFloat(String(b.bidAmount || b.bid_amount || 0).replace(/[^0-9.]/g, "")) || 0;
        });
        rawBids.sort((a, b) => a._num - b._num);

        const leadingBid = rawBids[0];
        const runnerUpBid = rawBids[1];
        const winningBid = rawBids.find(b => b.status === "accepted" || b.id === rfp.awardedBidId) || (isAwarded ? leadingBid : null);
        const savingsAmount = leadingBid && ceilingNum > leadingBid._num ? (ceilingNum - leadingBid._num) : 0;
        const savingsPercent = leadingBid && ceilingNum > 0 ? Math.round((savingsAmount / ceilingNum) * 100) : 0;
        const nextUndercutTarget = leadingBid ? Math.max(100, leadingBid._num - (leadingBid._num > 5000 ? 500 : 250)) : Math.round(ceilingNum * 0.95);

        // Check if current authenticated user has an outbid position
        const myBids = rawBids.filter(b => b.vendorId === state.user?.id);
        const myBestBid = myBids[0];
        const isUserOutbid = myBestBid && leadingBid && myBestBid.id !== leadingBid.id && !isAwarded;
        const isUserWinning = myBestBid && leadingBid && myBestBid.id === leadingBid.id;

        const isExpanded = state.expandedRfpIds && state.expandedRfpIds.has(rfp.id);

        const statusBadge = isAwarded
          ? \`<span style="display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 800; background: var(--emerald-soft); color: var(--emerald);">✓ Awarded to Pipeline</span>\`
          : \`<span style="display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 800; background: rgba(217,119,6,0.12); color: var(--amber);">⚡ Open Reverse Auction</span>\`;

        return \`
          <div class="rfp-card \${isExpanded ? 'is-expanded' : ''}" id="rfp-card-\${escapeHtml(rfp.id)}" style="background: var(--bg-surface); border: 1.5px solid \${isExpanded ? 'var(--teal)' : 'var(--border-color)'}; border-radius: var(--radius-xl); padding: 22px; box-shadow: var(--shadow-sm); transition: var(--transition-fast);">
            <!-- Top Header & Badges -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 12px; flex-wrap: wrap;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
                  <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em;">\${escapeHtml(rfp.sector || 'General Scope')}</span>
                  \${statusBadge}
                  <span class="bidding-deadline-countdown" data-deadline="\${escapeHtml(rfp.deadline)}">\${formatRfpCountdown(rfp.deadline)}</span>
                </div>
                <h3 style="font-size: 1.18rem; font-weight: 800; color: var(--text-main); margin: 0 0 6px 0;">\${escapeHtml(rfp.title)}</h3>
                <p style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.5; margin: 0; max-width: 800px;">\${escapeHtml(rfp.description)}</p>
              </div>

              <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px; min-width: 170px;">
                <div style="text-align: right;">
                  <span style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Budget Ceiling</span>
                  <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-main);">\${escapeHtml(ceilingStr)}</div>
                </div>
                \${leadingBid ? \`
                  <div style="text-align: right;">
                    <span style="font-size: 0.68rem; color: var(--emerald); font-weight: 700; text-transform: uppercase;">Current Leading Bid</span>
                    <div style="font-size: 1.2rem; font-weight: 800; color: var(--emerald);">\${escapeHtml(leadingBid.bidAmount || leadingBid.bid_amount)}</div>
                  </div>
                \` : ''}
              </div>
            </div>

            <!-- PROMINENT WINNER / LEADER SPOTLIGHT BANNER -->
            \${isAwarded ? \`
              <div class="bidding-winner-spotlight">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background: var(--emerald); color: #fff; display: grid; place-items: center; font-size: 1.35rem; font-weight: 800; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);">🏆</div>
                  <div>
                    <div style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--emerald); letter-spacing: 0.05em;">Awarded Contract Winner</div>
                    <strong style="font-size: 1.05rem; color: var(--text-main);">\${escapeHtml(winningBid?.vendorName || rfp.awardedVendorName || 'Winning Partner')}</strong>
                    <span style="font-size: 0.72rem; color: var(--text-muted); display: block;">Won competitive reverse auction &bull; Active deal in commercial pipeline</span>
                  </div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 1.35rem; font-weight: 800; color: var(--emerald);">\${escapeHtml(winningBid?.bidAmount || '—')}</div>
                  <div style="font-size: 0.72rem; color: var(--emerald); font-weight: 700;">Saved $\${savingsAmount.toLocaleString()} (\${savingsPercent}%) vs ceiling</div>
                </div>
              </div>
            \` : (leadingBid ? \`
              <div class="bidding-winner-spotlight is-lead">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; border-radius: var(--radius-md); background: linear-gradient(135deg, #d97706, #f59e0b); color: #fff; display: grid; place-items: center; font-size: 1.35rem; font-weight: 800; box-shadow: 0 4px 12px rgba(217, 119, 6, 0.35);">🥇</div>
                  <div>
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--amber); letter-spacing: 0.05em;">Current #1 Winning Bid</span>
                      <span class="badge" style="background: rgba(217, 119, 6, 0.15); color: var(--amber); font-size: 0.65rem; font-weight: 800;">LIVE LEAD</span>
                    </div>
                    <strong style="font-size: 1.05rem; color: var(--text-main);">\${escapeHtml(leadingBid.vendorName || leadingBid.vendor_name)}</strong>
                    \${runnerUpBid ? \`<span style="font-size: 0.72rem; color: var(--text-muted); display: block;">Leads 🥈 \${escapeHtml(runnerUpBid.vendorName || runnerUpBid.vendor_name)} by $\${(runnerUpBid._num - leadingBid._num).toLocaleString()} margin</span>\` : '<span style="font-size: 0.72rem; color: var(--text-muted); display: block;">Benchmark quote established</span>'}
                  </div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 1.35rem; font-weight: 800; color: var(--emerald);">\${escapeHtml(leadingBid.bidAmount || leadingBid.bid_amount)}</div>
                  <div style="font-size: 0.72rem; color: var(--emerald); font-weight: 700;">Lowest Qualified Price (-\${savingsPercent}%)</div>
                </div>
              </div>
            \` : \`
              <div style="background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-lg); padding: 12px 16px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
                <span style="font-size: 0.8rem; color: var(--text-muted);">No bids placed yet — first bidder sets the auction benchmark!</span>
                <span style="font-size: 0.72rem; color: var(--primary); font-weight: 700;">Starting target: $\${nextUndercutTarget.toLocaleString()}</span>
              </div>
            \`)}

            <!-- Summary KPI Bar & Next Target -->
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 10px 14px; margin-bottom: 14px;">
              <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-main);">👥 \${rawBids.length} Bids Received</span>
                \${leadingBid ? \`
                  <span class="bid-savings-pill">⚡ Saved $\${savingsAmount.toLocaleString()} (\${savingsPercent}%) vs Ceiling</span>
                  \${isUserWinning ? '<span class="badge" style="background: var(--emerald-soft); color: var(--emerald); font-weight: 800; font-size: 0.72rem;">🎉 Your bid is currently winning!</span>' : ''}
                \` : ''}
              </div>

              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 0.72rem; color: var(--text-muted);">Next Undercut Target:</span>
                <strong style="font-size: 0.88rem; color: var(--primary);">$\${nextUndercutTarget.toLocaleString()}</strong>
              </div>
            </div>

            <!-- Outbid Notice Alert (if active user was displaced from #1) -->
            \${isUserOutbid ? \`
              <div class="bidding-outbid-alert" style="margin-bottom: 14px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 1.1rem;">⚠️</span>
                  <span><strong>You've been outbid!</strong> \${escapeHtml(leadingBid.vendorName || leadingBid.vendor_name)} submitted a lower offer of \${escapeHtml(leadingBid.bidAmount || leadingBid.bid_amount)}. Counter now to retake #1.</span>
                </div>
                <button class="btn-quick-outbid btn-action-quick-undercut" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" data-target-price="\${nextUndercutTarget}">
                  ⚡ Quick Counter ($\${nextUndercutTarget.toLocaleString()})
                </button>
              </div>
            \` : ''}

            <!-- Main Action Controls Header & Expand Button -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color); padding-top: 14px; margin-top: 6px; flex-wrap: wrap; gap: 10px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <button class="btn-toggle-rfp-expand" data-rfp-id="\${escapeHtml(rfp.id)}" type="button" title="Click to view full details and all live bids">
                  <span>\${isExpanded ? '▲ Collapse Full Details' : \`🔍 View Full Details & Bids (\${rawBids.length} submitted) ▼\`}</span>
                </button>
                <span style="font-size: 0.72rem; color: var(--text-muted);">&bull; Live Reverse Auction</span>
              </div>

              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button class="btn-secondary btn-open-bid-matrix" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" style="font-size: 0.78rem; padding: 6px 12px;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right: 4px; vertical-align: -2px;"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                  <span>Compare Matrix</span>
                </button>

                \${!isAwarded ? \`
                  <button class="btn-quick-outbid btn-action-quick-undercut" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" data-target-price="\${nextUndercutTarget}" title="Instantly submit a competitive undercut quote">
                    <span>⚡ Quick Outbid ($\${nextUndercutTarget.toLocaleString()})</span>
                  </button>

                  <button class="btn-primary btn-open-submit-bid" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" data-rfp-title="\${escapeHtml(rfp.title)}" data-target-price="\${nextUndercutTarget}" data-ceiling="\${ceilingNum}" data-lead-price="\${leadingBid ? leadingBid._num : 0}" style="font-size: 0.78rem; padding: 6px 14px; background: var(--teal); box-shadow: none;">
                    <span>✍️ Custom Bid &amp; Pitch</span>
                  </button>
                \` : \`
                  <button class="btn-secondary tab-link" data-tab="contracts" type="button" onclick="state.contractsViewMode='kanban'; renderContractsView();" style="font-size: 0.78rem; padding: 6px 14px;">
                    <span>View in Active Pipeline &rarr;</span>
                  </button>
                \`}
              </div>
            </div>

            <!-- EXPANDABLE FULL DETAILS & ALL BIDS RECEIVED PANEL -->
            \${isExpanded ? \`
              <div class="rfp-expanded-panel" style="margin-top: 16px; padding-top: 16px; border-top: 1.5px dashed var(--border-color); animation: fadeIn 0.25s ease;">
                <!-- Full Scope Specifications -->
                <div style="background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px; margin-bottom: 14px;">
                  <h4 style="font-size: 0.88rem; font-weight: 800; color: var(--text-main); margin: 0 0 6px 0;">📋 Comprehensive Scope &amp; Technical Specifications</h4>
                  <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.5; margin: 0 0 10px 0;">\${escapeHtml(rfp.description)}</p>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; font-size: 0.74rem;">
                    <div><span style="color: var(--text-muted);">Sector Domain:</span> <strong>\${escapeHtml(rfp.sector || 'General')}</strong></div>
                    <div><span style="color: var(--text-muted);">Budget Ceiling:</span> <strong style="color: var(--amber);">\${escapeHtml(ceilingStr)}</strong></div>
                    <div><span style="color: var(--text-muted);">Submission Deadline:</span> <strong>\${escapeHtml(rfp.deadline)}</strong></div>
                    <div><span style="color: var(--text-muted);">Dispute Protection:</span> <strong style="color: var(--emerald);">Shield Tier 1 Verified</strong></div>
                  </div>
                </div>

                <!-- ALL BID AMOUNTS SO FAR TABLE -->
                <div style="margin-bottom: 16px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <h4 style="font-size: 0.88rem; font-weight: 800; color: var(--text-main); margin: 0;">
                      📊 All Bid Amounts Submitted So Far (\${rawBids.length} quotes)
                    </h4>
                    <span style="font-size: 0.72rem; color: var(--text-muted);">Ranked by reverse auction quote</span>
                  </div>

                  \${rawBids.length > 0 ? \`
                    <div style="overflow-x: auto;">
                      <table class="bids-live-table">
                        <thead>
                          <tr>
                            <th>Rank</th>
                            <th>Bidder / Organization</th>
                            <th>Quote Amount</th>
                            <th>Savings vs Ceiling</th>
                            <th>Guaranteed SLA</th>
                            <th>Proposal Pitch</th>
                            <th>Executive Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          \${rawBids.map((b, idx) => {
                            const rank = idx + 1;
                            const isWinner = b.status === "accepted" || (rfp.awardedBidId || rfp.awarded_bid_id) === b.id;
                            const isLeader = rank === 1 && !isAwarded;
                            const isContender = rank === 2 && !isAwarded;
                            const rowClass = isWinner ? 'row-winner' : (isLeader ? 'row-leader' : '');

                            let rankBadge = '';
                            if (isWinner) {
                              rankBadge = '<span class="bid-rank-pill pill-winner">🏆 AWARDED WINNER</span>';
                            } else if (isLeader) {
                              rankBadge = '<span class="bid-rank-pill pill-leader">🥇 #1 CURRENT LEAD</span>';
                            } else if (isContender) {
                              rankBadge = \`<span class="bid-rank-pill pill-contender">🥈 #2 CONTENDER</span>\`;
                            } else {
                              rankBadge = \`<span class="bid-rank-pill pill-outbid">🥉 #\${rank} OUTBID</span>\`;
                            }

                            const bidSavings = ceilingNum > b._num ? (ceilingNum - b._num) : 0;
                            const bidSavingsPct = ceilingNum > 0 ? Math.round((bidSavings / ceilingNum) * 100) : 0;

                            return \`
                              <tr class="\${rowClass}">
                                <td>\${rankBadge}</td>
                                <td>
                                  <div style="display: flex; align-items: center; gap: 8px;">
                                    <div class="user-avatar" style="width: 28px; height: 28px; font-size: 0.7rem; background: var(--teal); color: #fff; flex-shrink: 0;">\${escapeHtml((b.vendorName || 'VP').slice(0, 2).toUpperCase())}</div>
                                    <div>
                                      <strong style="color: var(--text-main); display: block;">\${escapeHtml(b.vendorName || b.vendor_name)}</strong>
                                      <span style="font-size: 0.68rem; color: var(--text-muted);">Verified Commercial Partner</span>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <strong style="font-size: 1.05rem; color: var(--emerald);">\${escapeHtml(b.bidAmount || b.bid_amount)}</strong>
                                </td>
                                <td>
                                  <span style="color: var(--emerald); font-weight: 700;">Saved $\${bidSavings.toLocaleString()}</span>
                                  <span style="font-size: 0.68rem; color: var(--text-muted); display: block;">(-\${bidSavingsPct}% vs ceiling)</span>
                                </td>
                                <td>
                                  <strong>\${escapeHtml(b.timeline || 'Fast-track')}</strong>
                                </td>
                                <td>
                                  <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0; max-width: 260px;">"\${escapeHtml(b.proposal || '')}"</p>
                                </td>
                                <td>
                                  \${isWinner ? \`
                                    <span class="badge" style="background: var(--emerald-soft); color: var(--emerald); font-weight: 800; font-size: 0.7rem;">Contract Executed</span>
                                  \` : (!isAwarded && canManageRecords() ? \`
                                    <button class="btn-primary btn-award-bid" type="button" data-rfp-id="\${escapeHtml(rfp.id)}" data-bid-id="\${escapeHtml(b.id)}" data-vendor-name="\${escapeHtml(b.vendorName || b.vendor_name)}" data-amount="\${escapeHtml(b.bidAmount || b.bid_amount)}" style="font-size: 0.72rem; padding: 5px 10px; background: var(--emerald); box-shadow: none;">
                                      <span>Award Contract ⚡</span>
                                    </button>
                                  \` : \`
                                    <span style="font-size: 0.7rem; color: var(--text-muted);">Active in Pool</span>
                                  \`)}
                                </td>
                              </tr>
                            \`;
                          }).join("")}
                        </tbody>
                      </table>
                    </div>
                  \` : \`
                    <div style="padding: 18px; text-align: center; color: var(--text-muted); background: var(--bg-subtle); border: 1px dashed var(--border-color); border-radius: var(--radius-md); font-size: 0.8rem;">
                      No bids submitted yet for this RFP. Submit the benchmark quote below!
                    </div>
                  \`}
                </div>

                <!-- INLINE QUICK BIDDING CONSOLE -->
                \${!isAwarded ? \`
                  <div style="background: var(--bg-surface); border: 1.5px solid var(--primary-soft); border-radius: var(--radius-lg); padding: 16px; margin-bottom: 10px;">
                    <h4 style="font-size: 0.88rem; font-weight: 800; color: var(--text-main); margin: 0 0 10px 0;">
                      ⚡ Submit Instant Live Counter-Bid
                    </h4>
                    <form class="form-inline-bid" data-rfp-id="\${escapeHtml(rfp.id)}" style="display: flex; flex-direction: column; gap: 10px;">
                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                        <div>
                          <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 3px;">Proposed Quote ($) *</label>
                          <input type="number" class="form-control inline-bid-amount" placeholder="e.g. \${nextUndercutTarget}" value="\${nextUndercutTarget}" min="100" required style="height: 36px; font-size: 0.82rem; font-weight: 700;" />
                        </div>
                        <div>
                          <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 3px;">Delivery SLA Timeline *</label>
                          <input type="text" class="form-control inline-bid-timeline" placeholder="e.g. 14 Days Fast-track" value="14 Days Fast-track" required style="height: 36px; font-size: 0.82rem;" />
                        </div>
                        <div>
                          <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 3px;">Bidding Organization *</label>
                          <input type="text" class="form-control inline-bid-vendor" placeholder="Your Vendor Name" value="\${escapeHtml(state.user?.name || 'SEN Partner')}" required style="height: 36px; font-size: 0.82rem;" />
                        </div>
                      </div>
                      <div>
                        <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 3px;">Proposal Pitch &amp; Milestone Terms *</label>
                        <input type="text" class="form-control inline-bid-pitch" placeholder="Outline delivery guarantees, milestone cadence, and pricing justification..." value="Turnkey SLA delivery guaranteed with standard milestone verification." required style="height: 36px; font-size: 0.82rem;" />
                      </div>
                      <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px;">
                        <button type="submit" class="btn-primary" style="background: var(--teal); padding: 7px 16px; font-size: 0.78rem;">
                          <span>Submit Live Bid Now ⚡</span>
                        </button>
                      </div>
                    </form>
                  </div>
                \` : ''}

                <!-- Collapse Button at bottom of expanded panel -->
                <div style="display: flex; justify-content: center; margin-top: 8px;">
                  <button type="button" class="btn-toggle-rfp-expand" data-rfp-id="\${escapeHtml(rfp.id)}" style="font-size: 0.74rem;">
                    <span>▲ Collapse Full Details</span>
                  </button>
                </div>
              </div>
            \` : ""}
          </div>
        \`;
      }).join("");

      // Bind dynamic handlers for RFP card expansion and inline bidding
      bindBiddingExpandHandlers();
    }

    function bindBiddingExpandHandlers() {
      // Toggle expansion buttons
      document.querySelectorAll(".btn-toggle-rfp-expand").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const rfpId = btn.dataset.rfpId;
          if (!rfpId) return;
          if (state.expandedRfpIds.has(rfpId)) {
            state.expandedRfpIds.delete(rfpId);
          } else {
            state.expandedRfpIds.add(rfpId);
          }
          renderBiddingView();
        };
      });

      // Inline bid form submissions
      document.querySelectorAll(".form-inline-bid").forEach(form => {
        form.onsubmit = async (e) => {
          e.preventDefault();
          if (!requireSignedIn()) return;
          const rfpId = form.dataset.rfpId;
          const amount = parseFloat(form.querySelector(".inline-bid-amount").value);
          const timeline = form.querySelector(".inline-bid-timeline").value.trim();
          const vendorName = form.querySelector(".inline-bid-vendor").value.trim() || state.user?.name;
          const proposal = form.querySelector(".inline-bid-pitch").value.trim();

          if (!amount || !timeline || !proposal) {
            showToast("Please provide amount, timeline, and proposal pitch", "error");
            return;
          }

          try {
            await api.submitBid(rfpId, {
              vendorName,
              bidAmount: \`$\${amount.toLocaleString()}\`,
              timeline,
              proposal
            });
            showToast(\`⚡ Live bid of $\${amount.toLocaleString()} submitted successfully!\`, "success");
            if (typeof SenAudio !== "undefined") SenAudio.milestoneAchieved();
          } catch (err) {
            showToast(err.message || "Failed to submit live bid", "error");
          }
        };
      });
    }`;

// Find target section to replace in index.html
const startIdx = html.indexOf('function renderContractsView() {');
const endIdx = html.indexOf('function highlightContract(contractId) {');

if (startIdx !== -1 && endIdx !== -1) {
  html = html.slice(0, startIdx) + newContractsAndBiddingCode + '\n\n    ' + html.slice(endIdx);
  console.log('[✓] Replaced renderContractsView and renderBiddingView with full expandable & live bidding suites');
} else {
  console.error('[✗] Could not find start or end index for renderContractsView');
  process.exit(1);
}

// Also add click listeners for contract card expand buttons in table view & kanban
const switchViewAddition = `      if (viewName === "contracts") {
        if (!state._contractsLivePoll) {
          state._contractsLivePoll = setInterval(() => {
            if (state.activeView === "contracts") {
              Promise.all([
                fetch("/api/rfps", { headers: apiHeaders() }).then(r => r.ok ? r.json() : []),
                fetch("/api/contracts", { headers: apiHeaders() }).then(r => r.ok ? r.json() : [])
              ]).then(([rfps, contracts]) => {
                let changed = false;
                if (rfps && rfps.length && JSON.stringify(rfps) !== JSON.stringify(state.rfps)) {
                  state.rfps = rfps;
                  changed = true;
                }
                if (contracts && contracts.length && JSON.stringify(contracts) !== JSON.stringify(state.contracts)) {
                  state.contracts = contracts;
                  changed = true;
                }
                if (changed) {
                  if (state.contractsViewMode === "bidding") renderBiddingView();
                  else renderContractsView();
                }
              }).catch(() => {});
            }
          }, 4000);
        }
      } else {
        if (state._contractsLivePoll) {
          clearInterval(state._contractsLivePoll);
          state._contractsLivePoll = null;
        }
      }`;

if (!html.includes('state._contractsLivePoll')) {
  html = html.replace(
    'if (viewName === "contracts") renderContractsView();',
    `if (viewName === "contracts") renderContractsView();\n${switchViewAddition}`
  );
  console.log('[✓] Injected 4-second background live sync poll for contracts & bidding section');
}

// Global click event delegation for contract expansion toggles
const expandDelegation = `
      // Contract Card & Table Row Expansion Toggles
      document.addEventListener("click", (e) => {
        const btnToggleContract = e.target.closest(".btn-toggle-contract-expand, .btn-toggle-table-expand");
        if (btnToggleContract) {
          e.stopPropagation();
          const cId = btnToggleContract.dataset.contractId;
          if (cId) {
            if (state.expandedContractIds.has(cId)) {
              state.expandedContractIds.delete(cId);
            } else {
              state.expandedContractIds.add(cId);
            }
            renderContractsView();
          }
        }
      });
`;

if (!html.includes('btn-toggle-contract-expand')) {
  html = html.replace('// 31. Modal Triggers', expandDelegation + '\n      // 31. Modal Triggers');
  console.log('[✓] Added click delegation for contract expansion toggles');
}

// Write to index.html
fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully wrote index.html! File size:', html.length);

// Validate JS syntax
const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  const code = match[1];
  if (!code.trim()) continue;
  try {
    new vm.Script(code);
    console.log(`  ✓ Script block ${count} passed compilation (${code.length} bytes)`);
  } catch(err) {
    console.error(`  ✗ Script block ${count} syntax error:`, err.message);
    process.exit(1);
  }
}

console.log('>>> ALL SYNTAX CHECKS PASSED WITH 100% HEALTH! <<<');
