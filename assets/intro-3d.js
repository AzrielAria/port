/**
 * Matte Architectural 3D Logo "A" & Interactive "Get to know me" Welcome Gate
 * - Physical matte ceramic Ivory + brushed warm Camel Brass (zero emissive/glow, zero halo rings)
 * - Natural softbox daylight studio rig with NeutralToneMapping
 * - Stays calmly spinning until the visitor clicks "Get Started" (or presses Enter/Escape)
 * - Runs inside the single GSAP ticker loop (ui-ux-editorial §2)
 * - Spins cleanly to front-facing, flies pixel-accurately into #headerLogoMark, and disposes WebGL completely
 */

const INTRO_SEEN_KEY = 'azriel_intro_seen';
const INNER_LOGO_RATIO = 0.72;
const CAMERA_FOV = 24;

let cachedThree = null;
let activeCleanup = null;
let isOpen = false;

function shouldOpenOnBoot() {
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

/**
 * Builds a clean, architectural CNC-milled 3D "A" monogram with matte ceramic & satin brass finish.
 * Zero emissive glow, zero sci-fi orbital rings.
 */
function buildLogoAssembly(THREE) {
  const group = new THREE.Group();
  const disposables = { geometries: [], materials: [] };

  // 1. Matte Warm Ceramic Ivory Chevron (exact SVG coordinates)
  const chevronShape = svgPolygonToShape(THREE, [
    [50, 12],
    [12, 88],
    [26, 88],
    [50, 40],
    [74, 88],
    [88, 88]
  ]);
  const chevronGeo = new THREE.ExtrudeGeometry(chevronShape, {
    depth: 0.17,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.011,
    bevelSegments: 3,
    curveSegments: 8
  });
  chevronGeo.translate(0, 0, -0.085);

  const chevronMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee3,
    roughness: 0.78,
    metalness: 0.02
  });
  const chevronMesh = new THREE.Mesh(chevronGeo, chevronMat);
  group.add(chevronMesh);

  // 2. Satin Warm Camel Brass Crossbar (subtle physical step forward, zero Z-fighting)
  const slashShape = svgPolygonToShape(THREE, [
    [38, 67],
    [34, 79],
    [73, 67],
    [69, 56]
  ]);
  const slashGeo = new THREE.ExtrudeGeometry(slashShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.011,
    bevelSegments: 3,
    curveSegments: 8
  });
  slashGeo.translate(0, 0, -0.09);

  const slashMat = new THREE.MeshStandardMaterial({
    color: 0xc49c6a,
    roughness: 0.46,
    metalness: 0.3
  });
  const slashMesh = new THREE.Mesh(slashGeo, slashMat);
  group.add(slashMesh);

  disposables.geometries.push(chevronGeo, slashGeo);
  disposables.materials.push(chevronMat, slashMat);

  return { group, disposables };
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
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Calibrate narrow telephoto perspective camera so [-1, 1] maps to INNER_LOGO_RATIO of stageSize
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 30);
  const frontFaceZ = 0.11;
  const visibleHeight = 2.0 / INNER_LOGO_RATIO;
  const halfRad = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
  camera.position.set(0, 0, frontFaceZ + (visibleHeight / 2) / Math.tan(halfRad));
  camera.lookAt(0, 0, 0);

  // Neutral gallery daylight studio lighting — soft matte shading, zero neon/red glow
  const hemi = new THREE.HemisphereLight(0xfbf8f2, 0x2a231e, 1.05);

  const keyLight = new THREE.DirectionalLight(0xfffaf1, 1.65);
  keyLight.position.set(2.8, 4.2, 5.4);

  const fillLight = new THREE.DirectionalLight(0xe6dfd5, 0.68);
  fillLight.position.set(-3.8, 1.4, 3.6);

  const backEdge = new THREE.DirectionalLight(0xf2ebe0, 0.48);
  backEdge.position.set(-0.6, -2.4, -4.0);

  scene.add(hemi, keyLight, fillLight, backEdge);

  const { group, disposables } = buildLogoAssembly(THREE);
  scene.add(group);

  // Warm-up shader compile on creation
  renderer.render(scene, camera);

  return {
    renderer,
    scene,
    camera,
    logoGroup: group,
    dispose() {
      disposables.geometries.forEach(g => g.dispose());
      disposables.materials.forEach(m => m.dispose());
      renderer.dispose();
    }
  };
}

async function openIntro({ isReplay = false } = {}) {
  if (isOpen) return;

  const overlay = document.getElementById('introOverlay');
  const backdrop = document.getElementById('introBackdrop');
  const topbar = document.getElementById('introTopbar');
  const stageEl = document.getElementById('introLogoStage');
  const copyEl = document.getElementById('introCopy');
  const fallbackSvg = document.getElementById('introFallbackSvg');
  const startBtn = document.getElementById('introStartBtn');
  const headerLogoMark = document.getElementById('headerLogoMark');
  const headerRevealEls = [
    document.getElementById('headerBrandText'),
    document.getElementById('desktopNav'),
    document.querySelector('.btn-header-pill'),
    document.getElementById('mobileMenuBtn')
  ].filter(Boolean);

  if (!overlay || !stageEl || !headerLogoMark || !startBtn) {
    document.documentElement.classList.remove('intro-active');
    if (typeof window.__revealHeroAfterIntro === 'function') window.__revealHeroAfterIntro();
    return;
  }

  isOpen = true;
  document.documentElement.classList.add('intro-active');
  overlay.hidden = false;
  overlay.setAttribute('aria-hidden', 'false');
  startBtn.disabled = false;
  startBtn.removeAttribute('aria-busy');

  if (window.__lenis) window.__lenis.stop();
  document.body.style.overflow = 'hidden';

  const gsap = await waitForGsap();
  if (!gsap) {
    forceUnlock();
    return;
  }

  // Clean reset for first boot or replay
  gsap.set([stageEl, backdrop, topbar, copyEl, startBtn], { clearProps: 'all' });
  gsap.set(headerLogoMark, { opacity: 0 });
  gsap.set(headerRevealEls, { opacity: 0, x: -8 });
  gsap.set(backdrop, { opacity: 1 });
  gsap.set(stageEl, { opacity: 0, x: 0, y: 0, scale: 1 });
  gsap.set([topbar, copyEl], { opacity: 0, y: 12 });

  // Build fresh WebGL canvas; fall back seamlessly to CSS 3D SVG if WebGL unavailable
  let studio = null;
  let canvas = null;
  let renderTick = null;
  let useFallback = false;

  const stageRect0 = stageEl.getBoundingClientRect();
  const stageSize = Math.max(120, Math.round(stageRect0.width || 208));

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

  // Allow 2 clean frames after shader compile so gsap.ticker.lagSmoothing(0) never skips
  await nextFrames(2);

  let exiting = false;
  let finished = false;
  let activeTl = null;
  let fallbackSpinTween = null;

  // Subtle interactive pointer tilt while idle on fine-pointer devices
  const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function onPointerMove(e) {
    if (!canHover || exiting) return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.tx = -ny * 0.16;
    pointer.ty = nx * 0.22;
  }

  function onResize() {
    if (!studio) return;
    const r = stageEl.getBoundingClientRect();
    const s = Math.max(120, Math.round(r.width || stageSize));
    studio.renderer.setSize(s, s, false);
  }

  function getFlightMetrics() {
    const target = headerLogoMark.getBoundingClientRect();
    const current = stageEl.getBoundingClientRect();
    const dx = (target.left + target.width / 2) - (current.left + current.width / 2);
    const dy = (target.top + target.height / 2) - (current.top + current.height / 2);
    const innerLogoPx = current.width * INNER_LOGO_RATIO;
    const scale = innerLogoPx > 0 ? target.width / innerLogoPx : 0.2;
    return { dx, dy, scale };
  }

  function disposeResources() {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('keydown', onKeyDown);
    startBtn.removeEventListener('click', onStartClick);
    if (fallbackSpinTween) {
      fallbackSpinTween.kill();
      fallbackSpinTween = null;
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

  function finalize(immediateReveal) {
    if (finished) return;
    finished = true;
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
    disposeResources();

    gsap.set(headerLogoMark, { opacity: 1, clearProps: 'opacity' });
    gsap.set(stageEl, { clearProps: 'transform,opacity' });
    gsap.set(backdrop, { clearProps: 'opacity' });
    gsap.set([topbar, copyEl], { clearProps: 'transform,opacity' });

    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('intro-active');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();

    markIntroSeen();
    isOpen = false;
    activeCleanup = null;

    if (immediateReveal) {
      gsap.set(headerRevealEls, { opacity: 1, x: 0, clearProps: 'transform,opacity' });
    } else {
      gsap.to(headerRevealEls, {
        opacity: 1,
        x: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    if (typeof window.__revealHeroAfterIntro === 'function') {
      window.__revealHeroAfterIntro({ immediate: immediateReveal && isReplay });
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function forceUnlock() {
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('intro-active');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    markIntroSeen();
    isOpen = false;
    if (typeof window.__revealHeroAfterIntro === 'function') {
      window.__revealHeroAfterIntro({ immediate: true });
    }
  }

  /**
   * Triggered ONLY when user clicks "Get Started" (or presses Enter/Escape).
   * Performs one crisp finishing 3D spin -> pixel-exact flight to top-left logo -> reveals site.
   */
  function triggerEnter() {
    if (exiting || finished) return;
    exiting = true;
    startBtn.disabled = true;
    startBtn.setAttribute('aria-busy', 'true');

    if (activeTl) activeTl.kill();
    if (fallbackSpinTween) fallbackSpinTween.kill();

    const tl = gsap.timeline();
    activeTl = tl;

    // 1. Copy & top micro-header recede cleanly
    tl.to([copyEl, topbar], {
      opacity: 0,
      y: 10,
      duration: 0.28,
      ease: 'power2.in'
    }, 0);

    // 2. Deliberate finishing 360-degree spin settling dead-flat front-facing (0 mod 2*PI)
    if (studio) {
      const { logoGroup } = studio;
      const twoPi = Math.PI * 2;
      const targetY = Math.ceil((logoGroup.rotation.y + Math.PI * 1.15) / twoPi) * twoPi;
      tl.to(logoGroup.rotation, {
        y: targetY,
        x: 0,
        z: 0,
        duration: 0.72,
        ease: 'power3.inOut'
      }, 0.04);
    } else if (useFallback && fallbackSvg) {
      const currentDeg = Number(gsap.getProperty(fallbackSvg, 'rotationY')) || 0;
      const targetDeg = Math.ceil((currentDeg + 210) / 360) * 360;
      tl.to(fallbackSvg, {
        rotationY: targetDeg,
        duration: 0.72,
        ease: 'power3.inOut'
      }, 0.04);
    }

    // 3. Pixel-exact flight from center directly into top-left navbar #headerLogoMark
    tl.to(stageEl, {
      x: () => getFlightMetrics().dx,
      y: () => getFlightMetrics().dy,
      scale: () => getFlightMetrics().scale,
      duration: 0.78,
      ease: 'power4.inOut'
    }, 0.50);

    // 4. Matte backdrop dissolves cleanly as the 3D A arrives at top-left
    tl.to(backdrop, {
      opacity: 0,
      duration: 0.62,
      ease: 'power2.inOut'
    }, 0.56);

    // 5. Seamless cross-fade dock into navbar SVG + total WebGL disposal
    tl.to(headerLogoMark, { opacity: 1, duration: 0.14, ease: 'power1.out' }, 1.16);
    tl.to(stageEl, { opacity: 0, duration: 0.14, ease: 'power1.in' }, 1.18);
    tl.call(() => finalize(false), null, 1.34);
  }

  function onStartClick() {
    triggerEnter();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Enter') {
      e.preventDefault();
      triggerEnter();
    }
  }

  activeCleanup = () => finalize(true);
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  startBtn.addEventListener('click', onStartClick);

  // Single-loop rendering & calm architectural turntable inside gsap.ticker (ui-ux-editorial §2)
  if (studio) {
    studio.logoGroup.scale.setScalar(0.86);
    studio.logoGroup.rotation.set(0.08, -0.42, 0);
    studio.renderer.render(studio.scene, studio.camera);

    renderTick = (_time, deltaTime) => {
      if (!studio) return;
      if (!exiting) {
        const dt = Math.min(deltaTime || 16.6, 50) / 1000;
        studio.logoGroup.rotation.y += dt * 0.58;
        pointer.cx += (pointer.tx - pointer.cx) * 0.08;
        pointer.cy += (pointer.ty - pointer.cy) * 0.08;
        studio.logoGroup.rotation.x = 0.06 + pointer.cx;
        studio.logoGroup.rotation.z = -pointer.cy * 0.25;
      }
      studio.renderer.render(studio.scene, studio.camera);
    };
    gsap.ticker.add(renderTick);
  } else if (useFallback && fallbackSvg) {
    gsap.set(fallbackSvg, { rotationY: 0, transformPerspective: 900 });
    fallbackSpinTween = gsap.to(fallbackSvg, {
      rotationY: 360,
      duration: 9,
      repeat: -1,
      ease: 'none'
    });
  }

  // Calm entrance animation (stays open indefinitely until user clicks "Get Started")
  activeTl = gsap.timeline();
  activeTl.to(stageEl, { opacity: 1, duration: 0.48, ease: 'power2.out' }, 0);
  if (studio) {
    activeTl.to(studio.logoGroup.scale, { x: 1, y: 1, z: 1, duration: 0.62, ease: 'power3.out' }, 0);
  }
  activeTl.to(topbar, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.08);
  activeTl.to(copyEl, { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' }, 0.14);
}

// Public replay API (called by "↺ Putar intro 3D" button in Hero)
window.__replayIntro3D = function replayIntro3D() {
  if (isOpen) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
  const header = document.getElementById('siteHeader');
  if (header) header.classList.remove('scrolled');
  requestAnimationFrame(() => {
    openIntro({ isReplay: true });
  });
};

window.addEventListener('pagehide', () => {
  if (activeCleanup) activeCleanup();
});

if (shouldOpenOnBoot()) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => openIntro({ isReplay: false }), { once: true });
  } else {
    openIntro({ isReplay: false });
  }
} else {
  document.documentElement.classList.remove('intro-active');
}
