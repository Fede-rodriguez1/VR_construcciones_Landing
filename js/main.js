/* ============================================
   VR CONSTRUCCIONES - Main JS
   Animations, interactions, smooth scroll
   ============================================ */

// --- Motion setup ---
// Animations need GSAP + ScrollTrigger and are skipped when the user prefers
// reduced motion. Without them, .no-anim shows every element in its final state.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasAnimLibs = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const animate = hasAnimLibs && !prefersReducedMotion;

if (animate) {
  gsap.registerPlugin(ScrollTrigger);
} else {
  document.documentElement.classList.add('no-anim');
}

// --- Lenis Smooth Scroll ---
let lenis = null;

if (animate && typeof Lenis !== 'undefined') {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  // GSAP's ticker drives Lenis, so there is a single animation loop
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0, { duration: 2 });
  } else {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
}

// --- Text wipe ---
// Texts appear with a left-to-right sweep (same language as the logo's R).
// The clip is removed at the end so focus outlines and descenders aren't cut.
const WIPE_FROM = { clipPath: 'inset(-15% 100% -15% 0%)', x: -16, opacity: 0 };
const WIPE_TO = {
  clipPath: 'inset(-15% -5% -15% 0%)',
  x: 0,
  opacity: 1,
  ease: 'power3.inOut',
  onComplete() {
    // Inline "none" beats any hidden starting clip set in CSS
    this.targets().forEach((el) => { el.style.clipPath = 'none'; });
  },
};

// --- Loader ---
function initLoader() {
  const loader = document.querySelector('.loader');
  if (!loader) {
    initAnimations();
    return;
  }

  // The intro plays once per visit; later visits to the home skip it
  let seenLoader = false;
  try {
    seenLoader = sessionStorage.getItem('vr-loader-seen') === '1';
    sessionStorage.setItem('vr-loader-seen', '1');
  } catch (e) {}

  if (seenLoader) {
    loader.classList.add('is-hidden');
    initAnimations();
    initHeroAnimation();
    return;
  }

  const logo = loader.querySelector('.loader__logo');
  const barInner = loader.querySelector('.loader__bar-inner');
  const counter = loader.querySelector('.loader__counter');
  const wipe = loader.querySelector('.loader__wipe');
  const markFoot = loader.querySelector('.loader__mark-foot');
  const word = loader.querySelector('.loader__word');

  // The hero starts animating while the loader fades out, so the headline
  // is on screen sooner (it is what Google times as the main content)
  let heroStarted = false;
  const startHero = () => {
    if (heroStarted) return;
    heroStarted = true;
    initHeroAnimation();
  };

  const tl = gsap.timeline({
    onComplete: () => {
      loader.classList.add('is-hidden');
      document.body.style.overflow = '';
      initAnimations();
      startHero();
    }
  });

  document.body.style.overflow = 'hidden';

  // The R is built while the bar fills: the body sweeps in, the foot drops,
  // then the name appears under it
  if (markFoot) gsap.set(markFoot, { y: -30, opacity: 0 });
  if (word) gsap.set(word, { y: 12, opacity: 0 });

  tl.to(logo, {
    opacity: 1,
    y: 0,
    duration: 0.4,
    ease: 'power3.out'
  })
  .to(counter, {
    opacity: 1,
    duration: 0.3,
    ease: 'power2.out'
  }, '-=0.2')
  .addLabel('load', '-=0.15')
  .to(barInner, {
    width: '100%',
    duration: 1.1,
    ease: 'power2.inOut',
    onUpdate: function() {
      const progress = Math.round(this.progress() * 100);
      counter.textContent = progress + '%';
    }
  }, 'load');

  if (wipe) {
    tl.to(wipe, { attr: { width: 80 }, duration: 0.6, ease: 'power2.inOut' }, 'load');
  }
  if (markFoot) {
    tl.to(markFoot, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 'load+=0.5');
  }
  if (word) {
    tl.to(word, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 'load+=0.65');
  }

  tl.to([logo, counter, barInner.parentElement], {
    opacity: 0,
    y: -20,
    duration: 0.4,
    stagger: 0.04,
    ease: 'power2.in'
  }, 'load+=1.25');

  // Fade the overlay itself so the hero shows through as it starts
  tl.call(startHero, null, 'load+=1.35');
  tl.to(loader, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 'load+=1.35');
}

// --- Hero Animation ---
function initHeroAnimation() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const bgImage = hero.querySelector('.hero__bg-image');
  const label = hero.querySelector('.hero__label');
  const lineInners = hero.querySelectorAll('.hero__title .line-inner');
  const description = hero.querySelector('.hero__description');
  const scroll = hero.querySelector('.hero__scroll');

  const tl = gsap.timeline();

  if (bgImage) {
    tl.to(bgImage, {
      scale: 1,
      duration: 1.8,
      ease: 'power3.out'
    }, 0);
  }

  if (label) {
    tl.fromTo(label, WIPE_FROM, { ...WIPE_TO, duration: 0.8 }, 0.2);
  }

  if (lineInners.length) {
    tl.fromTo(lineInners, WIPE_FROM, { ...WIPE_TO, duration: 1, stagger: 0.12 }, 0.3);
  }

  if (description) {
    tl.fromTo(description, WIPE_FROM, { ...WIPE_TO, duration: 0.9 }, 0.6);
  }

  if (scroll) {
    tl.fromTo(scroll,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, ease: 'power2.out' },
      1.5
    );
  }
}

// --- Scroll Reveal Animations ---
function initAnimations() {
  // Reveal elements on scroll
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => el.classList.add('is-visible'),
      once: true
    });
  });

  // Reveal lines
  const revealLines = document.querySelectorAll('.reveal-line');
  revealLines.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => el.classList.add('is-visible'),
      once: true
    });
  });

  // Image reveals
  const imgReveals = document.querySelectorAll('.img-reveal');
  imgReveals.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      onEnter: () => el.classList.add('is-visible'),
      once: true
    });
  });

  // Parallax images
  const parallaxImgs = document.querySelectorAll('.parallax-img img');
  parallaxImgs.forEach((img) => {
    gsap.to(img, {
      y: '10%',
      ease: 'none',
      scrollTrigger: {
        trigger: img.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      }
    });
  });

  // Text split animations for large headings
  const animatedHeadings = document.querySelectorAll('[data-animate="heading"]');
  animatedHeadings.forEach((heading) => {
    const lines = heading.querySelectorAll('.line-inner');
    if (lines.length) {
      gsap.fromTo(lines, WIPE_FROM,
        {
          ...WIPE_TO,
          duration: 1.1,
          stagger: 0.12,
          scrollTrigger: {
            trigger: heading,
            start: 'top 80%',
            once: true
          }
        }
      );
    }
  });

  // Stagger children
  const staggerGroups = document.querySelectorAll('[data-animate="stagger"]');
  staggerGroups.forEach((group) => {
    const children = group.children;
    gsap.fromTo(children, WIPE_FROM,
      {
        ...WIPE_TO,
        duration: 0.9,
        stagger: 0.1,
        scrollTrigger: {
          trigger: group,
          start: 'top 80%',
          once: true
        }
      }
    );
  });

  // Counter animation for stats
  const statNumbers = document.querySelectorAll('[data-count]');
  statNumbers.forEach((el) => {
    const target = parseInt(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(el,
          { innerText: 0 },
          {
            innerText: target,
            duration: 2,
            ease: 'power2.out',
            snap: { innerText: 1 },
            onUpdate: function() {
              el.textContent = prefix + Math.round(gsap.getProperty(el, 'innerText')) + suffix;
            }
          }
        );
      }
    });
  });
}

// --- Navigation ---
function initNavigation() {
  const nav = document.querySelector('.nav');
  const menuBtn = document.querySelector('.nav__menu-btn');
  const menuOverlay = document.querySelector('.menu-overlay');
  const menuLinks = document.querySelectorAll('.menu-overlay__link');
  const menuInfo = document.querySelector('.menu-overlay__info');

  if (!nav) return;

  // Scroll behavior
  // iPhone only: iOS ≤18 Safari colors the status bar from theme-color,
  // keep it in step with the header (dark over the hero, beige scrolled)
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const themeMeta = isIOS ? document.querySelector('meta[name="theme-color"]') : null;
  const onLight = nav.classList.contains('nav--on-light');

  // iOS 26 Safari ignores theme-color and tints from a fixed strip at the
  // top (see .ios-tint in the CSS); it caches the color, so force a resample
  let tintStrip = null;
  let tintColor = '';
  if (isIOS) {
    tintStrip = document.createElement('div');
    tintStrip.className = 'ios-tint';
    tintStrip.setAttribute('aria-hidden', 'true');
    document.body.prepend(tintStrip);
  }
  const setTint = (color) => {
    if (themeMeta) themeMeta.content = color;
    if (!tintStrip || color === tintColor) return;
    tintColor = color;
    document.documentElement.style.setProperty('--ios-tint', color);
    const root = document.documentElement;
    root.setAttribute('data-ios-tint-refresh', '');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.removeAttribute('data-ios-tint-refresh');
    }));
  };

  const updateNavState = () => {
    const scrolled = window.scrollY > 100;
    nav.classList.toggle('nav--scrolled', scrolled);
    if (isIOS && !nav.classList.contains('menu-open')) {
      setTint(scrolled || onLight ? '#F5F2EC' : '#111111');
    }
  };
  window.addEventListener('pageshow', () => { tintColor = ''; updateNavState(); });
  window.addEventListener('scroll', updateNavState, { passive: true });
  updateNavState();

  // Menu toggle
  if (menuBtn && menuOverlay) {
    menuBtn.setAttribute('aria-expanded', 'false');

    menuBtn.addEventListener('click', () => {
      if (menuOverlay.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close on link click
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close with Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });

    function openMenu() {
      nav.classList.add('menu-open');
      if (isIOS) setTint('#111111');
      menuOverlay.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Cerrar menú');
      if (lenis) lenis.stop();
      if (!animate) return;

      // Animate links
      gsap.fromTo(menuLinks,
        { ...WIPE_FROM, y: 0 },
        { ...WIPE_TO, y: 0, duration: 0.7, stagger: 0.06, delay: 0.2 }
      );

      // Animate info
      if (menuInfo) {
        gsap.fromTo(menuInfo,
          { ...WIPE_FROM, y: 0 },
          { ...WIPE_TO, y: 0, duration: 0.7, delay: 0.5 }
        );
      }
    }

    function closeMenu() {
      nav.classList.remove('menu-open');
      updateNavState();
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Abrir menú');

      if (!animate) {
        menuOverlay.classList.remove('is-open');
        return;
      }

      gsap.to(menuLinks, {
        opacity: 0,
        y: -20,
        duration: 0.3,
        stagger: 0.03,
        ease: 'power2.in',
        onComplete: () => {
          menuOverlay.classList.remove('is-open');
          if (lenis) lenis.start();
        }
      });

      if (menuInfo) {
        gsap.to(menuInfo, {
          opacity: 0,
          y: -10,
          duration: 0.3,
          ease: 'power2.in'
        });
      }
    }
  }
}

// --- Project Carousel ---
function initCarousel() {
  const carousels = document.querySelectorAll('.carousel');

  carousels.forEach(carousel => {
    const track = carousel.querySelector('.carousel__track');
    const slides = carousel.querySelectorAll('.carousel__slide');
    const prevBtn = carousel.querySelector('.carousel__btn--prev');
    const nextBtn = carousel.querySelector('.carousel__btn--next');
    const counter = carousel.querySelector('.carousel__counter');

    if (!track || slides.length === 0) return;

    if (counter) counter.setAttribute('aria-live', 'polite');

    let currentIndex = 0;
    const totalSlides = slides.length;
    const isHalf = slides[0].classList.contains('carousel__slide--half');

    function updateCarousel() {
      if (isHalf) {
        const slideWidth = slides[0].offsetWidth;
        track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
      } else {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
      }

      if (counter) {
        counter.textContent = `${currentIndex + 1} / ${totalSlides}`;
      }
    }

    function goPrev() {
      currentIndex = currentIndex > 0 ? currentIndex - 1 : totalSlides - 1;
      updateCarousel();
    }

    function goNext() {
      currentIndex = currentIndex < totalSlides - 1 ? currentIndex + 1 : 0;
      updateCarousel();
    }

    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);

    // Arrow keys while focus is inside the carousel
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    });

    // Slide width changes with the viewport (resize, rotation)
    window.addEventListener('resize', updateCarousel);

    // Touch/swipe support
    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goNext();
        } else {
          goPrev();
        }
      }
      isDragging = false;
    }, { passive: true });

    updateCarousel();
  });
}

// --- Accordion ---
function initAccordion() {
  const items = document.querySelectorAll('.accordion__item');

  items.forEach(item => {
    const header = item.querySelector('.accordion__header');
    const body = item.querySelector('.accordion__body');

    if (!header || !body) return;

    header.setAttribute('aria-expanded', 'false');

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all others
      items.forEach(other => {
        if (other !== item) {
          other.classList.remove('is-open');
          const otherBody = other.querySelector('.accordion__body');
          if (otherBody) otherBody.style.maxHeight = '0';
          const otherHeader = other.querySelector('.accordion__header');
          if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
        }
      });

      if (isOpen) {
        item.classList.remove('is-open');
        body.style.maxHeight = '0';
        header.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('is-open');
        body.style.maxHeight = body.scrollHeight + 'px';
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// --- Contact Form ---
// Sends the form as a pre-written WhatsApp message to the company number
function initContactForm() {
  const form = document.querySelector('.form');
  if (!form) return;

  const number = form.dataset.whatsapp;
  const field = (name) => {
    const el = form.elements[name];
    if (!el) return '';
    if (el.tagName === 'SELECT') return el.value ? el.options[el.selectedIndex].text : '';
    return el.value.trim();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!number) return;

    const lines = [
      'Hola VR Construcciones, les escribo desde la web.',
      '',
      `Nombre: ${field('name')}`,
      `Email: ${field('email')}`,
      field('company') ? `Empresa: ${field('company')}` : null,
      `Tipo de proyecto: ${field('project-type')}`,
      '',
      field('message'),
    ].filter((line) => line !== null);

    const url = `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });
}

// --- Back to Top ---
function initBackToTop() {
  const backTopBtn = document.querySelector('.footer__back-top');
  if (!backTopBtn) return;

  backTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTop();
  });
}

// --- Project Gallery Lightbox ---
// Full-screen viewer with arrows, keyboard, swipe and a strip of thumbnails.
// The page shows the first photos; "Ver galería completa" opens the viewer,
// which also plays the drone videos (gallery items with data-video).
function initLightbox() {
  const dialog = document.querySelector('.lightbox');
  const items = [...document.querySelectorAll('.gallery__item')];
  if (!dialog || !items.length || typeof dialog.showModal !== 'function') return;

  const img = dialog.querySelector('.lightbox__img');
  // Gallery videos play in a <video> that takes the photo's place
  let vid = dialog.querySelector('.lightbox__video');
  if (!vid && items.some((item) => item.hasAttribute('data-video'))) {
    vid = document.createElement('video');
    vid.className = 'lightbox__video';
    vid.controls = true;
    vid.muted = true; // the drone clips have no sound; muted lets them start on their own
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = 'none';
    vid.hidden = true;
    img.after(vid);
  }
  // While a video loads, the VR mark fills up instead of the browser's spinner
  // (the native controls, which carry that spinner, show once it plays)
  let loader = null;
  if (vid) {
    loader = document.createElement('div');
    loader.className = 'lightbox__loader';
    loader.hidden = true;
    loader.setAttribute('aria-hidden', 'true');
    const mark = '<svg viewBox="122.97 96.67 247.18 205.50" fill="currentColor"><path transform="matrix(1,0,0,-1,369.6153,165.57732)" d="M0 0C0-30.006-19.2-55.542-45.969-64.98L-237.557-134.979C-241.974-136.593-246.65-133.322-246.65-128.62V-74.417C-246.65-71.592-244.896-69.064-242.249-68.075L-132.316-27.013-130.244-26.241-66.943-2.586C-66.266-2.302-65.684-1.828-65.278-1.219-65.169-1.083-65.088-.921-65.007-.758-64.764-.257-64.614 .311-64.614 .907-64.614 2.451-65.535 3.778-66.862 4.374-67.336 4.59-67.864 4.712-68.419 4.712H-239.88C-243.619 4.712-246.65 7.743-246.65 11.482V62.136C-246.65 65.876-243.619 68.907-239.88 68.907H-68.907C-30.994 68.907-.243 38.292-.013 .433-.013 .284 0 .149 0 0"/><path transform="matrix(1,0,0,-1,368.0361,298.90144)" d="M0 0C-1.218-1.368-2.911-2.072-4.604-2.072H-76.488C-77.936-2.072-79.324-1.492-80.341-.462L-107.479 27.09-42.161 50.958 .04 8.151C2.085 5.877 2.112 2.37 0 0"/></svg>';
    loader.innerHTML = `<span class="lightbox__loader-mark"><span class="lightbox__loader-base">${mark}</span><span class="lightbox__loader-fill">${mark}</span></span>`;
    vid.after(loader);
    const loading = (on) => {
      loader.hidden = !on || vid.hidden;
      vid.controls = !on;
    };
    vid.addEventListener('loadstart', () => { if (vid.getAttribute('src')) loading(true); });
    vid.addEventListener('waiting', () => loading(true));
    vid.addEventListener('playing', () => loading(false));
    vid.addEventListener('error', () => loading(false));
  }
  let media = img; // what is on screen: the photo or the video
  const counter = dialog.querySelector('.lightbox__counter');
  const strip = dialog.querySelector('.lightbox__thumbs');
  const moreBtn = document.querySelector('.gallery__more-btn');
  let current = 0;
  let opener = null;

  // Smallest file from each photo's srcset, for the thumbnails
  const smallSrc = (item) => {
    const pic = item.querySelector('img');
    const set = pic && pic.getAttribute('srcset');
    return set ? set.split(',')[0].trim().split(' ')[0] : item.getAttribute('href');
  };

  const thumbs = strip ? items.map((item, index) => {
    const pic = item.querySelector('img');
    const btn = document.createElement('button');
    btn.type = 'button';
    const isVideo = item.hasAttribute('data-video');
    btn.className = isVideo ? 'lightbox__thumb lightbox__thumb--video' : 'lightbox__thumb';
    btn.setAttribute('aria-label', `${isVideo ? 'Video' : 'Foto'} ${index + 1} de ${items.length}`);
    btn.innerHTML = `<img src="${smallSrc(item)}" alt="" loading="lazy">`;
    strip.appendChild(btn);
    return btn;
  }) : [];

  function preload(index) {
    const item = items[(index + items.length) % items.length];
    if (item.hasAttribute('data-video')) return;
    const next = new Image();
    next.src = item.getAttribute('href');
  }

  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    const pic = item.querySelector('img');
    const isVideo = item.hasAttribute('data-video');
    [img, vid].forEach((el) => {
      if (!el) return;
      el.style.transition = '';
      el.style.transform = '';
      el.style.opacity = '';
    });
    if (vid) {
      vid.pause();
      vid.hidden = !isVideo;
      loader.hidden = true;
    }
    img.hidden = isVideo;
    if (isVideo) {
      vid.poster = pic ? (pic.currentSrc || pic.src) : '';
      vid.src = item.getAttribute('href');
      vid.setAttribute('aria-label', pic ? pic.alt : 'Video');
      vid.play().catch(() => {});
      media = vid;
    } else {
      if (vid && vid.getAttribute('src')) {
        vid.removeAttribute('src');
        vid.load();
      }
      img.src = item.getAttribute('href');
      img.alt = pic ? pic.alt : '';
      media = img;
    }
    counter.textContent = `${current + 1} / ${items.length}`;
    thumbs.forEach((t, i) => t.classList.toggle('is-active', i === current));
    if (thumbs[current]) thumbs[current].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    preload(current + 1);
    preload(current - 1);
  }

  // Slide transition between photos: the current one leaves toward one side
  // and the next comes in from the other. dir: 1 = next, -1 = previous.
  let swapTimer = null;
  function go(index, dir) {
    if (!dir || prefersReducedMotion) {
      show(index);
      media.style.transition = '';
      media.style.transform = '';
      media.style.opacity = '';
      return;
    }
    clearTimeout(swapTimer);
    media.style.transition = 'transform 0.2s ease-in, opacity 0.2s ease-in';
    media.style.transform = `translateX(${-dir * 6}%)`;
    media.style.opacity = '0';
    swapTimer = setTimeout(() => {
      show(index);
      media.style.transition = 'none';
      media.style.transform = `translateX(${dir * 6}%)`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        media.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease-out';
        media.style.transform = '';
        media.style.opacity = '';
      }));
    }, 200);
  }

  function open(index, from) {
    opener = from || null;
    dialog.showModal();
    img.style.transition = '';
    img.style.transform = '';
    img.style.opacity = '';
    show(index);
    if (lenis) lenis.stop();
  }

  items.forEach((item, index) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      open(index, item);
    });
  });

  // Starts at the first photo that isn't shown on the page
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      const firstHidden = items.findIndex((item) => item.classList.contains('gallery__item--extra'));
      open(firstHidden > -1 ? firstHidden : 0, moreBtn);
    });
  }

  thumbs.forEach((t, index) => {
    t.addEventListener('click', () => {
      if (index !== current) go(index, index > current ? 1 : -1);
    });
  });

  dialog.querySelector('.lightbox__btn--close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox__btn--prev').addEventListener('click', () => go(current - 1, -1));
  dialog.querySelector('.lightbox__btn--next').addEventListener('click', () => go(current + 1, 1));

  // Click on the dark area (outside the photo and buttons) closes it
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.classList.contains('lightbox__stage')) dialog.close();
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(current - 1, -1);
    if (e.key === 'ArrowRight') go(current + 1, 1);
  });

  // Swipe on the photo (the thumbnail strip scrolls on its own)
  let startX = 0;
  const stage = dialog.querySelector('.lightbox__stage') || dialog;
  stage.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) go(diff > 0 ? current + 1 : current - 1, diff > 0 ? 1 : -1);
  }, { passive: true });

  // Two-finger horizontal swipe on trackpads. The photo follows the fingers;
  // past a threshold it changes, otherwise it springs back. After a change the
  // trackpad's inertia is ignored, but a new gesture (deltas growing again
  // after fading out) is accepted right away.
  let drag = 0;
  let locked = false;
  let lastAbs = 0;
  let endTimer = null;

  const settle = () => {
    locked = false;
    lastAbs = 0;
    if (drag !== 0) {
      drag = 0;
      media.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease-out';
      media.style.transform = '';
      media.style.opacity = '';
    }
  };

  dialog.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    if (e.target.closest('.lightbox__thumbs')) return; // the strip scrolls itself
    e.preventDefault();

    const abs = Math.abs(e.deltaX);
    clearTimeout(endTimer);
    endTimer = setTimeout(settle, 140);

    if (locked) {
      // inertia only fades out, so deltas rising again from a low value = new gesture
      const newGesture = lastAbs < 6 && abs > lastAbs + 1.5;
      lastAbs = abs;
      if (!newGesture) return;
      locked = false;
    }
    lastAbs = abs;

    drag += e.deltaX;
    if (!prefersReducedMotion) {
      media.style.transition = 'none';
      media.style.transform = `translateX(${-drag * 0.5}px)`;
      media.style.opacity = String(1 - Math.min(Math.abs(drag) / 600, 0.35));
    }

    if (Math.abs(drag) > 90) {
      const dir = drag > 0 ? 1 : -1;
      drag = 0;
      locked = true;
      go(current + dir, dir);
    }
  }, { passive: false });

  dialog.addEventListener('close', () => {
    if (vid) vid.pause();
    if (lenis) lenis.start();
    if (opener) opener.focus();
  });
}

// --- Works Slider (projects page) ---
function initWorksSlider() {
  const section = document.querySelector('.works');
  if (!section || typeof Swiper === 'undefined') return;

  const speed = prefersReducedMotion ? 300 : 1250;

  const bg = new Swiper(section.querySelector('.works__bg'), {
    speed,
    allowTouchMove: false,
  });

  const main = new Swiper(section.querySelector('.works__main'), {
    speed,
    rewind: true,
    grabCursor: true,
    keyboard: { enabled: true },
    // Two-finger horizontal swipe on trackpads changes project; vertical
    // scrolling is left alone so the page keeps scrolling normally
    mousewheel: {
      forceToAxis: true,
      thresholdDelta: 12,
      thresholdTime: 600,
    },
    effect: prefersReducedMotion ? 'fade' : 'creative',
    fadeEffect: { crossFade: true },
    creativeEffect: {
      prev: { shadow: true, translate: [0, 0, -500], opacity: 0 },
      next: { translate: ['100%', 0, 0], opacity: 1 },
    },
    navigation: {
      prevEl: section.querySelector('.works__btn--prev'),
      nextEl: section.querySelector('.works__btn--next'),
    },
    pagination: {
      el: section.querySelector('.works__bullets'),
      bulletClass: 'works__bullet',
      bulletActiveClass: 'is-active',
      bulletElement: 'button',
      clickable: true,
    },
    a11y: {
      prevSlideMessage: 'Proyecto anterior',
      nextSlideMessage: 'Proyecto siguiente',
      paginationBulletMessage: 'Ir al proyecto {{index}}',
    },
  });

  main.controller.control = bg;

  const current = section.querySelector('.works__counter-current');
  main.on('slideChange', () => {
    if (current) current.textContent = main.realIndex + 1;
  });

  section.classList.add('is-ready');
}

// --- WhatsApp button ---
// Hidden while the footer is visible, so it doesn't cover the footer content
function initWhatsAppButton() {
  const fab = document.querySelector('.wa-fab');
  const footer = document.querySelector('.footer');
  if (!fab || !footer || !('IntersectionObserver' in window)) return;

  new IntersectionObserver((entries) => {
    fab.classList.toggle('is-hidden', entries[0].isIntersecting);
  }).observe(footer);
}

// --- Hero Video ---
// Background videos only play when the user hasn't asked for reduced motion.
// A video with data-media (e.g. portrait only) plays just while that matches,
// and since it uses preload="none" it isn't downloaded otherwise.
function initHeroVideo() {
  document.querySelectorAll('.page-hero__bg-video, .hero__bg-video').forEach((video) => {
    const query = video.dataset.media ? window.matchMedia(video.dataset.media) : null;

    const update = () => {
      if (prefersReducedMotion || (query && !query.matches)) {
        video.pause();
        return;
      }
      // Some browsers block autoplay until the video is explicitly muted from script
      video.muted = true;
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    };

    if (prefersReducedMotion) video.removeAttribute('autoplay');
    update();
    if (query) query.addEventListener('change', update);
  });
}

// --- Page Hero Animation (for internal pages) ---
function initPageHero() {
  const pageHero = document.querySelector('.page-hero');
  if (!pageHero) return;

  const bgImage = pageHero.querySelector('.page-hero__bg-image');
  const label = pageHero.querySelector('.page-hero__label');
  const title = pageHero.querySelector('.page-hero__title');

  const tl = gsap.timeline({ delay: 0.5 });

  if (bgImage) {
    gsap.fromTo(bgImage,
      { scale: 1.15 },
      { scale: 1, duration: 1.8, ease: 'power3.out' }
    );
  }

  if (label) {
    tl.fromTo(label, WIPE_FROM, { ...WIPE_TO, duration: 0.8 }, 0);
  }

  if (title) {
    const lines = title.querySelectorAll('.line-inner');
    if (lines.length) {
      tl.fromTo(lines, WIPE_FROM, { ...WIPE_TO, duration: 1.1, stagger: 0.12 }, 0.2);
    } else {
      tl.fromTo(title, WIPE_FROM, { ...WIPE_TO, duration: 1 }, 0.2);
    }
  }
}

// --- Entrada a una obra desde el carrusel de Proyectos ---
// La tarjeta tocada toma el nombre "obra", el mismo que la portada de la página
// de la obra (CSS), y el navegador anima una hacia la otra. Cualquier otra
// navegación se saltea, así el resto de la web sigue cambiando de página como antes.
function initObraTransition() {
  if (!('onpageswap' in window)) return;
  const cards = document.querySelectorAll('.works__card');
  let fromCard = false;

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (prefersReducedMotion || e.defaultPrevented || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      cards.forEach((c) => { c.style.viewTransitionName = ''; });
      card.style.viewTransitionName = 'obra';
      fromCard = true;
    });
  });

  window.addEventListener('pageswap', (e) => {
    if (e.viewTransition && !fromCard) e.viewTransition.skipTransition();
  });

  // Volver con el botón atrás restaura la página tal cual: limpiar la marca
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    fromCard = false;
    cards.forEach((c) => { c.style.viewTransitionName = ''; });
  });
}

// --- Initialize Everything ---
document.addEventListener('DOMContentLoaded', () => {
  if (animate) {
    initLoader();
    initPageHero();
  }
  initNavigation();
  initCarousel();
  initAccordion();
  initContactForm();
  initBackToTop();
  initLightbox();
  initHeroVideo();
  initWhatsAppButton();
  initWorksSlider();
  initObraTransition();
});
