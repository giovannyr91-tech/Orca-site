/* ============================
   ORCA — Into the Deep
   app.js (looping video version)
   ============================ */

gsap.registerPlugin(ScrollTrigger);

// Elements
const loader      = document.getElementById('loader');
const loaderBar   = document.getElementById('loader-bar');
const loaderPct   = document.getElementById('loader-percent');
const canvasWrap  = document.getElementById('canvas-wrap');
const darkOverlay = document.getElementById('dark-overlay');
const heroSection = document.getElementById('hero');
const scrollContainer = document.getElementById('scroll-container');
const bgVideo     = document.getElementById('bg-video');

// ============================
// Lenis smooth scroll
// ============================
function initLenis() {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ============================
// Hero word animation
// ============================
function initHeroAnimation() {
  const words = heroSection.querySelectorAll('.word');
  gsap.from(words, {
    y: 100, opacity: 0, stagger: 0.15, duration: 1.2, ease: 'power4.out', delay: 0.3
  });
  gsap.from('.hero-tagline',   { y: 20, opacity: 0, duration: 1,   ease: 'power3.out', delay: 0.8 });
  gsap.from('.hero-standalone .section-label', { y: 10, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.2 });
  gsap.from('.scroll-indicator', { opacity: 0, duration: 1, delay: 1.4 });
}

// ============================
// Hero fade out on scroll
// ============================
function initHeroTransition() {
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      heroSection.style.opacity = Math.max(0, 1 - p * 18);
    }
  });
}

// ============================
// Section positioning
// ============================
function positionSections() {
  const totalH = scrollContainer.scrollHeight;
  document.querySelectorAll('.scroll-section').forEach(section => {
    const enter = parseFloat(section.dataset.enter) / 100;
    const leave = parseFloat(section.dataset.leave) / 100;
    const mid   = (enter + leave) / 2;
    section.style.top       = (mid * totalH) + 'px';
    section.style.transform = 'translateY(-50%)';
  });
}

// ============================
// Section animations
// ============================
function setupSectionAnimation(section) {
  const type    = section.dataset.animation;
  const persist = section.dataset.persist === 'true';
  const enter   = parseFloat(section.dataset.enter) / 100;
  const leave   = parseFloat(section.dataset.leave) / 100;

  const children = section.querySelectorAll(
    '.section-label, .section-heading, .section-body, .cta-button, .stat'
  );

  const tl = gsap.timeline({ paused: true });

  switch (type) {
    case 'fade-up':
      tl.from(children, { y: 50, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out' });
      break;
    case 'slide-left':
      tl.from(children, { x: -80, opacity: 0, stagger: 0.14, duration: 0.9, ease: 'power3.out' });
      break;
    case 'slide-right':
      tl.from(children, { x: 80, opacity: 0, stagger: 0.14, duration: 0.9, ease: 'power3.out' });
      break;
    case 'scale-up':
      tl.from(children, { scale: 0.85, opacity: 0, stagger: 0.12, duration: 1.0, ease: 'power2.out' });
      break;
    case 'stagger-up':
      tl.from(children, { y: 60, opacity: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out' });
      break;
    case 'clip-reveal':
      tl.from(children, {
        clipPath: 'inset(100% 0 0 0)', opacity: 0, stagger: 0.15, duration: 1.2, ease: 'power4.inOut'
      });
      break;
    default:
      tl.from(children, { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' });
  }

  let entered = false;

  ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      if (p >= enter && p < leave) {
        section.style.opacity = '1';
        section.classList.add('is-active');
        if (!entered) { entered = true; tl.restart(); }
      } else if (p >= leave && persist) {
        section.style.opacity = '1';
      } else {
        section.style.opacity = '0';
        section.classList.remove('is-active');
        if (!persist) { entered = false; tl.pause(0); }
      }
    }
  });
}

// ============================
// Counter animations
// ============================
function initCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target   = parseFloat(el.dataset.value);
    const decimals = parseInt(el.dataset.decimals || '0');
    gsap.from(el, {
      textContent: 0,
      duration: 2.2,
      ease: 'power1.out',
      snap: { textContent: decimals === 0 ? 1 : 0.1 },
      scrollTrigger: {
        trigger: el.closest('.scroll-section'),
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      },
      onUpdate() { el.textContent = parseFloat(el.textContent).toFixed(decimals); }
    });
  });
}

// ============================
// Dark overlay (stats section)
// ============================
function initDarkOverlay() {
  const enter = 0.34, leave = 0.48, fadeRange = 0.02;
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      let op = 0;
      if      (p >= enter - fadeRange && p <= enter) op = (p - (enter - fadeRange)) / fadeRange;
      else if (p > enter && p < leave)               op = 0.91;
      else if (p >= leave && p <= leave + fadeRange) op = 0.91 * (1 - (p - leave) / fadeRange);
      darkOverlay.style.opacity = op;
    }
  });
}

// ============================
// Marquee
// ============================
function initMarquee() {
  const m1 = document.getElementById('marquee-1');
  const m2 = document.getElementById('marquee-2');
  const marquee1El = m1.querySelector('.marquee-text');
  const marquee2El = m2.querySelector('.marquee-text');
  const r1e = 0.20, r1l = 0.50;
  const r2e = 0.22, r2l = 0.52;
  const fadeDur = 0.025;

  gsap.to(marquee1El, { xPercent: -28, ease: 'none', scrollTrigger: { trigger: scrollContainer, start: 'top top', end: 'bottom bottom', scrub: true } });
  gsap.to(marquee2El, { xPercent:  18, ease: 'none', scrollTrigger: { trigger: scrollContainer, start: 'top top', end: 'bottom bottom', scrub: true } });

  ScrollTrigger.create({
    trigger: scrollContainer, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      const fade = (enter, leave) => {
        if (p >= enter && p < enter + fadeDur)          return (p - enter) / fadeDur;
        if (p >= enter + fadeDur && p < leave - fadeDur) return 1;
        if (p >= leave - fadeDur && p < leave)           return (leave - p) / fadeDur;
        return 0;
      };
      m1.style.opacity = fade(r1e, r1l);
      m2.style.opacity = fade(r2e, r2l);
    }
  });
}

// ============================
// Custom cursor
// ============================
function initCursor() {
  const dot  = Object.assign(document.createElement('div'), { style: `
    position:fixed;width:8px;height:8px;background:#00b8d9;border-radius:50%;
    pointer-events:none;z-index:9999;transform:translate(-50%,-50%);
    mix-blend-mode:screen;transition:transform 0.15s,width 0.2s,height 0.2s;
  ` });
  const ring = Object.assign(document.createElement('div'), { style: `
    position:fixed;width:32px;height:32px;border:1px solid rgba(0,184,217,0.4);
    border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);
    transition:transform 0.4s cubic-bezier(0.23,1,0.32,1),width 0.3s,height 0.3s;
  ` });
  document.body.append(dot, ring);

  let mx = 0, my = 0, rx = 0, ry = 0;
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  (function tick() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(tick);
  })();
  document.querySelectorAll('a,button').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.style.transform = 'translate(-50%,-50%) scale(2)'; ring.style.width = ring.style.height = '48px'; });
    el.addEventListener('mouseleave', () => { dot.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.width = ring.style.height = '32px'; });
  });
}

// ============================
// Modals
// ============================
function initModals() {
  const modals = {
    'nav-story':   document.getElementById('modal-story'),
    'nav-habitat': document.getElementById('modal-habitat'),
  };

  function open(modal) {
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function close(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  Object.entries(modals).forEach(([triggerId, modal]) => {
    const trigger = document.getElementById(triggerId);
    if (!trigger || !modal) return;

    trigger.addEventListener('click', (e) => { e.preventDefault(); open(modal); });
    modal.querySelector('.modal-backdrop').addEventListener('click', () => close(modal));
    modal.querySelector('.modal-close').addEventListener('click', () => close(modal));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      Object.values(modals).forEach(m => { if (m.classList.contains('is-open')) close(m); });
    }
  });
}

// ============================
// Sound toggle (MP3 ambient audio)
// ============================
function initSound() {
  const btn     = document.getElementById('sound-toggle');
  const iconOff = btn.querySelector('.sound-off');
  const iconOn  = btn.querySelector('.sound-on');
  let on = false;

  // Keep video muted — audio comes from MP3s
  bgVideo.muted = true;

  // Two tracks: ambient calls layer + closer whale sounds
  const track1 = new Audio('calls-of-killer-whales-in-the-depths.mp3');
  const track2 = new Audio('killer-whale.mp3');

  track1.loop   = true;
  track2.loop   = true;
  track1.volume = 0.55;
  track2.volume = 0.35;

  function fadeVolume(audio, toVol, duration = 1200) {
    const steps    = 30;
    const interval = duration / steps;
    const fromVol  = audio.volume;
    const delta    = (toVol - fromVol) / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      audio.volume = Math.max(0, Math.min(1, fromVol + delta * step));
      if (step >= steps) {
        clearInterval(timer);
        if (toVol === 0) audio.pause();
      }
    }, interval);
  }

  btn.addEventListener('click', () => {
    on = !on;
    btn.classList.toggle('is-on', on);
    iconOff.style.display = on ? 'none' : 'flex';
    iconOn.style.display  = on ? 'flex' : 'none';

    if (on) {
      track1.volume = 0;
      track2.volume = 0;
      track1.play().catch(() => {});
      track2.play().catch(() => {});
      fadeVolume(track1, 0.55);
      // Offset track2 start slightly for natural layering
      setTimeout(() => fadeVolume(track2, 0.35), 600);
      gsap.fromTo(btn, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
    } else {
      fadeVolume(track1, 0);
      fadeVolume(track2, 0);
    }
  });
}

// ============================
// INIT
// ============================
function boot() {
  // Animate loader bar to 100% quickly, then hide
  let pct = 0;
  const interval = setInterval(() => {
    pct = Math.min(pct + Math.random() * 18, 100);
    loaderBar.style.width = pct + '%';
    loaderPct.textContent = Math.round(pct) + '%';
    if (pct >= 100) {
      clearInterval(interval);
      gsap.to(loader, {
        opacity: 0, duration: 0.7, delay: 0.2, ease: 'power2.out',
        onComplete: () => { loader.style.display = 'none'; }
      });
    }
  }, 60);

  initLenis();
  positionSections();
  initHeroAnimation();
  initHeroTransition();
  initDarkOverlay();
  initMarquee();
  initCounters();
  initModals();
  initSound();
  initCursor();
  document.querySelectorAll('.scroll-section').forEach(setupSectionAnimation);
  ScrollTrigger.refresh();
}

// Suppress body::after placeholder cursor
document.head.appendChild(Object.assign(document.createElement('style'), {
  textContent: 'body::after { display: none !important; }'
}));

// Boot immediately — video plays via autoplay, no preloading needed
boot();
