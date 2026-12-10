// scripts/patch_contracts_and_bidding.js
const fs = require('fs');
const vm = require('vm');

console.log('=== PATCHING CONTRACTS & BIDDING SECTION ===');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Update WebSocket init to connect for guests as well
const oldWsInit = `    function initAppWebSocket() {
      if (!state.authToken || !state.isAuthenticated) return;
      if (_ws && (_ws.readyState === WebSocket.OPEN || _ws.readyState === WebSocket.CONNECTING)) {
        if (_ws.readyState === WebSocket.OPEN && state.activeCommunityId && _wsRoomId !== state.activeCommunityId) {
          _wsRoomId = state.activeCommunityId;
          try { _ws.send(JSON.stringify({ type: "join", roomId: _wsRoomId })); } catch(e) {}
        }
        return;
      }

      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      fetch("/api/auth/ws-ticket", { method: "POST", headers: apiHeaders() })
        .then(async response => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Could not start secure connection");
          if (!state.isAuthenticated) return;

          _ws = new WebSocket(\`\${proto}//\${location.host}?ticket=\${encodeURIComponent(data.ticket)}\`);`;

const newWsInit = `    function initAppWebSocket() {
      if (_ws && (_ws.readyState === WebSocket.OPEN || _ws.readyState === WebSocket.CONNECTING)) {
        if (_ws.readyState === WebSocket.OPEN && state.activeCommunityId && _wsRoomId !== state.activeCommunityId) {
          _wsRoomId = state.activeCommunityId;
          try { _ws.send(JSON.stringify({ type: "join", roomId: _wsRoomId })); } catch(e) {}
        }
        return;
      }

      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      fetch("/api/auth/ws-ticket", { method: "POST", headers: apiHeaders() })
        .then(async response => {
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Could not start secure connection");

          _ws = new WebSocket(\`\${proto}//\${location.host}?ticket=\${encodeURIComponent(data.ticket)}\`);`;

if (html.includes(oldWsInit)) {
  html = html.replace(oldWsInit, newWsInit);
  console.log('1. [✓] Updated initAppWebSocket to support live bids streaming for all users');
} else {
  console.warn('1. [!] oldWsInit not found directly');
}

// 2. Update WebSocket reconnect timer to always reconnect
html = html.replace(
  'if (state.isAuthenticated && state.authToken) initAppWebSocket();',
  'initAppWebSocket();'
);
html = html.replace(
  'if (state.isAuthenticated && state.authToken) initAppWebSocket();',
  'initAppWebSocket();'
);

// 3. Update handleIncomingWebSocketMessage for real-time bid updates
const oldBidPlacedHandler = `          if (state.activeView === "contracts" && state.contractsViewMode === "bidding") {
            renderBiddingView();
            highlightRfpCard(packet.rfpId);
          }`;

const newBidPlacedHandler = `          if (state.activeView === "contracts") {
            if (state.contractsViewMode === "bidding") {
              renderBiddingView();
              highlightRfpCard(packet.rfpId);
            } else {
              renderContractsView();
            }
          }`;

if (html.includes(oldBidPlacedHandler)) {
  html = html.replace(oldBidPlacedHandler, newBidPlacedHandler);
  console.log('2. [✓] Enhanced bid_placed handler to update both Bidding and Kanban/Table views in real-time');
}

// 4. Update rfp_awarded handler
const oldRfpAwardedEnd = `        if (packet.contract) {
          const exists = (state.contracts || []).some(c => c.id === packet.contract.id);
          if (!exists) {
            state.contracts.unshift(packet.contract);
          }
        }`;

const newRfpAwardedEnd = `        if (packet.contract) {
          const exists = (state.contracts || []).some(c => c.id === packet.contract.id);
          if (!exists) {
            state.contracts.unshift(packet.contract);
          }
        }
        if (state.activeView === "contracts") {
          if (state.contractsViewMode === "bidding") {
            renderBiddingView();
          } else {
            renderContractsView();
          }
        }`;

if (html.includes(oldRfpAwardedEnd)) {
  html = html.replace(oldRfpAwardedEnd, newRfpAwardedEnd);
  console.log('3. [✓] Enhanced rfp_awarded handler to re-render views on live award');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated (phase 2)!');
