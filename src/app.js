/* ============================================
   iTVT - JavaScript
   Source file; build with: node scripts/build.mjs
   ============================================ */

(function () {
  'use strict';

  const qs = (selector, ctx = document) => ctx.querySelector(selector);
  const qsa = (selector, ctx = document) => ctx.querySelectorAll(selector);
  const onLoad = (fn) => (document.readyState === 'complete' ? fn() : window.addEventListener('load', fn, { once: true }));

  const HASH_ALIASES = {
    start: 'hero',
    kanaly: 'channels',
    platforma: 'core',
    aplikacje: 'apps',
    wspolpraca: 'partnerships',
    partnerzy: 'partners',
    zespol: 'team',
    wsparcie: 'support',
    sociale: 'social'
  };

  // --- Preloader ---
  (function preloader() {
    const el = qs('#preloader');
    if (!el) return;
    let done = false;
    const hide = () => {
      if (done) return;
      done = true;
      el.classList.add('hidden');
      el.addEventListener('transitionend', () => el.remove(), { once: true });
    };
    onLoad(hide);
    setTimeout(hide, 4000);
  })();

  // --- Info Banner ---
  (function infoBanner() {
    const banner = qs('#infoBanner');
    if (!banner || localStorage.getItem('itvt_banner_closed')) return;

    const close = () => {
      banner.classList.remove('visible');
      localStorage.setItem('itvt_banner_closed', '1');
    };

    qs('#infoBannerClose')?.addEventListener('click', close);
    qs('#infoBannerAccept')?.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && banner.classList.contains('visible')) close();
    });
    onLoad(() => setTimeout(() => banner.classList.add('visible'), 800));
  })();

  // --- Typing Effect ---
  (function typing() {
    const el = qs('.typing-text');
    if (!el) return;
    const text = el.textContent.trim();
    const speed = 60;
    let index = 0;
    let last = 0;
    el.textContent = '';

    const step = (time) => {
      if (time - last >= speed) {
        el.textContent = text.slice(0, ++index);
        last = time;
      }
      if (index < text.length) requestAnimationFrame(step);
    };
    onLoad(() => requestAnimationFrame(step));
  })();

  // --- Navbar scroll behavior ---
  (function navbarScroll() {
    const navbar = qs('#navbar');
    if (!navbar) return;
    let lastScroll = 0;
    let ticking = false;

    const update = () => {
      const current = window.scrollY;
      const scrollingDown = current > lastScroll && current > 80;
      navbar.classList.toggle('hidden-nav', scrollingDown && current > window.innerHeight * 0.8 && !qs('#navMenu.active'));
      lastScroll = current;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
  })();

  // --- Mobile nav toggle ---
  (function mobileNav() {
    const toggle = qs('#navToggle');
    const menu = qs('#navMenu');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
      toggle.classList.toggle('active', open);
      menu.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(!menu.classList.contains('active')));
    menu.addEventListener('click', (e) => { if (e.target.closest('.nav-link')) setOpen(false); });
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  })();

  // --- Scroll spy & animation control ---
  (function sectionObserver() {
    const sections = qsa('section[id]');
    if (!sections.length || !('IntersectionObserver' in window)) return;
    const links = new Map([...qsa('.nav-link')].map((link) => [link.getAttribute('href'), link]));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.remove('active'));
        links.get('#' + entry.target.id)?.classList.add('active');
      });
    }, { rootMargin: '-40% 0px -50% 0px' });

    const animationObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('in-view', entry.isIntersecting));
    }, { rootMargin: '100px 0px' });

    sections.forEach((section) => {
      observer.observe(section);
      animationObserver.observe(section);
    });
  })();

  // --- iVOD live thumbnail ---
  (function liveThumbnail() {
    const img = qs('#playerThumb');
    if (!img) return;
    const show = () => img.classList.add('loaded');
    const refresh = async () => {
      try {
        const res = await fetch('https://api.itvt.xyz/api/vod');
        const { items } = await res.json();
        const latest = items.find((item) => item.thumbnail);
        if (latest) img.src = 'https://vod.itvt.xyz' + latest.thumbnail;
      } catch (e) { /* the static thumbnail stays */ }
    };

    img.addEventListener('load', show);
    if (img.complete && img.naturalWidth) show();
    onLoad(refresh);
  })();

  // --- Back to top ---
  (function backToTop() {
    const button = qs('#backToTop');
    if (!button) return;
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        button.classList.toggle('visible', window.scrollY > window.innerHeight);
        ticking = false;
      });
    }, { passive: true });
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  })();

  // --- Section reveal ---
  (function reveal() {
    const items = qsa('.section-header, .card, .ivod-card, .panel, .cta-box, .social-category');
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    items.forEach((item) => {
      item.classList.add('reveal');
      observer.observe(item);
    });
  })();

  // --- Team modal ---
  (function teamModal() {
    const modal = qs('#teamModal');
    if (!modal) return;
    const close = () => modal.classList.remove('active');

    qsa('.social-icon').forEach((icon) => {
      icon.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
      });
    });
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  })();

  // --- Hash aliases ---
  (function hashAliases() {
    const resolve = () => {
      const alias = HASH_ALIASES[location.hash.slice(1)];
      if (alias) qs('#' + alias)?.scrollIntoView();
    };
    window.addEventListener('hashchange', resolve);
    onLoad(resolve);
  })();
})();
