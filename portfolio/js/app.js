(function () {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  if (!cfg) return;

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */
  const loaderEl = document.getElementById("loader");
  const loaderPercentEl = document.getElementById("loader-percent");
  const loaderBarEl = document.getElementById("loader-bar-fill");
  const loaderStatusEl = document.getElementById("loader-status");
  const flashEl = document.getElementById("camera-flash");

  const videoLayer = document.getElementById("video-layer");
  const canvas = document.getElementById("darkroom-canvas");
  const ctx = canvas.getContext("2d");

  const sceneSections = Array.from(document.querySelectorAll(".scene-section"));
  const sceneUIs = Array.from(document.querySelectorAll(".scene-ui"));
  const frameDots = Array.from(document.querySelectorAll(".frame-dot"));

  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundLabelEl = document.getElementById("sound-label");
  const letsTalkBtn = document.getElementById("lets-talk-btn");

  const modalEl = document.getElementById("project-modal");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close");

  /* ------------------------------------------------------------------------
     STATE
     ------------------------------------------------------------------------ */
  let activeScene = 0;
  let sceneProgress = 0;
  let smoothedProgress = 0;
  let statsAnimated = false;
  let soundEnabled = false;
  let audioCtx = null;
  let ambientOsc = null;
  let ambientGain = null;

  const videoEls = [];
  const videoReady = [];

  /* ------------------------------------------------------------------------
     POPULATE CONTENT FROM CONFIG
     ------------------------------------------------------------------------ */
  function populatePortfolio() {
    if (cfg.videoScale) {
      document.documentElement.style.setProperty("--video-scale", String(cfg.videoScale));
    }
    document.getElementById("brand-name-text").textContent = cfg.brandName;
    document.getElementById("hero-badge").textContent = cfg.heroBadge;
    document.getElementById("hero-name").textContent = cfg.brandName;
    document.getElementById("hero-role").textContent = cfg.role.toUpperCase();
    document.getElementById("hero-tagline").textContent = cfg.tagline;
    document.getElementById("hero-sub").textContent = cfg.subTagline;

    // Page 2: Developing + Featured Project
    document.getElementById("developing-quote").textContent = cfg.developingQuote;
    const featuredIdx = cfg.featuredProjectIndex || 0;
    const featured = cfg.projects[featuredIdx] || cfg.projects[0];
    document.getElementById("featured-img").src = featured.image;
    document.getElementById("featured-img").alt = featured.title;
    document.getElementById("featured-title").textContent = featured.title;
    document.getElementById("featured-summary").textContent = featured.summary;
    const featuredStackEl = document.getElementById("featured-stack");
    featuredStackEl.innerHTML = featured.stack
      .map((tech) => `<span class="tag-chip">${escapeHtml(tech)}</span>`)
      .join("");
    document.getElementById("featured-open-btn").addEventListener("click", () => openProjectModal(featured));

    // Page 3: 3 Hanging Project Prints
    const headersEl = document.getElementById("projects-headers");
    const gridEl = document.getElementById("prints-grid");
    headersEl.innerHTML = cfg.projects
      .map(
        (proj) => `
        <div class="project-header-item">
          <span>${escapeHtml(proj.num)}</span>
          <strong>${escapeHtml(proj.title)}</strong>
        </div>`
      )
      .join("");

    gridEl.innerHTML = cfg.projects
      .map(
        (proj, idx) => `
        <button type="button" class="print-card" data-project-idx="${idx}">
          <span class="print-clothespin" aria-hidden="true"></span>
          <div class="print-photo">
            <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.title)}" loading="lazy" />
          </div>
          <div class="print-meta">
            <h3>${escapeHtml(proj.title)}</h3>
            <p>${escapeHtml(proj.stack.join(" · "))}</p>
            <span class="print-cta">Inspect print &rarr;</span>
          </div>
        </button>`
      )
      .join("");

    gridEl.querySelectorAll(".print-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-project-idx"));
        if (cfg.projects[idx]) openProjectModal(cfg.projects[idx]);
      });
    });

    // Page 4: About / Experience / Education
    document.getElementById("about-eyebrow").textContent = cfg.about.eyebrow;
    document.getElementById("about-heading").textContent = cfg.about.heading;
    document.getElementById("about-summary").textContent = cfg.about.summary;

    document.getElementById("about-interests").innerHTML = cfg.about.interests
      .map((item) => `<span class="interest-pill">${escapeHtml(item)}</span>`)
      .join("");

    document.getElementById("about-stats").innerHTML = cfg.about.stats
      .map(
        (st, i) => `
        <div class="stat-box">
          <span class="stat-value" id="stat-val-${i}" data-target="${st.value}" data-suffix="${escapeHtml(st.suffix)}">0${escapeHtml(st.suffix)}</span>
          <span class="stat-label">${escapeHtml(st.label)}</span>
        </div>`
      )
      .join("");

    document.getElementById("about-experience").innerHTML = cfg.about.experience
      .map(
        (exp) => `
        <div class="exp-item">
          <div class="exp-head">
            <span>${escapeHtml(exp.role)}</span>
            <span class="exp-period">${escapeHtml(exp.period)}</span>
          </div>
          <div class="exp-company">${escapeHtml(exp.company)}</div>
          <ul class="exp-points">
            ${exp.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
          </ul>
        </div>`
      )
      .join("");

    document.getElementById("about-education").innerHTML = `
      <div class="exp-item">
        <div class="exp-head"><span>Education</span></div>
        <div class="exp-company">${escapeHtml(cfg.about.education)}</div>
      </div>
      <div class="exp-item">
        <div class="exp-head"><span>Certifications</span></div>
        <ul class="exp-points">
          ${cfg.about.certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
        </ul>
      </div>
    `;

    // Page 4 Tabs
    const tabBtns = document.querySelectorAll(".about-tab");
    const tabPanels = document.querySelectorAll(".about-panel");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        tabPanels.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-panel") === target));
      });
    });

    // Page 5: Skills
    document.getElementById("skills-title").textContent = cfg.skillsTitle;
    document.getElementById("film-strips-visual").innerHTML = cfg.skills
      .map((sk, idx) => `<div class="film-strip-bar" data-strip="${idx}">${escapeHtml(sk.category.toUpperCase())}</div>`)
      .join("");

    document.getElementById("skills-list").innerHTML = cfg.skills
      .map(
        (sk, idx) => `
        <div class="skill-row" data-skill-idx="${idx}">
          <div class="skill-row-head">
            <strong>${escapeHtml(sk.category)}</strong>
            <span>${sk.percent}%</span>
          </div>
          <p class="skill-items">${escapeHtml(sk.items)}</p>
          <div class="skill-bar-track">
            <div class="skill-bar-fill" data-target-width="${sk.percent}%"></div>
          </div>
        </div>`
      )
      .join("");

    // Page 6: Contact
    document.getElementById("contact-eyebrow").textContent = cfg.contact.eyebrow;
    document.getElementById("contact-heading").textContent = cfg.contact.heading;
    document.getElementById("contact-links").innerHTML = cfg.contact.links
      .map(
        (lnk) =>
          `<a class="contact-link-pill" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lnk.label)}</a>`
      )
      .join("");

    updatePinnedNote(0);
  }

  /* ------------------------------------------------------------------------
     LOADER & VIDEO DETECTION
     ------------------------------------------------------------------------ */
  function setLoaderProgress(pct, message) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    loaderPercentEl.textContent = `${clamped}%`;
    loaderBarEl.style.width = `${clamped}%`;
    if (message) loaderStatusEl.textContent = message;
  }

  function initVideosAndLoader() {
    let settledCount = 0;
    const total = cfg.scenes.length;

    const finishLoader = () => {
      setLoaderProgress(100, "Darkroom ready.");
      scrubVideos(true);
      setTimeout(() => {
        loaderEl.classList.add("is-done");
        document.body.classList.remove("is-loading");
      }, 280);
    };

    // Safety ceiling so the loader never stalls even on slow connections
    const safetyTimer = setTimeout(() => {
      if (!loaderEl.classList.contains("is-done")) finishLoader();
    }, 3500);

    cfg.scenes.forEach((scene, index) => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("aria-hidden", "true");
      videoLayer.appendChild(video);
      videoEls[index] = video;
      videoReady[index] = false;

      let settled = false;
      const markDone = (hasVideo) => {
        if (settled) return;
        settled = true;
        if (hasVideo) videoReady[index] = true;
        settledCount += 1;
        setLoaderProgress((settledCount / total) * 100, `Loaded scene ${settledCount} of ${total}...`);
        if (settledCount >= total) {
          clearTimeout(safetyTimer);
          finishLoader();
        }
      };

      // Works seamlessly on both local file:// and HTTP/HTTPS hosts
      video.addEventListener(
        "loadedmetadata",
        () => {
          videoReady[index] = true;
          video.classList.toggle("is-portrait", video.videoHeight > video.videoWidth);
          video.currentTime = 0.01;
          scrubVideos(true);
          markDone(true);
        },
        { once: true }
      );
      video.addEventListener("error", () => markDone(false), { once: true });
      video.src = scene.video;
    });
  }

  /* ------------------------------------------------------------------------
     SCROLL-DRIVEN SCENE ENGINE
     ------------------------------------------------------------------------ */
  function handleScroll() {
    const scrollY = window.scrollY;
    let foundScene = 0;
    let localP = 0;

    for (let i = 0; i < sceneSections.length; i++) {
      const sec = sceneSections[i];
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollY >= top - window.innerHeight * 0.35) {
        foundScene = i;
        const isLast = i === sceneSections.length - 1;
        const maxTravel = isLast
          ? Math.max(1, height - window.innerHeight)
          : Math.max(1, height - window.innerHeight * 0.25);
        localP = Math.max(0, Math.min(1, (scrollY - top) / maxTravel));
      }
    }

    if (foundScene !== activeScene) {
      triggerCameraFlash();
      activeScene = foundScene;
      smoothedProgress = localP;
      updateActiveSceneUI();
    }

    sceneProgress = localP;
    updateSceneDynamicEffects();
  }

  function updateActiveSceneUI() {
    document.body.classList.toggle("is-page-1", activeScene === 0);

    // Position portrait 9:16 videos in open space opposite each page's card
    const portraitPositions = ["68%", "50%", "50%", "30%", "30%", "32%"];
    document.documentElement.style.setProperty("--portrait-x", portraitPositions[activeScene] || "50%");

    sceneUIs.forEach((el, idx) => {
      el.classList.toggle("is-active", idx === activeScene);
    });

    frameDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === activeScene);
    });

    if (activeScene === 3 && !statsAnimated) {
      statsAnimated = true;
      animateStats();
    }
  }

  function scrubVideos(forceImmediate) {
    const progress = forceImmediate ? sceneProgress : smoothedProgress;
    videoEls.forEach((video, idx) => {
      const visible = idx === activeScene && videoReady[idx];
      video.classList.toggle("is-visible", visible);
      if (visible && !video.seeking && Number.isFinite(video.duration) && video.duration > 0) {
        const minT = 0.01;
        const maxT = Math.max(minT, video.duration - 0.05);
        const targetTime = Math.max(minT, Math.min(maxT, progress * video.duration));
        if (Math.abs(video.currentTime - targetTime) > 0.025) {
          video.currentTime = targetTime;
        }
      }
    });
  }

  function updateSceneDynamicEffects() {
    // Page 4: Cycle pinned notes as user scrolls through scene 3
    if (activeScene === 3) {
      const notes = cfg.about.pinnedNotes;
      const noteIdx = Math.min(notes.length - 1, Math.floor(sceneProgress * notes.length));
      updatePinnedNote(noteIdx);
    }

    // Page 5: Bottom-to-top illumination of skill bars & film strips
    if (activeScene === 4) {
      const rows = document.querySelectorAll(".skill-row");
      const strips = document.querySelectorAll(".film-strip-bar");
      const litCount = Math.max(1, Math.ceil(sceneProgress * rows.length + 0.35));

      rows.forEach((row, idx) => {
        const isLit = idx < litCount;
        row.classList.toggle("is-lit", isLit);
        const fill = row.querySelector(".skill-bar-fill");
        if (fill) {
          fill.style.width = isLit ? fill.getAttribute("data-target-width") : "0%";
        }
      });

      strips.forEach((strip, idx) => {
        strip.classList.toggle("is-lit", idx < litCount);
      });

      const listEl = document.getElementById("skills-list");
      const shiftY = (0.5 - sceneProgress) * 18;
      listEl.style.transform = `translateY(${shiftY.toFixed(1)}px)`;
    }
  }

  function updatePinnedNote(idx) {
    const notes = cfg.about.pinnedNotes;
    const textEl = document.getElementById("pinned-note-text");
    const indexEl = document.getElementById("pinned-note-index");
    if (!notes[idx]) return;
    indexEl.textContent = `NOTE 0${idx + 1} / 0${notes.length}`;
    textEl.textContent = notes[idx];
  }

  function animateStats() {
    cfg.about.stats.forEach((st, i) => {
      const el = document.getElementById(`stat-val-${i}`);
      if (!el) return;
      const target = st.value;
      const duration = 850;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(eased * target);
        el.textContent = `${current}${st.suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  function triggerCameraFlash() {
    flashEl.classList.remove("is-flashing");
    void flashEl.offsetWidth; // restart CSS animation
    flashEl.classList.add("is-flashing");
    playShutterClick();
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE 3D DARKROOM CANVAS (FALLBACK WHEN .MP4 VIDEOS ARE NOT ADDED)
     ------------------------------------------------------------------------ */
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderDarkroomLoop(now) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const t = now * 0.001;

    smoothedProgress += (sceneProgress - smoothedProgress) * 0.16;
    if (videoReady[activeScene]) {
      scrubVideos(false);
      const activeVideo = videoEls[activeScene];
      if (w > h && activeVideo && activeVideo.classList.contains("is-portrait") && activeVideo.readyState >= 2) {
        // Fill widescreen margins behind portrait video with soft blurred safelight ambience
        try {
          ctx.save();
          ctx.filter = "blur(36px) brightness(0.42) saturate(1.25)";
          ctx.drawImage(activeVideo, -40, -40, w + 80, h + 80);
          ctx.restore();
        } catch (_err) {
          ctx.clearRect(0, 0, w, h);
        }
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    } else {
      drawDarkroomScene(w, h, t, activeScene, sceneProgress);
    }

    requestAnimationFrame(renderDarkroomLoop);
  }

  function drawDarkroomScene(w, h, t, scene, p) {
    // Base darkroom backdrop
    const baseGrad = ctx.createRadialGradient(w * 0.65, h * 0.25, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    baseGrad.addColorStop(0, "#2b090c");
    baseGrad.addColorStop(0.55, "#110506");
    baseGrad.addColorStop(1, "#050203");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle darkroom perspective grid on floor/bench
    ctx.strokeStyle = "rgba(239, 59, 45, 0.08)";
    ctx.lineWidth = 1;
    const horizonY = h * 0.68;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 60, horizonY);
      ctx.lineTo(w * 0.5 + i * 240, h);
      ctx.stroke();
    }

    if (scene === 0) {
      // Hanging red safelight lamp swaying and pulsing with scroll p
      const sway = Math.sin(t * 1.4) * 10 + (p - 0.5) * 20;
      const lampX = w * 0.72 + sway;
      const lampY = h * 0.28;

      ctx.strokeStyle = "#3a1618";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.72, 0);
      ctx.lineTo(lampX, lampY - 26);
      ctx.stroke();

      const flicker = p > 0.15 && p < 0.32 ? (Math.sin(t * 28) > 0 ? 0.3 : 0.9) : 1;
      const glow = ctx.createRadialGradient(lampX, lampY, 8, lampX, lampY, 340);
      glow.addColorStop(0, `rgba(255, 84, 66, ${0.75 * flicker})`);
      glow.addColorStop(0.35, `rgba(205, 34, 24, ${0.28 * flicker})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#260c0e";
      ctx.beginPath();
      ctx.arc(lampX, lampY - 12, 34, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 110, 92, ${0.95 * flicker})`;
      ctx.beginPath();
      ctx.arc(lampX, lampY + 4, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (scene === 1) {
      // Developing tray + print rising smoothly with scroll p
      const trayX = w * 0.25;
      const trayY = h * 0.68;
      ctx.fillStyle = "rgba(38, 12, 15, 0.9)";
      ctx.strokeStyle = "rgba(239, 59, 45, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(trayX - 150, trayY, 300, 74, 10);
      ctx.fill();
      ctx.stroke();

      // Liquid ripples
      ctx.strokeStyle = "rgba(255, 120, 104, 0.25)";
      ctx.beginPath();
      ctx.ellipse(trayX, trayY + 26, 95 + Math.sin(t * 2) * 8, 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising wet print
      const liftY = trayY - 30 - p * 120;
      ctx.save();
      ctx.translate(trayX, liftY);
      ctx.rotate(-0.08 + p * 0.06);
      ctx.fillStyle = "#eadfd4";
      ctx.fillRect(-75, -52, 150, 104);
      ctx.fillStyle = `rgba(20, 7, 9, ${0.2 + p * 0.75})`;
      ctx.fillRect(-65, -42, 130, 84);
      ctx.restore();
    } else if (scene === 2) {
      // Soft darkroom bokeh behind hanging prints
      for (let i = 0; i < 6; i++) {
        const bx = w * (0.15 + i * 0.14) + Math.sin(t + i) * 14;
        const by = h * (0.24 + (i % 2) * 0.12);
        const bg = ctx.createRadialGradient(bx, by, 4, bx, by, 140);
        bg.addColorStop(0, "rgba(239, 59, 45, 0.2)");
        bg.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = bg;
        ctx.fillRect(bx - 140, by - 140, 280, 280);
      }
    } else if (scene === 3) {
      // Warm safelight beam sweeping across corkboard wall
      const beamX = w * (0.28 + p * 0.44);
      const beam = ctx.createRadialGradient(beamX, h * 0.35, 10, beamX, h * 0.45, 380);
      beam.addColorStop(0, "rgba(255, 95, 72, 0.34)");
      beam.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);
    } else if (scene === 4) {
      // Light table glow beneath film strips
      const tableGrad = ctx.createRadialGradient(w * 0.3, h * 0.52, 20, w * 0.3, h * 0.52, 420);
      tableGrad.addColorStop(0, "rgba(244, 162, 97, 0.28)");
      tableGrad.addColorStop(0.5, "rgba(239, 59, 45, 0.18)");
      tableGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = tableGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (scene === 5) {
      // Final Contact scene spotlight
      const spot = ctx.createRadialGradient(w * 0.28, h * 0.45, 18, w * 0.28, h * 0.45, 360);
      spot.addColorStop(0, "rgba(239, 59, 45, 0.36)");
      spot.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* ------------------------------------------------------------------------
     WEB AUDIO DARKROOM AMBIENCE & SHUTTER CLICK (NO EXTERNAL AUDIO NEEDED)
     ------------------------------------------------------------------------ */
  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundLabelEl.textContent = soundEnabled ? "Sound on" : "Sound off";

    if (soundEnabled) {
      try {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();

        if (!ambientOsc) {
          ambientOsc = audioCtx.createOscillator();
          ambientGain = audioCtx.createGain();
          ambientOsc.type = "sine";
          ambientOsc.frequency.value = 58; // gentle darkroom fan hum
          ambientGain.gain.value = 0.015;
          ambientOsc.connect(ambientGain);
          ambientGain.connect(audioCtx.destination);
          ambientOsc.start();
        } else if (ambientGain) {
          ambientGain.gain.value = 0.015;
        }
        playShutterClick();
      } catch (_err) {
        // Ignore if browser blocks audio context
      }
    } else if (ambientGain) {
      ambientGain.gain.value = 0;
    }
  }

  function playShutterClick() {
    if (!soundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, audioCtx.currentTime + 0.055);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.065);
    } catch (_err) {
      // Ignore audio errors
    }
  }

  /* ------------------------------------------------------------------------
     MODAL & NAVIGATION & CONTACT FORM
     ------------------------------------------------------------------------ */
  function openProjectModal(project) {
    document.getElementById("modal-img").src = project.image;
    document.getElementById("modal-img").alt = project.title;
    document.getElementById("modal-num").textContent = `PROJECT ${project.num}`;
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-subtitle").textContent = project.subtitle;
    document.getElementById("modal-summary").textContent = project.summary;
    document.getElementById("modal-highlights").innerHTML = project.highlights
      .map((h) => `<li>${escapeHtml(h)}</li>`)
      .join("");
    document.getElementById("modal-stack").innerHTML = project.stack
      .map((s) => `<span class="tag-chip">${escapeHtml(s)}</span>`)
      .join("");

    const linkEl = document.getElementById("modal-link");
    linkEl.href = project.liveUrl;
    linkEl.textContent = `${project.ctaLabel || "Open Project"} →`;

    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    modalEl.hidden = true;
    document.body.style.overflow = "";
  }

  function scrollToScene(index) {
    const target = sceneSections[index];
    if (target) {
      window.scrollTo({ top: target.offsetTop + 40, behavior: "smooth" });
    }
  }

  function setupEvents() {
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas);

    soundToggleBtn.addEventListener("click", toggleSound);
    letsTalkBtn.addEventListener("click", () => scrollToScene(5));

    frameDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-target"));
        scrollToScene(idx);
      });
    });

    modalBackdrop.addEventListener("click", closeProjectModal);
    modalCloseBtn.addEventListener("click", closeProjectModal);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modalEl.hidden) closeProjectModal();
    });

    document.getElementById("contact-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      window.location.href = `mailto:${cfg.contact.email}?subject=${subject}&body=${body}`;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  populatePortfolio();
  resizeCanvas();
  setupEvents();
  initVideosAndLoader();
  updateActiveSceneUI();
  handleScroll();
  requestAnimationFrame(renderDarkroomLoop);
})();
