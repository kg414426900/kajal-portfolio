/**
 * ============================================================================
 * KAJAL GUPTA PORTFOLIO — PROTECTED OWNER PORTAL CONTROLLER
 * ============================================================================
 */

(() => {
  "use strict";

  const themeToggle = document.getElementById("themeToggle");
  const colorMeta = document.querySelector('meta[name="color-scheme"]');
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function initTheme() {
    const getSystem = () => (darkQuery.matches ? "dark" : "light");
    const getStored = () => {
      try {
        const v = localStorage.getItem("color-scheme");
        return v === "light" || v === "dark" ? v : null;
      } catch {
        return null;
      }
    };
    const apply = (val) => {
      if (colorMeta) colorMeta.content = val ?? "light dark";
      if (val) document.documentElement.dataset.theme = val;
      else delete document.documentElement.dataset.theme;
    };

    apply(getStored());
    themeToggle?.addEventListener("click", () => {
      const current = getStored() ?? getSystem();
      const target = current === "dark" ? "light" : "dark";
      if (target === getSystem()) {
        try { localStorage.removeItem("color-scheme"); } catch {}
        apply(null);
      } else {
        try { localStorage.setItem("color-scheme", target); } catch {}
        apply(target);
      }
    });
  }

  function showStatus(el, message, isError = false) {
    if (!el) return;
    el.hidden = false;
    el.className = `form-status ${isError ? "is-error" : "is-success"}`;
    el.textContent = message;
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  const noticeEl = document.getElementById("ownerConnectionNotice");
  const setupSec = document.getElementById("setupSection");
  const loginSec = document.getElementById("loginSection");
  const dashSec = document.getElementById("dashboardSection");

  async function refreshAuthView() {
    try {
      const res = await fetch("/api/auth/status", { credentials: "same-origin" });
      if (!res.ok) throw new Error("Backend unavailable");
      const status = await res.json();

      noticeEl.hidden = true;
      setupSec.hidden = !status.needsSetup;
      loginSec.hidden = status.needsSetup || status.authenticated;
      dashSec.hidden = !status.authenticated;

      if (status.authenticated) {
        await Promise.all([loadPortfolioStatus(), loadMessages()]);
      }
    } catch {
      noticeEl.hidden = false;
      setupSec.hidden = true;
      loginSec.hidden = true;
      dashSec.hidden = true;
    }
  }

  async function loadPortfolioStatus() {
    const res = await fetch("/api/portfolio-status", { credentials: "same-origin" });
    if (!res.ok) return;
    const data = await res.json();

    const resumeState = document.getElementById("ownerResumeState");
    const previewLink = document.getElementById("ownerResumePreviewLink");
    const deleteBtn = document.getElementById("ownerResumeDeleteBtn");

    if (data.resumeAvailable) {
      resumeState.textContent = `Active Resume: ${data.resumeFileName} (Visitors can view & download read-only.)`;
      previewLink.hidden = false;
      deleteBtn.hidden = false;
    } else {
      resumeState.textContent = "No Resume PDF uploaded yet. Visitors currently see 'Resume in Preparation'.";
      previewLink.hidden = true;
      deleteBtn.hidden = true;
    }

    const photoImg = document.getElementById("ownerPhotoImg");
    if (photoImg && data.profilePhotoUrl) {
      photoImg.src = data.profilePhotoUrl;
    }

    renderVoiceStudio(data.voiceTracks || {});
    renderCustomPortfolioItems(data.customProjects || [], data.customCertificates || []);
  }

  function renderCustomPortfolioItems(projects, certs) {
    const projList = document.getElementById("customProjectsList");
    const certList = document.getElementById("customCertsList");

    if (projList) {
      projList.innerHTML = "";
      projects.forEach((p) => {
        const card = document.createElement("div");
        card.className = "owner-message-card";
        const row = document.createElement("div");
        row.className = "owner-message-head";
        const strong = document.createElement("strong");
        strong.textContent = `${p.title} (${p.category})`;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-ghost btn-sm";
        del.textContent = "Delete";
        del.addEventListener("click", async () => {
          const r = await fetch(`/api/owner/projects?id=${encodeURIComponent(p.id)}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
          if (r.ok) await loadPortfolioStatus();
        });
        row.appendChild(strong);
        row.appendChild(del);
        card.appendChild(row);
        projList.appendChild(card);
      });
    }

    if (certList) {
      certList.innerHTML = "";
      certs.forEach((c) => {
        const card = document.createElement("div");
        card.className = "owner-message-card";
        const row = document.createElement("div");
        row.className = "owner-message-head";
        const strong = document.createElement("strong");
        strong.textContent = `${c.title} — ${c.organization}`;
        const del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-ghost btn-sm";
        del.textContent = "Delete";
        del.addEventListener("click", async () => {
          const r = await fetch(`/api/owner/certificates?id=${encodeURIComponent(c.id)}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
          if (r.ok) await loadPortfolioStatus();
        });
        row.appendChild(strong);
        row.appendChild(del);
        card.appendChild(row);
        certList.appendChild(card);
      });
    }
  }

  const VOICE_SLIDE_SCRIPTS = [
    {
      key: "slide-1",
      title: "Slide 1 — Welcome Greeting",
      script:
        "Hey! Hello! Welcome to Kajal Gupta's portfolio! Let's explore her work and journey together.",
    },
    {
      key: "slide-2",
      title: "Slide 2 — Hero Introduction",
      script:
        "Hi, I'm Kajal Gupta, a Software Developer and AI and ML Enthusiast studying B.Tech CSAIML at JUET Guna.",
    },
    {
      key: "slide-3",
      title: "Slide 3 — About Me",
      script:
        "I am from Indore, Madhya Pradesh, currently in my second year, third semester, passionate about software development and AI.",
    },
    {
      key: "slide-4",
      title: "Slide 4 — Technical Skills",
      script:
        "My skills include HTML5, CSS3, JavaScript, React.js, Python, C++, MySQL, Git, GitHub, Data Structures, OOP, and AI/ML fundamentals.",
    },
    {
      key: "slide-5",
      title: "Slide 5 — Projects",
      script:
        "My projects include an Arduino-Based Line-Following Robot Car and Career Catalyst, a collaborative student portal concept.",
    },
    {
      key: "slide-6",
      title: "Slide 6 — Certificates",
      script:
        "I have completed Yuva AI for All from NASSCOM FutureSkills Prime and AI for Beginners from HP LIFE.",
    },
    {
      key: "slide-7",
      title: "Slide 7 — Education & Opportunities",
      script:
        "I am pursuing B.Tech in CSAIML at JUET Guna and am open to internships, hackathons, and technical collaborations.",
    },
    {
      key: "slide-8",
      title: "Slide 8 — Contact",
      script:
        "Thank you for visiting my portfolio! Reach out at kg414426@gmail.com or connect via LinkedIn and GitHub.",
    },
  ];

  let activeRecorder = null;
  let activeMicStream = null;
  let recordingKey = null;

  function renderVoiceStudio(voiceTracks) {
    const listEl = document.getElementById("voiceStudioList");
    const voiceState = document.getElementById("ownerVoiceState");
    const voiceStatusEl = document.getElementById("ownerVoiceStatus");
    if (!listEl) return;
    listEl.innerHTML = "";

    const recordedCount = VOICE_SLIDE_SCRIPTS.filter((s) => Boolean(voiceTracks[s.key])).length;
    if (voiceState) {
      voiceState.textContent =
        recordedCount > 0
          ? `${recordedCount} of ${VOICE_SLIDE_SCRIPTS.length} slides have your real voice active! Visitors hear your voice when running the Portfolio Tour.`
          : "No voice clips saved yet. Click 'Record (Mic)' and read the English lines below (or upload an audio note) so visitors hear your real human voice.";
    }

    VOICE_SLIDE_SCRIPTS.forEach((slide) => {
      const card = document.createElement("div");
      card.className = "owner-message-card";

      const head = document.createElement("div");
      head.className = "owner-message-head";
      const titleEl = document.createElement("strong");
      titleEl.textContent = slide.title;
      const badge = document.createElement("span");
      badge.className = "field-hint";
      badge.textContent = voiceTracks[slide.key] ? "Your Voice Saved" : "Not recorded yet";
      head.appendChild(titleEl);
      head.appendChild(badge);

      const scriptEl = document.createElement("p");
      scriptEl.className = "project-description";
      scriptEl.textContent = `Read aloud: "${slide.script}"`;

      card.appendChild(head);
      card.appendChild(scriptEl);

      if (voiceTracks[slide.key]) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = voiceTracks[slide.key];
        audio.style.width = "100%";
        audio.style.maxWidth = "420px";
        card.appendChild(audio);
      }

      const controls = document.createElement("div");
      controls.className = "owner-controls";

      const isThisRecording = recordingKey === slide.key && activeRecorder?.state === "recording";
      const recBtn = document.createElement("button");
      recBtn.type = "button";
      recBtn.className = isThisRecording ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
      recBtn.textContent = isThisRecording
        ? "Stop & Save Recording"
        : voiceTracks[slide.key]
        ? "Re-record (Mic)"
        : "Record (Mic)";

      recBtn.addEventListener("click", async () => {
        if (activeRecorder && activeRecorder.state === "recording") {
          activeRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !("MediaRecorder" in window)) {
          return showStatus(voiceStatusEl, "Microphone recording unavailable. Upload an audio file instead.", true);
        }
        try {
          activeMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const chunks = [];
          activeRecorder = new MediaRecorder(activeMicStream);
          recordingKey = slide.key;
          recBtn.textContent = "Stop & Save Recording";
          recBtn.className = "btn btn-primary btn-sm";
          showStatus(voiceStatusEl, `Recording ${slide.title}... Read the English lines aloud, then click Stop & Save.`);

          activeRecorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };
          activeRecorder.onstop = async () => {
            activeMicStream?.getTracks().forEach((t) => t.stop());
            const mimeType = activeRecorder.mimeType || "audio/webm";
            const blob = new Blob(chunks, { type: mimeType });
            const targetKey = recordingKey;
            recordingKey = null;
            activeRecorder = null;
            try {
              const base64Data = await fileToBase64(blob);
              const res = await fetch("/api/owner/voice", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({ key: targetKey, fileName: `${targetKey}.webm`, mimeType, base64Data }),
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Could not save recording.");
              showStatus(voiceStatusEl, `Saved your real voice for ${slide.title}!`);
              await loadPortfolioStatus();
            } catch (err) {
              showStatus(voiceStatusEl, err.message || "Save failed.", true);
            }
          };
          activeRecorder.start();
        } catch {
          showStatus(voiceStatusEl, "Microphone permission denied. You can upload an audio file instead.", true);
        }
      });

      const uploadId = `voiceUpload_${slide.key}`;
      const uploadLabel = document.createElement("label");
      uploadLabel.className = "btn btn-ghost btn-sm resume-upload-btn";
      uploadLabel.setAttribute("for", uploadId);
      uploadLabel.textContent = "Upload Audio File";

      const uploadInput = document.createElement("input");
      uploadInput.type = "file";
      uploadInput.id = uploadId;
      uploadInput.className = "sr-only";
      uploadInput.accept = "audio/*,.mp3,.wav,.m4a,.ogg,.webm";
      uploadInput.addEventListener("change", async () => {
        const file = uploadInput.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          return showStatus(voiceStatusEl, "Audio file exceeds 5 MB limit.", true);
        }
        try {
          const base64Data = await fileToBase64(file);
          const res = await fetch("/api/owner/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ key: slide.key, fileName: file.name, mimeType: file.type, base64Data }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Audio upload failed.");
          showStatus(voiceStatusEl, `Uploaded your real voice for ${slide.title}!`);
          await loadPortfolioStatus();
        } catch (err) {
          showStatus(voiceStatusEl, err.message || "Audio upload failed.", true);
        } finally {
          uploadInput.value = "";
        }
      });

      controls.appendChild(recBtn);
      controls.appendChild(uploadLabel);
      controls.appendChild(uploadInput);

      if (voiceTracks[slide.key]) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-ghost btn-sm";
        delBtn.textContent = "Remove";
        delBtn.addEventListener("click", async () => {
          const res = await fetch(`/api/owner/voice?key=${encodeURIComponent(slide.key)}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
          if (res.ok) {
            showStatus(voiceStatusEl, `Removed voice for ${slide.title}.`);
            await loadPortfolioStatus();
          }
        });
        controls.appendChild(delBtn);
      }

      card.appendChild(controls);
      listEl.appendChild(card);
    });
  }

  async function loadMessages() {
    const listEl = document.getElementById("ownerMessagesList");
    if (!listEl) return;
    listEl.innerHTML = "";

    const res = await fetch("/api/owner/messages", { credentials: "same-origin" });
    if (!res.ok) {
      listEl.textContent = "Could not load inbox messages.";
      return;
    }
    const data = await res.json();
    const messages = Array.isArray(data.messages) ? data.messages : [];

    if (messages.length === 0) {
      const empty = document.createElement("p");
      empty.className = "project-description";
      empty.textContent = "No contact messages received yet.";
      listEl.appendChild(empty);
      return;
    }

    messages.forEach((msg) => {
      const card = document.createElement("div");
      card.className = "owner-message-card";

      const head = document.createElement("div");
      head.className = "owner-message-head";

      const title = document.createElement("strong");
      title.textContent = `${msg.subject} — ${msg.name} (${msg.email})`;

      const date = document.createElement("span");
      date.className = "field-hint";
      date.textContent = new Date(msg.createdAt).toLocaleString();

      head.appendChild(title);
      head.appendChild(date);

      const body = document.createElement("p");
      body.className = "project-description";
      body.textContent = msg.message;

      const actions = document.createElement("div");
      actions.className = "owner-controls";

      const replyLink = document.createElement("a");
      replyLink.className = "btn btn-secondary btn-sm";
      replyLink.href = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent("Re: " + msg.subject)}`;
      replyLink.textContent = "Reply via Email";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-ghost btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async () => {
        const dRes = await fetch(`/api/owner/messages?id=${encodeURIComponent(msg.id)}`, {
          method: "DELETE",
          credentials: "same-origin",
        });
        if (dRes.ok) loadMessages();
      });

      actions.appendChild(replyLink);
      actions.appendChild(delBtn);

      card.appendChild(head);
      card.appendChild(body);
      card.appendChild(actions);
      listEl.appendChild(card);
    });
  }

  document.getElementById("setupForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pass = document.getElementById("setupPassword").value;
    const confirm = document.getElementById("setupConfirm").value;
    const statusEl = document.getElementById("setupStatus");

    if (pass.length < 8) {
      return showStatus(statusEl, "Password must be at least 8 characters.", true);
    }
    if (pass !== confirm) {
      return showStatus(statusEl, "Passwords do not match.", true);
    }

    const res = await fetch("/api/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ password: pass }),
    });
    const data = await res.json();
    if (!res.ok) {
      return showStatus(statusEl, data.error || "Setup failed.", true);
    }
    await refreshAuthView();
  });

  document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pass = document.getElementById("loginPassword").value;
    const statusEl = document.getElementById("loginStatus");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ password: pass }),
    });
    const data = await res.json();
    if (!res.ok) {
      return showStatus(statusEl, data.error || "Login failed.", true);
    }
    document.getElementById("loginPassword").value = "";
    await refreshAuthView();
  });

  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    await refreshAuthView();
  });

  document.getElementById("ownerResumeInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    const statusEl = document.getElementById("ownerResumeStatus");
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return showStatus(statusEl, "PDF exceeds the 5 MB limit.", true);
    }

    try {
      const base64Data = await fileToBase64(file);
      const res = await fetch("/api/owner/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ fileName: file.name, base64Data }),
      });
      const data = await res.json();
      if (!res.ok) {
        return showStatus(statusEl, data.error || "Upload failed.", true);
      }
      showStatus(statusEl, `Uploaded "${data.resume.fileName}" successfully! Visitors can now download it read-only.`);
      await loadPortfolioStatus();
    } catch (err) {
      showStatus(statusEl, err.message || "Upload failed.", true);
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("ownerResumeDeleteBtn")?.addEventListener("click", async () => {
    const statusEl = document.getElementById("ownerResumeStatus");
    const res = await fetch("/api/owner/resume", {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (res.ok) {
      showStatus(statusEl, "Resume PDF removed from public portfolio.");
      await loadPortfolioStatus();
    } else {
      showStatus(statusEl, "Could not remove resume.", true);
    }
  });

  document.getElementById("ownerPhotoInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    const statusEl = document.getElementById("ownerPhotoStatus");
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return showStatus(statusEl, "Photo exceeds the 5 MB limit.", true);
    }

    try {
      const base64Data = await fileToBase64(file);
      const res = await fetch("/api/owner/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ fileName: file.name, base64Data }),
      });
      const data = await res.json();
      if (!res.ok) {
        return showStatus(statusEl, data.error || "Photo upload failed.", true);
      }
      showStatus(statusEl, "Profile photograph updated on the server!");
      await loadPortfolioStatus();
    } catch (err) {
      showStatus(statusEl, err.message || "Photo upload failed.", true);
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("ownerAddProjectForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById("ownerProjectStatus");
    const title = document.getElementById("projTitle").value.trim();
    const category = document.getElementById("projCategory").value.trim();
    const status = document.getElementById("projStatus").value.trim();
    const role = document.getElementById("projRole").value.trim();
    const techTags = document.getElementById("projTags").value.trim();
    const description = document.getElementById("projDesc").value.trim();
    const githubUrl = document.getElementById("projGithub").value.trim();
    const liveUrl = document.getElementById("projLive").value.trim();
    const imgFile = document.getElementById("projImage").files?.[0];

    if (!title || description.length < 10) {
      return showStatus(statusEl, "Enter a project title and description (10+ characters).", true);
    }

    try {
      let base64Data = "";
      if (imgFile) {
        if (imgFile.size > 5 * 1024 * 1024) {
          return showStatus(statusEl, "Project image exceeds 5 MB limit.", true);
        }
        base64Data = await fileToBase64(imgFile);
      }
      const res = await fetch("/api/owner/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          title,
          category,
          status,
          role,
          techTags,
          description,
          githubUrl,
          liveUrl,
          base64Data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add project.");
      e.target.reset();
      showStatus(statusEl, `Added project "${data.project.title}" to your portfolio!`);
      await loadPortfolioStatus();
    } catch (err) {
      showStatus(statusEl, err.message || "Could not add project.", true);
    }
  });

  document.getElementById("ownerAddCertForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById("ownerCertStatus");
    const title = document.getElementById("certTitle").value.trim();
    const organization = document.getElementById("certOrg").value.trim();
    const date = document.getElementById("certDate").value.trim();
    const credentialId = document.getElementById("certId").value.trim();
    const description = document.getElementById("certDesc").value.trim();
    const imgFile = document.getElementById("certImage").files?.[0];

    if (!title || !organization || !date || !imgFile) {
      return showStatus(statusEl, "Please fill title, organization, date, and choose a certificate image.", true);
    }
    if (imgFile.size > 5 * 1024 * 1024) {
      return showStatus(statusEl, "Certificate image exceeds 5 MB limit.", true);
    }

    try {
      const base64Data = await fileToBase64(imgFile);
      const res = await fetch("/api/owner/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          title,
          organization,
          date,
          credentialId,
          description,
          base64Data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add certificate.");
      e.target.reset();
      showStatus(statusEl, `Added certificate "${data.certificate.title}" to your gallery!`);
      await loadPortfolioStatus();
    } catch (err) {
      showStatus(statusEl, err.message || "Could not add certificate.", true);
    }
  });

  document.getElementById("refreshMessagesBtn")?.addEventListener("click", loadMessages);

  initTheme();
  refreshAuthView();
})();
