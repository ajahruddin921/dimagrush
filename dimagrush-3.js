/* ============================================================================
   DimagRush 3.0 — Chapter-Wise NCERT Learning & Full-Screen Study Controller
   - Preserves Firebase Auth, Firestore save limits (save.studyPlan & save.chapterStats),
     Cloudflare /api/gemini endpoint, Photo Doubt Solver, Pro/UPI & Admin access.
   - Zero fake metrics, zero hearts/gems/quests/community/ad bloat.
   - Full-Screen (100dvh) Chapter Hub (Notes, Formulas, Practice, Test & PYQs)
     and Full-Screen Mistake Revision.
   - Streamlined 3-Step Onboarding Wizard (Medium -> Class [& Stream 11-12] -> Exam).
   ============================================================================ */
(function () {
  'use strict';

  const AI_PILLS = [
    { id: 'simple', label: 'Explain Simply', label_hi: 'सरल शब्दों में' },
    { id: 'step', label: 'Solve Step-by-Step', label_hi: 'चरण-दर-चरण हल' },
    { id: 'quiz', label: 'Ask Me Questions', label_hi: 'मुझसे प्रश्न पूछें' }
  ];

  let activeChapterId = null;
  let activeChapterTab = 'notes'; // 'notes' | 'formulas' | 'practice' | 'test'
  let activeSciTag = 'all';
  let activeAiMode = 'simple';
  let aiChatHistory = [];

  // Inline full-screen quiz state inside Chapter Hub
  let chQuizState = null;
  let chTestTimerId = null;

  // Daily 3-question warmup state
  let warmupState = { date: '', idx: 0, answers: {}, items: [] };

  // Full-screen Mistake Revision state
  let mistakeFilter = 'due'; // 'due' | 'all' | 'revised'
  let mistakeQuiz = null;

  // 3-step onboarding draft
  let wizStep = 1;
  let wizDraft = { medium: 'en', classLevel: 'c10', stream: 'pcm', exam: 'board' };
  let wizReturnToApp = false;

  // Track which fullscreen overlay was opened from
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
    const rawGoal = String(s?.goal || 'c10').toLowerCase();
    const validClass = ['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'].includes(rawGoal)
      ? rawGoal
      : (rawGoal === 'c68' ? 'c8' : (rawGoal === 'c910' ? 'c10' : (['c1112', 'jee_main', 'jee_adv', 'neet'].includes(rawGoal) ? 'c11' : 'c10')));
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
      s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0 };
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
  }

  function formatSubLabel(subj) {
    const p = getPrefs();
    return lc()?.getSubjectLabel(subj, p.medium, true) || subj;
  }

  function examLabel(examId) {
    const p = getPrefs();
    const list = lc()?.getExamOptionsForClass(p.classLevel, p.stream) || [];
    const found = list.find(e => e.id === examId);
    if (!found) return p.isSenior ? 'Board Exam' : 'School Exam';
    return p.medium === 'hi' ? (found.label_hi || found.label) : found.label;
  }

  // =========================================================================
  // 1. HEADER & PROFILE SYNC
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
  // 2. HOME TAB — STRICTLY 3 CORE CARDS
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

    // Greeting header
    const greetNameEl = document.getElementById('d3GreetName');
    const greetBadgeEl = document.getElementById('d3ClassBadge');
    const greetStreakEl = document.getElementById('d3StreakVal');
    if (greetNameEl) greetNameEl.textContent = hi ? `नमस्ते, ${getDisplayName()}` : `Hi, ${getDisplayName()}`;
    if (greetBadgeEl) {
      greetBadgeEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'हिंदी माध्यम' : 'English Medium'}`
        : `${p.classLabel} • ${hi ? 'हिंदी माध्यम' : 'English Medium'}`;
    }
    const streak = Math.max(0, Number(s.dailyStreak) || 0);
    if (greetStreakEl) greetStreakEl.textContent = `${streak} ${streak === 1 ? 'Day' : 'Days'}`;

    // Card 1: Continue Chapter
    const relevant = l.getRelevantChapters(p.classLevel, p.stream);
    const lastId = s.studyPlan?.lastChapterId || '';
    let contCh = relevant.find(c => c.id === lastId) || relevant[0] || null;
    const contTitleEl = document.getElementById('d3ContinueTitle');
    const contSubEl = document.getElementById('d3ContinueSub');
    const contPctEl = document.getElementById('d3ContinuePct');
    const contBarEl = document.getElementById('d3ContinueBar');
    const contBtnEl = document.getElementById('d3ContinueBtn');
    const contTagEl = document.getElementById('d3ContinueTag');
    if (contCh) {
      const m = l.getChapterMetrics(contCh, s);
      const isNew = m.attempted === 0 && !m.conceptRead;
      if (contTagEl) contTagEl.textContent = isNew ? (hi ? 'शुरू करें' : 'Start Here') : (hi ? 'जारी रखें' : 'In Progress');
      if (contTitleEl) contTitleEl.textContent = getChapterTitle(contCh, p.medium);
      if (contSubEl) contSubEl.textContent = `${l.getSubjectLabel(contCh.subject, p.medium, false)} • Ch ${contCh.chapterNo}`;
      if (contPctEl) contPctEl.textContent = `${m.pct}%`;
      if (contBarEl) contBarEl.style.width = `${Math.max(isNew ? 0 : 4, m.pct)}%`;
      if (contBtnEl) {
        contBtnEl.textContent = isNew ? (hi ? 'अध्याय 1 शुरू करें' : 'Start Chapter 1') : (hi ? 'अध्याय जारी रखें' : 'Continue Chapter');
        contBtnEl.dataset.chId = contCh.id;
      }
    }

    // Card 2: Mistake Revision
    const mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
    const st = study();
    const today = todayISO();
    const dueList = st?.filterMistakes ? st.filterMistakes(mistakes, 'due', today) : mistakes.filter(m => !m.revised);
    const dueCount = dueList.length;
    const misBadgeEl = document.getElementById('d3MistakeBadge');
    const misValEl = document.getElementById('d3MistakeCount');
    const misSubEl = document.getElementById('d3MistakeSub');
    const misBtnEl = document.getElementById('d3MistakeBtn');
    if (misBadgeEl) {
      misBadgeEl.textContent = dueCount > 0 ? `${dueCount} Due` : (hi ? 'सभी पूर्ण' : 'All Clear');
      misBadgeEl.classList.toggle('is-mint', dueCount === 0);
    }
    if (misValEl) {
      misValEl.textContent = dueCount > 0
        ? `${dueCount} ${dueCount === 1 ? 'Question' : 'Questions'} to Revise`
        : `${mistakes.length} Saved`;
    }
    if (misSubEl) {
      if (dueCount > 0) {
        const chNames = [...new Set(dueList.map(m => m.chapter || m.sub || m.cat).filter(Boolean))].slice(0, 2);
        misSubEl.textContent = chNames.length ? chNames.join(' • ') : (hi ? 'गलतियों को दोबारा हल करें' : 'Review wrong questions from recent quizzes');
      } else if (mistakes.length > 0) {
        misSubEl.textContent = hi ? 'सभी सहेजी गई गलतियाँ दोहरा ली गईं।' : 'Great job — no pending mistakes due right now.';
      } else {
        misSubEl.textContent = hi ? 'अभ्यास के गलत प्रश्न अपने आप यहाँ जुड़ जाएँगे।' : 'Wrong quiz answers auto-save here for revision.';
      }
    }
    if (misBtnEl) {
      misBtnEl.textContent = dueCount > 0 ? (hi ? 'रिवीज़न शुरू करें' : 'Revise Now') : (hi ? 'नोटबुक देखें' : 'Open Notebook');
    }

    // Card 3: Daily 3-Question Warmup
    const warmupKey = `${today}_${p.classLevel}_${p.stream}_${p.medium}`;
    if (warmupState.date !== warmupKey) {
      warmupState = { date: warmupKey, idx: 0, answers: {}, items: buildDailyWarmupItems() };
    }
    renderWarmupCard();
  }

  function renderWarmupCard() {
    const body = document.getElementById('d3WarmupBody');
    const prog = document.getElementById('d3WarmupProg');
    if (!body) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const items = warmupState.items || [];
    if (!items.length) {
      body.innerHTML = `<div class="d3-empty-mini">Practice a chapter in Learn to unlock daily warmup questions.</div>`;
      return;
    }
    const doneCount = Object.keys(warmupState.answers).length;
    if (prog) prog.textContent = `${doneCount} / ${items.length}`;

    if (warmupState.idx >= items.length) {
      const right = items.reduce((acc, q, i) => acc + (warmupState.answers[i] === q.answerIdx ? 1 : 0), 0);
      body.innerHTML = `
        <div class="d3-warmup-done">
          <div class="d3-warmup-score mono tabular">${right} / ${items.length}</div>
          <div class="d3-warmup-done-title">${hi ? 'आज का वार्मअप पूरा!' : 'Daily Warmup Complete'}</div>
          <p class="d3-muted">${hi ? 'गलत उत्तर अपने आप Mistake Revision में सहेज दिए गए हैं।' : 'Any incorrect answers were saved automatically to Mistake Revision.'}</p>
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
        const isCorrect = chosen === q.answerIdx;
        if (q.chRef) recordChapterAttempt(q.chRef, q, chosen, isCorrect, false);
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
  // 3. LEARN TAB — SCHOOL-ACCURATE SUBJECT RAIL & ORDERED CHAPTER LIST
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

    // Context badge
    const ctxEl = document.getElementById('d3LearnContext');
    if (ctxEl) {
      ctxEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${examLabel(p.exam)}`
        : `${p.classLabel} • ${examLabel(p.exam)}`;
    }

    // Subject rail
    const rail = document.getElementById('d3SubjectRail');
    if (rail) {
      rail.innerHTML = subjects.map(sub => {
        const active = sub === subj;
        const icon = l.getSubjectIcon(sub);
        const label = l.getSubjectLabel(sub, p.medium, true);
        return `<button type="button" class="neo-cat-pill d3-subj-pill ${active ? 'active' : ''}" data-d3-subj="${esc(sub)}" aria-pressed="${active ? 'true' : 'false'}">
          <svg class="icon icon-xs"><use href="#${esc(icon)}"/></svg>
          <span>${esc(label)}</span>
        </button>`;
      }).join('');
      rail.querySelectorAll('[data-d3-subj]').forEach(btn => {
        btn.addEventListener('click', () => {
          const plan = ensurePlan(s);
          plan.activeSubject = btn.dataset.d3Subj;
          activeSciTag = 'all';
          persist(false);
          renderLearn();
        });
      });
    }

    // Optional Science sub-tag filter ONLY for Class 9–10 Science
    const sciWrap = document.getElementById('d3SciTagRow');
    const showSciTags = !p.isSenior && l.classBucket(p.classLevel) === 'c910' && subj === 'science';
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

    // Ordered Chapter List
    const listEl = document.getElementById('d3ChapterList');
    if (!listEl) return;
    const chapters = l.getChaptersForSubject(p.classLevel, p.stream, subj, showSciTags ? activeSciTag : 'all');
    if (!chapters.length) {
      listEl.innerHTML = `<div class="d3-empty-card">${hi ? 'इस विषय के लिए कोई अध्याय नहीं मिला।' : 'No chapters found for this filter.'}</div>`;
      return;
    }

    listEl.innerHTML = chapters.map(ch => {
      const m = l.getChapterMetrics(ch, s);
      const statusCls = m.statusKey === 'mastered' ? 'is-mint' : m.statusKey === 'in_progress' ? 'is-amber' : 'is-ice';
      const sciChip = ch.sciTag ? `<span class="d3-ch-scitag">${esc(ch.sciTag.charAt(0).toUpperCase() + ch.sciTag.slice(1))}</span>` : '';
      const subjTag = (subj === 'pcm_all' || subj === 'pcb_all')
        ? `<span class="d3-ch-scitag">${esc(l.getSubjectLabel(ch.subject, p.medium, true))}</span>`
        : '';
      return `
        <button type="button" class="d3-chapter-card" data-open-ch="${esc(ch.id)}">
          <div class="d3-ch-top">
            <span class="d3-ch-num mono tabular">Ch ${ch.chapterNo}</span>
            <div class="d3-ch-badges">${subjTag}${sciChip}<span class="d3-status-pill ${statusCls}">${esc(m.status)}</span></div>
          </div>
          <div class="d3-ch-title">${esc(getChapterTitle(ch, p.medium))}</div>
          <div class="d3-ch-summary">${esc(getChapterSummary(ch, p.medium))}</div>
          <div class="d3-ch-foot">
            <div class="d3-ch-bar"><span style="width:${m.pct}%"></span></div>
            <span class="d3-ch-cta">${hi ? 'खोलें' : 'Open Hub'} <svg class="icon icon-xs"><use href="#i-chevron-right"/></svg></span>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('[data-open-ch]').forEach(btn => {
      btn.addEventListener('click', () => openChapterHub(btn.dataset.openCh, 'notes', 'learn'));
    });
  }

  // =========================================================================
  // 4. FULL-SCREEN CHAPTER HUB (100dvh, 4 Segmented Tabs)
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
    activeChapterTab = ['notes', 'formulas', 'practice', 'test'].includes(tab) ? tab : 'notes';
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
    if (typeof window.__dimagRushShowView === 'function') {
      window.__dimagRushShowView(returnView || 'learn');
    }
  }

  function renderChapterHub() {
    const l = lc();
    const s = getSave();
    const ch = l?.getChapterById(activeChapterId);
    if (!ch || !s) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';

    const titleEl = document.getElementById('d3HubTitle');
    const subEl = document.getElementById('d3HubSub');
    if (titleEl) titleEl.textContent = getChapterTitle(ch, p.medium);
    if (subEl) subEl.textContent = `${p.classLabel} • ${l.getSubjectLabel(ch.subject, p.medium, true)} • Ch ${ch.chapterNo}`;

    document.querySelectorAll('[data-ch-tab]').forEach(btn => {
      const on = btn.dataset.chTab === activeChapterTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const body = document.getElementById('d3HubBody');
    const nextActionBtn = document.getElementById('d3HubNextBtn');
    if (!body) return;

    if (activeChapterTab === 'notes') {
      const m = l.getChapterMetrics(ch, s);
      body.innerHTML = `
        <div class="d3-fs-card">
          <div class="d3-section-eyebrow">${hi ? 'अध्याय परिचय' : 'Overview'}</div>
          <p class="d3-body-text">${esc(ch.intro || getChapterSummary(ch, p.medium))}</p>
        </div>
        ${Array.isArray(ch.concepts) && ch.concepts.length ? `
          <div class="d3-fs-card">
            <div class="d3-section-eyebrow">${hi ? 'मुख्य अवधारणाएँ' : 'Core Concepts'}</div>
            <ul class="d3-clean-list">
              ${ch.concepts.map(item => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${Array.isArray(ch.notes) && ch.notes.length ? `
          <div class="d3-fs-card">
            <div class="d3-section-eyebrow">${hi ? 'त्वरित नोट्स' : 'Short Notes'}</div>
            <ul class="d3-clean-list">
              ${ch.notes.map(item => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${Array.isArray(ch.examPoints) && ch.examPoints.length ? `
          <div class="d3-fs-card is-highlight">
            <div class="d3-section-eyebrow">${hi ? 'परीक्षा मुख्य बिंदु' : 'Exam Points to Remember'}</div>
            <ul class="d3-clean-list">
              ${ch.examPoints.map(item => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        <div class="d3-inline-action">
          <button type="button" id="d3MarkReadBtn" class="btn ${m.conceptRead ? 'btn-outline' : 'btn-primary'} btn-block">
            ${m.conceptRead ? (hi ? 'नोट्स पूर्ण चिह्नित' : 'Notes Marked as Read') : (hi ? 'नोट्स पूर्ण चिह्नित करें' : 'Mark Notes as Read')}
          </button>
        </div>
      `;
      document.getElementById('d3MarkReadBtn')?.addEventListener('click', () => {
        if (!s.chapterStats) s.chapterStats = {};
        if (!s.chapterStats[ch.id]) s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0 };
        s.chapterStats[ch.id].conceptRead = true;
        touchStreak(s);
        persist(false);
        toast(hi ? 'नोट्स प्रगति सहेजी गई।' : 'Notes marked as read.', 'ok');
        renderChapterHub();
      });
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'सूत्र देखें' : 'Formula Sheet';
        nextActionBtn.onclick = () => { activeChapterTab = 'formulas'; renderChapterHub(); };
      }
    } else if (activeChapterTab === 'formulas') {
      const formulas = Array.isArray(ch.formulas) ? ch.formulas : [];
      if (!formulas.length) {
        body.innerHTML = `<div class="d3-fs-card">${hi ? 'इस अध्याय के लिए कोई सूत्र सूचीबद्ध नहीं है।' : 'No formula cards are listed for this chapter.'}</div>`;
      } else {
        body.innerHTML = formulas.map((f, i) => `
          <div class="d3-formula-card">
            <div class="d3-formula-head">
              <span class="d3-formula-name">${esc(f.name || `Formula ${i + 1}`)}</span>
              ${f.units ? `<span class="d3-tag-amber">${esc(f.units)}</span>` : ''}
            </div>
            <div class="d3-formula-expr mono">${esc(f.expr || '')}</div>
            ${f.symbols ? `<div class="d3-formula-meta"><strong>${hi ? 'प्रतीक:' : 'Symbols:'}</strong> ${esc(f.symbols)}</div>` : ''}
            ${f.example ? `<div class="d3-formula-example"><strong>${hi ? 'उदाहरण:' : 'Worked Example:'}</strong> ${esc(f.example)}</div>` : ''}
          </div>
        `).join('');
      }
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'अभ्यास प्रश्न' : 'Practice Quiz';
        nextActionBtn.onclick = () => { activeChapterTab = 'practice'; stopChTimer(); chQuizState = null; renderChapterHub(); };
      }
    } else if (activeChapterTab === 'practice') {
      if (!chQuizState || chQuizState.mode !== 'practice' || chQuizState.chapterId !== ch.id) {
        startChapterQuiz(ch, 'practice');
      } else {
        renderChapterQuizUI(ch, body);
      }
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'अध्याय टेस्ट' : 'Chapter Test';
        nextActionBtn.onclick = () => { activeChapterTab = 'test'; stopChTimer(); chQuizState = null; renderChapterHub(); };
      }
    } else if (activeChapterTab === 'test') {
      if (!chQuizState || chQuizState.mode !== 'test' || chQuizState.chapterId !== ch.id) {
        renderChapterTestIntro(ch, body);
      } else {
        renderChapterQuizUI(ch, body);
      }
      if (nextActionBtn) {
        nextActionBtn.textContent = hi ? 'सभी अध्याय' : 'All Chapters';
        nextActionBtn.onclick = () => closeChapterHub();
      }
    }
    renderMath(body);
    body.scrollTop = 0;
  }

  function renderChapterTestIntro(ch, body) {
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const allQs = Array.isArray(ch.questions) ? ch.questions : [];
    const pyqCount = allQs.filter(q => q.isPyq).length;
    const totalSec = Math.max(90, allQs.length * 45);
    const mins = Math.ceil(totalSec / 60);
    body.innerHTML = `
      <div class="d3-fs-card d3-test-intro">
        <span class="d3-status-pill is-amber">${pyqCount > 0 ? `${pyqCount} PYQ / Board Tagged` : 'Timed Chapter Check'}</span>
        <h3 class="d3-card-title" style="margin-top:10px;">${esc(getChapterTitle(ch, p.medium))} — ${hi ? 'अध्याय टेस्ट' : 'Chapter Test'}</h3>
        <p class="d3-body-text">${hi ? 'समय-सीमा के साथ सभी प्रश्न हल करें और अंत में सटीक विश्लेषण देखें।' : 'Solve all chapter questions under a calm timer and get an accuracy breakdown at the end. Unlimited retries.'}</p>
        <div class="d3-kpi-mini-row">
          <div><strong class="mono tabular">${allQs.length}</strong><span>${hi ? 'प्रश्न' : 'Questions'}</span></div>
          <div><strong class="mono tabular">${mins} min</strong><span>${hi ? 'समय' : 'Timer'}</span></div>
          <div><strong class="mono tabular">${pyqCount}</strong><span>PYQ / Core</span></div>
        </div>
        <div class="d3-btn-stack" style="margin-top:16px;">
          <button type="button" id="d3StartTimedTestBtn" class="btn btn-primary btn-block btn-lg">${hi ? 'टाइम्ड टेस्ट शुरू करें' : 'Start Timed Chapter Test'}</button>
          ${pyqCount > 0 ? `<button type="button" id="d3StartPyqOnlyBtn" class="btn btn-outline btn-block">${hi ? `केवल PYQ प्रश्न (${pyqCount})` : `Practice PYQ / Board Tagged (${pyqCount})`}</button>` : ''}
        </div>
      </div>
    `;
    document.getElementById('d3StartTimedTestBtn')?.addEventListener('click', () => startChapterQuiz(ch, 'test', false));
    document.getElementById('d3StartPyqOnlyBtn')?.addEventListener('click', () => startChapterQuiz(ch, 'test', true));
  }

  function startChapterQuiz(ch, mode = 'practice', pyqOnly = false) {
    stopChTimer();
    const l = lc();
    const rawList = Array.isArray(ch.questions) ? ch.questions : [];
    const filtered = pyqOnly ? rawList.filter(q => q.isPyq) : rawList;
    const pool = (filtered.length ? filtered : rawList).map(r => l.normalizeQuestionMeta(r, ch));
    const totalSec = mode === 'test' ? Math.max(90, pool.length * 45) : 0;
    chQuizState = {
      chapterId: ch.id,
      mode,
      questions: pool,
      idx: 0,
      answers: {},
      submitted: false,
      remainingSec: totalSec,
      pyqOnly
    };
    if (mode === 'test') {
      chTestTimerId = setInterval(() => {
        if (!chQuizState || chQuizState.submitted) { stopChTimer(); return; }
        chQuizState.remainingSec = Math.max(0, chQuizState.remainingSec - 1);
        const chip = document.getElementById('d3TestTimerChip');
        if (chip) {
          const mm = String(Math.floor(chQuizState.remainingSec / 60)).padStart(2, '0');
          const ss = String(chQuizState.remainingSec % 60).padStart(2, '0');
          chip.textContent = `${mm}:${ss}`;
        }
        if (chQuizState.remainingSec === 0) {
          finishChapterTest(ch);
        }
      }, 1000);
    }
    const body = document.getElementById('d3HubBody');
    if (body) renderChapterQuizUI(ch, body);
  }

  function finishChapterTest(ch) {
    if (!chQuizState || chQuizState.submitted) return;
    stopChTimer();
    chQuizState.submitted = true;
    const s = getSave();
    if (s) {
      if (!s.chapterStats) s.chapterStats = {};
      if (!s.chapterStats[ch.id]) s.chapterStats[ch.id] = { attempted: 0, correct: 0, conceptRead: false, testsDone: 0 };
      s.chapterStats[ch.id].testsDone = (Number(s.chapterStats[ch.id].testsDone) || 0) + 1;
      chQuizState.questions.forEach((q, i) => {
        const picked = chQuizState.answers[i];
        const isRight = picked === q.answerIdx;
        recordChapterAttempt(ch, q, picked !== undefined ? picked : -1, isRight, true);
      });
      persist(false);
    }
    const body = document.getElementById('d3HubBody');
    if (body) renderChapterQuizUI(ch, body);
  }

  function renderChapterQuizUI(ch, body) {
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const qs = chQuizState.questions;
    if (!qs.length) {
      body.innerHTML = `<div class="d3-fs-card">No questions available for this chapter yet.</div>`;
      return;
    }

    // Completed view
    if (chQuizState.submitted || (chQuizState.mode === 'practice' && chQuizState.idx >= qs.length)) {
      const right = qs.reduce((acc, q, i) => acc + (chQuizState.answers[i] === q.answerIdx ? 1 : 0), 0);
      const answeredCount = Object.keys(chQuizState.answers).length;
      const wrong = answeredCount - right;
      const skipped = qs.length - answeredCount;
      const accPct = qs.length ? Math.round((right / qs.length) * 100) : 0;
      body.innerHTML = `
        <div class="d3-fs-card d3-result-hero">
          <div class="d3-result-pct mono tabular">${accPct}%</div>
          <div class="d3-card-title">${chQuizState.mode === 'test' ? (hi ? 'अध्याय टेस्ट परिणाम' : 'Chapter Test Complete') : (hi ? 'अभ्यास पूर्ण' : 'Practice Complete')}</div>
          <p class="d3-muted">${hi ? 'गलत उत्तर आपके Mistake Revision में स्वतः जुड़ गए हैं।' : 'Incorrect answers were saved automatically to Mistake Revision for spaced review.'}</p>
          <div class="d3-kpi-mini-row">
            <div><strong class="mono tabular">${right}</strong><span>${hi ? 'सही' : 'Correct'}</span></div>
            <div><strong class="mono tabular">${wrong}</strong><span>${hi ? 'गलत' : 'Wrong'}</span></div>
            <div><strong class="mono tabular">${skipped}</strong><span>${hi ? 'छोड़े गए' : 'Skipped'}</span></div>
          </div>
          <div class="d3-btn-stack" style="margin-top:16px;">
            <button type="button" id="d3RetryQuizBtn" class="btn btn-primary btn-block">${hi ? 'दोबारा अभ्यास करें' : 'Retry Chapter Quiz'}</button>
            <button type="button" id="d3OpenMistakesFromChBtn" class="btn btn-outline btn-block">${hi ? 'Mistake Revision खोलें' : 'Open Mistake Revision'}</button>
          </div>
        </div>
        <div class="d3-section-eyebrow" style="margin:14px 4px 8px;">${hi ? 'समाधान समीक्षा' : 'Answer Review'}</div>
        ${qs.map((q, i) => {
          const picked = chQuizState.answers[i];
          const ok = picked === q.answerIdx;
          return `<div class="d3-review-row ${ok ? 'is-right' : 'is-wrong'}">
            <div class="d3-review-q"><strong>Q${i + 1}.</strong> ${esc(q.prompt)}</div>
            <div class="d3-review-ans">${ok ? '✓' : '✕'} ${hi ? 'सही:' : 'Answer:'} <strong>${esc(q.options[q.answerIdx])}</strong>${!ok && picked !== undefined ? ` • ${hi ? 'आपका:' : 'Yours:'} ${esc(q.options[picked])}` : ''}</div>
            <div class="d3-review-exp">${esc(q.explain)}</div>
          </div>`;
        }).join('')}
      `;
      document.getElementById('d3RetryQuizBtn')?.addEventListener('click', () => startChapterQuiz(ch, chQuizState.mode, chQuizState.pyqOnly));
      document.getElementById('d3OpenMistakesFromChBtn')?.addEventListener('click', () => openMistakeView('learn'));
      renderMath(body);
      return;
    }

    const q = qs[chQuizState.idx];
    const picked = chQuizState.answers[chQuizState.idx];
    const showInstant = chQuizState.mode === 'practice' && picked !== undefined;
    const mm = String(Math.floor(chQuizState.remainingSec / 60)).padStart(2, '0');
    const ss = String(chQuizState.remainingSec % 60).padStart(2, '0');

    body.innerHTML = `
      <div class="d3-quiz-meta">
        <span class="mono tabular d3-muted">Q${chQuizState.idx + 1} / ${qs.length}</span>
        <div style="display:flex;gap:8px;align-items:center;">
          ${q.isPyq ? `<span class="d3-tag-amber">${esc(q.pyqTag || 'PYQ')}</span>` : ''}
          ${chQuizState.mode === 'test' ? `<span id="d3TestTimerChip" class="d3-timer-pill mono tabular">${mm}:${ss}</span>` : ''}
        </div>
      </div>
      <div class="d3-quiz-bar"><span style="width:${Math.round(((chQuizState.idx + 1) / qs.length) * 100)}%"></span></div>
      <div class="d3-fs-card">
        <div class="d3-quiz-prompt">${esc(q.prompt)}</div>
        ${q.eq ? `<div class="d3-eq-chip mono">${esc(q.eq)}</div>` : ''}
        <div class="d3-opts-stack">
          ${q.options.map((opt, oi) => {
            let cls = 'd3-opt-btn';
            if (showInstant) {
              if (oi === q.answerIdx) cls += ' is-right';
              else if (oi === picked) cls += ' is-wrong';
            } else if (chQuizState.mode === 'test' && oi === picked) {
              cls += ' is-selected';
            }
            return `<button type="button" class="${cls}" data-cq-opt="${oi}" ${showInstant ? 'disabled' : ''}>
              <span class="d3-opt-key">${String.fromCharCode(65 + oi)}</span>
              <span>${esc(opt)}</span>
            </button>`;
          }).join('')}
        </div>
        ${showInstant ? `
          <div class="d3-explain-box ${picked === q.answerIdx ? 'is-right' : 'is-wrong'}">
            <strong>${picked === q.answerIdx ? (hi ? 'सही उत्तर!' : 'Correct!') : (hi ? 'गलत उत्तर — सही जवाब:' : 'Not quite — Correct answer:')}</strong>
            ${picked !== q.answerIdx ? `<span> ${esc(q.options[q.answerIdx])}. </span>` : ' '}
            <span>${esc(q.explain)}</span>
          </div>
        ` : ''}
      </div>
      <div class="d3-quiz-nav">
        <button type="button" id="d3CqPrevBtn" class="btn btn-outline btn-sm" ${chQuizState.idx === 0 ? 'disabled' : ''}>${hi ? 'पिछला' : 'Previous'}</button>
        ${chQuizState.mode === 'test' && chQuizState.idx === qs.length - 1
          ? `<button type="button" id="d3CqSubmitBtn" class="btn btn-primary btn-sm">${hi ? 'टेस्ट सबमिट करें' : 'Submit Test'}</button>`
          : `<button type="button" id="d3CqNextBtn" class="btn btn-primary btn-sm">${chQuizState.idx === qs.length - 1 ? (hi ? 'परिणाम देखें' : 'Finish') : (hi ? 'अगला' : 'Next')}</button>`}
      </div>
    `;

    body.querySelectorAll('[data-cq-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.cqOpt);
        if (chQuizState.mode === 'practice') {
          if (chQuizState.answers[chQuizState.idx] !== undefined) return;
          chQuizState.answers[chQuizState.idx] = chosen;
          recordChapterAttempt(ch, q, chosen, chosen === q.answerIdx, false);
          renderHeaderMeta();
        } else {
          chQuizState.answers[chQuizState.idx] = chosen;
        }
        renderChapterQuizUI(ch, body);
      });
    });
    document.getElementById('d3CqPrevBtn')?.addEventListener('click', () => {
      chQuizState.idx = Math.max(0, chQuizState.idx - 1);
      renderChapterQuizUI(ch, body);
    });
    document.getElementById('d3CqNextBtn')?.addEventListener('click', () => {
      chQuizState.idx += 1;
      renderChapterQuizUI(ch, body);
    });
    document.getElementById('d3CqSubmitBtn')?.addEventListener('click', () => finishChapterTest(ch));
    renderMath(body);
  }

  // =========================================================================
  // 5. FULL-SCREEN MISTAKE REVISION (100dvh)
  // =========================================================================
  function openMistakeView(fromView = 'home') {
    returnView = fromView || 'home';
    mistakeQuiz = null;
    if (typeof window.__dimagRushShowView === 'function') {
      window.__dimagRushShowView('mistake');
    }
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

    if (mistakeQuiz) {
      renderMistakeQuizUI(body);
      if (actionBtn) {
        actionBtn.textContent = hi ? 'सूची पर लौटें' : 'Back to List';
        actionBtn.onclick = () => { mistakeQuiz = null; renderMistakeView(); };
      }
      return;
    }

    const filtered = st?.filterMistakes
      ? st.filterMistakes(all, mistakeFilter, today)
      : (mistakeFilter === 'revised' ? all.filter(m => m.revised) : (mistakeFilter === 'due' ? all.filter(m => !m.revised) : all));
    const retestable = filtered.filter(m => Array.isArray(m.options) && m.options.length >= 2 && Number.isInteger(m.answerIdx));

    body.innerHTML = `
      <div class="d3-seg-bar">
        ${['due', 'all', 'revised'].map(f => {
          const cnt = st?.filterMistakes ? st.filterMistakes(all, f, today).length : all.length;
          const lbl = f === 'due' ? (hi ? 'बाकी' : 'Due') : f === 'revised' ? (hi ? 'पूर्ण' : 'Revised') : (hi ? 'सभी' : 'All');
          return `<button type="button" class="d3-seg-btn ${mistakeFilter === f ? 'active' : ''}" data-m-filter="${f}">${lbl} (${cnt})</button>`;
        }).join('')}
      </div>
      ${filtered.length === 0 ? `
        <div class="d3-fs-card d3-empty-card" style="text-align:center;">
          <div class="d3-card-title">${mistakeFilter === 'due' ? (hi ? 'कोई बकाया गलती नहीं!' : 'All Caught Up') : (hi ? 'अभी कोई प्रश्न नहीं' : 'No Saved Mistakes Yet')}</div>
          <p class="d3-muted">${hi ? 'अध्याय अभ्यास में कोई भी प्रश्न गलत होने पर यहाँ अपने आप दिखेगा।' : 'Whenever you miss a question in a chapter quiz or warmup, it appears here automatically.'}</p>
          <button type="button" id="d3GoLearnFromMistakes" class="btn btn-primary btn-sm" style="margin-top:10px;">${hi ? 'अध्याय अभ्यास खोलें' : 'Go to Learn'}</button>
        </div>
      ` : filtered.map((m, i) => `
        <div class="d3-mistake-item">
          <div class="d3-ch-top">
            <span class="d3-tag-ice">${esc(m.chapter || m.sub || m.cat || 'Practice')}</span>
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
      btn.addEventListener('click', () => {
        mistakeFilter = btn.dataset.mFilter;
        renderMistakeView();
      });
    });
    document.getElementById('d3GoLearnFromMistakes')?.addEventListener('click', () => {
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('learn');
    });
    body.querySelectorAll('[data-m-mark]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = filtered[Number(btn.dataset.mMark)];
        if (!target) return;
        const idxInAll = all.indexOf(target);
        if (idxInAll >= 0) {
          if (st?.recordMistakeReview && !target.revised) {
            all[idxInAll] = st.recordMistakeReview(target, true, today);
          } else {
            all[idxInAll].revised = !all[idxInAll].revised;
          }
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
          <div class="d3-card-title">${hi ? 'रिवीज़न सत्र पूर्ण' : 'Revision Session Complete'}</div>
          <p class="d3-muted">${right} / ${items.length} ${hi ? 'सही दोहराए गए।' : 'revised correctly.'}</p>
          <button type="button" id="d3MistakeDoneBtn" class="btn btn-primary btn-block">${hi ? 'हो गया' : 'Done'}</button>
        </div>
      `;
      document.getElementById('d3MistakeDoneBtn')?.addEventListener('click', () => {
        mistakeQuiz = null;
        renderMistakeView();
      });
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
            <strong>${picked === m.answerIdx ? (hi ? 'बढ़िया! सही दोहराया।' : 'Mastered!') : (hi ? 'सही उत्तर:' : 'Correct:')}</strong>
            <span> ${esc(m.explain || m.options[m.answerIdx])}</span>
          </div>
        ` : ''}
      </div>
      ${answered ? `<div class="d3-quiz-nav"><span></span><button type="button" id="d3MqNext" class="btn btn-primary btn-sm">${mistakeQuiz.idx === items.length - 1 ? (hi ? 'परिणाम देखें' : 'Finish') : (hi ? 'अगला' : 'Next')}</button></div>` : ''}
    `;
    body.querySelectorAll('[data-mq-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mistakeQuiz.answers[mistakeQuiz.idx] !== undefined) return;
        const chosen = Number(btn.dataset.mqOpt);
        mistakeQuiz.answers[mistakeQuiz.idx] = chosen;
        const isRight = chosen === m.answerIdx;
        const idxInAll = s.mistakes.indexOf(m);
        if (idxInAll >= 0) {
          if (st?.recordMistakeReview) s.mistakes[idxInAll] = st.recordMistakeReview(m, isRight, today);
          else if (isRight) s.mistakes[idxInAll].revised = true;
          touchStreak(s);
          persist(false);
        }
        renderMistakeQuizUI(body);
      });
    });
    document.getElementById('d3MqNext')?.addEventListener('click', () => {
      mistakeQuiz.idx += 1;
      renderMistakeView();
    });
    renderMath(body);
  }

  // =========================================================================
  // 6. FULL-SCREEN AI TUTOR — ONLY 3 QUICK ACTION PILLS
  // =========================================================================
  function renderAiTutor() {
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const ctxEl = document.getElementById('d3AiContext');
    if (ctxEl) {
      ctxEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'हिंदी' : 'English'}`
        : `${p.classLabel} • ${hi ? 'हिंदी माध्यम' : 'English Medium'}`;
    }

    const pillsWrap = document.getElementById('d3AiModePills');
    if (pillsWrap) {
      pillsWrap.innerHTML = AI_PILLS.map(m => `
        <button type="button" class="d3-ai-pill ${activeAiMode === m.id ? 'active' : ''}" data-d3-aimode="${m.id}">
          ${esc(hi ? m.label_hi : m.label)}
        </button>
      `).join('');
      pillsWrap.querySelectorAll('[data-d3-aimode]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeAiMode = btn.dataset.d3Aimode;
          renderAiTutor();
        });
      });
    }

    const stream = document.getElementById('d3AiChatStream');
    if (!stream) return;
    if (!aiChatHistory.length) {
      stream.innerHTML = `
        <div class="d3-ai-bubble is-bot">
          <div class="d3-ai-role">DimagRush AI Tutor</div>
          <div>${hi
            ? `नमस्ते! मैं <strong>${esc(p.classLabel)}</strong> के लिए आपका AI ट्यूटर हूँ। नीचे कोई भी प्रश्न लिखें या ऊपर <strong>Photo Doubt Solver</strong> से फोटो अपलोड करें।`
            : `Hi! I am synced to <strong>${esc(p.classLabel)}${p.isSenior ? ` (${p.stream.toUpperCase()})` : ''} • ${p.medium === 'hi' ? 'Hindi' : 'English'} Medium</strong>. Type any chapter doubt below or tap <strong>Photo Doubt Solver</strong> above.`}</div>
        </div>
      `;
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
        return `Step-by-Step Guide (${match.title}):\n1. Identify the given quantities and units.\n2. Core rule: ${match.concepts?.[0] || match.summary}${f ? `\n3. Formula: ${f.expr} (${f.symbols || ''}).` : ''}\n4. Check your sign and SI units before writing the final answer.${f?.example ? `\nWorked example: ${f.example}` : ''}`;
      }
      return `Step-by-Step Approach (${prefs.classLabel}):\n1. Write down what is given and what is asked.\n2. Match the NCERT chapter formula or definition.\n3. Substitute values carefully with units.\n4. Double-check the final answer and sign.`;
    }
    if (modeId === 'quiz') {
      if (match && match.questions?.length) {
        const sample = match.questions[0];
        return `Let's test your understanding of ${match.title}:\nQ: ${sample.prompt}\nOptions: ${sample.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('  |  ')}\n\nCheck Yourself: ${sample.options[sample.answerIdx]} — ${sample.explain}`;
      }
      return `Quick Check (${prefs.classLabel}):\n1. In your own words, what is the main rule behind "${question.slice(0, 60)}"?\n2. What happens if one input value doubles? Try solving it step by step!`;
    }
    // simple
    if (match) {
      return `Simple Explanation (${match.title}):\n${match.intro}\n\nKey takeaway: ${match.notes?.[0] || match.concepts?.[0] || match.summary}\nTip: Open "${match.title}" in Learn to view the full Short Notes & Formula Sheet.`;
    }
    return `Simple Explanation (${prefs.classLabel}):\nFocus on the core definition in your NCERT chapter first, then connect it to one everyday example. For live Gemini AI solutions right now, ensure you are signed in and online (or try Photo Doubt Solver above).`;
  }

  async function sendAiDoubt() {
    const input = document.getElementById('d3AiInput');
    const sendBtn = document.getElementById('d3AiSendBtn');
    const text = (input?.value || '').trim();
    if (!text) {
      toast('Type a question first.', 'warn');
      return;
    }
    const p = getPrefs();
    const modeObj = AI_PILLS.find(m => m.id === activeAiMode) || AI_PILLS[0];
    const tutorMode = activeAiMode === 'step' ? 'step_by_step' : (activeAiMode === 'quiz' ? 'check_understanding' : (p.medium === 'hi' ? 'hindi' : 'simple_en'));

    aiChatHistory.push({ role: 'user', text, meta: `${p.classLabel} • ${modeObj.label}` });
    if (input) input.value = '';
    renderAiTutor();

    if (sendBtn) sendBtn.disabled = true;
    aiChatHistory.push({ role: 'bot', text: p.medium === 'hi' ? 'सोच रहा हूँ...' : 'Thinking...', meta: 'DimagRush AI' });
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
          if (data?.text) {
            reply = String(data.text).trim();
            meta = `${modeObj.label} • Live AI`;
          }
        }
      }
    } catch (_) {}

    if (!reply) {
      reply = buildOfflineTutorReply(text, activeAiMode, p);
    }

    aiChatHistory.pop();
    aiChatHistory.push({ role: 'bot', text: reply, meta });
    if (aiChatHistory.length > 24) aiChatHistory = aiChatHistory.slice(-24);
    if (sendBtn) sendBtn.disabled = false;
    renderAiTutor();
  }

  // =========================================================================
  // 7. PROGRESS TAB — REAL METRICS & SUBJECT CHAPTER COMPLETION
  // =========================================================================
  function renderProgress() {
    const s = getSave();
    const l = lc();
    if (!s || !l) return;
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const subjects = l.getSubjectsForClass(p.classLevel, p.stream).filter(sub => sub !== 'pcm_all' && sub !== 'pcb_all');
    const allChapters = l.getRelevantChapters(p.classLevel, p.stream);

    let totalAttempted = 0;
    let totalCorrect = 0;
    let completedCount = 0;
    const needsRevision = [];

    allChapters.forEach(ch => {
      const m = l.getChapterMetrics(ch, s);
      totalAttempted += m.attempted;
      totalCorrect += m.correct;
      if (m.statusKey === 'mastered') completedCount += 1;
      if (m.attempted > 0 && m.accuracy < 75) needsRevision.push({ ch, m });
    });

    const overallAcc = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('d3ProgAcc', totalAttempted > 0 ? `${overallAcc}%` : '—');
    setTxt('d3ProgDone', `${completedCount} / ${allChapters.length}`);
    setTxt('d3ProgPracticed', String(totalAttempted));
    setTxt('d3ProgStreak', `${Math.max(0, Number(s.dailyStreak) || 0)}d`);

    // Subject mastery bars
    const subjWrap = document.getElementById('d3ProgSubjBars');
    if (subjWrap) {
      subjWrap.innerHTML = subjects.map(sub => {
        const chs = l.getChaptersForSubject(p.classLevel, p.stream, sub, 'all');
        const avgPct = chs.length
          ? Math.round(chs.reduce((a, c) => a + l.getChapterMetrics(c, s).pct, 0) / chs.length)
          : 0;
        const done = chs.filter(c => l.getChapterMetrics(c, s).statusKey === 'mastered').length;
        return `
          <div class="d3-subj-bar-row">
            <div class="d3-subj-bar-head">
              <strong>${esc(l.getSubjectLabel(sub, p.medium, false))}</strong>
              <span class="mono tabular d3-muted">${done}/${chs.length} • ${avgPct}%</span>
            </div>
            <div class="d3-ch-bar"><span style="width:${avgPct}%"></span></div>
          </div>
        `;
      }).join('');
    }

    // Chapters Needing Revision
    const revWrap = document.getElementById('d3ProgRevisionList');
    if (revWrap) {
      if (!needsRevision.length) {
        revWrap.innerHTML = `<div class="d3-muted" style="font-size:0.86rem;">${hi ? 'अभी कोई कमज़ोर अध्याय नहीं है। अभ्यास जारी रखें!' : 'No weak chapters flagged yet. Complete chapter quizzes to track revision needs.'}</div>`;
      } else {
        revWrap.innerHTML = needsRevision.sort((a, b) => a.m.accuracy - b.m.accuracy).map(({ ch, m }) => `
          <div class="d3-rev-item">
            <div style="min-width:0;">
              <div class="d3-rev-title">${esc(getChapterTitle(ch, p.medium))}</div>
              <div class="d3-muted" style="font-size:0.78rem;">${esc(l.getSubjectLabel(ch.subject, p.medium, true))} • ${m.accuracy}% ${hi ? 'सटीकता' : 'accuracy'}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-rev-ch="${esc(ch.id)}">${hi ? 'अभ्यास' : 'Practice'}</button>
          </div>
        `).join('');
        revWrap.querySelectorAll('[data-rev-ch]').forEach(btn => {
          btn.addEventListener('click', () => openChapterHub(btn.dataset.revCh, 'practice', 'progress'));
        });
      }
    }
  }

  // =========================================================================
  // 8. PROFILE STUDY PREFERENCES (CLASS-AWARE, HIDE STREAM FOR 6–10)
  // =========================================================================
  function renderProfilePrefs() {
    const l = lc();
    const p = getPrefs();
    const hi = p.medium === 'hi';
    const setupTxt = document.getElementById('profActiveSetupTxt');
    if (setupTxt) {
      setupTxt.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${hi ? 'Hindi' : 'English'} Medium • ${examLabel(p.exam)}`
        : `${p.classLabel} • ${hi ? 'Hindi' : 'English'} Medium • ${examLabel(p.exam)}`;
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
        <button type="button" class="goal-choice ${p.exam === o.id ? 'active' : ''}" data-d3-prof-exam="${esc(o.id)}">${esc(hi ? (o.label_hi || o.label) : o.label)}</button>
      `).join('');
      examGrid.querySelectorAll('[data-d3-prof-exam]').forEach(btn => {
        btn.addEventListener('click', () => updatePrefs({ exam: btn.dataset.d3ProfExam }, `Target exam updated.`));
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

    // Step 3 exam list dynamically scoped to chosen class & stream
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
        btn.addEventListener('click', () => {
          wizDraft.exam = btn.dataset.onbExam;
          renderWizard();
        });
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

  function bindEvents() {
    // Home 3 cards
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

    // Full-screen Chapter Hub controls
    document.getElementById('d3HubBackBtn')?.addEventListener('click', closeChapterHub);
    document.querySelectorAll('[data-ch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopChTimer();
        activeChapterTab = btn.dataset.chTab;
        if (activeChapterTab !== 'practice' && activeChapterTab !== 'test') chQuizState = null;
        renderChapterHub();
      });
    });
    document.getElementById('d3HubAskAiBtn')?.addEventListener('click', () => {
      const ch = lc()?.getChapterById(activeChapterId);
      stopChTimer();
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('ai');
      const input = document.getElementById('d3AiInput');
      if (input && ch) {
        input.value = `Explain key concepts of ${ch.title}`;
        input.focus();
      }
    });

    // Full-screen Mistake Revision controls
    document.getElementById('d3MistakeBackBtn')?.addEventListener('click', () => {
      mistakeQuiz = null;
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView(returnView || 'home');
    });

    // AI Tutor controls
    document.getElementById('d3AiSendBtn')?.addEventListener('click', sendAiDoubt);
    document.getElementById('d3AiInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendAiDoubt();
      }
    });
    document.getElementById('d3AiPhotoBtn')?.addEventListener('click', () => {
      if (typeof window.__dimagRushOpenPhotoDoubt === 'function') window.__dimagRushOpenPhotoDoubt();
      else document.getElementById('photoDoubtModal')?.classList.remove('hidden');
    });

    // Profile preferences controls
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

    // 3-Step Onboarding Wizard controls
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
      if (wizStep > 1) {
        wizStep -= 1;
        renderWizard();
      } else if (wizReturnToApp) {
        document.getElementById('onboardingOverlay')?.classList.add('hidden');
      } else {
        document.getElementById('onbStep2')?.classList.add('hidden');
        document.getElementById('onbStep1')?.classList.remove('hidden');
      }
    });
    document.getElementById('onbNextBtn')?.addEventListener('click', () => {
      if (wizStep < 3) {
        wizStep += 1;
        renderWizard();
      }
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
