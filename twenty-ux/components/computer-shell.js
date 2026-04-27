/**
 * Computer Shell  v2.0.0
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop this at the end of <body> on every Computer-generated HTML page.
 * It automatically handles:
 *   • iframe detection  — header/footer are hidden when embedded in an iframe
 *   • Dark/light mode   — URL param (?theme=dark/light), system pref, localStorage, toggle button
 *   • Header            — Computer logo + page name + theme toggle
 *   • Footer            — "Powered by Computer"
 *
 * Usage:
 *   <script src="./components/computer-shell.js"></script>
 *
 * Optional config (set BEFORE the script tag):
 *   <script>
 *     window.COMPUTER_APP = {
 *       name: 'My Dashboard'   // displayed in header (falls back to <title>)
 *     };
 *   </script>
 *
 * NOTE: Pinning functionality has been removed from this shell.
 *       When pages are published via ui-publisher, the artifact viewer
 *       provides the pin-to-nav button instead.
 */

(function () {
  'use strict';

  // ─── Constants ───────────────────────────────────────────────────────────────

  const THEME_KEY = 'computer_theme';

  // ─── Iframe detection ────────────────────────────────────────────────────────

  const isInIframe = (() => {
    try { return window.self !== window.top; }
    catch (_) { return true; }
  })();

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAppName() {
    return (window.COMPUTER_APP && window.COMPUTER_APP.name) || document.title || 'Computer';
  }

  // ─── Theme ───────────────────────────────────────────────────────────────────

  function initTheme() {
    const urlParam  = new URLSearchParams(window.location.search).get('theme');
    const stored    = localStorage.getItem(THEME_KEY);
    const sysDark   = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved  = urlParam || stored || (sysDark ? 'dark' : 'light');
    applyTheme(resolved, false);

    // Follow system preference changes (only when no explicit override is set)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(THEME_KEY) && !urlParam) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    });
  }

  function applyTheme(theme, save = true) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : '';
    if (save) localStorage.setItem(THEME_KEY, theme);
    const btn = document.getElementById('cs-theme-btn');
    if (btn) {
      btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      // Use safer DOM manipulation instead of innerHTML
      const tempDiv = document.createElement('div');
      tempDiv.insertAdjacentHTML('beforeend', isDark ? SUN_ICON : MOON_ICON);
      btn.replaceChildren(...tempDiv.childNodes);
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  }

  // ─── SVG icons ───────────────────────────────────────────────────────────────

  // Computer logo — official wordmark SVG
  const COMPUTER_LOGO_SVG = `<svg height="16" viewBox="0 0 416 75" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Computer" role="img">
    <path d="M398.84 59.5238H389.708V11.9943H398.84V26.1685C400.723 16.0653 404.824 11.9943 412.907 11.9943H416V21.9782H411.583C402.53 21.9782 398.84 25.5844 398.84 34.4179V59.5238Z" fill="currentColor"/>
    <path d="M320.68 61.0183C317.384 61.0183 314.582 60.0706 312.329 58.1871C309.635 55.934 307.811 52.3338 307.042 47.762L302.781 22.3938L295.819 23.5621L294.496 15.7001L298.567 15.0147C299.335 14.8835 300.015 14.4603 300.468 13.8285C300.921 13.1907 301.1 12.4159 300.969 11.647L299.27 1.5259L308.342 0L309.462 6.652C309.927 9.43558 308.664 11.3549 307.525 12.4755C306.911 13.0775 306.274 13.5126 305.785 13.8047L325.562 10.4846L326.885 18.3466L311.858 20.8739L315.918 45.0321C316.365 47.7084 317.223 49.5323 318.528 50.6112C319.899 51.7437 321.801 52.0834 324.346 51.6543C326.95 51.2192 329.019 50.3072 331.266 49.2522L331.421 49.1806L333.978 57.3466L333.865 57.4062C330.604 59.0573 328.184 60.0289 324.006 60.7262C322.85 60.9229 321.747 61.0183 320.692 61.0183H320.68Z" fill="currentColor"/>
    <path d="M203.217 74.7089H194.008V11.9918H203.217V25.4806C205.482 15.5562 211.496 10.5195 221.086 10.5195C233.675 10.5195 240.893 19.6809 240.893 35.6493C240.893 51.6177 233.526 61.089 221.188 61.089C211.335 61.089 205.285 56.0046 203.217 45.973V74.7089ZM217.808 18.912C208.671 18.912 203.217 25.0574 203.217 35.3453V36.0606C203.217 46.2293 208.945 52.8038 217.808 52.8038C226.671 52.8038 231.786 46.7121 231.786 35.6493C231.786 24.5865 227.083 18.9061 217.808 18.9061V18.912Z" fill="currentColor"/>
    <path d="M185.895 59.5231H176.764V31.1269C176.764 26.5194 175.303 18.7885 165.54 18.7885C157.493 18.7885 152.689 23.402 152.689 31.1269V59.5231H143.558V31.1269C143.558 26.5194 142.098 18.7885 132.334 18.7885C124.288 18.7885 119.484 23.402 119.484 31.1269V59.5231H110.352V11.9995H119.484V23.7477C121.599 15.0513 127.292 10.4676 135.988 10.4676C145.62 10.4676 151.306 15.5222 152.445 25.0889C154.12 15.248 159.532 10.4676 168.985 10.4676C176.698 10.4676 185.889 13.6625 185.889 28.8917V59.5231H185.895Z" fill="currentColor"/>
    <path d="M82.6599 60.9526C79.1015 61.4056 75.2271 61.0182 71.1561 59.7247C64.0691 57.4776 58.8895 53.3708 56.1775 47.8513C53.4893 42.3676 53.2867 35.6202 55.5934 28.3304C57.8822 21.1062 62.0068 15.7715 67.5322 12.8926C72.9443 10.0732 79.4353 9.73348 86.3017 11.9091C100.267 16.3318 106.335 28.5152 101.763 42.9517C98.4134 53.5258 91.4933 59.8261 82.6599 60.9526ZM76.6517 19.1631C71.0012 19.8784 66.5368 24.0269 64.3314 30.9889C61.1366 41.0861 64.5996 48.811 73.6059 51.6661C78.0584 53.0787 82.2188 52.7151 85.6401 50.617C88.978 48.5725 91.5529 44.9366 93.0907 40.0966C96.1425 30.4524 92.5364 22.7156 83.6672 19.9082C81.1936 19.1273 78.8392 18.8889 76.6577 19.1691L76.6517 19.1631Z" fill="currentColor"/>
    <path d="M257.713 42.3204H249.613L247.998 11.999H258.417L257.719 42.3204H257.713Z" fill="currentColor"/>
    <path d="M277.222 11.999H287.641L286.026 42.3204H277.925L277.228 11.999H277.222Z" fill="currentColor"/>
    <path d="M38.2364 42.3136C36.5556 47.5112 33.5217 52.5955 24.873 52.5955C20.2 52.5955 16.3078 51.0696 13.6137 48.1847C10.8778 45.2581 9.4354 40.9844 9.4354 35.8285C9.4354 30.3567 10.854 26.0948 13.6495 23.1503C16.2602 20.4025 20.0331 18.9541 24.5631 18.9541C31.7633 18.9541 36.2814 22.441 38.3735 29.6056L38.4033 29.7129H47.7136L47.6838 29.5341C45.3771 16.6891 37.849 10.4424 24.6644 10.4424C9.68574 10.4424 0 20.3667 0 35.7212C0 43.5593 2.36629 50.0444 6.83665 54.4791C11.2057 58.8124 17.4761 61.1012 24.9684 61.1012C37.545 61.1012 45.1565 54.7533 47.6242 42.3136H38.2245H38.2364Z" fill="currentColor"/>
    <path d="M359.953 10.3964C352.658 10.3964 346.512 12.7628 342.167 17.2332C337.744 21.7871 335.408 28.3377 335.408 36.1759C335.408 51.572 344.855 61.1328 360.06 61.1328C371.439 61.1328 379.045 55.81 381.828 45.8856H372.643C370.378 50.6839 366.265 53.0085 360.06 53.0085C351.066 53.0085 345.648 47.9063 344.784 38.7389H381.918L381.929 38.6614C382.084 36.3189 382.138 34.5248 382.138 32.8856C382.138 19.0154 373.638 10.3964 359.959 10.3964H359.953ZM359.643 18.4193C368.083 18.4193 372.726 22.699 373.46 31.2346H344.927C346.22 22.8182 351.299 18.4193 359.643 18.4193Z" fill="currentColor"/>
  </svg>`;

  const MOON_ICON = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 7.5C3 4.46 5.24 2 8 2C6.5 3 5.5 4.62 5.5 6.5C5.5 9.26 7.74 11.5 10.5 11.5C11.12 11.5 11.71 11.38 12.25 11.17C11.18 12.71 9.44 13.75 7.5 13.75C4.46 13.75 2 11.29 2 8.25" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;

  const SUN_ICON = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="7.5" cy="7.5" r="2.5" stroke="currentColor" stroke-width="1.3"/>
    <path d="M7.5 1V2.5M7.5 12.5V14M1 7.5H2.5M12.5 7.5H14M3.05 3.05L4.11 4.11M10.89 10.89L11.95 11.95M3.05 11.95L4.11 10.89M10.89 4.11L11.95 3.05" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;

  // ─── CSS ─────────────────────────────────────────────────────────────────────

  const SHELL_CSS = `
/* ── Header ── */
#cs-header {
  position: sticky; top: 0; z-index: 200;
  display: flex; align-items: center; justify-content: space-between;
  height: 44px; padding: 0 16px;
  background: var(--color-bg-primary, #fff);
  border-bottom: 1px solid var(--color-border-primary, #e5e5e5);
  backdrop-filter: blur(8px);
  -webkit-app-region: drag;
}
#cs-header * { -webkit-app-region: no-drag; }

.cs-header-left  { display:flex; align-items:center; gap:8px; }
.cs-header-right { display:flex; align-items:center; gap:4px; }

.cs-logo {
  display:flex; align-items:center;
  color: var(--color-text-primary, #141414);
  flex-shrink: 0;
}

.cs-app-name {
  font-family: var(--font-family-primary, 'Inter', sans-serif);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-primary, #141414);
  letter-spacing: -0.01em;
}

/* ── Footer ── */
#cs-footer {
  display: flex; align-items: center; justify-content: center;
  height: 36px;
  border-top: 1px solid var(--color-border-secondary, #f0f0f0);
  font-family: var(--font-family-primary, 'Inter', sans-serif);
  font-size: 11px;
  color: var(--color-text-tertiary, #999);
  gap: 5px;
  margin-top: auto;
}
#cs-footer svg { opacity: 0.5; }

/* ── Theme toggle button ── */
.cs-icon-btn {
  display: flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 50%;
  border: none; background: transparent; cursor: pointer;
  color: var(--color-text-secondary, #666);
  transition: background 150ms ease, color 150ms ease;
  flex-shrink: 0;
}
.cs-icon-btn:hover {
  background: var(--color-bg-hover, #f0f0f0);
  color: var(--color-text-primary, #141414);
}

/* Dark mode overrides */
[data-theme="dark"] #cs-header {
  background: var(--color-bg-primary, #1a1a1a);
  border-color: var(--color-border-primary, #404040);
}
[data-theme="dark"] #cs-footer {
  border-color: var(--color-border-secondary, #333);
}
`;

  // ─── Header ──────────────────────────────────────────────────────────────────

  function buildHeader() {
    const el = document.createElement('header');
    el.id = 'cs-header';
    // Use safer DOM manipulation instead of innerHTML
    const tempDiv = document.createElement('div');
    tempDiv.insertAdjacentHTML('beforeend', `
      <div class="cs-header-left">
        <div class="cs-logo">${COMPUTER_LOGO_SVG}</div>
        <span class="cs-app-name">${esc(getAppName())}</span>
      </div>
      <div class="cs-header-right">
        <button id="cs-theme-btn" class="cs-icon-btn" title="Switch theme">${MOON_ICON}</button>
      </div>
    `);
    el.replaceChildren(...tempDiv.childNodes);
    return el;
  }

  // ─── Footer ──────────────────────────────────────────────────────────────────

  function buildFooter() {
    const el = document.createElement('footer');
    el.id = 'cs-footer';
    // Use safer DOM manipulation instead of innerHTML
    const tempDiv = document.createElement('div');
    tempDiv.insertAdjacentHTML('beforeend', `<span>Powered by</span> ${COMPUTER_LOGO_SVG}`);
    el.replaceChildren(...tempDiv.childNodes);
    return el;
  }

  // ─── Inject CSS ──────────────────────────────────────────────────────────────

  function injectCSS() {
    const style = document.createElement('style');
    style.id    = 'cs-shell-styles';
    style.textContent = SHELL_CSS;
    document.head.appendChild(style);
  }

  // ─── Init ────────────────────────────────────────────────────────────────────

  function init() {
    injectCSS();
    initTheme();

    if (!isInIframe) {
      // Header
      const header = buildHeader();
      document.body.insertBefore(header, document.body.firstChild);
      document.getElementById('cs-theme-btn').addEventListener('click', toggleTheme);

      // Footer — append to body (works for both flex-column layouts and plain pages)
      const footer = buildFooter();
      document.body.appendChild(footer);
    }

    // Update theme toggle icon to match resolved theme
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', false);
  }

  // ─── Boot ────────────────────────────────────────────────────────────────────

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for external use (e.g. custom toggle buttons)
  window.__computerShell = { toggleTheme };

})();
