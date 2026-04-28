/**
 * Caminhar ONG — script.js
 * Animações com GSAP + ScrollTrigger
 * Foco: fluidez, profissionalismo e leveza
 */

// ─── GSAP SETUP ───────────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// ─── HELPER ───────────────────────────────────────────────────
const q  = (sel, ctx = document) => ctx.querySelector(sel);
const qa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ══════════════════════════════════════════════════════════════
   1. HEADER — scroll state + hamburger
   ══════════════════════════════════════════════════════════════ */
(function initHeader() {
  const header    = q('#header');
  const hamburger = q('#hamburger');
  const nav       = q('#nav');

  // Scroll → header glassmorphism
  ScrollTrigger.create({
    start: 80,
    onEnter:      () => header.classList.add('is-scrolled'),
    onLeaveBack:  () => header.classList.remove('is-scrolled'),
  });

  // Hamburger menu
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click (mobile)
  qa('.header__nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('is-open');
      nav.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   2. HERO — entrance animations (sequenced on load)
   ══════════════════════════════════════════════════════════════ */
(function initHeroAnimation() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl
    .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.7 }, 0.3)
    .to('.hero__title',   { opacity: 1, y: 0, duration: 0.8 }, 0.5)
    .to('.hero__subtitle',{ opacity: 1, y: 0, duration: 0.7 }, 0.75)
    .to('.hero__actions', { opacity: 1, y: 0, duration: 0.6 }, 0.95)
    .to('.hero__video-wrap',{ opacity: 1, x: 0, duration: 0.9, ease: 'power2.out' }, 0.6);

  // Subtle floating on video frame
  gsap.to('.hero__video-frame', {
    y: -10,
    duration: 3,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  // Hero shapes parallax
  gsap.to('.hero__shape--1', {
    scrollTrigger: { scrub: 1.5, start: 'top top', end: 'bottom top' },
    y: -120, x: 30, ease: 'none',
  });
  gsap.to('.hero__shape--2', {
    scrollTrigger: { scrub: 2, start: 'top top', end: 'bottom top' },
    y: -60, ease: 'none',
  });
})();

/* ══════════════════════════════════════════════════════════════
   3. SCROLL REVEAL — generic .reveal-* elements
   ══════════════════════════════════════════════════════════════ */
(function initScrollReveals() {
  const config = {
    'reveal-up':    { y: 40, x: 0 },
    'reveal-left':  { y: 0,  x: -40 },
    'reveal-right': { y: 0,  x: 40 },
  };

  Object.entries(config).forEach(([cls, from]) => {
    qa(`.${cls}`).forEach((el, i) => {
      // Skip hero elements — they're handled by initHeroAnimation
      if (el.closest('.hero')) return;

      gsap.to(el, {
        opacity: 1,
        y: 0,
        x: 0,
        duration: 0.75,
        ease: 'power2.out',
        delay: (i % 3) * 0.12,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   4. NUMBERS — animated counter
   ══════════════════════════════════════════════════════════════ */
(function initCounters() {
  qa('[data-target]').forEach(el => {
    const target = +el.dataset.target;

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter() {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate() {
            el.textContent = Math.round(this.targets()[0].val).toLocaleString('pt-BR');
          },
        });
      },
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   5. MVV CARDS — staggered entrance
   ══════════════════════════════════════════════════════════════ */
(function initMVVCards() {
  gsap.set('.mvv__card', { opacity: 0, y: 50 });

  ScrollTrigger.create({
    trigger: '.mvv__grid',
    start: 'top 80%',
    once: true,
    onEnter() {
      gsap.to('.mvv__card', {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'back.out(1.2)',
        stagger: 0.15,
      });
    },
  });
})();

/* ══════════════════════════════════════════════════════════════
   6. TEAM CAROUSEL
   ══════════════════════════════════════════════════════════════ */
(function initTeamCarousel() {
  const slides      = qa('.team__slide');
  const dotsWrap    = q('#teamDots');
  const btnPrev     = q('#teamPrev');
  const btnNext     = q('#teamNext');
  const perView     = window.innerWidth < 600 ? 2 : 3;
  let   current     = 0;
  const total       = slides.length;
  const maxPage     = total - perView;

  // Build dots
  for (let i = 0; i <= maxPage; i++) {
    const dot = document.createElement('button');
    dot.className = 'team__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, maxPage));
    const offset = -current * (100 / perView);

    gsap.to(slides, {
      xPercent: offset,
      duration: 0.6,
      ease: 'power2.inOut',
    });

    qa('.team__dot').forEach((d, i) => d.classList.toggle('is-active', i === current));
  }

  btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext.addEventListener('click', () => goTo(current + 1));

  // Slide entrance
  gsap.set(slides, { xPercent: 0 });
  ScrollTrigger.create({
    trigger: '.team__carousel',
    start: 'top 85%',
    once: true,
    onEnter() {
      gsap.from(slides, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.1,
      });
    },
  });
})();

/* ══════════════════════════════════════════════════════════════
   7. EVENTS — thumbnail gallery
   ══════════════════════════════════════════════════════════════ */
(function initEventGallery() {
  const mainImg = q('#mainEventImg');
  const thumbs  = qa('.events__thumb');

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const src = thumb.dataset.src;

      // Animate out → change → animate in
      gsap.to(mainImg, {
        opacity: 0, scale: 0.97, duration: 0.2, ease: 'power2.in',
        onComplete() {
          mainImg.src = src;
          gsap.to(mainImg, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
        },
      });

      thumbs.forEach(t => t.classList.remove('events__thumb--active'));
      thumb.classList.add('events__thumb--active');
    });
  });
})();

/* ══════════════════════════════════════════════════════════════
   8. CTA SECTION — background shift on scroll
   ══════════════════════════════════════════════════════════════ */
(function initCTAParallax() {
  gsap.to('.cta', {
    backgroundPosition: '100% 50%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.cta',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    },
  });
})();

/* ══════════════════════════════════════════════════════════════
   9. MICRO-INTERACTIONS
   ══════════════════════════════════════════════════════════════ */
(function initMicroInteractions() {
  // Button magnetic-ish hover (subtle)
  qa('.btn').forEach(btn => {
    btn.addEventListener('mouseenter', () =>
      gsap.to(btn, { scale: 1.04, duration: 0.2, ease: 'power2.out' })
    );
    btn.addEventListener('mouseleave', () =>
      gsap.to(btn, { scale: 1, duration: 0.25, ease: 'power2.out' })
    );
  });

  // Contact items stagger
  ScrollTrigger.create({
    trigger: '.contact__list',
    start: 'top 85%',
    once: true,
    onEnter() {
      gsap.from('.contact__item', {
        opacity: 0, x: -20,
        duration: 0.5,
        ease: 'power2.out',
        stagger: 0.12,
      });
    },
  });
})();

/* ══════════════════════════════════════════════════════════════
   10. FOOTER — year
   ══════════════════════════════════════════════════════════════ */
(function initFooter() {
  const el = q('#footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ══════════════════════════════════════════════════════════════
   11. SMOOTH ANCHOR SCROLLING (offset pelo header fixo)
   ══════════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  function getHeaderH() {
    return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
  }

  function scrollToTarget(targetId) {
    if (targetId === '#' || !targetId) return;
    const target = document.querySelector(targetId);
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderH() - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  qa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const targetId = link.getAttribute('href');
      e.preventDefault();
      scrollToTarget(targetId);
    });
  });
})();
