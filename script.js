'use strict';

(function () {

  /* ─── SCROLL PROGRESS BAR ─── */
  const progressBar = document.getElementById('scrollProgress');
  function updateProgress() {
    const scrolled = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });

  /* ─── NEURAL CANVAS ─── */
  const canvas = document.getElementById('neuralCanvas');
  const ctx = canvas.getContext('2d');
  let animFrame = null;
  let mouse = { x: -999, y: -999 };
  let nodes = [];
  const NODE_COUNT = 80;
  const MAX_DIST = 150;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createNodes() {
    nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 1,
      });
    }
  }

  function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const dx = a.x - mouse.x;
      const dy = a.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 120) {
        a.x += (dx / dist) * 0.4;
        a.y += (dy / dist) * 0.4;
      }

      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
      if (a.y < 0 || a.y > canvas.height) a.vy *= -1;

      const glowing = dist < 120;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = glowing ? 'rgba(99,102,241,0.8)' : 'rgba(99,102,241,0.4)';
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const ex = a.x - b.x;
        const ey = a.y - b.y;
        const ed = Math.sqrt(ex * ex + ey * ey);
        if (ed < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(99,102,241,${0.08 * (1 - ed / MAX_DIST)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    animFrame = requestAnimationFrame(drawCanvas);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(animFrame);
    } else {
      animFrame = requestAnimationFrame(drawCanvas);
    }
  });

  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  resizeCanvas();
  createNodes();
  drawCanvas();
  window.addEventListener('resize', function () {
    resizeCanvas();
    createNodes();
  });

  /* ─── CUSTOM CURSOR ─── */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (window.matchMedia('(pointer: fine)').matches) {
    let rx = 0, ry = 0, mx = 0, my = 0;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    function animateCursor() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const hoverables = document.querySelectorAll('a, button, [tabindex]');
    hoverables.forEach(function (el) {
      el.addEventListener('mouseenter', function () { document.body.classList.add('cursor-hover'); });
      el.addEventListener('mouseleave', function () { document.body.classList.remove('cursor-hover'); });
    });
  } else {
    dot.style.display = 'none';
    ring.style.display = 'none';
  }

  /* ─── NAVBAR SCROLL STATE ─── */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    let current = '';
    sections.forEach(function (sec) {
      if (window.scrollY >= sec.offsetTop - 100) {
        current = sec.getAttribute('id');
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── SMOOTH SCROLL ─── */
  document.querySelectorAll('a.smooth-scroll, .footer-nav a, .mobile-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          window.scrollTo({ top: target.offsetTop - 68, behavior: 'smooth' });
        }
        if (mobileMenu && !mobileMenu.hidden) closeMobile();
      }
    });
  });

  /* ─── HAMBURGER / MOBILE MENU ─── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');

  function openMobile() {
    mobileMenu.hidden = false;
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMobile() {
    mobileMenu.hidden = true;
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    mobileMenu.hidden ? openMobile() : closeMobile();
  });
  mobileClose.addEventListener('click', closeMobile);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!mobileMenu.hidden) closeMobile();
      closeCert();
    }
  });

  /* ─── HERO ENTRANCE SEQUENCE ─── */
  function heroEntrance() {
    const badge = document.getElementById('heroBadge');
    const line1 = document.getElementById('heroLine1');
    const line2 = document.getElementById('heroLine2');
    const typing = document.getElementById('heroTyping');
    const tagline = document.getElementById('heroTagline');
    const cta = document.getElementById('heroCta');
    const socials = document.getElementById('heroSocials');

    const steps = [
      { el: badge,   delay: 0,    action: function() { badge.style.opacity = '1'; badge.style.transform = 'translateY(0)'; } },
      { el: line1,   delay: 150,  action: function() { line1.classList.add('vis'); } },
      { el: line2,   delay: 300,  action: function() { line2.classList.add('vis'); } },
      { el: typing,  delay: 450,  action: function() { typing.style.opacity = '1'; startTyping(); } },
      { el: tagline, delay: 550,  action: function() { tagline.style.opacity = '1'; tagline.style.transform = 'translateY(0)'; } },
      { el: cta,     delay: 700,  action: function() { cta.style.opacity = '1'; cta.style.transform = 'translateY(0)'; } },
      { el: socials, delay: 850,  action: function() { socials.style.opacity = '1'; socials.style.transform = 'translateY(0)'; } },
    ];

    [badge, typing, tagline, cta, socials].forEach(function (el) {
      if (el) { el.style.opacity = '0'; el.style.transform = 'translateY(20px)'; el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out'; }
    });

    steps.forEach(function (step) {
      setTimeout(step.action, step.delay);
    });

    // Bento cards
    const bentoCards = document.querySelectorAll('.bento-card');
    bentoCards.forEach(function (card, i) {
      setTimeout(function () { card.classList.add('vis'); }, 1000 + i * 80);
    });
  }

  /* ─── TYPING EFFECT ─── */
  const words = [
    'AI Software Engineer',
    'Data Science Enthusiast',
    'Python Developer',
    'ML Learner',
    'Problem Solver',
    'Tech Explorer'
  ];
  let wordIdx = 0, charIdx = 0, deleting = false;
  const typingTarget = document.getElementById('typingTarget');

  function startTyping() {
    if (!typingTarget) return;
    tick();
  }

  function tick() {
    const word = words[wordIdx];
    if (!deleting) {
      typingTarget.textContent = word.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === word.length) {
        deleting = true;
        setTimeout(tick, 2000);
        return;
      }
    } else {
      typingTarget.textContent = word.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % words.length;
      }
    }
    setTimeout(tick, deleting ? 35 : 70);
  }

  /* ─── INTERSECTION OBSERVER — REVEAL ─── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(function (el) { revealObs.observe(el); });

  /* ─── ANIMATED COUNTERS ─── */
  const counterEls = document.querySelectorAll('[data-count]');
  const counterObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counterEls.forEach(function (el) { counterObs.observe(el); });

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const divide = el.dataset.divide ? parseFloat(el.dataset.divide) : 1;
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = Math.round(ease * target);
      const display = divide !== 1 ? (val / divide).toFixed(2) : val;
      el.textContent = display + suffix;
      if (t < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  /* ─── EDUCATION & SKILL RINGS ─── */
  const ringFills = document.querySelectorAll('.ring-fill');
  const ringObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const el = entry.target;
        const pct = parseFloat(el.dataset.pct) / 100;
        const r = parseFloat(el.getAttribute('r') || el.getAttribute('cy') - el.getAttribute('stroke-width'));
        const circ = 2 * Math.PI * parseFloat(el.getAttribute('r'));
        el.style.strokeDasharray = circ;
        el.style.strokeDashoffset = circ * (1 - pct);
        ringObs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  ringFills.forEach(function (el) {
    const r = parseFloat(el.getAttribute('r'));
    const circ = 2 * Math.PI * r;
    el.style.strokeDasharray = circ;
    el.style.strokeDashoffset = circ;
    ringObs.observe(el);
  });

  /* ─── SKILLS BAR PROGRESS ─── */
  const bars = document.querySelectorAll('.bar-fill');
  const barObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.w + '%';
        barObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(function (bar) { barObs.observe(bar); });

  /* ─── CERTIFICATE MODAL ─── */
  const modal = document.getElementById('certModal');
  const certBody = document.getElementById('certBody');
  const certTitle = document.getElementById('certTitle');
  const certImg = document.getElementById('certImg');
  const certError = document.getElementById('certError');
  const certSpinner = document.getElementById('certSpinner');
  const certBackdrop = document.getElementById('certBackdrop');
  const certClose = document.getElementById('certClose');

  window.openCert = function (src, title) {
    modal.hidden = false;
    certTitle.textContent = title;
    certSpinner.hidden = false;
    certImg.hidden = true;
    certError.hidden = true;
    document.body.style.overflow = 'hidden';

    const img = new Image();
    img.onload = function () {
      certSpinner.hidden = true;
      certImg.src = src;
      certImg.alt = title;
      certImg.hidden = false;
    };
    img.onerror = function () {
      certSpinner.hidden = true;
      certError.hidden = false;
    };
    img.src = src;
  };

  function closeCert() {
    if (!modal.hidden) {
      modal.hidden = true;
      certImg.src = '';
      document.body.style.overflow = '';
    }
  }

  certBackdrop.addEventListener('click', closeCert);
  certClose.addEventListener('click', closeCert);

  /* ─── BACK TO TOP ─── */
  const backBtn = document.getElementById('backToTop');
  backBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ─── FOOTER YEAR ─── */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ─── MARQUEE PAUSE ON TAB HIDDEN ─── */
  const marqueeTrack = document.querySelector('.marquee-track');
  document.addEventListener('visibilitychange', function () {
    if (marqueeTrack) {
      marqueeTrack.style.animationPlayState = document.hidden ? 'paused' : 'running';
    }
  });

  /* ─── INIT ─── */
  heroEntrance();

})();
