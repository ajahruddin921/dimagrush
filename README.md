# DimagRush

> Open-source, gamified 3D EdTech web app for high school and competitive exam students (PCM, PCB, JEE/NEET, Govt Exams, and Languages).

DimagRush is a fast, mobile-first Progressive Web App (PWA) with zero build steps. It combines tactile 3D UI design, strict per-track progress isolation, a hybrid non-repeating question engine, and Gemini-powered study tools backed by Firebase and Cloudflare Workers.

---

## ✨ Key Features

- **Interactive 3D UI & Track-Isolated Progress**
  - Responsive mobile bottom-tab app shell (`< 768px`) and full-width desktop layout (`>= 768px`) with dark mode and an interactive pull-cord lamp sign-in screen.
  - Strictly isolated per-track progress (`progressByTrack`) across **Class 6–12** individual tracks, **PCM** / **PCB**, **Govt Exams** (SSC, Railway, Banking Reasoning & Aptitude), and optional **Languages** (German, Japanese, French, Spanish, Hindi, and English) — switching tracks never bleeds levels, stars, scores, or question history.
  - Full **English & Hindi Medium (`हिंदी माध्यम`)** support and Web Speech pronunciation support for languages.
- **AI Study Coach & Photo Doubt Solver**
  - Powered by the **Google Gemini API** through a secure **Cloudflare Worker** proxy (`/api/gemini`) so API keys never touch the browser.
  - Photo Doubt Solver accepts camera or gallery images (client-side compressed) and returns step-by-step explanations.
  - Modular daily/monthly AI credit limits with offline fallback explanations when a live key is not connected.
- **Mistake Notebook & Weak-Topic Re-Test**
  - Automatically logs missed questions with explanations so students can review mistakes and drill weak subjects quickly.
- **Timed Exam Mock Tests & AI Cheat Sheets**
  - Level-paced practice curves, `+15s` time boosts, Boss levels, Bonus Chests, and quick formula/trick cheat sheets.
- **Firebase Authentication & Firestore Real-Time Sync**
  - Optional sign-in with **Google** or **Email/Password** alongside full offline **Guest mode** (`localStorage`).
  - Per-UID storage isolation, `browserLocalPersistence` for PWA sessions, Daily/Weekly/Monthly **4-bucket XP leaderboards**, moderated **Community Hub**, strict Public vs. Private profile separation, and a role-gated Admin Panel enforced via [`firestore.rules`](firestore.rules).

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules, zero bundler)
- **PWA:** Web App Manifest (`manifest.json`) & Service Worker (`sw.js`)
- **Backend & Auth:** Firebase Authentication & Cloud Firestore (Web Modular SDK v10 via CDN)
- **Hosting & Serverless AI Proxy:** Cloudflare Pages & Workers (`worker.js`, `wrangler.jsonc`, `functions/api/gemini.js`)
- **AI Engine:** Google Gemini API (`gemini-2.5-flash` via server-side `GEMINI_API_KEY`)

---

## 📁 Project Structure

```text
dimagrush/
├── index.html              # Single-page app UI & core quiz/track logic
├── styles.css              # Responsive 3D light/dark design system
├── banks.js                # Curated NCERT, JEE Main/Adv, NEET, Govt & Hindi banks
├── question-engine.js      # Hybrid non-repeating procedural question generators
├── firebase-sync.js        # Firebase Auth, Firestore sync & profile privacy layer
├── community.js            # Leaderboard (4-bucket XP) & moderated Community feed
├── admin.js                # Role-gated Super Admin dashboard
├── firestore.rules         # Database-level security & anti-spoofing rules
├── functions/api/gemini.js # Gemini text & vision handler (reads env.GEMINI_API_KEY)
├── worker.js               # Cloudflare Worker entry point routing /api/gemini & assets
├── wrangler.jsonc          # Cloudflare Workers static assets + API config
├── manifest.json           # PWA manifest
├── sw.js                   # Service worker (network-first shell, auth/ad bypass)
└── icon.svg                # Brand logo & favicon
```

---

## 🚀 Getting Started / Local Setup

No `npm install` or build step is required to run the frontend locally.

### 1. Clone the repository

```bash
git clone https://github.com/ajahruddin921/dimagrush.git
cd dimagrush
```

### 2. Run locally

Start any static HTTP server from the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. Guest mode, quizzes, tracks, and offline explanations work immediately without any API keys.

### 3. Configure Firebase (optional — for Auth, Cloud Sync & Hub)

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (**Google** and **Email/Password** providers) and **Cloud Firestore**.
3. Replace the public `firebaseConfig` object in [`firebase-sync.js`](firebase-sync.js) with your own project's Web App configuration. *(Firebase Web config values are client-facing identifiers; access control is enforced by Security Rules.)*
4. Update `ADMIN_EMAIL` in `firebase-sync.js` and the `isAdmin()` email check in [`firestore.rules`](firestore.rules) to your own admin email.
5. Publish [`firestore.rules`](firestore.rules) inside **Firestore Database → Rules**.

### 4. Configure Gemini AI on Cloudflare Workers (never hardcode keys!)

1. Connect the repository to **Cloudflare Workers & Pages** (uses [`wrangler.jsonc`](wrangler.jsonc) and [`worker.js`](worker.js)).
2. Create an API key in [Google AI Studio](https://aistudio.google.com/).
3. In **Cloudflare Dashboard → Workers & Pages → Settings → Variables and Secrets**, add:
   - **Variable name:** `GEMINI_API_KEY`
   - **Value:** *your private Gemini API key* (encrypted secret)
4. Keep **never** committing `.env`, `.dev.vars`, or private keys to Git. [`functions/api/gemini.js`](functions/api/gemini.js) reads the key strictly from `context.env.GEMINI_API_KEY`.
5. For local Worker testing with Wrangler, place the key in a local gitignored `.dev.vars` file (`GEMINI_API_KEY=your_key_here`) and run `npx wrangler dev`.

> **Security Note:** Do not commit private API keys, service account JSON files, or OAuth secrets to the repository. Public Firebase Web SDK config in `firebase-sync.js` is intentionally client-side; all authorization, quota limits, and privacy guarantees are enforced by `firestore.rules`.

---

## 🤝 Contributing

Contributions, bug reports, question bank improvements, and UI enhancements are warmly welcomed!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-improvement`)
3. Test your changes on both mobile (`390×844`) and desktop (`1280×800`) viewports
4. Run syntax checks on modified JS files (`node --check <file>`)
5. Commit your changes and open a Pull Request

If you spot an issue or have an idea for a new subject or language, feel free to open an [issue](https://github.com/ajahruddin921/dimagrush/issues).

---

## 📄 License

This project is open source and licensed under the [MIT License](LICENSE) — Copyright (c) 2026 Ajahruddin.
