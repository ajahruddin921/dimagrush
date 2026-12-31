/* ============================================================================
   DimagRush — Neosoft UI (#neosoftui) Interactive Controller
   Vanilla JS, zero dependencies, budget-Android friendly.
   Enhances Home Bento cards, Interactive SVG Radial Dials, Constellation Mesh,
   Focus Study Planner countdown, Quiz timer dial mirror, Spectrum Accuracy dial,
   and S-Curve Adventure Map dashed connector path without altering backend logic.
   ============================================================================ */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function formatCompactDate() {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      }).format(new Date());
    } catch (_) {
      return new Date().toDateString().slice(0, 10);
    }
  }

  function formatStudyTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  // Build crisp deterministic constellation/dot-mesh SVG background (no Math.random jitter)
  function buildConstellationMesh(svgEl) {
    if (!svgEl || svgEl.dataset.meshBuilt === '1') return;
    svgEl.dataset.meshBuilt = '1';
    const nodes = [
      [34, 38], [86, 22], [148, 42], [220, 20], [286, 36], [332, 74],
      [28, 102], [72, 134], [298, 138], [344, 152],
      [40, 198], [94, 224], [176, 236], [268, 222], [326, 202],
      [112, 78], [250, 78], [62, 178], [294, 182]
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
      [0, 6], [6, 7], [7, 15], [15, 1], [15, 2],
      [4, 16], [16, 3], [16, 5], [5, 8], [8, 9],
      [6, 17], [17, 10], [10, 11], [11, 12], [12, 13],
      [13, 14], [14, 18], [18, 8], [18, 9], [17, 11], [13, 18], [7, 17], [16, 8]
    ];
    const frag = document.createDocumentFragment();
    edges.forEach(([a, b]) => {
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', String(nodes[a][0]));
      line.setAttribute('y1', String(nodes[a][1]));
      line.setAttribute('x2', String(nodes[b][0]));
      line.setAttribute('y2', String(nodes[b][1]));
      line.setAttribute('class', 'neo-mesh-line');
      frag.appendChild(line);
    });
    nodes.forEach(([cx, cy], idx) => {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', String(cx));
      c.setAttribute('cy', String(cy));
      c.setAttribute('r', idx % 3 === 0 ? '2.6' : '1.8');
      c.setAttribute('class', 'neo-mesh-dot');
      frag.appendChild(c);
    });
    svgEl.appendChild(frag);
  }

  // Update a circular SVG radial progress ring + knob position (start angle -135deg, sweep 270deg OR full 360deg)
  function updateDialArc(arcEl, thumbEl, ratio, opts) {
    if (!arcEl) return;
    const r = Number(opts?.radius ?? 86);
    const cx = Number(opts?.cx ?? 110);
    const cy = Number(opts?.cy ?? 110);
    const sweepDeg = Number(opts?.sweepDeg ?? 270);
    const startDeg = Number(opts?.startDeg ?? 135); // bottom-left in SVG coords (clockwise)
    const fullC = 2 * Math.PI * r;
    const arcLen = fullC * (sweepDeg / 360);
    const p = clamp(Number(ratio) || 0, 0, 1);

    arcEl.setAttribute('stroke-dasharray', `${arcLen.toFixed(2)} ${fullC.toFixed(2)}`);
    arcEl.setAttribute('stroke-dashoffset', (arcLen * (1 - p)).toFixed(2));
    arcEl.style.transform = `rotate(${startDeg}deg)`;
    arcEl.style.transformOrigin = `${cx}px ${cy}px`;

    if (thumbEl) {
      const angleRad = ((startDeg + sweepDeg * p) * Math.PI) / 180;
      const tx = cx + r * Math.cos(angleRad);
      const ty = cy + r * Math.sin(angleRad);
      thumbEl.setAttribute('cx', tx.toFixed(2));
      thumbEl.setAttribute('cy', ty.toFixed(2));
    }
  }

  // Also paint the matching background track arc once
  function setupDialTrack(trackEl, opts) {
    if (!trackEl) return;
    const r = Number(opts?.radius ?? 86);
    const cx = Number(opts?.cx ?? 110);
    const cy = Number(opts?.cy ?? 110);
    const sweepDeg = Number(opts?.sweepDeg ?? 270);
    const startDeg = Number(opts?.startDeg ?? 135);
    const fullC = 2 * Math.PI * r;
    const arcLen = fullC * (sweepDeg / 360);
    trackEl.setAttribute('stroke-dasharray', `${arcLen.toFixed(2)} ${fullC.toFixed(2)}`);
    trackEl.setAttribute('stroke-dashoffset', '0');
    trackEl.style.transform = `rotate(${startDeg}deg)`;
    trackEl.style.transformOrigin = `${cx}px ${cy}px`;
  }

  // Compute angle ratio (0..1) from pointer event inside a 270deg radial dial
  function ratioFromPointer(svgEl, evt, opts) {
    const rect = svgEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = evt.clientX - cx;
    const dy = evt.clientY - cy;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI; // -180..180
    if (deg < 0) deg += 360;
    const startDeg = Number(opts?.startDeg ?? 135);
    const sweepDeg = Number(opts?.sweepDeg ?? 270);
    let rel = (deg - startDeg + 360) % 360;
    if (rel > sweepDeg) {
      rel = rel - sweepDeg < (360 - sweepDeg) / 2 ? sweepDeg : 0;
    }
    return clamp(rel / sweepDeg, 0, 1);
  }

  // ---- Focus Study Planner Interactive Radial Dial + Countdown ----
  let focusTargetMin = 25;
  let focusRemSec = 25 * 60;
  let focusTimerId = null;
  let focusRunning = false;

  function renderFocusDial(animate) {
    const dialSvg = document.getElementById('neoFocusDialSvg');
    const track = document.getElementById('neoFocusTrack');
    const arc = document.getElementById('neoFocusArc');
    const thumb = document.getElementById('neoFocusThumb');
    const valEl = document.getElementById('neoFocusDialVal');
    const subEl = document.getElementById('neoFocusDialSub');
    const toggleBtn = document.getElementById('neoFocusToggleBtn');
    const toggleUse = toggleBtn ? toggleBtn.querySelector('use') : null;
    if (!dialSvg || !arc) return;

    const minVal = 15;
    const maxVal = 120;
    const opts = { radius: 86, cx: 110, cy: 110, sweepDeg: 270, startDeg: 135 };
    setupDialTrack(track, opts);

    const ratio = focusRunning
      ? clamp(focusRemSec / Math.max(1, focusTargetMin * 60), 0, 1)
      : clamp((focusTargetMin - minVal) / (maxVal - minVal), 0, 1);

    if (!animate) arc.style.transition = 'none';
    else arc.style.transition = '';
    updateDialArc(arc, thumb, ratio, opts);

    if (valEl) {
      if (focusRunning) {
        const mm = String(Math.floor(focusRemSec / 60)).padStart(2, '0');
        const ss = String(focusRemSec % 60).padStart(2, '0');
        valEl.textContent = `${mm}:${ss}`;
      } else {
        valEl.textContent = `${focusTargetMin}:00`;
      }
    }
    if (subEl) subEl.textContent = focusRunning ? 'Focus Running' : 'Daily Focus Target';
    dialSvg.setAttribute('aria-valuenow', String(focusTargetMin));
    dialSvg.setAttribute('aria-valuetext', `${focusTargetMin} minutes`);
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-running', focusRunning);
      toggleBtn.setAttribute('aria-pressed', focusRunning ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', focusRunning ? 'Pause focus timer' : 'Start focus timer');
    }
    if (toggleUse) toggleUse.setAttribute('href', focusRunning ? '#i-clock' : '#i-play');
  }

  function setFocusTargetMin(min, syncPlanChip) {
    const snapped = clamp(Math.round(min / 5) * 5, 15, 120);
    focusTargetMin = snapped;
    if (!focusRunning) focusRemSec = snapped * 60;
    renderFocusDial(true);
    if (syncPlanChip) {
      const chips = document.querySelectorAll('[data-plan-min]');
      chips.forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.planMin) === snapped);
      });
    }
  }

  function toggleFocusTimer() {
    if (focusRunning) {
      focusRunning = false;
      if (focusTimerId) {
        clearInterval(focusTimerId);
        focusTimerId = null;
      }
      renderFocusDial(true);
      return;
    }
    focusRunning = true;
    if (focusRemSec <= 0) focusRemSec = focusTargetMin * 60;
    renderFocusDial(true);
    focusTimerId = setInterval(() => {
      if (focusRemSec <= 1) {
        focusRemSec = 0;
        focusRunning = false;
        clearInterval(focusTimerId);
        focusTimerId = null;
        if (window.DimagRushToast) window.DimagRushToast('Focus session complete! Great work.', 'ok');
      } else {
        focusRemSec -= 1;
      }
      renderFocusDial(true);
    }, 1000);
  }

  function bindFocusDial() {
    const svg = document.getElementById('neoFocusDialSvg');
    const toggleBtn = document.getElementById('neoFocusToggleBtn');
    if (toggleBtn && toggleBtn.dataset.neoBound !== '1') {
      toggleBtn.dataset.neoBound = '1';
      toggleBtn.addEventListener('click', toggleFocusTimer);
    }
    if (!svg || svg.dataset.neoBound === '1') return;
    svg.dataset.neoBound = '1';

    let dragging = false;
    const applyEvt = (evt) => {
      const r = ratioFromPointer(svg, evt, { sweepDeg: 270, startDeg: 135 });
      const min = 15 + r * (120 - 15);
      focusRunning = false;
      if (focusTimerId) { clearInterval(focusTimerId); focusTimerId = null; }
      setFocusTargetMin(min, true);
    };

    svg.addEventListener('pointerdown', (e) => {
      dragging = true;
      if (svg.setPointerCapture) {
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyEvt(e);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      applyEvt(e);
    });
    const endDrag = () => { dragging = false; };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);

    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusTargetMin(focusTargetMin + 5, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusTargetMin(focusTargetMin - 5, true);
      }
    });

    document.querySelectorAll('[data-plan-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = Number(btn.dataset.planMin);
        if (Number.isFinite(m) && m >= 5) {
          focusTargetMin = clamp(m, 15, 120);
          if (!focusRunning) focusRemSec = m * 60;
          renderFocusDial(true);
        }
      });
    });

    // Focus quick-toggle cards (1 active Deep Ocean Teal + 2 crisp white)
    document.querySelectorAll('.neo-focus-mode-card').forEach((card) => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.neo-focus-mode-card').forEach((c) => {
          const on = c === card;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const mins = Number(card.dataset.focusPreset);
        if (mins) {
          focusRunning = false;
          if (focusTimerId) { clearInterval(focusTimerId); focusTimerId = null; }
          setFocusTargetMin(mins, true);
        }
      });
    });

    document.querySelectorAll('.neo-planner-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.neo-planner-seg-btn').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const focusInput = document.getElementById('plannerFocusInput');
        const mode = btn.dataset.plannerMode || '';
        const presets = {
          focus: 'Focused concept sprint & practice',
          revision: 'Spaced repetition mistake review',
          pyqs: 'Timed previous-year questions set',
          exam: 'Full exam simulation session'
        };
        if (focusInput && !focusInput.value.trim() && presets[mode]) {
          focusInput.placeholder = presets[mode];
        }
      });
    });

    renderFocusDial(false);
  }

  // ---- Learn Radial Hero Dial Sync ----
  function syncLearnHeroDial() {
    const pctTxt = document.getElementById('heroGoalPct')?.textContent || '0%';
    const pct = clamp(parseInt(pctTxt, 10) || 0, 0, 100);
    const track = document.getElementById('heroGoalTrack');
    const arc = document.getElementById('heroGoalArc');
    const thumb = document.getElementById('heroGoalKnob');
    const opts = { radius: 86, cx: 110, cy: 110, sweepDeg: 270, startDeg: 135 };
    if (track) setupDialTrack(track, opts);
    if (arc) updateDialArc(arc, thumb, pct / 100, opts);
  }

  // ---- Progress Spectrum Accuracy Radial Dial ----
  function syncProgressAccuracyDial(accuracyPct, attemptedCount) {
    const track = document.getElementById('neoProgAccTrack');
    const arc = document.getElementById('neoProgAccArc');
    const thumb = document.getElementById('neoProgAccThumb');
    const valEl = document.getElementById('neoProgAccVal');
    const subEl = document.getElementById('neoProgAccSub');
    if (!arc) return;

    const pct = clamp(Number(accuracyPct) || 0, 0, 100);
    const opts = { radius: 86, cx: 110, cy: 110, sweepDeg: 270, startDeg: 135 };
    setupDialTrack(track, opts);
    updateDialArc(arc, thumb, attemptedCount > 0 ? pct / 100 : 0.04, opts);

    if (valEl) valEl.textContent = attemptedCount > 0 ? `${Math.round(pct)}%` : '—';
    if (subEl) subEl.textContent = attemptedCount > 0 ? `${attemptedCount} attempted` : 'Start a quiz';
  }

  // ---- Quiz Compact Radial Timer Dial Mirror ----
  let quizTimerMaxSec = 30;
  function syncQuizDial() {
    const timerTxt = document.getElementById('timerTxt')?.textContent || '30s';
    const sec = Math.max(0, parseInt(timerTxt, 10) || 0);
    if (sec > quizTimerMaxSec) quizTimerMaxSec = sec;
    const barStyle = document.getElementById('timerBar')?.style?.width || '';
    const barPct = barStyle.endsWith('%') ? clamp((parseFloat(barStyle) || 0) / 100, 0, 1) : clamp(sec / Math.max(1, quizTimerMaxSec), 0, 1);

    const track = document.getElementById('neoQuizDialTrack');
    const arc = document.getElementById('neoQuizDialArc');
    const thumb = document.getElementById('neoQuizDialThumb');
    const numEl = document.getElementById('neoQuizDialSec');
    const metaEl = document.getElementById('neoQuizDialQMeta');
    const qMetaTxt = document.getElementById('qMeta')?.textContent || '';

    const opts = { radius: 44, cx: 52, cy: 52, sweepDeg: 270, startDeg: 135 };
    if (track) setupDialTrack(track, opts);
    if (arc) {
      updateDialArc(arc, thumb, barPct, opts);
      arc.classList.toggle('is-warn', sec > 0 && sec <= 8);
    }
    if (numEl) numEl.textContent = `${sec}s`;
    if (metaEl && qMetaTxt) {
      const m = qMetaTxt.match(/(\d+\s*(?:of|\/)\s*\d+)/i);
      metaEl.textContent = m ? m[1].replace(/\s+of\s+/i, '/') : qMetaTxt;
    }
  }

  // ---- S-Curve Adventure Map Dashed SVG Connector ----
  function drawSCurvePath() {
    const board = document.getElementById('questBoard');
    if (!board) return;
    const tiles = Array.from(board.querySelectorAll('.level-tile'));
    let svg = board.querySelector('.neo-scurve-svg');
    if (tiles.length < 2) {
      if (svg) svg.remove();
      return;
    }
    const boardRect = board.getBoundingClientRect();
    if (boardRect.width < 10 || boardRect.height < 10) return;

    if (!svg) {
      svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'neo-scurve-svg');
      svg.setAttribute('aria-hidden', 'true');
      const pathBg = document.createElementNS(SVG_NS, 'path');
      pathBg.setAttribute('class', 'neo-scurve-track');
      const pathAnim = document.createElementNS(SVG_NS, 'path');
      pathAnim.setAttribute('class', 'neo-scurve-dash');
      svg.appendChild(pathBg);
      svg.appendChild(pathAnim);
      board.insertBefore(svg, board.firstChild);
    }
    svg.setAttribute('viewBox', `0 0 ${Math.round(boardRect.width)} ${Math.round(boardRect.height)}`);
    svg.setAttribute('width', String(Math.round(boardRect.width)));
    svg.setAttribute('height', String(Math.round(boardRect.height)));

    const pts = tiles.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - boardRect.left + r.width / 2,
        y: r.top - boardRect.top + r.height / 2
      };
    });
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const mx = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${mx} ${p0.y.toFixed(1)}, ${mx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
  }

  // ---- Home Bento Dashboard Sync ----
  function syncHomeBento(ctx) {
    const save = ctx?.save || null;
    const dateEl = document.getElementById('neoTopDate');
    if (dateEl) dateEl.textContent = formatCompactDate();

    if (save) {
      const streak = Math.max(0, Number(save.dailyStreak) || 0);
      const streakEl = document.getElementById('neoTopStreakVal');
      if (streakEl) streakEl.textContent = `${streak} ${streak === 1 ? 'Day' : 'Days'}`;

      const timeEl = document.getElementById('neoTopTimeXp');
      if (timeEl) {
        const xp = Math.max(0, Number(save.xp) || 0);
        const xpStr = xp.toLocaleString ? xp.toLocaleString('en-IN') : String(xp);
        timeEl.textContent = `${formatStudyTime(save.secondsToday)} • ${xpStr} XP`;
      }

      // Mistake Notebook Bento card
      const mistakes = Array.isArray(save.mistakes) ? save.mistakes : [];
      const totalM = mistakes.length;
      const st = window.DimagRushStudy;
      const today = st?.todayLocalISO ? st.todayLocalISO() : new Date().toISOString().slice(0, 10);
      const dueM = st?.filterMistakes ? st.filterMistakes(mistakes, 'due', today).length : totalM;
      const dueTag = document.getElementById('neoMistakeDueTag');
      if (dueTag) {
        dueTag.textContent = dueM > 0 ? `${dueM} Due` : 'Caught up';
        dueTag.classList.toggle('is-mint', dueM === 0);
      }
      const savedVal = document.getElementById('neoMistakeSavedVal');
      if (savedVal) savedVal.textContent = `${totalM} Saved`;
      const mBar = document.getElementById('neoMistakeBarFill');
      if (mBar) {
        const pct = totalM === 0 ? 100 : clamp(Math.round(((totalM - dueM) / totalM) * 100), 8, 100);
        mBar.style.width = `${pct}%`;
      }

      // Continue Learning hero card 5 mini level-progress dots
      const dotsWrap = document.getElementById('neoHeroDots');
      if (dotsWrap) {
        const cleared = Math.max(0, Math.min(10, Number(ctx?.cleared) || 0));
        const lit = Math.round((cleared / 10) * 5);
        dotsWrap.querySelectorAll('.neo-hero-dot').forEach((d, idx) => {
          d.classList.toggle('is-on', idx < lit);
          d.classList.toggle('is-curr', idx === lit && cleared < 10);
        });
      }

      // Sync daily focus target dial from saved plan if not actively running
      if (!focusRunning) {
        const savedMin = Number(save.studyPlan?.targetMin || save.dailyGoalMin || 25);
        if (Number.isFinite(savedMin) && savedMin >= 15) {
          focusTargetMin = clamp(savedMin, 15, 120);
          focusRemSec = focusTargetMin * 60;
          renderFocusDial(false);
        }
      }
    }

    // Update coral notification count pill on Study Modules
    const modCount = document.getElementById('neoModuleCount');
    if (modCount) {
      const visibleCards = document.querySelectorAll('#neoBentoGrid .neo-bento-card:not(.is-filtered-out)').length;
      modCount.textContent = String(visibleCards).padStart(2, '0');
    }
  }

  // ---- Home Routine Strip & Category Filter Pills ----
  function bindHomeControls() {
    const routineBtns = document.querySelectorAll('[data-neo-routine]');
    const routineDots = document.querySelectorAll('#neoRoutineDots span');
    routineBtns.forEach((btn, idx) => {
      if (btn.dataset.neoBound === '1') return;
      btn.dataset.neoBound = '1';
      btn.addEventListener('click', () => {
        routineBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        routineDots.forEach((d, di) => d.classList.toggle('active', di === idx));
      });
    });

    const dboRoutineBtn = document.getElementById('neoRoutineDboBtn');
    if (dboRoutineBtn && dboRoutineBtn.dataset.neoBound !== '1') {
      dboRoutineBtn.dataset.neoBound = '1';
      dboRoutineBtn.addEventListener('click', () => {
        const target = document.getElementById('dashDboCard');
        if (target) target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'center' });
      });
    }

    const viewAllBtn = document.getElementById('neoViewAllModulesBtn');
    if (viewAllBtn && viewAllBtn.dataset.neoBound !== '1') {
      viewAllBtn.dataset.neoBound = '1';
      viewAllBtn.addEventListener('click', () => {
        if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('learn');
      });
    }

    const catPills = document.querySelectorAll('#neoCatPills .neo-cat-pill');
    const bentoCards = document.querySelectorAll('#neoBentoGrid .neo-bento-card');
    catPills.forEach((pill) => {
      if (pill.dataset.neoBound === '1') return;
      pill.dataset.neoBound = '1';
      pill.addEventListener('click', () => {
        const cat = pill.dataset.neoCat || 'all';
        catPills.forEach((p) => {
          const on = p === pill;
          p.classList.toggle('active', on);
          p.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        let shown = 0;
        bentoCards.forEach((card) => {
          const tags = (card.dataset.neoTags || 'all').split(/\s+/);
          const match = cat === 'all' || tags.includes(cat) || tags.includes('all');
          card.classList.toggle('is-filtered-out', !match);
          if (match) shown += 1;
        });
        const modCount = document.getElementById('neoModuleCount');
        if (modCount) modCount.textContent = String(shown).padStart(2, '0');
      });
    });

    // Make full bento cards clickable when they have a primary target button
    document.querySelectorAll('[data-neo-card-trigger]').forEach((card) => {
      if (card.dataset.neoBound === '1') return;
      card.dataset.neoBound = '1';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        const targetId = card.dataset.neoCardTrigger;
        if (targetId) document.getElementById(targetId)?.click();
      });
    });

    // Learn sub-view header buttons & quick-toggle cards
    const learnBack = document.getElementById('learnBackHomeBtn');
    if (learnBack && learnBack.dataset.neoBound !== '1') {
      learnBack.dataset.neoBound = '1';
      learnBack.addEventListener('click', () => {
        if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('home');
      });
    }
    const learnSettings = document.getElementById('learnSettingsBtn');
    if (learnSettings && learnSettings.dataset.neoBound !== '1') {
      learnSettings.dataset.neoBound = '1';
      learnSettings.addEventListener('click', () => {
        if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('profile');
      });
    }
    const learnAddSched = document.getElementById('learnAddSchedBtn');
    if (learnAddSched && learnAddSched.dataset.neoBound !== '1') {
      learnAddSched.dataset.neoBound = '1';
      learnAddSched.addEventListener('click', () => {
        if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('planner');
      });
    }
    const neoTogglePractice = document.getElementById('neoLearnTogglePractice');
    const neoToggleNotes = document.getElementById('neoLearnToggleNotes');
    const neoToggleMock = document.getElementById('neoLearnToggleMock');
    const learnQuickToggles = [neoTogglePractice, neoToggleNotes, neoToggleMock].filter(Boolean);
    learnQuickToggles.forEach((btn) => {
      if (btn.dataset.neoBound === '1') return;
      btn.dataset.neoBound = '1';
      btn.addEventListener('click', () => {
        learnQuickToggles.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        const targetSel = btn.dataset.scrollTarget;
        if (targetSel) {
          const el = document.querySelector(targetSel);
          if (el) el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // Quiz compact quick toggles
    const qHintProxy = document.getElementById('neoQuizToggleHint');
    if (qHintProxy && qHintProxy.dataset.neoBound !== '1') {
      qHintProxy.dataset.neoBound = '1';
      qHintProxy.addEventListener('click', () => document.getElementById('hintBtn')?.click());
    }
    const qMarkProxy = document.getElementById('neoQuizToggleMark');
    if (qMarkProxy && qMarkProxy.dataset.neoBound !== '1') {
      qMarkProxy.dataset.neoBound = '1';
      qMarkProxy.addEventListener('click', () => {
        document.getElementById('markReviewBtn')?.click();
        qMarkProxy.classList.toggle('is-active');
      });
    }
    const qTimerProxy = document.getElementById('neoQuizToggleTimer');
    if (qTimerProxy && qTimerProxy.dataset.neoBound !== '1') {
      qTimerProxy.dataset.neoBound = '1';
      qTimerProxy.addEventListener('click', () => {
        document.getElementById('quizTimerToggleBtn')?.click();
        const isOff = /off/i.test(document.getElementById('quizTimerToggleBtn')?.textContent || '');
        qTimerProxy.classList.toggle('is-active', !isOff);
      });
    }
  }

  // ---- View Entrance Animation Re-trigger ----
  function triggerScreenEntrance(screenEl) {
    if (!screenEl || prefersReduced()) return;
    screenEl.classList.remove('neo-enter');
    void screenEl.offsetWidth;
    screenEl.classList.add('neo-enter');
  }

  // ---- Observers for automatic sync without touching QuizEngine internals ----
  function installObservers() {
    // 1. Quiz timer mirror
    const timerTxt = document.getElementById('timerTxt');
    const timerBar = document.getElementById('timerBar');
    if (timerTxt && window.MutationObserver) {
      const qObs = new MutationObserver(() => syncQuizDial());
      qObs.observe(timerTxt, { childList: true, characterData: true, subtree: true });
      if (timerBar) qObs.observe(timerBar, { attributes: true, attributeFilter: ['style'] });
    }

    // 2. Learn hero arc mirror
    const heroPct = document.getElementById('heroGoalPct');
    if (heroPct && window.MutationObserver) {
      const hObs = new MutationObserver(() => syncLearnHeroDial());
      hObs.observe(heroPct, { childList: true, characterData: true, subtree: true });
    }

    // 3. S-Curve connector observer on #questBoard
    const board = document.getElementById('questBoard');
    if (board && window.MutationObserver) {
      const bObs = new MutationObserver(() => {
        requestAnimationFrame(drawSCurvePath);
      });
      bObs.observe(board, { childList: true });
    }

    // 4. App screen transition observer
    document.querySelectorAll('.app-screen').forEach((scr) => {
      if (!window.MutationObserver) return;
      let wasHidden = scr.classList.contains('hidden');
      const sObs = new MutationObserver(() => {
        const nowHidden = scr.classList.contains('hidden');
        if (wasHidden && !nowHidden) {
          triggerScreenEntrance(scr);
          if (scr.id === 'learnView') {
            requestAnimationFrame(() => { syncLearnHeroDial(); drawSCurvePath(); });
          } else if (scr.id === 'progressView') {
            requestAnimationFrame(() => renderFocusDial(true));
          } else if (scr.id === 'gameView') {
            quizTimerMaxSec = 30;
            requestAnimationFrame(syncQuizDial);
          }
        }
        wasHidden = nowHidden;
      });
      sObs.observe(scr, { attributes: true, attributeFilter: ['class'] });
    });

    // Redraw S-Curve on resize
    let rTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(() => {
        if (!document.getElementById('learnView')?.classList.contains('hidden')) {
          drawSCurvePath();
        }
      }, 120);
    }, { passive: true });
  }

  function init() {
    document.querySelectorAll('.neo-constellation-svg').forEach(buildConstellationMesh);
    bindHomeControls();
    bindFocusDial();
    syncLearnHeroDial();
    syncQuizDial();
    syncHomeBento(null);
    installObservers();
    requestAnimationFrame(drawSCurvePath);
  }

  window.DimagRushNeosoft = {
    init,
    syncHomeBento,
    syncLearnHeroDial,
    syncProgressAccuracyDial,
    syncQuizDial,
    drawSCurvePath,
    setFocusTargetMin,
    renderFocusDial
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
