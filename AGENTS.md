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
