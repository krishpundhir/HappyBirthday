/* ─────────────────────────────────────────────
   Birthday Wishes – Vanilla JS  (mirrors React/GSAP source)
   ───────────────────────────────────────────── */

gsap.registerPlugin(ScrollTrigger);

/* ── Utilities ── */
const isMobile = window.innerWidth < 768;
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

/* ═══════════════════════════════════════════
   1. STARFIELD BACKGROUND
   ═══════════════════════════════════════════ */
(function initStarfield() {
  const containerWidth = isMobile ? 1500 : 2500;

  const layerConfigs = isMobile
    ? [
        { size: 1, duration: 50,  depth: 100, starCount: 400, id: 'star-layer-1' },
        { size: 2, duration: 100, depth: 300, starCount: 150, id: 'star-layer-2' },
        { size: 3, duration: 150, depth: 600, starCount: 60,  id: 'star-layer-3' },
      ]
    : [
        { size: 1, duration: 50,  depth: 100, starCount: 700, id: 'star-layer-1' },
        { size: 2, duration: 100, depth: 300, starCount: 200, id: 'star-layer-2' },
        { size: 3, duration: 150, depth: 600, starCount: 100, id: 'star-layer-3' },
      ];

  const colors = ['#FFFFFF', '#FFE9C4', '#D4FBFF'];

  function generateBoxShadow(n) {
    const shadows = [];
    for (let i = 0; i < n; i++) {
      const x = Math.floor(Math.random() * containerWidth);
      const y = Math.floor(Math.random() * containerWidth);
      shadows.push(`${x}px ${y}px ${colors[i % colors.length]}`);
    }
    return shadows.join(', ');
  }

  layerConfigs.forEach((cfg, idx) => {
    const layer = document.getElementById(cfg.id);
    if (!layer) return;
    const shadow = generateBoxShadow(cfg.starCount);

    layer.style.cssText += `
      background: transparent;
      box-shadow: ${shadow};
      will-change: transform;
      animation: animStar ${cfg.duration}s linear infinite;
      transform: translateZ(-${cfg.depth}px) scale(${1 + cfg.depth / 1000});
      z-index: ${2 + idx};
    `;

    // duplicate layer for seamless loop
    const inner = document.createElement('div');
    inner.className = 'star-layer-inner';
    inner.style.top = `${containerWidth}px`;
    inner.style.width = `${cfg.size}px`;
    inner.style.height = `${cfg.size}px`;
    inner.style.boxShadow = shadow;
    layer.appendChild(inner);
  });
})();


/* ═══════════════════════════════════════════
   2. SHOOTING STARS
   ═══════════════════════════════════════════ */
(function initShootingStars() {
  const container = document.getElementById('shooting-stars-container');
  const count = isMobile ? 3 : 8;

  for (let i = 0; i < count; i++) {
    const delay = `${(Math.random() * 8).toFixed(2)}s`;
    const top   = `${(Math.random() * 60).toFixed(1)}%`;
    const left  = `${(Math.random() * 80 + 20).toFixed(1)}%`;

    const star = document.createElement('div');
    star.className = 'shooting-star';
    star.style.top = top;
    star.style.left = left;
    star.style.animationDelay = delay;

    const tail = document.createElement('div');
    tail.className = 'shooting-star-tail';
    tail.style.animationDelay = delay;
    star.appendChild(tail);

    container.appendChild(star);
  }
})();


/* ═══════════════════════════════════════════
   3. CUSTOM CURSOR (desktop only)
   ═══════════════════════════════════════════ */
(function initCursor() {
  if (isTouchDevice) return;

  const cursor = document.getElementById('custom-cursor');
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animate() {
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    cursor.style.transform = `translate(${cursorX - 12}px, ${cursorY - 12}px)`;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();


/* ═══════════════════════════════════════════
   4. HERO SECTION ANIMATIONS
   ═══════════════════════════════════════════ */
(function initHero() {
  const section   = document.getElementById('hero-section');
  const title     = document.getElementById('hero-title');
  const subtitle  = document.getElementById('hero-subtitle');
  const scrollHint = document.getElementById('scroll-hint');

  // Entrance animations
  gsap.fromTo(title,
    { opacity: 0, y: 60, scale: 0.9 },
    { opacity: 1, y: 0, scale: 1, duration: 1.5, ease: 'power3.out', delay: 0.3 }
  );
  gsap.fromTo(subtitle,
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.8 }
  );
  gsap.fromTo(scrollHint,
    { opacity: 0 },
    { opacity: 1, duration: 1, delay: 1.8 }
  );

  // Scroll-triggered fade out
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: '+=50%',
      scrub: true,
    }
  });

  tl.to(title,      { opacity: 0, y: -80, scale: 0.9, ease: 'none' })
    .to(subtitle,   { opacity: 0, y: -60, ease: 'none' }, 0)
    .to(scrollHint, { opacity: 0, ease: 'none' }, 0);
})();


/* ═══════════════════════════════════════════
   5. MESSAGE SECTIONS
   ═══════════════════════════════════════════ */
(function initMessages() {
  document.querySelectorAll('.message-section').forEach((section, index) => {
    const textEl = section.querySelector('.message-text');
    if (!textEl) return;

    // Split text into character spans (Array.from handles emoji/unicode correctly)
    const original = textEl.textContent || '';
    textEl.innerHTML = Array.from(original).map(char =>
      char === ' '
        ? '<span style="display:inline-block;width:0.3em;">&nbsp;</span>'
        : `<span class="char" style="display:inline-block;opacity:0;">${char}</span>`
    ).join('');

    const chars = textEl.querySelectorAll('.char');

    // Reveal animation
    const tlIn = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        end: 'top 20%',
        scrub: 1,
      }
    });
    tlIn.fromTo(chars,
      { opacity: 0, y: 50, rotateX: -90, filter: 'blur(10px)' },
      { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', stagger: 0.03, ease: 'power2.out' }
    );

    // Exit animation
    const tlOut = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 10%',
        end: 'bottom top',
        scrub: 1,
      }
    });
    tlOut.to(chars, {
      opacity: 0, y: -50, filter: 'blur(10px)',
      stagger: 0.02, ease: 'power2.in',
    });
  });
})();


/* ═══════════════════════════════════════════
   6. FINALE SECTION – CATCH THE STAR
   ═══════════════════════════════════════════ */
(function initFinale() {
  const section       = document.getElementById('finale-section');
  const fallingStar   = document.getElementById('falling-star');
  const particlesCont = document.getElementById('particles-container');
  const instruction   = document.getElementById('catch-instruction');
  const finalMessage  = document.getElementById('final-message');

  let caught = false;
  let fallingAnim = null;

  /* Build final dots */
  const dotColors = ['#FFE400','#FF6B6B','#4ECDC4','#FFFFFF','#FFE400'];
  const finalDots = document.getElementById('final-dots');
  dotColors.forEach((color, i) => {
    const dot = document.createElement('div');
    dot.className = 'final-dot';
    dot.style.background = color;
    dot.style.boxShadow = `0 0 10px ${color}`;
    dot.style.setProperty('--dur', `${2 + i * 0.5}s`);
    dot.style.animationDelay = `${i * 0.3}s`;
    finalDots.appendChild(dot);
  });

  /* Check if cursor/touch is close enough to the star */
  function checkCatch(clientX, clientY) {
    if (caught || !fallingStar) return;

    const rect = fallingStar.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const dist = Math.sqrt((clientX - cx) ** 2 + (clientY - cy) ** 2);

    if (dist < 60) {
      caught = true;
      triggerCatch(cx, cy);
    }
  }

  function triggerCatch(centerX, centerY) {
    // Kill falling animation
    if (fallingAnim) fallingAnim.kill();

    // Play chime
    const audio = new Audio('assets/chime.mp3');
    audio.volume = 0.6;
    audio.play().catch(() => {});

    // Burst particles
    const count = 60;
    const particleColors = ['#FFE400','#FF6B6B','#4ECDC4','#FFFFFF'];
    particlesCont.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const size  = Math.random() * 6 + 2;
      const color = particleColors[Math.floor(Math.random() * particleColors.length)];
      const tx    = (Math.random() - 0.5) * 400;
      const ty    = (Math.random() - 0.5) * 400;

      const p = document.createElement('div');
      p.style.cssText = `
        position: fixed;
        left: ${centerX}px;
        top: ${centerY}px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${color};
        box-shadow: 0 0 ${size * 2}px ${color};
        pointer-events: none;
        z-index: 100;
      `;
      particlesCont.appendChild(p);

      gsap.to(p, {
        x: tx, y: ty, opacity: 0, scale: 0,
        duration: 1 + Math.random() * 0.5,
        ease: 'power3.out',
      });
    }

    // Shrink star & hide instruction
    gsap.to(fallingStar, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.in',
      onComplete: () => { fallingStar.style.display = 'none'; }
    });
    if (instruction) instruction.style.display = 'none';

    // Show final message
    setTimeout(() => {
      finalMessage.style.display = 'block';
      gsap.fromTo(finalMessage,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 1.5, ease: 'elastic.out(1, 0.5)' }
      );
    }, 300);
  }

  /* Start falling animation when section enters viewport */
  ScrollTrigger.create({
    trigger: section,
    start: 'top 80%',
    once: true,
    onEnter: () => {
      if (!caught) {
        fallingAnim = gsap.fromTo(fallingStar,
          { y: '-100px', x: '0px', opacity: 1 },
          { y: '90vh', x: '150px', opacity: 0.5, duration: 8, ease: 'none', repeat: -1 }
        );
      }
    }
  });

  /* Listen for cursor / touch */
  window.addEventListener('mousemove', (e) => {
    if (!caught) checkCatch(e.clientX, e.clientY);
  });
  window.addEventListener('touchmove', (e) => {
    if (!caught && e.touches.length > 0)
      checkCatch(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  /* Also allow clicking the star directly */
  fallingStar.addEventListener('click', () => {
    if (!caught) {
      const rect = fallingStar.getBoundingClientRect();
      checkCatch(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  });
})();


/* ═══════════════════════════════════════════
   7. AMBIENT AUDIO (silent autoplay, no button)
   ═══════════════════════════════════════════ */
(function initAudio() {
  let audioStarted = false;

  function startAudio() {
    if (audioStarted) return;
    audioStarted = true;
    const ambient = new Audio('assets/ambient.mp3');
    ambient.loop   = true;
    ambient.volume = 0.3;
    ambient.play().catch(() => {});
  }

  const events = ['click', 'touchstart', 'scroll', 'keydown'];
  function onInteraction() {
    startAudio();
    events.forEach(ev => window.removeEventListener(ev, onInteraction));
  }
  events.forEach(ev => window.addEventListener(ev, onInteraction, { once: true }));
})();


/* ═══════════════════════════════════════════
   8. SCROLL → BOOST SHOOTING STARS
      (they're pure CSS; on fast scroll we
       temporarily speed them up via class)
   ═══════════════════════════════════════════ */
(function initScrollBoost() {
  let lastY = 0, timeoutId = null;
  window.addEventListener('scroll', () => {
    const velocity = Math.abs(window.scrollY - lastY);
    lastY = window.scrollY;
    if (velocity > 5) {
      document.getElementById('shooting-stars-container')
        .querySelectorAll('.shooting-star')
        .forEach(s => { s.style.animationDuration = '1500ms'; });
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        document.getElementById('shooting-stars-container')
          .querySelectorAll('.shooting-star')
          .forEach(s => { s.style.animationDuration = '3000ms'; });
      }, 600);
    }
  }, { passive: true });
})();
