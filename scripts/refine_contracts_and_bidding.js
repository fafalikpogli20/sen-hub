const fs = require('fs');
const vm = require('vm');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Ensure renderContractsView includes the subtab switching logic at the top
const targetRenderContracts = 'function renderContractsView() {\n      const stages = ["draft", "review", "active", "expiring"];';

const subtabSwitchCode = `function renderContractsView() {
      // Subtab container switching (Kanban vs Table vs Bidding & RFPs)
      const kanbanContainer = document.getElementById("contracts-kanban-container");
      const tableContainer = document.getElementById("contracts-table-container");
      const biddingContainer = document.getElementById("contracts-bidding-container");
      const btnKanban = document.getElementById("c-view-btn-kanban");
      const btnTable = document.getElementById("c-view-btn-table");
      const btnBidding = document.getElementById("c-view-btn-bidding");
      const btnCreateContract = document.getElementById("btn-create-contract-modal");
      const btnCreateRfp = document.getElementById("btn-create-rfp-modal");

      const mode = state.contractsViewMode || "kanban";
      if (btnKanban) btnKanban.classList.toggle("active", mode === "kanban");
      if (btnTable) btnTable.classList.toggle("active", mode === "table");
      if (btnBidding) btnBidding.classList.toggle("active", mode === "bidding");

      if (kanbanContainer) kanbanContainer.style.display = mode === "kanban" ? "grid" : "none";
      if (tableContainer) tableContainer.style.display = mode === "table" ? "block" : "none";
      if (biddingContainer) biddingContainer.style.display = mode === "bidding" ? "block" : "none";

      if (btnCreateContract) btnCreateContract.style.display = mode === "bidding" ? "none" : "inline-flex";
      if (btnCreateRfp) btnCreateRfp.style.display = mode === "bidding" ? "inline-flex" : "none";

      if (mode === "bidding") {
        renderBiddingView();
        return;
      }

      const stages = ["draft", "review", "active", "expiring"];`;

if (html.includes(targetRenderContracts)) {
  html = html.replace(targetRenderContracts, subtabSwitchCode);
  console.log('[✓] Updated renderContractsView with complete container switching');
} else {
  console.warn('[!] Could not find targetRenderContracts');
}

// 2. Fix the card click handler exclusion to permit .btn-toggle-contract-expand
const oldCardClick = `if (e.target.closest("select, button, a, input, textarea, .card-stage-mover, .btn-delete-contract, [data-open-vendor]")) {
            return;
          }`;

const newCardClick = `if (e.target.closest("select, button:not(.btn-toggle-contract-expand), a, input, textarea, .card-stage-mover, .btn-delete-contract, [data-open-vendor]")) {
            return;
          }`;

if (html.includes(oldCardClick)) {
  html = html.replace(oldCardClick, newCardClick);
  console.log('[✓] Updated contract card click handler to allow expand button');
} else {
  console.warn('[!] Could not find oldCardClick');
}

// 3. Add table row click listeners in tbody rendering
const oldTableReturn = 'return `\n            <tr id="contract-tr-${c.id}" class="${isExpanded ? \'is-expanded highlight-pulse\' : \'\'}">';
const newTableReturn = 'return `\n            <tr id="contract-tr-${c.id}" class="contract-table-clickable-row ${isExpanded ? \'is-expanded highlight-pulse\' : \'\'}" data-contract-id="${escapeHtml(c.id)}" style="cursor: pointer;">';

if (html.includes(oldTableReturn)) {
  html = html.replace(oldTableReturn, newTableReturn);
  console.log('[✓] Added contract-table-clickable-row class');
} else {
  console.warn('[!] Could not find oldTableReturn');
}

// 4. In bindBiddingExpandHandlers or global click delegation, add table row & card delegation
const targetBindExpand = 'function bindBiddingExpandHandlers() {';
const globalDelegationCode = `// Global click delegation for contracts & bidding expansion
    document.addEventListener("click", (e) => {
      // 1. Contract expand pill / button
      const btnToggleContract = e.target.closest(".btn-toggle-contract-expand, .btn-toggle-table-expand");
      if (btnToggleContract) {
        e.stopPropagation();
        const cId = btnToggleContract.dataset.contractId;
        if (cId) {
          if (state.expandedContractIds.has(cId)) state.expandedContractIds.delete(cId);
          else state.expandedContractIds.add(cId);
          renderContractsView();
          return;
        }
      }

      // 2. Contract table row click to expand
      const tableRow = e.target.closest("tr.contract-table-clickable-row");
      if (tableRow && !e.target.closest("select, button, a, input, textarea, [data-open-vendor], .btn-delete-contract")) {
        const cId = tableRow.dataset.contractId;
        if (cId) {
          if (state.expandedContractIds.has(cId)) state.expandedContractIds.delete(cId);
          else state.expandedContractIds.add(cId);
          renderContractsView();
          return;
        }
      }
    });

    function bindBiddingExpandHandlers() {`;

if (html.includes(targetBindExpand) && !html.includes('contract-table-clickable-row')) {
  html = html.replace(targetBindExpand, globalDelegationCode);
  console.log('[✓] Injected global click delegation for contract expansion');
} else if (html.includes(targetBindExpand)) {
  html = html.replace(targetBindExpand, globalDelegationCode);
  console.log('[✓] Injected global click delegation for contract expansion (second branch)');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully refined index.html! File size:', html.length);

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
console.log('>>> ALL REFINEMENT CHECKS PASSED <<<');
