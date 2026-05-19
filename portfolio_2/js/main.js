(() => {
  const navToggle = document.querySelector('#navToggle');
  const nav = document.querySelector('#siteNav');

  const themeToggle = document.querySelector('#themeToggle');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('theme');
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }

  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('theme', next);
      themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
    });
    themeToggle.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
  }

  if (navToggle && nav) {
    const button = navToggle;
    const expandedDefault = button.getAttribute('aria-expanded') === 'true';

    nav.dataset.open = expandedDefault ? 'true' : 'false';

    function toggleNav() {
      const open = nav.dataset.open !== 'true';
      nav.dataset.open = open ? 'true' : 'false';
      button.setAttribute('aria-expanded', String(open));
      if (open) {
        const firstLink = nav.querySelector('a, button');
        firstLink && firstLink.focus();
      }
    }

    button.addEventListener('click', toggleNav);

    // Close nav on escape for keyboard users
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        nav.dataset.open = 'false';
        button.setAttribute('aria-expanded', 'false');
        button.focus();
      }
    });

    // Close nav when focus leaves (simple + accessible)
    nav.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        nav.dataset.open = 'false';
        button.setAttribute('aria-expanded', 'false');
        button.focus();
      }
    });
  }

  // Scroll-to-top + smooth scrolling respect reduced motion
  const scrollTopBtn = document.querySelector('#scrollTop');

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function onScroll() {
    if (!scrollTopBtn) return;
    scrollTopBtn.dataset.show = window.scrollY > 600 ? 'true' : 'false';
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Contact form validation + aria-live
  const form = document.querySelector('#contactForm');
  const statusEl = document.querySelector('#formStatus');

  function setStatus(kind, text) {
    if (!statusEl) return;
    statusEl.dataset.kind = kind;
    statusEl.textContent = text;
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      // Client-side validation using Constraint Validation API
      if (!form.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
        setStatus('error', 'Please fix the highlighted fields and try again.');
        // Move focus to first invalid control
        const firstInvalid = form.querySelector(':invalid');
        firstInvalid && firstInvalid.focus();
        return;
      }

      // If valid: announce success. No backend in this static template.
      e.preventDefault();
      setStatus('success', 'Message prepared successfully. In production, this would be sent to your inbox.');

      // Accessibility: keep focus in a sensible location
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn && submitBtn.focus();

      // Reset after a short delay to reduce confusion
      window.setTimeout(() => {
        form.reset();
      }, 1200);
    });

    // Live update status on input for better UX
    form.addEventListener('input', () => {
      if (!statusEl) return;
      if (statusEl.dataset.kind === 'error') setStatus('', '');
    });
  }
})();

