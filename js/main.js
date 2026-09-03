// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '200px 0px -10% 0px' });

  revealEls.forEach(el => observer.observe(el));

  // Fallback safety net: a fast wheel jump, Page Down, scrollbar drag, or
  // anchor-jump can skip past an element between observer frames and leave
  // it stuck at opacity 0. Sweep visible elements directly on scroll/resize.
  let ticking = false;
  const sweep = () => {
    ticking = false;
    const vh = window.innerHeight;
    revealEls.forEach(el => {
      if (el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        el.classList.add('is-visible');
        observer.unobserve(el);
      }
    });
  };
  const requestSweep = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(sweep); }
  };
  window.addEventListener('scroll', requestSweep, { passive: true });
  window.addEventListener('resize', requestSweep);
  window.addEventListener('hashchange', requestSweep);
  requestSweep();
} else {
  revealEls.forEach(el => el.classList.add('is-visible'));
}

// Hero gradient blob follows the pointer (desktop with a real mouse only)
const hero = document.getElementById('hero');
const blobPointer = document.getElementById('blobPointer');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

if (hero && blobPointer && hasFinePointer && !prefersReducedMotion) {
  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  let raf = null;

  const animate = () => {
    curX += (targetX - curX) / 14;
    curY += (targetY - curY) / 14;
    blobPointer.style.transform = `translate(${curX}px, ${curY}px)`;
    raf = requestAnimationFrame(animate);
  };

  hero.addEventListener('mouseenter', () => {
    if (!raf) raf = requestAnimationFrame(animate);
  });
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    targetX = e.clientX - rect.left - rect.width * 0.5;
    targetY = e.clientY - rect.top - rect.height * 0.5;
  });
  hero.addEventListener('mouseleave', () => {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    targetX = 0; targetY = 0; curX = 0; curY = 0;
    blobPointer.style.transform = 'translate(0px, 0px)';
  });
}

// Scroll-linked parallax: hero content/background lag behind scroll, and
// every section's content drifts gently as it passes through the viewport
// (a subtle depth cue at each section transition).
if (!prefersReducedMotion) {
  const heroInner = document.querySelector('.hero-inner');
  const heroBlobs = hero ? hero.querySelector('.gradient-blobs') : null;
  const sectionInners = Array.from(document.querySelectorAll('.section-inner'));

  let parallaxTicking = false;
  const updateParallax = () => {
    parallaxTicking = false;
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    if (heroInner && hero) {
      const heroHeight = hero.offsetHeight;
      if (scrollY < heroHeight * 1.3) {
        heroInner.style.transform = `translateY(${scrollY * 0.12}px)`;
        if (heroBlobs) heroBlobs.style.transform = `translateY(${scrollY * 0.22}px)`;
      }
    }

    sectionInners.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -300 || rect.top > vh + 300) return;
      const centerOffset = (rect.top + rect.height / 2) - vh / 2;
      const y = Math.max(-16, Math.min(16, centerOffset * -0.035));
      el.style.transform = `translateY(${y}px)`;
    });
  };
  const requestParallax = () => {
    if (!parallaxTicking) { parallaxTicking = true; requestAnimationFrame(updateParallax); }
  };
  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax);
  requestParallax();
}
