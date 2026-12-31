/* ============================================================================
   DimagRush 2.0 — Stage 4 Study Suite Engine
   - Mistake Notebook & Spaced Repetition (+1, +3, +7, +14, +30 days)
   - Evidence-Based Chapter Mastery, Weekly Report & Recommendations
   - Focused Study Planner & Automatic Revision Calendar
   - Structured PYQ Library (strictly zero fabricated PYQs) & 4 Mock Test Formats
   - Structured Formula Library & Quick Notes with Bookmarks
   ============================================================================ */
(function () {
  'use strict';

  const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30];

  const MISTAKE_CATEGORIES = [
    { key: 'conceptual', label: 'Conceptual', label_hi: 'संकल्पनात्मक' },
    { key: 'calculation', label: 'Calculation', label_hi: 'गणना त्रुटि' },
    { key: 'formula', label: 'Formula', label_hi: 'सूत्र त्रुटि' },
    { key: 'careless', label: 'Careless', label_hi: 'असावधानी' },
    { key: 'misunderstood', label: 'Misunderstood', label_hi: 'प्रश्न समझने में त्रुटि' }
  ];

  const MASTERY_STATES = {
    not_started: { key: 'not_started', label: 'Not started', label_hi: 'शुरू नहीं हुआ', tone: '' },
    learning: { key: 'learning', label: 'Learning', label_hi: 'सीख रहे हैं', tone: 'is-brand' },
    practicing: { key: 'practicing', label: 'Practicing', label_hi: 'अभ्यास जारी', tone: 'is-brand' },
    needs_revision: { key: 'needs_revision', label: 'Needs revision', label_hi: 'दोहराव आवश्यक', tone: 'is-amber' },
    mastered: { key: 'mastered', label: 'Mastered', label_hi: 'दक्षता प्राप्त', tone: 'is-ok' }
  };

  function addDaysISO(baseIso, days) {
    const d = baseIso && /^\d{4}-\d{2}-\d{2}$/.test(baseIso)
      ? new Date(`${baseIso}T00:00:00`)
      : new Date();
    d.setDate(d.getDate() + (Number(days) || 0));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayLocalISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function normPromptKey(text) {
    return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 140);
  }

  function makeId(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function classifyMistakeCategory(q) {
    if (!q || typeof q !== 'object') return 'conceptual';
    if (MISTAKE_CATEGORIES.some(c => c.key === q.category)) return q.category;
    const text = `${q.prompt || ''} ${q.explain || ''} ${q.formula || ''} ${q.eq || ''}`.toLowerCase();
    if (q.formula || (q.eq && /[=²³√^*/+]/.test(q.eq) && text.includes('formula'))) return 'formula';
    if (/formula|identity|theorem|law of|unit|si /.test(text)) return 'formula';
    if (/calculate|sum|product|value of|solve for|percent|ratio|speed|distance|interest/.test(text) || /[0-9]\s*[+\-×÷*/]\s*[0-9]/.test(text)) return 'calculation';
    if (/not |incorrect|except|false|which of the following is not|least|most/.test(text)) return 'misunderstood';
    return 'conceptual';
  }

  function normalizeMistake(raw, today = todayLocalISO()) {
    const m = raw && typeof raw === 'object' ? { ...raw } : {};
    const date = typeof m.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.date) ? m.date : today;
    const srsStep = Math.max(0, Math.min(SRS_INTERVALS_DAYS.length - 1, Number.isInteger(m.srsStep) ? m.srsStep : 0));
    const failCount = Math.max(1, Number(m.failCount) || 1);
    const category = MISTAKE_CATEGORIES.some(c => c.key === m.category) ? m.category : classifyMistakeCategory(m);
    const status = m.status === 'revised' ? 'revised' : 'due';
    const nextReviewDate = typeof m.nextReviewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.nextReviewDate)
      ? m.nextReviewDate
      : addDaysISO(date, SRS_INTERVALS_DAYS[srsStep]);
    return {
      ...m,
      id: m.id || makeId('mk'),
      cat: m.cat || m.subject || 'General',
      catKey: m.catKey || m.subjectKey || 'iq',
      chapter: m.chapter || m.sub || '',
      topic: m.topic || m.sub || '',
      prompt: String(m.prompt || '').trim(),
      selectedAnswer: m.selectedAnswer !== undefined && m.selectedAnswer !== null ? String(m.selectedAnswer) : 'Not answered',
      answer: String(m.answer || m.correctAnswer || '').trim(),
      correctAnswer: String(m.correctAnswer || m.answer || '').trim(),
      explain: String(m.explain || '').trim(),
      category,
      date,
      lastAttemptDate: m.lastAttemptDate || date,
      failCount,
      srsStep,
      intervalDays: SRS_INTERVALS_DAYS[srsStep],
      nextReviewDate,
      status,
      revisedCount: Math.max(0, Number(m.revisedCount) || 0)
    };
  }

  function upsertMistake(list, entry, today = todayLocalISO()) {
    const arr = Array.isArray(list) ? list.slice() : [];
    const normNew = normalizeMistake({ ...entry, date: entry.date || today }, today);
    const key = normPromptKey(normNew.prompt);
    const idx = arr.findIndex(item => normPromptKey(item.prompt) === key);
    if (idx >= 0) {
      const existing = normalizeMistake(arr[idx], today);
      const updated = {
        ...existing,
        ...normNew,
        id: existing.id,
        failCount: existing.failCount + 1,
        srsStep: 0,
        intervalDays: SRS_INTERVALS_DAYS[0],
        nextReviewDate: addDaysISO(today, SRS_INTERVALS_DAYS[0]),
        status: 'due',
        lastAttemptDate: today,
        category: existing.userCategorized ? existing.category : normNew.category,
        userCategorized: !!existing.userCategorized
      };
      arr.splice(idx, 1);
      arr.unshift(updated);
    } else {
      arr.unshift(normNew);
    }
    return arr.slice(0, 80);
  }

  function recordMistakeReview(mistake, wasCorrect, today = todayLocalISO()) {
    const cur = normalizeMistake(mistake, today);
    if (wasCorrect) {
      const nextStep = cur.srsStep + 1;
      const cleared = nextStep >= SRS_INTERVALS_DAYS.length;
      const clampedStep = Math.min(nextStep, SRS_INTERVALS_DAYS.length - 1);
      const interval = SRS_INTERVALS_DAYS[clampedStep];
      return {
        ...cur,
        srsStep: clampedStep,
        intervalDays: interval,
        lastAttemptDate: today,
        nextReviewDate: addDaysISO(today, interval),
        revisedCount: (cur.revisedCount || 0) + 1,
        status: cleared ? 'revised' : (cur.revisedCount + 1 >= 1 ? 'revised' : 'due'),
        lastReviewResult: 'correct'
      };
    }
    // Reset interval to +1 day on missed recall
    return {
      ...cur,
      failCount: cur.failCount + 1,
      srsStep: 0,
      intervalDays: SRS_INTERVALS_DAYS[0],
      lastAttemptDate: today,
      nextReviewDate: addDaysISO(today, SRS_INTERVALS_DAYS[0]),
      status: 'due',
      lastReviewResult: 'wrong'
    };
  }

  function filterMistakes(list, filter = 'due', today = todayLocalISO()) {
    const norm = (Array.isArray(list) ? list : []).map(m => normalizeMistake(m, today));
    if (filter === 'all') return norm;
    if (filter === 'due') {
      return norm.filter(m => m.status !== 'revised' && m.nextReviewDate <= today);
    }
    if (filter === 'overdue') {
      return norm.filter(m => m.status !== 'revised' && m.nextReviewDate < today);
    }
    if (filter === 'revised') {
      return norm.filter(m => m.status === 'revised');
    }
    if (filter === 'frequent') {
      return norm.filter(m => m.failCount >= 2).sort((a, b) => b.failCount - a.failCount);
    }
    return norm;
  }

  // ---- Part B: Evidence-Based Mastery & Analytics ----
  function getChapterMasteryState(metrics) {
    const attempted = Math.max(0, Number(metrics?.attempted) || 0);
    const accuracy = Math.max(0, Number(metrics?.accuracy) || 0);
    const totalQ = Math.max(1, Number(metrics?.totalQ) || 10);
    const conceptRead = !!metrics?.conceptRead;
    // Strict evidence rule: NEVER Mastered merely from opening/reading a chapter
    if (attempted >= totalQ && accuracy >= 80) return MASTERY_STATES.mastered;
    if (attempted >= 3 && accuracy < 55) return MASTERY_STATES.needs_revision;
    if (attempted >= Math.ceil(totalQ * 0.4) && accuracy >= 55) return MASTERY_STATES.practicing;
    if (attempted > 0 || conceptRead) return MASTERY_STATES.learning;
    return MASTERY_STATES.not_started;
  }

  function getRelevantSubjects(goal, stream, exam) {
    const g = String(goal || 'c10').toLowerCase();
    const s = String(stream || 'pcm').toLowerCase();
    const ex = String(exam || 'none').toLowerCase();
    if (s === 'languages') return ['languages'];
    if (ex === 'govt' || g === 'govt' || s === 'govt') return ['series', 'coding', 'blood', 'direction', 'analogy', 'syllogism'];
    if (ex === 'jee' || g === 'jee_main' || g === 'jee_adv') return ['physics', 'chemistry', 'maths'];
    if (ex === 'neet' || g === 'neet') return ['biology', 'physics', 'chemistry'];
    if (s === 'pcb') {
      return (g === 'c11' || g === 'c12') ? ['biology', 'physics', 'chemistry'] : ['biology', 'physics', 'chemistry', 'iq'];
    }
    return (g === 'c11' || g === 'c12') ? ['physics', 'chemistry', 'maths'] : ['maths', 'physics', 'chemistry', 'iq'];
  }

  function computeWeeklyReport(save, chapters = [], today = todayLocalISO()) {
    const hist = save?.weeklyHistory && typeof save.weeklyHistory === 'object' ? save.weeklyHistory : {};
    let secThisWeek = 0, qThisWeek = 0, rThisWeek = 0;
    let qPrevWeek = 0, rPrevWeek = 0;
    for (let i = 0; i < 7; i++) {
      const k = addDaysISO(today, -i);
      const rec = hist[k];
      if (rec) {
        secThisWeek += Math.max(0, Number(rec.sec) || 0);
        qThisWeek += Math.max(0, Number(rec.attempted) || 0);
        rThisWeek += Math.max(0, Number(rec.correct) || 0);
      }
    }
    for (let i = 7; i < 14; i++) {
      const k = addDaysISO(today, -i);
      const rec = hist[k];
      if (rec) {
        qPrevWeek += Math.max(0, Number(rec.attempted) || 0);
        rPrevWeek += Math.max(0, Number(rec.correct) || 0);
      }
    }
    const secToday = Math.max(0, Math.floor(Number(save?.secondsToday) || 0));
    const effectiveSec = Math.max(secThisWeek, secToday);
    const accThisWeek = qThisWeek > 0 ? Math.round((rThisWeek / qThisWeek) * 100) : null;
    const accPrevWeek = qPrevWeek > 0 ? Math.round((rPrevWeek / qPrevWeek) * 100) : null;
    const accChange = (accThisWeek !== null && accPrevWeek !== null) ? (accThisWeek - accPrevWeek) : null;

    // Count chapters improved (any attempted > 0 or conceptRead)
    const chStats = save?.chapterStats && typeof save.chapterStats === 'object' ? save.chapterStats : {};
    let chaptersImproved = 0;
    let chaptersMastered = 0;
    for (const ch of chapters) {
      const raw = chStats[ch.id];
      if (!raw) continue;
      const att = Number(raw.attempted) || 0;
      const cor = Math.min(att, Number(raw.correct) || 0);
      const acc = att > 0 ? Math.round((cor / att) * 100) : 0;
      const st = getChapterMasteryState({ attempted: att, accuracy: acc, totalQ: ch.totalQuestions, conceptRead: raw.conceptRead });
      if (st.key === 'mastered') chaptersMastered++;
      if (att > 0 || raw.conceptRead) chaptersImproved++;
    }

    const subjEntries = Object.entries(save?.subjStats || {}).filter(([, v]) => v && v.t > 0);
    const totalAttempted = subjEntries.reduce((sum, [, v]) => sum + v.t, 0);
    const totalCorrect = subjEntries.reduce((sum, [, v]) => sum + v.r, 0);
    let weakestSubject = null;
    if (subjEntries.length) {
      subjEntries.sort((a, b) => (a[1].r / a[1].t) - (b[1].r / b[1].t));
      weakestSubject = {
        key: subjEntries[0][0],
        accuracy: Math.round((subjEntries[0][1].r / subjEntries[0][1].t) * 100),
        attempted: subjEntries[0][1].t
      };
    }

    return {
      hasData: totalAttempted > 0 || qThisWeek > 0 || effectiveSec > 0,
      studySecThisWeek: effectiveSec,
      questionsAttempted: qThisWeek || totalAttempted,
      totalAttempted,
      totalCorrect,
      overallAccuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      accuracyThisWeek: accThisWeek,
      accuracyChange: accChange,
      chaptersImproved,
      chaptersMastered,
      weakestSubject
    };
  }

  function buildRecommendations(save, chapters = [], labelFn = (k) => k, today = todayLocalISO()) {
    const recs = [];
    const due = filterMistakes(save?.mistakes || [], 'due', today);
    const overdue = filterMistakes(save?.mistakes || [], 'overdue', today);
    const rep = computeWeeklyReport(save, chapters, today);

    if (overdue.length > 0) {
      recs.push({
        type: 'mistake',
        title: `Clear ${overdue.length} overdue revision ${overdue.length === 1 ? 'question' : 'questions'}`,
        action: 'Revise overdue Mistake Notebook items first to lock them back into long-term memory.',
        target: 'mistakes'
      });
    } else if (due.length > 0) {
      recs.push({
        type: 'mistake',
        title: `${due.length} ${due.length === 1 ? 'question is' : 'questions are'} due for revision today`,
        action: 'Complete today’s spaced-repetition check before starting a new chapter.',
        target: 'mistakes'
      });
    }

    if (rep.weakestSubject && rep.weakestSubject.accuracy < 75) {
      const sName = labelFn(rep.weakestSubject.key);
      recs.push({
        type: 'subject',
        title: `Focus on ${sName} (${rep.weakestSubject.accuracy}% accuracy)`,
        action: `Your ${sName} accuracy is below target. Revise core formulas and complete a 10-question practice session.`,
        target: 'practice'
      });
    }

    const chStats = save?.chapterStats || {};
    const needRevCh = chapters.find(ch => {
      const raw = chStats[ch.id];
      if (!raw || !(raw.attempted >= 3)) return false;
      const acc = Math.round(((Math.min(raw.attempted, raw.correct || 0)) / raw.attempted) * 100);
      return acc < 55;
    });
    if (needRevCh) {
      recs.push({
        type: 'chapter',
        title: `Revise ${needRevCh.title}`,
        action: 'This chapter is currently marked Needs revision. Review short notes and re-take the chapter test.',
        target: `chapter:${needRevCh.id}`
      });
    }

    if (rep.accuracyChange !== null && rep.accuracyChange < 0) {
      recs.push({
        type: 'trend',
        title: `Accuracy dipped ${Math.abs(rep.accuracyChange)}% this week`,
        action: 'Slow down with timer off for one practice session and categorize your errors in Mistake Notebook.',
        target: 'mistakes'
      });
    }
    return recs.slice(0, 4);
  }

  // ---- Part C: Study Planner & Automatic Revision Calendar ----
  function normalizePlannerTask(raw, today = todayLocalISO()) {
    const t = raw && typeof raw === 'object' ? raw : {};
    const title = String(t.title || t.chapter || t.subject || 'Study task').trim().slice(0, 120);
    const dueDate = typeof t.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate) ? t.dueDate : today;
    return {
      id: t.id || makeId('tp'),
      title,
      subject: String(t.subject || '').trim().slice(0, 40),
      chapter: String(t.chapter || '').trim().slice(0, 80),
      durationMin: Math.max(5, Math.min(240, Number(t.durationMin) || 30)),
      dueDate,
      done: !!t.done,
      source: 'user'
    };
  }

  function buildAutoRevisionTasks(save, chapters = [], today = todayLocalISO()) {
    const tasks = [];
    const dueMistakes = filterMistakes(save?.mistakes || [], 'due', today);
    if (dueMistakes.length > 0) {
      tasks.push({
        id: 'auto_mistakes_today',
        title: `Mistake Revision (${dueMistakes.length} due)`,
        subject: 'Mistake Notebook',
        chapter: 'Spaced Repetition',
        durationMin: Math.min(30, Math.max(10, dueMistakes.length * 3)),
        dueDate: today,
        done: false,
        source: 'auto',
        action: 'mistakes'
      });
    }
    const chStats = save?.chapterStats || {};
    for (const ch of chapters) {
      const raw = chStats[ch.id];
      if (!raw) continue;
      const att = Number(raw.attempted) || 0;
      const cor = Math.min(att, Number(raw.correct) || 0);
      const acc = att > 0 ? Math.round((cor / att) * 100) : 0;
      const st = getChapterMasteryState({ attempted: att, accuracy: acc, totalQ: ch.totalQuestions, conceptRead: raw.conceptRead });
      if (st.key === 'needs_revision') {
        tasks.push({
          id: `auto_ch_${ch.id}`,
          title: `Revise: ${ch.title}`,
          subject: ch.subject,
          chapter: ch.title,
          durationMin: 20,
          dueDate: today,
          done: false,
          source: 'auto',
          action: `chapter:${ch.id}`
        });
      }
      if (tasks.length >= 4) break;
    }
    return tasks;
  }

  function buildCalendarDays(userTasks = [], autoTasks = [], numDays = 7, today = todayLocalISO()) {
    const days = [];
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const combined = [
      ...userTasks.map(t => normalizePlannerTask(t, today)),
      ...autoTasks
    ];
    for (let i = 0; i < numDays; i++) {
      const iso = addDaysISO(today, i);
      const d = new Date(`${iso}T00:00:00`);
      const items = combined.filter(t => t.dueDate === iso);
      days.push({
        iso,
        dayName: i === 0 ? 'Today' : names[d.getDay()],
        dayNum: d.getDate(),
        count: items.length,
        doneCount: items.filter(x => x.done).length,
        isToday: i === 0
      });
    }
    return days;
  }

  // ---- Part D: PYQ Library (Strictly Honest / Zero Fabricated PYQs) & Mock Formats ----
  const PYQ_EXAMS = [
    { id: 'all', label: 'All Exams' },
    { id: 'cbse', label: 'CBSE Boards' },
    { id: 'jee_main', label: 'JEE Main' },
    { id: 'jee_adv', label: 'JEE Advanced' },
    { id: 'neet', label: 'NEET' },
    { id: 'govt', label: 'Govt Exams' }
  ];

  // Intentionally empty until verified official question papers are licensed & ingested.
  // Never invent or label AI-generated items as official PYQs.
  const PYQ_CATALOG = [];

  function filterPyqs(catalog, filters = {}) {
    const list = Array.isArray(catalog) ? catalog : PYQ_CATALOG;
    return list.filter(item => {
      if (filters.exam && filters.exam !== 'all' && item.exam !== filters.exam) return false;
      if (filters.year && filters.year !== 'all' && String(item.year) !== String(filters.year)) return false;
      if (filters.classLevel && filters.classLevel !== 'all' && item.classLevel !== filters.classLevel) return false;
      if (filters.subject && filters.subject !== 'all' && item.subject !== filters.subject) return false;
      if (filters.difficulty && filters.difficulty !== 'all' && item.difficulty !== filters.difficulty) return false;
      if (filters.chapter && !String(item.chapter || '').toLowerCase().includes(String(filters.chapter).toLowerCase())) return false;
      return true;
    });
  }

  function getMarkingScheme(examGoal, formatId) {
    // Negative marking applies ONLY to competitive exams where officially relevant (Subject / Full tests)
    if (formatId === 'quick' || formatId === 'chapter') {
      return { correct: 4, wrong: 0, unattempted: 0, label: '+4 / 0 (Practice, no penalty)' };
    }
    if (examGoal === 'jee_main' || examGoal === 'jee_adv' || examGoal === 'neet') {
      return { correct: 4, wrong: -1, unattempted: 0, label: '+4 / −1 negative marking' };
    }
    if (examGoal === 'govt') {
      return { correct: 2, wrong: -0.5, unattempted: 0, label: '+2 / −0.5 negative marking' };
    }
    return { correct: 4, wrong: 0, unattempted: 0, label: '+4 / 0 (No negative marking)' };
  }

  const MOCK_FORMATS = [
    { id: 'quick', title: 'Quick Test', title_hi: 'त्वरित टेस्ट', questions: 5, durationSec: 300, examMode: false, desc: '5-minute rapid check with instant feedback.' },
    { id: 'chapter', title: 'Chapter Test', title_hi: 'अध्याय टेस्ट', questions: 10, durationSec: 900, examMode: true, desc: '10 focused chapter questions in exam mode.' },
    { id: 'subject', title: 'Subject Test', title_hi: 'विषय टेस्ट', questions: 15, durationSec: 1500, examMode: true, desc: '15 mixed-difficulty subject questions with exam marking.' },
    { id: 'full', title: 'Full Exam Simulation', title_hi: 'पूर्ण परीक्षा सिमुलेशन', questions: 20, durationSec: 2100, examMode: true, desc: '20-question timed simulation with full score report.' }
  ];

  function scoreExamResult(questions, answers, marking = { correct: 4, wrong: 0, unattempted: 0 }) {
    let correct = 0, incorrect = 0, unattempted = 0;
    const list = Array.isArray(questions) ? questions : [];
    list.forEach((q, i) => {
      const picked = answers ? answers[i] : undefined;
      if (typeof picked !== 'number' || picked < 0) unattempted++;
      else if (picked === q.answerIdx) correct++;
      else incorrect++;
    });
    const rawScore = correct * (marking.correct ?? 4) + incorrect * (marking.wrong ?? 0);
    const maxScore = list.length * (marking.correct ?? 4);
    const penalty = incorrect * Math.abs(marking.wrong ?? 0);
    return {
      totalScore: Math.round(rawScore * 100) / 100,
      maxScore,
      correct,
      incorrect,
      unattempted,
      penalty: Math.round(penalty * 100) / 100,
      accuracy: list.length > 0 ? Math.round((correct / list.length) * 100) : 0
    };
  }

  // ---- Part E: Structured Formula Library & Quick Notes ----
  const FORMULA_LIBRARY = [
    {
      id: 'phy_newton2', subject: 'physics', classLevel: 'c910', chapter: 'Laws of Motion', topic: 'Dynamics',
      name: 'Newton’s Second Law', expr: 'F = m × a',
      symbols: 'F = net force, m = mass, a = acceleration',
      units: 'Force in N (kg·m/s²), mass in kg, acceleration in m/s²',
      conditions: 'Valid in inertial frames for constant mass.',
      example: 'A 4 kg box accelerating at 3 m/s² needs F = 4 × 3 = 12 N.',
      commonMistake: 'Forgetting to convert grams to kg before multiplying.',
      note: 'Use net (resultant) force along the direction of acceleration.'
    },
    {
      id: 'phy_kin1', subject: 'physics', classLevel: 'c910', chapter: 'Motion', topic: 'Kinematics',
      name: 'Equations of Uniformly Accelerated Motion', expr: 'v = u + at  |  s = ut + ½at²  |  v² = u² + 2as',
      symbols: 'u = initial velocity, v = final velocity, a = acceleration, t = time, s = displacement',
      units: 'u, v in m/s; a in m/s²; t in s; s in m',
      conditions: 'Acceleration a must be constant.',
      example: 'Starting from rest (u=0) with a=2 m/s² for t=5 s: v = 10 m/s, s = 25 m.',
      commonMistake: 'Mixing up deceleration sign (use negative a when slowing down).',
      note: 'Pick the equation that excludes the unknown variable you do not need.'
    },
    {
      id: 'phy_ohm', subject: 'physics', classLevel: 'c910', chapter: 'Electricity', topic: 'Circuits',
      name: 'Ohm’s Law & Electric Power', expr: 'V = I × R  |  P = V × I = I²R = V²/R',
      symbols: 'V = potential difference, I = current, R = resistance, P = power',
      units: 'V in volt (V), I in ampere (A), R in ohm (Ω), P in watt (W)',
      conditions: 'Temperature & physical state remain constant (ohmic conductor).',
      example: 'A 12 V battery across a 4 Ω resistor gives I = 12/4 = 3 A and P = 36 W.',
      commonMistake: 'Using series resistance formula for parallel branches.',
      note: 'Series: same current; Parallel: same voltage.'
    },
    {
      id: 'phy_ke', subject: 'physics', classLevel: 'c1112', chapter: 'Work, Energy & Power', topic: 'Energy',
      name: 'Kinetic Energy', expr: 'KE = ½ m v²',
      symbols: 'KE = kinetic energy, m = mass, v = speed',
      units: 'Energy in joule (J = kg·m²/s²)',
      conditions: 'Non-relativistic speeds (v ≪ c).',
      example: 'If speed doubles, kinetic energy becomes 4× larger.',
      commonMistake: 'Forgetting to square velocity or doubling KE instead of quadrupling.',
      note: 'Work-Energy Theorem: W_net = ΔKE.'
    },
    {
      id: 'phy_lens', subject: 'physics', classLevel: 'c1112', chapter: 'Ray Optics', topic: 'Lenses',
      name: 'Lens Formula & Power', expr: '1/f = 1/v − 1/u  |  P = 1/f (in m)',
      symbols: 'f = focal length, v = image distance, u = object distance, P = power',
      units: 'f, v, u in m (or cm consistently); P in dioptre (D)',
      conditions: 'Thin lenses with paraxial rays using Cartesian sign convention.',
      example: 'Convex lens with f = +25 cm = 0.25 m has power P = +4 D.',
      commonMistake: 'Using f in cm instead of metres when computing dioptres.',
      note: 'Object distance u is negative in standard Cartesian convention.'
    },
    {
      id: 'mat_quad', subject: 'maths', classLevel: 'c910', chapter: 'Quadratic Equations', topic: 'Roots',
      name: 'Quadratic Formula & Discriminant', expr: 'x = (−b ± √(b² − 4ac)) / 2a',
      symbols: 'a, b, c = coefficients of ax² + bx + c = 0 (a ≠ 0), D = b² − 4ac',
      units: 'Dimensionless algebraic expression',
      conditions: 'a ≠ 0; real roots exist only when D ≥ 0.',
      example: 'x² − 5x + 6 = 0 → D = 25 − 24 = 1 → x = (5 ± 1)/2 = 3, 2.',
      commonMistake: 'Dropping the minus sign on −b or dividing only the root by 2a.',
      note: 'Sum of roots = −b/a; Product of roots = c/a.'
    },
    {
      id: 'mat_id', subject: 'maths', classLevel: 'c68', chapter: 'Algebraic Identities', topic: 'Factoring',
      name: 'Difference of Squares', expr: 'a² − b² = (a − b)(a + b)',
      symbols: 'a, b = any real numbers or algebraic terms',
      units: 'Dimensionless',
      conditions: 'Works for all real/complex numbers.',
      example: '98² − 2² = (98 − 2)(98 + 2) = 96 × 100 = 9600.',
      commonMistake: 'Thinking (a − b)² equals a² − b² (it is a² − 2ab + b²).',
      note: 'Mental math shortcut for products symmetric around a round number.'
    },
    {
      id: 'mat_pct', subject: 'maths', classLevel: 'c68', chapter: 'Percentages & Speed', topic: 'Arithmetic',
      name: 'Percentage Change & Speed Conversion', expr: '% Change = ((New − Old) / Old) × 100  |  km/h × 5/18 = m/s',
      symbols: 'Old = base value, New = updated value',
      units: 'Percentage (%); speed in m/s or km/h',
      conditions: 'Old ≠ 0.',
      example: '72 km/h × 5/18 = 20 m/s.',
      commonMistake: 'Dividing by New instead of Old value.',
      note: 'Always check whether the prompt asks for % of or % increase/decrease.'
    },
    {
      id: 'che_gas', subject: 'chemistry', classLevel: 'c1112', chapter: 'States of Matter', topic: 'Gases',
      name: 'Ideal Gas Law', expr: 'P V = n R T',
      symbols: 'P = pressure, V = volume, n = moles, R = gas constant, T = temperature',
      units: 'SI: P in Pa, V in m³, T in K, R = 8.314 J/(mol·K)',
      conditions: 'Low pressure and high temperature (negligible intermolecular forces).',
      example: '1 mol at 273 K and 1 atm occupies ≈ 22.4 L.',
      commonMistake: 'Plugging temperature in °C instead of Kelvin (K = °C + 273.15).',
      note: 'Convert units to match your chosen value of R (0.0821 L·atm vs 8.314 J).'
    },
    {
      id: 'che_mol', subject: 'chemistry', classLevel: 'c910', chapter: 'Mole Concept', topic: 'Stoichiometry',
      name: 'Molarity & Moles', expr: 'n = m / M  |  Molarity = n / V(L)',
      symbols: 'n = moles, m = mass, M = molar mass, V = solution volume',
      units: 'm in g, M in g/mol, Molarity in mol/L (M)',
      conditions: 'Volume is total solution volume in litres.',
      example: '18 g H₂O (M = 18 g/mol) equals n = 1 mol.',
      commonMistake: 'Using solvent volume in mL without dividing by 1000.',
      note: 'Common molar masses: H₂O = 18, CO₂ = 44, Glucose = 180 g/mol.'
    },
    {
      id: 'bio_photo', subject: 'biology', classLevel: 'c910', chapter: 'Life Processes', topic: 'Plant Physiology',
      name: 'Photosynthesis Overall Equation', expr: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
      symbols: 'CO₂ = carbon dioxide, H₂O = water, C₆H₁₂O₆ = glucose, O₂ = oxygen',
      units: 'Balanced molar stoichiometric ratio',
      conditions: 'Requires sunlight and chlorophyll inside chloroplasts.',
      example: 'Six molecules of CO₂ combine to yield one molecule of glucose.',
      commonMistake: 'Confusing xylem (water) with phloem (translocation of food).',
      note: 'Mitochondria produce ATP; ribosomes synthesize proteins.'
    },
    {
      id: 'bio_chargaff', subject: 'biology', classLevel: 'c1112', chapter: 'Molecular Basis of Inheritance', topic: 'DNA',
      name: 'Chargaff’s Base Pairing Rule', expr: 'A = T  and  G = C  |  A + G = T + C (50% each)',
      symbols: 'A = Adenine, T = Thymine, G = Guanine, C = Cytosine',
      units: 'Percentage / molar ratio in dsDNA',
      conditions: 'Applies strictly to double-stranded DNA (not single-stranded RNA).',
      example: 'If A = 20%, then T = 20%, so G + C = 60% → G = C = 30%.',
      commonMistake: 'Applying Chargaff’s rule to single-stranded RNA (which uses U).',
      note: 'A pairs with T via 2 H-bonds; G pairs with C via 3 H-bonds.'
    }
  ];

  function filterFormulas(filters = {}, bookmarks = []) {
    const q = String(filters.search || '').trim().toLowerCase();
    const bmSet = new Set(Array.isArray(bookmarks) ? bookmarks : []);
    let targetCls = String(filters.classLevel || 'all').toLowerCase();
    if (['c6', 'c7', 'c8'].includes(targetCls)) targetCls = 'c68';
    else if (['c9', 'c10'].includes(targetCls)) targetCls = 'c910';
    else if (['c11', 'c12'].includes(targetCls)) targetCls = 'c1112';
    return FORMULA_LIBRARY.filter(f => {
      if (filters.bookmarkedOnly && !bmSet.has(f.id)) return false;
      if (filters.subject && filters.subject !== 'all' && f.subject !== filters.subject) return false;
      if (targetCls && targetCls !== 'all' && f.classLevel !== targetCls) return false;
      if (q) {
        const hay = `${f.name} ${f.expr} ${f.chapter} ${f.topic} ${f.subject} ${f.symbols}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  window.DimagRushStudy = {
    SRS_INTERVALS_DAYS,
    MISTAKE_CATEGORIES,
    MASTERY_STATES,
    PYQ_EXAMS,
    PYQ_CATALOG,
    MOCK_FORMATS,
    FORMULA_LIBRARY,
    addDaysISO,
    todayLocalISO,
    classifyMistakeCategory,
    normalizeMistake,
    upsertMistake,
    recordMistakeReview,
    filterMistakes,
    getChapterMasteryState,
    getRelevantSubjects,
    computeWeeklyReport,
    buildRecommendations,
    normalizePlannerTask,
    buildAutoRevisionTasks,
    buildCalendarDays,
    filterPyqs,
    getMarkingScheme,
    scoreExamResult,
    filterFormulas
  };
})();
