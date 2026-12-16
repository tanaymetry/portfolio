(function () {
  const storedTheme = localStorage.getItem('theme');
  const systemTheme =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  const initialTheme = storedTheme || systemTheme;
  document.documentElement.setAttribute('data-theme', initialTheme);

  function updateIcons(theme) {
    const sunIcon = document.getElementById('sun-icon');
    const moonIcon = document.getElementById('moon-icon');
    if (!sunIcon || !moonIcon) return;
    if (theme === 'dark') {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    } else {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    }
  }

  function setupNavRipples() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(function (link) {
      link.addEventListener('mouseenter', function (e) {
        const existing = link.querySelector('.nav-ripple');
        if (existing) existing.remove();

        const rect = link.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'nav-ripple';
        ripple.style.width = size + 'px';
        ripple.style.height = size + 'px';
        ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
        ripple.style.top = e.clientY - rect.top - size / 2 + 'px';

        ripple.addEventListener('animationend', function () {
          ripple.remove();
        });

        link.appendChild(ripple);
      });
    });
  }

  // Real GitHub contribution levels for @tanaymetry (2025-12-14 to 2026-12-16)
  const CONTRIB_ACTIVITY = {
    '2026-11-07': 3,
    '2026-11-21': 4,
    '2026-11-22': 2,
    '2026-12-04': 2,
    '2026-12-05': 1,
    '2026-12-06': 1,
    '2026-12-07': 1,
    '2026-12-08': 4,
    '2026-12-09': 2,
    '2026-12-13': 3,
    '2026-12-14': 1
  };

  function renderVerticalContribGraph() {
    const grid = document.getElementById('gh-contrib-grid');
    if (!grid) return;

    // Show the last 28 weeks (196 days) in a vertical 7-col (Sun..Sat) grid
    const endDate = new Date('2026-12-16T00:00:00');
    const totalWeeks = 28;
    const endDay = endDate.getDay(); // 0=Sun..6=Sat
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalWeeks * 7 - 1) - (6 - endDay));

    // Align startDate to Sunday
    while (startDate.getDay() !== 0) {
      startDate.setDate(startDate.getDate() - 1);
    }

    const fragment = document.createDocumentFragment();
    const cursor = new Date(startDate);

    while (cursor <= endDate) {
      const iso = cursor.toISOString().slice(0, 10);
      const level = CONTRIB_ACTIVITY[iso] || 0;
      const cell = document.createElement('div');
      cell.className = 'contrib-cell';
      cell.setAttribute('data-level', String(level));
      cell.title = iso + (level > 0 ? ' · active' : ' · no contributions');
      fragment.appendChild(cell);
      cursor.setDate(cursor.getDate() + 1);
    }

    grid.appendChild(fragment);
  }

  function init() {
    updateIcons(document.documentElement.getAttribute('data-theme'));
    setupNavRipples();
    renderVerticalContribGraph();

    const toggleBtn = document.getElementById('dark-mode-toggle');
    if (toggleBtn) {
      function applyTheme(next) {
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateIcons(next);
      }

      toggleBtn.addEventListener('click', function () {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';

        if (!document.startViewTransition) {
          applyTheme(next);
          return;
        }

        document.startViewTransition(function () {
          applyTheme(next);
        });
      });
    }

    const burger = document.getElementById('nav-burger');
    const menu = document.getElementById('nav-menu');
    if (burger && menu) {
      function closeMenu() {
        menu.classList.remove('is-active');
        burger.classList.remove('is-active');
        burger.setAttribute('aria-expanded', 'false');
      }

      burger.addEventListener('click', function (e) {
        e.stopPropagation();
        const expanded = menu.classList.toggle('is-active');
        burger.classList.toggle('is-active', expanded);
        burger.setAttribute('aria-expanded', String(expanded));
      });

      document.addEventListener('click', function (e) {
        if (!menu.contains(e.target) && !burger.contains(e.target)) {
          closeMenu();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeMenu();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
