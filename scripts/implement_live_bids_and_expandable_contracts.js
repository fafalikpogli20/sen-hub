// scripts/implement_live_bids_and_expandable_contracts.js
const fs = require('fs');
const vm = require('vm');

console.log('=== IMPLEMENT LIVE BIDS & EXPANDABLE CONTRACTS ===');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Add CSS styles before </style>
const cssToInject = `
    /* ==========================================================================
       EXPANDABLE CONTRACTS & LIVE BIDDING SUITE STYLES
       ========================================================================== */
    .contract-card {
      cursor: pointer;
      position: relative;
    }
    .contract-card.is-expanded {
      border-color: var(--primary);
      box-shadow: 0 8px 24px -4px rgba(15, 118, 110, 0.2);
      background: var(--bg-surface);
    }
    .contract-expand-pill {
      font-size: 0.68rem;
      font-weight: 700;
      color: var(--primary);
      background: var(--primary-soft);
      padding: 2px 7px;
      border-radius: var(--radius-full);
      display: inline-flex;
      align-items: center;
      gap: 3px;
      border: 1px solid rgba(15, 118, 110, 0.2);
    }
    .contract-expanded-panel {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px dashed var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 10px;
      animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .contract-table-expanded-row > td {
      background: var(--bg-subtle) !important;
      padding: 14px 20px !important;
      border-bottom: 2px solid var(--primary-soft) !important;
    }
    
    /* RFP Card Expandable Details */
    .rfp-card {
      position: relative;
    }
    .rfp-card.is-expanded {
      border-color: var(--teal) !important;
      box-shadow: 0 10px 30px -5px rgba(15, 118, 110, 0.15) !important;
    }
    .btn-toggle-rfp-expand {
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      font-size: 0.76rem;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: var(--radius-md);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: var(--transition-fast);
    }
    .btn-toggle-rfp-expand:hover {
      background: var(--primary-soft);
      color: var(--primary);
      border-color: var(--primary-light);
    }
    
    /* Winning User Spotlight Banner */
    .bidding-winner-spotlight {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(15, 118, 110, 0.08) 100%);
      border: 1.5px solid var(--emerald);
      border-radius: var(--radius-lg);
      padding: 14px 18px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      box-shadow: 0 4px 16px rgba(16, 185, 129, 0.12);
    }
    .bidding-winner-spotlight.is-lead {
      background: linear-gradient(135deg, rgba(217, 119, 6, 0.12) 0%, rgba(245, 158, 11, 0.06) 100%);
      border-color: var(--amber);
      box-shadow: 0 4px 16px rgba(217, 119, 6, 0.12);
    }

    /* Live Bids Table */
    .bids-live-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 0.78rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      overflow: hidden;
      margin-top: 10px;
    }
    .bids-live-table th {
      background: var(--bg-subtle);
      color: var(--text-muted);
      font-weight: 800;
      text-transform: uppercase;
      font-size: 0.68rem;
      letter-spacing: 0.04em;
      padding: 9px 12px;
      border-bottom: 1px solid var(--border-color);
      text-align: left;
    }
    .bids-live-table td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--border-color);
      vertical-align: middle;
    }
    .bids-live-table tr:last-child td {
      border-bottom: none;
    }
    .bids-live-table tr.row-winner {
      background: rgba(16, 185, 129, 0.07);
    }
    .bids-live-table tr.row-leader {
      background: rgba(217, 119, 6, 0.06);
    }
    .bids-live-table tr:hover {
      background: var(--bg-subtle);
    }

    /* Live Flash Animation on incoming bid */
    .bid-live-flash {
      animation: bidFlash 1.6s cubic-bezier(0.16, 1, 0.3, 1) 2;
    }
    @keyframes bidFlash {
      0%, 100% { outline: 2px solid transparent; }
      50% { outline: 3px solid var(--emerald); box-shadow: 0 0 20px rgba(16, 185, 129, 0.4); }
    }
`;

// Inject CSS before </style>
if (!html.includes('EXPANDABLE CONTRACTS & LIVE BIDDING SUITE STYLES')) {
  html = html.replace('</style>', cssToInject + '\n  </style>');
  console.log('1. [✓] Injected Expandable Contracts & Live Bidding CSS');
} else {
  console.log('1. [i] CSS already injected');
}

// 2. Add state.expandedContractIds & state.expandedRfpIds to state definition
const stateTarget = 'contractsViewMode: "kanban",';
const stateReplacement = `contractsViewMode: "kanban",
      expandedContractIds: new Set(),
      expandedRfpIds: new Set(),`;

if (html.includes(stateTarget) && !html.includes('expandedContractIds:')) {
  html = html.replace(stateTarget, stateReplacement);
  console.log('2. [✓] Added expandedContractIds and expandedRfpIds to state');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated (phase 1)!');
