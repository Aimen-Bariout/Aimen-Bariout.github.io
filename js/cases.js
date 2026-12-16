// ============================================================
//  Case studies : le visuel reste collé (sticky CSS) pendant que
//  le texte défile ; l'image se rapproche doucement et le cadre
//  se révèle. Le sticky vient du CSS — plus fiable que le pin JS.
// ============================================================

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

function init() {
  if (!gsap || !ScrollTrigger || REDUCED) return;
  const isNarrow = window.matchMedia('(max-width: 900px)').matches;

  gsap.utils.toArray('.case').forEach((caseEl) => {
    const img = caseEl.querySelector('.case-visual img');
    const visual = caseEl.querySelector('.case-visual');
    const index = caseEl.querySelector('.case-index');

    // Le visuel se dévoile : léger zoom arrière + montée pendant la traversée.
    if (visual) {
      gsap.fromTo(visual,
        { autoAlpha: 0, y: 40, scale: 0.96 },
        {
          autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: caseEl, start: 'top 75%', once: true },
        }
      );
    }

    // Zoom lent scrubbé sur l'image tant que la case occupe l'écran.
    if (img && !isNarrow) {
      gsap.fromTo(img,
        { scale: 1.02 },
        {
          scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: caseEl, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
    }

    if (index) {
      gsap.fromTo(index,
        { autoAlpha: 0, x: -14 },
        {
          autoAlpha: 1, x: 0, duration: 0.7, ease: 'power2.out',
          scrollTrigger: { trigger: caseEl, start: 'top 70%', once: true },
        }
      );
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
