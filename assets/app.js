/**
 * Azriel Aria Portfolio — v5.0 "Studio kertas"
 * All interactions, intro preloader, GSAP Flip / ScrollTrigger / Draggable, and Lenis sync.
 * Fully resilient: page remains readable and usable even if GSAP/Lenis CDN fails.
 */
(function initPortfolioV5() {
  'use strict';

  window.__introBooted = true;

  const G = window.gsap || null;
  const ST = window.ScrollTrigger || null;
  const FlipPlugin = window.Flip || null;
  const DragPlugin = window.Draggable || null;

  const hasST = Boolean(G && ST);
  const hasFlip = Boolean(G && FlipPlugin);
  const hasDrag = Boolean(G && DragPlugin);

  if (G) {
    const plugins = [];
    if (ST) plugins.push(ST);
    if (FlipPlugin) plugins.push(FlipPlugin);
    if (DragPlugin) plugins.push(DragPlugin);
    if (plugins.length) G.registerPlugin(...plugins);
    if (ST) ST.config({ ignoreMobileResize: true });
  }

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const html = document.documentElement;
  const main = document.getElementById('konten');
  const header = document.getElementById('siteHeader');
  const introLayer = document.getElementById('introLayer');
  const introBg = document.getElementById('introBg');
  const introFrame = document.getElementById('introFrame');
  const introLines = document.getElementById('introLines');
  const heroLines = document.getElementById('heroLines');
  const introReel = document.getElementById('introReel');
  const introIdentity = document.getElementById('introIdentity');
  const introMonogram = document.getElementById('introMonogram');
  const identityCopy = document.getElementById('identityCopy');
  const identityNameEl = document.getElementById('identityName');
  const targetLogo = document.getElementById('targetLogo');
  const progNum = document.getElementById('progNum');
  const progFill = document.getElementById('progFill');
  const introSkip = document.getElementById('introSkip');
  const introEnter = document.getElementById('introEnter');
  const replayIntroBtn = document.getElementById('replayIntroBtn');
  const heroSec = document.getElementById('beranda');
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-pill .nav-link[data-section]'));

  const SESSION_KEY = 'azriel_observatory_seen';

  /* ------------------------------------------------------------------------
   * 1. Split-Letter Rolling Text (.roll) & Intro Per-Letter Name + Topographic SVG
   * ------------------------------------------------------------------------ */
  function escapeHtml(ch) {
    if (ch === ' ') return '&nbsp;';
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    return ch;
  }

  function applyRollingLabel(el, text) {
    const label = (text || '').trim();
    if (!label) return;
    const owner = el.closest('a, button');
    if (owner && !owner.getAttribute('aria-label')) {
      owner.setAttribute('aria-label', label);
    } else if (!owner && !el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', label);
    }
    const chars = Array.from(label);
    const makeLayer = cls =>
      `<span class="roll-layer ${cls}">${chars
        .map((ch, idx) => `<span class="roll-char" style="--i:${idx}">${escapeHtml(ch)}</span>`)
        .join('')}</span>`;
    el.innerHTML = `<span class="roll-wrap" aria-hidden="true">${makeLayer('is-top')}${makeLayer('is-bot')}</span>`;
    el.dataset.rollReady = '1';
  }

  function initRollingText(root) {
    (root || document).querySelectorAll('.roll').forEach(el => {
      if (el.dataset.rollReady === '1') return;
      applyRollingLabel(el, el.textContent);
    });
  }

  initRollingText(document);

  // Build per-letter reveal for "AZRIEL ARIA" (18ms stagger)
  if (identityNameEl) {
    const rawName = (identityNameEl.getAttribute('aria-label') || identityNameEl.textContent || 'AZRIEL ARIA').trim();
    identityNameEl.textContent = '';
    Array.from(rawName).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'identity-char';
      span.style.transitionDelay = `${idx * 18}ms`;
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      identityNameEl.appendChild(span);
    });
  }

  // Generate clean Ridge + 11 Topographic Contour Paths aligned to actual Bromo/Batok/Semeru silhouettes
  const ridgeMain = 'M 0 348 Q 160 326 310 302 Q 415 292 520 332 Q 660 318 820 308 Q 980 282 1128 224 Q 1245 278 1355 282 L 1440 316';
  const ridgeMid = 'M 0 446 Q 215 430 430 416 Q 585 386 735 408 Q 840 398 922 406 Q 1055 452 1185 478 Q 1310 456 1440 492';
  const contourOffsets = [0, 22, 46, 72, 98, 126, 155, 184, 212, 240, 268];

  function populateLines(group, animated) {
    if (!group) return;
    const ns = 'http://www.w3.org/2000/svg';
    group.innerHTML = '';
    const addPath = (d, width, opacity, dash, delay) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('stroke-width', width);
      p.setAttribute('stroke-opacity', opacity);
      if (animated) {
        p.setAttribute('stroke-dasharray', dash);
        p.setAttribute('stroke-dashoffset', dash);
        p.dataset.dash = dash;
        p.style.transition = `stroke-dashoffset 1800ms var(--ease-out) ${delay}ms, stroke-opacity 800ms`;
      }
      group.appendChild(p);
    };
    addPath(ridgeMain, '1.05', animated ? '0.68' : '0.32', '1900', 0);
    addPath(ridgeMid, '0.9', animated ? '0.56' : '0.26', '1800', 180);
    contourOffsets.forEach((off, idx) => {
      const y = 514 + off * 0.9;
      const d = `M ${240 - idx * 24} ${y + 130} Q ${560 + idx * 10} ${y - 68 + idx * 5}, ${840 + idx * 12} ${y - 32 + idx * 6} T ${1320 + idx * 18} ${y + 148}`;
      const op = animated ? Math.max(0.14, 0.38 - idx * 0.021) : Math.max(0.07, 0.2 - idx * 0.012);
      addPath(d, idx === 0 ? '0.85' : '0.55', op.toFixed(3), '1400', idx * 60);
    });
  }

  populateLines(introLines, true);
  populateLines(heroLines, false);

  /* ------------------------------------------------------------------------
   * 2. Lenis Smooth Scroll (Desktop mouse only, single-loop GSAP ticker)
   * ------------------------------------------------------------------------ */
  let lenis = null;
  if (fine && !reduced && window.Lenis) {
    lenis = new window.Lenis({
      autoRaf: false,
      lerp: 0.088,
      smoothWheel: true
    });
    window.__lenis = lenis;
    if (hasST) {
      lenis.on('scroll', ST.update);
      G.ticker.add(time => { lenis.raf(time * 1000); });
      G.ticker.lagSmoothing(0);
    } else {
      const lenisLoop = time => {
        lenis.raf(time);
        requestAnimationFrame(lenisLoop);
      };
      requestAnimationFrame(lenisLoop);
    }
    if (html.classList.contains('intro-locked')) lenis.stop();
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: id === '#beranda' ? 0 : -80, duration: 0.95 });
      } else {
        const top = id === '#beranda' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 80);
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
   * 3. Scroll Progress Hairline, Active Section Indicator & Header Hide-on-Scroll
   * ------------------------------------------------------------------------ */
  const trackedSections = ['beranda', 'karya', 'layanan', 'kontak']
    .map(id => ({ id, el: document.getElementById(id) }))
    .filter(s => s.el);

  let lastY = window.scrollY;
  function updateActiveNav(y) {
    if (!navLinks.length || !trackedSections.length) return;
    let activeId = trackedSections[0].id;
    const probe = y + window.innerHeight * 0.32;
    for (let i = 0; i < trackedSections.length; i++) {
      const sec = trackedSections[i];
      if (sec.el.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });
  }

  function onScroll() {
    const y = window.scrollY;
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const drawerOpen = mobileDrawer && !mobileDrawer.hidden;
    const introActive = html.classList.contains('intro-locked');
    if (header) {
      const heroThreshold = heroSec ? Math.max(240, heroSec.offsetHeight - 96) : 520;
      header.classList.toggle('is-light', y > heroThreshold);
      if (!drawerOpen && !introActive) {
        const delta = y - lastY;
        if (y > 120 && delta > 6) {
          header.classList.add('is-hidden');
        } else if (delta < -4 || y <= 120) {
          header.classList.remove('is-hidden');
        }
      }
    }
    updateActiveNav(y);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
   * 4. Mobile Drawer
   * ------------------------------------------------------------------------ */
  if (menuBtn && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen && header) header.classList.remove('is-hidden');
    });
    mobileDrawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeDrawer();
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 5. Bromo Living Observatory — 4-Layer Subtle Parallax
   *    L1 Atmosphere (±3px)
   *    L2 Mount Bromo Panorama (±7px + gentle upward scroll drift -36px)
   *    L3 Topographic Overlay (±11px + differential scroll drift -56px)
   *    L4 Typography (0px — completely stable and readable)
   * ------------------------------------------------------------------------ */
  let parallaxInitialized = false;
  function initObservatoryParallax() {
    if (parallaxInitialized || reduced) return;
    const obsAtmo = document.getElementById('obsAtmo');
    const obsLandscape = document.getElementById('obsLandscape');
    const obsTopo = document.getElementById('obsTopoLayer');
    if (!heroSec || !obsLandscape) return;
    parallaxInitialized = true;

    // Restrained pointer parallax — desktop fine pointer only (disabled on touch)
    if (fine && G) {
      const mmPtr = G.matchMedia();
      mmPtr.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
        const layers = [
          { el: obsAtmo, amp: 3 },
          { el: obsLandscape, amp: 7 },
          { el: obsTopo, amp: 11 }
        ]
          .filter(l => l.el)
          .map(l => ({
            amp: l.amp,
            xTo: G.quickTo(l.el, 'x', { duration: 0.78, ease: 'power3.out' }),
            yTo: G.quickTo(l.el, 'y', { duration: 0.78, ease: 'power3.out' })
          }));

        const onPointerMove = e => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          layers.forEach(l => {
            l.xTo(nx * l.amp);
            l.yTo(ny * l.amp);
          });
        };
        const onPointerLeave = () => {
          layers.forEach(l => {
            l.xTo(0);
            l.yTo(0);
          });
        };

        heroSec.addEventListener('pointermove', onPointerMove, { passive: true });
        heroSec.addEventListener('pointerleave', onPointerLeave);

        return () => {
          heroSec.removeEventListener('pointermove', onPointerMove);
          heroSec.removeEventListener('pointerleave', onPointerLeave);
          [obsAtmo, obsLandscape, obsTopo].forEach(el => {
            if (el) G.set(el, { clearProps: 'x,y' });
          });
        };
      });
    }

    // Restrained upward scroll parallax synced via GSAP ScrollTrigger (single loop with Lenis)
    if (hasST) {
      const mmScroll = G.matchMedia();
      mmScroll.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const photoEl = obsLandscape.querySelector('.hero-photo');
        if (photoEl) {
          G.to(photoEl, {
            y: -36,
            scale: 1.03,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSec,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true
            }
          });
        }
        if (obsTopo) {
          const svgEl = obsTopo.querySelector('.hero-topo-svg');
          if (svgEl) {
            G.to(svgEl, {
              y: -56,
              opacity: 0.45,
              ease: 'none',
              scrollTrigger: {
                trigger: heroSec,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true
              }
            });
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Cinematic Field Opening — 4-Stage Choreography & Monogram FLIP (0 -> 4.35s)
   *    Stage 1 (0.00 - 0.90s): Word Reel (Desain -> Website -> Otomasi) + 000% Bar
   *    Stage 2 (0.90 - 2.10s): Ridge & 11 Clean Topographic Contour Stroke-Draw
   *    Stage 3 (2.10 - 3.35s): Camel Perimeter Frame + Exact Logo A + AZRIEL ARIA
   *    Stage 4 (3.35 - 4.35s): Monogram FLIP morph to Navbar Badge -> Hero Reveal
   * ------------------------------------------------------------------------ */
  function markIntroSeen() {
    try { window.sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
  }

  let introRaf = null;
  let introHideTimer = null;
  let introStartT = null;
  let introDrawn = false;
  let introHandedOff = false;
  let introFinished = false;

  function triggerFlip() {
    if (introHandedOff || !introMonogram || !targetLogo) return;
    introHandedOff = true;

    if (header) header.classList.add('is-visible');
    targetLogo.style.opacity = '0';
    if (introFrame) introFrame.classList.add('open');

    const from = introMonogram.getBoundingClientRect();
    const to = targetLogo.getBoundingClientRect();
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const sx = from.width > 0 ? to.width / from.width : 0.5;
    const sy = from.height > 0 ? to.height / from.height : 0.5;

    introMonogram.classList.add('flipping');
    introMonogram.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    if (identityCopy) identityCopy.classList.add('fade');
  }

  function finishIntro(instant) {
    if (introFinished && !instant) return;
    introFinished = true;
    if (introRaf) {
      cancelAnimationFrame(introRaf);
      introRaf = null;
    }
    if (introHideTimer) {
      clearTimeout(introHideTimer);
      introHideTimer = null;
    }
    markIntroSeen();

    html.classList.remove('intro-locked');
    if (header) header.classList.add('is-visible');
    if (targetLogo) targetLogo.style.opacity = '1';
    if (main) main.inert = false;
    if (lenis) lenis.start();

    if (introLayer) {
      if (instant) {
        introLayer.classList.remove('is-done');
        introLayer.hidden = true;
      } else {
        introLayer.classList.add('is-done');
        introHideTimer = setTimeout(() => {
          if (introLayer) introLayer.hidden = true;
        }, 450);
      }
    }

    requestAnimationFrame(() => {
      html.classList.add('hero-revealed');
    });

    initObservatoryParallax();
    onScroll();
    if (ST) ST.refresh();
  }

  function startCinematicIntro() {
    if (!introLayer || !introMonogram || !targetLogo) {
      finishIntro(true);
      return;
    }
    if (introRaf) cancelAnimationFrame(introRaf);
    if (introHideTimer) clearTimeout(introHideTimer);

    introDrawn = false;
    introHandedOff = false;
    introFinished = false;
    introStartT = null;

    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.stop();
    } else {
      window.scrollTo(0, 0);
    }

    html.classList.add('intro-locked');
    html.classList.remove('hero-revealed');
    if (header) header.classList.remove('is-visible', 'is-hidden', 'is-light');
    if (main) main.inert = true;

    introLayer.hidden = false;
    introLayer.classList.remove('is-done');
    if (introReel) introReel.classList.remove('hide');
    if (introIdentity) introIdentity.classList.remove('show');
    if (identityCopy) identityCopy.classList.remove('fade');
    if (introFrame) introFrame.classList.remove('active', 'open');

    introMonogram.classList.remove('flipping');
    introMonogram.style.transform = 'none';
    if (targetLogo) targetLogo.style.opacity = '1';

    if (introBg) {
      introBg.style.opacity = '0';
      introBg.style.transform = 'scale(1.04)';
    }
    if (progNum) progNum.textContent = '000%';
    if (progFill) progFill.style.width = '0%';

    if (introLines) {
      introLines.querySelectorAll('path').forEach(p => {
        p.style.transition = 'none';
        p.style.strokeDashoffset = p.dataset.dash || '1400';
      });
      // Force reflow so transition re-enables cleanly on draw
      void introLayer.offsetWidth;
      introLines.querySelectorAll('path').forEach((p, idx) => {
        const delay = idx === 0 ? 0 : idx === 1 ? 180 : (idx - 2) * 60;
        p.style.transition = `stroke-dashoffset 1800ms var(--ease-out) ${delay}ms, stroke-opacity 800ms`;
      });
    }

    const reelItems = introReel ? Array.from(introReel.querySelectorAll('.reel-item')) : [];

    function tick(now) {
      if (introFinished) return;
      if (!introStartT) introStartT = now;
      const t = now - introStartT;
      const pct = Math.min(100, Math.round((t / 4350) * 100));
      if (progNum) progNum.textContent = `${String(pct).padStart(3, '0')}%`;
      if (progFill) progFill.style.width = `${pct}%`;

      if (t < 900) {
        if (introBg) introBg.style.opacity = String(((t / 900) * 0.08).toFixed(3));
        const idx = t < 320 ? 0 : t < 640 ? 1 : 2;
        reelItems.forEach((el, i) => el.classList.toggle('active', i === idx));
      } else if (t < 2100) {
        if (introReel) introReel.classList.add('hide');
        if (introBg) introBg.style.opacity = String((0.08 + ((t - 900) / 1200) * 0.14).toFixed(3));
        if (!introDrawn && introLines) {
          introDrawn = true;
          introLines.querySelectorAll('path').forEach(p => {
            p.style.strokeDashoffset = '0';
          });
        }
      } else if (t < 3350) {
        if (introBg) introBg.style.opacity = String((0.22 + ((t - 2100) / 1250) * 0.16).toFixed(3));
        if (introFrame) introFrame.classList.add('active');
        if (introIdentity) introIdentity.classList.add('show');
      } else if (t < 4350) {
        if (introBg) {
          introBg.style.opacity = String((0.38 + ((t - 3350) / 1000) * 0.47).toFixed(3));
          introBg.style.transform = 'scale(1)';
        }
        triggerFlip();
      } else {
        finishIntro(false);
        return;
      }
      introRaf = requestAnimationFrame(tick);
    }

    introRaf = requestAnimationFrame(tick);
  }

  if (introSkip) {
    introSkip.addEventListener('click', () => finishIntro(true));
  }
  if (introEnter) {
    introEnter.addEventListener('click', () => {
      if (introFinished) return;
      introStartT = performance.now() - 3350;
      triggerFlip();
    });
  }
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      if (reduced) return;
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      setTimeout(startCinematicIntro, 120);
    });
  }
  document.addEventListener('keydown', e => {
    if (!introLayer || introLayer.hidden || introFinished) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finishIntro(true);
    } else if (e.key === 'Enter' && document.activeElement !== introSkip) {
      e.preventDefault();
      introStartT = performance.now() - 3350;
      triggerFlip();
    }
  });

  const shouldShowIntro = !reduced && html.classList.contains('intro-locked') && Boolean(introLayer && introMonogram && targetLogo);
  if (shouldShowIntro) {
    startCinematicIntro();
  } else {
    finishIntro(true);
  }

  /* ------------------------------------------------------------------------
   * 7. Scroll Reveals ([data-reveal])
   * ------------------------------------------------------------------------ */
  if (hasST && !reduced) {
    G.utils.toArray('[data-reveal]').forEach(el => {
      G.from(el, {
        y: 32,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 8. Karya Pilihan — Sticky Stacking + Dim Overlay + Clip-Path Image Reveal
   * ------------------------------------------------------------------------ */
  if (hasST && !reduced) {
    const sheets = G.utils.toArray('#karya .sheet');
    const mmSheets = G.matchMedia();

    mmSheets.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      sheets.forEach((sheet, i) => {
        const next = sheets[i + 1];
        if (!next) return;
        const dim = sheet.querySelector('.sheet-dim');
        G.to(sheet, {
          scale: 0.94,
          ease: 'none',
          scrollTrigger: {
            trigger: next,
            start: 'top bottom',
            end: 'top 20%',
            scrub: true,
            invalidateOnRefresh: true
          }
        });
        if (dim) {
          G.to(dim, {
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: next,
              start: 'top bottom',
              end: 'top 20%',
              scrub: true,
              invalidateOnRefresh: true
            }
          });
        }
      });
    });

    // Clip-path bottom-to-top image reveal (all widths)
    sheets.forEach(sheet => {
      const media = sheet.querySelector('.sheet-media');
      if (!media) return;
      G.fromTo(
        media,
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: sheet,
            start: 'top 80%',
            once: true
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
   * 9. Pernyataan — Scrub Word Opacity 0.15 -> 1
   * ------------------------------------------------------------------------ */
  const pernyataanEl = document.getElementById('pernyataanText');
  if (pernyataanEl && !reduced) {
    const rawText = (pernyataanEl.textContent || '').trim();
    const wordList = rawText.split(/\s+/);
    pernyataanEl.innerHTML = wordList
      .map(w => `<span class="sw">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`)
      .join(' ');
    if (hasST) {
      G.fromTo(
        pernyataanEl.querySelectorAll('.sw'),
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: pernyataanEl,
            start: 'top 80%',
            end: 'bottom 40%',
            scrub: true
          }
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
   * 10. Meja kerja — GSAP Draggable Cards on Desktop
   * ------------------------------------------------------------------------ */
  const desk = document.getElementById('deskStage');
  if (desk && hasDrag && fine && !reduced) {
    const cards = Array.from(desk.querySelectorAll('.desk-card'));
    const mmDesk = G.matchMedia();

    mmDesk.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      desk.classList.add('is-desk');
      cards.forEach(card => {
        const baseRot = parseFloat(card.getAttribute('data-r') || '0');
        G.set(card, { rotation: baseRot });
      });

      const instances = DragPlugin.create(cards, {
        type: 'x,y',
        bounds: desk,
        zIndexBoost: true,
        dragClickables: false,
        onPress() {
          const base = parseFloat(this.target.getAttribute('data-r') || '0');
          G.to(this.target, { rotation: base + 2, scale: 1.03, duration: 0.25, ease: 'expo.out' });
        },
        onRelease() {
          const base = parseFloat(this.target.getAttribute('data-r') || '0');
          G.to(this.target, { rotation: base, scale: 1, duration: 0.45, ease: 'expo.out' });
        }
      });

      return () => {
        instances.forEach(inst => inst.kill());
        desk.classList.remove('is-desk');
        cards.forEach(card => G.set(card, { clearProps: 'all' }));
      };
    });
  }

  /* ------------------------------------------------------------------------
   * 11. Layanan — Crimson Bottom-Up Sweep, Cursor Preview, Mobile Accordion
   * ------------------------------------------------------------------------ */
  const layananSec = document.getElementById('layanan');
  const svcRows = Array.from(document.querySelectorAll('.svc-row'));

  if (layananSec && svcRows.length) {
    // Populate Crimson sweep overlay (.svc-fill) from visible row copy
    svcRows.forEach(row => {
      const fill = row.querySelector('.svc-fill');
      const numEl = row.querySelector('.svc-num');
      const titleEl = row.querySelector('.svc-title');
      const descEl = row.querySelector('.svc-desc');
      if (!fill || !numEl || !titleEl || !descEl) return;
      fill.innerHTML =
        `<div class="svc-fill-head">` +
          `<span class="svc-num">${numEl.textContent}</span>` +
          `<span class="svc-title">${titleEl.textContent}</span>` +
        `</div>` +
        `<p class="svc-desc">${descEl.textContent}</p>`;
    });

    // Desktop cursor-following preview image
    if (fine && !reduced && G) {
      const preview = document.createElement('div');
      preview.className = 'svc-preview';
      preview.setAttribute('aria-hidden', 'true');
      const previewImg = document.createElement('img');
      previewImg.alt = '';
      previewImg.width = 260;
      previewImg.height = 162;
      preview.appendChild(previewImg);
      document.body.appendChild(preview);

      const pxTo = G.quickTo(preview, 'x', { duration: 0.22, ease: 'power3.out' });
      const pyTo = G.quickTo(preview, 'y', { duration: 0.22, ease: 'power3.out' });

      const desktopMq = window.matchMedia('(min-width: 900px)');
      svcRows.forEach(row => {
        const src = row.getAttribute('data-img');
        row.addEventListener('mouseenter', () => {
          if (!desktopMq.matches || !src) return;
          if (previewImg.getAttribute('src') !== src) previewImg.setAttribute('src', src);
          preview.classList.add('is-visible');
        });
        row.addEventListener('mousemove', e => {
          if (!desktopMq.matches) return;
          const x = Math.min(window.innerWidth - 290, e.clientX + 28);
          const y = e.clientY > 210 ? e.clientY - 180 : e.clientY + 24;
          pxTo(x);
          pyTo(y);
        }, { passive: true });
        row.addEventListener('mouseleave', () => {
          preview.classList.remove('is-visible');
        });
      });
      window.addEventListener('scroll', () => preview.classList.remove('is-visible'), { passive: true });
    }

    // Mobile (<900px) collapsible accordion (leaves panels visible without JS)
    const mobileMq = window.matchMedia('(max-width: 899px)');
    function syncSvcAccordion() {
      const collapse = mobileMq.matches;
      layananSec.classList.toggle('js-collapse', collapse);
      svcRows.forEach(row => {
        const btn = row.querySelector('.svc-toggle');
        const panel = row.querySelector('.svc-panel');
        if (!btn || !panel) return;
        if (collapse) {
          const expanded = btn.getAttribute('aria-expanded') === 'true';
          panel.hidden = !expanded;
        } else {
          panel.hidden = false;
        }
      });
    }
    svcRows.forEach(row => {
      const btn = row.querySelector('.svc-toggle');
      const panel = row.querySelector('.svc-panel');
      if (!btn || !panel) return;
      btn.addEventListener('click', () => {
        if (!mobileMq.matches) return;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.hidden = expanded;
      });
    });
    if (mobileMq.addEventListener) mobileMq.addEventListener('change', syncSvcAccordion);
    else if (mobileMq.addListener) mobileMq.addListener(syncSvcAccordion);
    syncSvcAccordion();
  }

  /* ------------------------------------------------------------------------
   * 12. Penutup — Rising Camel Sun behind Logo A
   * ------------------------------------------------------------------------ */
  const closingSun = document.getElementById('closingSun');
  if (closingSun && hasST && !reduced) {
    G.from(closingSun, {
      y: 120,
      opacity: 0,
      duration: 1.6,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '#kontak',
        start: 'top 70%',
        once: true
      }
    });
  }

  window.addEventListener('load', () => {
    if (ST) ST.refresh();
  }, { once: true });
})();
