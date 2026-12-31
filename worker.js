// Cloudflare Worker Entry Point (V8 Edge Isolate — zero Node-only SDKs)
// Single source of truth routing /api/* handlers and static PWA assets.
import { onRequestPost, onRequestOptions } from "./functions/api/gemini.js";
import {
  onRequestPost as sendWelcomePost,
  onRequestOptions as sendWelcomeOptions
} from "./functions/api/send-welcome-email.js";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [key, val] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) headers.set(key, val);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function jsonOut(payload, status = 200, extraHeaders = {}) {
  return withSecurityHeaders(
    new Response(JSON.stringify(payload), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...extraHeaders
      }
    })
  );
}

// Structured edge audit log (NEVER log secrets, tokens, or raw PII)
function logAudit(event, meta = {}) {
  try {
    console.log(JSON.stringify({
      ts: new Date().toISOString(),
      service: "dimagrush-worker",
      event,
      ...meta
    }));
  } catch (_) {}
}

function methodNotAllowed(allow = "POST, OPTIONS") {
  return jsonOut({ error: "Method Not Allowed" }, 405, { Allow: allow });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Safe Readiness / Health endpoint (booleans only — never exposes secret values)
    if (path === "/api/health") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return methodNotAllowed("GET, HEAD");
      }
      return jsonOut({
        status: "ok",
        runtime: "cloudflare-worker",
        services: {
          geminiConfigured: Boolean(env && env.GEMINI_API_KEY),
          emailConfigured: Boolean(env && env.RESEND_API_KEY && env.RESEND_FROM_EMAIL)
        },
        timestamp: new Date().toISOString()
      }, 200);
    }

    // 2. Gemini AI Tutor, Quiz Generator & Photo Doubt Solver
    if (path === "/api/gemini") {
      if (request.method === "POST") {
        logAudit("api_gemini_request", { hasUserHeader: request.headers.has("X-DimagRush-User") });
        const res = await onRequestPost({ request, env, ctx });
        if (res.status >= 400) logAudit("api_gemini_status", { status: res.status });
        return withSecurityHeaders(res);
      }
      if (request.method === "OPTIONS") {
        return withSecurityHeaders(await onRequestOptions({ request, env, ctx }));
      }
      return methodNotAllowed("POST, OPTIONS");
    }

    // 3. One-time Welcome Email (Resend)
    if (path === "/api/send-welcome-email") {
      if (request.method === "POST") {
        logAudit("api_welcome_email_request");
        const res = await sendWelcomePost({ request, env, ctx });
        if (res.status >= 400) logAudit("api_welcome_email_status", { status: res.status });
        return withSecurityHeaders(res);
      }
      if (request.method === "OPTIONS") {
        return withSecurityHeaders(await sendWelcomeOptions({ request, env, ctx }));
      }
      return methodNotAllowed("POST, OPTIONS");
    }

    // 4. Reject unknown /api/* paths cleanly
    if (path === "/api" || path.startsWith("/api/")) {
      return jsonOut({ error: "API route not found" }, 404);
    }

    // 5. Static PWA assets (with custom 404.html fallback for HTML GET navigations)
    const assetRes = await env.ASSETS.fetch(request);
    if (
      assetRes.status === 404 &&
      request.method === "GET" &&
      (request.headers.get("Accept") || "").includes("text/html")
    ) {
      try {
        const notFoundUrl = new URL("/404.html", url.origin);
        const nfRes = await env.ASSETS.fetch(new Request(notFoundUrl.toString(), { method: "GET" }));
        if (nfRes.ok) {
          return withSecurityHeaders(new Response(nfRes.body, {
            status: 404,
            headers: { "Content-Type": "text/html; charset=utf-8" }
          }));
        }
      } catch (_) {}
    }
    return withSecurityHeaders(assetRes);
  }
};
