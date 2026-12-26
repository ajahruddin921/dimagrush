# AGENTS.md — DimagRush Engineering Rulebook

These rules apply to every human or AI contributor editing the DimagRush repository. Keep changes minimal, verified, and production-safe.

## 1. Tech Stack Discipline
- **Frontend:** Vanilla HTML5, CSS3, and JavaScript (`index.html`, `styles.css`, `banks.js`, `question-engine.js`, `community.js`, `admin.js`). No bundlers, React/Next migrations, or unnecessary npm dependencies.
- **Auth & Database:** Firebase Web Modular SDK v10 via CDN (`firebase-sync.js`) + database-level security in `firestore.rules`.
- **Hosting & Serverless AI:** Cloudflare Pages / Workers (`worker.js`, `wrangler.jsonc`, `functions/api/gemini.js`) calling the Google Gemini API.
- **PWA:** `manifest.json`, `icon.svg`, and `sw.js` (always bump `CACHE_NAME` when shipping frontend updates; never cache Firebase Auth, Firestore, `/api/`, or ad scripts).

## 2. Security & Secrets Hygiene
- **Never hardcode private API keys, tokens, or secrets** in tracked files. Always read server credentials from `context.env.GEMINI_API_KEY` inside `functions/api/gemini.js`.
- Note: `firebaseConfig` in `firebase-sync.js` contains public client-side Web SDK identifiers only — all access control MUST live in `firestore.rules`.
- **Keep `.assetsignore` intact** so internal files (`worker.js`, `functions/`, `firestore.rules`, `wrangler.jsonc`, `.env*`, `.dev.vars*`, `AGENTS.md`) are never served as public static assets.
- **Keep `_headers` intact** with strict security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`).
- **Sanitize all dynamic content** via `escHtml(...)` before assigning `innerHTML` (and render KaTeX only on already-escaped DOM nodes). Never trust client input for `isAdmin`, `isPro`, `role`, `plan`, or credit limits.

## 3. Strict Per-Track Progress Isolation
- **Never store flat global `stage`, `sub`, or `completed` fields.** Every study track must store its progress exclusively under `save.progressByTrack[trackId]`:
  - Streams: `pcm`, `pcb`, `govt`
  - Languages: `german`, `korean`, `japanese`, `french`, `spanish`, `hindi`, `english`
- Keep `seenFps` question-history buckets scoped by stream/track (e.g., `school_${stream}_${goal}_${subject}`) so switching tracks never repeats questions or bleeds progress.
- Preserve per-UID `localStorage` namespacing (`dimagrush_save_${uid}` / `dimagrush_save_guest`) to prevent cross-account XP leakage.
- Keep Super Admin (`ajjubhaibhonu@gmail.com`) checks enforced both in UI and in `firestore.rules`.

## 4. Safe Workflow & Quality Gates
1. **Plan before editing multiple files** — inspect exact targets first and avoid parallel edits to the same file.
2. **Never break existing features** — verify responsive Mobile (`390×844`) and Desktop (`1280×800`) layouts with zero horizontal overflow, dark/light theme contrast, and intact offline fallback behavior.
3. **Run checks before committing/pushing:**
   - Run `node --check` on every modified JS file (and extracted inline scripts from `index.html`).
   - Run CSS brace balance check on `styles.css`.
   - Scan `git diff` to ensure zero leaked secrets or accidental deletions.
4. Keep commits clean, descriptive, and scoped to the task.

## 5. UI/UX Design System (Brilliant.org × Linear × Notion)
- **Anti-AI-Slop Rules:** Never add generic neon/purple-blue gradients, heavy glowing box-shadows, cluttered `backdrop-filter` glassmorphism blur, inconsistent border radii, or decorative emojis in UI headings/buttons (use inline SVG icons or crisp typography).
- **Light Theme Tokens:** Canvas `#F8FAFC`, elevated cards `#FFFFFF`, hairline borders `1px solid #E2E8F0`, primary ink `#0F172A`, secondary ink `#475569`, primary accent Deep Emerald `#0A5C36`.
- **Dark Theme Tokens:** Canvas `#09090B`, elevated cards `#121215`, hairline borders `1px solid #27272A`, primary ink `#FAFAFA`, secondary ink `#A1A1AA`, primary accent Emerald `#10B981`. Never use harsh pure black with neon text.
- **Typography:** `Plus Jakarta Sans` / `Inter` for UI (`letter-spacing: -0.02em` headings, `line-height: 1.6` body) and `JetBrains Mono` with `font-variant-numeric: tabular-nums` for all timers, XP, streaks, scores, and level codes.
- **Elevation, Radii & Tactile Controls:** Subtle `0 1px 2px rgba(0,0,0,0.04)` elevation, disciplined radius scale (`8px` chips/badges, `10px` buttons/inputs, `12px` cards/tiles, `16px` hero/modals), solid tactile buttons with bottom-border press (`translateY(1px)` on `:active`, `150ms` transition), generous `16px–24px` card padding, and `min-height: 44px` mobile tap targets with zero horizontal overflow.
