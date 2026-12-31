/* ============================================================================
   DimagRush 2.0 — Unified UI State & Error Architecture
   Provides reusable, accessible handlers across every core feature:
     - loading (skeletons or semantic <progress> spinner + aria-busy)
     - success (clears busy/status cleanly)
     - error   (student-friendly localized message + optional Retry action)
     - empty   (helpful icon, title, guidance subtitle + optional action)
   Also sanitizes technical Firebase/Firestore/HTTP errors so raw codes are
   never shown directly to students.
   ============================================================================ */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const tr = (key, fallback, vars) => {
    const i18n = window.DimagRushI18n;
    if (i18n && typeof i18n.t === 'function') {
      const val = i18n.t(key, vars, fallback);
      if (val) return val;
    }
    return fallback;
  };

  // Safe technical logger — strips tokens/keys if accidentally present
  function logTechnical(context, err) {
    try {
      const code = err && err.code ? String(err.code) : '';
      const name = err && err.name ? String(err.name) : '';
      const rawMsg = err && err.message ? String(err.message) : String(err || '');
      const redacted = rawMsg
        .replace(/AIza[0-9A-Za-z\-_]{10,}/g, '[redacted-key]')
        .replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer [redacted]')
        .slice(0, 260);
      console.warn(`[DimagRush:${context || 'app'}]`, { code, name, message: redacted });
    } catch (_) {}
  }

  function friendlyError(err, opts = {}) {
    const context = opts.context || 'app';
    const fallbackKey = opts.fallbackKey || 'err.generic';
    const silent = !!opts.silent;

    if (!silent && err) {
      logTechnical(context, err);
    }

    if (!err) {
      return tr(fallbackKey, 'We could not complete that right now. Please check your connection and try again.');
    }

    const code = String(err.code || '').toLowerCase();
    const status = Number(err.status || err.httpStatus || 0);
    const name = String(err.name || '');
    const msg = String(err.message || '');
    const lower = msg.toLowerCase();

    if (name === 'AbortError' || code === 'deadline-exceeded' || lower.includes('timed out') || lower.includes('timeout')) {
      return tr('err.timeout', 'That took a bit too long. Please check your connection and tap Retry.');
    }

    if (
      (typeof navigator !== 'undefined' && navigator.onLine === false) ||
      code === 'unavailable' ||
      code === 'auth/network-request-failed' ||
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('offline')
    ) {
      return tr('err.network', 'We could not connect to the internet. Please check your connection and try again.');
    }

    if (code === 'permission-denied' || lower.includes('missing or insufficient permissions') || status === 403) {
      return tr('err.permission', 'You do not have permission to do that right now. Please sign in and try again.');
    }

    if (code === 'unauthenticated' || status === 401) {
      return tr('err.unauthenticated', 'Please sign in to continue with this action.');
    }

    if (code === 'not-found' || status === 404) {
      return tr('err.notFound', 'We could not find that item — it may have been removed.');
    }

    if (code === 'resource-exhausted' || code === 'auth/too-many-requests' || status === 429 || lower.includes('too many')) {
      return tr('err.quota', 'Too many requests right now. Please wait a moment and try again.');
    }

    if (status === 413 || lower.includes('too large')) {
      return tr('err.payloadTooLarge', 'That file is too large. Please pick a smaller or cropped photo.');
    }

    if (status === 503 || status === 502 || status === 504) {
      return tr('err.unavailable', 'Our servers are temporarily busy. Please try again in a few seconds.');
    }

    if (status >= 500) {
      return tr('err.server', 'We hit a temporary problem on our side. Please try again shortly.');
    }

    // Preserve intentionally human-authored client validation messages (never raw Firebase/stack traces)
    const looksTechnical =
      /firebase|firestore|googleapis|syntaxerror|typeerror|referenceerror|permission-denied|internal server|http \d{3}|stack|exception|at \S+:\d+/i.test(msg);

    if (msg && !looksTechnical && msg.length <= 160 && opts.allowUserMessage !== false) {
      return msg;
    }

    return tr(fallbackKey, 'We could not complete that right now. Please check your connection and try again.');
  }

  function skeletonHtml(variant = 'row', count = 4) {
    if (variant === 'spinner') {
      return `<div class="ui-state-box is-loading" aria-hidden="true">
        <progress class="ui-spinner" aria-label="${esc(tr('common.loading', 'Loading...'))}"></progress>
        <div class="ui-state-sub">${esc(tr('common.loadingContent', 'Loading content...'))}</div>
      </div>`;
    }
    if (variant === 'card') {
      return Array.from({ length: count }).map(() => `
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
    if (variant === 'lines') {
      return `<div class="ai-skeleton-wrap" aria-hidden="true">
        <div class="ai-skeleton-head">
          <progress class="ui-spinner is-sm" aria-label="${esc(tr('common.loading', 'Loading...'))}"></progress>
          <span>${esc(tr('common.loadingContent', 'Loading content...'))}</span>
        </div>
        <div class="ai-skeleton-line" style="width:92%;"></div>
        <div class="ai-skeleton-line" style="width:76%;"></div>
        <div class="ai-skeleton-line" style="width:60%;"></div>
      </div>`;
    }
    return Array.from({ length: count }).map(() => `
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

  // Persistent status region helper (supports repeat VoiceOver announcements via NBSP)
  const _lastStatusText = new WeakMap();
  function ensureStatusRegion(container) {
    if (!container || !container.parentNode) return null;
    const prev = container.previousElementSibling;
    if (prev && prev.classList && prev.classList.contains('ui-sr-status')) return prev;
    const sr = document.createElement('p');
    sr.className = 'sr-only ui-sr-status';
    sr.setAttribute('role', 'status');
    sr.setAttribute('aria-live', 'polite');
    container.parentNode.insertBefore(sr, container);
    return sr;
  }

  function announce(container, text) {
    const sr = ensureStatusRegion(container);
    if (!sr) return;
    const msg = String(text || '');
    const last = _lastStatusText.get(sr) || '';
    const next = (msg && msg === last) ? `${msg}\u00A0` : msg;
    _lastStatusText.set(sr, next);
    sr.textContent = next;
  }

  function renderState(container, state, opts = {}) {
    if (!container) return;

    if (state === 'success') {
      container.removeAttribute('aria-busy');
      container.removeAttribute('data-ui-state');
      announce(container, '');
      return;
    }

    container.setAttribute('data-ui-state', state);

    if (state === 'loading') {
      const variant = opts.variant || 'row';
      const count = opts.count || 4;
      const msg = opts.message || tr('common.loadingContent', 'Loading content...');
      container.setAttribute('aria-busy', 'true');
      container.innerHTML = variant === 'lines'
        ? `<div class="ai-skeleton-wrap" aria-hidden="true">
            <div class="ai-skeleton-head">
              <progress class="ui-spinner is-sm" aria-label="${esc(msg)}"></progress>
              <span>${esc(msg)}</span>
            </div>
            <div class="ai-skeleton-line" style="width:92%;"></div>
            <div class="ai-skeleton-line" style="width:76%;"></div>
            <div class="ai-skeleton-line" style="width:60%;"></div>
          </div>`
        : skeletonHtml(variant, count);
      announce(container, msg);
      return;
    }

    container.removeAttribute('aria-busy');

    if (state === 'error') {
      const title = opts.title || tr('common.errorTitle', 'Something went wrong');
      const message = opts.message || friendlyError(opts.error, {
        context: opts.context,
        fallbackKey: opts.fallbackKey
      });
      const retryLabel = opts.retryLabel || tr('common.retry', 'Retry');
      const hasRetry = typeof opts.onRetry === 'function';

      container.innerHTML = `
        <div class="ui-state-box is-error" role="alert">
          <div class="ui-state-icon is-error" aria-hidden="true">
            <svg class="icon icon-md"><use href="#i-alert"/></svg>
          </div>
          <div class="ui-state-title">${esc(title)}</div>
          <div class="ui-state-sub">${esc(message)}</div>
          ${hasRetry ? `<div class="ui-state-actions"><button type="button" class="btn btn-outline btn-sm ui-retry-btn"><svg class="icon icon-xs"><use href="#i-refresh"/></svg><span>${esc(retryLabel)}</span></button></div>` : ''}
        </div>
      `;
      if (hasRetry) {
        container.querySelector('.ui-retry-btn')?.addEventListener('click', () => opts.onRetry());
      }
      announce(container, `${title}. ${message}`);
      return;
    }

    if (state === 'empty') {
      const iconId = opts.icon || 'i-sparkles';
      const title = opts.title || tr('common.emptyTitle', 'Nothing here yet');
      const message = opts.message || tr('common.emptySub', 'Check back soon or start a quick practice set.');
      const hasAction = typeof opts.onAction === 'function' && opts.actionLabel;

      container.innerHTML = `
        <div class="empty-state ui-state-box is-empty">
          <div class="empty-icon ui-state-icon" aria-hidden="true">
            <svg class="icon icon-md"><use href="#${esc(iconId)}"/></svg>
          </div>
          <div class="empty-title ui-state-title">${esc(title)}</div>
          <div class="empty-sub ui-state-sub">${esc(message)}</div>
          ${hasAction ? `<div class="ui-state-actions"><button type="button" class="btn btn-primary btn-sm ui-empty-action">${esc(opts.actionLabel)}</button></div>` : ''}
        </div>
      `;
      if (hasAction) {
        container.querySelector('.ui-empty-action')?.addEventListener('click', () => opts.onAction());
      }
      announce(container, '');
    }
  }

  function setInlineAlert(el, message, tone = 'is-err', opts = {}) {
    if (!el) return;
    if (!message) {
      el.classList.add('hidden');
      el.innerHTML = '';
      el.removeAttribute('role');
      return;
    }
    el.className = `auth-msg ui-inline-alert ${tone}`;
    el.setAttribute('role', tone === 'is-err' ? 'alert' : 'status');
    el.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = String(message);
    el.appendChild(span);

    if (typeof opts.onRetry === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline btn-sm ui-inline-retry';
      btn.textContent = opts.retryLabel || tr('common.retry', 'Retry');
      btn.addEventListener('click', () => opts.onRetry());
      el.appendChild(btn);
    }
    el.classList.remove('hidden');
  }

  window.DimagRushUI = {
    friendlyError,
    logTechnical,
    renderState,
    skeletonHtml,
    setInlineAlert,
    announce
  };
})();
