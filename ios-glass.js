/* ============================================================================
   DimagRush — Interactive Dynamic Island & iOS Glass Enhancements
   Powers real-time top-center Dynamic Island HUD, auto-pulse feedback,
   voice input on AI Tutor, 3D glass SVG illustrations & smooth bindings.
   ============================================================================ */
(function () {
  'use strict';

  const island = {
    expanded: false,
    autoTimer: null,
    pulseTimer: null,
    dailyDone: 0
  };

  function getSave() {
    return typeof window.__getDimagRushSave === 'function' ? window.__getDimagRushSave() : null;
  }

  function getPrefs() {
    if (window.DimagRush3?.getPrefs) return window.DimagRush3.getPrefs();
    const s = getSave();
    return {
      classLevel: s?.goal || 'c10',
      classLabel: String(s?.goal || 'c10').toUpperCase().replace('C', 'Class '),
      medium: s?.medium === 'hi' ? 'hi' : 'en',
      isSenior: ['c11', 'c12'].includes(s?.goal),
      stream: s?.stream === 'pcb' ? 'pcb' : 'pcm'
    };
  }

  function computeLiveStats() {
    const s = getSave();
    const p = getPrefs();
    if (!s) {
      return { streak: 0, xp: 0, dailyXp: 0, completed: 0, correct: 0, wrong: 0, accuracy: 0, mistakesDue: 0, dailyDone: 0, level: 1, ctx: 'Class 8 • EN' };
    }
    const streak = Math.max(0, Number(s.dailyStreak) || 0);
    const totalXp = Math.max(0, Number(s.totalXP ?? s.xp ?? 0) || 0);
    const dailyXp = Math.max(0, Number(s.dailyXP) || 0);
    const level = Math.max(1, Math.floor(totalXp / 150) + 1);

    let attempted = 0;
    let correct = 0;
    const statsMap = s.chapterStats && typeof s.chapterStats === 'object' ? s.chapterStats : {};
    Object.values(statsMap).forEach((cs) => {
      if (!cs) return;
      attempted += Math.max(0, Number(cs.attempted) || 0);
      correct += Math.max(0, Number(cs.correct) || 0);
    });
    // Include subject stats if higher (for main quiz levels)
    let subjT = 0;
    let subjR = 0;
    if (s.subjStats && typeof s.subjStats === 'object') {
      Object.values(s.subjStats).forEach((v) => {
        if (!v) return;
        subjT += Math.max(0, Number(v.t) || 0);
        subjR += Math.max(0, Number(v.r) || 0);
      });
    }
    if (subjT > attempted) {
      attempted = subjT;
      correct = subjR;
    }

    const mistakes = Array.isArray(s.mistakes) ? s.mistakes : [];
    const dueMistakes = mistakes.filter((m) => !m.revised).length;
    const wrong = Math.max(dueMistakes, 0);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const ctx = p.isSenior
      ? `${p.classLabel} • ${p.stream.toUpperCase()}`
      : `${p.classLabel} • ${p.medium === 'hi' ? 'HI' : 'EN'}`;

    return {
      streak,
      xp: totalXp,
      dailyXp,
      completed: attempted,
      correct,
      wrong,
      accuracy,
      mistakesDue: dueMistakes,
      dailyDone: Math.min(3, Math.max(0, Number(island.dailyDone) || 0)),
      level,
      ctx
    };
  }

  function setDailyDone(count) {
    island.dailyDone = Math.max(0, Math.min(3, Number(count) || 0));
    sync();
  }

  function sync() {
    const st = computeLiveStats();
    const setT = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(v);
    };

    // Collapsed pill glance
    setT('diStreakCompact', `${st.streak}d`);
    const miniEl = document.getElementById('diMiniStat');
    if (miniEl) {
      if (st.completed > 0 || st.wrong > 0) {
        miniEl.textContent = `✅ ${st.completed}  ❌ ${st.wrong}`;
      } else {
        miniEl.textContent = `🎯 ${st.accuracy}%`;
      }
    }

    // Expanded HUD tiles
    setT('diCtxBadge', st.ctx);
    setT('diTileCompleted', `✅ ${st.completed}`);
    setT('diTileWrong', `❌ ${st.wrong}`);
    setT('diTileAcc', `🎯 ${st.accuracy}%`);
    setT('diTileXpLbl', `Acc • +${st.xp} XP`);
    setT('diBtnMistakes', `Revise Mistakes (${st.mistakesDue}) →`);
    setT('diBtnDaily', `Daily Challenge (${st.dailyDone}/3)`);

    // Profile Lv. X overlapping pill
    const lvlEl = document.getElementById('iosProfLevelBadge');
    if (lvlEl) lvlEl.textContent = `Lv. ${st.level}`;

    // Home streak + XP badge mirror
    const streakXpEl = document.getElementById('d3StreakVal');
    if (streakXpEl) {
      streakXpEl.textContent = `${st.streak} ${st.streak === 1 ? 'Day' : 'Days'} • ${st.xp} XP`;
    }

    // Desktop sidebar class/medium pill mirror
    const sbClassEl = document.getElementById('iosSbClassTxt');
    if (sbClassEl) {
      const p = getPrefs();
      sbClassEl.textContent = p.isSenior
        ? `${p.classLabel} • ${p.stream.toUpperCase()} • ${p.medium === 'hi' ? 'Hindi' : 'English'}`
        : `${p.classLabel} • ${p.medium === 'hi' ? 'हिंदी माध्यम' : 'English Medium'}`;
    }
  }

  function clearAutoTimer() {
    if (island.autoTimer) {
      clearTimeout(island.autoTimer);
      island.autoTimer = null;
    }
  }

  function expand(opts) {
    const el = document.getElementById('dynamicIsland');
    const bd = document.getElementById('diBackdrop');
    const btn = document.getElementById('diCompactBtn');
    const banner = document.getElementById('diEventBanner');
    if (!el) return;

    sync();
    island.expanded = true;
    el.classList.add('is-expanded');
    if (bd) bd.classList.add('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'true');

    el.classList.remove('is-pulse-ok', 'is-pulse-bad');
    if (banner) {
      if (opts && opts.label) {
        banner.textContent = opts.label;
        banner.classList.remove('hidden', 'is-bad');
        if (opts.status === 'bad') {
          banner.classList.add('is-bad');
          el.classList.add('is-pulse-bad');
        } else if (opts.status === 'ok') {
          el.classList.add('is-pulse-ok');
        }
      } else {
        banner.classList.add('hidden');
      }
    }

    clearAutoTimer();
    if (opts && opts.autoMs) {
      island.autoTimer = setTimeout(() => {
        collapse();
      }, opts.autoMs);
    }
  }

  function collapse() {
    const el = document.getElementById('dynamicIsland');
    const bd = document.getElementById('diBackdrop');
    const btn = document.getElementById('diCompactBtn');
    const banner = document.getElementById('diEventBanner');
    clearAutoTimer();
    island.expanded = false;
    if (el) el.classList.remove('is-expanded', 'is-pulse-ok', 'is-pulse-bad');
    if (bd) bd.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (banner) banner.classList.add('hidden');
  }

  function pulse(opts) {
    const o = opts || {};
    const status = o.status || (o.correct === false ? 'bad' : 'ok');
    const label = o.label || (
      status === 'bad'
        ? '❌ Saved to Mistake Revision'
        : (o.xp ? `✅ Nice! +${o.xp} XP earned` : '✅ Great job! Progress saved')
    );
    expand({ status, label, autoMs: o.durationMs || 3500 });
  }

  function bindIsland() {
    const el = document.getElementById('dynamicIsland');
    const compactBtn = document.getElementById('diCompactBtn');
    const closeBtn = document.getElementById('diCloseBtn');
    const backdrop = document.getElementById('diBackdrop');
    const mistakesBtn = document.getElementById('diBtnMistakes');
    const dailyBtn = document.getElementById('diBtnDaily');

    compactBtn?.addEventListener('click', () => {
      if (island.expanded) collapse();
      else expand();
    });
    closeBtn?.addEventListener('click', collapse);
    backdrop?.addEventListener('click', collapse);

    // Pause auto-collapse when user hovers or interacts with expanded island
    el?.addEventListener('pointerdown', clearAutoTimer);
    el?.addEventListener('mouseenter', clearAutoTimer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && island.expanded) collapse();
    });

    mistakesBtn?.addEventListener('click', () => {
      collapse();
      if (window.DimagRush3?.openMistakeView) window.DimagRush3.openMistakeView('home');
    });

    dailyBtn?.addEventListener('click', () => {
      collapse();
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('home');
      const card = document.getElementById('d3WarmupCard');
      const body = document.getElementById('d3WarmupBody');
      if (body) body.classList.remove('is-collapsed');
      const solveBtn = document.getElementById('iosSolveChallengeBtn');
      if (solveBtn) solveBtn.textContent = 'Hide Challenge';
      setTimeout(() => card?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    });
  }

  // ---- Subject Icons & Translucent 3D Glass Chapter Illustrations ----
  function getChapterIllustration(ch) {
    const title = String(ch?.title || '').toLowerCase();
    const subj = String(ch?.subject || 'maths').toLowerCase();
    const no = Number(ch?.chapterNo) || 1;

    if (subj === 'maths') {
      if (title.includes('rational') || title.includes('number') || title.includes('fraction') || no === 1) {
        return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gmA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22D3EE" stop-opacity="0.85"/><stop offset="100%" stop-color="#6366F1" stop-opacity="0.65"/></linearGradient>
          </defs>
          <text x="20" y="29" fill="url(#gmA)" font-family="SF Pro Display, Inter, sans-serif" font-size="18" font-weight="800">1</text>
          <line x1="16" y1="34" x2="34" y2="34" stroke="url(#gmA)" stroke-width="2.5" stroke-linecap="round"/>
          <text x="20" y="51" fill="url(#gmA)" font-family="SF Pro Display, Inter, sans-serif" font-size="18" font-weight="800">2</text>
          <text x="45" y="40" fill="#818CF8" font-size="20" font-weight="800">÷</text>
          <text x="72" y="29" fill="url(#gmA)" font-family="SF Pro Display, Inter, sans-serif" font-size="18" font-weight="800">3</text>
          <line x1="68" y1="34" x2="86" y2="34" stroke="url(#gmA)" stroke-width="2.5" stroke-linecap="round"/>
          <text x="72" y="51" fill="url(#gmA)" font-family="SF Pro Display, Inter, sans-serif" font-size="18" font-weight="800">4</text>
          <line x1="12" y1="62" x2="96" y2="62" stroke="url(#gmA)" stroke-width="3" stroke-linecap="round"/>
          <path d="M18 57 L11 62 L18 67 M90 57 L97 62 L90 67" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="28" y1="57" x2="28" y2="67" stroke="#22D3EE" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="46" y1="57" x2="46" y2="67" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="64" y1="57" x2="64" y2="67" stroke="#818CF8" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="80" y1="57" x2="80" y2="67" stroke="#A78BFA" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M22 79 H38" stroke="#06B6D4" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
          <circle cx="55" cy="79" r="2.2" fill="#818CF8" opacity="0.7"/>
          <path d="M72 73 L85 85 M85 73 L72 85" stroke="#A78BFA" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
        </svg>`;
      }
      if (title.includes('linear') || title.includes('equation') || title.includes('algebra') || title.includes('poly') || no === 2) {
        return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gmB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8" stop-opacity="0.9"/><stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.75"/></linearGradient>
          </defs>
          <text x="55" y="18" text-anchor="middle" fill="#FFFFFF" stroke="rgba(14,116,144,0.35)" stroke-width="0.5" font-family="SF Pro Display, Inter, sans-serif" font-size="13" font-weight="800">2x + 5 = 11</text>
          <circle cx="55" cy="39" r="5" fill="#E0F2FE" stroke="url(#gmB)" stroke-width="2"/>
          <line x1="22" y1="45" x2="88" y2="33" stroke="url(#gmB)" stroke-width="4" stroke-linecap="round"/>
          <path d="M55 43 L44 74 H66 Z" fill="url(#gmB)" opacity="0.82"/>
          <rect x="30" y="74" width="50" height="8" rx="4" fill="url(#gmB)" opacity="0.9"/>
          <path d="M16 45 L10 58 H34 L28 45" stroke="#0EA5E9" stroke-width="2" fill="rgba(56,189,248,0.22)" stroke-linejoin="round"/>
          <path d="M82 33 L76 46 H100 L94 33" stroke="#8B5CF6" stroke-width="2" fill="rgba(167,139,250,0.22)" stroke-linejoin="round"/>
          <text x="22" y="40" text-anchor="middle" fill="#0E7490" font-size="18" font-weight="800">x</text>
          <circle cx="88" cy="28" r="5.5" fill="rgba(167,139,250,0.7)" stroke="#FFFFFF" stroke-width="1.5"/>
        </svg>`;
      }
      return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="gmC" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22D3EE" stop-opacity="0.72"/><stop offset="100%" stop-color="#818CF8" stop-opacity="0.52"/></linearGradient>
        </defs>
        <path d="M18 32 L40 16 L36 34 Z" stroke="#0EA5E9" stroke-width="2.2" fill="rgba(56,189,248,0.18)"/>
        <path d="M68 12 L88 28 L68 54 L48 28 Z" fill="url(#gmC)" stroke="#FFFFFF" stroke-width="1.6"/>
        <line x1="68" y1="12" x2="68" y2="54" stroke="#FFFFFF" stroke-width="1.2" opacity="0.7"/>
        <rect x="28" y="42" width="22" height="22" rx="4" transform="rotate(42 39 53)" fill="rgba(56,189,248,0.48)" stroke="#FFFFFF" stroke-width="1.6"/>
        <path d="M58 60 H94 L82 82 H46 Z" fill="url(#gmC)" stroke="#FFFFFF" stroke-width="1.6"/>
        <path d="M16 58 V80 H36" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M16 70 Q26 70 26 80" stroke="#0E7490" stroke-width="1.8" fill="none"/>
      </svg>`;
    }

    if (subj === 'science' || subj === 'physics' || subj === 'chemistry') {
      return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <ellipse cx="55" cy="46" rx="34" ry="13" transform="rotate(32 55 46)" stroke="#8B5CF6" stroke-width="2.5" opacity="0.8"/>
        <ellipse cx="55" cy="46" rx="34" ry="13" transform="rotate(-32 55 46)" stroke="#06B6D4" stroke-width="2.5" opacity="0.8"/>
        <ellipse cx="55" cy="46" rx="32" ry="11" stroke="#3B82F6" stroke-width="2" opacity="0.6"/>
        <circle cx="55" cy="46" r="10" fill="url(#gmSci)" stroke="#FFFFFF" stroke-width="2"/>
        <defs><radialGradient id="gmSci" cx="35%" cy="35%"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#7C3AED"/></radialGradient></defs>
        <circle cx="80" cy="30" r="4" fill="#22D3EE" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="30" cy="60" r="4" fill="#A78BFA" stroke="#FFF" stroke-width="1.2"/>
      </svg>`;
    }

    if (subj === 'biology') {
      return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <path d="M32 16 C32 42, 78 42, 78 68 C78 76, 74 82, 74 82" stroke="#10B981" stroke-width="4" stroke-linecap="round"/>
        <path d="M78 16 C78 42, 32 42, 32 68 C32 76, 36 82, 36 82" stroke="#06B6D4" stroke-width="4" stroke-linecap="round"/>
        <line x1="36" y1="26" x2="74" y2="26" stroke="#34D399" stroke-width="3" stroke-linecap="round"/>
        <line x1="42" y1="46" x2="68" y2="46" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
        <line x1="36" y1="66" x2="74" y2="66" stroke="#34D399" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    }

    if (subj === 'sst') {
      return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <circle cx="55" cy="46" r="28" fill="rgba(251,191,36,0.28)" stroke="#F59E0B" stroke-width="2.4"/>
        <ellipse cx="55" cy="46" rx="13" ry="28" stroke="#D97706" stroke-width="2" opacity="0.75"/>
        <line x1="27" y1="46" x2="83" y2="46" stroke="#D97706" stroke-width="2" opacity="0.75"/>
        <path d="M33 32 Q55 40 77 32 M33 60 Q55 52 77 60" stroke="#F59E0B" stroke-width="1.8" opacity="0.7"/>
      </svg>`;
    }

    if (subj === 'english') {
      return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
        <path d="M22 26 Q38 18 55 28 Q72 18 88 26 V68 Q72 60 55 70 Q38 60 22 68 Z" fill="rgba(96,165,250,0.32)" stroke="#2563EB" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="55" y1="28" x2="55" y2="70" stroke="#2563EB" stroke-width="2.2"/>
        <line x1="31" y1="38" x2="47" y2="38" stroke="#1D4ED8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <line x1="31" y1="48" x2="47" y2="48" stroke="#1D4ED8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <line x1="63" y1="38" x2="79" y2="38" stroke="#1D4ED8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <line x1="63" y1="48" x2="79" y2="48" stroke="#1D4ED8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      </svg>`;
    }

    // IQ & Reasoning / Default
    return `<svg viewBox="0 0 110 92" fill="none" aria-hidden="true">
      <circle cx="55" cy="40" r="22" fill="rgba(244,114,182,0.28)" stroke="#EC4899" stroke-width="2.4"/>
      <path d="M47 60 H63 L60 72 H50 Z" fill="rgba(244,114,182,0.45)" stroke="#DB2777" stroke-width="2"/>
      <path d="M55 24 L59 35 L70 39 L59 43 L55 54 L51 43 L40 39 L51 35 Z" fill="#FFFFFF" opacity="0.9"/>
    </svg>`;
  }

  function getRobotMascotSvg() {
    return `<svg class="ios-ai-robot" viewBox="0 0 100 104" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="botBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#BAE6FD"/></linearGradient>
        <linearGradient id="botVisor" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E3A5F"/></linearGradient>
        <linearGradient id="botCyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67E8F9"/><stop offset="100%" stop-color="#0891B2"/></linearGradient>
      </defs>
      <ellipse cx="50" cy="94" rx="22" ry="5" fill="rgba(15,23,42,0.16)"/>
      <rect x="20" y="10" width="7" height="22" rx="3.5" fill="url(#botBody)" stroke="#67E8F9" stroke-width="1.5"/>
      <rect x="73" y="10" width="7" height="22" rx="3.5" fill="url(#botBody)" stroke="#67E8F9" stroke-width="1.5"/>
      <rect x="22" y="20" width="56" height="40" rx="18" fill="url(#botBody)" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="16" y="32" width="7" height="16" rx="3.5" fill="url(#botCyan)"/>
      <rect x="77" y="32" width="7" height="16" rx="3.5" fill="url(#botCyan)"/>
      <rect x="29" y="27" width="42" height="26" rx="11" fill="url(#botVisor)"/>
      <circle cx="42" cy="39" r="3.6" fill="#22D3EE"/>
      <circle cx="58" cy="39" r="3.6" fill="#22D3EE"/>
      <circle cx="43.2" cy="37.8" r="1.2" fill="#FFFFFF"/>
      <circle cx="59.2" cy="37.8" r="1.2" fill="#FFFFFF"/>
      <path d="M44 46 Q50 51 56 46" stroke="#67E8F9" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <path d="M34 62 Q50 67 66 62 L63 82 Q50 88 37 82 Z" fill="url(#botBody)" stroke="#FFFFFF" stroke-width="1.5"/>
      <path d="M28 65 Q18 70 22 79" stroke="url(#botBody)" stroke-width="7" stroke-linecap="round"/>
      <path d="M72 65 Q82 70 78 79" stroke="url(#botBody)" stroke-width="7" stroke-linecap="round"/>
      <path d="M50 67 L52 72 L57 74 L52 76 L50 81 L48 76 L43 74 L48 72 Z" fill="#22D3EE"/>
    </svg>`;
  }

  function getSubjectEmoji(subj) {
    const s = String(subj || '').toLowerCase();
    if (s === 'maths') return '📐';
    if (s === 'science') return '🧪';
    if (s === 'physics') return '⚡';
    if (s === 'chemistry') return '⚗️';
    if (s === 'biology') return '🧬';
    if (s === 'sst') return '🌍';
    if (s === 'english') return '📚';
    if (s === 'iq') return '🧠';
    return '📖';
  }

  function getSubjectColorClass(subj) {
    const s = String(subj || '').toLowerCase();
    if (s === 'maths' || s === 'physics') return 'is-cyan';
    if (s === 'science' || s === 'chemistry') return 'is-purple';
    if (s === 'sst') return 'is-amber';
    if (s === 'english' || s === 'biology') return 'is-blue';
    return 'is-pink';
  }

  // ---- Voice Input on AI Tutor ----
  function bindVoiceMic() {
    const micBtn = document.getElementById('iosAiMicBtn');
    const input = document.getElementById('d3AiInput');
    if (!micBtn || !input) return;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null;
    let listening = false;

    micBtn.addEventListener('click', () => {
      if (!SpeechRec) {
        window.DimagRushToast?.('Voice input is not supported in this browser.', 'info');
        return;
      }
      if (listening && rec) {
        rec.stop();
        return;
      }
      rec = new SpeechRec();
      rec.lang = getPrefs().medium === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => {
        listening = true;
        micBtn.classList.add('is-listening');
      };
      rec.onend = () => {
        listening = false;
        micBtn.classList.remove('is-listening');
      };
      rec.onerror = () => {
        listening = false;
        micBtn.classList.remove('is-listening');
        window.DimagRushToast?.('Could not hear voice. Try typing your doubt.', 'warn');
      };
      rec.onresult = (evt) => {
        const transcript = evt.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          input.value = transcript;
          input.focus();
        }
      };
      try { rec.start(); } catch (_) {}
    });
  }

  // ---- Additional Screen Bindings ----
  function bindControls() {
    document.getElementById('d3ClassBadge')?.addEventListener('click', () => {
      window.DimagRush3?.openWizard?.(1, true);
    });
    document.getElementById('iosSbClassPill')?.addEventListener('click', () => {
      window.DimagRush3?.openWizard?.(1, true);
    });
    document.getElementById('iosSbBrandBtn')?.addEventListener('click', () => {
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('home');
    });
    document.getElementById('iosStreakPillBtn')?.addEventListener('click', () => {
      document.getElementById('openStreakBtn')?.click();
    });
    document.getElementById('iosProfGearBtn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      btn.classList.remove('is-spun');
      void btn.offsetWidth;
      btn.classList.add('is-spun');
      setTimeout(() => btn.classList.remove('is-spun'), 500);
      const lbl = document.getElementById('iosSettingsHeading');
      lbl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('iosProgInfoBtn')?.addEventListener('click', () => {
      window.DimagRushToast?.('Subject completion blends notes read, practice attempts & test mastery.', 'info');
    });

    const solveBtn = document.getElementById('iosSolveChallengeBtn');
    const wuBody = document.getElementById('d3WarmupBody');
    solveBtn?.addEventListener('click', () => {
      if (!wuBody) return;
      const collapsed = wuBody.classList.toggle('is-collapsed');
      solveBtn.textContent = collapsed ? 'Solve Challenge' : 'Hide Challenge';
    });

    bindVoiceMic();
  }

  // ---- Sliding Frosted Pill Indicators & Tailored Button Animations ----
  let isSyncingThumbs = false;
  function syncSlidingThumb(container, btnSelector, thumbCls, extraPadLeft) {
    if (!container) return;
    const active = container.querySelector(`${btnSelector}.active`);
    let thumb = container.querySelector(`:scope > .${thumbCls}`);
    if (!active || active.classList.contains('is-center-fab') || container.offsetParent === null) {
      if (thumb && thumb.style.opacity !== '0') thumb.style.opacity = '0';
      return;
    }
    const leftOffset = Math.round(active.offsetLeft - (extraPadLeft || 0));
    const width = Math.round(active.offsetWidth);
    if (width <= 0) return;

    const targetCls = thumbCls === 'ios-dock-thumb' ? 'has-dock-thumb' : 'has-thumb';
    const nextKey = `${leftOffset}:${width}`;
    if (thumb && thumb.dataset.pos === nextKey && container.classList.contains(targetCls)) {
      return; // Already exact — zero DOM writes!
    }
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = thumbCls;
      thumb.setAttribute('aria-hidden', 'true');
      container.prepend(thumb);
    }
    if (!container.classList.contains(targetCls)) container.classList.add(targetCls);
    thumb.dataset.pos = nextKey;
    thumb.style.opacity = '1';
    thumb.style.width = `${width}px`;
    thumb.style.transform = `translateX(${leftOffset}px)`;
  }

  let thumbRaf = 0;
  function syncAllThumbs() {
    if (isSyncingThumbs || thumbRaf) return;
    thumbRaf = requestAnimationFrame(() => {
      thumbRaf = 0;
      isSyncingThumbs = true;
      try {
        syncSlidingThumb(document.querySelector('#chapterHubView .d3-hub-tabs'), '.d3-hub-tab', 'ios-seg-thumb', 4);
        syncSlidingThumb(document.querySelector('#profileView .ios-med-toggle'), '.d3-flat-chip', 'ios-seg-thumb', 4);
        syncSlidingThumb(document.querySelector('#d3MistakeBody .d3-seg-bar'), '.d3-seg-btn', 'ios-seg-thumb', 4);
        syncSlidingThumb(document.querySelector('#bottomNav .bottom-nav-inner'), '.tab-item', 'ios-dock-thumb', 0);
      } finally {
        isSyncingThumbs = false;
      }
    });
  }

  function staggerMcqOptions(rootEl) {
    if (!rootEl) return;
    const opts = rootEl.querySelectorAll('.d3-opt-btn:not([disabled]):not(.ios-opt-in), .choice-btn:not([disabled]):not(.ios-opt-in)');
    if (!opts.length) return;
    opts.forEach((btn, idx) => {
      btn.style.animationDelay = `${Math.min(idx, 6) * 52}ms`;
      btn.classList.add('ios-opt-in');
    });
  }

  function bindMicroAnimations() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Event delegation for elastic tap bounce, plane launch, ring ripple & Mark Revised flash
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      // Primary elastic bounce
      const primaryBtn = target.closest('.d3-hero-btn, #d3StartTimedTestBtn, #d3HubNextBtn, #d3MistakeActionBtn, #iosSolveChallengeBtn, .d3-quick-prac-btn');
      if (primaryBtn && !reduced) {
        primaryBtn.classList.remove('ios-elastic-tap');
        void primaryBtn.offsetWidth;
        primaryBtn.classList.add('ios-elastic-tap');
        setTimeout(() => primaryBtn.classList.remove('ios-elastic-tap'), 400);
      }

      // AI Send paper-plane launch
      const sendBtn = target.closest('#d3AiSendBtn');
      if (sendBtn && !reduced) {
        sendBtn.classList.remove('ios-launch');
        void sendBtn.offsetWidth;
        sendBtn.classList.add('ios-launch');
        setTimeout(() => sendBtn.classList.remove('ios-launch'), 450);
      }

      // Class (6–12), PYQ Year & Question Count radial cyan ring ripple
      const rippleTarget = target.closest('.ios-class-circles .d3-flat-chip, .d3-year-pill, .ios-count-pill');
      if (rippleTarget && !reduced) {
        rippleTarget.classList.remove('ios-ripple');
        void rippleTarget.offsetWidth;
        rippleTarget.classList.add('ios-ripple');
        setTimeout(() => rippleTarget.classList.remove('ios-ripple'), 500);
      }

      // Mark Revised flash + card slide-out hint
      const markBtn = target.closest('[data-m-mark]');
      if (markBtn && !reduced) {
        markBtn.classList.add('ios-revised-flash');
        const card = markBtn.closest('.d3-mistake-item');
        if (card) card.classList.add('ios-card-collapsing');
      }

      // Natural scroll-to-top when switching chapter hub tabs
      if (target.closest('[data-ch-tab]')) {
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 30);
      }

      // Refresh sliding pill thumbs after state settles
      if (target.closest('[data-tab], [data-ch-tab], [data-d3-prof-med], [data-m-filter], [data-open-ch], [data-quick-prac], #d3ContinueBtn, #d3MistakeBtn')) {
        setTimeout(syncAllThumbs, 24);
        setTimeout(syncAllThumbs, 160);
      }
    }, true);

    // Safe childList-only observers (never observe class mutations we write!)
    const observeContent = (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      let queued = false;
      const mo = new MutationObserver(() => {
        if (queued || isSyncingThumbs) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!reduced) staggerMcqOptions(el);
          syncAllThumbs();
        });
      });
      mo.observe(el, { childList: true });
    };
    observeContent('d3HubBody');
    observeContent('d3MistakeBody');
    observeContent('choicesGrid');

    // Sync thumbs & exit zero-scroll runner cleanly whenever __dimagRushShowView switches views
    const origShow = window.__dimagRushShowView;
    if (typeof origShow === 'function' && !origShow.__iosWrapped) {
      const wrapped = function (v) {
        if (v !== 'chapterHub') {
          document.body.classList.remove('is-zero-scroll-active');
          document.getElementById('chapterHubView')?.classList.remove('is-zero-scroll-runner');
        }
        const res = origShow.apply(this, arguments);
        setTimeout(syncAllThumbs, 40);
        setTimeout(syncAllThumbs, 180);
        return res;
      };
      wrapped.__iosWrapped = true;
      window.__dimagRushShowView = wrapped;
    }

    window.addEventListener('resize', syncAllThumbs);
    setTimeout(syncAllThumbs, 120);
    setTimeout(syncAllThumbs, 450);
  }

  function init() {
    bindIsland();
    bindControls();
    bindMicroAnimations();
    sync();
    // Periodic gentle sync when save changes in other modules
    setInterval(sync, 2500);
  }

  window.DimagRushIsland = {
    sync,
    expand,
    collapse,
    pulse,
    setDailyDone
  };

  window.DimagRushArt = {
    getChapterIllustration,
    getRobotMascotSvg,
    getSubjectEmoji,
    getSubjectColorClass
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
