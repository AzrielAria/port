/**
 * 3D Logo "A" & "Get to know me" Cinematic Intro
 * - Builds a 1:1 extruded 3D sculpture directly from Azriel's SVG monogram polygons
 * - Fast studio 4-light MeshStandardMaterial rig (no slow PMREM cubemap stall)
 * - Waits 2 animation frames after shader warm-up so gsap.ticker.lagSmoothing(0) never skips frames
 * - Runs inside the single GSAP ticker loop (zero conflict with Lenis + ScrollTrigger)
 * - Flies pixel-accurately from viewport center into #headerLogoMark (top-left)
 * - Disposes all WebGL GPU resources & removes canvas on completion (0% scroll overhead)
 */

const INTRO_SEEN_KEY = 'azriel_intro_seen';
const INNER_LOGO_RATIO = 0.68; // Portion of square stage occupied by the 100x100 SVG viewBox
const CAMERA_FOV = 26;

let cachedThree = null;
let activeCleanup = null;
let isPlaying = false;

function shouldPlayOnBoot() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1') return true;
    return !window.sessionStorage.getItem(INTRO_SEEN_KEY);
  } catch {
    return true;
  }
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Ignore restricted storage contexts
  }
}

function waitForGsap(timeoutMs = 2400) {
  return new Promise(resolve => {
    if (window.gsap) return resolve(window.gsap);
    const start = performance.now();
    const check = () => {
      if (window.gsap) return resolve(window.gsap);
      if (performance.now() - start >= timeoutMs) return resolve(null);
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

function nextFrames(count = 2) {
  return new Promise(resolve => {
    let remaining = count;
    const step = () => {
      remaining -= 1;
      if (remaining <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

async function loadThree(timeoutMs = 2600) {
  if (cachedThree) return cachedThree;
  const loader = import('three').then(mod => {
    cachedThree = mod;
    return mod;
  });
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('three-timeout')), timeoutMs)
  );
  return Promise.race([loader, timeout]);
}

/**
 * Converts SVG 100x100 coordinates into centered Three.js [-1, 1] world coordinates.
 */
function svgPolygonToShape(THREE, points) {
  const shape = new THREE.Shape();
  points.forEach(([px, py], idx) => {
    const x = (px - 50) / 50;
    const y = (50 - py) / 50;
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
}

function buildLogoAssembly(THREE) {
  const group = new THREE.Group();
  const disposables = { geometries: [], materials: [] };

  // 1. Main Ivory Chevron "A" — exact vertices from assets/favicon.svg & #headerLogoMark
  const chevronShape = svgPolygonToShape(THREE, [
    [50, 12],
    [12, 88],
    [26, 88],
    [50, 40],
    [74, 88],
    [88, 88]
  ]);
  const chevronGeo = new THREE.ExtrudeGeometry(chevronShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 10
  });
  chevronGeo.translate(0, 0, -0.11);

  const chevronMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e9,
    emissive: 0x3b2c25,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.14
  });
  const chevronMesh = new THREE.Mesh(chevronGeo, chevronMat);
  group.add(chevronMesh);

  // 2. Diagonal Camel Satin Brass Crossbar — positioned slightly proud on Z (zero Z-fighting)
  const slashShape = svgPolygonToShape(THREE, [
    [38, 67],
    [34, 79],
    [73, 67],
    [69, 56]
  ]);
  const slashGeo = new THREE.ExtrudeGeometry(slashShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.034,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 10
  });
  slashGeo.translate(0, 0, -0.115);

  const slashMat = new THREE.MeshStandardMaterial({
    color: 0xd6ae78,
    emissive: 0x3c250e,
    emissiveIntensity: 0.24,
    roughness: 0.24,
    metalness: 0.62
  });
  const slashMesh = new THREE.Mesh(slashGeo, slashMat);
  group.add(slashMesh);

  // 3. Delicate Camel Gold Orbital Halo Ring (fades out cleanly before flight to navbar)
  const haloGeo = new THREE.TorusGeometry(1.14, 0.009, 12, 88);
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xe2bc88,
    emissive: 0x5c3c18,
    emissiveIntensity: 0.3,
    roughness: 0.26,
    metalness: 0.72,
    transparent: true,
    opacity: 0.58
  });
  const haloRing = new THREE.Mesh(haloGeo, haloMat);
  haloRing.rotation.set(1.12, -0.26, 0.18);
  group.add(haloRing);

  disposables.geometries.push(chevronGeo, slashGeo, haloGeo);
  disposables.materials.push(chevronMat, slashMat, haloMat);

  return { group, haloRing, disposables };
}

function createStudioScene(canvas, stageSize, THREE) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stageSize, stageSize, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Calibrate camera distance so [-1, 1] (100x100 SVG viewBox) renders at INNER_LOGO_RATIO of stageSize
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 30);
  const frontFaceZ = 0.145;
  const visibleHeight = 2.0 / INNER_LOGO_RATIO;
  const halfRad = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
  camera.position.set(0, 0, frontFaceZ + (visibleHeight / 2) / Math.tan(halfRad));
  camera.lookAt(0, 0, 0);

  // Fast 4-point editorial studio lighting (compiles in milliseconds, zero cubemap stall)
  const hemi = new THREE.HemisphereLight(0xfff7ea, 0x3b121a, 1.15);

  const keyLight = new THREE.DirectionalLight(0xfff5e2, 2.35);
  keyLight.position.set(3.2, 4.4, 6.2);

  const specularStrip = new THREE.DirectionalLight(0xffe7be, 1.4);
  specularStrip.position.set(-2.4, 3.6, 4.5);

  const crimsonRim = new THREE.DirectionalLight(0xd93048, 2.1);
  crimsonRim.position.set(-4.5, -1.8, 2.0);

  const warmBounce = new THREE.PointLight(0xe0b57c, 1.6, 18);
  warmBounce.position.set(2.2, -3.2, 3.4);

  scene.add(hemi, keyLight, specularStrip, crimsonRim, warmBounce);

  const { group, haloRing, disposables } = buildLogoAssembly(THREE);
  scene.add(group);

  // Warm-up shader compilation before GSAP timeline starts
  renderer.render(scene, camera);

  return {
    renderer,
    scene,
    camera,
    logoGroup: group,
    haloRing,
    dispose() {
      disposables.geometries.forEach(g => g.dispose());
      disposables.materials.forEach(m => m.dispose());
      renderer.dispose();
    }
  };
}

async function runIntro({ isReplay = false } = {}) {
  if (isPlaying) return;

  const overlay = document.getElementById('introOverlay');
  const backdrop = document.getElementById('introBackdrop');
  const stageEl = document.getElementById('introLogoStage');
  const fallbackSvg = document.getElementById('introFallbackSvg');
  const kickerEl = document.getElementById('introKicker');
  const taglineInnerEl = document.getElementById('introTaglineInner');
  const ruleEl = document.getElementById('introRule');
  const skipBtn = document.getElementById('introSkipBtn');
  const headerLogoMark = document.getElementById('headerLogoMark');
  const headerRevealEls = [
    document.getElementById('headerBrandText'),
    document.getElementById('desktopNav'),
    document.querySelector('.btn-header-pill'),
    document.getElementById('mobileMenuBtn')
  ].filter(Boolean);

  if (!overlay || !stageEl || !headerLogoMark) {
    document.documentElement.classList.remove('intro-active');
    if (typeof window.__revealHeroAfterIntro === 'function') window.__revealHeroAfterIntro();
    return;
  }

  isPlaying = true;
  document.documentElement.classList.add('intro-active');
  overlay.hidden = false;
  overlay.setAttribute('aria-hidden', 'false');

  if (window.__lenis) window.__lenis.stop();
  document.body.style.overflow = 'hidden';

  const gsap = await waitForGsap();
  if (!gsap) {
    finishImmediately();
    return;
  }

  // Reset inline transforms cleanly for accurate first-run or replay measurement
  gsap.set([stageEl, backdrop, kickerEl, taglineInnerEl, ruleEl, skipBtn], { clearProps: 'all' });
  gsap.set(headerLogoMark, { opacity: 0 });
  gsap.set(headerRevealEls, { opacity: 0, x: -8 });
  gsap.set(backdrop, { opacity: 1 });
  gsap.set(stageEl, { opacity: 0, x: 0, y: 0, scale: 1 });

  // Attempt Three.js WebGL setup on a fresh canvas; seamlessly fall back to CSS 3D SVG if WebGL fails
  let studio = null;
  let canvas = null;
  let renderTick = null;
  let useFallback = false;

  const stageRect0 = stageEl.getBoundingClientRect();
  const stageSize = Math.max(120, Math.round(stageRect0.width || 220));

  try {
    const THREE = await loadThree();
    canvas = document.createElement('canvas');
    canvas.id = 'introCanvas';
    canvas.className = 'intro-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    stageEl.prepend(canvas);
    studio = createStudioScene(canvas, stageSize, THREE);
    if (fallbackSvg) fallbackSvg.hidden = true;
    stageEl.classList.remove('is-css-fallback');
  } catch {
    useFallback = true;
    if (canvas && canvas.parentNode) {
      canvas.remove();
      canvas = null;
    }
    if (fallbackSvg) {
      fallbackSvg.hidden = false;
      const svgSize = Math.round(stageSize * INNER_LOGO_RATIO);
      fallbackSvg.style.width = `${svgSize}px`;
      fallbackSvg.style.height = `${svgSize}px`;
    }
    stageEl.classList.add('is-css-fallback');
  }

  // Wait 2 animation frames after WebGL shader warm-up so gsap.ticker.lagSmoothing(0) starts on a clean ~16ms delta!
  await nextFrames(2);

  // Pixel-exact center-to-top-left flight calculator (evaluated live at launch)
  function getFlightMetrics() {
    const target = headerLogoMark.getBoundingClientRect();
    const current = stageEl.getBoundingClientRect();
    const dx = (target.left + target.width / 2) - (current.left + current.width / 2);
    const dy = (target.top + target.height / 2) - (current.top + current.height / 2);
    const innerLogoPx = current.width * INNER_LOGO_RATIO;
    const scale = innerLogoPx > 0 ? target.width / innerLogoPx : 0.2;
    return { dx, dy, scale };
  }

  let finished = false;
  let tl = null;
  let watchdog = null;

  function onResize() {
    if (!studio) return;
    const r = stageEl.getBoundingClientRect();
    const s = Math.max(120, Math.round(r.width || stageSize));
    studio.renderer.setSize(s, s, false);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') finalize(true);
  }

  function onSkipClick() {
    finalize(true);
  }

  function disposeResources() {
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeyDown);
    if (skipBtn) skipBtn.removeEventListener('click', onSkipClick);
    if (watchdog) {
      clearTimeout(watchdog);
      watchdog = null;
    }
    if (renderTick && window.gsap) {
      window.gsap.ticker.remove(renderTick);
      renderTick = null;
    }
    if (studio) {
      studio.dispose();
      studio = null;
    }
    if (canvas && canvas.parentNode) {
      canvas.remove();
      canvas = null;
    }
  }

  function finalize(wasSkipped) {
    if (finished) return;
    finished = true;
    if (tl) {
      tl.kill();
      tl = null;
    }
    disposeResources();

    gsap.set(headerLogoMark, { opacity: 1, clearProps: 'opacity' });
    gsap.set(stageEl, { clearProps: 'transform,opacity' });
    gsap.set(backdrop, { clearProps: 'opacity' });

    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('intro-active');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();

    markIntroSeen();
    isPlaying = false;
    activeCleanup = null;

    if (wasSkipped) {
      gsap.set(headerRevealEls, { opacity: 1, x: 0, clearProps: 'transform,opacity' });
    } else {
      gsap.to(headerRevealEls, {
        opacity: 1,
        x: 0,
        duration: 0.44,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    if (typeof window.__revealHeroAfterIntro === 'function') {
      window.__revealHeroAfterIntro({ immediate: wasSkipped && isReplay });
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function finishImmediately() {
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('intro-active');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    markIntroSeen();
    isPlaying = false;
    if (typeof window.__revealHeroAfterIntro === 'function') {
      window.__revealHeroAfterIntro({ immediate: true });
    }
  }

  activeCleanup = () => finalize(true);
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  if (skipBtn) skipBtn.addEventListener('click', onSkipClick);

  // Single-loop rendering driven strictly by gsap.ticker (ui-ux-editorial §2)
  if (studio) {
    renderTick = () => {
      if (studio) studio.renderer.render(studio.scene, studio.camera);
    };
    gsap.ticker.add(renderTick);
  }

  // Safety watchdog guarantees the page always unlocks
  watchdog = setTimeout(() => finalize(true), 6500);

  // Master 4-Act Cinematic Timeline (~2.6s)
  tl = gsap.timeline();

  // Act 1 (0.00s -> 0.58s): Editorial reveal + 3D sculpture emergence + "Get to know me"
  tl.to(stageEl, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0);

  if (studio) {
    const { logoGroup, haloRing } = studio;
    logoGroup.scale.setScalar(0.68);
    logoGroup.rotation.set(-0.22, -0.78, 0.08);
    haloRing.material.opacity = 0;
    studio.renderer.render(studio.scene, studio.camera);

    tl.to(logoGroup.scale, { x: 1, y: 1, z: 1, duration: 0.65, ease: 'power3.out' }, 0);
    tl.to(logoGroup.rotation, { x: 0.06, y: 0.14, z: -0.02, duration: 0.58, ease: 'power2.out' }, 0);
    tl.to(haloRing.material, { opacity: 0.58, duration: 0.48, ease: 'power2.out' }, 0.12);

    // Act 2 (0.56s -> 1.62s): Weighted 360-degree 3D Y-axis revolution settling dead-front (2*PI)
    tl.to(logoGroup.rotation, { y: Math.PI * 2, duration: 1.06, ease: 'power2.inOut' }, 0.56);
    tl.to(logoGroup.rotation, { x: 0.2, z: 0.08, duration: 0.52, ease: 'sine.inOut' }, 0.56);
    tl.to(logoGroup.rotation, { x: 0, z: 0, duration: 0.54, ease: 'power3.out' }, 1.08);

    // Orbital ring sweeps and cleanly dissolves before flight
    tl.to(haloRing.rotation, { z: Math.PI * 1.15, x: 1.48, duration: 1.25, ease: 'power1.inOut' }, 0.25);
    tl.to(haloRing.material, { opacity: 0, duration: 0.26, ease: 'power2.in' }, 1.36);
    tl.to(haloRing.scale, { x: 0.7, y: 0.7, z: 0.7, duration: 0.28, ease: 'power2.in' }, 1.36);
  } else if (useFallback && fallbackSvg) {
    gsap.set(fallbackSvg, { rotationY: -45, scale: 0.72, transformPerspective: 800 });
    tl.to(fallbackSvg, { rotationY: 0, scale: 1, duration: 0.56, ease: 'power3.out' }, 0);
    tl.to(fallbackSvg, { rotationY: 360, duration: 1.04, ease: 'power2.inOut' }, 0.56);
  }

  tl.fromTo(kickerEl, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.44, ease: 'power3.out' }, 0.12);
  tl.fromTo(taglineInnerEl, { yPercent: 112, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.62, ease: 'power3.out' }, 0.18);
  tl.fromTo(ruleEl, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.66, ease: 'power2.inOut' }, 0.26);
  if (skipBtn) {
    tl.fromTo(skipBtn, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' }, 0.32);
  }

  // Act 3 (1.50s -> 2.50s): Tagline exit, curtain lift & pixel-exact flight to top-left logo
  tl.to([kickerEl, taglineInnerEl, ruleEl], {
    y: -16,
    opacity: 0,
    duration: 0.34,
    stagger: 0.04,
    ease: 'power2.in'
  }, 1.50);
  if (skipBtn) {
    tl.to(skipBtn, { opacity: 0, duration: 0.22, ease: 'power1.in' }, 1.52);
  }

  tl.to(stageEl, {
    x: () => getFlightMetrics().dx,
    y: () => getFlightMetrics().dy,
    scale: () => getFlightMetrics().scale,
    duration: 0.84,
    ease: 'power4.inOut'
  }, 1.66);

  tl.to(backdrop, { opacity: 0, duration: 0.68, ease: 'power2.inOut' }, 1.74);

  // Act 4 (2.38s -> 2.60s): Seamless cross-fade dock into #headerLogoMark + hand off to Hero & cleanup WebGL
  tl.to(headerLogoMark, { opacity: 1, duration: 0.16, ease: 'power1.out' }, 2.38);
  tl.to(stageEl, { opacity: 0, duration: 0.16, ease: 'power1.in' }, 2.40);
  tl.call(() => finalize(false), null, 2.58);
}

// Public replay API (called by "↺ Putar intro 3D" button in Hero)
window.__replayIntro3D = function replayIntro3D() {
  if (isPlaying) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
  const header = document.getElementById('siteHeader');
  if (header) header.classList.remove('scrolled');
  requestAnimationFrame(() => {
    runIntro({ isReplay: true });
  });
};

window.addEventListener('pagehide', () => {
  if (activeCleanup) activeCleanup();
});

// Boot automatically on first visit (or ?intro=1)
if (shouldPlayOnBoot()) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => runIntro({ isReplay: false }), { once: true });
  } else {
    runIntro({ isReplay: false });
  }
} else {
  document.documentElement.classList.remove('intro-active');
}
