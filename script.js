document.addEventListener('DOMContentLoaded', () => {

  /* ---------- mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const pinout = document.querySelector('.pinout');
  navToggle.addEventListener('click', () => {
    const isOpen = pinout.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  pinout.querySelectorAll('.pin').forEach(link => {
    link.addEventListener('click', () => {
      pinout.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- build spine nodes, one per section ---------- */
  const sections = Array.from(document.querySelectorAll('main .section, .hero'));
  const nodesWrap = document.getElementById('spineNodes');
  const spineFill = document.getElementById('spineFill');
  const spine = document.querySelector('.spine');

  const nodeEls = [];
  if (nodesWrap && spine) {
    sections.forEach(sec => {
      const node = document.createElement('div');
      node.className = 'spine-node';
      nodesWrap.appendChild(node);
      nodeEls.push({ el: node, sec });
    });
  }

  function positionNodes() {
    if (!spine) return;
    const spineRect = spine.getBoundingClientRect();
    const spineTop = spineRect.top + window.scrollY;
    const spineHeight = spineRect.height || 1;

    nodeEls.forEach(({ el, sec }) => {
      const secRect = sec.getBoundingClientRect();
      const secTop = secRect.top + window.scrollY;
      const relative = ((secTop - spineTop) / spineHeight) * 100;
      const clamped = Math.min(98, Math.max(2, relative));
      el.style.top = clamped + '%';
    });
  }

  /* ---------- scroll-linked signal fill + active node/nav ---------- */
  const pins = Array.from(document.querySelectorAll('.pin'));

  function updateSpine() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY;
    const scrollHeight = doc.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

    if (spineFill) {
      const y2 = Math.min(1000, Math.max(0, progress * 1000));
      spineFill.setAttribute('y2', y2.toFixed(1));
    }

    let currentSection = sections[0];
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.4) currentSection = sec;
    });

    nodeEls.forEach(({ el, sec }) => {
      el.classList.toggle('is-active', sec === currentSection);
    });

    pins.forEach(pin => {
      const targetId = pin.getAttribute('href').replace('#', '');
      pin.style.color = (currentSection.id === targetId) ? 'var(--silk)' : '';
    });
  }

  /* ---------- skills grid reveal (staggered) ---------- */
  const skillCategories = document.querySelectorAll('.skill-category');
  const skillCatObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const index = Array.from(skillCategories).indexOf(card);
        card.style.transitionDelay = (index * 0.1) + 's';
        card.classList.add('is-visible');
        skillCatObserver.unobserve(card);
      }
    });
  }, { threshold: 0.2 });
  skillCategories.forEach(card => skillCatObserver.observe(card));

  /* ---------- education timeline reveal (staggered) ---------- */
  const eduItems = document.querySelectorAll('.edu-item');
  const eduObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const item = entry.target;
        const index = Array.from(eduItems).indexOf(item);
        item.style.transitionDelay = (index * 0.12) + 's';
        item.classList.add('is-visible');
        eduObserver.unobserve(item);
      }
    });
  }, { threshold: 0.2 });
  eduItems.forEach(item => eduObserver.observe(item));

  /* ---------- connect-with-me reveal ---------- */
  const connectBlock = document.querySelector('.connect-block');
  if (connectBlock) {
    const connectObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          connectObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    connectObserver.observe(connectBlock);
  }

  /* ---------- hero photo fallback ---------- */
  const heroPhoto = document.getElementById('heroPhoto');
  const heroPhotoFallback = document.getElementById('heroPhotoFallback');
  if (heroPhoto && heroPhotoFallback) {
    heroPhoto.addEventListener('error', () => {
      heroPhoto.style.display = 'none';
      heroPhotoFallback.style.display = 'flex';
    });
  }

  /* ---------- fade-in reveal for sections (hero has its own entrance animation) ---------- */
  const revealTargets = document.querySelectorAll('.section');
  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    el.style.transition = 'opacity .6s ease, transform .6s ease';
  });
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- init ---------- */
  window.addEventListener('scroll', updateSpine, { passive: true });
  window.addEventListener('resize', positionNodes);
  positionNodes();
  updateSpine();
  window.addEventListener('load', positionNodes);
});