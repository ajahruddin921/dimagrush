/* ============================================================================
   DimagRush — Secure Super Admin Dashboard & Global Announcement Banner
   Strictly gated to sole Super Admin (ajjubhaibhonu@gmail.com) in BOTH UI
   and database-level Firestore Security Rules.
   ============================================================================ */
(() => {
  'use strict';

  const fb = () => window.DimagRushFirebase || { isAvailable: false, isAdminUser: () => false };
  const toast = (m, t = 'info') => window.DimagRushToast ? window.DimagRushToast(m, t) : console.log(m);
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const ui = () => window.DimagRushUI || null;
  const tr = (key, fallback, vars) => (window.DimagRushI18n && window.DimagRushI18n.t)
    ? window.DimagRushI18n.t(key, vars, fallback)
    : fallback;

  let adminUsers = [];
  let adminReported = [];
  let adminUpgradeReqs = [];
  let adminTab = 'users'; // 'users' | 'upgrades' | 'moderation' | 'announce'
  let expandedPostDetails = new Set();
  let detailsCache = {};

  function formatShortDate(val) {
    if (!val) return '';
    const d = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(d.getTime())) return '';
    try { return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (_) { return d.toISOString().slice(0, 10); }
  }

  function isCurrentAdmin() {
    const api = fb();
    const u = api.getCurrentUser ? api.getCurrentUser() : null;
    return !!(api.isAdminUser && api.isAdminUser(u));
  }

  /* --------------------------------------------------------------------------
     Official Admin Notice Card (Inside main area, right below top header)
     Dismissal is remembered per announcement key so new notices reappear.
     -------------------------------------------------------------------------- */
  const DISMISSED_NOTICE_KEY = 'dimagrush_dismissed_notice';

  function getNoticeKey(ann) {
    if (!ann || !ann.text) return '';
    const ts = ann.updatedAt
      ? (ann.updatedAt instanceof Date ? ann.updatedAt.getTime() : new Date(ann.updatedAt).getTime())
      : 0;
    const safeTs = Number.isFinite(ts) ? ts : 0;
    return `${ann.type || 'brand'}|${safeTs}|${String(ann.text).trim()}`;
  }

  function formatNoticeDate(val) {
    if (!val) return '';
    const d = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function isNoticeDismissed(key) {
    if (!key) return false;
    try { return localStorage.getItem(DISMISSED_NOTICE_KEY) === key; }
    catch (_) { return false; }
  }

  function syncSlot() {
    if (typeof window.__dimagRushSyncSlot === 'function') {
      window.__dimagRushSyncSlot();
      return;
    }
    const slot = document.getElementById('announcementSlot');
    if (!slot) return;
    const anyVisible = ['inAppBrowserBanner', 'globalAnnouncementBar', 'guestTriesBar', 'reminderPromptCard']
      .some((id) => {
        const node = document.getElementById(id);
        return node && !node.classList.contains('hidden');
      });
    slot.classList.toggle('is-empty', !anyVisible);
  }

  function renderAnnouncementBanner(ann, opts = {}) {
    const el = document.getElementById('globalAnnouncementBar');
    if (!el) return;
    if (!ann || !ann.active || !String(ann.text || '').trim()) {
      el.classList.add('hidden');
      el.innerHTML = '';
      syncSlot();
      return;
    }

    const key = getNoticeKey(ann);
    if (!opts.forceShow && isNoticeDismissed(key)) {
      el.classList.add('hidden');
      el.innerHTML = '';
      syncSlot();
      return;
    }

    const cls = ann.type === 'warn' ? 'is-warn' : ann.type === 'info' ? 'is-info' : 'is-brand';
    const typeLabel = ann.type === 'warn' ? 'Important Update' : ann.type === 'info' ? 'Announcement' : 'Official Notice';
    const dateStr = formatNoticeDate(ann.updatedAt);

    el.className = `official-notice-card ${cls}`;
    el.innerHTML = `
      <div class="notice-head">
        <div class="notice-badges">
          <span class="notice-pill">📢 ${esc(typeLabel)} · Admin</span>
          ${dateStr ? `<span class="notice-date">${esc(dateStr)}</span>` : ''}
        </div>
        <button type="button" id="dismissAnnBtn" class="notice-close" aria-label="Dismiss official notice" title="Dismiss notice">×</button>
      </div>
      <div class="notice-body">${esc(ann.text)}</div>
    `;
    syncSlot();

    el.querySelector('#dismissAnnBtn')?.addEventListener('click', () => {
      try { localStorage.setItem(DISMISSED_NOTICE_KEY, key); } catch (_) {}
      el.classList.add('hidden');
      syncSlot();
    });
  }

  async function loadGlobalAnnouncement() {
    if (!fb().fetchAnnouncement) return;
    try {
      const ann = await fb().fetchAnnouncement();
      renderAnnouncementBanner(ann);
      if (ann && isCurrentAdmin()) {
        const inp = document.getElementById('adminAnnText');
        const typ = document.getElementById('adminAnnType');
        if (inp) inp.value = ann.text || '';
        if (typ) typ.value = ann.type || 'brand';
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     Visibility Gating (Completely HIDDEN from non-admin users!)
     -------------------------------------------------------------------------- */
  function syncAdminVisibility() {
    const ok = isCurrentAdmin();
    ['adminDeskNavBtn', 'adminMobNavBtn', 'adminProfileCard'].forEach(id => {
      document.getElementById(id)?.classList.toggle('hidden', !ok);
    });
    const adminView = document.getElementById('adminView');
    if (!ok && adminView && !adminView.classList.contains('hidden')) {
      if (typeof window.__dimagRushShowView === 'function') window.__dimagRushShowView('home');
    }
  }

  function setAdminSubTab(tab) {
    adminTab = tab;
    document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.toggle('active', b.dataset.adminTab === tab));
    document.getElementById('adminUsersPane')?.classList.toggle('hidden', tab !== 'users');
    document.getElementById('adminUpgradesPane')?.classList.toggle('hidden', tab !== 'upgrades');
    document.getElementById('adminModPane')?.classList.toggle('hidden', tab !== 'moderation');
    document.getElementById('adminAnnPane')?.classList.toggle('hidden', tab !== 'announce');
  }

  /* --------------------------------------------------------------------------
     Render Admin Dashboard
     -------------------------------------------------------------------------- */
  function renderUsersList() {
    const box = document.getElementById('adminUsersList');
    if (!box) return;
    const q = String(document.getElementById('adminUserSearch')?.value || '').trim().toLowerCase();
    const filtered = !q ? adminUsers : adminUsers.filter(u =>
      String(u.displayName || '').toLowerCase().includes(q) ||
      String(u.username || '').toLowerCase().includes(q) ||
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.uid || '').toLowerCase().includes(q)
    );

    if (!filtered.length) {
      if (ui()?.renderState) {
        ui().renderState(box, 'empty', { icon: 'i-users', title: tr('adm.noUsers', 'No matching users'), message: '' });
      } else {
        box.innerHTML = `<div class="empty-state"><div class="empty-title">${esc(tr('adm.noUsers', 'No matching users'))}</div></div>`;
      }
      return;
    }
    if (ui()?.renderState) ui().renderState(box, 'success');

    box.innerHTML = filtered.map(u => {
      const init = (String(u.displayName || 'L').charAt(0) || 'L').toUpperCase();
      const av = (u.photoURL && (/^https:\/\//i.test(u.photoURL) || /^data:image\/(jpeg|png|webp);base64,/i.test(u.photoURL)))
        ? `<img src="${esc(u.photoURL)}" alt="${esc(u.displayName)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" />`
        : esc(init);
      const aiTxt = u.unlimited
        ? '<strong>∞ Unlimited</strong>'
        : `<strong>${u.aiUsed}/${u.aiLimit}</strong>${u.aiPeriod === 'month' ? ' this mo' : ' today'}`;
      const expStr = (u.isPro && !u.unlimited && u.planExpiresAt) ? ` · Exp: ${formatShortDate(u.planExpiresAt)}` : '';
      const selVal = u.isPro && ['monthly', 'quarterly', 'halfyearly', 'yearly'].includes(u.planTier)
        ? u.planTier
        : (u.plan === 'premium' ? 'yearly' : u.plan === 'pro' ? 'monthly' : 'free');
      return `<div class="admin-user-row ${u.banned ? 'is-banned' : ''}">
        <div class="admin-user-head">
          <div class="lb-avatar">${av}</div>
          <div class="admin-user-info">
            <div class="lb-name">${esc(u.displayName)} ${u.banned ? '<span class="banned-tag">Banned</span>' : ''} ${u.isAdmin ? '<span class="tier-pill tier-admin is-compact">Admin</span>' : (u.isPro ? '<span class="tier-pill tier-pro is-compact">👑 Pro</span>' : '')}</div>
            <div class="lb-username">${u.username ? '@' + esc(u.username) + ' · ' : ''}${esc(u.email || u.uid.slice(0, 10))}</div>
            <div class="admin-user-meta tabular">XP: ${u.totalXP.toLocaleString()} · 🔥${u.streak} · AI: ${aiTxt}${esc(expStr)}</div>
          </div>
        </div>
        <div class="admin-user-actions">
          <select class="admin-plan-select" data-plan-uid="${esc(u.uid)}" aria-label="Plan for ${esc(u.displayName)}" ${u.isAdmin ? 'disabled' : ''}>
            <option value="free" ${selVal === 'free' ? 'selected' : ''}>Free (5/d)</option>
            <option value="monthly" ${selVal === 'monthly' ? 'selected' : ''}>1M Pro ₹49 (150/mo)</option>
            <option value="quarterly" ${selVal === 'quarterly' ? 'selected' : ''}>3M Pro ₹99 (150/mo)</option>
            <option value="halfyearly" ${selVal === 'halfyearly' ? 'selected' : ''}>6M Pro ₹149 (250/mo)</option>
            <option value="yearly" ${selVal === 'yearly' ? 'selected' : ''}>1Y Pro ₹249 (500/mo)</option>
          </select>
          <button type="button" class="btn btn-outline btn-sm" data-reset-ai="${esc(u.uid)}">Reset AI</button>
          ${u.isAdmin ? '' : `<button type="button" class="btn btn-sm ${u.banned ? 'btn-primary' : 'btn-danger-soft'}" data-ban-uid="${esc(u.uid)}" data-ban-next="${u.banned ? '0' : '1'}">${u.banned ? 'Unban' : 'Ban'}</button>`}
        </div>
      </div>`;
    }).join('');

    box.querySelectorAll('[data-plan-uid]').forEach(sel => {
      sel.addEventListener('change', async () => {
        const uid = sel.dataset.planUid;
        const val = sel.value;
        sel.disabled = true;
        try {
          const res = await fb().adminUpdateUserPlan(uid, val);
          const u = adminUsers.find(x => x.uid === uid);
          if (u && res) {
            u.plan = res.plan;
            u.planTier = res.planTier;
            u.isPro = res.plan !== 'free';
            u.monthlyAiLimit = res.monthlyAiLimit || 0;
            u.planExpiresAt = res.planExpiresAt ? Date.parse(res.planExpiresAt) : 0;
            u.aiLimit = u.isPro ? res.monthlyAiLimit : 5;
            u.aiPeriod = u.isPro ? 'month' : 'day';
            u.aiUsed = 0;
          }
          const planName = fb().PRO_PLANS?.[val]?.label || val.toUpperCase();
          toast(`Activated ${planName}!`, 'ok');
          renderUsersList();
        } catch (err) {
          toast(err?.message || 'Could not update plan.', 'error');
          sel.disabled = false;
        }
      });
    });

    box.querySelectorAll('[data-reset-ai]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const uid = btn.dataset.resetAi;
        btn.disabled = true;
        try {
          await fb().adminResetUserAiCredits(uid);
          const u = adminUsers.find(x => x.uid === uid);
          if (u) u.aiUsed = 0;
          toast('Daily AI credits reset to 0!', 'ok');
          renderUsersList();
        } catch (err) {
          toast(err?.message || 'Could not reset AI credits.', 'error');
          btn.disabled = false;
        }
      });
    });

    box.querySelectorAll('[data-ban-uid]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const uid = btn.dataset.banUid;
        const nextBan = btn.dataset.banNext === '1';
        btn.disabled = true;
        try {
          await fb().adminSetUserBanned(uid, nextBan);
          const u = adminUsers.find(x => x.uid === uid);
          if (u) u.banned = nextBan;
          toast(nextBan ? 'Account suspended.' : 'Account restored.', nextBan ? 'warn' : 'ok');
          renderUsersList();
        } catch (err) {
          toast(err?.message || 'Could not update status.', 'error');
          btn.disabled = false;
        }
      });
    });
  }

  function renderModerationQueue() {
    const box = document.getElementById('adminModList');
    if (!box) return;
    if (!adminReported.length) {
      if (ui()?.renderState) {
        ui().renderState(box, 'empty', {
          icon: 'i-shield',
          title: tr('adm.modClear', 'Moderation queue is clear'),
          message: tr('adm.modClearSub', 'No reported community posts need review right now.')
        });
      } else {
        box.innerHTML = `<div class="empty-state"><div class="empty-title">${esc(tr('adm.modClear', 'Moderation queue is clear'))}</div><div class="empty-sub">${esc(tr('adm.modClearSub', 'No reported community posts need review right now.'))}</div></div>`;
      }
      return;
    }
    if (ui()?.renderState) ui().renderState(box, 'success');

    box.innerHTML = adminReported.map(p => {
      const open = expandedPostDetails.has(p.id);
      const det = detailsCache[p.id];
      return `<article class="card post-card admin-mod-card">
        <div class="post-head">
          <div>
            <div class="post-author-name">${esc(p.authorName || 'Learner')} ${p.authorUsername ? '<span class="profile-handle">@' + esc(p.authorUsername) + '</span>' : ''}</div>
            <div class="post-author-sub">${p.reportCount} report${p.reportCount === 1 ? '' : 's'} · ${p.commentCount} comment${p.commentCount === 1 ? '' : 's'}</div>
          </div>
          <span class="pill-soft is-danger tabular">🚩 ${p.reportCount}</span>
        </div>
        <p class="post-text">${esc(p.text)}</p>
        ${p.imageURL && (/^https:\/\//i.test(p.imageURL) || /^data:image\/(jpeg|png|webp);base64,/i.test(p.imageURL))
          ? `<div class="post-media"><img src="${esc(p.imageURL)}" alt="Reported attachment" loading="lazy" decoding="async" /></div>` : ''}
        <div class="admin-mod-actions">
          <button type="button" class="btn btn-outline btn-sm" data-mod-inspect="${esc(p.id)}">${open ? 'Hide Details' : 'View Reports & Comments'}</button>
          <button type="button" class="btn btn-danger btn-sm" data-mod-del-post="${esc(p.id)}">Delete Post</button>
        </div>
        ${open ? `<div class="admin-details-box">
          ${det && det.errors && det.errors.length ? `<div class="auth-msg is-err" style="margin:0 0 8px;">${det.errors.map(er => `Failed <strong>${esc(er.collection)}</strong> (${esc(er.code)}): ${esc(er.message)}`).join('<br/>')}</div>` : ''}
          <div class="hub-section-label">Report Reasons</div>
          ${!det ? '<div class="field-hint">Loading details...</div>' :
            (det.reports.length ? `<ul class="admin-reason-list">${det.reports.map(r => `<li><strong>${esc(r.reason)}</strong> <span class="field-hint">(by ${esc(String(r.id || '').slice(0, 8))})</span></li>`).join('')}</ul>` : '<div class="field-hint">No report details found.</div>')}
          <div class="hub-section-label" style="margin-top:10px;">Comments (${det ? det.comments.length : '…'})</div>
          ${det && det.comments.length ? det.comments.map(c => `<div class="admin-comment-row">
            <span><strong>${esc(c.authorName || 'User')}:</strong> ${esc(c.text)}</span>
            <button type="button" class="comment-del-btn" data-mod-del-com="${esc(c.id)}" data-post-id="${esc(p.id)}">Delete</button>
          </div>`).join('') : '<div class="field-hint">No comments on this post.</div>'}
        </div>` : ''}
      </article>`;
    }).join('');

    box.querySelectorAll('[data-mod-inspect]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.modInspect;
        if (expandedPostDetails.has(pid)) {
          expandedPostDetails.delete(pid);
          renderModerationQueue();
          return;
        }
        expandedPostDetails.add(pid);
        renderModerationQueue();
        try {
          detailsCache[pid] = await fb().adminFetchPostDetails(pid);
          if (detailsCache[pid].errors?.length) {
            toast(`Failed loading: ${detailsCache[pid].errors.map(e => e.collection).join(', ')}`, 'warn');
          }
        } catch (err) {
          console.error('[Admin] Post detail error:', err);
          detailsCache[pid] = { reports: [], comments: [], errors: [{ collection: `posts/${pid}`, code: err?.code || 'error', message: err?.message || String(err) }] };
        }
        renderModerationQueue();
      });
    });

    box.querySelectorAll('[data-mod-del-post]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.modDelPost;
        btn.disabled = true;
        try {
          await fb().adminDeletePost(pid);
          adminReported = adminReported.filter(x => x.id !== pid);
          document.getElementById('admStatReported').textContent = adminReported.length;
          toast('Reported post deleted.', 'ok');
          renderModerationQueue();
        } catch (err) {
          console.error('[Admin] Delete post failed:', err);
          toast(`Delete failed (${err?.code || 'error'}): ${err?.message || 'Could not delete post.'}`, 'error');
          btn.disabled = false;
        }
      });
    });

    box.querySelectorAll('[data-mod-del-com]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cid = btn.dataset.modDelCom, pid = btn.dataset.postId;
        btn.disabled = true;
        try {
          await fb().adminDeleteComment(pid, cid);
          if (detailsCache[pid]) {
            detailsCache[pid].comments = detailsCache[pid].comments.filter(c => c.id !== cid);
          }
          toast('Comment deleted.', 'ok');
          renderModerationQueue();
        } catch (err) {
          console.error('[Admin] Delete comment failed:', err);
          toast(`Delete failed (${err?.code || 'error'}): ${err?.message || 'Could not delete comment.'}`, 'error');
          btn.disabled = false;
        }
      });
    });
  }

  function renderAdminErrorBanner(errors, extra = '') {
    let el = document.getElementById('adminDiagBanner');
    if (!el) {
      const statsGrid = document.querySelector('#adminView .admin-stats-grid');
      if (!statsGrid) return;
      el = document.createElement('div');
      el.id = 'adminDiagBanner';
      statsGrid.insertAdjacentElement('beforebegin', el);
    }
    if ((!errors || !errors.length) && !extra) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }
    const items = (errors || []).map(e =>
      `<li><strong>${esc(e.collection)}</strong> (<code>${esc(e.code)}</code>): ${esc(e.message)}</li>`
    ).join('');
    el.className = 'auth-msg is-err admin-diag-banner';
    el.innerHTML = `
      <div style="font-weight:800;margin-bottom:4px;">Some Firestore queries failed</div>
      ${items ? `<ul style="margin:0;padding-left:18px;font-weight:500;">${items}</ul>` : ''}
      ${extra ? `<div style="margin-top:6px;font-weight:500;">${esc(extra)}</div>` : ''}
      <div style="margin-top:6px;font-size:0.72rem;opacity:0.9;">Publish the updated <code>firestore.rules</code> in Firebase Console → Firestore Database → Rules.</div>
    `;
  }

  function renderUpgradeRequests() {
    const box = document.getElementById('adminUpgradesList');
    if (!box) return;
    if (!adminUpgradeReqs.length) {
      if (ui()?.renderState) {
        ui().renderState(box, 'empty', {
          icon: 'i-crown',
          title: tr('adm.noUpgrades', 'No upgrade requests yet'),
          message: tr('adm.noUpgradesSub', 'When students submit UPI payment UTRs for Pro plans, they will appear here for 1-click approval.')
        });
      } else {
        box.innerHTML = `<div class="empty-state"><div class="empty-title">${esc(tr('adm.noUpgrades', 'No upgrade requests yet'))}</div><div class="empty-sub">${esc(tr('adm.noUpgradesSub', 'When students submit UPI payment UTRs for Pro plans, they will appear here for 1-click approval.'))}</div></div>`;
      }
      return;
    }
    if (ui()?.renderState) ui().renderState(box, 'success');
    const plans = fb().PRO_PLANS || {};
    box.innerHTML = adminUpgradeReqs.map(r => {
      const meta = plans[r.planTier] || { label: r.planLabel || r.planTier, price: r.amount || 0, days: r.durationDays || 30, monthlyAiLimit: r.monthlyAiLimit || 150 };
      const rawSt = String(r.status || 'pending').toLowerCase();
      const st = ['pending', 'approved', 'rejected'].includes(rawSt) ? rawSt : 'pending';
      const statusPill = st === 'approved'
        ? `<span class="pill-soft" style="color:var(--success);background:var(--success-soft);">Approved</span>`
        : st === 'rejected'
          ? `<span class="pill-soft is-danger">Rejected</span>`
          : `<span class="pill-soft is-amber">Pending</span>`;
      const when = r.createdAt ? formatShortDate(r.createdAt) : '';
      const expNote = r.activatedExpiresAt ? ` · Active till ${formatShortDate(r.activatedExpiresAt)}` : '';

      return `<div class="card admin-req-card is-${st}">
        <div class="admin-req-head">
          <div style="min-width:0;">
            <div class="lb-name">${esc(r.displayName || 'Learner')} ${r.username ? `<span class="profile-handle">@${esc(r.username)}</span>` : ''}</div>
            <div class="admin-req-meta">${esc(r.email || r.uid || '')}${when ? ` · ${esc(when)}` : ''}</div>
          </div>
          ${statusPill}
        </div>
        <div class="admin-req-meta tabular">
          <strong>${esc(meta.label)}</strong> · ₹${esc(r.amount || meta.price)} · ${esc(r.durationDays || meta.days)} days · <strong>${esc(r.monthlyAiLimit || meta.monthlyAiLimit)} AI/mo</strong><br />
          UTR: <code>${esc(r.utr || '—')}</code>${esc(expNote)}
        </div>
        ${st === 'pending' ? `
          <div class="admin-req-actions">
            <button type="button" class="btn btn-gold btn-sm" data-approve-req="${esc(r.id)}" data-req-uid="${esc(r.uid)}" data-req-tier="${esc(r.planTier)}">Approve &amp; Activate Plan</button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-reject-req="${esc(r.id)}">Reject</button>
          </div>
        ` : ''}
      </div>`;
    }).join('');

    box.querySelectorAll('[data-approve-req]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const reqId = btn.dataset.approveReq;
        const uid = btn.dataset.reqUid;
        const tier = btn.dataset.reqTier;
        btn.disabled = true;
        btn.textContent = 'Activating…';
        try {
          const res = await fb().adminApproveUpgradeRequest(reqId, uid, tier);
          const r = adminUpgradeReqs.find(x => x.id === reqId);
          if (r) { r.status = 'approved'; r.activatedExpiresAt = res.planExpiresAt; }
          const u = adminUsers.find(x => x.uid === uid);
          if (u) {
            u.plan = 'pro'; u.planTier = res.planTier; u.isPro = true;
            u.monthlyAiLimit = res.monthlyAiLimit;
            u.planExpiresAt = res.planExpiresAt ? Date.parse(res.planExpiresAt) : 0;
            u.aiLimit = res.monthlyAiLimit; u.aiPeriod = 'month'; u.aiUsed = 0;
          }
          const pendingEl = document.getElementById('admStatUpgrades');
          if (pendingEl) pendingEl.textContent = adminUpgradeReqs.filter(x => x.status === 'pending').length;
          toast(`Approved & activated ${tier.toUpperCase()} Pro plan!`, 'ok');
          renderUpgradeRequests();
          renderUsersList();
        } catch (err) {
          toast(err?.message || 'Could not approve request.', 'error');
          btn.disabled = false;
          btn.textContent = 'Approve & Activate Plan';
        }
      });
    });

    box.querySelectorAll('[data-reject-req]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const reqId = btn.dataset.rejectReq;
        btn.disabled = true;
        try {
          await fb().adminRejectUpgradeRequest(reqId);
          const r = adminUpgradeReqs.find(x => x.id === reqId);
          if (r) r.status = 'rejected';
          const pendingEl = document.getElementById('admStatUpgrades');
          if (pendingEl) pendingEl.textContent = adminUpgradeReqs.filter(x => x.status === 'pending').length;
          toast('Upgrade request rejected.', 'info');
          renderUpgradeRequests();
        } catch (err) {
          toast(err?.message || 'Could not reject request.', 'error');
          btn.disabled = false;
        }
      });
    });
  }

  async function loadAdminDashboard() {
    if (!isCurrentAdmin()) {
      syncAdminVisibility();
      return;
    }
    const uBox = document.getElementById('adminUsersList');
    if (uBox && ui()?.renderState) {
      ui().renderState(uBox, 'loading', {
        variant: 'row',
        count: 5,
        message: tr('adm.loading', 'Loading admin overview...')
      });
    }
    renderAdminErrorBanner([]);
    try {
      const data = await fb().adminFetchOverview();
      document.getElementById('admStatUsers').textContent = data.stats.totalUsers;
      document.getElementById('admStatPosts').textContent = data.stats.totalPosts;
      document.getElementById('admStatReported').textContent = data.stats.reportedPosts;
      const upStat = document.getElementById('admStatUpgrades');
      if (upStat) upStat.textContent = data.stats.pendingUpgrades ?? 0;
      adminUsers = data.users;
      adminReported = data.reportedPosts;
      adminUpgradeReqs = data.upgradeRequests || [];
      renderUsersList();
      renderUpgradeRequests();
      renderModerationQueue();

      if (data.errors && data.errors.length) {
        const who = `Signed in as ${data.adminEmail || 'unknown'} (emailVerified: ${data.emailVerified ? 'true' : 'false'}).`;
        renderAdminErrorBanner(data.errors, who);
        toast(tr('err.adminLoad', 'Some admin data could not be loaded. Check permissions or tap Retry.'), 'error');
      }
    } catch (err) {
      console.error('[Admin] Overview load failed:', err);
      const safeMsg = ui()?.friendlyError
        ? ui().friendlyError(err, { context: 'admin.overview', fallbackKey: 'err.adminLoad' })
        : tr('err.adminLoad', 'Some admin data could not be loaded. Check permissions or tap Retry.');
      renderAdminErrorBanner([{ collection: 'overview', code: err?.code || 'error', message: err?.message || 'load_failed' }]);
      toast(safeMsg, 'error');
      if (uBox && ui()?.renderState) {
        ui().renderState(uBox, 'error', {
          title: tr('adm.loadFailed', 'Could not load admin data'),
          message: safeMsg,
          onRetry: () => loadAdminDashboard()
        });
      }
    }
  }

  function debounce(fn, waitMs = 300) {
    let timer = null;
    return (...args) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => fn(...args), waitMs);
    };
  }

  function init() {
    syncAdminVisibility();
    loadGlobalAnnouncement();

    document.querySelectorAll('[data-admin-tab]').forEach(btn => {
      btn.addEventListener('click', () => setAdminSubTab(btn.dataset.adminTab));
    });
    const debouncedUserSearch = debounce(renderUsersList, 300);
    document.getElementById('adminUserSearch')?.addEventListener('input', debouncedUserSearch);
    document.getElementById('adminRefreshBtn')?.addEventListener('click', loadAdminDashboard);
    document.getElementById('openAdminFromProfileBtn')?.addEventListener('click', () => {
      if (isCurrentAdmin() && typeof window.__dimagRushShowView === 'function') {
        window.__dimagRushShowView('admin');
      }
    });

    document.getElementById('adminAnnForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = document.getElementById('adminAnnText').value.trim();
      const type = document.getElementById('adminAnnType').value || 'brand';
      const btn = document.getElementById('adminSaveAnnBtn');
      btn.disabled = true;
      try {
        await fb().setAnnouncement({ text, type, active: !!text });
        try { localStorage.removeItem(DISMISSED_NOTICE_KEY); } catch (_) {}
        renderAnnouncementBanner(text ? { text, type, active: true, updatedAt: new Date() } : null, { forceShow: true });
        toast(text ? 'Official notice published to all users!' : 'Notice cleared.', 'ok');
      } catch (err) {
        toast(err?.message || 'Could not save announcement.', 'error');
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById('adminClearAnnBtn')?.addEventListener('click', async () => {
      const btn = document.getElementById('adminClearAnnBtn');
      btn.disabled = true;
      try {
        await fb().setAnnouncement({ text: '', type: 'brand', active: false });
        document.getElementById('adminAnnText').value = '';
        renderAnnouncementBanner(null);
        toast('Announcement banner cleared.', 'info');
      } catch (err) {
        toast(err?.message || 'Could not clear announcement.', 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  window.__dimagRushSyncAdmin = () => {
    syncAdminVisibility();
    loadGlobalAnnouncement();
  };
  window.__dimagRushOnAdminShown = () => {
    syncAdminVisibility();
    loadAdminDashboard();
    loadGlobalAnnouncement();
  };

  if (window.DimagRushI18n?.onChange) {
    window.DimagRushI18n.onChange(() => {
      if (document.getElementById('adminView')?.classList.contains('hidden')) return;
      if (typeof renderUsersList === 'function') renderUsersList();
      if (typeof renderModerationQueue === 'function') renderModerationQueue();
      if (typeof renderUpgradeRequests === 'function') renderUpgradeRequests();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
