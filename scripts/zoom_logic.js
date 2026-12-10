    // ==========================================================================
    // SEN MEET & VIDEO CONFERENCES MODULE (ZOOM REPLICA)
    // ==========================================================================

    let _zoomClockInterval = null;
    let _zoomRecInterval = null;

    function getDefaultVideoMeetings() {
      return [
        {
          id: "meet-exec-board",
          meetingNumber: "849 2039 1102",
          topic: "Executive Boardroom: Q3 Financial & Equity Milestones",
          hostName: "Alex Rivera (Host)",
          passcode: "492018",
          meetingType: "scheduled",
          scheduledDate: "2026-11-30",
          startTime: "10:30 AM",
          durationMinutes: 60,
          status: "scheduled",
          settings: { waitingRoom: true, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true },
          notes: "Confidential review of Q3 balance sheets, escrow milestone release authorizations, and partner equity expansion."
        },
        {
          id: "meet-elena-sync",
          meetingNumber: "912 4051 8831",
          topic: "Studio Frame: Brand Guidelines & Design Tokens Sync",
          hostName: "Elena Rostova",
          passcode: "882190",
          meetingType: "scheduled",
          scheduledDate: "2026-12-01",
          startTime: "02:00 PM",
          durationMinutes: 45,
          status: "scheduled",
          settings: { waitingRoom: false, allowShareScreen: true, muteOnEntry: true, hostVideo: true, participantVideo: true },
          notes: "Walkthrough of design tokens CSS export, brand color palettes, and component library documentation."
        },
        {
          id: "meet-finsignal-escrow",
          meetingNumber: "721 9904 3144",
          topic: "FinSignal: Smart Escrow Dispute Shield & Payout Rails",
          hostName: "Liam Koster",
          passcode: "314400",
          meetingType: "scheduled",
          scheduledDate: "2026-12-02",
          startTime: "03:30 PM",
          durationMinutes: 45,
          status: "scheduled",
          settings: { waitingRoom: true, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true },
          notes: "Review multi-sig cryptographic approvals for contractor milestone releases."
        }
      ];
    }

    function initVideoMeetings() {
      if (!state.meetings || state.meetings.length === 0) {
        state.meetings = getDefaultVideoMeetings();
      }
      state.activeMeeting = null;
      state.meetingInCall = false;
      state.meetingLocalStream = null;
      state.meetingScreenStream = null;
      state.meetingMuted = false;
      state.meetingVideoStopped = false;
      state.meetingScreenSharing = false;
      state.meetingRecording = true;
      state.meetingRecordingSeconds = 252;
      state.meetingHandRaised = false;
      state.meetingViewMode = 'gallery';
      state.meetingDrawer = null;

      updateZoomLiveClock();
      if (!_zoomClockInterval) {
        _zoomClockInterval = setInterval(updateZoomLiveClock, 1000);
      }

      if (typeof fetch !== "undefined") {
        fetch("/api/meetings")
          .then(r => r.ok ? r.json() : null)
          .then(data => {
            if (Array.isArray(data) && data.length > 0) {
              state.meetings = data;
              if (state.activeView === "meetings") renderMeetingsView();
            }
          })
          .catch(e => console.warn("Notice: Local video meetings store active."));
      }
    }

    function updateZoomLiveClock() {
      const clockEl = document.getElementById("zoom-live-clock");
      const dateEl = document.getElementById("zoom-live-date");
      if (!clockEl || !dateEl) return;

      const now = new Date();
      let hours = now.getHours();
      const mins = String(now.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      clockEl.textContent = `${hours}:${mins} ${ampm}`;

      const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
      dateEl.textContent = now.toLocaleDateString('en-US', options);
    }

    function renderMeetingsView() {
      const panelUpcoming = document.getElementById("zoom-panel-upcoming");
      const badgeCount = document.getElementById("zoom-badge-upcoming-count");
      const navBadge = document.getElementById("badge-meetings-count");
      if (!panelUpcoming) return;

      const meetings = state.meetings || [];
      const scheduled = meetings.filter(m => m.status !== "ended");
      if (badgeCount) badgeCount.textContent = scheduled.length;
      if (navBadge) navBadge.textContent = scheduled.length ? "LIVE" : "0";

      if (scheduled.length === 0) {
        panelUpcoming.innerHTML = `
          <div style="text-align: center; padding: 48px 20px; background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
            <div style="font-size: 2.2rem; margin-bottom: 8px;">📹</div>
            <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0 0 4px 0;">No Upcoming Video Meetings</h4>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0 0 16px 0;">Start an instant video meeting or schedule a conference with network partners.</p>
            <button type="button" class="btn-primary" onclick="startInstantMeeting()" style="background: var(--zoom-blue);">+ Start Instant Meeting</button>
          </div>
        `;
        return;
      }

      panelUpcoming.innerHTML = scheduled.map(m => {
        const parts = (m.scheduledDate || "2026-11-30").split("-");
        const day = parts[2] || "30";
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        const mon = months[parseInt(parts[1], 10) - 1] || "NOV";

        return `
          <div class="zoom-meeting-card" data-meeting-id="${escapeHtml(m.id)}">
            <div class="zoom-card-left">
              <div class="zoom-date-badge">
                <span class="day-num">${escapeHtml(day)}</span>
                <span class="day-mon">${escapeHtml(mon)}</span>
              </div>
              <div>
                <h4 class="zoom-card-topic">${escapeHtml(m.topic)}</h4>
                <div class="zoom-card-meta">
                  <span>⏰ ${escapeHtml(m.startTime || '10:00 AM')} (${m.durationMinutes || 45} mins)</span>
                  <span>🆔 ${escapeHtml(m.meetingNumber || '849 2039 1102')}</span>
                  <span>🔑 Passcode: ${escapeHtml(m.passcode || '492018')}</span>
                  <span>👤 Host: ${escapeHtml(m.hostName || 'You (Host)')}</span>
                </div>
              </div>
            </div>
            <div class="zoom-card-actions">
              <button type="button" class="btn-zoom-start" data-launch-meeting="${escapeHtml(m.id)}">
                <span>Start ↗</span>
              </button>
              <button type="button" class="btn-secondary" data-copy-zoom-invite="${escapeHtml(m.id)}" style="padding: 8px 14px; font-size: 0.78rem;">
                <span>📋 Copy Invitation</span>
              </button>
              <button type="button" class="btn-secondary" data-share-zoom-chat="${escapeHtml(m.id)}" style="padding: 8px 14px; font-size: 0.78rem;">
                <span>💬 Share to Chat</span>
              </button>
              <button type="button" class="btn-secondary" data-delete-zoom-meeting="${escapeHtml(m.id)}" title="Cancel Meeting" style="padding: 8px 10px; font-size: 0.78rem; color: #ef4444;">
                <span>🗑️</span>
              </button>
            </div>
          </div>
        `;
      }).join("");
    }

    function startInstantMeeting(options = {}) {
      const num1 = Math.floor(100 + Math.random() * 900);
      const num2 = Math.floor(1000 + Math.random() * 9000);
      const num3 = Math.floor(1000 + Math.random() * 9000);
      const newMeet = {
        id: `meet-instant-${Date.now()}`,
        meetingNumber: `${num1} ${num2} ${num3}`,
        topic: options.topic || "SEN Instant Deal Studio & Executive Sync",
        hostName: state.user?.name ? `${state.user.name} (Host)` : "Alex Rivera (Host)",
        passcode: String(Math.floor(100000 + Math.random() * 900000)),
        meetingType: "instant",
        scheduledDate: new Date().toISOString().split("T")[0],
        startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        durationMinutes: 45,
        status: "active",
        settings: { waitingRoom: true, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true },
        notes: options.notes || ""
      };

      if (!state.meetings) state.meetings = [];
      state.meetings.unshift(newMeet);
      renderMeetingsView();
      launchMeetingRoom(newMeet);

      if (typeof fetch !== "undefined") {
        fetch("/api/meetings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newMeet)
        }).catch(e => {});
      }
    }

    function joinMeeting(meetingId, options = {}) {
      let target = (state.meetings || []).find(m => m.id === meetingId || m.meetingNumber === meetingId);
      if (!target) {
        target = {
          id: meetingId || `meet-${Date.now()}`,
          meetingNumber: meetingId.includes(" ") ? meetingId : "849 2039 1102",
          topic: options.topic || "SEN Video Conference",
          hostName: "Alex Rivera (Host)",
          passcode: "492018",
          meetingType: "joined",
          scheduledDate: new Date().toISOString().split("T")[0],
          startTime: "10:30 AM",
          durationMinutes: 45,
          status: "active",
          settings: { waitingRoom: false, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true },
          notes: ""
        };
        if (!state.meetings) state.meetings = [];
        state.meetings.unshift(target);
      }
      launchMeetingRoom(target, options);
    }

    function launchMeetingRoom(meeting, options = {}) {
      state.activeMeeting = meeting;
      state.meetingInCall = true;

      const topicEl = document.getElementById("zoom-current-topic");
      if (topicEl) topicEl.textContent = meeting.topic;

      const roomEl = document.getElementById("zoom-meeting-room");
      if (roomEl) roomEl.classList.add("active");

      const pipWidget = document.getElementById("zoom-pip-widget");
      if (pipWidget) pipWidget.classList.remove("active");

      requestCameraAndMic({
        noAudio: options.noAudio || false,
        noVideo: options.noVideo || false
      });

      startRecTimer();

      if (typeof SenAudio !== "undefined" && typeof SenAudio.playChime === "function") {
        SenAudio.playChime();
      }

      showToast(`📹 Joined video meeting: ${meeting.topic}`);
    }

    async function requestCameraAndMic(prefs = {}) {
      const localVideo = document.getElementById("zoom-local-video");
      const localAvatar = document.getElementById("zoom-local-avatar");
      const tagMic = document.getElementById("zoom-local-tag-mic");
      const labelMute = document.getElementById("zoom-label-mute");
      const labelVideo = document.getElementById("zoom-label-video");

      if (prefs.noAudio) {
        state.meetingMuted = true;
        if (tagMic) tagMic.textContent = "🔇";
        if (labelMute) labelMute.textContent = "Unmute";
      } else {
        state.meetingMuted = false;
        if (tagMic) tagMic.textContent = "🎙️";
        if (labelMute) labelMute.textContent = "Mute";
      }

      if (prefs.noVideo) {
        state.meetingVideoStopped = true;
        if (localVideo) localVideo.style.display = "none";
        if (localAvatar) localAvatar.style.display = "flex";
        if (labelVideo) labelVideo.textContent = "Start Video";
        return;
      }

      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function") {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: true
          });
          state.meetingLocalStream = stream;
          if (localVideo) {
            localVideo.srcObject = stream;
            localVideo.style.display = "block";
          }
          if (localAvatar) localAvatar.style.display = "none";
          state.meetingVideoStopped = false;
          if (labelVideo) labelVideo.textContent = "Stop Video";
          return;
        } catch(err) {
          console.warn("Camera access fallback (permission or no hardware):", err.message);
        }
      }

      if (localVideo) localVideo.style.display = "none";
      if (localAvatar) localAvatar.style.display = "flex";
      state.meetingVideoStopped = true;
      if (labelVideo) labelVideo.textContent = "Start Video";
    }

    function toggleMute() {
      state.meetingMuted = !state.meetingMuted;
      const tagMic = document.getElementById("zoom-local-tag-mic");
      const labelMute = document.getElementById("zoom-label-mute");
      const pipMic = document.getElementById("zoom-pip-mic-icon");
      const btnTool = document.getElementById("btn-zoom-toggle-mute");

      if (state.meetingLocalStream) {
        state.meetingLocalStream.getAudioTracks().forEach(track => {
          track.enabled = !state.meetingMuted;
        });
      }

      if (state.meetingMuted) {
        if (tagMic) tagMic.textContent = "🔇";
        if (labelMute) labelMute.textContent = "Unmute";
        if (pipMic) pipMic.textContent = "🔇";
        if (btnTool) btnTool.classList.add("alert-off");
        showToast("Microphone muted");
      } else {
        if (tagMic) tagMic.textContent = "🎙️";
        if (labelMute) labelMute.textContent = "Mute";
        if (pipMic) pipMic.textContent = "🎙️";
        if (btnTool) btnTool.classList.remove("alert-off");
        showToast("Microphone unmuted");
      }
    }

    function toggleVideo() {
      state.meetingVideoStopped = !state.meetingVideoStopped;
      const localVideo = document.getElementById("zoom-local-video");
      const localAvatar = document.getElementById("zoom-local-avatar");
      const labelVideo = document.getElementById("zoom-label-video");
      const btnTool = document.getElementById("btn-zoom-toggle-video");

      if (state.meetingLocalStream) {
        state.meetingLocalStream.getVideoTracks().forEach(track => {
          track.enabled = !state.meetingVideoStopped;
        });
      }

      if (state.meetingVideoStopped) {
        if (localVideo) localVideo.style.display = "none";
        if (localAvatar) localAvatar.style.display = "flex";
        if (labelVideo) labelVideo.textContent = "Start Video";
        if (btnTool) btnTool.classList.add("alert-off");
        showToast("Camera stopped");
      } else {
        if (localVideo) localVideo.style.display = "block";
        if (localAvatar) localAvatar.style.display = "none";
        if (labelVideo) labelVideo.textContent = "Stop Video";
        if (btnTool) btnTool.classList.remove("alert-off");
        showToast("Camera started");
      }
    }

    async function toggleScreenShare() {
      const banner = document.getElementById("zoom-screenshare-banner");
      const btnShare = document.getElementById("btn-zoom-toggle-screenshare");

      if (state.meetingScreenSharing) {
        if (state.meetingScreenStream) {
          state.meetingScreenStream.getTracks().forEach(t => t.stop());
          state.meetingScreenStream = null;
        }
        state.meetingScreenSharing = false;
        if (banner) banner.style.display = "none";
        if (btnShare) btnShare.classList.remove("active");
        showToast("Stopped screen sharing");
        return;
      }

      if (navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === "function") {
        try {
          const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
          state.meetingScreenStream = screenStream;
          state.meetingScreenSharing = true;
          if (banner) banner.style.display = "flex";
          if (btnShare) btnShare.classList.add("active");

          screenStream.getVideoTracks()[0].onended = () => {
            toggleScreenShare();
          };

          showToast("Screen sharing started");
          return;
        } catch(e) {
          console.warn("Screen share prompt cancelled or blocked:", e);
        }
      }

      state.meetingScreenSharing = true;
      if (banner) banner.style.display = "flex";
      if (btnShare) btnShare.classList.add("active");
      showToast("🖥️ Screen sharing simulated: SEN Q4 Consortium Deck");
    }

    function toggleRecording() {
      state.meetingRecording = !state.meetingRecording;
      const recInd = document.getElementById("zoom-header-rec");
      const labelRec = document.getElementById("zoom-label-record");

      if (state.meetingRecording) {
        if (recInd) recInd.style.display = "flex";
        if (labelRec) labelRec.textContent = "Pause REC";
        showToast("🔴 Recording meeting (Cloud HD)");
      } else {
        if (recInd) recInd.style.display = "none";
        if (labelRec) labelRec.textContent = "Record";
        showToast("Recording paused");
      }
    }

    function startRecTimer() {
      if (_zoomRecInterval) clearInterval(_zoomRecInterval);
      _zoomRecInterval = setInterval(() => {
        if (!state.meetingRecording || !state.meetingInCall) return;
        state.meetingRecordingSeconds++;
        const s = state.meetingRecordingSeconds;
        const hrs = String(Math.floor(s / 3600)).padStart(2, "0");
        const mins = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
        const secs = String(s % 60).padStart(2, "0");
        const timerEl = document.getElementById("zoom-rec-timer-text");
        if (timerEl) {
          timerEl.textContent = hrs > 0 ? `REC ${hrs}:${mins}:${secs}` : `REC ${mins}:${secs}`;
        }
      }, 1000);
    }

    function sendMeetingReaction(emoji) {
      const container = document.getElementById("zoom-reactions-floating-container");
      if (container) {
        const bubble = document.createElement("div");
        bubble.className = "zoom-reaction-bubble";
        bubble.textContent = emoji;
        bubble.style.left = `${20 + Math.random() * 60}%`;
        container.appendChild(bubble);
        setTimeout(() => bubble.remove(), 2300);
      }

      const popover = document.getElementById("zoom-reactions-popover");
      if (popover) popover.classList.remove("open");

      if (typeof _ws !== "undefined" && _ws && _ws.readyState === 1) {
        _ws.send(JSON.stringify({
          type: "meeting_reaction",
          meetingId: state.activeMeeting?.id,
          emoji: emoji,
          sender: state.user?.name || "Alex Rivera"
        }));
      }
    }

    function toggleRaiseHand() {
      state.meetingHandRaised = !state.meetingHandRaised;
      const handPill = document.getElementById("zoom-local-hand-pill");
      const btnHand = document.getElementById("btn-zoom-popover-hand");

      if (state.meetingHandRaised) {
        if (handPill) handPill.style.display = "flex";
        if (btnHand) btnHand.innerHTML = "<span>✋ Lower Hand</span>";
        showToast("✋ Hand raised to speaker queue");
      } else {
        if (handPill) handPill.style.display = "none";
        if (btnHand) btnHand.innerHTML = "<span>✋ Raise Hand</span>";
        showToast("Hand lowered");
      }

      const popover = document.getElementById("zoom-reactions-popover");
      if (popover) popover.classList.remove("open");
    }

    function toggleMeetingDrawer(drawerName) {
      const drawers = ["participants", "chat", "notes"];
      drawers.forEach(d => {
        const el = document.getElementById(`zoom-drawer-${d}`);
        if (!el) return;
        if (d === drawerName) {
          const isOpen = el.classList.contains("open");
          el.classList.toggle("open", !isOpen);
          state.meetingDrawer = isOpen ? null : drawerName;
        } else {
          el.classList.remove("open");
        }
      });
    }

    function minimizeMeetingToPip() {
      const room = document.getElementById("zoom-meeting-room");
      const pip = document.getElementById("zoom-pip-widget");
      const pipTopic = document.getElementById("zoom-pip-topic");

      if (room) room.classList.remove("active");
      if (pip) {
        pip.classList.add("active");
        if (pipTopic) pipTopic.textContent = state.activeMeeting?.topic || "SEN Meet (In Call)";
      }

      showToast("📹 Video meeting minimized to Picture-in-Picture. You can browse other SEN tabs.");
    }

    function restoreMeetingFromPip() {
      const room = document.getElementById("zoom-meeting-room");
      const pip = document.getElementById("zoom-pip-widget");

      if (pip) pip.classList.remove("active");
      if (room) room.classList.add("active");
      switchView("meetings");
    }

    function endMeeting(forAll = false) {
      if (!confirm(forAll ? "End meeting for all participants?" : "Leave video meeting?")) return;

      if (state.meetingLocalStream) {
        state.meetingLocalStream.getTracks().forEach(t => t.stop());
        state.meetingLocalStream = null;
      }
      if (state.meetingScreenStream) {
        state.meetingScreenStream.getTracks().forEach(t => t.stop());
        state.meetingScreenStream = null;
      }

      if (_zoomRecInterval) clearInterval(_zoomRecInterval);

      const room = document.getElementById("zoom-meeting-room");
      const pip = document.getElementById("zoom-pip-widget");
      if (room) room.classList.remove("active");
      if (pip) pip.classList.remove("active");

      state.meetingInCall = false;
      state.activeMeeting = null;

      showToast("Meeting ended successfully.");
    }

    function copyMeetingInvitation(meetingId) {
      const m = (state.meetings || []).find(item => item.id === meetingId) || state.activeMeeting || {
        topic: "SEN Executive Strategy & Escrow Review",
        scheduledDate: "2026-11-30",
        startTime: "10:30 AM",
        meetingNumber: "849 2039 1102",
        passcode: "492018"
      };

      const inviteText = `Alex Rivera is inviting you to a scheduled SEN Video Meeting.

Topic: ${m.topic}
Time: ${m.scheduledDate || 'Nov 30, 2026'} ${m.startTime || '10:30 AM'} Universal

Join SEN Video Meeting
https://sen.network/meet/${(m.meetingNumber || '84920391102').replace(/\s+/g, '')}

Meeting ID: ${m.meetingNumber || '849 2039 1102'}
Passcode: ${m.passcode || '492018'}`;

      if (navigator.clipboard) {
        navigator.clipboard.writeText(inviteText);
        showToast("📋 Formatted Zoom invitation copied to clipboard!");
      }
      return inviteText;
    }
