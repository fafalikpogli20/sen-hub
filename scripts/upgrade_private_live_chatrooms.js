// scripts/upgrade_private_live_chatrooms.js
// Upgrades Discussions & Chat (#view-discussions) with full Private Live Chatrooms:
// multi-member invite picker, invite code join, Access & Members management modal,
// live WebSocket presence & typing indicators, and accurate sender bubble alignment.
const fs = require('node:fs');
const path = require('node:path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (html.includes('id="modal-join-private-room"')) {
  console.log('Private Live Chatrooms upgrade already installed — skipping.');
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
// 1. CSS FOR LIVE PRESENCE, TYPING INDICATOR, SYSTEM PILLS & MEMBER PICKER
// ============================================================================
const chatCss = `
    /* =========================================================================
       PRIVATE LIVE CHATROOMS: PRESENCE, TYPING, INVITE CODES & MEMBER PICKER
       ========================================================================= */
    .chat-live-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      background: rgba(16, 185, 129, 0.14);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.3);
      white-space: nowrap;
    }
    .chat-live-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
      animation: intPulseDot 1.8s infinite;
    }
    .chat-typing-bar {
      min-height: 20px;
      padding: 2px 20px 4px;
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--purple, #7c3aed);
      display: none;
      align-items: center;
      gap: 6px;
    }
    .message-bubble.from-system {
      align-self: center;
      max-width: 82%;
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      font-size: 0.76rem;
      font-weight: 700;
      padding: 6px 14px;
      border-radius: 999px;
      text-align: center;
      box-shadow: none;
    }
    .chat-member-picker-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
      gap: 6px;
      max-height: 155px;
      overflow-y: auto;
      padding: 8px;
      border-radius: var(--radius-md);
      background: var(--bg-subtle);
      border: 1px solid var(--border-color);
      margin-bottom: 10px;
    }
    .chat-member-chip {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6px 8px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      cursor: pointer;
      font-size: 0.74rem;
      transition: border-color 0.15s ease;
    }
    .chat-member-chip:hover {
      border-color: var(--purple, #7c3aed);
    }
    .chat-invite-code-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(124, 58, 237, 0.12);
      color: var(--purple, #7c3aed);
      border: 1px dashed rgba(124, 58, 237, 0.45);
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
    }
`;

html = replaceOnce(html, '</style>', chatCss + '\n  </style>', 'Private Live Chatrooms CSS');

// ============================================================================
// 2. HEADER BUTTONS, LIVE PRESENCE PILL, ENABLED ACCESS BUTTON & TYPING BAR
// ============================================================================
const discHeaderAnchor = `                <button class="btn-primary" id="btn-open-new-private-pane" type="button" style="background: var(--purple); box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <span>New Private Pane</span>
                </button>`;

const discHeaderReplacement = `                <button class="btn-secondary" id="btn-open-join-private-room" type="button" style="border-color: rgba(124, 58, 237, 0.4); color: var(--purple, #7c3aed); font-weight: 700;">
                  <span>🔑 Join Private Room</span>
                </button>
                <button class="btn-primary" id="btn-open-new-private-pane" type="button" style="background: linear-gradient(135deg, #7c3aed, #4f46e5); border: none; box-shadow: 0 4px 12px rgba(124, 58, 237, 0.28);">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <span>🔒 New Private Chatroom</span>
                </button>`;

html = replaceOnce(html, discHeaderAnchor, discHeaderReplacement, 'Discussions header private chatroom buttons');

// Always show New Private Chatroom & Public Channel buttons (clicking prompts sign-in if guest)
html = replaceOnce(
  html,
  `      const createRoomButton = document.getElementById("btn-open-new-private-pane");
      if (createRoomButton) createRoomButton.style.display = state.isAuthenticated ? "inline-flex" : "none";
      const publicRoomButton = document.getElementById("btn-open-new-public-room");
      if (publicRoomButton) publicRoomButton.style.display = state.isAuthenticated ? "inline-flex" : "none";`,
  `      const createRoomButton = document.getElementById("btn-open-new-private-pane");
      if (createRoomButton) createRoomButton.style.display = "inline-flex";
      const publicRoomButton = document.getElementById("btn-open-new-public-room");
      if (publicRoomButton) publicRoomButton.style.display = "inline-flex";`,
  'Always show Create Private Chatroom button'
);

// Enable Access & Members button + add Live Presence pill in Chat Window Header
const chatActionsAnchor = `                    <span class="brand-tag" id="active-room-privacy-tag">🔒 Private (3 Members)</span>
                    <button class="btn-secondary" id="btn-chat-schedule-meeting" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; font-size: 0.78rem; font-weight: 800; border-radius: var(--radius-full); background: rgba(2, 132, 199, 0.12); border: 1.5px solid rgba(2, 132, 199, 0.4); color: #0284c7; cursor: pointer; transition: all 0.2s ease;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                      <span>Schedule Meeting 📅</span>
                    </button>
                    <button class="btn-view-profile" id="btn-manage-room-members" type="button" disabled title="Member management is not available yet">Access &amp; Members</button>`;

const chatActionsReplacement = `                    <span class="chat-live-pill" id="chat-live-presence-pill" title="Real-time WebSocket live chat">
                      <span class="chat-live-dot"></span>
                      <span id="chat-live-presence-text">Live • 1 online</span>
                    </span>
                    <span class="brand-tag" id="active-room-privacy-tag">🔒 Private (3 Members)</span>
                    <button class="btn-secondary" id="btn-chat-schedule-meeting" type="button" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; font-size: 0.78rem; font-weight: 800; border-radius: var(--radius-full); background: rgba(2, 132, 199, 0.12); border: 1.5px solid rgba(2, 132, 199, 0.4); color: #0284c7; cursor: pointer; transition: all 0.2s ease;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                      <span>Schedule Meeting 📅</span>
                    </button>
                    <button class="btn-view-profile" id="btn-manage-room-members" type="button" title="Invite members &amp; share private room code">👥 Access &amp; Invite</button>`;

html = replaceOnce(html, chatActionsAnchor, chatActionsReplacement, 'Chat header presence pill & enabled Access button');

// Add Invite Code Copy Pill inside Private Banner + Typing Indicator above chat input
const privateBannerTagAnchor = `                    <span class="brand-tag private-tag" style="background: var(--purple-soft); color: var(--purple); font-weight: 700; padding: 3px 8px; border-radius: 99px;">Private Stream</span>`;
const privateBannerTagReplacement = `                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                      <button type="button" class="chat-invite-code-pill" id="btn-copy-room-invite-code" title="Click to copy invite code for live chat" style="display: none;">📋 Code: SEN-000000</button>
                      <span class="brand-tag private-tag" style="background: var(--purple-soft); color: var(--purple); font-weight: 700; padding: 3px 8px; border-radius: 99px;">🔒 Live Private Stream</span>
                    </div>`;

html = replaceOnce(html, privateBannerTagAnchor, privateBannerTagReplacement, 'Private banner invite code pill');

const chatFormAnchor = `                <form class="chat-input-bar" id="form-send-chat">`;
const chatFormReplacement = `                <div class="chat-typing-bar" id="chat-typing-indicator"></div>
                <form class="chat-input-bar" id="form-send-chat">`;
html = replaceOnce(html, chatFormAnchor, chatFormReplacement, 'Chat typing indicator bar');

// ============================================================================
// 3. UPGRADE #modal-new-channel WITH MULTI-MEMBER PICKER & INVITE EMAILS
// ============================================================================
const modalChannelAnchor = `          <div class="form-group" id="channel-invite-group" style="display:none;">
            <label for="channel-invite-email">Invite account by email</label>
            <input class="form-control" id="channel-invite-email" type="email" placeholder="member@example.com" />
          </div>`;

const modalChannelReplacement = `          <div class="form-group" id="channel-invite-group" style="display:none;">
            <label style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
              <span>Select SEN Members to Invite to Live Chat</span>
              <span style="font-size: 0.7rem; font-weight: 700; color: var(--purple, #7c3aed);">🔑 Auto-generates Invite Code</span>
            </label>
            <div class="chat-member-picker-grid" id="channel-invite-users-picker">
              <span style="font-size: 0.74rem; color: var(--text-muted);">Loading SEN members...</span>
            </div>
            <label for="channel-invite-email">Or invite by email(s) (comma-separated)</label>
            <input class="form-control" id="channel-invite-email" type="text" placeholder="partner@sen.hub, student@sen.hub" />
          </div>`;

html = replaceOnce(html, modalChannelAnchor, modalChannelReplacement, 'Multi-member picker in #modal-new-channel');

// ============================================================================
// 4. ADD NEW MODALS: JOIN BY CODE & PRIVATE CHATROOM ACCESS / INVITES
// ============================================================================
const privateChatModalsHtml = `
  <!-- Modal: Join Private Chatroom by Invite Code -->
  <div class="modal-backdrop" id="modal-join-private-room">
    <div class="modal-card" style="max-width: 440px;">
      <div class="modal-header">
        <div>
          <h3 style="font-size: 1.05rem; font-weight: 800; margin: 0;">🔑 Join Private Live Chatroom</h3>
          <span style="font-size: 0.74rem; color: var(--text-muted);">Enter the invite code shared by the room host</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-join-private-room" type="button">&times;</button>
      </div>
      <form id="form-join-private-room">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="form-group" style="margin: 0;">
            <label>Private Room Invite Code *</label>
            <input class="form-control" id="input-join-room-code" type="text" placeholder="e.g. SEN-8K4P2M" required style="font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 1.05rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; text-align: center;" />
          </div>
          <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0;">You will immediately gain live access to the private room and its real-time message stream.</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modal-join-private-room">Cancel</button>
          <button type="submit" class="btn-primary" style="background: linear-gradient(135deg, #7c3aed, #4f46e5); border: none;">🚀 Join Live Chatroom</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Private Chatroom Access, Invite Code & Members Manager -->
  <div class="modal-backdrop" id="modal-room-members">
    <div class="modal-card" style="max-width: 560px;">
      <div class="modal-header">
        <div>
          <h3 id="room-members-modal-title" style="font-size: 1.08rem; font-weight: 800; margin: 0;">🔒 Private Chatroom Access &amp; Members</h3>
          <span id="room-members-modal-sub" style="font-size: 0.74rem; color: var(--text-muted);">Manage participants &amp; share live join code</span>
        </div>
        <button class="drawer-close-btn" data-close-modal="modal-room-members" type="button">&times;</button>
      </div>
      <div class="modal-body" style="max-height: 70vh; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;">
        <!-- Invite Code Share Box -->
        <div style="padding: 14px; border-radius: var(--radius-md); background: rgba(124, 58, 237, 0.08); border: 1px dashed rgba(124, 58, 237, 0.4); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <div>
            <span style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--purple, #7c3aed); display: block;">Instant Private Join Code</span>
            <strong id="room-members-invite-code" style="font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 1.15rem; letter-spacing: 0.08em; color: var(--text-main);">SEN-000000</strong>
          </div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button type="button" class="btn-secondary" id="btn-modal-copy-room-code" style="font-size: 0.74rem; padding: 6px 11px;">📋 Copy Code</button>
            <a id="btn-modal-wa-share-code" href="#" target="_blank" rel="noopener noreferrer" class="btn-primary" style="font-size: 0.74rem; padding: 6px 11px; background: #25d366; color: #000; border: none; text-decoration: none; font-weight: 800;">📲 WhatsApp Invite</a>
          </div>
        </div>

        <!-- Add Member Form -->
        <form id="form-invite-room-member" style="display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border-color);">
          <strong style="font-size: 0.82rem;">➕ Add Member to Live Chatroom</strong>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <select id="select-invite-room-user" class="form-control" style="height: 36px; font-size: 0.78rem;">
              <option value="">-- Pick a SEN member --</option>
            </select>
            <input id="input-invite-room-email" type="email" class="form-control" placeholder="or type member email..." style="height: 36px; font-size: 0.78rem;" />
          </div>
          <button type="submit" class="btn-primary" style="align-self: flex-end; font-size: 0.76rem; padding: 7px 14px; background: linear-gradient(135deg, #7c3aed, #4f46e5); border: none;">+ Invite to Live Chat</button>
        </form>

        <!-- Members List -->
        <div>
          <strong style="font-size: 0.82rem; display: block; margin-bottom: 8px;" id="room-members-count-heading">Authorized Participants</strong>
          <div id="room-members-roster-list" style="display: flex; flex-direction: column; gap: 8px;"></div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" data-close-modal="modal-room-members">Done</button>
      </div>
    </div>
  </div>
`;

html = replaceOnce(html, '</body>', privateChatModalsHtml + '\n</body>', 'Private Chatroom Modals');

// ============================================================================
// 5. UPDATE JS: BUBBLE ALIGNMENT, INVITE BANNER, WS EVENTS, PRESENCE & MODALS
// ============================================================================
// Fix renderDiscussionsView private banner + Access button + accurate bubble alignment
html = replaceOnce(
  html,
  `      const privateBanner = document.getElementById("private-pane-notice-banner");
      if (activeRoom.isPrivate) {
        privateBanner.style.display = "block";
        document.getElementById("private-banner-participants-text").textContent = \`Invited Members: \${(activeRoom.participants || []).join(", ")}\`;
      } else {
        privateBanner.style.display = "none";
      }`,
  `      const privateBanner = document.getElementById("private-pane-notice-banner");
      const manageBtn = document.getElementById("btn-manage-room-members");
      const codePillBtn = document.getElementById("btn-copy-room-invite-code");
      if (activeRoom.isPrivate) {
        privateBanner.style.display = "block";
        document.getElementById("private-banner-participants-text").textContent = \`Invited Members: \${(activeRoom.participants || []).join(", ")}\`;
        if (manageBtn) {
          manageBtn.style.display = "inline-flex";
          manageBtn.disabled = false;
        }
        if (codePillBtn) {
          if (activeRoom.inviteCode) {
            codePillBtn.style.display = "inline-flex";
            codePillBtn.textContent = "📋 Code: " + activeRoom.inviteCode;
            codePillBtn.dataset.inviteCode = activeRoom.inviteCode;
          } else {
            codePillBtn.style.display = "none";
          }
        }
      } else {
        privateBanner.style.display = "none";
        if (manageBtn) manageBtn.style.display = "none";
        if (codePillBtn) codePillBtn.style.display = "none";
      }`,
  'renderDiscussionsView private banner & access button'
);

// Fix message bubble side alignment (me vs other vs system)
html = replaceOnce(
  html,
  `        return \`
          <div class="message-bubble \${m.from === 'user' ? 'from-me' : 'from-other'}">
            <div class="message-header">
              <span>\${escapeHtml(m.author || 'Member')}</span>
              <span>&bull; \${escapeHtml(m.time || 'Now')}</span>
            </div>
            <div class="message-body">\${escapeHtml(m.text)}</div>
          </div>
        \`;`,
  `        if (m.from === "system") {
          return \`<div class="message-bubble from-system">\${escapeHtml(m.text)}</div>\`;
        }
        const isMyMsg = Boolean(state.user && ((m.userId && m.userId === state.user.id) || (!m.userId && m.author === state.user.name)));
        return \`
          <div class="message-bubble \${isMyMsg ? 'from-me' : 'from-other'}">
            <div class="message-header">
              <span>\${escapeHtml(m.author || 'Member')}</span>
              <span>&bull; \${escapeHtml(m.time || 'Now')}</span>
            </div>
            <div class="message-body">\${escapeHtml(m.text)}</div>
          </div>
        \`;`,
  'Fix sender bubble alignment in renderDiscussionsView'
);

// Fix incoming WebSocket new_message alignment + dispatch presence, typing & invite events
html = replaceOnce(
  html,
  `      // 1. New Chat Message
      if (packet.type === "new_message") {
        const room = state.communities.find(item => item.id === packet.roomId);
        const msg = packet.message;
        if (!msg || packet.roomId !== state.activeCommunityId || !room || room.messages.some(item => item.id === msg.id)) return;
        room.messages.push(msg);
        const stream = document.getElementById("chat-messages-stream");
        if (stream) {
          const bubble = document.createElement("div");
          bubble.className = \`message-bubble \${msg.from === "user" ? "from-me" : "from-other"}\`;
          bubble.innerHTML = \`<div class="message-header"><span>\${escapeHtml(msg.author || "Member")}</span><span>&bull; \${escapeHtml(msg.time || "Now")}</span></div><div class="message-body">\${escapeHtml(msg.text)}</div>\`;
          stream.appendChild(bubble);
          stream.scrollTop = stream.scrollHeight;
        }
        return;
      }`,
  `      // 1. New Chat Message & Private Live Chatroom Real-Time Events
      if (packet.type === "new_message") {
        const room = state.communities.find(item => item.id === packet.roomId);
        const msg = packet.message;
        if (!msg || !room || room.messages.some(item => item.id === msg.id)) return;
        room.messages.push(msg);
        if (packet.roomId !== state.activeCommunityId) {
          if (msg.userId !== state.user?.id && msg.from !== "system") {
            showToast(\`💬 New live message in \${room.name} from \${msg.author}\`, "info");
          }
          return;
        }
        const stream = document.getElementById("chat-messages-stream");
        if (stream) {
          const bubble = document.createElement("div");
          if (msg.from === "system") {
            bubble.className = "message-bubble from-system";
            bubble.textContent = msg.text;
          } else {
            const isMine = Boolean(state.user && ((msg.userId && msg.userId === state.user.id) || (!msg.userId && msg.author === state.user.name)));
            bubble.className = \`message-bubble \${isMine ? "from-me" : "from-other"}\`;
            bubble.innerHTML = \`<div class="message-header"><span>\${escapeHtml(msg.author || "Member")}</span><span>&bull; \${escapeHtml(msg.time || "Now")}</span></div><div class="message-body">\${escapeHtml(msg.text)}</div>\`;
          }
          stream.appendChild(bubble);
          stream.scrollTop = stream.scrollHeight;
        }
        return;
      }

      if (packet.type === "room_presence" || packet.type === "room_typing" || packet.type === "private_room_invited" || packet.type === "room_members_updated") {
        if (typeof window.handlePrivateChatWsPacket === "function") {
          window.handlePrivateChatWsPacket(packet);
        }
        return;
      }`,
  'WebSocket live message alignment & private room events'
);

// Fix btn-open-new-private-pane to immediately display #channel-invite-group & populate SEN member picker
html = replaceOnce(
  html,
  `      document.getElementById("btn-open-new-public-room").addEventListener("click", () => {
        if (!requireSignedIn()) return;
        document.getElementById("channel-modal-heading").textContent = "Create Public Channel";
        document.getElementById("channel-select-type").value = "public";
        openModal("modal-new-channel");
      });

      document.getElementById("btn-open-new-private-pane").addEventListener("click", () => {
        if (!requireSignedIn()) return;
        document.getElementById("channel-modal-heading").textContent = "Launch Private Discussion Pane 🔒";
        document.getElementById("channel-select-type").value = "private";
        openModal("modal-new-channel");
      });
      document.getElementById("channel-select-type").addEventListener("change", (e) => {
        document.getElementById("channel-invite-group").style.display = e.target.value === "private" ? "block" : "none";
      });`,
  `      document.getElementById("btn-open-new-public-room").addEventListener("click", () => {
        if (!requireSignedIn()) return;
        document.getElementById("channel-modal-heading").textContent = "Create Public Channel";
        document.getElementById("channel-select-type").value = "public";
        document.getElementById("channel-invite-group").style.display = "none";
        openModal("modal-new-channel");
      });

      document.getElementById("btn-open-new-private-pane").addEventListener("click", () => {
        if (!requireSignedIn()) return;
        document.getElementById("channel-modal-heading").textContent = "Create Private Live Chatroom 🔒";
        document.getElementById("channel-select-type").value = "private";
        document.getElementById("channel-invite-group").style.display = "block";
        if (typeof window.populatePrivateChatMemberPicker === "function") window.populatePrivateChatMemberPicker();
        openModal("modal-new-channel");
      });
      document.getElementById("channel-select-type").addEventListener("change", (e) => {
        const isPriv = e.target.value === "private";
        document.getElementById("channel-invite-group").style.display = isPriv ? "block" : "none";
        if (isPriv && typeof window.populatePrivateChatMemberPicker === "function") window.populatePrivateChatMemberPicker();
      });`,
  'Fix invite picker visibility on New Private Chatroom click'
);

// Upgrade form-new-channel submit to pass selected invitedUserIds + comma-separated emails & store returned inviteCode/members
html = replaceOnce(
  html,
  `        const invitedEmail = document.getElementById("channel-invite-email").value.trim();

        const newRoom = {
          id: \`room-\${Date.now()}\`,
          name: isPrivate ? \`🔒 \${name}\` : name,
          isPrivate,
          securityTag: isPrivate ? "Restricted NDA" : "Public",
          topic: topic || (isPrivate ? "Confidential discussion pane" : "Open discussion room"),
          participants: isPrivate ? [state.user.name] : ["All Network Partners"],
          invitedEmails: isPrivate && invitedEmail ? [invitedEmail] : [],
          messages: []
        };

        try {
          const savedRoom = await api.createRoom(newRoom);
          newRoom.id = savedRoom.id;
          state.communities.unshift(newRoom);
          state.activeCommunityId = newRoom.id;
          saveCommunities();
        } catch (error) {
          showToast(error.message || "Room could not be created", "error");
          return;
        }
        closeModal("modal-new-channel");
        e.target.reset();
        switchView("discussions");
        showToast(\`Created discussion room "\${name}"!\`);`,
  `        const invitedEmailRaw = document.getElementById("channel-invite-email").value.trim();
        const invitedEmails = invitedEmailRaw ? invitedEmailRaw.split(",").map(s => s.trim()).filter(Boolean) : [];
        const invitedUserIds = isPrivate
          ? Array.from(document.querySelectorAll('#channel-invite-users-picker input[type="checkbox"]:checked')).map(cb => cb.value)
          : [];

        const newRoom = {
          id: \`room-\${Date.now()}\`,
          name: isPrivate ? \`🔒 \${name}\` : name,
          isPrivate,
          securityTag: isPrivate ? "Private Live Chat" : "Public",
          topic: topic || (isPrivate ? "Private live discussion chatroom" : "Open discussion room"),
          participants: isPrivate ? [state.user.name] : ["All Network Partners"],
          invitedEmails,
          invitedUserIds,
          messages: []
        };

        try {
          const savedResp = await api.createRoom(newRoom);
          const createdRoom = savedResp.room || { ...newRoom, id: savedResp.id, inviteCode: savedResp.inviteCode || "" };
          state.communities.unshift(createdRoom);
          state.activeCommunityId = createdRoom.id;
          saveCommunities();
          closeModal("modal-new-channel");
          e.target.reset();
          switchView("discussions");
          showToast(
            isPrivate && createdRoom.inviteCode
              ? \`🔒 Private live chatroom "\${name}" ready! Invite Code: \${createdRoom.inviteCode}\`
              : \`Created discussion room "\${name}"!\`,
            "success"
          );
        } catch (error) {
          showToast(error.message || "Room could not be created", "error");
          return;
        }`,
  'Upgrade form-new-channel submit with multi-invites & invite code'
);

// Inject Private Live Chatrooms Controller JS before </script>
const privateChatControllerJs = `
    // =========================================================================
    // PRIVATE LIVE CHATROOMS CONTROLLER (INVITES, CODES, PRESENCE & TYPING)
    // =========================================================================
    (function initPrivateLiveChatroomsController() {
      let cachedSenUsers = [];
      let typingHideTimer = null;
      let lastTypingSentAt = 0;

      async function fetchSenUsersForChat() {
        if (!state.isAuthenticated) return [];
        try {
          const res = await fetch("/api/users", { headers: apiHeaders() });
          if (res.ok) cachedSenUsers = await res.json();
        } catch (e) {}
        return cachedSenUsers;
      }

      async function populatePrivateChatMemberPicker() {
        const container = document.getElementById("channel-invite-users-picker");
        if (!container) return;
        const users = await fetchSenUsersForChat();
        const others = users.filter(u => !state.user || u.id !== state.user.id);
        if (others.length === 0) {
          container.innerHTML = '<span style="font-size:0.74rem;color:var(--text-muted);">No other registered users yet — share your room invite code once created!</span>';
          return;
        }
        container.innerHTML = others.map(u =>
          '<label class="chat-member-chip">' +
            '<input type="checkbox" value="' + escapeHtml(u.id) + '" style="accent-color:#7c3aed;width:14px;height:14px;" />' +
            '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>' + escapeHtml(u.name) + '</strong><br/><span style="font-size:0.66rem;color:var(--text-muted);">' + escapeHtml(u.role) + '</span></span>' +
          '</label>'
        ).join("");
      }
      window.populatePrivateChatMemberPicker = populatePrivateChatMemberPicker;

      async function openRoomMembersModal() {
        if (!requireSignedIn()) return;
        const room = (state.communities || []).find(r => r.id === state.activeCommunityId);
        if (!room || !room.isPrivate) {
          showToast("Select a private chatroom to manage access and invites.", "info");
          return;
        }
        document.getElementById("room-members-modal-title").textContent = "🔒 " + room.name;
        document.getElementById("room-members-modal-sub").textContent = "Private live chatroom access & participant invites";
        const code = room.inviteCode || "SEN-LIVE";
        document.getElementById("room-members-invite-code").textContent = code;

        const waBtn = document.getElementById("btn-modal-wa-share-code");
        if (waBtn) {
          const msg = "Join my private live chatroom (" + room.name + ") on SEN Hub! Open Discussions -> Join Private Room and enter code: " + code;
          waBtn.href = "https://wa.me/?text=" + encodeURIComponent(msg);
        }

        const users = await fetchSenUsersForChat();
        const memberIds = new Set((room.members || []).map(m => m.id));
        const selectEl = document.getElementById("select-invite-room-user");
        if (selectEl) {
          const available = users.filter(u => !memberIds.has(u.id));
          selectEl.innerHTML = '<option value="">-- Pick a SEN member --</option>' +
            available.map(u => '<option value="' + escapeHtml(u.id) + '">' + escapeHtml(u.name) + ' (' + escapeHtml(u.role) + ')</option>').join("");
        }

        renderRoomMembersRoster(room);
        openModal("modal-room-members");
      }

      function renderRoomMembersRoster(room) {
        const listEl = document.getElementById("room-members-roster-list");
        const countEl = document.getElementById("room-members-count-heading");
        const members = room.members && room.members.length > 0
          ? room.members
          : (room.participants || []).map(name => ({ id: "", name, role: "Member", email: "" }));
        if (countEl) countEl.textContent = "Authorized Participants (" + members.length + ")";
        if (!listEl) return;

        const canRemoveOthers = Boolean(state.user && (room.createdBy === state.user.id || state.user.role === "Executive Director"));
        listEl.innerHTML = members.map(m => {
          const isSelf = state.user && m.id === state.user.id;
          const initials = (m.avatar || m.name || "M").slice(0, 2).toUpperCase();
          return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;border-radius:var(--radius-md);background:var(--bg-surface);border:1px solid var(--border-color);">' +
            '<div style="display:flex;align-items:center;gap:9px;min-width:0;">' +
              '<div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#0f766e);color:#fff;display:grid;place-items:center;font-weight:800;font-size:0.75rem;flex-shrink:0;">' + escapeHtml(initials) + '</div>' +
              '<div style="min-width:0;">' +
                '<strong style="font-size:0.84rem;display:block;">' + escapeHtml(m.name) + (isSelf ? ' (You)' : '') + '</strong>' +
                '<span style="font-size:0.71rem;color:var(--text-muted);">' + escapeHtml(m.role || "Member") + (m.email ? ' • ' + escapeHtml(m.email) : '') + '</span>' +
              '</div>' +
            '</div>' +
            (m.id && (canRemoveOthers || isSelf)
              ? '<button type="button" class="btn-secondary" data-remove-room-member="' + escapeHtml(m.id) + '" style="font-size:0.71rem;padding:4px 9px;color:var(--rose);">' + (isSelf ? 'Leave' : 'Remove') + '</button>'
              : '') +
          '</div>';
        }).join("");

        listEl.querySelectorAll("[data-remove-room-member]").forEach(btn => {
          btn.addEventListener("click", async () => {
            const uid = btn.getAttribute("data-remove-room-member");
            try {
              const res = await fetch("/api/communities/" + encodeURIComponent(room.id) + "/members/" + encodeURIComponent(uid), {
                method: "DELETE",
                headers: apiHeaders()
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Could not remove member");
              if (state.user && uid === state.user.id) {
                state.communities = state.communities.filter(c => c.id !== room.id);
                state.activeCommunityId = state.communities[0]?.id || null;
                closeModal("modal-room-members");
                renderDiscussionsView();
                showToast("You left the private chatroom.", "info");
              } else if (data.room) {
                const idx = state.communities.findIndex(c => c.id === room.id);
                if (idx >= 0) state.communities[idx] = data.room;
                renderRoomMembersRoster(data.room);
                renderDiscussionsView();
                showToast("Member removed from private chatroom.", "info");
              }
            } catch (err) {
              showToast(err.message, "error");
            }
          });
        });
      }

      // Wire Join by Code button & form
      document.getElementById("btn-open-join-private-room")?.addEventListener("click", () => {
        if (!requireSignedIn()) return;
        document.getElementById("input-join-room-code").value = "";
        openModal("modal-join-private-room");
      });

      document.getElementById("form-join-private-room")?.addEventListener("submit", async e => {
        e.preventDefault();
        if (!requireSignedIn()) return;
        const code = document.getElementById("input-join-room-code").value.trim().toUpperCase();
        if (!code) return;
        try {
          const res = await fetch("/api/communities/join-code", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({ inviteCode: code })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Invalid invite code");
          const joined = data.room;
          const idx = state.communities.findIndex(c => c.id === joined.id);
          if (idx >= 0) state.communities[idx] = joined;
          else state.communities.unshift(joined);
          state.activeCommunityId = joined.id;
          saveCommunities();
          closeModal("modal-join-private-room");
          renderDiscussionsView();
          showToast("🔑 Joined live private chatroom: " + joined.name, "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      // Wire Access & Invite button & copy code buttons
      document.getElementById("btn-manage-room-members")?.addEventListener("click", openRoomMembersModal);

      async function copyInviteCodeToClipboard(code) {
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code);
          showToast("📋 Private room code " + code + " copied! Share it to start a live chat.", "success");
        } catch (e) {
          showToast("Room Invite Code: " + code, "info");
        }
      }

      document.getElementById("btn-copy-room-invite-code")?.addEventListener("click", e => {
        copyInviteCodeToClipboard(e.currentTarget.dataset.inviteCode);
      });
      document.getElementById("btn-modal-copy-room-code")?.addEventListener("click", () => {
        copyInviteCodeToClipboard(document.getElementById("room-members-invite-code")?.textContent.trim());
      });

      // Wire Invite Member Form inside Access Modal
      document.getElementById("form-invite-room-member")?.addEventListener("submit", async e => {
        e.preventDefault();
        const room = (state.communities || []).find(r => r.id === state.activeCommunityId);
        if (!room) return;
        const uid = document.getElementById("select-invite-room-user").value;
        const email = document.getElementById("input-invite-room-email").value.trim();
        if (!uid && !email) {
          showToast("Select a SEN member or type an email to invite.", "warning");
          return;
        }
        try {
          const res = await fetch("/api/communities/" + encodeURIComponent(room.id) + "/members", {
            method: "POST",
            headers: { ...apiHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({ userId: uid || undefined, email: email || undefined })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not invite member");
          const idx = state.communities.findIndex(c => c.id === room.id);
          if (idx >= 0 && data.room) state.communities[idx] = data.room;
          document.getElementById("input-invite-room-email").value = "";
          openRoomMembersModal();
          renderDiscussionsView();
          showToast(data.message || "Member invited to private live chat!", "success");
        } catch (err) {
          showToast(err.message, "error");
        }
      });

      // Send live typing indicator over WebSocket while typing
      document.getElementById("input-chat-message")?.addEventListener("input", () => {
        if (!state.activeCommunityId || typeof _ws === "undefined" || !_ws || _ws.readyState !== 1) return;
        const now = Date.now();
        if (now - lastTypingSentAt > 1800) {
          lastTypingSentAt = now;
          try { _ws.send(JSON.stringify({ type: "typing", roomId: state.activeCommunityId, isTyping: true })); } catch (e) {}
        }
      });

      // Handle real-time presence, typing & private invite WS events
      window.handlePrivateChatWsPacket = function(packet) {
        if (packet.type === "room_presence" && packet.roomId === state.activeCommunityId) {
          const pillText = document.getElementById("chat-live-presence-text");
          const pill = document.getElementById("chat-live-presence-pill");
          const cnt = Math.max(1, Number(packet.onlineCount) || 1);
          if (pillText) pillText.textContent = "Live • " + cnt + " online";
          if (pill && Array.isArray(packet.onlineUsers)) {
            pill.title = "Online now: " + packet.onlineUsers.join(", ");
          }
          return;
        }
        if (packet.type === "room_typing" && packet.roomId === state.activeCommunityId) {
          const bar = document.getElementById("chat-typing-indicator");
          if (!bar) return;
          if (packet.isTyping) {
            bar.style.display = "flex";
            bar.textContent = "✍️ " + (packet.userName || "Someone") + " is typing...";
            clearTimeout(typingHideTimer);
            typingHideTimer = setTimeout(() => { bar.style.display = "none"; }, 3200);
          } else {
            bar.style.display = "none";
          }
          return;
        }
        if (packet.type === "private_room_invited" && packet.room) {
          const exists = state.communities.some(c => c.id === packet.room.id);
          if (!exists) {
            state.communities.unshift(packet.room);
            saveCommunities();
            if (typeof updateBadgeCounts === "function") updateBadgeCounts();
            if (state.activeView === "discussions") renderDiscussionsView();
            showToast("🔒 " + (packet.invitedBy || "A member") + ' invited you to private live chat: "' + packet.room.name + '"', "success");
          }
          return;
        }
        if (packet.type === "room_members_updated" && packet.room) {
          const idx = state.communities.findIndex(c => c.id === packet.room.id);
          if (idx >= 0) {
            state.communities[idx] = { ...state.communities[idx], ...packet.room, messages: state.communities[idx].messages || packet.room.messages };
            if (state.activeView === "discussions" && state.activeCommunityId === packet.room.id) {
              renderDiscussionsView();
            }
          }
        }
      };
    })();
`;

html = replaceOnce(html, '    })();\n\n  </script>', '    })();\n' + privateChatControllerJs + '\n  </script>', 'Private Live Chatrooms JS Controller');

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✓ Successfully upgraded Discussions & Chat with Private Live Chatrooms!');
