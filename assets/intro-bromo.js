/**
 * Engraved Mount Bromo Sunrise Intro & Seamless Logo-to-Navbar Controller
 * Adapted directly from "Intro Azriel Aria.html" into the full scrollable portfolio:
 * - Procedural hand-engraved SVG Mount Bromo sunrise (sun rays, 3 hatched ridges, mist, crater smoke,
 *   dawn stars, Mega Mendung clouds, birds, pine silhouettes)
 * - Clean flat geometric "A" (#headerLogoMark) rises in the sun center and glides pixel-accurately
 *   into the top-left navbar when clicking "Masuk" (or pressing Enter)
 * - Unlocks full page scroll cleanly; supports "↺ Putar intro", "Lewati", and prefers-reduced-motion
 */

(function initBromoIntro() {
  const world = document.getElementById('bromoWorld');
  const scene = document.getElementById('bromoScene');
  const hero = document.getElementById('beranda');
  const header = document.getElementById('siteHeader');
  const mark = document.getElementById('headerLogoMark');
  const enterBtn = document.getElementById('introEnterBtn');
  const skipBtn = document.getElementById('introSkipBtn');
  const replayBtn = document.getElementById('replayIntroBtn');

  if (!world || !scene || !hero || !mark) {
    document.documentElement.classList.remove('intro-locked');
    return;
  }

  const SESSION_KEY = 'azriel_bromo_intro_seen';
  const SLIDE_TRANSITION = 'transform 1.6s cubic-bezier(.7,0,.2,1)';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deterministic PRNG matching Intro Azriel Aria.html
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const add = (tag, attrs, parent = world) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el);
    return el;
  };

  // 1. Matahari + 72 sinar fajar
  const sun = add('g', { class: 'sun' });
  let rays = '';
  for (let i = 0; i < 72; i++) {
    const t = (i * Math.PI) / 36;
    const r = i % 2 ? 330 : 440;
    rays += `M${(800 + 175 * Math.cos(t)).toFixed(1)} ${(330 + 175 * Math.sin(t)).toFixed(1)}L${(800 + r * Math.cos(t)).toFixed(1)} ${(330 + r * Math.sin(t)).toFixed(1)}`;
  }
  add('path', { d: rays, stroke: '#C19A6B', opacity: 0.28 }, sun);
  add('circle', { cx: 800, cy: 330, r: 160, fill: '#b4533f' }, sun);
  for (const r of [150, 166]) {
    add('circle', { cx: 800, cy: 330, r, fill: 'none', stroke: '#e7bd8e', opacity: 0.6 }, sun);
  }

  // 2. Gradasi kabut & asap kawah
  const grad = add('radialGradient', { id: 'bromoFog' });
  add('stop', { 'stop-color': '#EFE8DA', 'stop-opacity': 0.75 }, grad);
  add('stop', { offset: 1, 'stop-color': '#EFE8DA', 'stop-opacity': 0 }, grad);

  // 3. Punggung gunung berlapis + arsiran ukiran mengikuti lereng
  function mount(ridge, fill, n, delay) {
    const g = add('g', { class: 'land', style: `animation-delay:${delay}s` });
    add('path', { d: 'M' + ridge.join('L') + 'L2300 950L-700 950Z', fill }, g);
    let d = '';
    for (let i = 1; i < ridge.length; i++) {
      const [a, b] = ridge[i - 1];
      const [c, e] = ridge[i];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        const x = a + (c - a) * t;
        const y = b + (e - b) * t;
        const side = e < b ? -1 : 1;
        const len = 40 + rnd() * 130;
        d += `M${x.toFixed(1)} ${(y + 3).toFixed(1)}q${(side * len * 0.25).toFixed(1)} ${(len * 0.4).toFixed(1)} ${(side * len * (0.5 + rnd() * 0.3)).toFixed(1)} ${len.toFixed(1)}`;
      }
    }
    add('path', { d, class: 'ink', pathLength: 1, opacity: 0.45, style: `animation-delay:${delay}s` }, g);
    add('path', { d: 'M' + ridge.join('L'), class: 'ink', pathLength: 1, style: `animation-delay:${delay}s;stroke-width:2;stroke:#e7bd8e` }, g);
  }

  const mist = (y, o) => {
    const g = add('g', { class: 'mist', opacity: o });
    for (let i = 0; i < 9; i++) {
      add('ellipse', { cx: -500 + i * 310, cy: y + rnd() * 30, rx: 240, ry: 24 + rnd() * 18, fill: 'url(#bromoFog)' }, g);
    }
  };

  mount([[-700, 650], [150, 620], [500, 600], [760, 455], [830, 425], [890, 428], [1040, 540], [1150, 500], [1260, 535], [1330, 520], [1600, 620], [2300, 640]], '#74303a', 14, 0.2);
  mist(590, 0.8);
  mount([[-700, 720], [40, 660], [220, 590], [330, 640], [560, 690], [820, 640], [1110, 575], [1200, 590], [1420, 690], [2300, 720]], '#561a22', 18, 0.6);

  // Asap kawah Bromo
  const smoke = add('g', { class: 'smoke' });
  for (let i = 0; i < 7; i++) {
    add('ellipse', { cx: 360 + i * 9, cy: 650 - i * 27, rx: 28 + i * 8, ry: 24 + i * 5, fill: 'url(#bromoFog)' }, smoke);
  }

  mount([[-700, 830], [180, 760], [300, 665], [420, 668], [520, 770], [640, 810], [790, 665], [835, 655], [910, 658], [960, 675], [1120, 810], [2300, 850]], '#3c1117', 22, 1);
  mist(815, 0.6);

  // 4. Bintang fajar
  for (let i = 0; i < 60; i++) {
    add('circle', {
      cx: (rnd() * 2200 - 500).toFixed(1),
      cy: (120 + rnd() * 280).toFixed(1),
      r: (0.8 + rnd() * 1.4).toFixed(2),
      fill: '#F7F2E9',
      opacity: (0.2 + rnd() * 0.5).toFixed(2),
      class: 'land'
    });
  }

  // 5. Awan mega mendung
  function cloud(x, y, k, delay) {
    const o = add('g', { transform: `translate(${x} ${y}) scale(${k})` });
    const g = add('g', { class: 'mist' }, o);
    for (let i = 0; i < 4; i++) {
      add('path', {
        d: 'M0 0C-35 0-30-48 8-42C5-82 66-92 80-58C95-108 180-100 176-48C215-72 252-28 222 0C260-6 285 12 310 14C220 22 90 8 0 0Z',
        transform: `translate(${i * 19} ${-i * 2}) scale(${1 - i * 0.2})`,
        class: 'ink',
        pathLength: 1,
        style: `animation-delay:${(delay + i * 0.2).toFixed(2)}s;stroke:#e7bd8e`,
        opacity: 0.7
      }, g);
    }
  }
  cloud(150, 300, 1, 0.8);
  cloud(1190, 260, 0.8, 1.1);
  cloud(-330, 420, 0.7, 1.3);
  cloud(1560, 410, 0.9, 1.4);

  // 6. Kawanan burung
  const flock = add('g', { class: 'mist' });
  [[560, 270, 1], [600, 248, 0.7], [628, 286, 0.8], [1030, 225, 0.6], [1062, 244, 0.5]].forEach(([x, y, k]) => {
    add('path', {
      d: `M${x - 18 * k} ${y}q${9 * k} ${-11 * k} ${18 * k} 0q${9 * k} ${-11 * k} ${18 * k} 0`,
      fill: 'none',
      stroke: '#F7F2E9',
      'stroke-width': 2,
      class: 'land',
      style: 'animation-delay:2s'
    }, flock);
  });

  // 7. Cemara latar depan
  function pine(x, h) {
    const g = add('g', { class: 'land', style: 'animation-delay:1.4s' });
    let d = `M${x} 920V${920 - h}`;
    for (let y = 920 - h + 8, w = 5; y < 900; y += 11, w += 3.2) {
      const a = w * (0.6 + rnd() * 0.6);
      const b = w * (0.6 + rnd() * 0.6);
      d += `M${(x - a).toFixed(1)} ${y + 14}Q${(x - a * 0.4).toFixed(1)} ${y + 10} ${x} ${y}Q${(x + b * 0.4).toFixed(1)} ${y + 10} ${(x + b).toFixed(1)} ${y + 14}`;
    }
    add('path', { d, fill: 'none', stroke: '#1E0A0D', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  }
  [[-420, 230], [-300, 170], [40, 250], [115, 170], [180, 120], [1420, 130], [1490, 230], [1570, 170], [1900, 240], [2000, 160]].forEach(([x, h]) => pine(x, h));

  // Logo "A" placement: center of rising sun -> top-left navbar slot
  let isEntered = false;

  function placeMark() {
    mark.style.transform = 'none';
    if (isEntered) return;
    const r = mark.getBoundingClientRect();
    const m = scene.getScreenCTM();
    if (!m || !r.width) return;
    const size = Math.min(200 * m.a, window.innerWidth * 0.42);
    const x = 800 * m.a + m.e - size / 2;
    const y = 330 * m.d + m.f - size / 2;
    mark.style.transform = `translate(${(x - r.left).toFixed(2)}px, ${(y - r.top).toFixed(2)}px) scale(${(size / r.width).toFixed(4)})`;
  }

  function markSeen() {
    try { window.sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
  }

  function shouldShowIntroOnBoot() {
    if (reducedMotion) return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('intro') === '1') return true;
      if (params.get('skip') === '1') return false;
      return !window.sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  }

  function enterSite({ immediate = false } = {}) {
    if (isEntered && !immediate) return;
    isEntered = true;
    markSeen();

    mark.style.transition = immediate ? 'none' : SLIDE_TRANSITION;
    hero.classList.toggle('is-instant', immediate);
    hero.classList.add('is-entered');
    if (header) {
      header.classList.toggle('is-instant', immediate);
      header.classList.add('is-entered');
    }

    placeMark();

    document.documentElement.classList.remove('intro-locked');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    if (window.ScrollTrigger) {
      setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), immediate ? 60 : 650);
      if (!immediate) {
        setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), 1650);
      }
    }
  }

  function replayIntro() {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);

    isEntered = false;
    hero.classList.remove('is-instant', 'is-entered');
    if (header) {
      header.classList.remove('is-instant', 'is-entered', 'scrolled');
    }

    document.documentElement.classList.add('intro-locked');
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();

    mark.style.transition = SLIDE_TRANSITION;
    requestAnimationFrame(() => placeMark());
  }

  // Event listeners
  if (enterBtn) enterBtn.addEventListener('click', () => enterSite({ immediate: false }));
  if (skipBtn) skipBtn.addEventListener('click', () => enterSite({ immediate: true }));
  if (replayBtn) replayBtn.addEventListener('click', replayIntro);

  document.addEventListener('keydown', (e) => {
    if (isEntered) return;
    if (e.key === 'Enter') {
      if (document.activeElement === skipBtn) return;
      e.preventDefault();
      enterSite({ immediate: false });
    } else if (e.key === 'Escape') {
      e.preventDefault();
      enterSite({ immediate: true });
    }
  });

  window.addEventListener('resize', () => {
    mark.style.transition = 'none';
    placeMark();
  }, { passive: true });

  window.__replayBromoIntro = replayIntro;

  // Boot state
  if (shouldShowIntroOnBoot()) {
    isEntered = false;
    document.documentElement.classList.add('intro-locked');
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();
    mark.style.transition = 'none';
    placeMark();
    if (typeof mark.animate === 'function') {
      mark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1400, fill: 'backwards' });
    }
  } else {
    enterSite({ immediate: true });
  }
})();
