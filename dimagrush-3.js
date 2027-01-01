/* ============================================================================
   DimagRush 3.1 — Chapter-Wise NCERT Study Controller
   - Full-Screen Chapter Hub (Notes, Formulas, Practice, Test) with rich
     structured topic notes, non-wrapping formula cards, worked examples,
     broad Chapter Test & PYQ center with question palette + mark-for-review.
   - Eye-contact 1-tap "Practice" button on every chapter row in Learn.
   - Home 3-card daily launchpad with accurate active-class mistake context.
   - Balanced 3-mode AI Study Tutor with welcoming starter prompts.
   - Streamlined 3-Step Onboarding Wizard & flat class-aware Profile prefs.
   ============================================================================ */
(function () {
  'use strict';

  const AI_PILLS = [
    { id: 'simple', label: 'Explain Simply', label_hi: 'सरल शब्दों में' },
    { id: 'step', label: 'Solve Step-by-Step', label_hi: 'चरण-दर-चरण हल' },
    { id: 'quiz', label: 'Ask Me Questions', label_hi: 'मुझसे प्रश्न पूछें' }
  ];

  let activeChapterId = null;
  let activeChapterTab = 'notes'; // 'notes' | 'formulas' | 'practice' | 'pyqs' | 'test'
  let activeSciTag = 'all';
  let activePyqYear = 'all'; // 'all' | '2026' | '2025' | '2024' | '2023' | '2022' | '2020'
  let activePyqCount = 'all'; // 10 | 20 | 30 | 50 | 'all' | positive int
  let activeTestCount = 10; // 10 | 20 | 30 | 50 | 'all' | positive int
  let activeAiMode = 'simple';
  let aiChatHistory = [];
  const FREE_AI_LIMIT = 5;

  function setZeroScrollMode(active) {
    const hub = document.getElementById('chapterHubView');
    if (hub) hub.classList.toggle('is-zero-scroll-runner', !!active);
    document.body.classList.toggle('is-zero-scroll-active', !!active);
  }

  function buildUnlimitedPool(primaryPool, fallbackPool, targetCount, isUnlimited, ch) {
    const base = buildSmartQueue(ch.id, primaryPool);
    const extra = fallbackPool && fallbackPool.length
      ? buildSmartQueue(`${ch.id}_rel`, fallbackPool)
      : [];
    const combined = [...base];
    const seenPrompts = new Set(base.map(q => String(q.prompt || '').toLowerCase().trim()));
    extra.forEach(q => {
      const key = String(q.prompt || '').toLowerCase().trim();
      if (key && !seenPrompts.has(key)) {
        seenPrompts.add(key);
        combined.push(q);
      }
    });
    if (!combined.length) return [];
    if (isUnlimited) {
      return combined;
    }
    const want = Math.max(1, Number(targetCount) || combined.length);
    const out = combined.slice(0, want);
    let cycle = 1;
    while (out.length < want) {
      const source = cycle % 2 === 1 && base.length ? base : combined;
      const batch = shuffleArray(source).map((item, i) => shuffleOptionsSafe({
        ...item,
        _qKey: `${item._qKey || item.id}_c${cycle}_${i}`,
        isUnseen: false
      }));
      for (let i = 0; i < batch.length && out.length < want; i++) {
        out.push(batch[i]);
      }
      cycle += 1;
    }
    return out;
  }

  function canUseFreeAi(s) {
    const fb = window.DimagRushFirebase;
    const user = fb?.getCurrentUser?.() || null;
    if (user && (fb?.isAdminUser?.(user) || String(s?.plan || 'free').toLowerCase() === 'pro' || String(s?.plan || 'free').toLowerCase() === 'premium')) {
      return true;
    }
    const today = todayISO();
    if (!s) return true;
    if (s.aiUsageDate !== today) {
      s.aiUsageDate = today;
      s.aiUsageCount = 0;
    }
    return (Number(s.aiUsageCount) || 0) < FREE_AI_LIMIT;
  }

  function consumeFreeAi(s) {
    const fb = window.DimagRushFirebase;
    const user = fb?.getCurrentUser?.() || null;
    if (user && (fb?.isAdminUser?.(user) || String(s?.plan || 'free').toLowerCase() === 'pro' || String(s?.plan || 'free').toLowerCase() === 'premium')) {
      return;
    }
    if (!s) return;
    const today = todayISO();
    if (s.aiUsageDate !== today) {
      s.aiUsageDate = today;
      s.aiUsageCount = 0;
    }
    s.aiUsageCount = (Number(s.aiUsageCount) || 0) + 1;
    persist(false);
  }

  // Lazy-loaded modular data caches (budget-Android fast startup)
  const lazyPromises = {};
  function loadLazyScript(src) {
    if (lazyPromises[src]) return lazyPromises[src];
    lazyPromises[src] = new Promise((resolve) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) { resolve(true); return; }
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = true;
      sc.onload = () => resolve(true);
      sc.onerror = () => { delete lazyPromises[src]; resolve(false); };
      document.head.appendChild(sc);
    });
    return lazyPromises[src];
  }

  async function ensurePyqBank(classLevel) {
    if (classLevel !== 'c10' && classLevel !== 'c12') return null;
    if (window.DimagRushPYQ?.[classLevel]) return window.DimagRushPYQ[classLevel];
    await loadLazyScript(classLevel === 'c10' ? './data/pyq-c10.js' : './data/pyq-c12.js');
    return window.DimagRushPYQ?.[classLevel] || null;
  }

  async function ensureRichBank(classLevel) {
    if (classLevel !== 'c9' && classLevel !== 'c11') return null;
    if (window.DimagRushBanks?.[classLevel]) return window.DimagRushBanks[classLevel];
    await loadLazyScript(classLevel === 'c9' ? './data/bank-c9.js' : './data/bank-c11.js');
    return window.DimagRushBanks?.[classLevel] || null;
  }

  function hasBoardPyqs(ch) {
    return !!ch && (ch.classLevel === 'c10' || ch.classLevel === 'c12') && ch.subject !== 'iq';
  }

  // Anti-Repetition & Smart Shuffle Engine (scoped per UID + chapter in localStorage)
  function getSeenStorageKey() {
    const uid = window.DimagRushFirebase?.getCurrentUser?.()?.uid || 'guest';
    return `dimagrush_seen_ch_v1_${uid}`;
  }

  function readSeenMap() {
    try {
      const raw = localStorage.getItem(getSeenStorageKey());
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) { return {}; }
  }

  function writeSeenMap(map) {
    try { localStorage.setItem(getSeenStorageKey(), JSON.stringify(map)); } catch (_) {}
  }

  function markQuestionSeen(chId, qKey) {
    if (!chId || !qKey) return;
    const map = readSeenMap();
    const list = Array.isArray(map[chId]) ? map[chId] : [];
    if (!list.includes(qKey)) {
      list.push(qKey);
      map[chId] = list.slice(-120);
      writeSeenMap(map);
    }
  }

  function resetSeenForChapter(chId) {
    const map = readSeenMap();
    delete map[chId];
    writeSeenMap(map);
  }

  function questionKey(chId, q, fallbackIdx = 0) {
    if (q?.id) return String(q.id);
    const p = String(q?.prompt || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
    return `${chId}_${p || fallbackIdx}`;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function shuffleOptionsSafe(q) {
    const opts = Array.isArray(q.options) ? q.options.slice() : [];
    const origAns = Number(q.answerIdx) || 0;
    if (opts.length < 2) return { ...q, options: opts, answerIdx: origAns };
    // Avoid shuffling "All of the above" / "Both A and R" type positional options? Keep simple: shuffle if no "Both A and B" wording
    const lockPos = opts.some(o => /\b(all of the above|none of the above|both a and b)\b/i.test(String(o)));
    if (lockPos) return { ...q, options: opts, answerIdx: origAns };
    const indexed = opts.map((text, idx) => ({ text, isAns: idx === origAns }));
    const shuf = shuffleArray(indexed);
    const newAns = Math.max(0, shuf.findIndex(x => x.isAns));
    return { ...q, options: shuf.map(x => x.text), answerIdx: newAns, correctAnswer: shuf[newAns]?.text ?? '' };
  }

  function separateFamilies(list) {
    const pool = list.slice();
    const out = [];
    while (pool.length) {
      const prevFam = out.length ? out[out.length - 1].family : null;
      let pickIdx = pool.findIndex(x => !prevFam || !x.family || x.family !== prevFam);
      if (pickIdx < 0) pickIdx = 0;
      out.push(pool.splice(pickIdx, 1)[0]);
    }
    return out;
  }

  function buildSmartQueue(chId, rawPool) {
    const seenList = new Set(readSeenMap()[chId] || []);
    const unseen = [];
    const seen = [];
    const dedup = new Set();
    rawPool.forEach((raw, idx) => {
      const qk = questionKey(chId, raw, idx);
      const normPrompt = String(raw?.prompt || '').toLowerCase().trim();
      if (!normPrompt || dedup.has(normPrompt)) return;
      dedup.add(normPrompt);
      const item = shuffleOptionsSafe({ ...raw, _qKey: qk, isUnseen: !seenList.has(qk) });
      if (item.isUnseen) unseen.push(item);
      else seen.push(item);
    });
    return [...separateFamilies(shuffleArray(unseen)), ...separateFamilies(shuffleArray(seen))];
  }

  // Inline full-screen quiz / test state inside Chapter Hub
  let chQuizState = null;
  let chTestTimerId = null;

  // Daily 3-question warmup state
  let warmupState = { date: '', idx: 0, answers: {}, items: [] };

  // Full-screen Mistake Revision state
  let mistakeFilter = 'due';
  let mistakeQuiz = null;

  // 3-step onboarding draft
  let wizStep = 1;
  let wizDraft = { medium: 'en', classLevel: 'c10', stream: 'pcm', exam: 'board' };
  let wizReturnToApp = false;
  let returnView = 'learn';

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lc() { return window.DimagRushLearning || null; }
  function study() { return window.DimagRushStudy || null; }
  function getSave() {
    return (typeof window.__getDimagRushSave === 'function') ? window.__getDimagRushSave() : null;
  }
  function persist(immediate = false) {
    if (typeof window.__dimagRushPersistSave === 'function') {
      window.__dimagRushPersistSave(immediate);
    }
  }
  function toast(msg, type = 'info') {
    if (typeof window.DimagRushToast === 'function') window.DimagRushToast(msg, type);
  }
  function renderMath(el) {
    if (!el) return;
    try {
      if (typeof window.__dimagRushRenderMath === 'function') {
        window.__dimagRushRenderMath(el);
      } else if (typeof window.renderMathInElement === 'function') {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false,
          strict: 'ignore'
        });
      }
    } catch (_) {}
  }

  function todayISO() {
    const st = study();
    if (st?.todayLocalISO) return st.todayLocalISO();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getPrefs() {
    const s = getSave();
    const l = lc();
    const med = (s?.medium === 'hi') ? 'hi' : 'en';
    const validClass = l?.normalizeClassId ? l.normalizeClassId(s?.goal) : (['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'].includes(String(s?.goal || '')) ? s.goal : 'c10');
    const isSenior = l ? l.isSeniorClass(validClass) : ['c11', 'c12'].includes(validClass);
    const stream = isSenior ? (s?.stream === 'pcb' ? 'pcb' : 'pcm') : 'pcm';
    const validExams = l ? l.getExamOptionsForClass(validClass, stream).map(e => e.id) : ['board', 'none'];
    const savedExam = String(s?.studyPlan?.exam || '').toLowerCase();
    const exam = validExams.includes(savedExam) ? savedExam : validExams[0];
    return {
      medium: med,
      uiLang: med,
      classLevel: validClass,
      isSenior,
      stream,
      exam,
      classLabel: l?.TRACK_META?.[validClass]?.label || 'Class 10'
    };
  }

  function getDisplayName() {
    const fb = window.DimagRushFirebase;
    const user = fb?.getCurrentUser ? fb.getCurrentUser() : null;
    const prof = fb?.getCachedPublicProfile ? fb.getCachedPublicProfile() : null;
    if (user) {
      const raw = prof?.displayName || user.displayName || (user.email ? user.email.split('@')[0] : 'Student');
      return String(raw).split(/\s+/)[0] || 'Student';
    }
    return getPrefs().medium === 'hi' ? 'विद्यार्थी' : 'Student';
  }

  function ensurePlan(s) {
    if (!s.studyPlan || typeof s.studyPlan !== 'object') {
      s.studyPlan = { targetMin: 15, focusNote: '', exam: 'board', langCourse: 'none', needsClassMigration: false, activeTrackKey: '' };
    }
    return s.studyPlan;
  }

  function getChapterTitle(ch, med) {
    if (!ch) return '';
    return (med === 'hi' && ch.title_hi) ? ch.title_hi : ch.title;
  }

  function getChapterSummary(ch, med) {
    if (!ch) return '';
    return (med === 'hi' && ch.summary_hi) ? ch.summary_hi : ch.summary;
  }

  function examLabel(examId) {
    const p = getPrefs();
    const list = lc()?.getExamOptionsForClass(p.classLevel, p.stream) || [];
    const found = list.find(e => e.id === examId);
    if (!found) return p.isSenior ? 'Board Exam' : 'School Exam';
    return p.medium === 'hi' ? (found.label_hi || found.label) : found.label;
  }

  function getMarkingScheme(prefs) {
    if (prefs.isSenior && (prefs.exam === 'jee' || prefs.exam === 'neet')) {
      return { plus: 4, minus: 1, label: '+4 / −1' };
    }
    return { plus: 1, minus: 0, label: '+1 / 0' };
  }

  function touchStreak(s) {
    if (!s) return;
    const today = todayISO();
    if (s.lastPlayDate !== today) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yIso = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      s.dailyStreak = (s.lastPlayDate === yIso) ? Math.max(1, (Number(s.dailyStreak) || 0) + 1) : 1;
      s.lastPlayDate = today;
      if ((Number(s.dailyStreak) || 0) > (Number(s.bestStreak) || 0)) s.bestStreak = s.dailyStreak;
      if (!Array.isArray(s.playedDays)) s.playedDays = [];
      if (!s.playedDays.includes(today)) s.playedDays.push(today);
      if (s.playedDays.length > 60) s.playedDays = s.playedDays.slice(-60);
    }
  }

  function recordChapterAttempt(ch, questionObj, chosenIdx, isCorrect, isTestMode) {
    const s = getSave();
    if (!s || !ch) return;
    if (!s.chapterStats || typeof s.chapterStats !== 'object') s.chapterStats = {};
    if (!s.chapterStats[ch.id]) {
      s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0, bestScorePct: 0 };
    }
    const cs = s.chapterStats[ch.id];
    cs.attempted = Math.max(0, Number(cs.attempted) || 0) + 1;
    if (isCorrect) cs.correct = Math.max(0, Number(cs.correct) || 0) + 1;

    if (!s.subjStats || typeof s.subjStats !== 'object') s.subjStats = {};
    const sk = ch.subject || 'maths';
    if (!s.subjStats[sk]) s.subjStats[sk] = { r: 0, t: 0 };
    s.subjStats[sk].t = (Number(s.subjStats[sk].t) || 0) + 1;
    if (isCorrect) s.subjStats[sk].r = (Number(s.subjStats[sk].r) || 0) + 1;

    if (!isCorrect && questionObj) {
      if (!Array.isArray(s.mistakes)) s.mistakes = [];
      const st = study();
      const mRecord = {
        prompt: questionObj.prompt,
        eq: questionObj.eq || ch.title,
        sub: ch.title,
        options: Array.isArray(questionObj.options) ? questionObj.options.slice() : [],
        answerIdx: Number(questionObj.answerIdx) || 0,
        answer: questionObj.options?.[questionObj.answerIdx] ?? '',
        yourAnswer: (chosenIdx >= 0 && questionObj.options?.[chosenIdx] !== undefined) ? questionObj.options[chosenIdx] : 'Skipped',
        explain: questionObj.explain || '',
        hint: questionObj.hint || '',
        catKey: ch.subject || 'maths',
        cat: lc()?.getSubjectLabel(ch.subject, 'en', true) || ch.subject,
        chapterId: ch.id,
        chapter: ch.title,
        source: isTestMode ? 'Chapter Test' : 'Chapter Practice',
        date: todayISO()
      };
      if (st?.upsertMistake) {
        s.mistakes = st.upsertMistake(s.mistakes, mRecord);
      } else {
        const exists = s.mistakes.findIndex(x => String(x.prompt || '').toLowerCase() === String(mRecord.prompt || '').toLowerCase());
        if (exists >= 0) s.mistakes[exists] = { ...s.mistakes[exists], ...mRecord, nextReview: todayISO(), revised: false };
        else s.mistakes.unshift({ ...mRecord, id: `m_${Date.now()}`, nextReview: todayISO(), srsStep: 0, revised: false });
        if (s.mistakes.length > 100) s.mistakes = s.mistakes.slice(0, 100);
      }
    }

    const plan = ensurePlan(s);
    plan.lastChapterId = ch.id;
    plan.activeSubject = ch.subject;
    touchStreak(s);
    persist(false);
    if (window.DimagRushIsland?.pulse) {
      window.DimagRushIsland.pulse({
        status: isCorrect ? 'ok' : 'bad',
        label: isCorrect ? '✅ Correct! Progress updated' : '❌ Saved to Mistake Revision'
      });
    }
  }

  // Filter mistakes strictly to active class subjects (hides stale legacy 'Languages' etc.)
  function getActiveClassMistakes(mistakes) {
    const l = lc();
    const p = getPrefs();
    const allowedSubjects = new Set(l ? l.getSubjectsForClass(p.classLevel, p.stream).filter(x => x !== 'pcm_all' && x !== 'pcb_all') : ['maths', 'science', 'sst', 'english', 'iq']);
    const list = Array.isArray(mistakes) ? mistakes : [];
    return list.filter(m => {
      if (m.chapterId && l?.getChapterById) {
        const ch = l.getChapterById(m.chapterId);
        if (ch) return ch.classLevel === p.classLevel;
      }
      const k = String(m.catKey || '').toLowerCase();
      if (k === 'languages' || k === 'german' || k === 'korean') return false;
      return !k || allowedSubjects.has(k);
    });
  }

  // =========================================================================
  // 1. HEADER SYNC
  // =========================================================================
  function renderHeaderMeta() {
    const s = getSave();
    const p = getPrefs();
    const subEl = document.getElementById('topLvlBadge');
    if (subEl) {
      subEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()}`
        : `${p.classLabel} • ${p.medium === 'hi' ? 'Hindi' : 'English'}`;
    }
    const streakEl = document.getElementById('hdrStreak');
    if (streakEl && s) streakEl.textContent = String(Math.max(0, Number(s.dailyStreak) || 0));
  }

  // =========================================================================
  // 2. HOME TAB — STRICTLY 3 CORE CARDS + TIGHT TOP SPACING
  // =========================================================================
  function buildDailyWarmupItems() {
    const l = lc();
    const p = getPrefs();
    if (!l) return [];
    const today = todayISO();
    const seed = parseInt(today.replace(/-/g, ''), 10) || 1;
    const pick = (subj, offset) => {
      const chs = l.getChaptersForSubject(p.classLevel, p.stream, subj, 'all');
      if (!chs.length) return null;
      const ch = chs[(seed + offset) % chs.length];
      const qs = Array.isArray(ch.questions) ? ch.questions : [];
      if (!qs.length) return null;
      const raw = qs[(seed + offset * 3) % qs.length];
      return { ...l.normalizeQuestionMeta(raw, ch), chRef: ch, slotLabel: l.getSubjectLabel(subj, p.medium, true) };
    };
    const items = p.isSenior
      ? [pick(p.stream === 'pcb' ? 'biology' : 'maths', 0), pick('physics', 1), pick('chemistry', 2)].filter(Boolean)
      : [pick('maths', 0), pick('science', 1), pick('iq', 2)].filter(Boolean);
    return items.slice(0, 3);
  }

  function renderHome() {
    const s = getSave();
    const l = lc();
    if (!s || !l) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';

    const greetNameEl = document.getElementById('d3GreetName');
    const greetBadgeEl = document.getElementById('d3ClassBadge');
    const greetStreakEl = document.getElementById('d3StreakVal');
    if (greetNameEl) greetNameEl.textContent = hi ? `नमस्ते, ${getDisplayName()} 👋` : `Hi, ${getDisplayName()} 👋`;
    if (greetBadgeEl) {
      greetBadgeEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'हिंदी' : 'English Medium'} ⌄`
        : `${p.classLabel} • ${hi ? 'हिंदी माध्यम' : 'English Medium'} ⌄`;
    }
    const streak = Math.max(0, Number(s.dailyStreak) || 0);
    const totalXp = Math.max(0, Number(s.totalXP ?? s.xp ?? 0) || 0);
    if (greetStreakEl) greetStreakEl.textContent = `${streak} ${streak === 1 ? 'Day' : 'Days'} • ${totalXp} XP`;

    // Card 1: Continue Chapter
    const relevant = l.getRelevantChapters(p.classLevel, p.stream);
    const lastId = s.studyPlan?.lastChapterId || '';
    const contCh = relevant.find(c => c.id === lastId) || relevant[0] || null;
    if (contCh) {
      const m = l.getChapterMetrics(contCh, s);
      const isNew = m.attempted === 0 && !m.conceptRead;
      const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setT('d3ContinueTag', isNew ? (hi ? 'शुरू करें ✨' : 'Start Here ✨') : (hi ? 'जारी रखें ✨' : 'In Progress ✨'));
      setT('d3ContinueTitle', getChapterTitle(contCh, p.medium));
      setT('d3ContinueSub', `${l.getSubjectLabel(contCh.subject, p.medium, false)} • Ch ${contCh.chapterNo}`);
      setT('d3ContinuePct', `${m.pct}%`);
      const totalTopics = Math.max(10, (Array.isArray(contCh.topics) && contCh.topics.length) || 10);
      const doneTopics = Math.round((m.pct / 100) * totalTopics);
      setT('iosHeroTopicsTxt', hi ? `${doneTopics} / ${totalTopics} विषय पूर्ण` : `${doneTopics} / ${totalTopics} Topics completed`);
      const bar = document.getElementById('d3ContinueBar');
      if (bar) bar.style.width = `${Math.max(isNew ? 0 : 4, m.pct)}%`;
      const btn = document.getElementById('d3ContinueBtn');
      if (btn) {
        btn.textContent = isNew
          ? (hi ? `अध्याय ${contCh.chapterNo} शुरू करें →` : `Start Chapter ${contCh.chapterNo} →`)
          : (hi ? `अध्याय ${contCh.chapterNo} जारी रखें →` : `Continue Chapter ${contCh.chapterNo} →`);
        btn.dataset.chId = contCh.id;
      }
    }

    // Card 2: Mistake Revision (strictly scoped to active class subjects)
    const activeMistakes = getActiveClassMistakes(s.mistakes);
    const st = study();
    const today = todayISO();
    const dueList = st?.filterMistakes ? st.filterMistakes(activeMistakes, 'due', today) : activeMistakes.filter(m => !m.revised);
    const dueCount = dueList.length;
    const misBadgeEl = document.getElementById('d3MistakeBadge');
    const misValEl = document.getElementById('d3MistakeCount');
    const misSubEl = document.getElementById('d3MistakeSub');
    const misBtnEl = document.getElementById('d3MistakeBtn');
    if (misBadgeEl) {
      misBadgeEl.textContent = dueCount > 0 ? `${dueCount} Due` : (hi ? 'सभी पूर्ण' : 'All Clear');
      misBadgeEl.classList.toggle('is-mint', dueCount === 0);
      misBadgeEl.classList.toggle('is-amber', dueCount > 0);
    }
    if (misValEl) {
      misValEl.textContent = dueCount > 0
        ? `${dueCount} ${dueCount === 1 ? 'Question' : 'Questions'} Due`
        : `${activeMistakes.length} Saved (${p.classLabel})`;
    }
    if (misSubEl) {
      if (dueCount > 0) {
        const chNames = [...new Set(dueList.map(m => m.chapter || m.sub || l.getSubjectLabel(m.catKey, p.medium, true)).filter(Boolean))].slice(0, 2);
        misSubEl.textContent = chNames.length ? `${chNames.join(' • ')} • Boost your IQ score` : 'Boost your IQ score';
      } else if (activeMistakes.length > 0) {
        const chNames = [...new Set(activeMistakes.map(m => m.chapter || l.getSubjectLabel(m.catKey, p.medium, true)).filter(Boolean))].slice(0, 2);
        misSubEl.textContent = `${chNames.join(' • ')} • ${hi ? 'कल दोहराएँ' : 'Scheduled for spaced review'}`;
      } else {
        misSubEl.textContent = hi ? 'अपना IQ स्कोर बढ़ाएँ' : 'Boost your IQ score';
      }
    }
    if (misBtnEl) {
      misBtnEl.textContent = dueCount > 0 ? (hi ? 'रिवीज़न शुरू करें →' : 'Revise Now →') : (hi ? 'नोटबुक देखें →' : 'Open Notebook →');
    }

    // Card 3: Daily 3-Question Warmup
    const warmupKey = `${today}_${p.classLevel}_${p.stream}_${p.medium}`;
    if (warmupState.date !== warmupKey) {
      warmupState = { date: warmupKey, idx: 0, answers: {}, items: buildDailyWarmupItems() };
    }
    renderWarmupCard();
    window.DimagRushIsland?.sync?.();
  }

  function renderWarmupCard() {
    const body = document.getElementById('d3WarmupBody');
    const prog = document.getElementById('d3WarmupProg');
    const ringsWrap = document.getElementById('iosChallengeRings');
    if (!body) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const items = warmupState.items || [];
    const doneCount = Object.keys(warmupState.answers).length;
    if (prog) prog.textContent = `${doneCount} / ${items.length || 3} ${hi ? 'पूर्ण' : 'Completed'}`;
    if (ringsWrap) {
      const dots = ringsWrap.querySelectorAll('.ios-ring-dot');
      dots.forEach((dot, idx) => {
        dot.classList.remove('is-right', 'is-wrong');
        dot.textContent = '';
        const ans = warmupState.answers[idx];
        if (ans !== undefined && items[idx]) {
          const ok = ans === items[idx].answerIdx;
          dot.classList.add(ok ? 'is-right' : 'is-wrong');
          dot.textContent = ok ? '✓' : '✕';
        }
      });
    }
    window.DimagRushIsland?.setDailyDone?.(doneCount);
    if (!items.length) {
      body.innerHTML = `<div class="d3-muted">Open a chapter in Learn to unlock daily challenge questions.</div>`;
      return;
    }

    if (warmupState.idx >= items.length) {
      const right = items.reduce((acc, q, i) => acc + (warmupState.answers[i] === q.answerIdx ? 1 : 0), 0);
      body.innerHTML = `
        <div class="d3-warmup-done">
          <div class="d3-warmup-score mono tabular">${right} / ${items.length}</div>
          <div class="d3-warmup-done-title">${hi ? 'आज का वार्मअप पूरा!' : 'Daily Warmup Complete'}</div>
          <p class="d3-muted">${hi ? 'गलत उत्तर अपने आप Mistake Revision में सहेज दिए गए हैं।' : 'Incorrect answers were saved automatically to Mistake Revision.'}</p>
          <button type="button" id="d3WarmupRedoBtn" class="btn btn-outline btn-sm">${hi ? 'फिर से देखें' : 'Review Answers'}</button>
        </div>
      `;
      document.getElementById('d3WarmupRedoBtn')?.addEventListener('click', () => {
        warmupState.idx = 0;
        renderWarmupCard();
      });
      return;
    }

    const q = items[warmupState.idx];
    const picked = warmupState.answers[warmupState.idx];
    const answered = picked !== undefined;
    body.innerHTML = `
      <div class="d3-warmup-meta">
        <span class="d3-tag-ice">${esc(q.slotLabel || q.cat)}</span>
        <span class="mono tabular d3-muted">Q${warmupState.idx + 1} of ${items.length}</span>
      </div>
      <div class="d3-warmup-q">${esc(q.prompt)}</div>
      <div class="d3-warmup-opts">
        ${q.options.map((opt, oi) => {
          let cls = 'd3-opt-btn';
          if (answered) {
            if (oi === q.answerIdx) cls += ' is-right';
            else if (oi === picked) cls += ' is-wrong';
          }
          return `<button type="button" class="${cls}" data-wu-opt="${oi}" ${answered ? 'disabled' : ''}>
            <span class="d3-opt-key">${String.fromCharCode(65 + oi)}</span>
            <span>${esc(opt)}</span>
          </button>`;
        }).join('')}
      </div>
      ${answered ? `
        <div class="d3-explain-box ${picked === q.answerIdx ? 'is-right' : 'is-wrong'}">
          <strong>${picked === q.answerIdx ? (hi ? 'सही उत्तर!' : 'Correct!') : (hi ? 'सही उत्तर:' : 'Correct Answer:')}</strong>
          ${picked !== q.answerIdx ? `<span> ${esc(q.options[q.answerIdx])} — </span>` : ' '}
          <span>${esc(q.explain)}</span>
        </div>
        <div class="d3-warmup-nav">
          ${warmupState.idx > 0 ? `<button type="button" id="d3WuPrev" class="btn btn-outline btn-sm">${hi ? 'पिछला' : 'Back'}</button>` : '<span></span>'}
          <button type="button" id="d3WuNext" class="btn btn-primary btn-sm">${warmupState.idx < items.length - 1 ? (hi ? 'अगला प्रश्न' : 'Next Question') : (hi ? 'परिणाम देखें' : 'See Result')}</button>
        </div>
      ` : ''}
    `;
    renderMath(body);

    body.querySelectorAll('[data-wu-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (warmupState.answers[warmupState.idx] !== undefined) return;
        const chosen = Number(btn.dataset.wuOpt);
        warmupState.answers[warmupState.idx] = chosen;
        if (q.chRef) recordChapterAttempt(q.chRef, q, chosen, chosen === q.answerIdx, false);
        renderHeaderMeta();
        renderWarmupCard();
      });
    });
    document.getElementById('d3WuPrev')?.addEventListener('click', () => {
      warmupState.idx = Math.max(0, warmupState.idx - 1);
      renderWarmupCard();
    });
    document.getElementById('d3WuNext')?.addEventListener('click', () => {
      warmupState.idx += 1;
      renderWarmupCard();
    });
  }

  // =========================================================================
  // 3. LEARN TAB — FULL NCERT CHAPTER LIST + EYE-CONTACT "PRACTICE" BUTTON
  // =========================================================================
  function getActiveSubject() {
    const s = getSave();
    const l = lc();
    const p = getPrefs();
    const allowed = l ? l.getSubjectsForClass(p.classLevel, p.stream) : ['maths', 'science', 'sst', 'english', 'iq'];
    const savedSubj = s?.studyPlan?.activeSubject || '';
    if (allowed.includes(savedSubj)) return savedSubj;
    return allowed[0];
  }

  function renderLearn() {
    const s = getSave();
    const l = lc();
    if (!s || !l) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const subjects = l.getSubjectsForClass(p.classLevel, p.stream);
    let subj = getActiveSubject();
    if (!subjects.includes(subj)) subj = subjects[0];

    const ctxEl = document.getElementById('d3LearnContext');
    const allSubjChs = l.getChaptersForSubject(p.classLevel, p.stream, subj, 'all');
    const subjDoneCount = allSubjChs.filter(c => l.getChapterMetrics(c, s).statusKey === 'mastered').length;
    if (ctxEl) {
      const chCount = allSubjChs.length;
      ctxEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${examLabel(p.exam)} • ${chCount} Chapters`
        : `${p.classLabel} • ${examLabel(p.exam)} • ${chCount} NCERT Chapters`;
    }
    const donePill = document.getElementById('iosLearnDonePill');
    if (donePill) {
      donePill.textContent = `🏆 ${subjDoneCount}/${allSubjChs.length} Completed`;
    }

    const rail = document.getElementById('d3SubjectRail');
    if (rail) {
      rail.innerHTML = subjects.map(sub => {
        const active = sub === subj;
        const emoji = window.DimagRushArt?.getSubjectEmoji ? window.DimagRushArt.getSubjectEmoji(sub) : '📘';
        const label = l.getSubjectLabel(sub, p.medium, true);
        return `<button type="button" class="neo-cat-pill d3-subj-pill ${active ? 'active' : ''}" data-d3-subj="${esc(sub)}" aria-pressed="${active ? 'true' : 'false'}">
          <span aria-hidden="true">${emoji}</span>
          <span>${esc(label)}</span>
        </button>`;
      }).join('');
      rail.querySelectorAll('[data-d3-subj]').forEach(btn => {
        btn.addEventListener('click', () => {
          ensurePlan(s).activeSubject = btn.dataset.d3Subj;
          activeSciTag = 'all';
          persist(false);
          renderLearn();
        });
      });
    }

    const sciWrap = document.getElementById('d3SciTagRow');
    const showSciTags = !p.isSenior && (p.classLevel === 'c9' || p.classLevel === 'c10') && subj === 'science';
    if (sciWrap) {
      sciWrap.classList.toggle('hidden', !showSciTags);
      if (showSciTags) {
        const tags = [
          { id: 'all', label: hi ? 'सभी' : 'All' },
          { id: 'physics', label: hi ? 'भौतिकी' : 'Physics' },
          { id: 'chemistry', label: hi ? 'रसायन' : 'Chemistry' },
          { id: 'biology', label: hi ? 'जीव विज्ञान' : 'Biology' }
        ];
        sciWrap.innerHTML = tags.map(t => `<button type="button" class="d3-subtag-chip ${activeSciTag === t.id ? 'active' : ''}" data-sci-tag="${t.id}">${esc(t.label)}</button>`).join('');
        sciWrap.querySelectorAll('[data-sci-tag]').forEach(btn => {
          btn.addEventListener('click', () => {
            activeSciTag = btn.dataset.sciTag || 'all';
            renderLearn();
          });
        });
      }
    }

    const listEl = document.getElementById('d3ChapterList');
    if (!listEl) return;
    const chapters = l.getChaptersForSubject(p.classLevel, p.stream, subj, showSciTags ? activeSciTag : 'all');
    if (!chapters.length) {
      listEl.innerHTML = `<div class="d3-panel-card">${hi ? 'इस विषय के लिए कोई अध्याय नहीं मिला।' : 'No chapters found for this filter.'}</div>`;
      return;
    }

    listEl.innerHTML = chapters.map(ch => {
      const m = l.getChapterMetrics(ch, s);
      const statusCls = m.statusKey === 'mastered' ? 'is-mint' : m.statusKey === 'in_progress' ? 'is-amber' : '';
      const illus = window.DimagRushArt?.getChapterIllustration ? window.DimagRushArt.getChapterIllustration(ch) : '';
      return `
        <article class="d3-chapter-card" data-open-ch="${esc(ch.id)}" role="button" tabindex="0">
          <div class="ios-ch-body-grid">
            <div class="ios-ch-info">
              <span class="ios-ch-status-chip ${statusCls} mono tabular">Ch ${ch.chapterNo} • ${esc(m.status)}</span>
              <h3 class="d3-ch-title">${esc(getChapterTitle(ch, p.medium))}</h3>
              <p class="d3-ch-summary">${esc(getChapterSummary(ch, p.medium))}</p>
            </div>
            <div class="ios-ch-illus">${illus}</div>
          </div>
          <div class="ios-ch-footer-row">
            <div class="ios-ch-left-prog">
              <span class="d3-ch-cta">📄 ${hi ? 'नोट्स व सूत्र' : 'Notes & Formulas'} <svg class="icon icon-xs"><use href="#i-chevron-right"/></svg></span>
              <div class="ios-ch-bar-line">
                <div class="d3-ch-bar"><span style="width:${Math.max(m.pct > 0 ? 4 : 0, m.pct)}%"></span></div>
                <span class="ios-ch-pct">${m.pct}%</span>
              </div>
            </div>
            <button type="button" class="d3-quick-prac-btn ios-spring" data-quick-prac="${esc(ch.id)}">${hi ? 'अभ्यास' : 'Practice'}</button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('[data-open-ch]').forEach(card => {
      const open = () => openChapterHub(card.dataset.openCh, 'notes', 'learn');
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-quick-prac]')) return;
        open();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
    listEl.querySelectorAll('[data-quick-prac]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openChapterHub(btn.dataset.quickPrac, 'practice', 'learn');
      });
    });
  }

  // =========================================================================
  // 4. FULL-SCREEN CHAPTER HUB (Notes | Formulas | Practice | Test)
  // =========================================================================
  function stopChTimer() {
    if (chTestTimerId) {
      clearInterval(chTestTimerId);
      chTestTimerId = null;
    }
  }

  function openChapterHub(chapterId, tab = 'notes', fromView = 'learn') {
    const l = lc();
    const s = getSave();
    const ch = l?.getChapterById(chapterId);
    if (!ch || !s) return;
    stopChTimer();
    activeChapterId = ch.id;
    activePyqYear = 'all';
    const allowPyq = hasBoardPyqs(ch);
    activeChapterTab = ['notes', 'formulas', 'practice', 'pyqs', 'test'].includes(tab)
      ? (tab === 'pyqs' && !allowPyq ? 'practice' : tab)
      : 'notes';
    returnView = fromView || 'learn';
    chQuizState = null;

    const plan = ensurePlan(s);
    plan.lastChapterId = ch.id;
    plan.activeSubject = ch.subject;
    persist(false);

    if (typeof window.__dimagRushShowView === 'function') {
      window.__dimagRushShowView('chapterHub');
    }
    renderChapterHub();
  }

  function closeChapterHub() {
    stopChTimer();
    chQuizState = null;
    setZeroScrollMode(false);
    if (typeof window.__dimagRushShowView === 'function') {
      window.__dimagRushShowView(returnView || 'learn');
    }
  }

  function renderStructuredNotes(ch, s, hi) {
    const m = lc().getChapterMetrics(ch, s);
    const roadmap = Array.isArray(ch.roadmap) && ch.roadmap.length ? ch.roadmap : (ch.concepts || []);
    const topics = Array.isArray(ch.topics) && ch.topics.length
      ? ch.topics
      : [{ title: `Topic 1: ${ch.title}`, summary: ch.intro || ch.summary, points: ch.notes || [], rule: (ch.concepts && ch.concepts[0]) || '' }];
    const takeaways = Array.isArray(ch.examPoints) ? ch.examPoints : [];
    const mistakes = Array.isArray(ch.commonMistakes) ? ch.commonMistakes : [];

    return `
      <div class="d3-fs-card d3-note-section">
        <div class="d3-note-step">1</div>
        <h3 class="d3-sec-heading">${hi ? 'अध्याय रोडमैप एवं उद्देश्य' : 'Chapter Roadmap & Learning Objectives'}</h3>
        <p class="d3-body-text">${esc(ch.intro || ch.summary)}</p>
        ${roadmap.length ? `<ul class="d3-clean-list">${roadmap.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      </div>

      <div class="d3-section-eyebrow" style="margin:6px 2px 0;">2. ${hi ? 'विषय-वार विस्तृत नोट्स' : 'Topic-by-Topic Detailed Notes'}</div>
      ${topics.map(t => `
        <div class="d3-fs-card d3-topic-card">
          <h4 class="d3-topic-title">${esc(t.title)}</h4>
          <p class="d3-body-text">${esc(t.summary || '')}</p>
          ${Array.isArray(t.points) && t.points.length ? `<ul class="d3-clean-list">${t.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
          ${t.rule ? `<div class="d3-rule-callout"><strong>${hi ? 'मुख्य नियम:' : 'Key Rule:'}</strong> ${esc(t.rule)}</div>` : ''}
        </div>
      `).join('')}

      ${(takeaways.length || mistakes.length) ? `
        <div class="d3-fs-card is-highlight">
          <h3 class="d3-sec-heading">3. ${hi ? 'परीक्षा मुख्य बिंदु एवं सामान्य गलतियाँ' : 'NCERT Exam Takeaways & Common Mistakes'}</h3>
          ${takeaways.length ? `<div class="d3-sub-label">${hi ? 'याद रखने योग्य बिंदु' : 'Important Takeaways'}</div><ul class="d3-clean-list">${takeaways.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${mistakes.length ? `<div class="d3-sub-label" style="margin-top:10px;color:#A13232;">${hi ? 'इन गलतियों से बचें' : 'Common Mistakes to Avoid'}</div><ul class="d3-clean-list is-warn">${mistakes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        </div>
      ` : ''}

      <button type="button" id="d3MarkReadBtn" class="btn ${m.conceptRead ? 'btn-outline' : 'btn-primary'} btn-block">
        ${m.conceptRead ? (hi ? 'नोट्स पूर्ण चिह्नित ✓' : 'Notes Marked as Read ✓') : (hi ? 'नोट्स पूर्ण चिह्नित करें' : 'Mark Notes as Read')}
      </button>
    `;
  }

  function renderStructuredFormulas(ch, hi) {
    const formulas = Array.isArray(ch.formulas) ? ch.formulas : [];
    if (!formulas.length) {
      return `<div class="d3-fs-card">${hi ? 'इस अध्याय के लिए कोई सूत्र सूचीबद्ध नहीं है।' : 'No formula cards are listed for this chapter.'}</div>`;
    }
    return formulas.map((f, i) => {
      const symRows = Array.isArray(f.symbols)
        ? f.symbols
        : (f.symbols ? [{ sym: 'Notation', desc: String(f.symbols) }] : []);
      const ex = f.example && typeof f.example === 'object' ? f.example : (f.example ? { given: '', formula: f.expr, steps: [String(f.example)], answer: '' } : null);
      return `
        <div class="d3-formula-card">
          <div class="d3-formula-head">
            <h3 class="d3-formula-name">${esc(f.name || `Formula ${i + 1}`)}</h3>
            <span class="d3-tag-ice">${esc(f.topicTag || f.units || 'Key Formula')}</span>
          </div>
          <div class="d3-formula-scroll">
            <div class="d3-formula-expr mono">${esc(f.expr || '')}</div>
          </div>
          ${symRows.length ? `
            <div class="d3-sym-table">
              ${symRows.map(r => `<div class="d3-sym-row"><span class="d3-sym-key mono">${esc(r.sym)}</span><span class="d3-sym-desc">${esc(r.desc)}</span></div>`).join('')}
            </div>
          ` : ''}
          ${f.units ? `<div class="d3-formula-unit"><strong>${hi ? 'इकाई / शर्त:' : 'Units / Validity:'}</strong> ${esc(f.units)}</div>` : ''}
          ${ex ? `
            <div class="d3-worked-box">
              <div class="d3-sub-label">${hi ? 'हल किया गया उदाहरण' : 'Step-by-Step Worked Example'}</div>
              ${ex.given ? `<div class="d3-ex-line"><strong>${hi ? 'दिया है:' : 'Given:'}</strong> ${esc(ex.given)}</div>` : ''}
              ${ex.formula ? `<div class="d3-ex-line"><strong>${hi ? 'सूत्र:' : 'Formula:'}</strong> <span class="mono">${esc(ex.formula)}</span></div>` : ''}
              ${Array.isArray(ex.steps) && ex.steps.length ? `<ol class="d3-ex-steps">${ex.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>` : ''}
              ${ex.answer ? `<div class="d3-ex-ans"><strong>${hi ? 'अंतिम उत्तर:' : 'Final Answer:'}</strong> ${esc(ex.answer)}</div>` : ''}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  async function renderPyqTab(ch, body, nextActionBtn) {
    setZeroScrollMode(false);
    const p = getPrefs();
    const hi = p.medium === 'hi';
    body.innerHTML = `<div class="d3-fs-card" style="text-align:center;">Loading ${p.classLabel} Board PYQs...</div>`;
    const bank = await ensurePyqBank(ch.classLevel);
    if (activeChapterId !== ch.id || activeChapterTab !== 'pyqs') return;

    const allChPyqs = (bank && Array.isArray(bank[ch.id])) ? bank[ch.id] : [];
    const fallbackChQs = Array.isArray(ch.questions) ? ch.questions : [];
    if (!allChPyqs.length && !fallbackChQs.length) {
      body.innerHTML = `<div class="d3-fs-card">No Board PYQs mapped for this chapter yet.</div>`;
      return;
    }

    const years = ['2026', '2025', '2024', '2023', '2022', '2020', 'all'];
    const filteredForYear = activePyqYear === 'all'
      ? allChPyqs
      : allChPyqs.filter(q => String(q.year) === String(activePyqYear));
    const countLabel = activePyqCount === 'all' ? (hi ? 'असीमित' : 'All / Unlimited') : `${activePyqCount} Questions`;

    body.innerHTML = `
      <div class="d3-fs-card ios-setup-picker-card">
        <div class="d3-pyq-top-note is-in-card">
          <span>${p.classLabel} • ${esc(getChapterTitle(ch, p.medium))} PYQs</span>
          <button type="button" id="d3ResetPyqHistBtn" class="d3-link-btn">Reset History</button>
        </div>

        <div class="ios-picker-step">
          <div class="ios-picker-step-label">
            <span class="ios-step-badge">1</span>
            <span>${hi ? 'PYQ वर्ष चुनें' : 'Select PYQ Year'}</span>
          </div>
          <div class="ios-year-grid" role="radiogroup" aria-label="Select PYQ year">
            ${years.map(y => {
              const lbl = y === 'all' ? (hi ? 'सभी वर्ष' : 'All Years') : y;
              const yCnt = y === 'all' ? allChPyqs.length : allChPyqs.filter(q => String(q.year) === y).length;
              const on = String(activePyqYear) === y;
              return `<button type="button" class="d3-year-pill ${on ? 'active' : ''}" data-pyq-year="${y}" aria-pressed="${on ? 'true' : 'false'}">
                <span>${lbl}</span>
                <small class="mono tabular">${yCnt > 0 ? yCnt : 'Mix'}</small>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="ios-picker-step">
          <div class="ios-picker-step-label">
            <span class="ios-step-badge">2</span>
            <span>${hi ? 'आप कितने प्रश्न हल करना चाहते हैं?' : 'How many questions do you want?'}</span>
          </div>
          <div class="ios-count-pills" role="radiogroup" aria-label="Number of PYQ questions">
            ${[10, 20, 30, 50, 'all'].map(cnt => {
              const lbl = cnt === 'all' ? (hi ? 'सभी / असीमित' : 'All / Unlimited') : String(cnt);
              const on = String(activePyqCount) === String(cnt);
              return `<button type="button" class="ios-count-pill ${on ? 'active' : ''}" data-pyq-count="${cnt}" aria-pressed="${on ? 'true' : 'false'}">${lbl}</button>`;
            }).join('')}
          </div>
          <div class="ios-custom-count-row">
            <label for="d3PyqCustomCount">${hi ? 'कस्टम संख्या (कोई सीमा नहीं):' : 'Custom count (no limit):'}</label>
            <input id="d3PyqCustomCount" type="number" min="1" inputmode="numeric" class="ios-custom-num-input mono tabular" placeholder="e.g. 75" value="${activePyqCount !== 'all' ? esc(activePyqCount) : ''}" />
          </div>
        </div>

        <button type="button" id="d3StartPyqRunBtn" class="btn btn-primary btn-block ios-start-run-btn">
          <span>${hi ? `PYQ अभ्यास शुरू करें (${countLabel}) →` : `Start PYQ Practice (${countLabel}) →`}</span>
        </button>
        <p class="ios-picker-note">${hi ? 'कोई 5/10/15 सीमा नहीं — चुने हुए वर्ष के बाद संबंधित अध्याय व नए विकल्प-क्रम के साथ असीमित अभ्यास जारी रहता है।' : 'Zero 5/10/15 caps — after static bank items, fresh non-repeating variations & related chapter sets keep your session unlimited.'}</p>
      </div>
    `;

    body.querySelectorAll('[data-pyq-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        activePyqYear = btn.dataset.pyqYear;
        renderPyqTab(ch, body, nextActionBtn);
      });
    });

    body.querySelectorAll('[data-pyq-count]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.pyqCount;
        activePyqCount = val === 'all' ? 'all' : Math.max(1, parseInt(val, 10) || 10);
        renderPyqTab(ch, body, nextActionBtn);
      });
    });

    document.getElementById('d3PyqCustomCount')?.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      if (!Number.isNaN(v) && v >= 1) {
        activePyqCount = v;
        const startBtn = document.getElementById('d3StartPyqRunBtn');
        if (startBtn) startBtn.textContent = hi ? `PYQ अभ्यास शुरू करें (${v} Questions) →` : `Start PYQ Practice (${v} Questions) →`;
      }
    });

    document.getElementById('d3ResetPyqHistBtn')?.addEventListener('click', () => {
      resetSeenForChapter(ch.id);
      toast('Chapter practice & PYQ history cleared.', 'ok');
    });

    document.getElementById('d3StartPyqRunBtn')?.addEventListener('click', () => {
      const customRaw = document.getElementById('d3PyqCustomCount')?.value;
      const customNum = parseInt(customRaw, 10);
      const finalCount = (!Number.isNaN(customNum) && customNum >= 1) ? customNum : activePyqCount;
      startChapterQuiz(ch, 'pyq', { year: activePyqYear, count: finalCount, pyqBank: bank });
    });

    if (nextActionBtn) {
      nextActionBtn.textContent = hi ? 'PYQ शुरू करें →' : 'Start PYQ →';
      nextActionBtn.disabled = false;
      nextActionBtn.onclick = () => document.getElementById('d3StartPyqRunBtn')?.click();
    }
    renderMath(body);
  }

  function renderChapterHub() {
    const l = lc();
    const s = getSave();
    const ch = l?.getChapterById(activeChapterId);
    if (!ch || !s) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const allowPyq = hasBoardPyqs(ch);

    const titleEl = document.getElementById('d3HubTitle');
    const subEl = document.getElementById('d3HubSub');
    if (titleEl) titleEl.textContent = getChapterTitle(ch, p.medium);
    if (subEl) subEl.textContent = `${p.classLabel} • ${l.getSubjectLabel(ch.subject, p.medium, true)} • Ch ${ch.chapterNo}`;

    // Conditionally show PYQs tab ONLY for Class 10 & Class 12 academic chapters
    const tabsBar = document.querySelector('#chapterHubView .d3-hub-tabs');
    if (tabsBar) tabsBar.classList.toggle('is-5tabs', allowPyq);
    document.querySelectorAll('[data-ch-tab]').forEach(btn => {
      if (btn.dataset.chTab === 'pyqs') btn.classList.toggle('hidden', !allowPyq);
      const on = btn.dataset.chTab === activeChapterTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const body = document.getElementById('d3HubBody');
    const nextActionBtn = document.getElementById('d3HubNextBtn');
    if (!body) return;

    if (activeChapterTab === 'notes') {
      setZeroScrollMode(false);
      body.innerHTML = renderStructuredNotes(ch, s, hi);
      document.getElementById('d3MarkReadBtn')?.addEventListener('click', () => {
        if (!s.chapterStats) s.chapterStats = {};
        if (!s.chapterStats[ch.id]) s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0, bestScorePct: 0 };
        s.chapterStats[ch.id].conceptRead = true;
        touchStreak(s);
        persist(false);
        toast(hi ? 'नोट्स पूर्ण चिह्नित।' : 'Notes marked as read.', 'ok');
        renderChapterHub();
      });
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'सूत्र देखें →' : 'Formulas →';
        nextActionBtn.disabled = false;
        nextActionBtn.onclick = () => { activeChapterTab = 'formulas'; renderChapterHub(); };
      }
    } else if (activeChapterTab === 'formulas') {
      setZeroScrollMode(false);
      body.innerHTML = renderStructuredFormulas(ch, hi);
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'अभ्यास शुरू →' : 'Start Practice →';
        nextActionBtn.disabled = false;
        nextActionBtn.onclick = () => { activeChapterTab = 'practice'; stopChTimer(); chQuizState = null; renderChapterHub(); };
      }
    } else if (activeChapterTab === 'pyqs' && allowPyq) {
      if (chQuizState && chQuizState.mode === 'pyq' && chQuizState.chapterId === ch.id) {
        renderChapterQuizUI(ch, body, nextActionBtn);
      } else {
        renderPyqTab(ch, body, nextActionBtn);
      }
    } else if (activeChapterTab === 'practice') {
      if (!chQuizState || chQuizState.mode !== 'practice' || chQuizState.chapterId !== ch.id) {
        startChapterQuiz(ch, 'practice', { count: 'all' });
      } else {
        renderChapterQuizUI(ch, body, nextActionBtn);
      }
    } else if (activeChapterTab === 'test') {
      if (!chQuizState || chQuizState.mode !== 'test' || chQuizState.chapterId !== ch.id) {
        renderChapterTestCenter(ch, body, nextActionBtn);
      } else {
        renderChapterQuizUI(ch, body, nextActionBtn);
      }
    }
    renderMath(body);
    if (!chQuizState) window.scrollTo({ top: 0 });
  }

  function renderChapterTestCenter(ch, body, nextActionBtn) {
    setZeroScrollMode(false);
    const p = getPrefs();
    const s = getSave();
    const hi = p.medium === 'hi';
    const m = lc().getChapterMetrics(ch, s);
    const scheme = getMarkingScheme(p);
    const allQs = Array.isArray(ch.questions) ? ch.questions : [];
    const pyqs = allQs.filter(q => q.isPyq);
    const isUnlim = activeTestCount === 'all';
    const dispCount = isUnlim ? '∞' : activeTestCount;
    const dispMins = isUnlim ? 'Untimed' : `${Math.max(1, Number(activeTestCount) || allQs.length)} min`;

    body.innerHTML = `
      <div class="d3-test-summary-strip">
        <div class="d3-test-stat"><span>${hi ? 'कुल प्रश्न' : 'Questions'}</span><strong class="mono tabular">${dispCount}</strong></div>
        <div class="d3-test-stat"><span>${hi ? 'समय' : 'Duration'}</span><strong class="mono tabular">${dispMins}</strong></div>
        <div class="d3-test-stat"><span>${hi ? 'अंक प्रणाली' : 'Marking'}</span><strong class="mono tabular ios-nowrap">${scheme.label}</strong></div>
        <div class="d3-test-stat"><span>${hi ? 'सर्वश्रेष्ठ' : 'Best Score'}</span><strong class="mono tabular">${m.bestScorePct > 0 ? `${m.bestScorePct}%` : '—'}</strong></div>
      </div>

      <div class="d3-fs-card d3-test-launcher ios-setup-picker-card">
        <h3 class="d3-sec-heading">${esc(getChapterTitle(ch, p.medium))} — ${hi ? 'अध्याय टेस्ट' : 'Chapter Test Center'}</h3>
        <p class="d3-body-text">${hi ? 'प्रश्नों की संख्या चुनें — कोई ऊपरी सीमा नहीं! प्रत्येक प्रश्न के लिए ~1 मिनट या असीमित मोड में बिना टाइमर के।' : 'Pick any number of questions with zero cap — proportional ~1 min/question timer or untimed in Unlimited mode.'}</p>

        <div class="ios-picker-step">
          <div class="ios-picker-step-label">
            <span class="ios-step-badge">1</span>
            <span>${hi ? 'प्रश्नों की संख्या चुनें (कोई सीमा नहीं)' : 'Choose Question Count (No Limit)'}</span>
          </div>
          <div class="ios-count-pills" role="radiogroup" aria-label="Number of test questions">
            ${[10, 20, 30, 50, 'all'].map(cnt => {
              const lbl = cnt === 'all' ? (hi ? 'असीमित / सभी' : 'Unlimited') : String(cnt);
              const on = String(activeTestCount) === String(cnt);
              return `<button type="button" class="ios-count-pill ${on ? 'active' : ''}" data-test-count="${cnt}" aria-pressed="${on ? 'true' : 'false'}">${lbl}</button>`;
            }).join('')}
          </div>
          <div class="ios-custom-count-row">
            <label for="d3TestCustomCount">${hi ? 'कस्टम संख्या:' : 'Custom count:'}</label>
            <input id="d3TestCustomCount" type="number" min="1" inputmode="numeric" class="ios-custom-num-input mono tabular" placeholder="e.g. 60" value="${activeTestCount !== 'all' ? esc(activeTestCount) : ''}" />
          </div>
        </div>

        <div class="d3-test-btn-row">
          <button type="button" id="d3StartTimedTestBtn" class="btn btn-primary btn-block ios-start-run-btn">${hi ? 'अध्याय टेस्ट शुरू करें →' : 'Start Chapter Test →'}</button>
          ${hasBoardPyqs(ch) ? `<button type="button" id="d3JumpPyqTabBtn" class="btn btn-outline btn-block">${hi ? 'PYQ वर्ष व संख्या चुनें' : 'Open PYQ Picker'}</button>` : ''}
        </div>
      </div>

      <div class="d3-section-eyebrow" style="margin:6px 2px 0;">${hi ? 'परीक्षा पैटर्न झलक' : 'Exam Pattern Preview'}</div>
      <div class="d3-pyq-preview-list">
        ${(pyqs.length ? pyqs : allQs.slice(0, 3)).map((q, i) => `
          <div class="d3-fs-card d3-pyq-card">
            <div class="d3-ch-meta-line" style="margin-bottom:6px;">
              <span class="d3-tag-amber">${esc(q.pyqTag || 'Core Exam Pattern')}</span>
              <span class="d3-muted mono tabular">#${i + 1}</span>
            </div>
            <div class="d3-quiz-prompt" style="margin-bottom:4px;">${esc(q.prompt)}</div>
            <div class="d3-muted">${hi ? 'हल देखने के लिए ऊपर टेस्ट शुरू करें।' : 'Launch the test above to attempt and see full step-by-step explanation.'}</div>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('[data-test-count]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.testCount;
        activeTestCount = val === 'all' ? 'all' : Math.max(1, parseInt(val, 10) || 10);
        renderChapterTestCenter(ch, body, nextActionBtn);
      });
    });
    document.getElementById('d3TestCustomCount')?.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      if (!Number.isNaN(v) && v >= 1) {
        activeTestCount = v;
        const stats = body.querySelectorAll('.d3-test-stat strong');
        if (stats[0]) stats[0].textContent = String(v);
        if (stats[1]) stats[1].textContent = `${v} min`;
      }
    });
    document.getElementById('d3StartTimedTestBtn')?.addEventListener('click', () => {
      const customRaw = document.getElementById('d3TestCustomCount')?.value;
      const customNum = parseInt(customRaw, 10);
      const finalCount = (!Number.isNaN(customNum) && customNum >= 1) ? customNum : activeTestCount;
      startChapterQuiz(ch, 'test', { count: finalCount });
    });
    document.getElementById('d3JumpPyqTabBtn')?.addEventListener('click', () => {
      activeChapterTab = 'pyqs';
      renderChapterHub();
    });
    if (nextActionBtn) {
      nextActionBtn.textContent = hi ? 'टेस्ट शुरू करें →' : 'Start Test →';
      nextActionBtn.disabled = false;
      nextActionBtn.onclick = () => document.getElementById('d3StartTimedTestBtn')?.click();
    }
  }

  async function startChapterQuiz(ch, mode = 'practice', opts = {}) {
    stopChTimer();
    const l = lc();
    const body = document.getElementById('d3HubBody');
    const nextActionBtn = document.getElementById('d3HubNextBtn');
    const isUnlimited = opts.count === 'all' || mode === 'practice';
    const targetCount = isUnlimited ? Infinity : Math.max(1, Number(opts.count) || 10);

    let primaryRaw = [];
    let fallbackRaw = [];

    if (mode === 'pyq') {
      const bank = opts.pyqBank || await ensurePyqBank(ch.classLevel);
      if (activeChapterId !== ch.id) return;
      const chPyqs = (bank && Array.isArray(bank[ch.id])) ? bank[ch.id] : [];
      const chosenYear = opts.year || activePyqYear || 'all';
      primaryRaw = chosenYear === 'all'
        ? chPyqs.slice()
        : chPyqs.filter(q => String(q.year) === String(chosenYear));
      // Fallback: other years of same chapter + same subject chapters + regular chapter questions
      const otherYears = chPyqs.filter(q => chosenYear !== 'all' && String(q.year) !== String(chosenYear));
      const sameSubjChs = l?.getChaptersForSubject?.(ch.classLevel, getPrefs().stream, ch.subject, 'all') || [];
      const relatedPyqs = [];
      sameSubjChs.forEach(rc => {
        if (rc.id === ch.id) return;
        const rp = bank && Array.isArray(bank[rc.id]) ? bank[rc.id] : [];
        relatedPyqs.push(...rp.filter(q => chosenYear === 'all' || String(q.year) === String(chosenYear)));
      });
      fallbackRaw = [...otherYears, ...relatedPyqs, ...(Array.isArray(ch.questions) ? ch.questions : [])];
      if (!primaryRaw.length) {
        primaryRaw = fallbackRaw.slice(0, 12);
      }
    } else {
      primaryRaw = Array.isArray(ch.questions) ? ch.questions.slice() : [];
      if (ch.classLevel === 'c9' || ch.classLevel === 'c11') {
        if (body) body.innerHTML = `<div class="d3-fs-card" style="text-align:center;">Loading fresh non-repeating questions...</div>`;
        const richBank = await ensureRichBank(ch.classLevel);
        if (activeChapterId !== ch.id) return;
        if (richBank && Array.isArray(richBank[ch.id]) && richBank[ch.id].length) {
          primaryRaw = richBank[ch.id].slice();
        }
      }
      // Pull related chapters from same subject for unlimited non-repeating flow
      const sameSubjChs = l?.getChaptersForSubject?.(ch.classLevel, getPrefs().stream, ch.subject, 'all') || [];
      sameSubjChs.forEach(rc => {
        if (rc.id !== ch.id && Array.isArray(rc.questions)) fallbackRaw.push(...rc.questions);
      });
    }

    const norm = (list, tag) => list.map((r, i) => ({
      ...l.normalizeQuestionMeta(r, ch),
      id: r.id || `${ch.id}_${tag}_${i}`,
      year: r.year || null,
      badge: r.badge || (r.year ? `CBSE ${r.year}` : ''),
      qType: r.qType || (mode === 'pyq' ? 'Board PYQ' : (r.isPyq ? 'Board Core' : 'Practice')),
      family: r.family || `${ch.id}_${tag}_f${i}`
    }));

    const primNorm = norm(primaryRaw, 'p');
    const fallNorm = norm(fallbackRaw, 'r');
    const pool = buildUnlimitedPool(primNorm, fallNorm, targetCount, isUnlimited, ch);
    const totalSec = (mode === 'test' && !isUnlimited) ? Math.max(60, targetCount * 60) : 0;

    chQuizState = {
      chapterId: ch.id,
      mode,
      yearLabel: mode === 'pyq' ? (opts.year === 'all' ? 'All Years' : String(opts.year || activePyqYear)) : '',
      unlimited: isUnlimited,
      baseSource: primNorm.length ? primNorm : fallNorm,
      fallbackSource: fallNorm,
      questions: pool,
      idx: 0,
      answers: {},
      marked: {},
      submitted: false,
      remainingSec: totalSec,
      untimed: isUnlimited || mode !== 'test'
    };
    if (mode === 'test' && !isUnlimited) {
      chTestTimerId = setInterval(() => {
        if (!chQuizState || chQuizState.submitted) { stopChTimer(); return; }
        chQuizState.remainingSec = Math.max(0, chQuizState.remainingSec - 1);
        const chip = document.getElementById('d3TestTimerChip');
        if (chip) {
          const mm = String(Math.floor(chQuizState.remainingSec / 60)).padStart(2, '0');
          const ss = String(chQuizState.remainingSec % 60).padStart(2, '0');
          chip.textContent = `${mm}:${ss}`;
        }
        if (chQuizState.remainingSec === 0) finishChapterTest(ch);
      }, 1000);
    }
    if (body) renderChapterQuizUI(ch, body, nextActionBtn);
  }

  function finishChapterTest(ch) {
    if (!chQuizState || chQuizState.submitted) return;
    stopChTimer();
    chQuizState.submitted = true;
    const s = getSave();
    const qs = chQuizState.questions;
    const right = qs.reduce((a, q, i) => a + (chQuizState.answers[i] === q.answerIdx ? 1 : 0), 0);
    const pct = qs.length ? Math.round((right / qs.length) * 100) : 0;
    if (s) {
      if (!s.chapterStats) s.chapterStats = {};
      if (!s.chapterStats[ch.id]) s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0, bestScorePct: 0 };
      s.chapterStats[ch.id].testsDone = (Number(s.chapterStats[ch.id].testsDone) || 0) + 1;
      s.chapterStats[ch.id].bestScorePct = Math.max(Number(s.chapterStats[ch.id].bestScorePct) || 0, pct);
      qs.forEach((q, i) => {
        const picked = chQuizState.answers[i];
        recordChapterAttempt(ch, q, picked !== undefined ? picked : -1, picked === q.answerIdx, true);
      });
      persist(false);
    }
    const body = document.getElementById('d3HubBody');
    const nextActionBtn = document.getElementById('d3HubNextBtn');
    if (body) renderChapterQuizUI(ch, body, nextActionBtn);
  }

  function appendUnlimitedBatch(ch) {
    if (!chQuizState || !chQuizState.unlimited) return;
    const poolSrc = (chQuizState.baseSource && chQuizState.baseSource.length) ? chQuizState.baseSource : chQuizState.fallbackSource;
    if (!poolSrc || !poolSrc.length) return;
    const cycleTag = chQuizState.questions.length;
    const more = shuffleArray(poolSrc).map((item, i) => shuffleOptionsSafe({
      ...item,
      _qKey: `${item._qKey || item.id}_u${cycleTag}_${i}`,
      isUnseen: false
    }));
    chQuizState.questions.push(...more);
  }

  function renderChapterQuizUI(ch, body, nextActionBtn) {
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const scheme = getMarkingScheme(p);
    if (chQuizState.unlimited && chQuizState.idx >= chQuizState.questions.length - 2) {
      appendUnlimitedBatch(ch);
    }
    const qs = chQuizState.questions;
    if (!qs.length) {
      setZeroScrollMode(false);
      body.innerHTML = `<div class="d3-fs-card">No questions available for this chapter yet.</div>`;
      return;
    }

    if (chQuizState.submitted || (!chQuizState.unlimited && chQuizState.mode !== 'test' && chQuizState.idx >= qs.length)) {
      setZeroScrollMode(false);
      const answeredKeys = Object.keys(chQuizState.answers).map(Number);
      const right = qs.reduce((acc, q, i) => acc + (chQuizState.answers[i] === q.answerIdx ? 1 : 0), 0);
      const answeredCount = answeredKeys.length;
      const wrong = answeredCount - right;
      const skipped = Math.max(0, qs.length - answeredCount);
      const denom = chQuizState.mode === 'test' ? Math.max(1, qs.length) : Math.max(1, answeredCount);
      const accPct = Math.round((right / denom) * 100);
      const rawScore = (right * scheme.plus) - (wrong * scheme.minus);
      const maxScore = qs.length * scheme.plus;
      body.innerHTML = `
        <div class="d3-fs-card d3-result-hero">
          <div class="d3-result-pct mono tabular">${accPct}%</div>
          <h3 class="d3-sec-heading">${chQuizState.mode === 'test' ? (hi ? 'अध्याय टेस्ट स्कोरकार्ड' : 'Chapter Test Scorecard') : (chQuizState.mode === 'pyq' ? (hi ? 'PYQ सत्र पूर्ण' : 'PYQ Session Complete') : (hi ? 'अभ्यास पूर्ण' : 'Practice Complete'))}</h3>
          <p class="d3-muted">${hi ? `अंक: ${rawScore} / ${maxScore} (${scheme.label}) • गलत उत्तर Mistake Revision में सहेजे गए।` : `Score: ${rawScore} / ${maxScore} (${scheme.label}) • Wrong answers auto-saved to Mistake Revision.`}</p>
          <div class="d3-kpi-mini-row">
            <div><strong class="mono tabular" style="color:#10B981;">${right}</strong><span>${hi ? 'सही' : 'Correct'}</span></div>
            <div><strong class="mono tabular" style="color:#EF4444;">${wrong}</strong><span>${hi ? 'गलत' : 'Wrong'}</span></div>
            <div><strong class="mono tabular">${skipped}</strong><span>${hi ? 'छोड़े' : 'Skipped'}</span></div>
          </div>
          <div class="d3-test-btn-row" style="margin-top:14px;">
            <button type="button" id="d3RetryQuizBtn" class="btn btn-primary btn-block">${hi ? 'दोबारा हल करें' : 'Shuffle & Retry'}</button>
            <button type="button" id="d3OpenMistakesFromChBtn" class="btn btn-outline btn-block">${hi ? 'Mistake Revision खोलें' : 'Open Mistake Revision'}</button>
          </div>
        </div>
        <div class="d3-section-eyebrow" style="margin:6px 2px 0;">${hi ? 'विस्तृत उत्तर समीक्षा' : 'Answer Review'}</div>
        ${qs.slice(0, chQuizState.unlimited ? answeredCount : qs.length).map((q, i) => {
          const picked = chQuizState.answers[i];
          const ok = picked === q.answerIdx;
          return `<div class="d3-review-row ${ok ? 'is-right' : 'is-wrong'}">
            <div class="d3-review-q"><strong>Q${i + 1}.</strong> ${esc(q.prompt)}</div>
            <div class="d3-review-ans">${ok ? '✓' : '✕'} ${hi ? 'सही:' : 'Answer:'} <strong>${esc(q.options[q.answerIdx])}</strong>${!ok && picked !== undefined ? ` • ${hi ? 'आपका:' : 'Yours:'} ${esc(q.options[picked])}` : ''}</div>
            <div class="d3-review-exp">${esc(q.explain)}</div>
          </div>`;
        }).join('')}
      `;
      document.getElementById('d3RetryQuizBtn')?.addEventListener('click', () => {
        if (chQuizState.mode === 'pyq') startChapterQuiz(ch, 'pyq', { year: activePyqYear, count: activePyqCount });
        else if (chQuizState.mode === 'test') startChapterQuiz(ch, 'test', { count: activeTestCount });
        else startChapterQuiz(ch, 'practice', { count: 'all' });
      });
      document.getElementById('d3OpenMistakesFromChBtn')?.addEventListener('click', () => openMistakeView('learn'));
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'सभी अध्याय' : 'All Chapters';
        nextActionBtn.disabled = false;
        nextActionBtn.onclick = () => closeChapterHub();
      }
      renderMath(body);
      return;
    }

    // Active solving: lock into ZERO-SCROLL SINGLE-SCREEN RUNNER (100dvh, overflow: hidden)
    setZeroScrollMode(true);
    const q = qs[chQuizState.idx];
    const picked = chQuizState.answers[chQuizState.idx];
    const showInstant = (chQuizState.mode === 'practice' || chQuizState.mode === 'pyq') && picked !== undefined;
    const rightSoFar = Object.keys(chQuizState.answers).reduce((acc, k) => {
      const i = Number(k);
      return acc + (qs[i] && chQuizState.answers[i] === qs[i].answerIdx ? 1 : 0);
    }, 0);
    const mm = String(Math.floor(chQuizState.remainingSec / 60)).padStart(2, '0');
    const ss = String(chQuizState.remainingSec % 60).padStart(2, '0');
    const countText = chQuizState.unlimited
      ? `Question ${chQuizState.idx + 1} • Unlimited Mode`
      : `Question ${chQuizState.idx + 1} of ${qs.length}`;
    const progPct = chQuizState.unlimited
      ? Math.min(96, ((chQuizState.idx % 10) + 1) * 10)
      : Math.round(((chQuizState.idx + 1) / qs.length) * 100);
    const yearBadge = q.badge || (q.year ? `CBSE ${q.year}` : (chQuizState.yearLabel && chQuizState.mode === 'pyq' ? chQuizState.yearLabel : ''));

    body.innerHTML = `
      <div class="ios-runner-top">
        <div class="ios-runner-meta-row">
          <span class="ios-runner-count mono tabular">${countText}</span>
          <div class="ios-runner-pills">
            ${yearBadge ? `<span class="d3-tag-amber ios-nowrap">${esc(yearBadge)}</span>` : ''}
            ${chQuizState.mode === 'test' && !chQuizState.untimed
              ? `<span id="d3TestTimerChip" class="d3-timer-pill mono tabular">${mm}:${ss}</span>`
              : `<span class="ios-score-pill mono tabular">✓ ${rightSoFar}</span>`}
            ${chQuizState.mode === 'test' ? `<button type="button" id="d3CqSubmitBtn" class="ios-mini-submit-btn">${hi ? 'सबमिट' : 'Submit'}</button>` : ''}
            ${chQuizState.mode === 'pyq' ? `<button type="button" id="d3BackToPyqPickerBtn" class="ios-mini-submit-btn">${hi ? 'वर्ष बदलें' : 'Years'}</button>` : ''}
          </div>
        </div>
        <div class="d3-quiz-bar"><span style="width:${progPct}%"></span></div>
      </div>

      <div class="ios-runner-stage">
        <div class="d3-fs-card ios-runner-qcard">
          <div class="ios-runner-qtext">${esc(q.prompt)}</div>
          ${q.eq ? `<div class="d3-eq-chip mono ios-runner-eq">${esc(q.eq)}</div>` : ''}
        </div>

        <div class="d3-opts-stack ios-runner-opts">
          ${q.options.map((opt, oi) => {
            let cls = 'd3-opt-btn ios-runner-opt';
            if (showInstant) {
              if (oi === q.answerIdx) cls += ' is-right';
              else if (oi === picked) cls += ' is-wrong';
            } else if (chQuizState.mode === 'test' && oi === picked) {
              cls += ' is-selected';
            }
            return `<button type="button" class="${cls}" data-cq-opt="${oi}" ${showInstant ? 'disabled' : ''}>
              <span class="d3-opt-key">${String.fromCharCode(65 + oi)}</span>
              <span class="ios-opt-copy">${esc(opt)}</span>
            </button>`;
          }).join('')}
        </div>

        ${showInstant ? `
          <div class="d3-explain-box ios-runner-explain ${picked === q.answerIdx ? 'is-right' : 'is-wrong'}">
            <strong>${picked === q.answerIdx ? (hi ? 'सही!' : 'Correct!') : (hi ? 'सही:' : 'Answer:')}</strong>
            ${picked !== q.answerIdx ? `<span> ${esc(q.options[q.answerIdx])} — </span>` : ' '}
            <span>${esc(q.explain)}</span>
          </div>
        ` : `<div class="ios-runner-spacer" aria-hidden="true"></div>`}
      </div>
    `;

    // Always-visible bottom action button: Right = Next Question → (or Submit Test on last Q)
    if (nextActionBtn) {
      nextActionBtn.disabled = false;
      if (chQuizState.mode === 'test' && !chQuizState.unlimited && chQuizState.idx === qs.length - 1) {
        nextActionBtn.textContent = hi ? 'टेस्ट सबमिट करें →' : 'Submit Test →';
        nextActionBtn.onclick = () => finishChapterTest(ch);
      } else if (!chQuizState.unlimited && chQuizState.idx === qs.length - 1) {
        nextActionBtn.textContent = hi ? 'परिणाम देखें →' : 'See Results →';
        nextActionBtn.onclick = () => {
          chQuizState.submitted = true;
          renderChapterQuizUI(ch, body, nextActionBtn);
        };
      } else {
        nextActionBtn.textContent = hi ? 'अगला प्रश्न →' : 'Next Question →';
        nextActionBtn.onclick = () => {
          chQuizState.idx += 1;
          renderChapterQuizUI(ch, body, nextActionBtn);
        };
      }
    }

    body.querySelectorAll('[data-cq-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.cqOpt);
        if (chQuizState.mode === 'practice' || chQuizState.mode === 'pyq') {
          if (chQuizState.answers[chQuizState.idx] !== undefined) return;
          chQuizState.answers[chQuizState.idx] = chosen;
          markQuestionSeen(ch.id, q._qKey || q.id);
          recordChapterAttempt(ch, q, chosen, chosen === q.answerIdx, false);
          renderHeaderMeta();
        } else {
          chQuizState.answers[chQuizState.idx] = chosen;
        }
        renderChapterQuizUI(ch, body, nextActionBtn);
      });
    });

    document.getElementById('d3CqSubmitBtn')?.addEventListener('click', () => finishChapterTest(ch));
    document.getElementById('d3BackToPyqPickerBtn')?.addEventListener('click', () => {
      chQuizState = null;
      setZeroScrollMode(false);
      renderPyqTab(ch, body, nextActionBtn);
    });
    renderMath(body);
  }

  // =========================================================================
  // 5. FULL-SCREEN MISTAKE REVISION (100dvh)
  // =========================================================================
  function openMistakeView(fromView = 'home') {
    returnView = fromView || 'home';
    mistakeQuiz = null;
    if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('mistake');
    renderMistakeView();
  }

  function renderMistakeView() {
    const s = getSave();
    const body = document.getElementById('d3MistakeBody');
    const actionBtn = document.getElementById('d3MistakeActionBtn');
    if (!s || !body) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const st = study();
    const today = todayISO();
    const all = Array.isArray(s.mistakes) ? s.mistakes : [];
    const scoped = getActiveClassMistakes(all);

    if (mistakeQuiz) {
      renderMistakeQuizUI(body);
      if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = hi ? 'सूची पर लौटें' : 'Back to List';
        actionBtn.onclick = () => { mistakeQuiz = null; renderMistakeView(); };
      }
      return;
    }

    const filtered = st?.filterMistakes
      ? st.filterMistakes(scoped, mistakeFilter, today)
      : (mistakeFilter === 'revised' ? scoped.filter(m => m.revised) : (mistakeFilter === 'due' ? scoped.filter(m => !m.revised) : scoped));
    const retestable = filtered.filter(m => Array.isArray(m.options) && m.options.length >= 2 && Number.isInteger(m.answerIdx));

    body.innerHTML = `
      <div class="d3-seg-bar">
        ${['due', 'all', 'revised'].map(f => {
          const cnt = st?.filterMistakes ? st.filterMistakes(scoped, f, today).length : scoped.length;
          const lbl = f === 'due' ? (hi ? 'बाकी' : 'Due') : f === 'revised' ? (hi ? 'पूर्ण' : 'Revised') : (hi ? 'सभी' : 'All');
          return `<button type="button" class="d3-seg-btn ${mistakeFilter === f ? 'active' : ''}" data-m-filter="${f}">${lbl} (${cnt})</button>`;
        }).join('')}
      </div>
      ${filtered.length === 0 ? `
        <div class="d3-fs-card" style="text-align:center;">
          <h3 class="d3-sec-heading">${mistakeFilter === 'due' ? (hi ? 'कोई बकाया गलती नहीं!' : 'All Caught Up') : (hi ? 'अभी कोई प्रश्न नहीं' : 'No Saved Mistakes Yet')}</h3>
          <p class="d3-muted">${hi ? `${p.classLabel} के अभ्यास में गलत प्रश्न अपने आप यहाँ दिखेंगे।` : `Any incorrect answer in ${p.classLabel} quizzes will appear here automatically.`}</p>
          <button type="button" id="d3GoLearnFromMistakes" class="btn btn-primary btn-sm" style="margin-top:10px;">${hi ? 'अध्याय अभ्यास खोलें' : 'Go to Chapters'}</button>
        </div>
      ` : filtered.map((m, i) => `
        <div class="d3-mistake-item">
          <div class="d3-ch-meta-line" style="justify-content:space-between;">
            <span class="d3-tag-ice">${esc(m.chapter || m.sub || m.cat || p.classLabel)}</span>
            <span class="d3-status-pill ${m.revised ? 'is-mint' : 'is-amber'}">${m.revised ? (hi ? 'पूर्ण' : 'Revised') : (hi ? 'बाकी' : 'Due')}</span>
          </div>
          <div class="d3-mistake-q">${esc(m.prompt)}</div>
          <div class="d3-mistake-ans"><strong>${hi ? 'सही उत्तर:' : 'Correct:'}</strong> ${esc(m.answer || m.options?.[m.answerIdx] || '')}</div>
          ${m.explain ? `<div class="d3-mistake-exp">${esc(m.explain)}</div>` : ''}
          <div class="d3-mistake-actions">
            <button type="button" class="btn btn-outline btn-sm" data-m-mark="${i}">${m.revised ? (hi ? 'पुनः बाकी करें' : 'Review Again') : (hi ? 'याद हो गया' : 'Mark Revised')}</button>
          </div>
        </div>
      `).join('')}
    `;

    body.querySelectorAll('[data-m-filter]').forEach(btn => {
      btn.addEventListener('click', () => { mistakeFilter = btn.dataset.mFilter; renderMistakeView(); });
    });
    document.getElementById('d3GoLearnFromMistakes')?.addEventListener('click', () => {
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('learn');
    });
    body.querySelectorAll('[data-m-mark]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = filtered[Number(btn.dataset.mMark)];
        const idxInAll = all.indexOf(target);
        if (idxInAll >= 0) {
          if (st?.recordMistakeReview && !target.revised) all[idxInAll] = st.recordMistakeReview(target, true, today);
          else all[idxInAll].revised = !all[idxInAll].revised;
          persist(false);
          renderMistakeView();
        }
      });
    });

    if (actionBtn) {
      actionBtn.disabled = retestable.length === 0;
      actionBtn.textContent = retestable.length ? `${hi ? 'रिवीज़न क्विज़' : 'Start Revision Quiz'} (${Math.min(10, retestable.length)})` : (hi ? 'रिवीज़न क्विज़' : 'No Quiz Due');
      actionBtn.onclick = () => {
        if (!retestable.length) return;
        mistakeQuiz = { items: retestable.slice(0, 10), idx: 0, answers: {} };
        renderMistakeView();
      };
    }
    renderMath(body);
  }

  function renderMistakeQuizUI(body) {
    const s = getSave();
    const st = study();
    const today = todayISO();
    const hi = getPrefs().medium === 'hi';
    const items = mistakeQuiz.items;
    if (mistakeQuiz.idx >= items.length) {
      const right = items.reduce((a, m, i) => a + (mistakeQuiz.answers[i] === m.answerIdx ? 1 : 0), 0);
      body.innerHTML = `
        <div class="d3-fs-card d3-result-hero">
          <div class="d3-result-pct mono tabular">${Math.round((right / Math.max(1, items.length)) * 100)}%</div>
          <h3 class="d3-sec-heading">${hi ? 'रिवीज़न सत्र पूर्ण' : 'Revision Complete'}</h3>
          <p class="d3-muted">${right} / ${items.length} ${hi ? 'सही दोहराए गए।' : 'revised correctly.'}</p>
          <button type="button" id="d3MistakeDoneBtn" class="btn btn-primary btn-block">${hi ? 'हो गया' : 'Done'}</button>
        </div>
      `;
      document.getElementById('d3MistakeDoneBtn')?.addEventListener('click', () => { mistakeQuiz = null; renderMistakeView(); });
      return;
    }
    const m = items[mistakeQuiz.idx];
    const picked = mistakeQuiz.answers[mistakeQuiz.idx];
    const answered = picked !== undefined;
    body.innerHTML = `
      <div class="d3-quiz-meta">
        <span class="mono tabular d3-muted">Q${mistakeQuiz.idx + 1} / ${items.length}</span>
        <span class="d3-tag-ice">${esc(m.chapter || m.cat || 'Revision')}</span>
      </div>
      <div class="d3-fs-card">
        <div class="d3-quiz-prompt">${esc(m.prompt)}</div>
        <div class="d3-opts-stack">
          ${m.options.map((opt, oi) => {
            let cls = 'd3-opt-btn';
            if (answered) {
              if (oi === m.answerIdx) cls += ' is-right';
              else if (oi === picked) cls += ' is-wrong';
            }
            return `<button type="button" class="${cls}" data-mq-opt="${oi}" ${answered ? 'disabled' : ''}>
              <span class="d3-opt-key">${String.fromCharCode(65 + oi)}</span>
              <span>${esc(opt)}</span>
            </button>`;
          }).join('')}
        </div>
        ${answered ? `
          <div class="d3-explain-box ${picked === m.answerIdx ? 'is-right' : 'is-wrong'}">
            <strong>${picked === m.answerIdx ? (hi ? 'बढ़िया!' : 'Mastered!') : (hi ? 'सही उत्तर:' : 'Correct:')}</strong>
            <span> ${esc(m.explain || m.options[m.answerIdx])}</span>
          </div>
        ` : ''}
      </div>
      ${answered ? `<div class="d3-quiz-nav"><span></span><button type="button" id="d3MqNext" class="btn btn-primary btn-sm">${mistakeQuiz.idx === items.length - 1 ? (hi ? 'परिणाम देखें' : 'Finish') : (hi ? 'अगला प्रश्न' : 'Next Question')}</button></div>` : ''}
    `;
    body.querySelectorAll('[data-mq-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mistakeQuiz.answers[mistakeQuiz.idx] !== undefined) return;
        const chosen = Number(btn.dataset.mqOpt);
        mistakeQuiz.answers[mistakeQuiz.idx] = chosen;
        const idxInAll = s.mistakes.indexOf(m);
        if (idxInAll >= 0) {
          if (st?.recordMistakeReview) s.mistakes[idxInAll] = st.recordMistakeReview(m, chosen === m.answerIdx, today);
          else if (chosen === m.answerIdx) s.mistakes[idxInAll].revised = true;
          touchStreak(s);
          persist(false);
        }
        renderMistakeQuizUI(body);
      });
    });
    document.getElementById('d3MqNext')?.addEventListener('click', () => { mistakeQuiz.idx += 1; renderMistakeView(); });
    renderMath(body);
  }

  // =========================================================================
  // 6. BALANCED AI STUDY TUTOR (3 Mode Pills + Unified Pill Input Bar)
  // =========================================================================
  function renderAiTutor() {
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const ctxEl = document.getElementById('d3AiContext');
    if (ctxEl) {
      ctxEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'हिंदी माध्यम' : 'English Medium'} ✨`
        : `${p.classLabel} • ${hi ? 'हिंदी माध्यम' : 'English Medium'} ✨`;
    }

    const modeIcons = { simple: '💡', step: '📝', quiz: '🎯' };
    const pillsWrap = document.getElementById('d3AiModePills');
    if (pillsWrap) {
      pillsWrap.innerHTML = AI_PILLS.map(m => `
        <button type="button" class="d3-ai-pill ${activeAiMode === m.id ? 'active' : ''}" data-d3-aimode="${m.id}">
          <span aria-hidden="true">${modeIcons[m.id] || '✨'}</span>
          <span>${esc(hi ? m.label_hi : m.label)}</span>
        </button>
      `).join('');
      pillsWrap.querySelectorAll('[data-d3-aimode]').forEach(btn => {
        btn.addEventListener('click', () => { activeAiMode = btn.dataset.d3Aimode; renderAiTutor(); });
      });
    }

    const stream = document.getElementById('d3AiChatStream');
    if (!stream) return;
    if (!aiChatHistory.length) {
      const botSvg = window.DimagRushArt?.getRobotMascotSvg ? window.DimagRushArt.getRobotMascotSvg() : '';
      const userFirst = getDisplayName();
      const prompts = p.isSenior ? [
        { icon: '⚡', text: 'Explain Newton’s laws with an example', tag: 'Physics' },
        { icon: '🧮', text: 'Solve a kinematics projectile question', tag: 'Numericals' },
        { icon: '🧠', text: 'Quiz me on Unit & Dimensions', tag: '' },
        { icon: '📚', text: 'Summarize key board formulas for Ch 1', tag: '' }
      ] : (p.classLevel === 'c10' ? [
        { icon: '⚡', text: 'Explain Ohm’s Law with formula', tag: 'Science' },
        { icon: '🧮', text: 'Nature of roots of quadratic equation', tag: 'Maths' },
        { icon: '🧠', text: 'Quiz me on today’s chapter', tag: '' },
        { icon: '📚', text: 'Explain Real Numbers with examples', tag: '' }
      ] : [
        { icon: '🧮', text: 'How to find HCF and LCM?', tag: 'Maths' },
        { icon: '⚡', text: 'Difference between speed and velocity', tag: 'Science' },
        { icon: '🧠', text: 'Quiz me on today’s chapter', tag: '' },
        { icon: '📚', text: 'Explain Rational Numbers with examples', tag: '' }
      ]);

      const welcomeHtml = `
        <div class="ios-ai-mascot-row">
          ${botSvg}
          <div class="ios-ai-speech">
            ${hi ? `नमस्ते ${esc(userFirst)}! आज क्या सीखना चाहते हैं? ⚡` : `Hey ${esc(userFirst)}! What shall we learn today? ⚡`}
          </div>
        </div>
        <div class="d3-ai-welcome">
          <h3 class="d3-ai-welcome-title"><span aria-hidden="true">✨</span> ${hi ? 'कोई भी अध्याय शंका पूछें' : 'Ask any chapter doubt'}</h3>
          <p class="d3-ai-welcome-sub">${hi ? `${p.classLabel} • हिंदी माध्यम पाठ्यक्रम से जुड़ा` : `Synced to ${p.classLabel}${p.isSenior ? ` (${p.stream.toUpperCase()})` : ''} • ${p.medium === 'hi' ? 'Hindi' : 'English'} Medium syllabus`}</p>
          <div class="d3-starter-list">
            ${prompts.map(item => `
              <button type="button" class="d3-starter-btn" data-ai-starter="${esc(item.text)}">
                <span aria-hidden="true">${item.icon}</span>
                <span>${esc(item.text)}${item.tag ? ` <span class="d3-starter-tag">• ${esc(item.tag)}</span>` : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      const sidePanel = document.getElementById('iosAiSidePanel');
      if (sidePanel) {
        sidePanel.innerHTML = welcomeHtml;
        sidePanel.querySelectorAll('[data-ai-starter]').forEach(btn => {
          btn.addEventListener('click', () => {
            const inp = document.getElementById('d3AiInput');
            if (inp) { inp.value = btn.dataset.aiStarter; sendAiDoubt(); }
          });
        });
      }

      stream.innerHTML = `
        <div class="ios-ai-mobile-welcome">${welcomeHtml}</div>
        <div class="ios-ai-desk-empty">
          <span class="ios-ai-desk-orb" aria-hidden="true"><svg class="icon"><use href="#i-sparkles"/></svg></span>
          <h3>${hi ? 'DimagRush AI ट्यूटर तैयार है' : 'DimagRush AI Tutor is Ready'}</h3>
          <p>${hi ? 'बाईं ओर से कोई भी प्रश्न चुनें या नीचे अपना डाउट टाइप करें।' : 'Pick a prompt from the left panel or type your question below for instant step-by-step guidance.'}</p>
        </div>
      `;
      stream.querySelectorAll('[data-ai-starter]').forEach(btn => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById('d3AiInput');
          if (inp) { inp.value = btn.dataset.aiStarter; sendAiDoubt(); }
        });
      });
    } else {
      stream.innerHTML = aiChatHistory.map(msg => `
        <div class="d3-ai-bubble ${msg.role === 'user' ? 'is-user' : 'is-bot'}">
          ${msg.meta ? `<div class="d3-ai-role">${esc(msg.meta)}</div>` : ''}
          <div class="d3-ai-text">${esc(msg.text).replace(/\n/g, '<br>')}</div>
        </div>
      `).join('');
    }
    renderMath(stream);
    stream.scrollTop = stream.scrollHeight;
  }

  function buildOfflineTutorReply(question, modeId, prefs) {
    const l = lc();
    const relevant = l?.getRelevantChapters(prefs.classLevel, prefs.stream) || [];
    const tokens = question.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !['what', 'why', 'how', 'the', 'and', 'for', 'with', 'explain', 'define', 'give', 'tell', 'about'].includes(w));
    const scored = relevant.map(ch => {
      const hay = [
        ch.title,
        ch.summary,
        ch.intro,
        ...(ch.concepts || []),
        ...(ch.notes || []),
        ...(ch.formulas || []).map(f => `${f.name || ''} ${f.expr || ''}`)
      ].join(' ').toLowerCase();
      const score = tokens.reduce((acc, w) => acc + (hay.includes(w) ? (ch.title.toLowerCase().includes(w) ? 3 : 1) : 0), 0);
      return { ch, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
    const match = scored[0]?.ch || (activeChapterId ? l?.getChapterById(activeChapterId) : null);

    if (modeId === 'step') {
      if (match) {
        const f = match.formulas?.[0];
        const ex = f?.example && typeof f.example === 'object' ? f.example : null;
        return `Step-by-Step Guide — ${match.title}\n1. Identify given values and check units.\n2. Rule: ${match.concepts?.[0] || match.summary}\n${f ? `3. Formula: ${f.expr}\n` : ''}${ex?.answer ? `4. Example Answer: ${ex.answer}` : '4. Substitute cleanly and verify sign/unit.'}`;
      }
      return `Step-by-Step Guide (${prefs.classLabel}):\n1. List given quantities.\n2. Recall the NCERT formula/definition.\n3. Substitute step-by-step and double-check units.`;
    }
    if (modeId === 'quiz') {
      if (match && match.questions?.length) {
        const sample = match.questions[0];
        return `Quick Check — ${match.title}\nQ: ${sample.prompt}\nOptions: ${sample.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('  |  ')}\n\nAnswer: ${sample.options[sample.answerIdx]} — ${sample.explain}`;
      }
      return `Quick Check (${prefs.classLabel}):\nState the main rule behind "${question.slice(0, 60)}" in your own words and solve one numerical example.`;
    }
    if (match) {
      const f = match.formulas?.[0];
      return `${match.title}\n${match.intro}\n\nKey Formula: ${f?.expr || match.concepts?.[0] || match.summary}\nTip: Open "${match.title}" in Learn for full topic-by-topic Notes, Formulas & Practice.`;
    }
    return `Simple Explanation (${prefs.classLabel}):\nBreak down the definition from your NCERT chapter first, connect it to one worked example, and use the camera button for textbook photo doubts.`;
  }

  async function sendAiDoubt() {
    const input = document.getElementById('d3AiInput');
    const sendBtn = document.getElementById('d3AiSendBtn');
    const text = (input?.value || '').trim();
    if (!text) { toast('Type a question first.', 'warn'); return; }
    const s = getSave();
    const p = getPrefs();
    if (!canUseFreeAi(s)) {
      toast(
        p.medium === 'hi'
          ? `आज की मुफ्त AI सीमा (${FREE_AI_LIMIT}/${FREE_AI_LIMIT}) पूरी हो गई। और क्रेडिट के लिए DimagRush Pro देखें!`
          : `Daily free AI limit reached (${FREE_AI_LIMIT}/${FREE_AI_LIMIT}). Upgrade to DimagRush Pro for more!`,
        'warn'
      );
      if (typeof window.__openDimagRushProModal === 'function') window.__openDimagRushProModal();
      return;
    }
    const modeObj = AI_PILLS.find(m => m.id === activeAiMode) || AI_PILLS[0];
    const tutorMode = activeAiMode === 'step' ? 'step_by_step' : (activeAiMode === 'quiz' ? 'check_understanding' : (p.medium === 'hi' ? 'hindi' : 'simple_en'));

    consumeFreeAi(s);
    aiChatHistory.push({ role: 'user', text, meta: `${p.classLabel} • ${modeObj.label}` });
    if (input) input.value = '';
    renderAiTutor();

    if (sendBtn) sendBtn.disabled = true;
    aiChatHistory.push({ role: 'bot', text: p.medium === 'hi' ? 'सोच रहा हूँ...' : 'Thinking...', meta: 'AI Tutor' });
    renderAiTutor();

    let reply = '';
    let meta = `${modeObj.label} • Local Guide`;
    try {
      const cfg = window.__dimagRushGeminiConfig || {};
      const endpoint = cfg.endpoint || '/api/gemini';
      if (cfg.liveEnabled) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `[${p.classLabel}${p.isSenior ? ` ${p.stream.toUpperCase()}` : ''} • ${p.medium === 'hi' ? 'Hindi' : 'English'} Medium] ${text}`,
            tutorMode,
            lang: p.medium === 'hi' ? 'hindi' : 'english',
            cat: p.classLabel
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.text) { reply = String(data.text).trim(); meta = `${modeObj.label} • Live AI`; }
        }
      }
    } catch (_) {}

    if (!reply) reply = buildOfflineTutorReply(text, activeAiMode, p);
    aiChatHistory.pop();
    aiChatHistory.push({ role: 'bot', text: reply, meta });
    if (aiChatHistory.length > 24) aiChatHistory = aiChatHistory.slice(-24);
    if (sendBtn) sendBtn.disabled = false;
    renderAiTutor();
  }

  // =========================================================================
  // 7. PROGRESS TAB — REAL METRICS & SUBJECT COMPLETION
  // =========================================================================
  function renderProgress() {
    const s = getSave();
    const l = lc();
    if (!s || !l) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const subjects = l.getSubjectsForClass(p.classLevel, p.stream).filter(sub => sub !== 'pcm_all' && sub !== 'pcb_all');
    const allChapters = l.getRelevantChapters(p.classLevel, p.stream);

    let totalAttempted = 0, totalCorrect = 0, completedCount = 0;
    const needsRevision = [];

    allChapters.forEach(ch => {
      const m = l.getChapterMetrics(ch, s);
      totalAttempted += m.attempted;
      totalCorrect += m.correct;
      if (m.statusKey === 'mastered') completedCount += 1;
      if (m.attempted > 0 && m.accuracy < 75) needsRevision.push({ ch, m });
    });

    const overallAcc = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    const masteryPct = allChapters.length > 0 ? Math.round((completedCount / allChapters.length) * 100) : 0;
    const streakDays = Math.max(0, Number(s.dailyStreak) || 0);
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    setTxt('d3ProgAcc', totalAttempted > 0 ? `${overallAcc}%` : '— %');
    setTxt('iosProgAccNote', totalAttempted > 0 ? `${totalCorrect} / ${totalAttempted} correct` : (hi ? 'अभी कोई क्विज़ प्रयास नहीं' : 'No quiz attempts yet'));
    setTxt('d3ProgDone', `${completedCount} / ${allChapters.length}`);
    setTxt('iosProgDonePct', `${masteryPct}% Mastered`);
    const doneBar = document.getElementById('iosProgDoneBar');
    if (doneBar) doneBar.style.width = `${masteryPct}%`;
    setTxt('d3ProgPracticed', String(totalAttempted));
    setTxt('iosProgPracNote', totalAttempted > 0 ? (hi ? 'बढ़िया अभ्यास!' : 'Keep practicing!') : (hi ? 'पहला क्विज़ शुरू करें' : 'Start your first quiz'));
    setTxt('d3ProgStreak', `${streakDays} ${streakDays === 1 ? 'Day' : 'Days'}`);

    const bannerPill = document.getElementById('iosProgBannerPill');
    if (bannerPill) {
      bannerPill.textContent = totalAttempted > 0
        ? `🚀 ${overallAcc}% accuracy across ${totalAttempted} solved questions!`
        : (hi ? '🚀 आंकड़े अनलॉक करने के लिए सीखना जारी रखें!' : '🚀 Keep learning to unlock stats!');
    }

    // M T W T F S S streak dots (current week starting Monday)
    const weekWrap = document.getElementById('iosProgWeekDays');
    if (weekWrap) {
      const playedSet = new Set(Array.isArray(s.playedDays) ? s.playedDays : []);
      const now = new Date();
      const dow = (now.getDay() + 6) % 7; // Mon=0..Sun=6
      const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      weekWrap.innerHTML = letters.map((ltr, i) => {
        const d = new Date(now);
        d.setDate(now.getDate() - dow + i);
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const done = playedSet.has(iso) || (streakDays > 0 && i === dow);
        return `<div class="ios-week-day ${done ? 'is-done' : ''}"><span>${ltr}</span><span class="ios-week-dot" aria-hidden="true"></span></div>`;
      }).join('');
    }

    const subjWrap = document.getElementById('d3ProgSubjBars');
    if (subjWrap) {
      subjWrap.innerHTML = subjects.map(sub => {
        const chs = l.getChaptersForSubject(p.classLevel, p.stream, sub, 'all');
        const avgPct = chs.length ? Math.round(chs.reduce((a, c) => a + l.getChapterMetrics(c, s).pct, 0) / chs.length) : 0;
        const done = chs.filter(c => l.getChapterMetrics(c, s).statusKey === 'mastered').length;
        const emoji = window.DimagRushArt?.getSubjectEmoji ? window.DimagRushArt.getSubjectEmoji(sub) : '📘';
        const colorCls = window.DimagRushArt?.getSubjectColorClass ? window.DimagRushArt.getSubjectColorClass(sub) : 'is-cyan';
        return `
          <div class="d3-subj-bar-row">
            <div class="d3-subj-bar-head">
              <span class="ios-subj-name"><span aria-hidden="true">${emoji}</span><span>${esc(l.getSubjectLabel(sub, p.medium, false))}</span></span>
              <span class="mono tabular d3-muted" style="font-weight:700;">${done}/${chs.length} ch • ${avgPct}%</span>
            </div>
            <div class="ios-subj-track"><span class="ios-subj-fill ${colorCls}" style="width:${Math.max(avgPct, 3)}%"></span></div>
          </div>
        `;
      }).join('');
    }

    const revWrap = document.getElementById('d3ProgRevisionList');
    if (revWrap) {
      if (!needsRevision.length) {
        revWrap.innerHTML = `<div class="ios-rev-empty"><span aria-hidden="true" style="font-size:22px;">📖</span><span>${hi ? 'सब पूरा है! अभी किसी अध्याय को रिवीज़न की ज़रूरत नहीं।' : 'All caught up! No chapters need revision yet.'}</span></div>`;
      } else {
        revWrap.innerHTML = needsRevision.sort((a, b) => a.m.accuracy - b.m.accuracy).map(({ ch, m }) => `
          <div class="d3-rev-item">
            <div style="min-width:0;">
              <div class="d3-rev-title">${esc(getChapterTitle(ch, p.medium))}</div>
              <div class="d3-muted">${esc(l.getSubjectLabel(ch.subject, p.medium, true))} • ${m.accuracy}% ${hi ? 'सटीकता' : 'accuracy'}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-rev-ch="${esc(ch.id)}">${hi ? 'अभ्यास' : 'Practice'}</button>
          </div>
        `).join('');
        revWrap.querySelectorAll('[data-rev-ch]').forEach(btn => {
          btn.addEventListener('click', () => openChapterHub(btn.dataset.revCh, 'practice', 'progress'));
        });
      }
    }
    window.DimagRushIsland?.sync?.();
  }

  // =========================================================================
  // 8. FLAT PROFILE STUDY PREFERENCES
  // =========================================================================
  function renderProfilePrefs() {
    const l = lc();
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const setupTxt = document.getElementById('profActiveSetupTxt');
    if (setupTxt) {
      setupTxt.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'Hindi' : 'English'} • ${examLabel(p.exam)}`
        : `${p.classLabel} • ${hi ? 'Hindi' : 'English'} • ${examLabel(p.exam)}`;
    }
    const streamSection = document.getElementById('d3ProfStreamSection');
    if (streamSection) streamSection.classList.toggle('hidden', !p.isSenior);

    document.querySelectorAll('[data-d3-prof-med]').forEach(b => b.classList.toggle('active', b.dataset.d3ProfMed === p.medium));
    document.querySelectorAll('[data-d3-prof-class]').forEach(b => b.classList.toggle('active', b.dataset.d3ProfClass === p.classLevel));
    document.querySelectorAll('[data-d3-prof-stream]').forEach(b => b.classList.toggle('active', b.dataset.d3ProfStream === p.stream));

    const examGrid = document.getElementById('d3ProfExamGrid');
    if (examGrid && l) {
      const opts = l.getExamOptionsForClass(p.classLevel, p.stream);
      examGrid.innerHTML = opts.map(o => `
        <button type="button" class="d3-flat-chip ${p.exam === o.id ? 'active' : ''}" data-d3-prof-exam="${esc(o.id)}">${esc(hi ? (o.label_hi || o.label) : o.label)}</button>
      `).join('');
      examGrid.querySelectorAll('[data-d3-prof-exam]').forEach(btn => {
        btn.addEventListener('click', () => updatePrefs({ exam: btn.dataset.d3ProfExam }, 'Target exam updated.'));
      });
    }
  }

  function updatePrefs(patch, msg) {
    const s = getSave();
    const l = lc();
    if (!s || !l) return;
    const prev = getPrefs();
    const nextMed = patch.medium !== undefined ? (patch.medium === 'hi' ? 'hi' : 'en') : prev.medium;
    const nextClass = patch.classLevel && ['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'].includes(patch.classLevel) ? patch.classLevel : prev.classLevel;
    const senior = l.isSeniorClass(nextClass);
    const nextStream = senior ? (patch.stream ? (patch.stream === 'pcb' ? 'pcb' : 'pcm') : prev.stream) : 'pcm';
    const validExams = l.getExamOptionsForClass(nextClass, nextStream).map(e => e.id);
    const rawExam = patch.exam !== undefined ? patch.exam : prev.exam;
    const nextExam = validExams.includes(rawExam) ? rawExam : validExams[0];

    s.medium = nextMed;
    s.uiLang = nextMed;
    s.aiLang = nextMed === 'hi' ? 'hinglish' : 'english';
    s.goal = nextClass;
    s.stream = nextStream;
    const plan = ensurePlan(s);
    plan.exam = nextExam;
    plan.needsClassMigration = false;
    const allowedSubjects = l.getSubjectsForClass(nextClass, nextStream);
    if (!allowedSubjects.includes(plan.activeSubject)) plan.activeSubject = allowedSubjects[0];
    if (patch.clearLastChapter) plan.lastChapterId = '';

    if (window.DimagRushI18n?.setLang) window.DimagRushI18n.setLang(nextMed);
    activeSciTag = 'all';
    persist(true);
    refreshAll();
    if (msg) toast(msg, 'ok');
  }

  // =========================================================================
  // 9. STREAMLINED 3-STEP ONBOARDING WIZARD
  // =========================================================================
  function renderWizard() {
    const l = lc();
    const senior = l ? l.isSeniorClass(wizDraft.classLevel) : ['c11', 'c12'].includes(wizDraft.classLevel);
    const hi = wizDraft.medium === 'hi';

    [1, 2, 3].forEach(n => {
      document.getElementById(`onbWizStep${n}`)?.classList.toggle('hidden', n !== wizStep);
    });
    const bar = document.getElementById('onbWizBar');
    if (bar) bar.style.width = `${Math.round((wizStep / 3) * 100)}%`;
    const cnt = document.getElementById('onbWizCount');
    if (cnt) cnt.textContent = `Step ${wizStep} of 3`;
    const tag = document.getElementById('onbWizTag');
    const tags = { 1: 'Medium', 2: 'Class', 3: 'Target Exam' };
    if (tag) tag.textContent = tags[wizStep] || 'Setup';

    document.querySelectorAll('[data-onb-med]').forEach(b => b.classList.toggle('active', b.dataset.onbMed === wizDraft.medium));
    document.querySelectorAll('[data-onb-class]').forEach(b => b.classList.toggle('active', b.dataset.onbClass === wizDraft.classLevel));
    document.querySelectorAll('[data-onb-stream]').forEach(b => b.classList.toggle('active', b.dataset.onbStream === wizDraft.stream));
    document.getElementById('onbStreamWrap')?.classList.toggle('hidden', !senior);

    const examBox = document.getElementById('onbExamOptions');
    if (examBox && l) {
      const opts = l.getExamOptionsForClass(wizDraft.classLevel, wizDraft.stream);
      if (!opts.some(o => o.id === wizDraft.exam)) wizDraft.exam = opts[0].id;
      examBox.innerHTML = opts.map(o => `
        <button type="button" data-onb-exam="${esc(o.id)}" class="neo-wiz-row-card ${wizDraft.exam === o.id ? 'active' : ''}">
          <span class="neo-bento-icon"><svg class="icon icon-sm"><use href="#${o.id === 'jee' ? 'i-atom' : (o.id === 'neet' ? 'i-dna' : 'i-book')}"/></svg></span>
          <span class="neo-wiz-row-copy">
            <strong>${esc(hi ? (o.label_hi || o.label) : o.label)}</strong>
            <span>${esc(o.sub)}</span>
          </span>
        </button>
      `).join('');
      examBox.querySelectorAll('[data-onb-exam]').forEach(btn => {
        btn.addEventListener('click', () => { wizDraft.exam = btn.dataset.onbExam; renderWizard(); });
      });
    }
    document.getElementById('onbNextBtn')?.classList.toggle('hidden', wizStep >= 3);
    document.getElementById('onbDoneBtn')?.classList.toggle('hidden', wizStep < 3);
  }

  function openWizard(step = 1, returnToApp = false) {
    const p = getPrefs();
    wizDraft = { medium: p.medium, classLevel: p.classLevel, stream: p.stream, exam: p.exam };
    wizStep = Math.max(1, Math.min(3, Number(step) || 1));
    wizReturnToApp = !!returnToApp;
    document.getElementById('onbStep1')?.classList.add('hidden');
    document.getElementById('onbStep2')?.classList.remove('hidden');
    document.getElementById('onboardingOverlay')?.classList.remove('hidden');
    renderWizard();
  }

  function refreshAll() {
    renderHeaderMeta();
    renderHome();
    renderLearn();
    renderAiTutor();
    renderProgress();
    renderProfilePrefs();
  }

  function openPhotoDoubt() {
    if (typeof window.__dimagRushOpenPhotoDoubt === 'function') window.__dimagRushOpenPhotoDoubt();
    else document.getElementById('photoDoubtModal')?.classList.remove('hidden');
  }

  function bindEvents() {
    document.getElementById('d3ContinueBtn')?.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.chId;
      if (id) openChapterHub(id, 'notes', 'home');
      else if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('learn');
    });
    document.getElementById('d3MistakeBtn')?.addEventListener('click', () => openMistakeView('home'));
    document.getElementById('d3MistakeCard')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      openMistakeView('home');
    });

    document.getElementById('d3HubBackBtn')?.addEventListener('click', closeChapterHub);
    document.querySelectorAll('[data-ch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopChTimer();
        activeChapterTab = btn.dataset.chTab;
        chQuizState = null;
        setZeroScrollMode(false);
        renderChapterHub();
      });
    });
    document.getElementById('d3HubAskAiBtn')?.addEventListener('click', () => {
      const s = getSave();
      const p = getPrefs();
      if (!canUseFreeAi(s)) {
        toast(
          p.medium === 'hi'
            ? `आज की मुफ्त AI सीमा (${FREE_AI_LIMIT}/${FREE_AI_LIMIT}) पूरी हो गई। और क्रेडिट के लिए DimagRush Pro देखें!`
            : `Daily free AI limit reached (${FREE_AI_LIMIT}/${FREE_AI_LIMIT}). Upgrade to DimagRush Pro for more!`,
          'warn'
        );
        if (typeof window.__openDimagRushProModal === 'function') window.__openDimagRushProModal();
        return;
      }
      const ch = lc()?.getChapterById(activeChapterId);
      const activeQ = chQuizState?.questions?.[chQuizState.idx]?.prompt || '';
      stopChTimer();
      setZeroScrollMode(false);
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('ai');
      const input = document.getElementById('d3AiInput');
      if (input) {
        input.value = activeQ
          ? `Explain this question step-by-step: ${activeQ}`
          : (ch ? `Explain key concepts of ${ch.title}` : '');
        input.focus();
      }
    });

    document.getElementById('d3MistakeBackBtn')?.addEventListener('click', () => {
      mistakeQuiz = null;
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView(returnView || 'home');
    });

    document.getElementById('d3AiSendBtn')?.addEventListener('click', sendAiDoubt);
    document.getElementById('d3AiInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAiDoubt(); }
    });
    document.getElementById('d3AiPhotoBtn')?.addEventListener('click', openPhotoDoubt);
    document.getElementById('d3AiCamInlineBtn')?.addEventListener('click', openPhotoDoubt);

    document.getElementById('openSetupWizardBtn')?.addEventListener('click', () => openWizard(1, true));
    document.querySelectorAll('[data-d3-prof-med]').forEach(b => b.addEventListener('click', () => {
      updatePrefs({ medium: b.dataset.d3ProfMed }, b.dataset.d3ProfMed === 'hi' ? 'हिंदी माध्यम सक्रिय' : 'English Medium active');
    }));
    document.querySelectorAll('[data-d3-prof-class]').forEach(b => b.addEventListener('click', () => {
      updatePrefs({ classLevel: b.dataset.d3ProfClass, clearLastChapter: true }, `Updated to ${lc()?.TRACK_META?.[b.dataset.d3ProfClass]?.label || b.dataset.d3ProfClass}.`);
    }));
    document.querySelectorAll('[data-d3-prof-stream]').forEach(b => b.addEventListener('click', () => {
      updatePrefs({ stream: b.dataset.d3ProfStream, clearLastChapter: true }, `Stream set to ${b.dataset.d3ProfStream.toUpperCase()}.`);
    }));

    document.getElementById('onbGuestBtn')?.addEventListener('click', () => openWizard(1, false));
    document.querySelectorAll('[data-onb-med]').forEach(b => b.addEventListener('click', () => {
      wizDraft.medium = b.dataset.onbMed === 'hi' ? 'hi' : 'en';
      if (window.DimagRushI18n?.setLang) window.DimagRushI18n.setLang(wizDraft.medium);
      renderWizard();
    }));
    document.querySelectorAll('[data-onb-class]').forEach(b => b.addEventListener('click', () => {
      wizDraft.classLevel = b.dataset.onbClass;
      renderWizard();
    }));
    document.querySelectorAll('[data-onb-stream]').forEach(b => b.addEventListener('click', () => {
      wizDraft.stream = b.dataset.onbStream === 'pcb' ? 'pcb' : 'pcm';
      renderWizard();
    }));
    document.getElementById('onbBackBtn')?.addEventListener('click', () => {
      if (wizStep > 1) { wizStep -= 1; renderWizard(); }
      else if (wizReturnToApp) document.getElementById('onboardingOverlay')?.classList.add('hidden');
      else {
        document.getElementById('onbStep2')?.classList.add('hidden');
        document.getElementById('onbStep1')?.classList.remove('hidden');
      }
    });
    document.getElementById('onbNextBtn')?.addEventListener('click', () => {
      if (wizStep < 3) { wizStep += 1; renderWizard(); }
    });
    document.getElementById('onbDoneBtn')?.addEventListener('click', () => {
      const s = getSave();
      if (s) s.onboarded = true;
      document.getElementById('onboardingOverlay')?.classList.add('hidden');
      updatePrefs({
        medium: wizDraft.medium,
        classLevel: wizDraft.classLevel,
        stream: wizDraft.stream,
        exam: wizDraft.exam,
        clearLastChapter: !wizReturnToApp
      }, `${lc()?.TRACK_META?.[wizDraft.classLevel]?.label || 'Class'} ready!`);
      if (typeof window.__dimagRushShowView === 'function') {
        window.__dimagRushShowView(wizReturnToApp ? 'learn' : 'home');
      }
    });
  }

  function init() {
    bindEvents();
    refreshAll();
  }

  window.DimagRush3 = {
    init,
    refreshAll,
    renderHeaderMeta,
    renderHome,
    renderLearn,
    renderAiTutor,
    renderProgress,
    renderProfilePrefs,
    openChapterHub,
    openMistakeView,
    openWizard,
    getPrefs
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
