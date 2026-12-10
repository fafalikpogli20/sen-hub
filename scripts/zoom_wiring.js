      // ======================================================================
      // ZOOM REPLICA CONTROLLERS & EVENT LISTENERS
      // ======================================================================
      initVideoMeetings();

      // Launchpad Buttons
      const btnNewMeet = document.getElementById("zoom-tile-btn-new");
      if (btnNewMeet) btnNewMeet.addEventListener("click", () => startInstantMeeting());

      const btnJoinMeet = document.getElementById("zoom-tile-btn-join");
      if (btnJoinMeet) btnJoinMeet.addEventListener("click", () => openModal("modal-zoom-join"));

      const btnSchedMeet = document.getElementById("zoom-tile-btn-schedule");
      if (btnSchedMeet) {
        btnSchedMeet.addEventListener("click", () => {
          const dateInput = document.getElementById("zoom-sched-date");
          if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
          openModal("modal-zoom-schedule");
        });
      }

      const btnShareTile = document.getElementById("zoom-tile-btn-share");
      if (btnShareTile) {
        btnShareTile.addEventListener("click", () => {
          startInstantMeeting({ topic: "SEN Screen Sharing Session" });
          setTimeout(() => toggleScreenShare(), 500);
        });
      }

      const btnHeaderSched = document.getElementById("btn-zoom-schedule-header");
      if (btnHeaderSched) {
        btnHeaderSched.addEventListener("click", () => {
          const dateInput = document.getElementById("zoom-sched-date");
          if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
          openModal("modal-zoom-schedule");
        });
      }

      const btnQuickInvite = document.getElementById("btn-zoom-quick-invite");
      if (btnQuickInvite) {
        btnQuickInvite.addEventListener("click", () => {
          const list = document.getElementById("zoom-invite-partners-list");
          if (list) {
            const contacts = (state.contacts && state.contacts.length) ? state.contacts : [];
            list.innerHTML = contacts.map(c => `
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 10px; background: var(--bg-surface); border-radius: 8px; border: 1px solid var(--border-color);">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; font-size: 0.65rem; font-weight: 800;">${escapeHtml(getInitials(c.name))}</div>
                  <span style="font-size: 0.78rem; font-weight: 700;">${escapeHtml(c.name)} (${escapeHtml(c.company)})</span>
                </div>
                <button type="button" class="btn-secondary" style="padding: 3px 8px; font-size: 0.7rem;" onclick="showToast('Invitation dispatched to ${escapeHtml(c.name)}')">Invite &plus;</button>
              </div>
            `).join("");
          }
          openModal("modal-zoom-invite");
        });
      }

      const btnCopyPmi = document.getElementById("btn-copy-my-pmi");
      if (btnCopyPmi) {
        btnCopyPmi.addEventListener("click", () => {
          const link = "https://sen.network/meet/84920391102";
          if (navigator.clipboard) navigator.clipboard.writeText(link);
          showToast("📋 Personal Meeting Link copied: " + link);
        });
      }

      // Tab switcher in Meetings Hub
      const tabUpcoming = document.getElementById("tab-btn-upcoming-meetings");
      const tabRecorded = document.getElementById("tab-btn-recorded-meetings");
      const tabSettings = document.getElementById("tab-btn-zoom-settings");
      const pUpcoming = document.getElementById("zoom-panel-upcoming");
      const pRecorded = document.getElementById("zoom-panel-recordings");
      const pSettings = document.getElementById("zoom-panel-settings");

      if (tabUpcoming && tabRecorded && tabSettings) {
        tabUpcoming.addEventListener("click", () => {
          tabUpcoming.classList.add("active");
          tabRecorded.classList.remove("active");
          tabSettings.classList.remove("active");
          pUpcoming.style.display = "flex";
          pRecorded.style.display = "none";
          pSettings.style.display = "none";
        });
        tabRecorded.addEventListener("click", () => {
          tabRecorded.classList.add("active");
          tabUpcoming.classList.remove("active");
          tabSettings.classList.remove("active");
          pUpcoming.style.display = "none";
          pRecorded.style.display = "flex";
          pSettings.style.display = "none";
        });
        tabSettings.addEventListener("click", () => {
          tabSettings.classList.add("active");
          tabUpcoming.classList.remove("active");
          tabRecorded.classList.remove("active");
          pUpcoming.style.display = "none";
          pRecorded.style.display = "none";
          pSettings.style.display = "flex";
        });
      }

      // Forms
      const formJoin = document.getElementById("form-zoom-join-meeting");
      if (formJoin) {
        formJoin.addEventListener("submit", (e) => {
          e.preventDefault();
          const meetId = document.getElementById("zoom-input-join-id").value.trim();
          const name = document.getElementById("zoom-input-join-name").value.trim();
          const noAudio = document.getElementById("zoom-check-no-audio").checked;
          const noVideo = document.getElementById("zoom-check-no-video").checked;
          closeModal("modal-zoom-join");
          joinMeeting(meetId, { name, noAudio, noVideo });
        });
      }

      const formSched = document.getElementById("form-zoom-schedule-meeting");
      if (formSched) {
        formSched.addEventListener("submit", (e) => {
          e.preventDefault();
          const topic = document.getElementById("zoom-sched-topic").value.trim();
          const sDate = document.getElementById("zoom-sched-date").value;
          const sTime = document.getElementById("zoom-sched-time").value.trim();
          const dur = parseInt(document.getElementById("zoom-sched-duration").value, 10) || 45;
          const pcode = document.getElementById("zoom-sched-passcode").value.trim() || "492018";
          const waitingRoom = document.getElementById("zoom-sched-check-waiting-room").checked;
          const syncCal = document.getElementById("zoom-sched-check-sync-cal").checked;
          const shareChat = document.getElementById("zoom-sched-check-share-chat").checked;
          const notes = document.getElementById("zoom-sched-notes").value.trim();

          const num1 = Math.floor(100 + Math.random() * 900);
          const num2 = Math.floor(1000 + Math.random() * 9000);
          const num3 = Math.floor(1000 + Math.random() * 9000);
          const meetingNumber = `${num1} ${num2} ${num3}`;
          const newMeeting = {
            id: `meet-${Date.now()}`,
            meetingNumber: meetingNumber,
            topic: topic,
            hostName: state.user?.name ? `${state.user.name} (Host)` : "Alex Rivera (Host)",
            passcode: pcode,
            meetingType: "scheduled",
            scheduledDate: sDate,
            startTime: sTime,
            durationMinutes: dur,
            status: "scheduled",
            settings: { waitingRoom, allowShareScreen: true, muteOnEntry: false, hostVideo: true, participantVideo: true },
            notes: notes
          };

          if (!state.meetings) state.meetings = [];
          state.meetings.unshift(newMeeting);
          renderMeetingsView();
          closeModal("modal-zoom-schedule");

          if (syncCal) {
            const newApt = {
              id: `apt-zoom-${Date.now()}`,
              userId: "usr-admin",
              partnerId: "sen-meet",
              partnerName: "Alex Rivera",
              partnerRole: "Host & Executive Director, SEN",
              partnerAvatar: "AR",
              title: topic,
              appointmentDate: sDate,
              startTime: sTime,
              endTime: sTime,
              type: "video_conference",
              location: "SEN Meet HD (Zoom Room)",
              meetingLink: `https://sen.network/meet/${meetingNumber.replace(/\s+/g, '')}`,
              notes: notes,
              status: "confirmed",
              syncedFromPartner: false,
              roomId: "exec-boardroom",
              roomName: "Executive Boardroom"
            };
            if (!state.appointments) state.appointments = [];
            state.appointments.unshift(newApt);
            if (typeof renderAppointmentsList === "function") renderAppointmentsList();
          }

          if (shareChat && typeof shareMeetingInviteToChat === "function") {
            shareMeetingInviteToChat(newMeeting, "exec-boardroom", "Scheduled new SEN Video Conference");
          }

          showToast("✅ Video Meeting scheduled successfully!");
        });
      }

      // In-Meeting Bottom Controls
      const btnMute = document.getElementById("btn-zoom-toggle-mute");
      if (btnMute) btnMute.addEventListener("click", () => toggleMute());

      const btnVideo = document.getElementById("btn-zoom-toggle-video");
      if (btnVideo) btnVideo.addEventListener("click", () => toggleVideo());

      const btnScreen = document.getElementById("btn-zoom-toggle-screenshare");
      if (btnScreen) btnScreen.addEventListener("click", () => toggleScreenShare());

      const btnStopShare = document.getElementById("btn-zoom-stop-screenshare");
      if (btnStopShare) btnStopShare.addEventListener("click", () => toggleScreenShare());

      const btnRecord = document.getElementById("btn-zoom-toggle-record");
      if (btnRecord) btnRecord.addEventListener("click", () => toggleRecording());

      const btnReact = document.getElementById("btn-zoom-toggle-reactions");
      const popReact = document.getElementById("zoom-reactions-popover");
      if (btnReact && popReact) {
        btnReact.addEventListener("click", (e) => {
          e.stopPropagation();
          popReact.classList.toggle("open");
        });
      }

      document.querySelectorAll(".zoom-emoji-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          sendMeetingReaction(btn.dataset.reaction || "👏");
        });
      });

      const btnRaiseHand = document.getElementById("btn-zoom-popover-hand");
      if (btnRaiseHand) btnRaiseHand.addEventListener("click", () => toggleRaiseHand());

      const btnParticipants = document.getElementById("btn-zoom-toggle-participants");
      if (btnParticipants) btnParticipants.addEventListener("click", () => toggleMeetingDrawer("participants"));

      const btnChatDrawer = document.getElementById("btn-zoom-toggle-chat");
      if (btnChatDrawer) btnChatDrawer.addEventListener("click", () => toggleMeetingDrawer("chat"));

      const btnNotesDrawer = document.getElementById("btn-zoom-toggle-notes");
      if (btnNotesDrawer) btnNotesDrawer.addEventListener("click", () => toggleMeetingDrawer("notes"));

      const btnEnd = document.getElementById("btn-zoom-end-meeting");
      if (btnEnd) btnEnd.addEventListener("click", () => endMeeting(true));

      const btnSec = document.getElementById("btn-zoom-security");
      if (btnSec) btnSec.addEventListener("click", () => openModal("modal-zoom-security"));

      const btnMinPip = document.getElementById("btn-zoom-minimize-pip");
      if (btnMinPip) btnMinPip.addEventListener("click", () => minimizeMeetingToPip());

      const pipWidget = document.getElementById("zoom-pip-widget");
      if (pipWidget) pipWidget.addEventListener("click", (e) => {
        if (e.target && e.target.id === "btn-zoom-pip-close") {
          e.stopPropagation();
          endMeeting(false);
        } else {
          restoreMeetingFromPip();
        }
      });

      // Close drawer buttons
      document.querySelectorAll("[data-close-drawer]").forEach(btn => {
        btn.addEventListener("click", () => {
          const dName = btn.dataset.closeDrawer;
          const el = document.getElementById(`zoom-drawer-${dName}`);
          if (el) el.classList.remove("open");
        });
      });

      // Meeting Chat Send
      const formMeetingChat = document.getElementById("form-zoom-send-chat");
      if (formMeetingChat) {
        formMeetingChat.addEventListener("submit", (e) => {
          e.preventDefault();
          const inp = document.getElementById("input-zoom-chat-msg");
          const msg = inp.value.trim();
          if (!msg) return;
          const chatList = document.getElementById("zoom-chat-messages");
          if (chatList) {
            const item = document.createElement("div");
            item.style.cssText = "background: rgba(14, 114, 237, 0.15); border: 1px solid rgba(14, 114, 237, 0.3); padding: 8px 12px; border-radius: 8px; font-size: 0.78rem;";
            item.innerHTML = `
              <div style="display: flex; justify-content: space-between; color: #94a3b8; font-size: 0.68rem; margin-bottom: 2px;">
                <span style="font-weight: 700; color: #38bdf8;">You (Host)</span>
                <span>Just now</span>
              </div>
              <div style="color: #fff;">${escapeHtml(msg)}</div>
            `;
            chatList.appendChild(item);
            chatList.scrollTop = chatList.scrollHeight;
          }
          inp.value = "";
        });
      }

      // Notes save to calendar
      const btnSaveNotesCal = document.getElementById("btn-zoom-save-notes-cal");
      if (btnSaveNotesCal) {
        btnSaveNotesCal.addEventListener("click", () => {
          const txt = document.getElementById("textarea-zoom-live-notes").value;
          if (state.activeMeeting) state.activeMeeting.notes = txt;
          showToast("📝 Meeting notes attached to session and calendar!");
        });
      }

      const btnCopyNotes = document.getElementById("btn-zoom-copy-notes");
      if (btnCopyNotes) {
        btnCopyNotes.addEventListener("click", () => {
          const txt = document.getElementById("textarea-zoom-live-notes").value;
          if (navigator.clipboard) navigator.clipboard.writeText(txt);
          showToast("📋 Meeting notes copied to clipboard!");
        });
      }

      // Copy invite buttons
      const btnCopySnippet = document.getElementById("btn-zoom-copy-snippet");
      if (btnCopySnippet) {
        btnCopySnippet.addEventListener("click", () => copyMeetingInvitation());
      }

      // Delegated clicks for meeting actions in list
      document.addEventListener("click", (e) => {
        const btnStart = e.target.closest("[data-launch-meeting]");
        if (btnStart) {
          const mId = btnStart.dataset.launchMeeting;
          joinMeeting(mId);
          return;
        }

        const btnCopy = e.target.closest("[data-copy-zoom-invite]");
        if (btnCopy) {
          const mId = btnCopy.dataset.copyZoomInvite;
          copyMeetingInvitation(mId);
          return;
        }

        const btnShare = e.target.closest("[data-share-zoom-chat]");
        if (btnShare) {
          const mId = btnShare.dataset.shareZoomChat;
          const meet = (state.meetings || []).find(m => m.id === mId);
          if (meet && typeof shareMeetingInviteToChat === "function") {
            shareMeetingInviteToChat(meet, "exec-boardroom", "Join active video conference");
            showToast("📢 Invitation broadcast to Executive Boardroom!");
          }
          return;
        }

        const btnDel = e.target.closest("[data-delete-zoom-meeting]");
        if (btnDel) {
          const mId = btnDel.dataset.deleteZoomMeeting;
          if (confirm("Cancel this scheduled video meeting?")) {
            state.meetings = state.meetings.filter(m => m.id !== mId);
            renderMeetingsView();
            showToast("Meeting cancelled.");
          }
          return;
        }

        // Cross-linking: clicking "Join Session ↗" in Calendar cards opens SEN Meet
        const btnCalJoin = e.target.closest("[data-join-video-meeting]");
        if (btnCalJoin) {
          const aptId = btnCalJoin.dataset.joinVideoMeeting;
          const apt = (state.appointments || []).find(a => a.id === aptId);
          switchView("meetings");
          joinMeeting(aptId, { topic: apt?.title || "Calendar Business Meeting" });
          return;
        }
      });
