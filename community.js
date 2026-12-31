/* ============================================================================
   DimagRush — Leaderboard, Community Feed, Moderation & Public/Private Profile
   Modular UI controller communicating with window.DimagRushFirebase
   ============================================================================ */
(() => {
  'use strict';

  const REACTIONS = [
    { key: 'like', emoji: '👍', label: 'Like' },
    { key: 'love', emoji: '❤️', label: 'Love' },
    { key: 'fire', emoji: '🔥', label: 'Fire' },
    { key: 'bulb', emoji: '💡', label: 'Insightful' },
    { key: 'clap', emoji: '👏', label: 'Clap' }
  ];
  const REACTION_MAP = Object.fromEntries(REACTIONS.map(r => [r.key, r]));
  const ui = () => window.DimagRushUI || null;
  const tr = (key, fallback, vars) => (window.DimagRushI18n && window.DimagRushI18n.t)
    ? window.DimagRushI18n.t(key, vars, fallback)
    : fallback;
  const safeErr = (err, context, fallbackKey) => {
    const u = ui();
    if (u && u.friendlyError) return u.friendlyError(err, { context, fallbackKey });
    return tr(fallbackKey || 'err.generic', 'We could not complete that right now. Please check your connection and try again.');
  };

  /* --------------------------------------------------------------------------
     Global Policy / Status Toast
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg, type = 'info') {
    const el = document.getElementById('appToast');
    if (!el) return;
    el.textContent = msg;
    el.className = `app-toast is-${type}`;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
  }
  window.DimagRushToast = showToast;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function timeAgo(date) {
    const d = date instanceof Date ? date : new Date(date || Date.now());
    const sec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
    if (sec < 60) return 'just now';
    if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
    if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
    if (sec < 604800) return `${Math.floor(sec / 86400)}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  function avatarHtml(photoURL, name, cls = 'lb-avatar') {
    const init = (String(name || 'L').trim().charAt(0) || 'L').toUpperCase();
    if (photoURL && (/^https:\/\//i.test(photoURL) || /^data:image\/(jpeg|png|webp);base64,/i.test(photoURL))) {
      return `<div class="${cls}"><img src="${esc(photoURL)}" alt="${esc(name || 'User')}" referrerpolicy="no-referrer" loading="lazy" decoding="async" /></div>`;
    }
    return `<div class="${cls}">${esc(init)}</div>`;
  }

  /* --------------------------------------------------------------------------
     Content Moderation Filter (Profanity / Adult / Abusive Auto-Reject)
     Normalizes leetspeak and avoids false positives on words like "class",
     "assume", "pass", "assistant", etc. via strict word boundaries.
     -------------------------------------------------------------------------- */
  const BLOCKED_WORDS = [
    // English profanity / explicit / abusive
    'fuck', 'fucker', 'fucking', 'shit', 'bitch', 'bastard', 'asshole', 'motherfucker',
    'dick', 'cock', 'pussy', 'cunt', 'whore', 'slut', 'nude', 'nudes', 'porn', 'porno',
    'pornography', 'xxx', 'hentai', 'sex', 'sexy', 'boobs', 'boob', 'tits', 'penis',
    'vagina', 'blowjob', 'handjob', 'masturbate', 'nigger', 'nigga', 'faggot', 'retard',
    'rape', 'rapist', 'kill yourself', 'kys', 'suicide', 'onlyfans', 'escort',
    // Hindi / Hinglish abusive transliterations
    'madarchod', 'mc', 'bhenchod', 'behenchod', 'bc', 'chutiya', 'chutiye', 'chut',
    'lund', 'lauda', 'lavda', 'gandu', 'gaand', 'randi', 'harami', 'kamina', 'kamine',
    'bsdk', 'bhosdike', 'bhosdi', 'bkl', 'bhadwa', 'bhadwe', 'jhatu', 'suar', 'kutta',
    'kutti', 'ullu ka pattha', 'teri maa', 'teri behan', 'maa ki chut', 'behen ki chut',
    'chod', 'chodu', 'chudai', 'muth', 'muthmar', 'chakka',
    // Devanagari common abusive terms
    'मादरचोद', 'बहनचोद', 'चूतिया', 'गांडू', 'रंडी', 'हरामी', 'भोसड़ी', 'लंड', 'चूत'
  ];

  function normalizeForModeration(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/0/g, 'o')
      .replace(/1/g, 'i')
      .replace(/3/g, 'e')
      .replace(/4/g, 'a')
      .replace(/5/g, 's')
      .replace(/@/g, 'a')
      .replace(/\$/g, 's')
      .replace(/([a-z])\1{2,}/g, '$1$1') // fuuuuck -> fuuck
      .replace(/[\._\-*]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function moderateContent(text) {
    const raw = String(text || '').toLowerCase();
    const norm = normalizeForModeration(text);
    const compact = norm.replace(/([a-z])\1+/g, '$1');
    const deObf = raw.replace(/[\._\-*]+/g, '')
      .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/@/g, 'a').replace(/\$/g, 's');

    for (const term of BLOCKED_WORDS) {
      if (/[^\x00-\x7F]/.test(term)) {
        if (raw.includes(term)) {
          return { ok: false, reason: 'Content violates our study community guidelines (abusive or inappropriate language detected).' };
        }
        continue;
      }
      const escTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(`(^|[^a-z])${escTerm}([^a-z]|$)`, 'i');
      if (rx.test(raw) || rx.test(norm) || (term.length >= 4 && (rx.test(compact) || rx.test(deObf)))) {
        return { ok: false, reason: 'Content violates our study community guidelines (profanity, adult, or abusive language is not allowed).' };
      }
    }
    return { ok: true };
  }
  window.DimagRushModerate = moderateContent;

  /* --------------------------------------------------------------------------
     State
     -------------------------------------------------------------------------- */
  const fb = () => window.DimagRushFirebase || { isAvailable: false };
  let activeHubTab = 'leaderboard'; // 'leaderboard' | 'community'
  let activeLbBucket = 'daily';     // 'daily' | 'weekly' | 'monthly'
  let lbCache = {};
  const POSTS_PAGE_SIZE = 15;
  let postsList = [];
  let postsCursor = null;
  let postsHasMore = false;
  let loadingMorePosts = false;
  let myReactions = {};
  let openComments = new Set();
  let commentsCache = {};
  let pendingPostImageFile = null;
  let pendingPostPreviewUrl = '';
  let pendingDpFile = null;
  let pendingDpPreviewUrl = '';
  let reportingPostId = null;
  let usernameCheckTimer = null;

  function renderLeaderboardSkeleton() {
    const podiumEl = document.getElementById('lbPodium');
    const listEl = document.getElementById('lbList');
    if (podiumEl) {
      podiumEl.innerHTML = [1, 2, 3].map((n) => `
        <div class="skel-pod" aria-hidden="true">
          <div class="skel skel-circle skel-pod-av"></div>
          <div class="skel skel-line is-w70"></div>
          <div class="skel skel-line is-w45 is-sm"></div>
        </div>
      `).join('');
    }
    if (listEl) {
      listEl.innerHTML = Array.from({ length: 6 }).map(() => `
        <div class="skel-row" aria-hidden="true">
          <div class="skel skel-rank"></div>
          <div class="skel skel-circle"></div>
          <div class="skel-col">
            <div class="skel skel-line is-w60"></div>
            <div class="skel skel-line is-w35 is-sm"></div>
          </div>
          <div class="skel skel-pill"></div>
        </div>
      `).join('');
    }
  }

  function renderFeedSkeleton(count = 3) {
    const box = document.getElementById('commFeedList');
    if (!box) return;
    box.innerHTML = Array.from({ length: count }).map(() => `
      <div class="card skel-card" aria-hidden="true">
        <div class="skel-card-head">
          <div class="skel skel-circle"></div>
          <div class="skel-col">
            <div class="skel skel-line is-w45"></div>
            <div class="skel skel-line is-w30 is-sm"></div>
          </div>
        </div>
        <div class="skel skel-line is-w95"></div>
        <div class="skel skel-line is-w75"></div>
        <div class="skel skel-media"></div>
      </div>
    `).join('');
  }

  /* --------------------------------------------------------------------------
     Hub Tab Switching (Leaderboard vs Community)
     -------------------------------------------------------------------------- */
  function setHubTab(tab) {
    activeHubTab = tab === 'community' ? 'community' : 'leaderboard';
    document.querySelectorAll('[data-hubtab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.hubtab === activeHubTab);
    });
    const lbPane = document.getElementById('hubLeaderboardPane');
    const cmPane = document.getElementById('hubCommunityPane');
    if (lbPane) lbPane.classList.toggle('hidden', activeHubTab !== 'leaderboard');
    if (cmPane) cmPane.classList.toggle('hidden', activeHubTab !== 'community');

    if (activeHubTab === 'leaderboard') loadLeaderboard(activeLbBucket);
    else loadCommunityFeed();
  }
  window.DimagRushOpenHub = (tab = 'leaderboard') => {
    if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('hub');
    setHubTab(tab);
  };

  /* --------------------------------------------------------------------------
     A. LEADERBOARD (Daily / Weekly / Monthly · 4-Bucket XP)
     -------------------------------------------------------------------------- */
  function renderMyXpSummary() {
    const el = document.getElementById('lbMySummary');
    if (!el) return;
    const api = fb();
    const save = typeof window.__getDimagRushSave === 'function' ? window.__getDimagRushSave() : {};
    const b = api.normalizeXpBuckets ? api.normalizeXpBuckets(save || {}) : { dailyXP: 0, weeklyXP: 0, monthlyXP: 0, totalXP: save?.xp || 0 };
    el.innerHTML = `
      <div class="lb-xp-pill"><span>${esc(tr('hub.today', 'Today'))}</span><strong class="tabular">${b.dailyXP}</strong></div>
      <div class="lb-xp-pill"><span>${esc(tr('hub.week', 'Week'))}</span><strong class="tabular">${b.weeklyXP}</strong></div>
      <div class="lb-xp-pill"><span>${esc(tr('hub.month', 'Month'))}</span><strong class="tabular">${b.monthlyXP}</strong></div>
      <div class="lb-xp-pill is-total"><span>${esc(tr('hub.total', 'Total'))}</span><strong class="tabular">${b.totalXP}</strong></div>
    `;
  }

  const tierApi = () => window.DimagRushTier || {
    getTier: () => 'free',
    badgeHtml: () => '',
    avatarRingClass: () => '',
    cardClass: () => '',
    rowClass: () => ''
  };
  let authorProfileMap = {}; // uid -> tamper-proof publicProfiles data

  function renderLeaderboardRows(rows, bucket) {
    const podiumEl = document.getElementById('lbPodium');
    const listEl = document.getElementById('lbList');
    if (!podiumEl || !listEl) return;

    if (!rows.length) {
      podiumEl.innerHTML = '';
      const period = bucket === 'consistency'
        ? tr('hub.modeConsistency', 'consistency streak')
        : bucket === 'classwise'
          ? tr('hub.modeClass', 'your class')
          : bucket === 'friends'
            ? tr('hub.modeFriends', 'friends')
            : bucket === 'daily'
              ? tr('hub.periodToday', 'today')
              : bucket === 'weekly'
                ? tr('hub.periodWeek', 'this week')
                : tr('hub.periodMonth', 'this month');
      const title = bucket === 'friends'
        ? tr('hub.noFriends', 'No friends on the board yet')
        : tr('hub.noRankings', `No rankings yet for ${period}`, { period });
      const message = bucket === 'friends'
        ? tr('hub.noFriendsSub', 'Practice with classmates and share your public learner handle to compare progress privately.')
        : (fb().getCurrentUser && fb().getCurrentUser())
          ? tr('hub.noRankingsSignedIn', 'Finish a chapter quiz or daily opener to appear here!')
          : tr('hub.noRankingsGuest', 'Sign in and complete study goals to appear on the optional leaderboard.');
      if (ui()?.renderState) {
        ui().renderState(listEl, 'empty', { icon: 'i-trophy', title, message });
      } else {
        listEl.innerHTML = `<div class="empty-state"><div class="empty-title">${esc(title)}</div><div class="empty-sub">${esc(message)}</div></div>`;
      }
      return;
    }

    if (ui()?.renderState) ui().renderState(listEl, 'success');

    const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
    const myUid = me?.uid || '';
    const tApi = tierApi();

    // Podium (Top 3 — order: 2nd, 1st, 3rd on visual display)
    const top3 = rows.slice(0, 3);
    const podOrder = [1, 0, 2].filter(i => top3[i]);
    const metricText = (u) => bucket === 'consistency' ? `${u.streak || 0}d streak` : `${(u.xp || 0).toLocaleString()} XP`;
    podiumEl.innerHTML = podOrder.map(idx => {
      const u = top3[idx];
      const rank = idx + 1;
      const isMe = myUid && u.uid === myUid;
      const tier = tApi.getTier(u);
      const ringCls = tApi.avatarRingClass(tier);
      const rowCls = tApi.rowClass(tier);
      const badge = tApi.badgeHtml(tier, { compact: true });
      return `<button type="button" class="lb-pod lb-pod-${rank} ${rowCls} ${isMe ? 'is-me' : ''}" data-open-pub="${esc(u.uid)}" data-pub-name="${esc(u.displayName)}" data-pub-user="${esc(u.username)}" data-pub-photo="${esc(u.photoURL)}" data-pub-xp="${u.totalXP}" data-pub-streak="${u.streak}" data-pub-plan="${esc(u.plan || 'free')}" data-pub-role="${esc(u.role || 'user')}">
        <span class="lb-pod-crown">${rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd'}</span>
        ${avatarHtml(u.photoURL, u.displayName, `lb-pod-avatar ${ringCls}`.trim())}
        <div class="lb-pod-name tier-name-wrap"><span>${esc(u.displayName)}</span>${badge}</div>
        <div class="lb-pod-user">${u.username ? '@' + esc(u.username) : esc(tr('hub.learner', 'Learner'))}</div>
        <div class="lb-pod-xp tabular">${esc(metricText(u))}</div>
        <div class="lb-pod-streak tabular">${u.streak}d</div>
      </button>`;
    }).join('');

    listEl.innerHTML = rows.map((u, idx) => {
      const rank = idx + 1;
      const isMe = myUid && u.uid === myUid;
      const tier = tApi.getTier(u);
      const ringCls = tApi.avatarRingClass(tier);
      const rowCls = tApi.rowClass(tier);
      const badge = tApi.badgeHtml(tier);
      return `<button type="button" class="lb-row ${rowCls} ${isMe ? 'is-me' : ''}" data-open-pub="${esc(u.uid)}" data-pub-name="${esc(u.displayName)}" data-pub-user="${esc(u.username)}" data-pub-photo="${esc(u.photoURL)}" data-pub-xp="${u.totalXP}" data-pub-streak="${u.streak}" data-pub-plan="${esc(u.plan || 'free')}" data-pub-role="${esc(u.role || 'user')}">
        <span class="lb-rank tabular ${rank <= 3 ? 'is-top' : ''}">#${rank}</span>
        ${avatarHtml(u.photoURL, u.displayName, `lb-avatar ${ringCls}`.trim())}
        <div class="lb-info">
          <div class="lb-name tier-name-wrap"><span>${esc(u.displayName)}</span>${badge}${isMe ? ` <span class="you-tag">${esc(tr('hub.you', 'You'))}</span>` : ''}</div>
          <div class="lb-username">${u.username ? '@' + esc(u.username) : esc(tr('hub.learner', 'Learner'))}</div>
        </div>
        <div class="lb-stats">
          <span class="lb-xp tabular">${esc(metricText(u))}</span>
          <span class="lb-streak tabular">${u.streak}d</span>
        </div>
      </button>`;
    }).join('');

    [podiumEl, listEl].forEach(container => {
      container.querySelectorAll('[data-open-pub]').forEach(btn => {
        btn.addEventListener('click', () => {
          openPublicProfile(btn.dataset.openPub, {
            uid: btn.dataset.openPub,
            displayName: btn.dataset.pubName,
            username: btn.dataset.pubUser,
            photoURL: btn.dataset.pubPhoto,
            totalXP: Number(btn.dataset.pubXp || 0),
            streak: Number(btn.dataset.pubStreak || 0),
            plan: btn.dataset.pubPlan || 'free',
            role: btn.dataset.pubRole || 'user'
          });
        });
      });
    });
  }

  async function loadLeaderboard(bucket = 'weekly', force = false) {
    activeLbBucket = bucket;
    renderMyXpSummary();
    document.querySelectorAll('[data-lb-bucket]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lbBucket === bucket);
    });

    const resetNote = document.getElementById('lbResetNote');
    if (resetNote) {
      resetNote.textContent = bucket === 'consistency'
        ? tr('hub.noteConsistency', 'Ranked by daily study consistency (streak days). No private info shared.')
        : bucket === 'classwise'
          ? tr('hub.noteClass', 'Compare progress with learners in your study track (public name only).')
          : bucket === 'friends'
            ? tr('hub.noteFriends', 'Optional friends leaderboard — add classmates by handle when connected.')
            : bucket === 'daily'
              ? tr('hub.resetDaily', 'Resets daily at midnight · Outdated scores show as 0 XP')
              : bucket === 'weekly'
                ? tr('hub.resetWeekly', 'Weekly improvement resets every Monday · Lifetime XP unaffected')
                : tr('hub.resetMonthly', 'Resets on the 1st of every month · Lifetime Total XP unaffected');
    }

    const listEl = document.getElementById('lbList');
    const api = fb();
    if (bucket === 'friends') {
      renderLeaderboardRows([], bucket);
      return;
    }
    if (!api.isAvailable || !api.fetchLeaderboard) {
      renderLeaderboardRows([], bucket);
      return;
    }
    const apiBucket = (bucket === 'consistency' || bucket === 'classwise') ? 'weekly' : bucket;
    if (!force && lbCache[bucket] && (Date.now() - lbCache[bucket].ts < 20000)) {
      renderLeaderboardRows(lbCache[bucket].rows, bucket);
      return;
    }
    renderLeaderboardSkeleton();
    try {
      let rows = await api.fetchLeaderboard(apiBucket, 50);
      if (bucket === 'consistency') {
        rows = rows.slice().sort((a, b) => (b.streak || 0) - (a.streak || 0) || (b.xp || 0) - (a.xp || 0));
      }
      lbCache[bucket] = { rows, ts: Date.now() };
      renderLeaderboardRows(rows, bucket);
    } catch (err) {
      const podiumEl = document.getElementById('lbPodium');
      if (podiumEl) podiumEl.innerHTML = '';
      if (listEl && ui()?.renderState) {
        ui().renderState(listEl, 'error', {
          title: tr('hub.lbError', 'Could not load leaderboard'),
          error: err,
          context: 'leaderboard',
          fallbackKey: 'err.loadLeaderboard',
          onRetry: () => loadLeaderboard(bucket, true)
        });
      }
    }
  }

  /* --------------------------------------------------------------------------
     B. COMMUNITY FEED (Posts, Image-Only Upload, Moderation, Reactions, Comments)
     -------------------------------------------------------------------------- */
  function updateComposerCharCount() {
    const input = document.getElementById('postTextInput');
    const counter = document.getElementById('postCharCount');
    if (!input || !counter) return;
    const len = input.value.length;
    counter.textContent = `${len} / 300`;
    counter.classList.toggle('is-warn', len >= 260 && len < 300);
    counter.classList.toggle('is-max', len >= 300);
  }

  function clearPostImage() {
    if (pendingPostPreviewUrl) URL.revokeObjectURL(pendingPostPreviewUrl);
    pendingPostImageFile = null;
    pendingPostPreviewUrl = '';
    const fi = document.getElementById('postImageInput');
    if (fi) fi.value = '';
    const prev = document.getElementById('postImgPreviewWrap');
    if (prev) prev.classList.add('hidden');
  }

  function renderComposerAuthState() {
    const api = fb();
    const user = api.getCurrentUser ? api.getCurrentUser() : null;
    const gate = document.getElementById('commAuthGate');
    const form = document.getElementById('commComposerForm');
    if (gate) gate.classList.toggle('hidden', !!user);
    if (form) form.classList.toggle('hidden', !user);

    const av = document.getElementById('commComposerAvatar');
    if (av && user) {
      const pub = api.getCachedPublicProfile ? api.getCachedPublicProfile() : null;
      const name = pub?.displayName || user.displayName || 'Learner';
      const photo = pub?.photoURL || user.photoURL || '';
      av.outerHTML = avatarHtml(photo, name, 'comm-avatar').replace('class="comm-avatar"', 'id="commComposerAvatar" class="comm-avatar"');
    }
  }

  function reactionSummaryHtml(counts, myType) {
    const active = REACTIONS.filter(r => Number(counts?.[r.key] || 0) > 0);
    if (!active.length) return '';
    return active.map(r => {
      const isMine = myType === r.key;
      return `<span class="react-pill ${isMine ? 'is-mine' : ''}">${r.emoji} <strong class="tabular">${counts[r.key]}</strong></span>`;
    }).join('');
  }

  function totalReactions(counts) {
    return REACTIONS.reduce((sum, r) => sum + Number(counts?.[r.key] || 0), 0);
  }

  function renderCommentsHtml(postId, postAuthorUid) {
    const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
    const tApi = tierApi();
    const list = commentsCache[postId] || [];
    const items = list.length
      ? list.map(c => {
          const canDel = me && (me.uid === c.authorUid || me.uid === postAuthorUid);
          const prof = authorProfileMap[c.authorUid] || null;
          const tier = tApi.getTier(prof);
          const ringCls = tApi.avatarRingClass(tier);
          const badge = tApi.badgeHtml(tier, { compact: true });
          const plan = prof?.plan || 'free';
          const role = prof?.role || 'user';
          return `<div class="comment-item">
            <button type="button" class="comment-avatar-btn" data-open-pub="${esc(c.authorUid)}" data-pub-name="${esc(c.authorName)}" data-pub-user="${esc(c.authorUsername || '')}" data-pub-photo="${esc(c.authorPhoto || '')}" data-pub-plan="${esc(plan)}" data-pub-role="${esc(role)}">
              ${avatarHtml(c.authorPhoto, c.authorName, `comment-avatar ${ringCls}`.trim())}
            </button>
            <div class="comment-body">
              <div class="comment-meta">
                <button type="button" class="comment-author tier-name-wrap" data-open-pub="${esc(c.authorUid)}" data-pub-name="${esc(c.authorName)}" data-pub-user="${esc(c.authorUsername || '')}" data-pub-photo="${esc(c.authorPhoto || '')}" data-pub-plan="${esc(plan)}" data-pub-role="${esc(role)}"><span>${esc(c.authorName)}</span>${badge}</button>
                <span class="comment-time">${timeAgo(c.createdAt)}</span>
                ${canDel ? `<button type="button" class="comment-del-btn" data-del-comment="${esc(c.id)}" data-post-id="${esc(postId)}" aria-label="Delete comment">Delete</button>` : ''}
              </div>
              <div class="comment-text">${esc(c.text)}</div>
            </div>
          </div>`;
        }).join('')
      : `<div class="comment-empty">No comments yet. Be the first to reply!</div>`;

    const formHtml = me
      ? `<form class="comment-form" data-comment-form="${esc(postId)}">
           <input type="text" class="input comment-input" maxlength="200" placeholder="Add a helpful reply (max 200 chars)..." required />
           <button type="submit" class="btn btn-primary btn-sm">Reply</button>
         </form>`
      : `<div class="comment-signin-note">Sign in to join the discussion.</div>`;

    return `<div class="comment-drawer">${items}${formHtml}</div>`;
  }

  function renderPostsFeed() {
    const box = document.getElementById('commFeedList');
    if (!box) return;
    renderComposerAuthState();

    if (!postsList.length) {
      box.innerHTML = `<div class="empty-state">
        <div class="empty-icon" aria-hidden="true"><svg class="icon icon-md"><use href="#i-users"/></svg></div>
        <div class="empty-title">Community feed is quiet</div>
        <div class="empty-sub">Share a study tip, tricky doubt, or daily win with fellow learners!</div>
      </div>`;
      const moreWrapEmpty = document.getElementById('commLoadMoreWrap');
      if (moreWrapEmpty) moreWrapEmpty.classList.add('hidden');
      return;
    }

    const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
    const tApi = tierApi();

    box.innerHTML = postsList.map(p => {
      const isOwner = me && me.uid === p.authorUid;
      const myReact = myReactions[p.id] || null;
      const myMeta = myReact ? REACTION_MAP[myReact] : null;
      const rTotal = totalReactions(p.reactionCounts);
      const commentsOpen = openComments.has(p.id);
      const prof = authorProfileMap[p.authorUid] || null;
      const tier = tApi.getTier(prof);
      const ringCls = tApi.avatarRingClass(tier);
      const cardCls = tApi.cardClass(tier);
      const badge = tApi.badgeHtml(tier);
      const plan = prof?.plan || 'free';
      const role = prof?.role || 'user';

      return `<article class="card post-card ${cardCls}" data-post-card="${esc(p.id)}">
        <div class="post-head">
          <button type="button" class="post-author-btn" data-open-pub="${esc(p.authorUid)}" data-pub-name="${esc(p.authorName)}" data-pub-user="${esc(p.authorUsername || '')}" data-pub-photo="${esc(p.authorPhoto || '')}" data-pub-plan="${esc(plan)}" data-pub-role="${esc(role)}">
            ${avatarHtml(p.authorPhoto, p.authorName, `post-avatar ${ringCls}`.trim())}
            <div class="post-author-meta">
              <div class="post-author-name tier-name-wrap"><span>${esc(p.authorName)}</span>${badge}</div>
              <div class="post-author-sub">${p.authorUsername ? '@' + esc(p.authorUsername) + ' · ' : ''}${timeAgo(p.createdAt)}</div>
            </div>
          </button>
          <div class="post-menu">
            ${isOwner
              ? `<button type="button" class="post-action-link is-danger" data-del-post="${esc(p.id)}" title="Delete post">Delete</button>`
              : `<button type="button" class="post-action-link" data-report-post="${esc(p.id)}" title="Report post">Report</button>`}
          </div>
        </div>

        <p class="post-text">${esc(p.text)}</p>

        ${p.imageURL && (/^https:\/\//i.test(p.imageURL) || /^data:image\/(jpeg|png|webp);base64,/i.test(p.imageURL))
          ? `<div class="post-media"><img src="${esc(p.imageURL)}" alt="Study post attachment" loading="lazy" decoding="async" /></div>`
          : ''}

        ${rTotal > 0 ? `<div class="post-react-summary">${reactionSummaryHtml(p.reactionCounts, myReact)}</div>` : ''}

        <div class="post-actions">
          <div class="react-wrap" data-react-wrap="${esc(p.id)}">
            <button type="button" class="post-act-btn ${myReact ? 'is-reacted' : ''}" data-like-btn="${esc(p.id)}" aria-label="Like or react">
              <span class="react-btn-emoji">${myMeta ? myMeta.emoji : '👍'}</span>
              <span>${myMeta ? myMeta.label : 'Like'}</span>
            </button>
            <div class="react-picker" role="menu" aria-label="Choose reaction">
              ${REACTIONS.map(r => `<button type="button" class="react-pick-btn ${myReact === r.key ? 'is-selected' : ''}" data-pick-react="${r.key}" data-post-id="${esc(p.id)}" title="${r.label}" aria-label="${r.label}">${r.emoji}</button>`).join('')}
            </div>
          </div>

          <button type="button" class="post-act-btn ${commentsOpen ? 'is-active' : ''}" data-toggle-comments="${esc(p.id)}">
            <svg class="icon icon-xs"><use href="#i-message"/></svg>
            <span>Comment${p.commentCount ? ` (${p.commentCount})` : ''}</span>
          </button>
        </div>

        ${commentsOpen ? renderCommentsHtml(p.id, p.authorUid) : ''}
      </article>`;
    }).join('');

    const moreWrap = document.getElementById('commLoadMoreWrap');
    const moreBtn = document.getElementById('commLoadMoreBtn');
    if (moreWrap) moreWrap.classList.toggle('hidden', !postsHasMore);
    if (moreBtn) {
      moreBtn.disabled = loadingMorePosts;
      moreBtn.textContent = loadingMorePosts ? 'Loading more posts...' : 'Load More Posts';
    }

    bindPostEvents(box);
  }

  function bindPostEvents(box) {
    // Public profile links
    box.querySelectorAll('[data-open-pub]').forEach(btn => {
      btn.addEventListener('click', () => {
        openPublicProfile(btn.dataset.openPub, {
          uid: btn.dataset.openPub,
          displayName: btn.dataset.pubName,
          username: btn.dataset.pubUser,
          photoURL: btn.dataset.pubPhoto,
          plan: btn.dataset.pubPlan || 'free',
          role: btn.dataset.pubRole || 'user'
        });
      });
    });

    // Reaction picker (tap Like to toggle, hover or long-press for multi-emoji tray)
    box.querySelectorAll('[data-react-wrap]').forEach(wrap => {
      const postId = wrap.dataset.reactWrap;
      const likeBtn = wrap.querySelector('[data-like-btn]');
      let holdTimer = null;
      let held = false;

      const openTray = () => {
        document.querySelectorAll('.react-wrap.is-open').forEach(w => { if (w !== wrap) w.classList.remove('is-open'); });
        wrap.classList.add('is-open');
      };

      likeBtn.addEventListener('touchstart', () => {
        held = false;
        holdTimer = setTimeout(() => { held = true; openTray(); }, 340);
      }, { passive: true });
      likeBtn.addEventListener('touchend', () => {
        if (holdTimer) clearTimeout(holdTimer);
      });
      likeBtn.addEventListener('touchmove', () => {
        if (holdTimer) clearTimeout(holdTimer);
      }, { passive: true });
      likeBtn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openTray();
      });
      likeBtn.addEventListener('click', (e) => {
        if (held) { e.preventDefault(); held = false; return; }
        handleReaction(postId, myReactions[postId] || 'like');
      });

      wrap.querySelectorAll('[data-pick-react]').forEach(pickBtn => {
        pickBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          wrap.classList.remove('is-open');
          handleReaction(postId, pickBtn.dataset.pickReact);
        });
      });
    });

    // Comments toggle
    box.querySelectorAll('[data-toggle-comments]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.toggleComments;
        if (openComments.has(pid)) {
          openComments.delete(pid);
          renderPostsFeed();
          return;
        }
        openComments.add(pid);
        renderPostsFeed();
        if (fb().fetchComments) {
          try {
            const list = await fb().fetchComments(pid);
            commentsCache[pid] = list;
            if (fb().fetchPublicProfilesMap && list.length) {
              const cUids = list.map(c => c.authorUid).filter(Boolean);
              Object.assign(authorProfileMap, await fb().fetchPublicProfilesMap(cUids));
            }
          } catch (_) {}
          renderPostsFeed();
        }
      });
    });

    // Comment submit (with moderation filter + 200 char limit)
    box.querySelectorAll('[data-comment-form]').forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pid = form.dataset.commentForm;
        const input = form.querySelector('input');
        const text = (input?.value || '').trim();
        if (!text) return;
        if (text.length > 200) {
          showToast('Comments are limited to 200 characters.', 'warn');
          return;
        }
        const mod = moderateContent(text);
        if (!mod.ok) {
          showToast(mod.reason, 'error');
          return;
        }
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        try {
          const added = await fb().addComment(pid, text);
          if (!commentsCache[pid]) commentsCache[pid] = [];
          commentsCache[pid].push(added);
          const p = postsList.find(x => x.id === pid);
          if (p) p.commentCount = Number(p.commentCount || 0) + 1;
          showToast('Comment posted!', 'ok');
          renderPostsFeed();
        } catch (err) {
          showToast(safeErr(err, 'community.comment.create', 'err.commentCreate'), 'error');
          if (btn) btn.disabled = false;
        }
      });
    });

    // Delete comment
    box.querySelectorAll('[data-del-comment]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.delComment;
        const pid = btn.dataset.postId;
        try {
          await fb().deleteComment(pid, cid);
          commentsCache[pid] = (commentsCache[pid] || []).filter(c => c.id !== cid);
          const p = postsList.find(x => x.id === pid);
          if (p) p.commentCount = Math.max(0, Number(p.commentCount || 0) - 1);
          showToast('Comment deleted.', 'info');
          renderPostsFeed();
        } catch (err) {
          showToast(safeErr(err, 'community.comment.delete', 'err.deleteItem'), 'error');
        }
      });
    });

    // Delete post
    box.querySelectorAll('[data-del-post]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.delPost;
        try {
          await fb().deletePost(pid);
          postsList = postsList.filter(p => p.id !== pid);
          showToast('Post deleted.', 'info');
          renderPostsFeed();
        } catch (err) {
          showToast(safeErr(err, 'community.post.delete', 'err.deleteItem'), 'error');
        }
      });
    });

    // Report post
    box.querySelectorAll('[data-report-post]').forEach(btn => {
      btn.addEventListener('click', () => {
        const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
        if (!me) {
          showToast('Please sign in to report a post.', 'warn');
          if (typeof window.__dimagRushOpenAuth === 'function') window.__dimagRushOpenAuth();
          return;
        }
        reportingPostId = btn.dataset.reportPost;
        document.getElementById('reportModal')?.classList.remove('hidden');
      });
    });
  }

  async function handleReaction(postId, reactionType) {
    const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
    if (!me) {
      showToast('Sign in to react to study posts!', 'warn');
      if (typeof window.__dimagRushOpenAuth === 'function') window.__dimagRushOpenAuth();
      return;
    }
    try {
      const res = await fb().setPostReaction(postId, reactionType);
      myReactions[postId] = res.nextReaction;
      const post = postsList.find(p => p.id === postId);
      if (post) post.reactionCounts = res.reactionCounts;
      renderPostsFeed();
    } catch (err) {
      showToast(safeErr(err, 'community.reaction', 'err.reaction'), 'error');
    }
  }

  async function loadCommunityFeed(force = false) {
    renderComposerAuthState();
    const box = document.getElementById('commFeedList');
    const api = fb();
    if (!api.isAvailable || (!api.fetchPostsPage && !api.fetchPosts)) {
      postsHasMore = false;
      renderPostsFeed();
      return;
    }
    if (!force && postsList.length > 0) {
      renderPostsFeed();
      return;
    }
    postsCursor = null;
    postsHasMore = false;
    loadingMorePosts = false;
    const moreWrap = document.getElementById('commLoadMoreWrap');
    if (moreWrap) moreWrap.classList.add('hidden');
    if (box && ui()?.renderState) {
      ui().renderState(box, 'loading', {
        variant: 'card',
        count: 3,
        message: tr('hub.feedLoading', 'Loading community posts...')
      });
    } else {
      renderFeedSkeleton(3);
    }
    try {
      let batch = [];
      if (api.fetchPostsPage) {
        const res = await api.fetchPostsPage(POSTS_PAGE_SIZE, null);
        batch = res.posts || [];
        postsCursor = res.lastDoc || null;
        postsHasMore = !!res.hasMore;
      } else {
        batch = await api.fetchPosts(POSTS_PAGE_SIZE);
        postsHasMore = false;
      }
      postsList = batch;
      if (api.fetchPublicProfilesMap && batch.length) {
        const uids = batch.map(p => p.authorUid).filter(Boolean);
        Object.assign(authorProfileMap, await api.fetchPublicProfilesMap(uids));
      }
      if (api.getCurrentUser && api.getCurrentUser() && api.fetchMyReaction) {
        await Promise.all(batch.map(async p => {
          myReactions[p.id] = await api.fetchMyReaction(p.id);
        }));
      }
      renderPostsFeed();
    } catch (err) {
      if (box && ui()?.renderState) {
        ui().renderState(box, 'error', {
          title: tr('hub.feedError', 'Could not load Community feed'),
          error: err,
          context: 'community.feed',
          fallbackKey: 'err.loadCommunity',
          onRetry: () => loadCommunityFeed(true)
        });
      }
    }
  }

  async function loadMoreCommunityPosts() {
    if (loadingMorePosts || !postsHasMore || !postsCursor) return;
    const api = fb();
    if (!api.isAvailable || !api.fetchPostsPage) return;
    loadingMorePosts = true;
    const moreBtn = document.getElementById('commLoadMoreBtn');
    if (moreBtn) {
      moreBtn.disabled = true;
      moreBtn.textContent = 'Loading more posts...';
    }
    try {
      const res = await api.fetchPostsPage(POSTS_PAGE_SIZE, postsCursor);
      const existingIds = new Set(postsList.map(p => p.id));
      const fresh = (res.posts || []).filter(p => !existingIds.has(p.id));
      postsCursor = res.lastDoc || null;
      postsHasMore = !!res.hasMore;
      postsList = postsList.concat(fresh);
      if (api.fetchPublicProfilesMap && fresh.length) {
        const uids = fresh.map(p => p.authorUid).filter(Boolean);
        Object.assign(authorProfileMap, await api.fetchPublicProfilesMap(uids));
      }
      if (api.getCurrentUser && api.getCurrentUser() && api.fetchMyReaction && fresh.length) {
        await Promise.all(fresh.map(async p => {
          myReactions[p.id] = await api.fetchMyReaction(p.id);
        }));
      }
      loadingMorePosts = false;
      renderPostsFeed();
    } catch (err) {
      loadingMorePosts = false;
      if (moreBtn) {
        moreBtn.disabled = false;
        moreBtn.textContent = 'Load More Posts';
      }
      showToast('Could not load more posts. Please try again.', 'error');
    }
  }

  /* --------------------------------------------------------------------------
     C. PUBLIC PROFILE MODAL (STRICTLY PUBLIC FIELDS ONLY!)
     Never shows Mobile, Email, DOB, Class, Exam, School/Coaching!
     -------------------------------------------------------------------------- */
  async function openPublicProfile(uid, fallback = {}) {
    const modal = document.getElementById('publicProfileModal');
    if (!modal) return;

    const fill = (data) => {
      const name = data?.displayName || fallback.displayName || 'Learner';
      const user = data?.username || fallback.username || '';
      const photo = data?.photoURL || fallback.photoURL || '';
      const totalXP = Math.max(0, Number(data?.totalXP ?? fallback.totalXP ?? 0));
      const streak = fb().getEffectiveStreak ? fb().getEffectiveStreak(data) : Number(data?.streak ?? fallback.streak ?? 0);
      const tApi = tierApi();
      const tier = tApi.getTier({
        role: data?.role ?? fallback.role ?? 'user',
        plan: data?.plan ?? fallback.plan ?? 'free'
      });
      const ringCls = tApi.avatarRingClass(tier);
      const cardCls = tApi.cardClass(tier);

      const card = document.getElementById('pubProfCard');
      if (card) {
        card.className = `modal-panel is-sm ${cardCls}`.trim();
      }
      const avBox = document.getElementById('pubProfAvatar');
      if (avBox) {
        const cls = `pub-prof-avatar ${ringCls}`.trim();
        avBox.outerHTML = avatarHtml(photo, name, cls).replace(`class="${cls}"`, `id="pubProfAvatar" class="${cls}"`);
      }
      const nameEl = document.getElementById('pubProfName');
      if (nameEl) {
        const badge = tApi.badgeHtml(tier, { full: true });
        nameEl.innerHTML = badge
          ? `<span class="tier-name-wrap" style="justify-content:center;"><span>${esc(name)}</span>${badge}</span>`
          : esc(name);
      }
      document.getElementById('pubProfUser').textContent = user ? `@${user}` : 'DimagRush Learner';
      document.getElementById('pubProfXP').textContent = totalXP.toLocaleString();
      document.getElementById('pubProfStreak').textContent = `${streak} ${streak === 1 ? 'day' : 'days'}`;
    };

    fill(fallback);
    modal.classList.remove('hidden');

    if (fb().isAvailable && fb().loadPublicProfile && uid) {
      const fresh = await fb().loadPublicProfile(uid);
      if (fresh) {
        authorProfileMap[uid] = fresh;
        fill(fresh);
      }
    }
  }
  window.DimagRushOpenPublicProfile = openPublicProfile;

  /* --------------------------------------------------------------------------
     D. OWNER PROFILE EDITOR MODAL (Public + Private Sections)
     -------------------------------------------------------------------------- */
  function clearDpPending() {
    if (pendingDpPreviewUrl) URL.revokeObjectURL(pendingDpPreviewUrl);
    pendingDpFile = null;
    pendingDpPreviewUrl = '';
    const fi = document.getElementById('editDpInput');
    if (fi) fi.value = '';
  }

  async function openEditProfileModal() {
    const api = fb();
    const user = api.getCurrentUser ? api.getCurrentUser() : null;
    if (!user) {
      showToast('Sign in to customize your profile, username & DP.', 'warn');
      if (typeof window.__dimagRushOpenAuth === 'function') window.__dimagRushOpenAuth();
      return;
    }

    clearDpPending();
    const pub = (await api.loadPublicProfile?.(user.uid)) || api.getCachedPublicProfile?.() || {};
    const priv = (await api.loadOwnPrivateProfile?.()) || api.getCachedPrivateProfile?.() || {};

    const name = pub.displayName || user.displayName || '';
    const username = pub.username || '';
    const photo = pub.photoURL || user.photoURL || '';

    const avEl = document.getElementById('editDpPreview');
    if (avEl) {
      avEl.outerHTML = avatarHtml(photo, name || 'L', 'edit-dp-preview').replace('class="edit-dp-preview"', 'id="editDpPreview" class="edit-dp-preview"');
    }
    document.getElementById('editFullName').value = name;
    document.getElementById('editUsername').value = username;
    document.getElementById('editUsernameStatus').textContent = username ? `Current: @${username}` : '3–20 lowercase letters, numbers or _';
    document.getElementById('editUsernameStatus').className = 'field-hint';

    document.getElementById('editMobile').value = priv.mobile || '';
    document.getElementById('editEmail').value = priv.email || user.email || '';
    document.getElementById('editDob').value = priv.dob || '';
    document.getElementById('editClassGrade').value = priv.classGrade || '';
    document.getElementById('editTargetExam').value = priv.targetExam || '';
    document.getElementById('editSchool').value = priv.schoolCoaching || '';
    document.getElementById('editBio').value = priv.bio || '';

    document.getElementById('editProfileMsg').classList.add('hidden');
    document.getElementById('editProfileModal').classList.remove('hidden');
  }
  window.DimagRushOpenEditProfile = openEditProfileModal;

  /* --------------------------------------------------------------------------
     Wire Up DOM Events Once Loaded
     -------------------------------------------------------------------------- */
  function init() {
    // Close reaction pickers when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.react-wrap')) {
        document.querySelectorAll('.react-wrap.is-open').forEach(w => w.classList.remove('is-open'));
      }
    });

    // Hub sub-tabs
    document.querySelectorAll('[data-hubtab]').forEach(btn => {
      btn.addEventListener('click', () => setHubTab(btn.dataset.hubtab));
    });

    // Leaderboard sub-tabs (Daily / Weekly / Monthly)
    document.querySelectorAll('[data-lb-bucket]').forEach(btn => {
      btn.addEventListener('click', () => loadLeaderboard(btn.dataset.lbBucket));
    });
    document.getElementById('lbRefreshBtn')?.addEventListener('click', () => loadLeaderboard(activeLbBucket, true));
    document.getElementById('commRefreshBtn')?.addEventListener('click', () => loadCommunityFeed(true));
    document.getElementById('commLoadMoreBtn')?.addEventListener('click', loadMoreCommunityPosts);

    // Community auth gate button
    document.getElementById('commSignInBtn')?.addEventListener('click', () => {
      if (typeof window.__dimagRushOpenAuth === 'function') window.__dimagRushOpenAuth();
    });

    // Post char counter
    document.getElementById('postTextInput')?.addEventListener('input', updateComposerCharCount);

    // Post image picker (Strictly NO video, JPG/PNG/WebP max 5 MB, auto-compressed < 300 KB)
    document.getElementById('postImageInput')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const check = fb().validateImageFile ? fb().validateImageFile(file) : { ok: true };
      if (!check.ok) {
        showToast(check.error, 'error');
        e.target.value = '';
        return;
      }
      clearPostImage();
      pendingPostImageFile = file;
      pendingPostPreviewUrl = URL.createObjectURL(file);
      const prevImg = document.getElementById('postImgPreview');
      if (prevImg) prevImg.src = pendingPostPreviewUrl;
      const sizeStr = file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.round(file.size / 1024)} KB`;
      const meta = document.getElementById('postImgMeta');
      if (meta) meta.textContent = `${file.name} (${sizeStr}) · auto-compressed on post`;
      document.getElementById('postImgPreviewWrap')?.classList.remove('hidden');
    });
    document.getElementById('removePostImgBtn')?.addEventListener('click', clearPostImage);

    // Post submit
    document.getElementById('commComposerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('postTextInput');
      const text = (input?.value || '').trim();
      if (!text) {
        showToast('Write something to share with the community.', 'warn');
        return;
      }
      if (text.length > 300) {
        showToast('Post text must be 300 characters or fewer.', 'warn');
        return;
      }
      const mod = moderateContent(text);
      if (!mod.ok) {
        showToast(mod.reason, 'error');
        return;
      }
      const btn = document.getElementById('publishPostBtn');
      const prevTxt = btn.textContent;
      btn.disabled = true;
      btn.textContent = pendingPostImageFile ? 'Compressing & Posting...' : 'Posting...';
      try {
        const created = await fb().createPost({ text, imageFile: pendingPostImageFile });
        postsList.unshift(created);
        if (input) input.value = '';
        updateComposerCharCount();
        clearPostImage();
        showToast('Post published to Community!', 'ok');
        renderPostsFeed();
      } catch (err) {
        showToast(err?.message || 'Could not publish post.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = prevTxt;
      }
    });

    // Public Profile & Edit Profile Modals
    document.getElementById('closePubProfBtn')?.addEventListener('click', () => {
      document.getElementById('publicProfileModal')?.classList.add('hidden');
    });
    document.getElementById('openEditProfileBtn')?.addEventListener('click', openEditProfileModal);
    document.getElementById('viewMyPublicBtn')?.addEventListener('click', () => {
      const me = fb().getCurrentUser ? fb().getCurrentUser() : null;
      if (!me) {
        showToast('Sign in to preview your public profile.', 'warn');
        return;
      }
      const pub = fb().getCachedPublicProfile?.() || {};
      const save = typeof window.__getDimagRushSave === 'function' ? window.__getDimagRushSave() : {};
      openPublicProfile(me.uid, {
        uid: me.uid,
        displayName: pub.displayName || me.displayName || 'Learner',
        username: pub.username || '',
        photoURL: pub.photoURL || me.photoURL || '',
        totalXP: save?.totalXP ?? save?.xp ?? 0,
        streak: save?.dailyStreak || 0
      });
    });
    document.getElementById('closeEditProfileBtn')?.addEventListener('click', () => {
      document.getElementById('editProfileModal')?.classList.add('hidden');
    });

    // Edit DP picker
    document.getElementById('editDpInput')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const check = fb().validateImageFile ? fb().validateImageFile(file) : { ok: true };
      if (!check.ok) {
        showToast(check.error, 'error');
        e.target.value = '';
        return;
      }
      clearDpPending();
      pendingDpFile = file;
      pendingDpPreviewUrl = URL.createObjectURL(file);
      const pv = document.getElementById('editDpPreview');
      if (pv) pv.innerHTML = `<img src="${esc(pendingDpPreviewUrl)}" alt="New profile picture" />`;
    });

    // Live username uniqueness check
    document.getElementById('editUsername')?.addEventListener('input', (e) => {
      const st = document.getElementById('editUsernameStatus');
      const val = fb().sanitizeUsername ? fb().sanitizeUsername(e.target.value) : e.target.value;
      if (e.target.value !== val) e.target.value = val;
      if (usernameCheckTimer) clearTimeout(usernameCheckTimer);
      if (!val || val.length < 3) {
        st.textContent = 'Use 3–20 lowercase letters, numbers, or underscores.';
        st.className = 'field-hint';
        return;
      }
      st.textContent = 'Checking availability...';
      st.className = 'field-hint';
      usernameCheckTimer = setTimeout(async () => {
        if (!fb().checkUsernameAvailable) return;
        const res = await fb().checkUsernameAvailable(val);
        if (res.available) {
          st.textContent = res.ownedByMe ? `✓ @${res.username} is your current username` : `✓ @${res.username} is available`;
          st.className = 'field-hint is-ok';
        } else {
          st.textContent = `✕ ${res.reason}`;
          st.className = 'field-hint is-err';
        }
      }, 380);
    });

    // Save Profile form
    document.getElementById('editProfileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('editProfileMsg');
      const btn = document.getElementById('saveProfileBtn');
      const displayName = document.getElementById('editFullName').value.trim();
      const username = document.getElementById('editUsername').value.trim();

      const modName = moderateContent(displayName);
      if (!modName.ok) {
        msgEl.className = 'auth-msg is-err';
        msgEl.textContent = 'Please use an appropriate display name.';
        return;
      }

      btn.disabled = true;
      btn.textContent = pendingDpFile ? 'Compressing & Saving...' : 'Saving...';
      msgEl.classList.add('hidden');
      try {
        await fb().saveFullProfile({
          avatarFile: pendingDpFile,
          publicData: { displayName, username },
          privateData: {
            mobile: document.getElementById('editMobile').value.trim(),
            email: document.getElementById('editEmail').value.trim(),
            dob: document.getElementById('editDob').value.trim(),
            classGrade: document.getElementById('editClassGrade').value.trim(),
            targetExam: document.getElementById('editTargetExam').value.trim(),
            schoolCoaching: document.getElementById('editSchool').value.trim(),
            bio: document.getElementById('editBio').value.trim()
          }
        });
        clearDpPending();
        showToast('Profile saved! Private details remain hidden from others.', 'ok');
        document.getElementById('editProfileModal')?.classList.add('hidden');
        if (typeof window.__dimagRushRefreshHdr === 'function') window.__dimagRushRefreshHdr();
        lbCache = {};
        if (activeHubTab === 'leaderboard') loadLeaderboard(activeLbBucket, true);
      } catch (err) {
        msgEl.className = 'auth-msg is-err';
        msgEl.textContent = safeErr(err, 'profile.save', 'err.saveProfile');
        msgEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save Profile';
      }
    });

    // Report Modal
    document.getElementById('closeReportBtn')?.addEventListener('click', () => {
      reportingPostId = null;
      document.getElementById('reportModal')?.classList.add('hidden');
    });
    document.getElementById('reportForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!reportingPostId) return;
      const reason = document.querySelector('input[name="reportReason"]:checked')?.value || 'Inappropriate content';
      const btn = document.getElementById('submitReportBtn');
      btn.disabled = true;
      try {
        await fb().reportPost(reportingPostId, reason);
        showToast('Post reported. Thanks for keeping DimagRush safe!', 'ok');
        document.getElementById('reportModal')?.classList.add('hidden');
        reportingPostId = null;
      } catch (err) {
        showToast(safeErr(err, 'community.report', 'err.report'), 'error');
      } finally {
        btn.disabled = false;
      }
    });

    // Close modals on backdrop click
    ['publicProfileModal', 'editProfileModal', 'reportModal'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', (e) => {
        if (e.target.id === id) e.target.classList.add('hidden');
      });
    });

    // Escape key closes new modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['publicProfileModal', 'editProfileModal', 'reportModal'].forEach(id => {
          document.getElementById(id)?.classList.add('hidden');
        });
      }
    });

    // Home sidebar quick shortcut buttons
    document.getElementById('deskOpenHubBtn')?.addEventListener('click', () => window.DimagRushOpenHub('leaderboard'));
    document.getElementById('deskOpenCommBtn')?.addEventListener('click', () => window.DimagRushOpenHub('community'));

    if (window.DimagRushI18n && window.DimagRushI18n.onChange) {
      window.DimagRushI18n.onChange(() => {
        renderMyXpSummary();
        if (lbCache[activeLbBucket]) renderLeaderboardRows(lbCache[activeLbBucket].rows, activeLbBucket);
        const resetNote = document.getElementById('lbResetNote');
        if (resetNote) {
          resetNote.textContent = activeLbBucket === 'daily'
            ? tr('hub.resetDaily', 'Resets daily at midnight · Outdated scores show as 0 XP')
            : activeLbBucket === 'weekly'
              ? tr('hub.resetWeekly', 'Resets every Monday (ISO Week) · Lifetime Total XP unaffected')
              : tr('hub.resetMonthly', 'Resets on the 1st of every month · Lifetime Total XP unaffected');
        }
        renderPostsFeed();
      });
    }
  }

  window.__dimagRushOnHubShown = () => {
    renderMyXpSummary();
    renderComposerAuthState();
    if (activeHubTab === 'leaderboard') loadLeaderboard(activeLbBucket);
    else loadCommunityFeed();
  };
  window.__dimagRushOnAuthChanged = () => {
    renderMyXpSummary();
    renderComposerAuthState();
    lbCache = {};
    myReactions = {};
    postsCursor = null;
    postsHasMore = false;
    loadingMorePosts = false;
    if (activeHubTab === 'leaderboard' && !document.getElementById('hubView')?.classList.contains('hidden')) {
      loadLeaderboard(activeLbBucket, true);
    } else if (!document.getElementById('hubView')?.classList.contains('hidden')) {
      loadCommunityFeed(true);
    } else {
      postsList = [];
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
