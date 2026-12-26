import { onRequestPost, onRequestOptions } from "./functions/api/gemini.js";
import {
  onRequestPost as sendWelcomePost,
  onRequestOptions as sendWelcomeOptions
} from "./functions/api/send-welcome-email.js";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()"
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/gemini") {
      if (request.method === "POST") {
        return withSecurityHeaders(await onRequestPost({ request, env, ctx }));
      }
      if (request.method === "OPTIONS") {
        return withSecurityHeaders(await onRequestOptions({ request, env, ctx }));
      }
      return withSecurityHeaders(
        new Response(JSON.stringify({ error: "Method Not Allowed" }), {
          status: 405,
          headers: {
            "Content-Type": "application/json",
            Allow: "POST, OPTIONS"
          }
        })
      );
    }

    if (url.pathname === "/api/send-welcome-email") {
      if (request.method === "POST") {
        return withSecurityHeaders(await sendWelcomePost({ request, env, ctx }));
      }
      if (request.method === "OPTIONS") {
        return withSecurityHeaders(await sendWelcomeOptions({ request, env, ctx }));
      }
      return withSecurityHeaders(
        new Response(JSON.stringify({ error: "Method Not Allowed" }), {
          status: 405,
          headers: {
            "Content-Type": "application/json",
            Allow: "POST, OPTIONS"
          }
        })
      );
    }

    const assetRes = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetRes);
  }
};
