/* ========= Utilities ========= */
const qs = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

/* ========= Footer year ========= */
(() => {
  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ========= Sticky header shadow ========= */
(() => {
  const header = qs('.site-header');
  const setShadow = () => {
    if (!header) return;
    const scrolled = window.scrollY > 8;
    header.classList.toggle('is-scrolled', scrolled);
  };
  setShadow();
  window.addEventListener('scroll', setShadow, { passive: true });
})();

/* ========= Hamburger toggle (ARIA) ========= */
(() => {
  const toggle = qs('#nav-toggle');
  const menu = qs('#primary-menu');

  const closeMenu = () => {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Åpne meny');
  };

  const openMenu = () => {
    menu.classList.add('is-open');
    menu.setAttribute('aria-expanded', 'true');
    toggle?.setAttribute('aria-expanded', 'true');
    toggle?.setAttribute('aria-label', 'Lukk meny');
  };

  toggle?.addEventListener('click', () => {
    const isOpen = menu?.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on escape & outside click
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (e) => {
    if (!menu || !toggle) return;
    const within = menu.contains(e.target) || toggle.contains(e.target);
    if (!within) closeMenu();
  });

  // Make sure UL reflects expanded state for CSS-only cases
  if (menu?.dataset.collapsible === 'true') {
    menu.setAttribute('aria-expanded', 'false');
  }
})();

/* ========= IntersectionObserver: add .in-view ========= */
(() => {
  const targets = qsa('.observe, .fade-in, section');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  }, {
  rootMargin: '200px 0px 0px 0px',
  threshold: 0.05
});
  targets.forEach(el => io.observe(el));
})();

/* ========= Bilde-fade: marker som 'is-loaded' når klart ========= */
(() => {
  const imgs = Array.from(document.querySelectorAll('img[loading="lazy"]'));
  imgs.forEach(img => {
    const setLoaded = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) {
      // Allerede i cache
      setLoaded();
    } else {
      img.addEventListener('load', setLoaded, { once: true });
      img.addEventListener('error', setLoaded, { once: true }); // feil -> bare vis
    }
  });
})();


/* ========= Like buttons & comments (localStorage) ========= */
(() => {
  const LIKE_KEY = 'magasin_likes';
  const COMMENT_KEY = 'magasin_comments';

  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  };

  const likes = read(LIKE_KEY, {});
  const comments = read(COMMENT_KEY, {});

  // Init counts
  qsa('[data-like-count]').forEach(span => {
    const id = span.getAttribute('data-like-count');
    span.textContent = likes[id] ?? 0;
  });

  // Init pressed states
  qsa('.like-btn').forEach(btn => {
    const id = btn.getAttribute('data-like');
    const likedSet = read('magasin_liked_set', {});
    if (likedSet[id]) btn.setAttribute('aria-pressed', 'true');

    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      const countEl = qs(`[data-like-count="${id}"]`);
      const likedNow = !pressed;

      btn.setAttribute('aria-pressed', String(likedNow));

      const current = Number(likes[id] ?? 0);
      const next = likedNow ? current + 1 : Math.max(0, current - 1);
      likes[id] = next;
      if (countEl) countEl.textContent = String(next);
      write(LIKE_KEY, likes);

      const set = read('magasin_liked_set', {});
      set[id] = likedNow;
      write('magasin_liked_set', set);
    });
  });

  // Init comments UI
  qsa('[data-comments]').forEach(list => {
    const id = list.getAttribute('data-comments');
    const items = comments[id] ?? [];
    items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
  });

  // Handle submit
  qsa('.comment-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = form.getAttribute('data-form');
      const textarea = form.querySelector('textarea');
      const val = (textarea?.value || '').trim();
      if (!val) return;
      const list = qs(`[data-comments="${id}"]`);
      const li = document.createElement('li');
      li.textContent = val;
      list?.appendChild(li);

      const store = comments[id] ?? [];
      store.push(val);
      comments[id] = store;
      write(COMMENT_KEY, comments);

      textarea.value = '';
      textarea.focus();
    });
  });
})();

/* ========= Smooth internal link focus handling ========= */
(() => {
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', () => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        setTimeout(() => target.focus({ preventScroll: true }), 300);
      }
    });
  });
})();
