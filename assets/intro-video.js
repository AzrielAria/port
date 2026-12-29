/**
 * Modular Dual-Video Seamless Intro Controller (State 1 -> State 2 -> State 3 Morph)
 * - State 1: Dual-video A/B crossfade loop (0.8s overlap, 0.7x calm playback, subtle mouse parallax)
 * - State 2: Instant 150ms crossfade to preloaded Video 2 on "Get Started" click / Enter key,
 *            parallax smoothly lerps back to (0, 0), intro UI exits smoothly (350ms)
 * - State 3: ~0.85s before Video 2 ends, ceramic video "A" cross-dissolves into the clean flat
 *            vector "A" (matching top-left brand mark) which glides smoothly into #headerLogoMark,
 *            while the rich Macedonian Crimson Mount Bromo Hero blooms in with staggered copy!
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
  handoffLeadSec: 1.15,         // Mulai morph "A" flat & bloom Hero halus sebelum Video 2 berakhir (detik)
  morphDurationMs: 980,         // Durasi glide logo "A" flat menuju sudut kiri atas (ms)

  // Mouse Parallax (easy to tweak)
  parallaxMaxPx: 10,            // Pergeseran maksimal kursor (8 - 12px)
  parallaxLerp: 0.065,          // Kehalusan interpolasi lerp (0.04 lambat - 0.12 responsif)
  stageOverscanScale: 1.035,    // Sedikit zoom agar geseran parallax tidak membuka tepi

  // Normalized landing coordinates of "A" in Video 2 final frame (1280x720)
  videoLogoAnchorX: 0.265,
  videoLogoAnchorY: 0.485,
  videoLogoHeightRatio: 0.37,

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
  const headerLogoMark = document.getElementById('headerLogoMark');
  const morphLogo = document.getElementById('morphLogoA');

  if (!hero || !stage || !loopA || !loopB || !transVideo || !gateUI || !startBtn) {
    document.documentElement.classList.remove('intro-locked');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Sync configurable durations to CSS custom properties
  hero.style.setProperty('--intro-loop-fade', `${Math.round(INTRO_CONFIG.loopCrossfadeSec * 1000)}ms`);
  hero.style.setProperty('--intro-switch-fade', `${INTRO_CONFIG.switchCrossfadeMs}ms`);
  hero.style.setProperty('--intro-copy-exit', `${INTRO_CONFIG.copyExitMs}ms`);
  hero.style.setProperty('--intro-morph-dur', `${INTRO_CONFIG.morphDurationMs}ms`);

  let state = 'boot'; // 'idle' | 'transitioning' | 'handoff'
  let activeLoop = loopA;
  let standbyLoop = loopB;
  let isCrossfadingLoop = false;
  let handoffTriggered = false;
  let rafId = null;
  let safetyTimer = null;
  let morphTimer = null;

  const parallax = { enabled: false, tx: 0, ty: 0, cx: 0, cy: 0 };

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
    try { window.sessionStorage.setItem(INTRO_CONFIG.sessionKey, '1'); } catch {}
  }

  function safePlay(videoEl, rate) {
    if (!videoEl) return Promise.resolve();
    videoEl.muted = true;
    videoEl.playsInline = true;
    try { videoEl.playbackRate = rate; } catch {}
    const p = videoEl.play();
    return p && typeof p.catch === 'function' ? p.catch(() => {}) : Promise.resolve();
  }

  function setStageTransform(x, y, scale) {
    stage.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale})`;
  }

  // Compute actual rendered bounds of object-fit: cover 16:9 video inside viewport
  function getCoveredVideoRect() {
    const box = stage.getBoundingClientRect();
    const vidAspect = 16 / 9;
    const boxAspect = box.width / Math.max(1, box.height);
    let rw, rh;
    if (boxAspect > vidAspect) {
      rw = box.width;
      rh = box.width / vidAspect;
    } else {
      rh = box.height;
      rw = box.height * vidAspect;
    }
    return {
      left: box.left + (box.width - rw) / 2,
      top: box.top + (box.height - rh) / 2,
      width: rw,
      height: rh
    };
  }

  /**
   * Smoothly morphs from Video 2's ceramic "A" into the clean flat geometric SVG "A",
   * gliding pixel-accurately into #headerLogoMark while the Bromo Hero blooms in.
   */
  function runFlatLogoMorph() {
    if (!morphLogo || !headerLogoMark) return;
    clearTimeout(morphTimer);

    const vRect = getCoveredVideoRect();
    const startSize = Math.max(88, Math.min(240, vRect.height * INTRO_CONFIG.videoLogoHeightRatio));
    const startCx = vRect.left + vRect.width * INTRO_CONFIG.videoLogoAnchorX;
    const startCy = vRect.top + vRect.height * INTRO_CONFIG.videoLogoAnchorY;

    // Position flat vector A directly over Video 2's "A"
    morphLogo.hidden = false;
    morphLogo.style.transition = 'none';
    morphLogo.style.width = `${startSize}px`;
    morphLogo.style.height = `${startSize}px`;
    morphLogo.style.left = `${startCx - startSize / 2}px`;
    morphLogo.style.top = `${startCy - startSize / 2}px`;
    morphLogo.style.transform = 'translate3d(0, 0, 0) scale(1)';
    morphLogo.style.opacity = '0';

    // Temporarily hide navbar logo mark until flat A arrives
    headerLogoMark.style.opacity = '0';

    // Measure exact final resting destination in top-left navbar (independent of header slide-in)
    const targetRect = headerLogoMark.getBoundingClientRect();
    const headerH = header ? header.offsetHeight || 72 : 72;
    const targetSize = targetRect.width || 30;
    const targetCx = targetRect.left + targetSize / 2;
    const targetCy = headerH / 2;
    const dx = targetCx - startCx;
    const dy = targetCy - startCy;
    const scale = targetSize / startSize;

    // Force layout flush so the flat vector A paints cleanly before gliding
    void morphLogo.offsetWidth;
    morphLogo.style.transition = 'opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)';
    morphLogo.style.opacity = '1';

    // Glide smoothly along a clean curve into top-left #headerLogoMark
    setTimeout(() => {
      const glideMs = INTRO_CONFIG.morphDurationMs;
      morphLogo.style.transition = `transform ${glideMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease`;
      morphLogo.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

      // Cross-dock cleanly into navbar SVG mark on arrival
      morphTimer = setTimeout(() => {
        headerLogoMark.style.transition = 'opacity 220ms ease';
        headerLogoMark.style.opacity = '1';
        morphLogo.style.opacity = '0';
        setTimeout(() => {
          morphLogo.hidden = true;
          headerLogoMark.style.transition = '';
          headerLogoMark.style.opacity = '';
        }, 260);
      }, Math.max(240, glideMs - 160));
    }, 120);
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
      const lerp = state === 'transitioning' ? 0.12 : INTRO_CONFIG.parallaxLerp;
      parallax.cx += (parallax.tx - parallax.cx) * lerp;
      parallax.cy += (parallax.ty - parallax.cy) * lerp;
      const scale = state === 'idle' ? INTRO_CONFIG.stageOverscanScale : 1.005;
      setStageTransform(parallax.cx, parallax.cy, scale);

      // State 1: Seamless dual-video A/B crossfade loop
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
              try { outgoing.pause(); outgoing.currentTime = 0; } catch {}
              activeLoop = incoming;
              standbyLoop = outgoing;
            }
            isCrossfadingLoop = false;
          }, fadeMs + 40);
        }
      }

      // State 2 -> State 3: Begin smooth flat-A morph & Crimson Bromo Hero bloom before Video 2 ends
      if (state === 'transitioning' && !handoffTriggered && transVideo.duration) {
        const remaining = transVideo.duration - transVideo.currentTime;
        if (remaining <= INTRO_CONFIG.handoffLeadSec) {
          enterHandoff({ immediate: false });
        }
      }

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
    clearTimeout(morphTimer);
    state = 'idle';
    isCrossfadingLoop = false;
    handoffTriggered = false;

    if (isReplay) {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }

    if (morphLogo) morphLogo.hidden = true;
    if (headerLogoMark) headerLogoMark.style.opacity = '';

    document.documentElement.classList.add('intro-locked');
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();

    hero.classList.remove('is-handoff', 'is-instant-handoff', 'is-transitioning');
    hero.classList.add('is-intro-idle');
    if (header) header.classList.add('is-intro-hidden');

    gateUI.hidden = false;
    gateUI.classList.remove('is-exiting');
    startBtn.disabled = false;

    transVideo.classList.remove('is-active');
    try { transVideo.pause(); transVideo.currentTime = 0; } catch {}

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
    if (state !== 'idle') return;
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
      if (transVideo.paused && state === 'transitioning') {
        enterHandoff({ immediate: false });
      }
    });

    setTimeout(() => {
      try { loopA.pause(); loopB.pause(); } catch {}
    }, INTRO_CONFIG.switchCrossfadeMs + 60);

    setTimeout(() => {
      if (state !== 'idle') gateUI.hidden = true;
    }, INTRO_CONFIG.copyExitMs + 60);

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

    try { loopA.pause(); loopB.pause(); } catch {}
    loopA.classList.remove('is-active');
    loopB.classList.remove('is-active');

    if (header) header.classList.remove('is-intro-hidden');

    if (immediate) {
      stopRafLoop();
      setStageTransform(0, 0, 1);
      try { transVideo.pause(); } catch {}
      transVideo.classList.remove('is-active');
      if (morphLogo) morphLogo.hidden = true;
      if (headerLogoMark) headerLogoMark.style.opacity = '';
      gateUI.hidden = true;
      gateUI.classList.remove('is-visible', 'is-exiting');
      hero.classList.remove('is-intro-idle', 'is-transitioning');
      hero.classList.add('is-handoff', 'is-instant-handoff');
    } else {
      gateUI.hidden = true;
      // Launch flat vector "A" morph into top-left logo BEFORE fading Video 2 out
      runFlatLogoMorph();
      hero.classList.remove('is-intro-idle');
      hero.classList.add('is-handoff');
      // Pause Video 2 smoothly once video wrapper has fully dissolved into Bromo Hero
      setTimeout(() => {
        if (state === 'handoff') {
          try { transVideo.pause(); } catch {}
          transVideo.classList.remove('is-active');
        }
      }, 950);
    }

    document.documentElement.classList.remove('intro-locked');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  transVideo.addEventListener('ended', () => {
    try { transVideo.pause(); } catch {}
    if (!handoffTriggered) enterHandoff({ immediate: false });
  });

  startBtn.addEventListener('click', triggerTransition);
  if (skipBtn) skipBtn.addEventListener('click', () => enterHandoff({ immediate: true }));
  if (replayBtn) replayBtn.addEventListener('click', () => enterIdleState({ isReplay: true }));

  document.addEventListener('keydown', (e) => {
    if (state !== 'idle') return;
    if (e.key === 'Enter') {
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

  window.__replayVideoIntro = () => enterIdleState({ isReplay: true });

  if (shouldPlayIntroOnBoot()) {
    enterIdleState({ isReplay: false });
  } else {
    enterHandoff({ immediate: true });
  }
})();
