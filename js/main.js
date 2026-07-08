document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Loading screen ---------- */
  const loading = document.getElementById('loading');
  window.addEventListener('load', () => {
    setTimeout(() => loading.classList.add('hidden'), 400);
  });
  // fallback in case load already fired
  setTimeout(() => loading.classList.add('hidden'), 1800);

  /* ---------- Mobile hamburger ---------- */
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.querySelector('.main-nav');
  hamburger?.addEventListener('click', () => {
    mainNav.style.display = mainNav.style.display === 'flex' ? 'none' : 'flex';
  });

  /* ---------- Hero photo crossfade (every 4s) ---------- */
  const heroPhotos = document.querySelectorAll('.hero-photo');
  let heroIdx = 0;
  if (heroPhotos.length) {
    setInterval(() => {
      heroPhotos[heroIdx].classList.remove('active');
      heroIdx = (heroIdx + 1) % heroPhotos.length;
      heroPhotos[heroIdx].classList.add('active');
    }, 4000);
  }

  /* ---------- Random independent float timing for clouds/birds ---------- */
  document.querySelectorAll('.floaty').forEach(el => {
    const dur = 4 + Math.random() * 3;
    const delay = Math.random() * 3;
    el.style.animationDuration = dur + 's';
    el.style.animationDelay = delay + 's';
  });

  /* ---------- Truck follows down the town scene, flips on scroll direction change ---------- */
  const townScene = document.querySelector('.town-scene');
  const truckFollow = document.getElementById('truckFollow');
  if (townScene && truckFollow) {
    let lastY = window.scrollY;
    let flipped = false;

    const positionTruck = () => {
      const rect = townScene.getBoundingClientRect();
      const sceneHeight = townScene.offsetHeight;
      const viewportProgress = Math.min(Math.max(-rect.top, 0), sceneHeight - 100);
      truckFollow.style.transform = `translateY(${viewportProgress}px)`;
    };

    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      const goingUp = currentY < lastY;
      if (goingUp !== flipped) {
        flipped = goingUp;
        truckFollow.classList.toggle('flip', flipped);
        truckFollow.classList.add('spin');
        setTimeout(() => truckFollow.classList.remove('spin'), 600);
      }
      lastY = currentY;
      positionTruck();
    }, { passive: true });

    positionTruck();
  }

  /* ---------- Scroll reveal (rise-up sections + blog cards) ---------- */
  const revealTargets = document.querySelectorAll('.reveal-rise, .blog-card');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => io.observe(el));

  /* ---------- Stagger blog cards on reveal ---------- */
  document.querySelectorAll('.blog-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.12) + 's';
  });

  /* ---------- SERVICE carousel ---------- */
  const track = document.getElementById('carTrack');
  const prevBtn = document.querySelector('.car-prev');
  const nextBtn = document.querySelector('.car-next');
  if (track) {
    const getScrollStep = () => {
      const card = track.querySelector('.car-card');
      if (!card) return 344;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
      return card.offsetWidth + gap;
    };
    let autoTimer;

    const scrollByCard = (dir) => {
      track.scrollBy({ left: dir * getScrollStep(), behavior: 'smooth' });
    };
    prevBtn?.addEventListener('click', () => scrollByCard(-1));
    nextBtn?.addEventListener('click', () => scrollByCard(1));

    const startAuto = () => {
      autoTimer = setInterval(() => {
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 5) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollByCard(1);
        }
      }, 3000);
    };
    const stopAuto = () => clearInterval(autoTimer);

    startAuto();
    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    /* Whichever card is nearest the track's horizontal center gets the
       "featured" (enlarged) treatment, per spec: 中央にきた事業内容が大きく表示 */
    const cards = Array.from(track.querySelectorAll('.car-card'));
    const updateFeatured = () => {
      const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = null;
      let closestDist = Infinity;
      cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closest = card;
        }
      });
      cards.forEach(card => card.classList.toggle('featured', card === closest));
    };
    track.addEventListener('scroll', () => {
      window.clearTimeout(track._featuredTimer);
      track._featuredTimer = window.setTimeout(updateFeatured, 100);
    }, { passive: true });

    const centerThirdCard = () => {
      const card = cards[2];
      if (card) {
        const scrollTarget = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
        track.scrollLeft = scrollTarget;
        updateFeatured();
      }
    };

    window.addEventListener('load', centerThirdCard);
    window.addEventListener('resize', centerThirdCard);
    setTimeout(centerThirdCard, 100);
    setTimeout(centerThirdCard, 500);
    updateFeatured();
  }

  /* ---------- Video play button (placeholder) ---------- */
  document.querySelector('.video-play')?.addEventListener('click', (e) => {
    e.target.textContent = '❚❚';
  });

  /* ================================================================
     FLOOD PASS — additional animations only. Nothing above this
     line was changed; these blocks are purely additive.
     ================================================================ */

  /* Hero heading: once the entrance animation finishes, hand off to
     the infinite floating loop (keeps the two from fighting over
     the transform property). */
  const heroHeading = document.querySelector('.hero-heading');
  heroHeading?.addEventListener('animationend', function onHeroIn(e) {
    if (e.animationName === 'nmHeroIn') {
      heroHeading.classList.add('nm-floating');
    }
  });

  /* Extend scroll-reveal to more sections, reusing the existing
     .nm-reveal / .in-view CSS pattern already used elsewhere. */
  const extraReveal = document.querySelectorAll(
    '.service-section, .book-scene, .recruit-inner, .blog-copy, .footer-bottom, .town-scene, .sea-divider, .photo-band'
  );
  extraReveal.forEach(el => el.classList.add('nm-reveal'));
  const ioExtra = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  }, { threshold: 0.12 });
  extraReveal.forEach(el => ioExtra.observe(el));

  /* Gentle parallax drift on the two contained illustration scenes
     (book scene + footer map). Both have overflow:hidden and a
     1.06 base scale in CSS so the drift never reveals an edge. */
  const parallaxEls = [
    document.querySelector('.book-bg'),
    document.querySelector('.footer-map-bg')
  ].filter(Boolean);
  window.addEventListener('scroll', () => {
    parallaxEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const shift = Math.max(-24, Math.min(24, progress * -24));
      el.style.transform = `scale(1.06) translateY(${shift}px)`;
    });
  }, { passive: true });

  /* (3D tilt-on-hover removed — it was blanking out card content on hover) */

  /* Click ripple for the main CTA buttons, carousel arrows and bubbles. */
  document.querySelectorAll('.cta-btn, .car-arrow, .bubble').forEach(el => {
    el.addEventListener('click', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.6;
      const ripple = document.createElement('span');
      ripple.className = 'nm-ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

});
