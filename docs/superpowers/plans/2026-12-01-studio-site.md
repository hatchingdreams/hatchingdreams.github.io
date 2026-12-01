# Studio Site Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the placeholder site with an animated studio home in two languages and restyle the privacy policy.

**Architecture:** Hand written static pages served from the repository root. `base.css` holds identity tokens and shared pieces, `site.css` the home, `policy.css` the policy. `site.js` is progressive enhancement only.

**Tech Stack:** HTML, CSS, inline SVG, plain JavaScript, `node --test` (Node 24, no dependencies).

**Spec:** `docs/superpowers/specs/2026-12-01-studio-site-design.md`

## Global Constraints

- `https://hatchingdreamsgames.com/squirrelrush/privacy/` must not change; `CNAME` and `.nojekyll` stay as they are.
- Policy headings and paragraphs word for word; dates become `1º de dezembro de 2026` and `December 1, 2026`.
- No trackers, cookies, browser storage or third-party requests.
- No comments in any file.
- No build step and no dependencies.
- Home first load under 900 KB.
- Colors: night `#0b0b0e`, shell `#f1efe8`, gold `#fac775`, gold deep `#f2b94e`, ray `#faeeda`.
- Local references are root absolute (`/assets/...`).

## Review Focus

- Script blocked or failing: every section of the home stays visible.
- Reduced motion: no movement, nothing left invisible by an entry animation.
- 320 px wide phone: no horizontal scroll on any page.
- Old link with `#en` or `#pt`: both anchors still exist on the policy.
- Page opened at `/en/` or the policy path: assets still load.

---

### Task 1: Privacy policy in the studio identity

**Files:**
- Create: `tests/site.test.mjs`, `tests/policy-text.json`, `assets/base.css`, `assets/policy.css`, `assets/fonts/baloo2-extrabold.woff`, `assets/fonts/OFL-Baloo2.txt`, `assets/img/favicon.svg`, `assets/img/icon-180.png`
- Modify: `squirrelrush/privacy/index.html`

**Interfaces:**
- Produces: CSS custom properties `--night --shell --gold --gold-deep --ray --display` and classes `.brand .brand-mark .button .skip-link` in `base.css`; font family `Baloo`; test helpers `pages`, `read(path)`, `localReferences(html)`.

- [ ] **Step 1: Record the approved text.** Generate `tests/policy-text.json` from the current policy: the ordered list of the `h1`, `h2`, `p` texts of `#pt` and `#en`, tags removed and spaces collapsed, with only the two dates replaced.
- [ ] **Step 2: Write the failing tests.** `policy keeps the approved text` (extracted list equals the JSON), `policy keeps both language anchors`, `custom domain files are unchanged` (`CNAME` trimmed equals `hatchingdreamsgames.com`), `local references resolve`, `no third party resources` (no `src`, stylesheet, font, preload or CSS `url()` starting with `http` or `//`), `no storage or cookies` (no `document.cookie|localStorage|sessionStorage|indexedDB` in html and js), `pages declare a content security policy` (`default-src 'self'`), `stylesheets honour reduced motion`, `files have no comments` (`<!--`, `/*`, `//` at line start in js).
- [ ] **Step 3: Run** `node --test tests/` — expected FAIL on the date and the content security policy.
- [ ] **Step 4: Build the assets.** Baloo 2 TTF to WOFF 1.0 with a throwaway script in the scratchpad (zlib deflate per table). Favicon from the intro egg path `M120 140 C158 140 172 205 172 238 C172 278 148 300 120 300 C92 300 68 278 68 238 C68 205 82 140 120 140 Z` and its four cracks.
- [ ] **Step 5: Write `base.css`, `policy.css` and the new policy markup** (header with home link, `#pt` `#en` switch, one card per language, back to top, light and dark).
- [ ] **Step 6: Run** `node --test tests/` — expected PASS.
- [ ] **Step 7: Commit** `feat: restyle the privacy policy with the studio identity`

### Task 2: Animated home in two languages

**Files:**
- Create: `en/index.html`, `assets/site.css`, `assets/site.js`, `assets/fonts/lilita-one.ttf`, `assets/fonts/OFL-LilitaOne.txt`, `assets/img/squirrelrush-feature.png`, `assets/img/squirrelrush-{hub,gameplay,helpers}.jpg`, `assets/img/share.jpg`
- Modify: `index.html`, `tests/site.test.mjs`

**Interfaces:**
- Consumes: tokens and classes of `base.css`.
- Produces: section ids `top games studio contact` on both homes.

- [ ] **Step 1: Write the failing tests.** `both homes exist in their language` (`lang="pt-BR"`, `lang="en"`), `both homes share the same structure` (same sequence of tag names and section ids), `homes link each other and the policy`, `homes show the contact address`, `images are described` (every `img` has `alt`, `width`, `height`), `home first load fits the budget` (page plus referenced local files, lazy images excluded, under 900 * 1024 bytes), `home content is visible without script` (hidden reveal state only under `.js`).
- [ ] **Step 2: Run** `node --test tests/` — expected FAIL, `en/index.html` missing.
- [ ] **Step 3: Prepare images** with System.Drawing: screens `Gameplay.png`, `Hub.png`, `Tutorial_5.png` from `Docs/Store/Screenshots` of the game repository to 540x960 JPEG quality 84; feature graphic copied; Lilita One copied. SquirrelRush is read only.
- [ ] **Step 4: Write the homes, `site.css` and `site.js`** following the spec section order and motion rules. `site.js` adds class `js` handling: IntersectionObserver reveal of `[data-reveal]`, click on `[data-egg]` restarts the opening.
- [ ] **Step 5: Run** `node --test tests/` — expected PASS.
- [ ] **Step 6: Commit** `feat: add the animated studio home in Portuguese and English`

### Task 3: Validation and documentation

**Files:**
- Create: `README.md`

- [ ] **Step 1: Serve** the repository root with a throwaway Node static server from the scratchpad and check the three pages at 1280x800 and 375x812, plus 320 px: no horizontal scroll, no console errors, only same-origin requests, reduced motion rule effect. Stop the server.
- [ ] **Step 2: Fix** what the checks show, adding a test first when it is behaviour a test can pin.
- [ ] **Step 3: Write `README.md`:** structure, how to preview, how to test, how publishing works (`develop` then release then `master`), font licenses.
- [ ] **Step 4: Run** `node --test tests/` — expected PASS. Commit `docs: describe the site structure and publishing`.
