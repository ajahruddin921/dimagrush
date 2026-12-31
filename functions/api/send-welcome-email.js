// Cloudflare Pages Function / Worker route: POST /api/send-welcome-email
// Sends a one-time HTML welcome email via Resend API (reads RESEND_API_KEY from env).
// Fails gracefully when RESEND_API_KEY is not configured so sign-up/login never breaks.

const RATE_LIMIT_WINDOW_MS = 60_000;
const EMAIL_DEDUPE_WINDOW_MS = 60 * 60_000; // 1 welcome email per address per hour per isolate
const MAX_REQ_PER_IP_WINDOW = 6;
const MAX_BODY_BYTES = 4_096;
const ipHits = new Map();
const sentEmails = new Map();

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://dimagrush.pages.dev",
  "https://dimagrush.workers.dev",
  "https://dimagrushai.ajahruddinbhai3.workers.dev",
  "https://dimagrush.in",
  "https://www.dimagrush.in"
]);

const SUBDOMAIN_ALLOWED_PATTERNS = [
  /^https:\/\/[a-z0-9-]+\.dimagrush\.pages\.dev$/i,
  /^https:\/\/[a-z0-9-]+\.dimagrush\.workers\.dev$/i,
  /^https:\/\/[a-z0-9-]+\.dimagrush\.in$/i,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d{2,5})?$/i
];

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cache-Control": "no-store"
};

function sanitizeText(val, maxLen = 120) {
  return String(val ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email) {
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) && email.length <= 254;
}

function isAllowedOrigin(originHeader, env = {}, requestUrl = "") {
  if (!originHeader) return false;
  let normalized;
  try {
    normalized = new URL(originHeader).origin.toLowerCase();
  } catch (_) {
    return false;
  }
  if (requestUrl) {
    try {
      if (normalized === new URL(requestUrl).origin.toLowerCase()) return true;
    } catch (_) {}
  }
  if (EXACT_ALLOWED_ORIGINS.has(normalized)) return true;
  if (SUBDOMAIN_ALLOWED_PATTERNS.some((re) => re.test(normalized))) return true;
  const raw = env && typeof env.ALLOWED_ORIGINS === "string" ? env.ALLOWED_ORIGINS : "";
  if (raw) {
    const extras = raw.split(",").map((s) => s.trim().replace(/\/+$/, "").toLowerCase()).filter(Boolean);
    if (extras.includes(normalized)) return true;
  }
  return false;
}

function buildCorsHeaders(origin, allowed) {
  const headers = { ...SECURITY_HEADERS, Vary: "Origin" };
  if (allowed && origin) {
    headers["Access-Control-Allow-Origin"] = new URL(origin).origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", ...SECURITY_HEADERS, ...extraHeaders }
  });
}

function checkRateLimit(map, key, limit, windowMs, now = Date.now()) {
  if (!key) return true;
  if (map.size > 1500) {
    for (const [k, stamps] of map.entries()) {
      const fresh = stamps.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) map.delete(k);
      else map.set(k, fresh);
    }
  }
  const existing = (map.get(key) || []).filter((ts) => now - ts < windowMs);
  if (existing.length >= limit) {
    map.set(key, existing);
    return false;
  }
  existing.push(now);
  map.set(key, existing);
  return true;
}

function buildWelcomeHtml(name, appUrl) {
  const safeName = escapeHtml(name || "Student");
  const safeUrl = escapeHtml(appUrl);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to DimagRush</title>
</head>
<body style="margin:0;padding:0;background:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,sans-serif;color:#fafafa;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#09090b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:540px;background:#121215;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 20px;border-bottom:1px solid #27272a;">
              <div style="display:inline-block;background:#0A5C36;color:#ffffff;font-weight:800;font-size:18px;width:40px;height:40px;line-height:40px;text-align:center;border-radius:10px;vertical-align:middle;">D</div>
              <span style="font-size:20px;font-weight:800;color:#fafafa;margin-left:10px;vertical-align:middle;letter-spacing:-0.02em;">DimagRush</span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#fafafa;letter-spacing:-0.02em;">Welcome aboard, ${safeName}!</h1>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#a1a1aa;">
                Your free account is ready and your progress now syncs automatically across your phone and laptop.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#09090b;border:1px solid #27272a;border-radius:12px;margin-bottom:24px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#10b981;margin-bottom:12px;">Quick-Start Tips</div>
                    <p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#e4e4e7;"><strong>1. Pick your track:</strong> PCM, PCB, JEE/NEET, Govt Exams, or 7 Languages — each keeps isolated progress.</p>
                    <p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#e4e4e7;"><strong>2. Use AI Study Coach:</strong> Claim your 5 free daily AI credits for instant step-by-step explanations and weak-area drills.</p>
                    <p style="margin:0;font-size:14px;line-height:1.5;color:#e4e4e7;"><strong>3. Install the App:</strong> Tap <em>Install App</em> on DimagRush to add it to your Home Screen for fullscreen practice.</p>
                  </td>
                </tr>
              </table>

              <a href="${safeUrl}" style="display:inline-block;background:#10b981;color:#052e16;font-weight:800;font-size:15px;text-decoration:none;padding:13px 26px;border-radius:10px;">Open DimagRush &rarr;</a>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #27272a;font-size:12px;line-height:1.5;color:#71717a;">
              Built by a student for learners &middot; Need help? Reply or email <a href="mailto:ajjubhaibhonu@gmail.com" style="color:#10b981;text-decoration:none;">ajjubhaibhonu@gmail.com</a>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function onRequestOptions(context) {
  const req = context.request;
  const origin = req.headers.get("Origin") || "";
  const allowed = isAllowedOrigin(origin, context.env, req.url);
  if (origin && !allowed) {
    return jsonResponse({ error: "Origin not allowed." }, 403);
  }
  return new Response(null, { status: 204, headers: buildCorsHeaders(origin, allowed) });
}

export async function onRequestPost(context) {
  const req = context.request;
  const env = context.env || {};
  const origin = req.headers.get("Origin") || "";
  const secFetchSite = (req.headers.get("Sec-Fetch-Site") || "").toLowerCase();
  const hasOrigin = origin.length > 0;
  const allowed = hasOrigin ? isAllowedOrigin(origin, env, req.url) : secFetchSite === "same-origin";
  const cors = buildCorsHeaders(origin, Boolean(hasOrigin && allowed));

  if (!allowed) {
    return jsonResponse({ error: "Origin not allowed." }, 403, cors);
  }

  const contentLen = Number(req.headers.get("Content-Length") || 0);
  if (contentLen > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Payload too large." }, 413, cors);
  }

  const clientIp = sanitizeText(
    req.headers.get("CF-Connecting-IP") || req.headers.get("X-Forwarded-For") || "unknown",
    64
  );
  if (!checkRateLimit(ipHits, clientIp, MAX_REQ_PER_IP_WINDOW, RATE_LIMIT_WINDOW_MS)) {
    return jsonResponse({ error: "Too many requests. Please try again later." }, 429, cors);
  }

  // Graceful fallback when RESEND_API_KEY is not configured yet
  const resendKey = typeof env.RESEND_API_KEY === "string" ? env.RESEND_API_KEY.trim() : "";
  if (!resendKey) {
    return jsonResponse({
      sent: false,
      skipped: true,
      reason: "Email service is not configured yet."
    }, 200, cors);
  }

  let body;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return jsonResponse({ error: "Payload too large." }, 413, cors);
    }
    body = JSON.parse(raw);
  } catch (_) {
    return jsonResponse({ error: "Invalid JSON body." }, 400, cors);
  }

  const email = sanitizeText(body?.email, 254).toLowerCase();
  const name = sanitizeText(body?.name, 80) || "Student";
  if (!isValidEmail(email)) {
    return jsonResponse({ error: "Valid email address is required." }, 400, cors);
  }

  if (!checkRateLimit(sentEmails, email, 1, EMAIL_DEDUPE_WINDOW_MS)) {
    return jsonResponse({ sent: false, skipped: true, reason: "Welcome email already sent recently." }, 200, cors);
  }

  let reqOrigin = "";
  try { reqOrigin = new URL(req.url).origin; } catch (_) {}
  const appUrl = sanitizeText(env.APP_URL, 200) || (origin && allowed ? new URL(origin).origin : (reqOrigin || "https://dimagrushai.ajahruddinbhai3.workers.dev"));
  const fromEmail = sanitizeText(env.RESEND_FROM_EMAIL, 160) || "DimagRush <onboarding@resend.dev>";

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: "Welcome to DimagRush — Your free study account is ready",
        html: buildWelcomeHtml(name, appUrl)
      }),
      signal: controller.signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[send-welcome-email] Resend rejected request", res.status, errText.slice(0, 160));
      return jsonResponse({
        sent: false,
        skipped: false,
        error: "Could not deliver welcome email right now."
      }, 200, cors);
    }

    const data = await res.json().catch(() => ({}));
    return jsonResponse({ sent: true, id: data?.id || null }, 200, cors);
  } catch (err) {
    console.error("[send-welcome-email] Delivery error", err?.name || "error");
    return jsonResponse({
      sent: false,
      skipped: false,
      error: "Email service is temporarily unreachable."
    }, 200, cors);
  } finally {
    clearTimeout(timeoutId);
  }
}
