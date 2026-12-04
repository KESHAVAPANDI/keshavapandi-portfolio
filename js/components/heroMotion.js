/**
 * HERO MOTION — combined entrance + scroll curtain
 * 1. CoMinVi: inset hairline frame expands to full-bleed (CSS animation)
 * 2. Lassie: hero pins while the next section slides over it; the hero
 *    content scrolls away 1:1 underneath the header
 * 7. United Carriers: rings from centre + circular clip reveal + headline
 *    wipe (gradient copy resolving to solid white)
 *
 * Safe defaults: every hidden state requires .hero-armed on the section,
 * so if this file fails to load the plain hero simply shows. The typewriter
 * is gated on the `hero:entered` event (see main.js) with its own fallback.
 */
(function () {
  var section = document.querySelector('.hero-motion');
  if (!section) return;

  var root = document.documentElement;
  var content = section.querySelector('.hero-scroll-content');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var deepLink = (window.scrollY || 0) > 50;

  /* --- Entrance --- */
  var entered = false;
  function markEntered() {
    if (entered) return;
    entered = true;
    section.classList.add('hero-entered');
    window.__heroEntered = true;
    // The role line is visible by now; start the typewriter.
    setTimeout(function () {
      window.dispatchEvent(new CustomEvent('hero:entered'));
    }, 2000);
  }

  if (reduceMotion || deepLink) {
    // Show the hero at once; the typewriter can start right away.
    root.classList.remove('hero-animating');
    window.__heroEntered = true;
    setTimeout(function () {
      window.dispatchEvent(new CustomEvent('hero:entered'));
    }, 0);
  } else {
    section.classList.add('hero-armed');
    requestAnimationFrame(function () {
      requestAnimationFrame(markEntered);
    });
    setTimeout(markEntered, 800); // safety net
  }

  /* --- Scroll curtain --- */
  var curtain = false;
  var heroHeight = 0;

  function measure() {
    var wide = window.matchMedia('(min-width: 993px)').matches;
    var tall = window.innerHeight >= 700;
    heroHeight = section.offsetHeight;
    var fits = heroHeight <= window.innerHeight + 24;
    curtain = wide && tall && fits && !reduceMotion;
    root.classList.toggle('hero-curtain', curtain);
    if (!curtain) {
      section.classList.remove('hero-passed');
      if (content) content.style.transform = '';
    } else {
      applyScroll();
    }
  }

  var ticking = false;
  function applyScroll() {
    var y = window.scrollY || 0;
    if (content) {
      var t = Math.min(y, heroHeight);
      content.style.transform = t > 0 ? 'translate3d(0,' + (-t) + 'px,0)' : '';
    }
    section.classList.toggle('hero-passed', y >= heroHeight && heroHeight > 0);
  }

  function onScroll() {
    if (!curtain || ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      applyScroll();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(measure, 150);
  });

  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measure);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', measure);
  } else {
    measure();
  }
})();
