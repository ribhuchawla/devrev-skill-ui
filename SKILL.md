---
name: ui
version: 2.0.0
description: >
  Use this skill whenever you are asked to build, create, generate, or render any UI.
  Triggers include: "make a dashboard", "build a form", "create a settings page",
  "show me a UI for X", "build an interface", "design a page", "make it look nice",
  "create a component", "build a layout", or any request where the deliverable is an
  HTML/CSS/JS file. Also trigger when the agent independently decides to produce a
  visual output — this skill enforces the design system even when not explicitly asked.
---

# UI Builder — Twenty Design System

## Path Resolution

`SKILL_DIR` = the **absolute path of the directory containing this SKILL.md file**.

The Twenty component library lives at:
```
${SKILL_DIR}/twenty-ux/components/
├── design-tokens.css    ← CSS custom properties
├── components.css       ← Component classes
├── components.js        ← JS component classes
└── computer-shell.js    ← Computer Shell
```

## Description

The UI Builder skill generates production-ready HTML pages using the Twenty design system.
Every generated page includes:

- **Design tokens** — consistent colors, spacing, typography, and shadows
- **Component library** — buttons, inputs, cards, tables, modals, and more
- **Computer Shell** — automatic header, footer, and dark mode toggle
- **Quality assurance** — screenshot validation to ensure proper rendering

After generating HTML, this skill **automatically calls the ui-publisher skill** to upload
the page to DevRev and return a shareable viewer URL. The artifact viewer provides the
pin-to-nav functionality, not the generated HTML itself.

## When to Use

Use this skill when the user asks to:
- Build or create any UI component, page, or interface
- "Make a dashboard", "build a form", "create a settings page"
- "Show me a UI for X", "design a page", "make it look nice"
- Any request where the deliverable is an HTML/CSS/JS file

Also trigger automatically when:
- You independently decide to produce a visual output
- A task would benefit from a visual interface
- The user needs to see data in a structured, interactive format

## Run Instructions

### Workflow

1. **Determine save location** — inside or outside `twenty-ux/` directory
2. **Load design system** — link to CSS/JS files (if inside) or embed inline (if outside)
3. **Build the HTML** — using tokens, components, and layout patterns
4. **Include Computer Shell** — mandatory for header, footer, and dark mode toggle
5. **QA with screenshot** — validate rendering with headless browser
6. **Publish** — automatically call ui-publisher to get shareable URL (viewer provides pin button)

### Critical Requirements

- ALWAYS include `computer-shell.js` as the last script in `<body>`
- ALWAYS set `window.COMPUTER_APP = { name: "...", id: "..." }` before the shell script
- ALWAYS use design tokens (`var(--color-*)`, `var(--space-*)`) — never hardcode values
- ALWAYS make `<body>` a flex column: `display:flex; flex-direction:column; min-height:100vh`
- ALWAYS take a screenshot after generation to verify rendering

## Examples

### Example 1: Simple Dashboard

**User request:** "Build me a dashboard showing user metrics"

**Process:**
1. Determine save path: `/Users/ribhu/Documents/Work/dashboard.html` (outside twenty-ux, so embed inline)
2. Read and embed design-tokens.css, components.css, components.js
3. Build HTML with stats cards, table, and chart placeholder
4. Include Computer Shell with `name: "User Metrics Dashboard"`
5. Take screenshot to validate
6. Publish via ui-publisher and return viewer URL

### Example 2: Settings Page

**User request:** "Create a settings page for managing notifications"

**Process:**
1. Save to `${SKILL_DIR}/twenty-ux/settings.html` (inside twenty-ux, so link to components)
2. Use `<link rel="stylesheet" href="./components/components.css">`
3. Build form with toggles, inputs, and save/cancel buttons
4. Include Computer Shell with `name: "Notification Settings"`
5. Screenshot validation
6. Publish and return URL

### Example 3: Data Table

**User request:** "Show me the customer list in a nice table"

**Process:**
1. Build HTML with `.table` component, search input, filters
2. Add CSV download button (mandatory for tables)
3. Include Computer Shell
4. Screenshot to verify table rendering
5. Publish (artifact viewer will provide pin-to-nav option)

## Overview

Every piece of UI produced by this agent MUST use the Twenty design system AND include
the Computer Shell. These are two separate but mandatory layers:

- **Design system** — visual tokens, component classes, typography, spacing
- **Computer Shell** — header, footer, dark mode, iframe detection

The Twenty component library lives in the workspace at:
```
{SKILL_DIR}/twenty-ux/components/
├── design-tokens.css    ← CSS custom properties (colors, spacing, typography, etc.)
├── components.css       ← All component classes (.btn, .input, .card, etc.)
├── components.js        ← JS classes (Modal, Toast, Tabs, Dropdown, Tooltip)
└── computer-shell.js    ← Computer Shell (header, footer, dark mode)
```

---

## ⚠️ MANDATORY — Computer Shell (read this before writing any HTML)

Every generated page MUST include `computer-shell.js`. This single script handles:

| Feature | Behaviour |
|---|---|
| **Header** | Logo + page name + theme toggle — **hidden in iframes** |
| **Footer** | "Powered by Computer" — **hidden in iframes** |
| **Dark / light mode** | Detects system pref, accepts `?theme=dark\|light` URL param, remembers user choice in localStorage, shows a round toggle button |

**Note**: Pinning functionality is NOT in the shell. When pages are published via ui-publisher,
the artifact viewer provides the pin-to-nav button with PAT authentication.

### How to include the shell

**Option A — linking (when saving inside `twenty-ux/`):**
```html
<!-- Before </body> — after components.js -->
<script>
  window.COMPUTER_APP = { name: 'My Dashboard' };
</script>
<script src="./components/computer-shell.js"></script>
```

**Option B — inline embed (when saving outside `twenty-ux/`):**
1. Read `{SKILL_DIR}/twenty-ux/components/computer-shell.js`
2. Wrap it in `<script>…</script>` and embed at end of `<body>`, AFTER the `window.COMPUTER_APP` config block

### `window.COMPUTER_APP` config

Always set this before the shell script:
```html
<script>
  window.COMPUTER_APP = {
    name: 'Page Title Here'   // shown in header
  };
</script>
```
- `name` falls back to `<title>` if omitted

### iframe detection — what changes

When the page is embedded in an iframe (e.g. inside the Computer app's panel):
- Header is **not rendered** — no logo, no theme toggle
- Footer is **not rendered** — no "Powered by Computer"
- Dark mode still works (theme is still applied to `<html>`)
- The theme toggle button is NOT shown (use the URL param `?theme=dark` instead)

### iframe theme inheritance — reading parent app's theme

When embedded in an iframe, the page should attempt to inherit the parent app's theme from its `localStorage` key `local_storage_theme_key`. Include this snippet **before** the `window.COMPUTER_APP` config block and `computer-shell.js`. It silently no-ops on cross-origin errors.

```html
<!-- iframe theme inherit — place BEFORE window.COMPUTER_APP and computer-shell.js -->
<script>
(function() {
  try {
    if (window.self !== window.top) {
      var t = window.parent.localStorage.getItem('local_storage_theme_key');
      if (t === 'dark' || t === 'light') {
        document.documentElement.setAttribute('data-theme', t);
      }
    }
  } catch(e) { /* cross-origin: silently ignored */ }
})();
</script>
```

This sets `data-theme` early so the page renders in the correct theme on first paint. The shell's URL param (`?theme=dark|light`) still takes precedence if present.

### Dark mode — how it works

Priority order (highest wins):
1. `?theme=dark` or `?theme=light` URL parameter
2. Value stored in `localStorage` (set when user clicks the toggle)
3. Parent app's `local_storage_theme_key` in localStorage (when in iframe — via the snippet above)
4. OS / system `prefers-color-scheme`

The Twenty design system's dark mode is activated by `data-theme="dark"` on `<html>`.
The shell handles this automatically — you do NOT need to add this attribute manually.

When building layouts, make sure key structural elements (page background, main content
area, sidebar) use design tokens so they respond to the theme automatically:
```css
body { background: var(--color-bg-secondary); }
.sidebar { background: var(--color-bg-primary); }
```

### Body layout requirements when shell is active

The shell inserts the header at the top and footer at the bottom of `<body>`. For the
layout to render correctly when NOT in an iframe, `<body>` should use a flex column:

```css
body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
/* The main content area should grow to fill available space */
main, .main-content, .app-content {
  flex: 1;
}
```

If your layout uses a fixed sidebar + scrollable main, wrap everything EXCEPT the shell
header/footer in a wrapper:
```html
<body>
  <!-- cs-header injected here by shell -->
  <div class="app-wrapper" style="display:flex; flex:1; overflow:hidden;">
    <aside class="sidebar">…</aside>
    <main>…</main>
  </div>
  <!-- cs-footer injected here by shell -->
  <script>window.COMPUTER_APP = {…};</script>
  <script src="./components/computer-shell.js"></script>
</body>
```

---

## ⚠️ STEP 0 — MANDATORY BEFORE WRITING ANY HTML

Before generating any HTML, determine the save path and resolve how to load the design system:

### Option A — Saving inside `twenty-ux/` (preferred)
If the file will be saved anywhere inside the `twenty-ux/` directory:
- Use `<link rel="stylesheet" href="./components/components.css">` (if saving directly in `twenty-ux/`)
- Use `<link rel="stylesheet" href="../components/components.css">` (if saving in a subdirectory of `twenty-ux/`)
- Use `<script type="module" src="./components/components.js"></script>` (adjust `../` depth accordingly)
- This is the lightest approach — no duplication.

### Option B — Saving outside `twenty-ux/` (inline embed)
If the file will be saved anywhere else:
1. Run: `cat {SKILL_DIR}/twenty-ux/components/design-tokens.css`
2. Run: `cat {SKILL_DIR}/twenty-ux/components/components.css` — then remove the `@import url('./design-tokens.css');` line at the top (tokens are already included)
3. Run: `cat {SKILL_DIR}/twenty-ux/components/components.js`
4. Embed all three inline — tokens first, then component CSS, then component JS — so the file is fully self-contained.

When in doubt, use Option B. A slightly larger self-contained file is better than a broken linked file.

⚠️ **Critical inline-embed pitfall — do not selectively embed tokens.** When embedding inline, you must embed the COMPLETE `design-tokens.css` verbatim, including the `--color-tag-*` group and all other token families. A common bug is to hand-write a subset of `:root` tokens and omit groups like `--color-tag-gray`, `--color-tag-blue`, etc. — this breaks any `.tag-gray`, `.tag-blue` etc. classes silently (no error thrown, tags just render colorless). Always `cat` the source file rather than typing tokens from memory.

---

## HTML File Template

Every generated HTML file follows this exact shell. Do not skip any part of it.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page Title Here</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Design system (Option A: link | Option B: embed inline) -->
  <link rel="stylesheet" href="./components/components.css">

  <style>
    /* Body must be flex-column so shell header/footer sit correctly */
    body {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    /* Your page-specific styles here */
  </style>
</head>
<body>
  <!--
    cs-header is injected here automatically by computer-shell.js
    (only when NOT in an iframe)
  -->

  <main style="flex: 1; padding: var(--space-6); background: var(--color-bg-secondary);">
    <!-- page content -->
  </main>

  <!--
    cs-footer is injected here automatically by computer-shell.js
    (only when NOT in an iframe)
  -->

  <!-- Component JS (Option A: link | Option B: embed inline) -->
  <script type="module" src="./components/components.js"></script>

  <!-- iframe theme inherit — MUST come before window.COMPUTER_APP and computer-shell.js -->
  <script>
  (function() {
    try {
      if (window.self !== window.top) {
        var t = window.parent.localStorage.getItem('local_storage_theme_key');
        if (t === 'dark' || t === 'light') {
          document.documentElement.setAttribute('data-theme', t);
        }
      }
    } catch(e) {}
  })();
  </script>

  <!-- Computer Shell — ALWAYS last, ALWAYS present -->
  <script>
    window.COMPUTER_APP = {
      name: 'Page Title Here',  // ← match the <title>
      id:   'page-id-here',     // ← lowercase slug
    };
  </script>
  <script src="./components/computer-shell.js"></script>
</body>
</html>
```

**Critical rules:**
- ALWAYS load Inter from Google Fonts (the design system depends on it)
- ALWAYS include `computer-shell.js` as the very last script — after all other scripts
- ALWAYS set `window.COMPUTER_APP` before `computer-shell.js`
- ALWAYS make `body` a flex column (`display:flex; flex-direction:column; min-height:100vh`)
- Put all `<script>` tags at end of `<body>`
- Use `type="module"` only when linking to `components.js`, NOT for `computer-shell.js`
- When embedding JS inline, do NOT use `export` — remove export keywords

---

## Design Tokens Quick Reference

These CSS custom properties are always available after loading the design system.
Use ONLY these tokens — never hardcode hex colors or pixel values.

### Colors
```css
/* Backgrounds */
--color-bg-primary: #ffffff      /* Cards, modals */
--color-bg-secondary: #fafafa    /* Page background (use on body) */
--color-bg-tertiary: #f5f5f5     /* Subtle areas */
--color-bg-hover: #f0f0f0        /* Hover states */
--color-bg-active: #ebebeb       /* Active/selected */

/* Text */
--color-text-primary: #141414    /* Main content */
--color-text-secondary: #666666  /* Subtitles, labels */
--color-text-tertiary: #999999   /* Hints, captions */
--color-text-placeholder: #b3b3b3
--color-text-link: #3366ff

/* Brand / Accent */
--color-primary: #1a1a1a         /* Primary buttons, CTA */
--color-accent: #3366ff          /* Links, focus states, highlights */
--color-accent-light: #ebf0ff    /* Selected state backgrounds */

/* Semantic */
--color-success: #22c55e  --color-success-light: #dcfce7
--color-warning: #f59e0b  --color-warning-light: #fef3c7
--color-error: #ef4444    --color-error-light: #fee2e2
--color-info: #3b82f6     --color-info-light: #dbeafe

/* Borders */
--color-border-primary: #e5e5e5
--color-border-secondary: #f0f0f0
--color-border-focus: #1a1a1a
```

### Spacing (4px grid)
```css
--space-1: 4px   --space-2: 8px   --space-3: 12px  --space-4: 16px
--space-5: 20px  --space-6: 24px  --space-8: 32px  --space-10: 40px
--space-12: 48px
```

### Typography
```css
/* Sizes */
--font-size-xs: 11px   /* Nav section labels */
--font-size-sm: 12px   /* Small/secondary text */
--font-size-base: 13px /* Body text — default */
--font-size-md: 14px   /* Subheadings */
--font-size-lg: 16px   /* Section headings */
--font-size-xl: 18px   /* Page titles */
--font-size-2xl: 20px  /* Large titles */

/* Weights */
--font-weight-regular: 400   --font-weight-medium: 500
--font-weight-semibold: 600  --font-weight-bold: 700
```

### Border Radius
```css
--radius-sm: 4px   /* Tags, badges */
--radius-md: 6px   /* Buttons, inputs */
--radius-lg: 8px   /* Cards */
--radius-xl: 12px  /* Modals */
--radius-full: 9999px /* Avatars, pills */
```

### Shadows
```css
--shadow-xs: 0 1px 2px rgba(0,0,0,0.04)   /* Subtle depth */
--shadow-sm: 0 1px 3px rgba(0,0,0,0.08)   /* Cards */
--shadow-md: ...                           /* Dropdowns */
--shadow-lg: ...                           /* Modals */
--shadow-focus: 0 0 0 3px rgba(26,26,26,0.1)         /* Primary focus ring */
--shadow-focus-accent: 0 0 0 3px rgba(51,102,255,0.2) /* Accent focus ring */
```

---

## Component Classes Reference

Use these classes — they are already styled by components.css. Don't reinvent them.

### Buttons
```html
<!-- Sizes: btn-sm (24px) | btn-md (32px) | btn-lg (40px) -->
<!-- Variants: btn-primary | btn-secondary | btn-accent | btn-danger | btn-ghost | btn-light -->

<button class="btn btn-primary btn-md">Save Changes</button>
<button class="btn btn-secondary btn-md">Cancel</button>
<button class="btn btn-accent btn-md">Connect</button>
<button class="btn btn-danger btn-md">Delete</button>
<button class="btn btn-ghost btn-md">More options</button>
```

### Inputs
```html
<!-- Heights: input-sm (28px) | default (32px) | input-lg (40px) -->

<div class="input-group">
  <label class="input-label">Email address</label>
  <input type="email" class="input" placeholder="you@example.com">
  <span class="input-hint">We'll never share your email.</span>
</div>

<!-- Error state -->
<div class="input-group input-group-error">
  <label class="input-label">Password</label>
  <input type="password" class="input" value="abc">
  <span class="input-error">Password must be at least 8 characters.</span>
</div>

<!-- Search -->
<div class="search-input-wrapper">
  <input type="search" class="input search-input" placeholder="Search...">
</div>
```

### Tags / Chips
```html
<!-- Colors: tag-gray | tag-blue | tag-green | tag-yellow | tag-red | tag-purple | tag-pink | tag-orange -->

<span class="tag tag-blue">Customer</span>
<span class="tag tag-green">Active</span>
<span class="tag tag-red">Overdue</span>
<span class="tag tag-gray">Draft</span>
```

### Avatars
```html
<!-- Sizes: avatar-xs (20) | avatar-sm (24) | avatar-md (32) | avatar-lg (40) | avatar-xl (56) -->
<!-- Colors: avatar-color-1 through avatar-color-6 (gradient backgrounds) -->

<div class="avatar avatar-md avatar-color-1">JD</div>
<img class="avatar avatar-md" src="photo.jpg" alt="John Doe">

<!-- Avatar group -->
<div class="avatar-group">
  <div class="avatar avatar-sm avatar-color-2">AB</div>
  <div class="avatar avatar-sm avatar-color-4">CD</div>
</div>
```

### Cards
```html
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Card Title</h3>
    <p class="card-subtitle">Optional subtitle</p>
  </div>
  <div class="card-body">
    <!-- content -->
  </div>
  <div class="card-footer">
    <button class="btn btn-primary btn-sm">Action</button>
  </div>
</div>
```

### Navigation
```html
<nav class="nav">
  <div class="nav-section">
    <span class="nav-section-label">Main</span>
    <a href="#" class="nav-item active">
      <span class="nav-item-icon">⊞</span>
      <span class="nav-item-text">Dashboard</span>
    </a>
    <a href="#" class="nav-item">
      <span class="nav-item-icon">◯</span>
      <span class="nav-item-text">People</span>
    </a>
  </div>
</nav>
```

### Banners / Alerts
```html
<!-- Types: banner-info | banner-success | banner-warning | banner-error -->

<div class="banner banner-success">
  <span class="banner-icon">✓</span>
  <div class="banner-content">
    <strong class="banner-title">Saved</strong>
    <p class="banner-description">Your changes have been saved successfully.</p>
  </div>
  <button class="banner-close">×</button>
</div>
```

### Tables
```html
<div class="table-container">
  <table class="table">
    <thead>
      <tr>
        <th class="table-header sortable">Name <span class="sort-arrow">↕</span></th>
        <th class="table-header">Status</th>
        <th class="table-header">Date</th>
      </tr>
    </thead>
    <tbody>
      <tr class="table-row">
        <td class="table-cell">John Doe</td>
        <td class="table-cell"><span class="tag tag-green">Active</span></td>
        <td class="table-cell text-sm" style="color: var(--color-text-secondary)">Mar 20, 2026</td>
      </tr>
    </tbody>
  </table>
</div>
```

### Toggle
```html
<label class="toggle-wrapper">
  <input type="checkbox" class="toggle-input" checked>
  <span class="toggle"></span>
  <span class="toggle-label">Enable notifications</span>
</label>
```

### Modal (via JS)
```html
<!-- Trigger -->
<button class="btn btn-primary" onclick="document.getElementById('myModal').classList.add('open')">
  Open Modal
</button>

<!-- Modal markup — sizes: modal-sm | modal-md | modal-lg | modal-xl -->
<div class="modal-backdrop" id="myModal">
  <div class="modal modal-md">
    <div class="modal-header">
      <h2 class="modal-title">Modal Title</h2>
      <button class="btn btn-ghost btn-sm modal-close" onclick="document.getElementById('myModal').classList.remove('open')">×</button>
    </div>
    <div class="modal-body">
      <!-- content -->
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary btn-md" onclick="document.getElementById('myModal').classList.remove('open')">Cancel</button>
      <button class="btn btn-primary btn-md">Confirm</button>
    </div>
  </div>
</div>
```

---

## Layout Patterns

### Pattern 1 — App Shell with Sidebar (for dashboards and general app UI)

Note: the Computer Shell header sits ABOVE this wrapper. The sidebar here is the
in-page navigation, not the Computer app's global nav.

**Sticky nav rule**: Any left sidebar or top navigation bar must NOT scroll with the page content. Use `overflow:hidden` on the outer wrapper and `overflow-y:auto` only on the main content area — never on the sidebar itself unless the nav items exceed the viewport height. This keeps the nav always visible while the content scrolls independently.

```html
<!-- Wraps everything between the shell header and footer -->
<div style="display:flex; flex:1; overflow:hidden;">

  <!-- In-page sidebar — flex-shrink:0 + no overflow-y keeps it sticky/fixed -->
  <aside style="
    width: 220px; flex-shrink: 0;
    background: var(--color-bg-primary);
    border-right: 1px solid var(--color-border-primary);
    display: flex; flex-direction: column;
    padding: var(--space-4);
    /* overflow-y: auto only if nav items can exceed viewport height */
  ">
    <nav class="nav">
      <div class="nav-section">
        <span class="nav-section-label">Main</span>
        <a href="#" class="nav-item active">
          <span class="nav-item-icon">⊞</span>
          <span class="nav-item-text">Overview</span>
        </a>
        <a href="#" class="nav-item">
          <span class="nav-item-icon">◯</span>
          <span class="nav-item-text">Details</span>
        </a>
      </div>
    </nav>
  </aside>

  <!-- Main content area -->
  <main style="
    flex: 1; overflow-y: auto;
    padding: var(--space-6);
    background: var(--color-bg-secondary);
  ">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-6);">
      <h1 style="font-size:var(--font-size-xl); font-weight:var(--font-weight-semibold);">Page Title</h1>
      <button class="btn btn-primary btn-md">Primary Action</button>
    </div>
    <!-- Content -->
  </main>

</div>
```

### Pattern 2 — Stats Dashboard Row

```html
<div style="display:grid; grid-template-columns:repeat(4,1fr); gap:var(--space-4); margin-bottom:var(--space-6);">
  <!-- Stat card -->
  <div class="card" style="padding:var(--space-4);">
    <p style="font-size:var(--font-size-xs); font-weight:var(--font-weight-medium); color:var(--color-text-secondary); text-transform:uppercase; letter-spacing:var(--letter-spacing-caps); margin-bottom:var(--space-2);">Total Users</p>
    <p style="font-size:var(--font-size-2xl); font-weight:var(--font-weight-semibold); color:var(--color-text-primary);">2,847</p>
    <p style="font-size:var(--font-size-sm); color:var(--color-success); margin-top:var(--space-1);">↑ 12% this month</p>
  </div>
  <!-- repeat for other stats -->
</div>
```

### Pattern 3 — Settings Form Layout

```html
<div style="max-width:560px;">
  <div style="margin-bottom:var(--space-6);">
    <h2 style="font-size:var(--font-size-lg); font-weight:var(--font-weight-semibold); margin-bottom:var(--space-1);">Section Title</h2>
    <p style="font-size:var(--font-size-base); color:var(--color-text-secondary);">Brief description of this settings section.</p>
  </div>

  <!-- Field row -->
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-4); margin-bottom:var(--space-4);">
    <div class="input-group">
      <label class="input-label">First Name</label>
      <input type="text" class="input" value="John">
    </div>
    <div class="input-group">
      <label class="input-label">Last Name</label>
      <input type="text" class="input" value="Doe">
    </div>
  </div>

  <!-- Toggle row -->
  <div style="display:flex; justify-content:space-between; align-items:center; padding:var(--space-4) 0; border-bottom:1px solid var(--color-border-secondary);">
    <div>
      <p style="font-size:var(--font-size-base); font-weight:var(--font-weight-medium);">Email Notifications</p>
      <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary);">Receive updates via email.</p>
    </div>
    <label class="toggle-wrapper">
      <input type="checkbox" class="toggle-input" checked>
      <span class="toggle"></span>
    </label>
  </div>

  <!-- Action row -->
  <div style="display:flex; gap:var(--space-2); margin-top:var(--space-6);">
    <button class="btn btn-primary btn-md">Save Changes</button>
    <button class="btn btn-secondary btn-md">Cancel</button>
  </div>
</div>
```

### Pattern 4 — Table View with Toolbar

```html
<!-- Toolbar -->
<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-4);">
  <div style="display:flex; gap:var(--space-2);">
    <div class="search-input-wrapper" style="width:240px;">
      <input type="search" class="input search-input" placeholder="Search...">
    </div>
    <button class="btn btn-secondary btn-md">Filter</button>
    <button class="btn btn-secondary btn-md">Sort</button>
  </div>
  <button class="btn btn-primary btn-md">+ New</button>
</div>

<!-- Table -->
<div class="card" style="padding:0; overflow:hidden;">
  <div class="table-container">
    <table class="table">
      <!-- ... -->
    </table>
  </div>
</div>
```

### Pattern 5 — CSV Download for Reports & Dashboards

Every report or dashboard that displays tabular data **must** include a working CSV download button for each data set. This is not optional — users need to be able to pull raw data for their own analysis. The download must be fully functional (no placeholder).

Place the download button in the toolbar next to the table it corresponds to. Use the `btn-secondary` variant so it doesn't compete visually with the primary action.

```html
<!-- Toolbar with functional CSV download -->
<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-4);">
  <h2 style="font-size:var(--font-size-lg); font-weight:var(--font-weight-semibold);">Section Title</h2>
  <button class="btn btn-secondary btn-md" onclick="downloadCSV()">↓ Download CSV</button>
</div>

<script>
function downloadCSV() {
  // Build CSV from your actual data array
  var rows = [
    ['Name', 'Status', 'Date'],          // header row
    ['Alice', 'Active', '2026-03-01'],   // data rows — replace with real data
    ['Bob',   'Closed', '2026-03-15'],
  ];
  var csv = rows.map(function(r) {
    return r.map(function(cell) {
      // Wrap in quotes if the value contains commas, quotes, or newlines
      var s = String(cell);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        s = '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }).join(',');
  }).join('\n');

  var blob = new Blob([csv], { type: 'text/csv' });
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement('a');
  a.href     = url;
  a.download = 'report.csv';   // ← give it a meaningful filename
  a.click();
  URL.revokeObjectURL(url);
}
</script>
```

**Rules for CSV downloads:**
- Wire the button to the same data the table is rendering — not a hard-coded snapshot. If the table is filtered or sorted, the download reflects that state.
- Use a descriptive filename (`team-velocity-2026-03.csv`, not `download.csv`).
- If a dashboard has multiple distinct tables or charts with underlying data, each one gets its own download button.
- The download button is always visible — don't hide it behind a menu or tooltip.

---

## Dark Mode

To support dark mode, add `data-theme="dark"` to the `<html>` element. All token values
automatically update. Add a theme toggle button:

```html
<button onclick="document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? '' : 'dark'">
  Toggle Dark Mode
</button>
```

---

## Do's and Don'ts

**DO:**
- Use token variables everywhere — `var(--color-text-primary)` not `#141414`
- Use the 4px spacing grid — `var(--space-2)` not `8px` in inline styles
- Use `.card` for any content container
- Use section labels for nav groups: uppercase, `font-size-xs`, `letter-spacing-caps`
- Use `.btn.btn-ghost` for icon-only actions and tertiary actions
- Keep left nav and top nav **sticky** — use `overflow:hidden` on the layout wrapper and `overflow-y:auto` only on the main content area so nav never scrolls away
- Use semantic color tokens for status: success/warning/error/info
- Add a **working** CSV download button for every table or data set in reports and dashboards (see Pattern 5)
- Always set `body { display:flex; flex-direction:column; min-height:100vh }` so the shell header/footer sit at the top and bottom
- Always set `window.COMPUTER_APP` with a meaningful `name` and `id` before the shell script
- Use design tokens in ALL structural styles so dark mode works automatically

**DON'T:**
- Don't let left nav or top nav scroll with page content — always use the sticky layout pattern above
- Don't add buttons, links, or menu items that don't do anything — no placeholder actions, no `TODO: implement`, no `alert('coming soon')`. If a control can't be fully wired up, omit it entirely. A UI with fewer real controls is always better than one with fake ones.
- Don't hardcode colors like `#333`, `gray`, `blue` anywhere in the output
- Don't use font sizes outside the scale (e.g., `15px` or `17px`)
- Don't use spacing values that aren't multiples of 4px
- Don't mix multiple button variants in one action group (pick a hierarchy)
- Don't use `font-weight: bold` — use the token classes (`font-semibold`, etc.)
- Don't add unnecessary box shadows to flat elements (cards get `shadow-sm` at most)
- Don't use `border-radius` values not in the token scale
- Don't add your own header or footer — the shell provides them
- Don't manually set `data-theme` on `<html>` — the shell handles this
- Don't build your own dark mode toggle — the shell provides one
- Don't set a fixed height on `<body>` — it breaks the shell footer placement

---

## QA Process — MANDATORY

After generating and saving the HTML file, always verify it visually:

1. **Open the file** — run the appropriate command to render it:
   ```bash
   # Take a screenshot using chromium headless
   chromium-browser --headless --disable-gpu --screenshot=/tmp/ui-screenshot.png \
     --window-size=1280,800 "file:///path/to/generated.html" 2>/dev/null || \
   google-chrome --headless --disable-gpu --screenshot=/tmp/ui-screenshot.png \
     --window-size=1280,800 "file:///path/to/generated.html" 2>/dev/null
   ```

2. **Read the screenshot** — use the Read tool on `/tmp/ui-screenshot.png`

3. **Check for these issues:**
   - Are elements using the right colors from the design system (dark text, light backgrounds)?
   - Are components rendering correctly (buttons, inputs, tags look polished)?
   - Is the layout aligned and structured (no overflowing elements, proper spacing)?
   - Are there any unstyled or broken elements?
   - Does the Inter font appear to have loaded?

4. **Fix and re-screenshot** if issues are found — iterate until clean.

If the screenshot command is unavailable, at minimum do a code review:
scan the generated HTML for any hardcoded hex colors, pixel values not on the scale,
or missing design token usage before presenting to the user.

---

## Reference Files

All files live under `{SKILL_DIR}/twenty-ux/`:

| File | Purpose |
|---|---|
| `components/design-tokens.css` | All CSS custom properties — source of truth for tokens |
| `components/components.css` | Component class definitions |
| `components/components.js` | JS component classes (Modal, Toast, Tabs, etc.) |
| `components/computer-shell.js` | **Computer Shell — header, footer, dark mode, pin** |
| `components/demo.html` | Live component showcase — open to see everything rendered |
| `index.html` | Full settings page — reference for complex multi-section layout |
| `.claude/skills/twenty-design-system.md` | Complete design spec (flows, states, keyboard shortcuts, responsive) |

## Troubleshooting

**Shell header/footer not appearing** → Check `body` has `display:flex; flex-direction:column; min-height:100vh`. Also confirm `computer-shell.js` is the last script in `<body>`.

**Dark mode not applying** → Make sure structural elements use `var(--color-bg-*)` tokens, not hardcoded colors. The shell applies `data-theme="dark"` to `<html>` but only design tokens respond to it.

**Layout broken in iframe** → Expected — the shell suppresses header/footer in iframes. Use `?theme=dark` or `?theme=light` in the iframe URL to control the theme instead of the toggle button.

**Pin functionality needed** → Use the ui-publisher skill to publish your page. The artifact viewer provides the pin-to-nav button with PAT authentication.

**Tags (`.tag-gray`, `.tag-blue`, etc.) render without colour** → The `--color-tag-*` custom properties are missing from `:root`. This happens when tokens are hand-written rather than copied from `design-tokens.css`. Fix: add the full `--color-tag-*` block to `:root` and the matching `.tag-gray { background: var(--color-tag-gray); color: var(--color-tag-gray-text); }` classes to the CSS. See Option B pitfall note above.

---

## Security Notes

The UI Builder uses `innerHTML` in several places within the Computer Shell and component library for rendering trusted, static content:

- **SVG icons** — Moon/sun icons, spinner, Computer logo (hard-coded constants)
- **Template strings** — Pre-defined HTML structures for modals, headers, footers
- **Component markup** — Toast notifications, modal dialogs

These are **safe** because:
1. All content is from trusted, static constants defined in the source code
2. No user input is passed to `innerHTML`
3. The shell and components are part of the framework, not user-facing editable code

If you need to display user-provided content in generated pages, always use:
- `textContent` for plain text
- DOM manipulation (`createElement`, `appendChild`) for structured content
- Or sanitize HTML with a library like DOMPurify before setting `innerHTML`

---

## Version History

### v2.0.0 (2026-04-07)
- **BREAKING**: Removed pin functionality from computer-shell.js
  - Pin button no longer appears in generated HTML headers
  - PAT authentication and DevRev API integration removed from shell
  - Pinning now happens exclusively in the artifact viewer (ui-publisher)
- Simplified Computer Shell to focus on: header, footer, dark mode toggle
- Updated all documentation to clarify pinning workflow
- Reduced shell complexity from ~730 lines to ~200 lines
- Removed unnecessary `window.COMPUTER_APP.id` field

### v1.2.0 (2026-04-07)
- Added required documentation sections: Path Resolution, Description, When to Use, Run Instructions, Examples
- Added Version History section
- Added Security Notes section documenting innerHTML usage safety
- Improved frontmatter description
- Bumped version to reflect documentation improvements

### v1.1.0 (2026-04-05)
- Added Computer Shell integration (header, footer, dark mode, pin button)
- Updated templates to include iframe theme inheritance
- Added CSV download pattern for tables/reports
- Improved QA process with screenshot validation

### v1.0.0 (2026-03-31)
- Initial release
- Twenty design system with complete token library
- Component library (buttons, inputs, cards, tables, etc.)
- Layout patterns for common UI structures
- Integration with ui-publisher for automatic publishing
