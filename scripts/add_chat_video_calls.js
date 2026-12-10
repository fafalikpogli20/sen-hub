// scripts/add_chat_video_calls.js
// Adds a native WebRTC Video & Voice Call module directly into Discussions & Chat (#view-discussions)
// with multi-peer video grid, screen sharing, mute/camera toggles, floating reactions,
// in-call room chat drawer, active-call banner, and minimizable mini-bar.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="sen-call-overlay"')) {
  console.log('In-chat Video Call module already installed — skipping.');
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
// 1. CSS STYLES FOR IN-CHAT VIDEO CALL MODULE
// ============================================================================
const callCss = `
    /* =========================================================================
       SEN IN-CHAT WEBRTC VIDEO & VOICE CALL MODULE
       ========================================================================= */
    .chat-active-call-banner {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin: 10px 20px 0;
      padding: 11px 16px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(15, 118, 110, 0.18));
      border: 1.5px solid rgba(16, 185, 129, 0.45);
    }
    .sen-call-overlay {
      position: fixed;
      inset: 0;
      z-index: 99980;
      background: #070b14;
      color: #ffffff;
      display: none;
      flex-direction: column;
      overflow: hidden;
    }
    .sen-call-overlay.open {
      display: flex;
    }
    .sen-call-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: rgba(15, 23, 42, 0.92);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      flex-wrap: wrap;
    }
    .sen-call-stage {
      flex: 1;
      display: flex;
      min-height: 0;
      position: relative;
      overflow: hidden;
    }
    .sen-call-video-grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 14px;
      padding: 16px;
      align-content: center;
      justify-items: stretch;
      overflow-y: auto;
      position: relative;
    }
    .sen-call-tile {
      position: relative;
      background: linear-gradient(135deg, #0f172a, #1e293b);
      border: 1.5px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      overflow: hidden;
      aspect-ratio: 16 / 10;
      min-height: 210px;
      display: grid;
      place-items: center;
      box-shadow: 0 14px 30px rgba(0, 0, 0, 0.35);
    }
    .sen-call-tile.is-speaking {
      border-color: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.3);
    }
    .sen-call-tile video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      background: #020617;
    }
    .sen-call-tile.is-local video {
      transform: scaleX(-1);
    }
    .sen-call-tile.is-screen video {
      transform: none;
      object-fit: contain;
    }
    .sen-call-avatar-fallback {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: radial-gradient(circle at center, #1e293b 0%, #0b1324 100%);
    }
    .sen-call-avatar-circle {
      width: 78px;
      height: 78px;
      border-radius: 50%;
      background: linear-gradient(135deg, #0f766e, #4f46e5);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-size: 1.65rem;
      font-weight: 900;
      box-shadow: 0 10px 24px rgba(15, 118, 110, 0.35);
    }
    .sen-call-tile-footer {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      pointer-events: none;
    }
    .sen-call-name-pill {
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(8px);
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .sen-call-hand-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(245, 158, 11, 0.94);
      color: #000000;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 900;
    }
    .sen-call-chat-drawer {
      width: 330px;
      max-width: 90vw;
      background: #0f172a;
      border-left: 1px solid rgba(255, 255, 255, 0.12);
      display: none;
      flex-direction: column;
    }
    .sen-call-chat-drawer.open {
      display: flex;
    }
    .sen-call-controls-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
      padding: 14px 18px;
      background: rgba(15, 23, 42, 0.96);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .sen-call-ctrl-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 10px 16px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .sen-call-ctrl-btn:hover {
      background: rgba(255, 255, 255, 0.18);
      transform: translateY(-1px);
    }
    .sen-call-ctrl-btn.is-off {
      background: rgba(225, 29, 72, 0.25);
      border-color: rgba(244, 63, 94, 0.55);
      color: #fda4af;
    }
    .sen-call-ctrl-btn.is-active {
      background: rgba(16, 185, 129, 0.26);
      border-color: rgba(52, 211, 153, 0.55);
      color: #6ee7b7;
    }
    .sen-call-ctrl-btn.is-hangup {
      background: #e11d48;
      border-color: #e11d48;
      color: #ffffff;
      font-weight: 800;
      padding: 10px 22px;
    }
    .sen-call-ctrl-btn.is-hangup:hover {
      background: #be123c;
    }
    .sen-call-reactions-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 5;
    }
    .sen-call-float-emoji {
      position: absolute;
      bottom: 24px;
      font-size: 2rem;
      animation: senCallFloatUp 2.4s ease-out forwards;
      text-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
    }
    @keyframes senCallFloatUp {
      0% { transform: translateY(0) scale(0.8); opacity: 1; }
      100% { transform: translateY(-240px) scale(1.35); opacity: 0; }
    }
    .sen-call-mini-dock {
      position: fixed;
      right: 20px;
      bottom: 24px;
      z-index: 99975;
      display: none;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 16px;
      background: linear-gradient(135deg, #0b1324, #0f766e);
      color: #ffffff;
      border: 1px solid rgba(52, 211, 153, 0.45);
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
    }
    .sen-call-mini-dock.open {
      display: flex;
    }
    @media (max-width: 720px) {
      .sen-call-video-grid { grid-template-columns: 1fr; padding: 10px; }
      .sen-call-chat-drawer { position: absolute; right: 0; top: 0; bottom: 0; z-index: 10; }
      .sen-call-ctrl-btn { padding: 9px 12px; font-size: 0.74rem; }
    }
`;

html = replaceOnce(html, '</style>', callCss + '\n  </style>', 'In-chat Video Call CSS');

// ============================================================================
// 2. ADD VIDEO CALL & VOICE CALL BUTTONS + ACTIVE CALL BANNER TO #view-discussions
// ============================================================================
const chatScheduleBtnAnchor = `                    <button class="btn-secondary" id="btn-chat-schedule-meeting" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; font-size: 0.78rem; font-weight: 800; border-radius: var(--radius-full); background: rgba(2, 132, 199, 0.12); border: 1.5px solid rgba(2, 132, 199, 0.4); color: #0284c7; cursor: pointer; transition: all 0.2s ease;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                      <span>Schedule Meeting 📅</span>
                    </button>`;

const chatVideoButtonsReplacement = `                    <button class="btn-primary" id="btn-chat-start-video-call" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; font-size: 0.78rem; font-weight: 800; border-radius: var(--radius-full); background: linear-gradient(135deg, #10b981, #0f766e); border: none; color: #ffffff; cursor: pointer; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);" title="Start or join a live video call in this room">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="23 7 16 12 23 17 23 7"/><rect width="15" height="14" x="1" y="5" rx="2" ry="2"/></svg>
                      <span>Video Call</span>
                    </button>
                    <button class="btn-secondary" id="btn-chat-start-audio-call" type="button" style="display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px; font-size: 0.76rem; font-weight: 800; border-radius: var(--radius-full); border-color: rgba(16, 185, 129, 0.4); color: #059669; cursor: pointer;" title="Start or join an audio-only call">
                      <span>🎙️ Voice</span>
                    </button>
` + chatScheduleBtnAnchor;

html = replaceOnce(html, chatScheduleBtnAnchor, chatVideoButtonsReplacement, 'Chat header Video & Voice Call buttons');

// Insert Active Call Banner right before chat-messages-stream
const msgStreamAnchor = `                <div class="chat-messages-scroll" id="chat-messages-stream">`;
const activeCallBannerHtml = `                <!-- Live Video Call Active Banner (Shown when a call is running in this room) -->
                <div class="chat-active-call-banner" id="chat-active-call-banner" role="region" aria-label="Active Video Call">
                  <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                    <span class="chat-live-dot"></span>
                    <div style="min-width: 0;">
                      <strong id="chat-active-call-title" style="font-size: 0.84rem; color: var(--text-main); display: block;">📹 Live Video Call in Progress</strong>
                      <span id="chat-active-call-members" style="font-size: 0.74rem; color: var(--text-muted);">Participants connected</span>
                    </div>
                  </div>
                  <button type="button" class="btn-primary" id="btn-chat-join-active-call" style="background: linear-gradient(135deg, #10b981, #0f766e); border: none; font-size: 0.78rem; padding: 7px 14px; font-weight: 800;">🎥 Join Live Call</button>
                </div>

` + msgStreamAnchor;

html = replaceOnce(html, msgStreamAnchor, activeCallBannerHtml, 'Active Call Banner in Discussions');

// ============================================================================
// 3. ADD FULL-SCREEN VIDEO CALL OVERLAY + FLOATING MINI-DOCK (Before </body>)
// ============================================================================
const callOverlayHtml = `
  <!-- SEN Live Room Video Call Overlay -->
  <div class="sen-call-overlay" id="sen-call-overlay" role="dialog" aria-label="SEN Live Video Call">
    <div class="sen-call-topbar">
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <span class="chat-live-pill" style="background: rgba(16, 185, 129, 0.24); color: #6ee7b7;">
          <span class="chat-live-dot"></span>
          <span>LIVE CALL</span>
        </span>
        <div>
          <strong id="sen-call-room-title" style="font-size: 0.98rem; display: block;">Room Video Call</strong>
          <span id="sen-call-meta-sub" style="font-size: 0.72rem; color: rgba(255,255,255,0.68);">WebRTC Encrypted Peer-to-Peer</span>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <span id="sen-call-timer" style="font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.82rem; font-weight: 800; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.1);">00:00</span>
        <span id="sen-call-participant-count" style="font-size: 0.76rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.1);">👥 1 in call</span>
        <button type="button" class="sen-call-ctrl-btn" id="btn-call-copy-code" style="padding: 6px 11px; font-size: 0.73rem; display: none;">📋 Invite Code</button>
        <button type="button" class="sen-call-ctrl-btn" id="btn-call-minimize" style="padding: 6px 11px; font-size: 0.73rem;">🗕 Minimize</button>
      </div>
    </div>

    <div class="sen-call-stage">
      <div class="sen-call-reactions-layer" id="sen-call-reactions-layer"></div>
      <div class="sen-call-video-grid" id="sen-call-video-grid">
        <!-- Local & remote peer video tiles rendered dynamically -->
      </div>

      <!-- In-Call Live Room Chat Side Drawer -->
      <aside class="sen-call-chat-drawer" id="sen-call-chat-drawer">
        <div style="padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: space-between;">
          <strong style="font-size: 0.88rem;">💬 Live Room Chat</strong>
          <button type="button" id="btn-call-close-chat" style="background: none; border: none; color: #cbd5e1; font-size: 1.2rem; cursor: pointer;">&times;</button>
        </div>
        <div id="sen-call-chat-messages" style="flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; font-size: 0.79rem;"></div>
        <form id="form-sen-call-chat" style="padding: 10px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; gap: 6px;">
          <input type="text" id="input-sen-call-chat" placeholder="Message room..." autocomplete="off" style="flex: 1; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #fff; border-radius: 999px; padding: 8px 12px; font-size: 0.78rem;" />
          <button type="submit" style="background: #10b981; border: none; color: #000; font-weight: 800; border-radius: 999px; padding: 0 14px; cursor: pointer; font-size: 0.78rem;">Send</button>
        </form>
      </aside>
    </div>

    <div class="sen-call-controls-bar">
      <button type="button" class="sen-call-ctrl-btn is-active" id="btn-call-toggle-mic">🎙️ Mic On</button>
      <button type="button" class="sen-call-ctrl-btn is-active" id="btn-call-toggle-cam">📹 Camera On</button>
      <button type="button" class="sen-call-ctrl-btn" id="btn-call-toggle-screen">🖥️ Share Screen</button>
      <button type="button" class="sen-call-ctrl-btn" id="btn-call-raise-hand">✋ Raise Hand</button>
      <div style="display: inline-flex; gap: 4px; background: rgba(255,255,255,0.06); padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.1);">
        <button type="button" data-call-react="👏" style="background:none;border:none;font-size:1rem;cursor:pointer;" title="Clap">👏</button>
        <button type="button" data-call-react="🔥" style="background:none;border:none;font-size:1rem;cursor:pointer;" title="Fire">🔥</button>
        <button type="button" data-call-react="👍" style="background:none;border:none;font-size:1rem;cursor:pointer;" title="Thumbs Up">👍</button>
        <button type="button" data-call-react="🎉" style="background:none;border:none;font-size:1rem;cursor:pointer;" title="Celebrate">🎉</button>
      </div>
      <button type="button" class="sen-call-ctrl-btn" id="btn-call-toggle-chat">💬 Room Chat</button>
      <button type="button" class="sen-call-ctrl-btn is-hangup" id="btn-call-end">📞 End Call</button>
    </div>
  </div>

  <!-- Floating Minimized Active Call Dock -->
  <div class="sen-call-mini-dock" id="sen-call-mini-dock">
    <span class="chat-live-dot"></span>
    <div>
      <strong id="sen-call-mini-title" style="font-size: 0.8rem; display: block;">Live Call Active</strong>
      <span id="sen-call-mini-timer" style="font-size: 0.7rem; color: #a7f3d0;">00:00</span>
    </div>
    <button type="button" id="btn-call-restore" class="btn-secondary" style="padding: 5px 10px; font-size: 0.72rem; background: rgba(255,255,255,0.18); color: #fff; border: 1px solid rgba(255,255,255,0.28);">↗ Expand</button>
    <button type="button" id="btn-call-mini-end" style="padding: 5px 10px; font-size: 0.72rem; border-radius: 8px; background: #e11d48; color: #fff; border: none; font-weight: 800; cursor: pointer;">End</button>
  </div>
`;

html = replaceOnce(html, '</body>', callOverlayHtml + '\n</body>', 'SEN Live Call Overlay & Mini-Dock');

// ============================================================================
// 4. DISPATCH WEBRTC CALL WS EVENTS & INJECT CALL ENGINE JS
// ============================================================================
html = replaceOnce(
  html,
  `      if (packet.type === "room_presence" || packet.type === "room_typing" || packet.type === "private_room_invited" || packet.type === "room_members_updated") {
        if (typeof window.handlePrivateChatWsPacket === "function") {
          window.handlePrivateChatWsPacket(packet);
        }
        return;
      }`,
  `      if (packet.type === "room_presence" || packet.type === "room_typing" || packet.type === "private_room_invited" || packet.type === "room_members_updated") {
        if (typeof window.handlePrivateChatWsPacket === "function") {
          window.handlePrivateChatWsPacket(packet);
        }
        return;
      }

      if (packet.type === "room_call_status" || packet.type === "call_roster" || packet.type === "call_peer_joined" || packet.type === "call_peer_left" || packet.type === "call_signal" || packet.type === "call_peer_media_state" || packet.type === "call_reaction") {
        if (typeof window.handleRoomCallWsPacket === "function") {
          window.handleRoomCallWsPacket(packet);
        }
        return;
      }`,
  'Dispatch WebRTC call WS events'
);

// Also sync in-call chat when new_message arrives
html = replaceOnce(
  html,
  `          stream.appendChild(bubble);
          stream.scrollTop = stream.scrollHeight;
        }
        return;`,
  `          stream.appendChild(bubble);
          stream.scrollTop = stream.scrollHeight;
        }
        if (typeof window.renderInCallChatMessages === "function") window.renderInCallChatMessages();
        return;`,
  'Sync in-call chat on live new_message'
);

const callEngineJs = `
    // =========================================================================
    // SEN IN-CHAT WEBRTC VIDEO & VOICE CALL ENGINE
    // =========================================================================
    (function initRoomVideoCallModule() {
      const RTC_CONFIG = {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" }
        ]
      };

      const callState = {
        active: false,
        roomId: null,
        roomName: "",
        isPrivate: false,
        inviteCode: "",
        startedAt: 0,
        timerInterval: null,
        localStream: null,
        screenStream: null,
        audioEnabled: true,
        videoEnabled: true,
        screenSharing: false,
        handRaised: false,
        peers: new Map(), // userId -> { info, pc, stream }
        roomCallBanners: new Map() // roomId -> statusObj
      };

      function sendCallWs(obj) {
        if (typeof _ws !== "undefined" && _ws && _ws.readyState === 1) {
          try { _ws.send(JSON.stringify(obj)); return true; } catch (e) {}
        }
        return false;
      }

      function waitForOpenWs(timeoutMs) {
        return new Promise(resolve => {
          const started = Date.now();
          function check() {
            if (typeof _ws !== "undefined" && _ws && _ws.readyState === 1) return resolve(true);
            if (Date.now() - started >= timeoutMs) return resolve(false);
            setTimeout(check, 120);
          }
          if (typeof initAppWebSocket === "function") initAppWebSocket();
          check();
        });
      }

      function formatCallElapsed(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const s = String(totalSec % 60).padStart(2, "0");
        return m + ":" + s;
      }

      function updateCallTimer() {
        const txt = formatCallElapsed(Date.now() - (callState.startedAt || Date.now()));
        const t1 = document.getElementById("sen-call-timer");
        const t2 = document.getElementById("sen-call-mini-timer");
        if (t1) t1.textContent = txt;
        if (t2) t2.textContent = txt;
      }

      function updateActiveCallBannerForCurrentRoom() {
        const banner = document.getElementById("chat-active-call-banner");
        if (!banner) return;
        const info = callState.roomCallBanners.get(state.activeCommunityId);
        if (!info || !info.active || (callState.active && callState.roomId === state.activeCommunityId)) {
          banner.style.display = "none";
          return;
        }
        const names = (info.participants || []).map(p => p.name).filter(Boolean);
        document.getElementById("chat-active-call-title").textContent = "📹 Live Call in Progress (" + names.length + " connected)";
        document.getElementById("chat-active-call-members").textContent = names.length ? ("In call: " + names.join(", ")) : "Click Join Live Call to connect";
        banner.style.display = "flex";
      }

      function updateControlButtonsUi() {
        const micBtn = document.getElementById("btn-call-toggle-mic");
        const camBtn = document.getElementById("btn-call-toggle-cam");
        const scrBtn = document.getElementById("btn-call-toggle-screen");
        const handBtn = document.getElementById("btn-call-raise-hand");

        if (micBtn) {
          micBtn.className = "sen-call-ctrl-btn " + (callState.audioEnabled ? "is-active" : "is-off");
          micBtn.textContent = callState.audioEnabled ? "🎙️ Mic On" : "🔇 Muted";
        }
        if (camBtn) {
          camBtn.className = "sen-call-ctrl-btn " + (callState.videoEnabled ? "is-active" : "is-off");
          camBtn.textContent = callState.videoEnabled ? "📹 Camera On" : "📷 Camera Off";
        }
        if (scrBtn) {
          scrBtn.className = "sen-call-ctrl-btn " + (callState.screenSharing ? "is-active" : "");
          scrBtn.textContent = callState.screenSharing ? "🛑 Stop Sharing" : "🖥️ Share Screen";
        }
        if (handBtn) {
          handBtn.className = "sen-call-ctrl-btn " + (callState.handRaised ? "is-active" : "");
          handBtn.textContent = callState.handRaised ? "✋ Hand Raised" : "✋ Raise Hand";
        }
      }

      function renderCallGrid() {
        const grid = document.getElementById("sen-call-video-grid");
        const countEl = document.getElementById("sen-call-participant-count");
        if (!grid) return;

        const totalParticipants = 1 + callState.peers.size;
        if (countEl) countEl.textContent = "👥 " + totalParticipants + " in call";

        const selfName = (state.user && state.user.name) || "You";
        const selfInitials = ((state.user && state.user.avatar) || selfName.slice(0, 2)).toUpperCase();
        const activeLocalStream = callState.screenSharing && callState.screenStream ? callState.screenStream : callState.localStream;
        const showLocalVideo = Boolean(activeLocalStream && (callState.screenSharing || (callState.videoEnabled && activeLocalStream.getVideoTracks().some(t => t.enabled))));

        const tiles = [];
        tiles.push(
          '<div class="sen-call-tile is-local ' + (callState.screenSharing ? 'is-screen' : '') + '" id="call-tile-self">' +
            '<video id="call-video-self" autoplay playsinline muted style="' + (showLocalVideo ? '' : 'display:none;') + '"></video>' +
            '<div class="sen-call-avatar-fallback" style="' + (showLocalVideo ? 'display:none;' : 'display:flex;') + '">' +
              '<div class="sen-call-avatar-circle">' + escapeHtml(selfInitials) + '</div>' +
              '<span style="font-size:0.84rem;color:#cbd5e1;font-weight:700;">' + escapeHtml(selfName) + ' (You)</span>' +
            '</div>' +
            (callState.handRaised ? '<div class="sen-call-hand-badge">✋ Hand Raised</div>' : '') +
            '<div class="sen-call-tile-footer">' +
              '<span class="sen-call-name-pill">' + (callState.screenSharing ? '🖥️ ' : '') + escapeHtml(selfName) + ' (You)</span>' +
              '<span class="sen-call-name-pill">' + (callState.audioEnabled ? '🎙️' : '🔇') + '</span>' +
            '</div>' +
          '</div>'
        );

        callState.peers.forEach((peerObj, uid) => {
          const p = peerObj.info || { name: "Participant", avatar: "P" };
          const hasVid = Boolean(peerObj.stream && peerObj.stream.getVideoTracks().length > 0 && (p.videoEnabled !== false || p.screenSharing));
          tiles.push(
            '<div class="sen-call-tile ' + (p.screenSharing ? 'is-screen' : '') + '" id="call-tile-' + escapeHtml(uid) + '">' +
              '<video id="call-video-' + escapeHtml(uid) + '" autoplay playsinline style="' + (hasVid ? '' : 'display:none;') + '"></video>' +
              '<div class="sen-call-avatar-fallback" style="' + (hasVid ? 'display:none;' : 'display:flex;') + '">' +
                '<div class="sen-call-avatar-circle">' + escapeHtml((p.avatar || p.name || "P").slice(0, 2).toUpperCase()) + '</div>' +
                '<span style="font-size:0.84rem;color:#cbd5e1;font-weight:700;">' + escapeHtml(p.name || "Participant") + '</span>' +
              '</div>' +
              (p.handRaised ? '<div class="sen-call-hand-badge">✋ Hand Raised</div>' : '') +
              '<div class="sen-call-tile-footer">' +
                '<span class="sen-call-name-pill">' + (p.screenSharing ? '🖥️ ' : '') + escapeHtml(p.name || "Participant") + '</span>' +
                '<span class="sen-call-name-pill">' + (p.audioEnabled === false ? '🔇' : '🎙️') + '</span>' +
              '</div>' +
            '</div>'
          );
        });

        grid.innerHTML = tiles.join("");

        // Bind MediaStreams to video elements
        const selfVid = document.getElementById("call-video-self");
        if (selfVid && activeLocalStream) {
          selfVid.srcObject = activeLocalStream;
          selfVid.play().catch(() => {});
        }
        callState.peers.forEach((peerObj, uid) => {
          const vEl = document.getElementById("call-video-" + uid);
          if (vEl && peerObj.stream) {
            vEl.srcObject = peerObj.stream;
            vEl.play().catch(() => {});
          }
        });
      }

      function createPeerConnection(targetUserId, peerInfo) {
        let entry = callState.peers.get(targetUserId);
        if (entry && entry.pc) return entry;

        const pc = new RTCPeerConnection(RTC_CONFIG);
        const remoteStream = new MediaStream();
        entry = { info: peerInfo || { userId: targetUserId, name: "Member", avatar: "M", audioEnabled: true, videoEnabled: true }, pc, stream: remoteStream };
        callState.peers.set(targetUserId, entry);

        // Attach current local tracks
        const outgoingStream = callState.screenSharing && callState.screenStream ? callState.screenStream : callState.localStream;
        if (outgoingStream) {
          outgoingStream.getTracks().forEach(track => pc.addTrack(track, outgoingStream));
        }

        pc.ontrack = event => {
          if (event.streams && event.streams[0]) {
            entry.stream = event.streams[0];
          } else if (event.track) {
            entry.stream.addTrack(event.track);
          }
          renderCallGrid();
        };

        pc.onicecandidate = event => {
          if (event.candidate) {
            sendCallWs({
              type: "call_signal",
              roomId: callState.roomId,
              targetUserId,
              signalType: "ice",
              payload: event.candidate
            });
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === "failed" || pc.connectionState === "closed") {
            renderCallGrid();
          }
        };

        return entry;
      }

      async function initiateOfferToPeer(peerInfo) {
        const entry = createPeerConnection(peerInfo.userId, peerInfo);
        try {
          const offer = await entry.pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
          await entry.pc.setLocalDescription(offer);
          sendCallWs({
            type: "call_signal",
            roomId: callState.roomId,
            targetUserId: peerInfo.userId,
            signalType: "offer",
            payload: offer
          });
        } catch (err) {
          console.warn("WebRTC offer error:", err);
        }
      }

      async function startOrJoinRoomCall(audioOnly) {
        if (!requireSignedIn()) return;
        const room = (state.communities || []).find(r => r.id === state.activeCommunityId);
        if (!room) {
          showToast("Select a discussion channel or private chatroom first.", "warning");
          return;
        }
        if (callState.active && callState.roomId === room.id) {
          document.getElementById("sen-call-overlay").classList.add("open");
          document.getElementById("sen-call-mini-dock").classList.remove("open");
          return;
        }
        if (callState.active) {
          endRoomCall(true);
        }

        const wsReady = await waitForOpenWs(4500);
        if (!wsReady) {
          showToast("Live connection is reconnecting — please try again in a moment.", "error");
          return;
        }

        // Acquire camera & mic gracefully (fallback to audio-only or listen-only if no camera)
        let stream = null;
        let hasAudio = false;
        let hasVideo = false;
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: !audioOnly, audio: true });
            hasAudio = stream.getAudioTracks().length > 0;
            hasVideo = !audioOnly && stream.getVideoTracks().length > 0;
          } catch (camErr) {
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
              hasAudio = stream.getAudioTracks().length > 0;
              hasVideo = false;
              if (!audioOnly) showToast("Camera unavailable — joined call with microphone only.", "info");
            } catch (micErr) {
              showToast("Camera & mic blocked/unavailable — joined in Listen & View mode.", "warning");
            }
          }
        }

        callState.active = true;
        callState.roomId = room.id;
        callState.roomName = room.name;
        callState.isPrivate = Boolean(room.isPrivate);
        callState.inviteCode = room.inviteCode || "";
        callState.startedAt = Date.now();
        callState.localStream = stream;
        callState.audioEnabled = hasAudio;
        callState.videoEnabled = hasVideo;
        callState.screenSharing = false;
        callState.handRaised = false;
        callState.peers.clear();

        document.getElementById("sen-call-room-title").textContent = (room.isPrivate ? "🔒 " : "🌐 ") + room.name;
        document.getElementById("sen-call-meta-sub").textContent = room.isPrivate ? "Private Encrypted Live Room Call" : "Public Channel Live Room Call";
        document.getElementById("sen-call-mini-title").textContent = room.name;

        const codeBtn = document.getElementById("btn-call-copy-code");
        if (codeBtn) {
          if (room.isPrivate && room.inviteCode) {
            codeBtn.style.display = "inline-flex";
            codeBtn.textContent = "📋 Code: " + room.inviteCode;
          } else {
            codeBtn.style.display = "none";
          }
        }

        document.getElementById("sen-call-overlay").classList.add("open");
        document.getElementById("sen-call-mini-dock").classList.remove("open");
        updateControlButtonsUi();
        renderCallGrid();
        renderInCallChatMessages();
        updateActiveCallBannerForCurrentRoom();

        clearInterval(callState.timerInterval);
        callState.timerInterval = setInterval(updateCallTimer, 1000);
        updateCallTimer();

        sendCallWs({
          type: "call_join",
          roomId: room.id,
          audioEnabled: callState.audioEnabled,
          videoEnabled: callState.videoEnabled
        });
      }

      function endRoomCall(silent) {
        if (!callState.active) return;
        const prevRoomId = callState.roomId;
        sendCallWs({ type: "call_leave", roomId: prevRoomId });

        clearInterval(callState.timerInterval);
        callState.timerInterval = null;

        if (callState.localStream) {
          callState.localStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
          callState.localStream = null;
        }
        if (callState.screenStream) {
          callState.screenStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
          callState.screenStream = null;
        }
        callState.peers.forEach(entry => {
          try { if (entry.pc) entry.pc.close(); } catch (e) {}
        });
        callState.peers.clear();
        callState.active = false;
        callState.roomId = null;
        callState.screenSharing = false;
        callState.handRaised = false;

        document.getElementById("sen-call-overlay").classList.remove("open");
        document.getElementById("sen-call-mini-dock").classList.remove("open");
        document.getElementById("sen-call-chat-drawer").classList.remove("open");
        updateActiveCallBannerForCurrentRoom();
        if (!silent) showToast("📞 You left the live call.", "info");
      }

      async function replaceOutboundVideoTrack(newTrack) {
        callState.peers.forEach(entry => {
          if (!entry.pc) return;
          const sender = entry.pc.getSenders().find(s => s.track && s.track.kind === "video");
          if (sender) {
            sender.replaceTrack(newTrack).catch(() => {});
          } else if (newTrack && callState.localStream) {
            try { entry.pc.addTrack(newTrack, callState.localStream); } catch (e) {}
          }
        });
      }

      function spawnFloatingReaction(emoji, senderName) {
        const layer = document.getElementById("sen-call-reactions-layer");
        if (!layer) return;
        const el = document.createElement("div");
        el.className = "sen-call-float-emoji";
        el.style.left = (15 + Math.floor(Math.random() * 70)) + "%";
        el.innerHTML = escapeHtml(emoji) + '<span style="display:block;font-size:0.65rem;font-weight:800;text-align:center;color:#fff;">' + escapeHtml(senderName || "") + '</span>';
        layer.appendChild(el);
        setTimeout(() => el.remove(), 2500);
      }

      function renderInCallChatMessages() {
        const box = document.getElementById("sen-call-chat-messages");
        if (!box || !callState.roomId) return;
        const room = (state.communities || []).find(r => r.id === callState.roomId);
        const msgs = (room && room.messages) || [];
        box.innerHTML = msgs.slice(-40).map(m =>
          '<div style="background:rgba(255,255,255,0.08);padding:7px 10px;border-radius:10px;">' +
            '<div style="font-size:0.68rem;color:#94a3b8;font-weight:700;margin-bottom:2px;">' + escapeHtml(m.author || "Member") + ' • ' + escapeHtml(m.time || "") + '</div>' +
            '<div style="color:#f8fafc;line-height:1.4;">' + escapeHtml(m.text || "") + '</div>' +
          '</div>'
        ).join("");
        box.scrollTop = box.scrollHeight;
      }
      window.renderInCallChatMessages = renderInCallChatMessages;

      // Handle Incoming WebRTC Call Signaling Packets
      window.handleRoomCallWsPacket = async function(packet) {
        if (packet.type === "room_call_status") {
          callState.roomCallBanners.set(packet.roomId, packet);
          updateActiveCallBannerForCurrentRoom();
          return;
        }
        if (!callState.active || packet.roomId !== callState.roomId) return;

        if (packet.type === "call_roster") {
          if (packet.startedAt) callState.startedAt = packet.startedAt;
          const peers = Array.isArray(packet.peers) ? packet.peers : [];
          for (const p of peers) {
            await initiateOfferToPeer(p);
          }
          renderCallGrid();
        } else if (packet.type === "call_peer_joined" && packet.participant) {
          createPeerConnection(packet.participant.userId, packet.participant);
          renderCallGrid();
          showToast("📹 " + packet.participant.name + " joined the live call!", "success");
        } else if (packet.type === "call_peer_left") {
          const entry = callState.peers.get(packet.userId);
          if (entry) {
            try { if (entry.pc) entry.pc.close(); } catch (e) {}
            callState.peers.delete(packet.userId);
            renderCallGrid();
            showToast((packet.name || "A participant") + " left the call.", "info");
          }
        } else if (packet.type === "call_signal" && packet.fromUserId) {
          const entry = createPeerConnection(packet.fromUserId, { userId: packet.fromUserId, name: packet.fromName || "Member", avatar: (packet.fromName || "M").slice(0, 2).toUpperCase(), audioEnabled: true, videoEnabled: true });
          try {
            if (packet.signalType === "offer") {
              await entry.pc.setRemoteDescription(new RTCSessionDescription(packet.payload));
              const answer = await entry.pc.createAnswer();
              await entry.pc.setLocalDescription(answer);
              sendCallWs({
                type: "call_signal",
                roomId: callState.roomId,
                targetUserId: packet.fromUserId,
                signalType: "answer",
                payload: answer
              });
            } else if (packet.signalType === "answer") {
              await entry.pc.setRemoteDescription(new RTCSessionDescription(packet.payload));
            } else if (packet.signalType === "ice" && packet.payload) {
              await entry.pc.addIceCandidate(new RTCIceCandidate(packet.payload));
            }
          } catch (sigErr) {
            console.warn("WebRTC signal handling warning:", sigErr);
          }
        } else if (packet.type === "call_peer_media_state") {
          const entry = callState.peers.get(packet.userId);
          if (entry && entry.info) {
            entry.info.audioEnabled = packet.audioEnabled;
            entry.info.videoEnabled = packet.videoEnabled;
            entry.info.screenSharing = packet.screenSharing;
            entry.info.handRaised = packet.handRaised;
            renderCallGrid();
          }
        } else if (packet.type === "call_reaction") {
          spawnFloatingReaction(packet.emoji, packet.userName);
        }
      };

      // Wire UI Controls
      document.getElementById("btn-chat-start-video-call")?.addEventListener("click", () => startOrJoinRoomCall(false));
      document.getElementById("btn-chat-start-audio-call")?.addEventListener("click", () => startOrJoinRoomCall(true));
      document.getElementById("btn-chat-join-active-call")?.addEventListener("click", () => startOrJoinRoomCall(false));

      document.getElementById("btn-call-toggle-mic")?.addEventListener("click", () => {
        if (!callState.localStream || callState.localStream.getAudioTracks().length === 0) {
          showToast("No microphone track available on this device.", "warning");
          return;
        }
        callState.audioEnabled = !callState.audioEnabled;
        callState.localStream.getAudioTracks().forEach(t => { t.enabled = callState.audioEnabled; });
        updateControlButtonsUi();
        renderCallGrid();
        sendCallWs({ type: "call_media_state", roomId: callState.roomId, audioEnabled: callState.audioEnabled, videoEnabled: callState.videoEnabled, screenSharing: callState.screenSharing, handRaised: callState.handRaised });
      });

      document.getElementById("btn-call-toggle-cam")?.addEventListener("click", async () => {
        if (!callState.localStream || callState.localStream.getVideoTracks().length === 0) {
          try {
            const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
            const camTrack = camStream.getVideoTracks()[0];
            if (!callState.localStream) callState.localStream = new MediaStream();
            callState.localStream.addTrack(camTrack);
            await replaceOutboundVideoTrack(camTrack);
            callState.videoEnabled = true;
          } catch (e) {
            showToast("Unable to access camera on this device.", "warning");
            return;
          }
        } else {
          callState.videoEnabled = !callState.videoEnabled;
          callState.localStream.getVideoTracks().forEach(t => { t.enabled = callState.videoEnabled; });
        }
        updateControlButtonsUi();
        renderCallGrid();
        sendCallWs({ type: "call_media_state", roomId: callState.roomId, audioEnabled: callState.audioEnabled, videoEnabled: callState.videoEnabled, screenSharing: callState.screenSharing, handRaised: callState.handRaised });
      });

      document.getElementById("btn-call-toggle-screen")?.addEventListener("click", async () => {
        if (callState.screenSharing) {
          if (callState.screenStream) {
            callState.screenStream.getTracks().forEach(t => t.stop());
            callState.screenStream = null;
          }
          callState.screenSharing = false;
          const camTrack = callState.localStream ? callState.localStream.getVideoTracks()[0] : null;
          if (camTrack) await replaceOutboundVideoTrack(camTrack);
          updateControlButtonsUi();
          renderCallGrid();
          sendCallWs({ type: "call_media_state", roomId: callState.roomId, audioEnabled: callState.audioEnabled, videoEnabled: callState.videoEnabled, screenSharing: false, handRaised: callState.handRaised });
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
          showToast("Screen sharing is supported on desktop browsers.", "info");
          return;
        }
        try {
          const scr = await navigator.mediaDevices.getDisplayMedia({ video: true });
          const scrTrack = scr.getVideoTracks()[0];
          callState.screenStream = scr;
          callState.screenSharing = true;
          await replaceOutboundVideoTrack(scrTrack);
          scrTrack.onended = () => {
            if (callState.screenSharing) document.getElementById("btn-call-toggle-screen")?.click();
          };
          updateControlButtonsUi();
          renderCallGrid();
          sendCallWs({ type: "call_media_state", roomId: callState.roomId, audioEnabled: callState.audioEnabled, videoEnabled: callState.videoEnabled, screenSharing: true, handRaised: callState.handRaised });
        } catch (err) {
          showToast("Screen sharing cancelled.", "info");
        }
      });

      document.getElementById("btn-call-raise-hand")?.addEventListener("click", () => {
        callState.handRaised = !callState.handRaised;
        updateControlButtonsUi();
        renderCallGrid();
        sendCallWs({ type: "call_media_state", roomId: callState.roomId, audioEnabled: callState.audioEnabled, videoEnabled: callState.videoEnabled, screenSharing: callState.screenSharing, handRaised: callState.handRaised });
      });

      document.querySelectorAll("[data-call-react]").forEach(btn => {
        btn.addEventListener("click", () => {
          const emoji = btn.getAttribute("data-call-react");
          sendCallWs({ type: "call_reaction", roomId: callState.roomId, emoji });
        });
      });

      document.getElementById("btn-call-toggle-chat")?.addEventListener("click", () => {
        document.getElementById("sen-call-chat-drawer")?.classList.toggle("open");
        renderInCallChatMessages();
      });
      document.getElementById("btn-call-close-chat")?.addEventListener("click", () => {
        document.getElementById("sen-call-chat-drawer")?.classList.remove("open");
      });

      document.getElementById("form-sen-call-chat")?.addEventListener("submit", async e => {
        e.preventDefault();
        const inp = document.getElementById("input-sen-call-chat");
        const txt = (inp?.value || "").trim();
        if (!txt || !callState.roomId) return;
        inp.value = "";
        try {
          const saved = await api.sendMessage({ roomId: callState.roomId, text: txt });
          const room = (state.communities || []).find(r => r.id === callState.roomId);
          if (room && !room.messages.some(m => m.id === saved.id)) room.messages.push(saved);
          renderInCallChatMessages();
          if (state.activeView === "discussions") renderDiscussionsView();
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      document.getElementById("btn-call-minimize")?.addEventListener("click", () => {
        document.getElementById("sen-call-overlay")?.classList.remove("open");
        document.getElementById("sen-call-mini-dock")?.classList.add("open");
      });
      document.getElementById("btn-call-restore")?.addEventListener("click", () => {
        document.getElementById("sen-call-mini-dock")?.classList.remove("open");
        document.getElementById("sen-call-overlay")?.classList.add("open");
      });
      document.getElementById("btn-call-copy-code")?.addEventListener("click", async () => {
        if (!callState.inviteCode) return;
        try {
          await navigator.clipboard.writeText(callState.inviteCode);
          showToast("📋 Private room code " + callState.inviteCode + " copied!", "success");
        } catch (e) {
          showToast("Invite Code: " + callState.inviteCode, "info");
        }
      });
      document.getElementById("btn-call-end")?.addEventListener("click", () => endRoomCall(false));
      document.getElementById("btn-call-mini-end")?.addEventListener("click", () => endRoomCall(false));

      // Keep active call banner synced whenever user switches discussion rooms
      document.getElementById("community-rooms-list")?.addEventListener("click", () => {
        setTimeout(updateActiveCallBannerForCurrentRoom, 60);
      });
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + callEngineJs + '\n  </script>', 'Room Video Call WebRTC Engine');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully installed In-Chat WebRTC Video Call module into index.html!');
