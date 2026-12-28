/**
 * Modular Dual-Video Seamless Intro Controller (State 1 -> State 2 -> State 3)
 * - State 1: Dual-video A/B crossfade loop (0.8s overlap, 0.7x calm playback, subtle mouse parallax)
 * - State 2: Instant 150ms crossfade to preloaded Video 2 on "Get Started" click / Enter key,
 *            parallax smoothly lerps back to (0, 0), intro UI exits smoothly (350ms)
 * - State 3: Staggered Hero content handoff ~0.45s before Video 2 ends while final frame freezes
 *            with matte "A" resting on the left; supports Skip, Replay, and prefers-reduced-motion
 */

export const INTRO_CONFIG = {
  // Media sources
  loopSrc: 'assets/video/intro-loop.mp4',
  transitionSrc: 'assets/video/intro-transition.mp4',

  // Timing & Playback (easy to tweak)
  idlePlaybackRate: 0.7,        // Kecepatan Video 1 saat idle (0.6 - 0.85 sinematik)
  transitionPlaybackRate: 1.0,  // Kecepatan Video 2 saat transisi
  loopCrossfadeSec: 0.8,        // Durasi crossfade antar layer Video 1 (detik)
  switchCrossfadeMs: 150,       // Durasi switch dari Video 1 ke Video 2 (ms)
  copyExitMs: 350,              // Durasi fade-out + slide-down teks intro (ms)
  handoffLeadSec: 0.45,         // Mulai tampilkan konten Hero sebelum Video 2 berakhir (detik)

  // Mouse Parallax (easy to tweak)
  parallaxMaxPx: 10,            // Pergeseran maksimal kursor (8 - 12px)
  parallaxLerp: 0.065,          // Kehalusan interpolasi lerp (0.04 lambat - 0.12 responsif)
  stageOverscanScale: 1.035,    // Sedikit zoom agar geseran parallax tidak membuka tepi

  // Session persistence
  sessionKey: 'azriel_video_intro_seen'
};

(function initVideoIntro() {
  const hero = document.getElementById('beranda');
  const stage = document.getElementById('introVideoStage');
  const loopA = document.getElementById('introLoopA');
  const loopB = document.getElementById('introLoopB');
  const transVideo = document.getElementById('introTransition');
  const gateUI = document.getElementById('introGateUI');
  const startBtn = document.getElementById('introStartBtn');
  const skipBtn = document.getElementById('introSkipBtn');
  const replayBtn = document.getElementById('replayIntroBtn');
  const header = document.getElementById('siteHeader');

  if (!hero || !stage || !loopA || !loopB || !transVideo || !gateUI || !startBtn) {
    document.documentElement.classList.remove('intro-locked');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Apply configurable CSS custom properties so CSS transitions stay synced with INTRO_CONFIG
  hero.style.setProperty('--intro-loop-fade', `${Math.round(INTRO_CONFIG.loopCrossfadeSec * 1000)}ms`);
  hero.style.setProperty('--intro-switch-fade', `${INTRO_CONFIG.switchCrossfadeMs}ms`);
  hero.style.setProperty('--intro-copy-exit', `${INTRO_CONFIG.copyExitMs}ms`);

  let state = 'boot'; // 'idle' | 'transitioning' | 'handoff'
  let activeLoop = loopA;
  let standbyLoop = loopB;
  let isCrossfadingLoop = false;
  let handoffTriggered = false;
  let rafId = null;
  let safetyTimer = null;

  // Smooth parallax state
  const parallax = {
    enabled: false,
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0
  };

  function shouldPlayIntroOnBoot() {
    if (reducedMotion) return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('intro') === '1') return true;
      if (params.get('skip') === '1') return false;
      return !window.sessionStorage.getItem(INTRO_CONFIG.sessionKey);
    } catch {
      return true;
    }
  }

  function markSeen() {
    try {
      window.sessionStorage.setItem(INTRO_CONFIG.sessionKey, '1');
    } catch {}
  }

  function safePlay(videoEl, rate) {
    if (!videoEl) return Promise.resolve();
    videoEl.muted = true;
    videoEl.playsInline = true;
    try { videoEl.playbackRate = rate; } catch {}
    const p = videoEl.play();
    return p && typeof p.catch === 'function' ? p.catch(() => {}) : Promise.resolve();
  }

  function seekToFinalFrame(videoEl) {
    const applyEnd = () => {
      try {
        videoEl.pause();
        if (Number.isFinite(videoEl.duration) && videoEl.duration > 0.1) {
          videoEl.currentTime = Math.max(0, videoEl.duration - 0.04);
        }
      } catch {}
    };
    if (videoEl.readyState >= 1) {
      applyEnd();
    } else {
      videoEl.addEventListener('loadedmetadata', applyEnd, { once: true });
      try { videoEl.load(); } catch {}
    }
  }

  function setStageTransform(x, y, scale) {
    stage.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale})`;
  }

  function onPointerMove(e) {
    if (!parallax.enabled || !finePointer) return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    parallax.tx = -nx * INTRO_CONFIG.parallaxMaxPx;
    parallax.ty = -ny * INTRO_CONFIG.parallaxMaxPx;
  }

  function startRafLoop() {
    if (rafId !== null) return;

    const tick = () => {
      // 1. Update mouse parallax (or smoothly return to 0,0 during transition)
      const lerp = state === 'transitioning' ? 0.12 : INTRO_CONFIG.parallaxLerp;
      parallax.cx += (parallax.tx - parallax.cx) * lerp;
      parallax.cy += (parallax.ty - parallax.cy) * lerp;
      const scale = state === 'idle' ? INTRO_CONFIG.stageOverscanScale : 1.005;
      setStageTransform(parallax.cx, parallax.cy, scale);

      // 2. State 1: Seamless dual-video A/B crossfade loop
      if (state === 'idle' && !isCrossfadingLoop && activeLoop.duration && !activeLoop.paused) {
        const remaining = activeLoop.duration - activeLoop.currentTime;
        if (remaining <= INTRO_CONFIG.loopCrossfadeSec) {
          isCrossfadingLoop = true;
          const outgoing = activeLoop;
          const incoming = standbyLoop;

          try { incoming.currentTime = 0; } catch {}
          safePlay(incoming, INTRO_CONFIG.idlePlaybackRate);

          incoming.classList.add('is-active');
          outgoing.classList.remove('is-active');

          const fadeMs = Math.round(INTRO_CONFIG.loopCrossfadeSec * 1000);
          setTimeout(() => {
            if (state === 'idle') {
              try {
                outgoing.pause();
                outgoing.currentTime = 0;
              } catch {}
              activeLoop = incoming;
              standbyLoop = outgoing;
            }
            isCrossfadingLoop = false;
          }, fadeMs + 40);
        }
      }

      // 3. State 2 -> State 3: Trigger handoff ~0.45s before Video 2 ends
      if (state === 'transitioning' && !handoffTriggered && transVideo.duration) {
        const remaining = transVideo.duration - transVideo.currentTime;
        if (remaining <= INTRO_CONFIG.handoffLeadSec) {
          enterHandoff({ immediate: false });
        }
      }

      // Keep RAF alive while idle, transitioning, or finishing parallax settle
      const parallaxSettled = Math.abs(parallax.cx) < 0.08 && Math.abs(parallax.cy) < 0.08;
      if (state === 'handoff' && parallaxSettled) {
        setStageTransform(0, 0, 1);
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  }

  function stopRafLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function enterIdleState({ isReplay = false } = {}) {
    clearTimeout(safetyTimer);
    state = 'idle';
    isCrossfadingLoop = false;
    handoffTriggered = false;

    if (isReplay) {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }

    document.documentElement.classList.add('intro-locked');
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();

    hero.classList.remove('is-handoff', 'is-instant-handoff', 'is-transitioning');
    hero.classList.add('is-intro-idle');
    if (header) header.classList.add('is-intro-hidden');

    gateUI.hidden = false;
    gateUI.classList.remove('is-exiting');
    startBtn.disabled = false;

    // Prepare dual loop layers + preload transition video cleanly
    transVideo.classList.remove('is-active');
    try {
      transVideo.pause();
      transVideo.currentTime = 0;
    } catch {}

    activeLoop = loopA;
    standbyLoop = loopB;
    try {
      activeLoop.currentTime = 0;
      standbyLoop.pause();
      standbyLoop.currentTime = 0;
    } catch {}

    standbyLoop.classList.remove('is-active');
    activeLoop.classList.add('is-active');
    safePlay(activeLoop, INTRO_CONFIG.idlePlaybackRate);

    // Trigger staggered entrance on intro UI
    gateUI.classList.remove('is-visible');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        gateUI.classList.add('is-visible');
      });
    });

    parallax.enabled = finePointer;
    parallax.tx = 0;
    parallax.ty = 0;
    startRafLoop();
  }

  function triggerTransition() {
    if (state !== 'idle') return; // Prevent double trigger
    state = 'transitioning';
    handoffTriggered = false;
    startBtn.disabled = true;

    // 1. Return parallax smoothly to (0, 0) & disable cursor tracking
    parallax.enabled = false;
    parallax.tx = 0;
    parallax.ty = 0;

    // 2. Fade-out + subtle slide-down on intro text & CTA (350ms)
    gateUI.classList.add('is-exiting');
    hero.classList.add('is-transitioning');

    // 3. Instant 150ms crossfade from Video 1 to preloaded Video 2 (1.0x, no loop)
    try {
      transVideo.loop = false;
      transVideo.currentTime = 0;
    } catch {}

    transVideo.classList.add('is-active');
    loopA.classList.remove('is-active');
    loopB.classList.remove('is-active');

    safePlay(transVideo, INTRO_CONFIG.transitionPlaybackRate).then(() => {
      // Safety net if browser blocks autoplay or codec stalls
      if (transVideo.paused && state === 'transitioning') {
        enterHandoff({ immediate: false });
      }
    });

    setTimeout(() => {
      try {
        loopA.pause();
        loopB.pause();
      } catch {}
    }, INTRO_CONFIG.switchCrossfadeMs + 60);

    setTimeout(() => {
      if (state !== 'idle') gateUI.hidden = true;
    }, INTRO_CONFIG.copyExitMs + 60);

    // Absolute fallback timer in case timeupdate/ended never fires (e.g. background tab)
    clearTimeout(safetyTimer);
    safetyTimer = setTimeout(() => {
      if (!handoffTriggered) enterHandoff({ immediate: false });
    }, 4500);
  }

  function enterHandoff({ immediate = false } = {}) {
    if (handoffTriggered && state === 'handoff') return;
    handoffTriggered = true;
    state = 'handoff';
    clearTimeout(safetyTimer);
    markSeen();

    parallax.enabled = false;
    parallax.tx = 0;
    parallax.ty = 0;

    try {
      loopA.pause();
      loopB.pause();
    } catch {}
    loopA.classList.remove('is-active');
    loopB.classList.remove('is-active');
    transVideo.classList.add('is-active');

    if (immediate) {
      stopRafLoop();
      setStageTransform(0, 0, 1);
      seekToFinalFrame(transVideo);
      gateUI.hidden = true;
      gateUI.classList.remove('is-visible', 'is-exiting');
      hero.classList.remove('is-intro-idle', 'is-transitioning');
      hero.classList.add('is-handoff', 'is-instant-handoff');
    } else {
      gateUI.hidden = true;
      hero.classList.remove('is-intro-idle');
      hero.classList.add('is-handoff');
    }

    if (header) header.classList.remove('is-intro-hidden');
    document.documentElement.classList.remove('intro-locked');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  // Freeze cleanly on the last frame when Video 2 ends
  transVideo.addEventListener('ended', () => {
    try { transVideo.pause(); } catch {}
    if (!handoffTriggered) {
      enterHandoff({ immediate: false });
    }
  });

  // Button & Keyboard bindings
  startBtn.addEventListener('click', triggerTransition);

  if (skipBtn) {
    skipBtn.addEventListener('click', () => enterHandoff({ immediate: true }));
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      enterIdleState({ isReplay: true });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (state !== 'idle') return;
    if (e.key === 'Enter') {
      // Avoid hijacking Enter if user somehow focused Skip button
      if (document.activeElement === skipBtn) return;
      e.preventDefault();
      triggerTransition();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      enterHandoff({ immediate: true });
    }
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pagehide', stopRafLoop);

  // Public replay API
  window.__replayVideoIntro = () => enterIdleState({ isReplay: true });

  // Boot decision
  if (shouldPlayIntroOnBoot()) {
    enterIdleState({ isReplay: false });
  } else {
    enterHandoff({ immediate: true });
  }
})();
