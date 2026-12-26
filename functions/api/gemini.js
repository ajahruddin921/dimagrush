const ALLOWED_VISION_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BASE64_CHARS = 4_200_000; // ~3 MB raw image safety ceiling
const MAX_RAW_BODY_BYTES = 4_800_000;
const MAX_TEXT_BODY_BYTES = 16_000;

// Sliding-window rate limiter (per Cloudflare Worker isolate)
const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQ_PER_IP_WINDOW = 12;
const MAX_REQ_PER_SESSION_WINDOW = 8;
const MAX_TRACKED_KEYS = 2_000;
const ipHits = new Map();
const sessionHits = new Map();

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://dimagrush.pages.dev",
  "https://dimagrush.workers.dev",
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
  "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()",
  "Cache-Control": "no-store"
};

function sanitizeText(val, maxLen = 500) {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function getExtraAllowedOrigins(env) {
  const raw = env && typeof env.ALLOWED_ORIGINS === "string" ? env.ALLOWED_ORIGINS : "";
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, "").toLowerCase())
    .filter(Boolean);
}

export function isAllowedOrigin(originHeader, env = {}, requestUrl = "") {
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
  const extras = getExtraAllowedOrigins(env);
  return extras.includes(normalized);
}

function buildCorsHeaders(origin, allowed) {
  const headers = { ...SECURITY_HEADERS, Vary: "Origin" };
  if (allowed && origin) {
    headers["Access-Control-Allow-Origin"] = new URL(origin).origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, X-DimagRush-Session";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...SECURITY_HEADERS,
      ...extraHeaders
    }
  });
}

function checkRateLimit(bucketMap, key, limit, now = Date.now()) {
  if (!key) return { allowed: true, retryAfter: 0 };
  if (bucketMap.size > MAX_TRACKED_KEYS) {
    for (const [k, stamps] of bucketMap.entries()) {
      const fresh = stamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) bucketMap.delete(k);
      else bucketMap.set(k, fresh);
    }
  }
  const existing = (bucketMap.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (existing.length >= limit) {
    const oldest = existing[0];
    const retryAfter = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    bucketMap.set(key, existing);
    return { allowed: false, retryAfter };
  }
  existing.push(now);
  bucketMap.set(key, existing);
  return { allowed: true, retryAfter: 0 };
}

export function resetRateLimitersForTest() {
  ipHits.clear();
  sessionHits.clear();
}

export async function onRequestOptions(context) {
  const req = context.request;
  const origin = req.headers.get("Origin") || "";
  const allowed = isAllowedOrigin(origin, context.env, req.url);
  if (!allowed) {
    return jsonResponse({ error: "Origin not allowed." }, 403, { Vary: "Origin" });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(origin, true)
  });
}

export async function onRequestPost(context) {
  const req = context.request;
  const origin = req.headers.get("Origin") || "";
  const secFetchSite = (req.headers.get("Sec-Fetch-Site") || "").toLowerCase();
  const hasOrigin = origin.length > 0;
  const originAllowed = hasOrigin
    ? isAllowedOrigin(origin, context.env, req.url)
    : secFetchSite !== "cross-site";

  if (!originAllowed) {
    return jsonResponse(
      { error: "Forbidden: requests are only allowed from DimagRush domains." },
      403,
      { Vary: "Origin" }
    );
  }

  const corsHeaders = buildCorsHeaders(origin, hasOrigin && originAllowed);

  try {
    // 1. Lightweight per-IP & per-session rate limiting
    const clientIp = sanitizeText(
      req.headers.get("CF-Connecting-IP") ||
      (req.headers.get("X-Forwarded-For") || "").split(",")[0] ||
      "unknown",
      64
    );
    const sessionId = sanitizeText(req.headers.get("X-DimagRush-Session") || "", 80);

    const ipCheck = checkRateLimit(ipHits, clientIp !== "unknown" ? `ip:${clientIp}` : "", MAX_REQ_PER_IP_WINDOW);
    if (!ipCheck.allowed) {
      return jsonResponse(
        { error: `Too many AI requests. Please wait ${ipCheck.retryAfter}s and try again.` },
        429,
        { ...corsHeaders, "Retry-After": String(ipCheck.retryAfter) }
      );
    }

    if (sessionId) {
      const sCheck = checkRateLimit(sessionHits, `sid:${sessionId}`, MAX_REQ_PER_SESSION_WINDOW);
      if (!sCheck.allowed) {
        return jsonResponse(
          { error: `Whoa, slow down! Please wait ${sCheck.retryAfter}s before asking again.` },
          429,
          { ...corsHeaders, "Retry-After": String(sCheck.retryAfter) }
        );
      }
    }

    // 2. Verify secret exists in Worker environment (never hardcoded)
    const apiKey = context.env && context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return jsonResponse(
        { error: "GEMINI_API_KEY is missing in Cloudflare Worker environment settings. Add it in Cloudflare Dashboard → Workers & Pages → Settings → Variables and Secrets." },
        500,
        corsHeaders
      );
    }

    // 3. Enforce payload size limits before parsing JSON
    const contentLengthHeader = Number(req.headers.get("Content-Length") || 0);
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_RAW_BODY_BYTES) {
      return jsonResponse(
        { error: "Request payload is too large. Please upload a smaller, cropped photo." },
        413,
        corsHeaders
      );
    }

    let rawBodyText = "";
    try {
      rawBodyText = await req.text();
    } catch (_) {
      return jsonResponse({ error: "Could not read request body." }, 400, corsHeaders);
    }

    if (rawBodyText.length > MAX_RAW_BODY_BYTES) {
      return jsonResponse(
        { error: "Request payload is too large. Please upload a smaller, cropped photo." },
        413,
        corsHeaders
      );
    }

    let body;
    try {
      body = JSON.parse(rawBodyText);
    } catch (_) {
      return jsonResponse({ error: "Invalid JSON request body." }, 400, corsHeaders);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ error: "Invalid request payload format." }, 400, corsHeaders);
    }

    const prompt = sanitizeText(body.prompt, 600);
    const answer = sanitizeText(body.answer, 300);
    const explain = sanitizeText(body.explain, 800);
    const hint = sanitizeText(body.hint, 400);
    const cat = sanitizeText(body.cat || "Science", 60);
    const lang = body.lang === "english" ? "english" : "hinglish";
    const mode = sanitizeText(body.mode, 32);
    const inlineData = body.inlineData && typeof body.inlineData === "object" ? body.inlineData : null;

    // Support either { inlineData: { mimeType, data } } or { imageBase64, mimeType }
    const rawMime = sanitizeText((inlineData && inlineData.mimeType) || body.mimeType || "", 64).toLowerCase();
    const rawData = String((inlineData && inlineData.data) || body.imageBase64 || "").trim();
    const isVision = mode === "photo_doubt" || rawData.length > 0;

    if (!isVision && rawBodyText.length > MAX_TEXT_BODY_BYTES) {
      return jsonResponse(
        { error: "Text request is too large. Please shorten your prompt." },
        413,
        corsHeaders
      );
    }

    let parts;
    let generationConfig;

    if (isVision) {
      if (!rawData) {
        return jsonResponse({ error: "Please attach a clear question photo before solving." }, 400, corsHeaders);
      }
      const cleanMime = rawMime || "image/jpeg";
      if (!ALLOWED_VISION_MIMES.includes(cleanMime)) {
        return jsonResponse({ error: "Unsupported image format. Please upload a JPG, PNG, or WebP photo." }, 400, corsHeaders);
      }
      const cleanBase64 = rawData.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "").replace(/\s+/g, "");
      if (!cleanBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
        return jsonResponse({ error: "Could not read image data. Please try another photo." }, 400, corsHeaders);
      }
      if (cleanBase64.length > MAX_BASE64_CHARS) {
        return jsonResponse({ error: "Image is too large after compression. Please crop or retake closer to the question." }, 413, corsHeaders);
      }

      const langInstruction = lang === "english"
        ? "Answer in clear, simple English for an Indian Class 6-12 / JEE / NEET student."
        : "Answer in clear, friendly Hinglish (easy Hindi + English mix, like a helpful Indian teacher) for a Class 6-12 / JEE / NEET student.";
      const extraNote = prompt.slice(0, 400);

      const visionPrompt = `${langInstruction}
You are DimagRush Photo Doubt Solver, an expert Indian exam tutor (CBSE/NCERT, JEE, NEET, SSC).
Read the question from the attached photo carefully.
${extraNote ? `Student instruction: ${extraNote}` : "Student instruction: Solve step-by-step clearly."}

Format mathematical, physics, and chemical equations cleanly using standard LaTeX delimiters ($...$ for inline formulas, $$...$$ for display equations) — keep prose concise and readable:
1. **Question Identified** — briefly restate the problem from the image.
2. **Step-by-Step Solution** — numbered, easy-to-follow steps showing every formula and substitution.
3. **Final Answer** — highlight the final answer clearly.
4. **Core Concept / Quick Tip** — 1–2 lines to help remember it in exams.

If the image is blurry, cropped, or does not contain a study question, politely say so and ask for a clearer photo.`;

      parts = [
        { text: visionPrompt },
        { inlineData: { mimeType: cleanMime, data: cleanBase64 } }
      ];
      generationConfig = { temperature: 0.25, maxOutputTokens: 1024 };
    } else {
      if (!prompt) {
        return jsonResponse({ error: "Question prompt cannot be empty." }, 400, corsHeaders);
      }

      const langInstruction = lang === "english"
        ? "Explain in clear, simple English for an Indian Class 6-12 student."
        : "Explain in clear, friendly Hinglish (Hindi + English mix, like a helpful Indian teacher) for a Class 6-12 student.";

      const userPrompt = `${langInstruction}
Subject: ${cat}
Question: ${prompt}
Correct Answer: ${answer}
Hint: ${hint}
Short Explanation: ${explain}

Give a short, crisp response in 3 parts using clean LaTeX math ($...$ inline, $$...$$ display) for formulas:
1. Step-by-Step Solution (2-3 short steps)
2. Core Concept / Formula
3. Quick Exam Shortcut (1 line)
Keep it under 130 words and easy to read on a phone.`;

      parts = [{ text: userPrompt }];
      generationConfig = { temperature: 0.4, maxOutputTokens: 380 };
    }

    const DEFAULT_GEMINI_MODELS = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-2.0-flash-lite"
    ];
    const RETRYABLE_STATUSES = new Set([429, 503, 404]);
    const envModel = context.env && typeof context.env.GEMINI_MODEL === "string"
      ? context.env.GEMINI_MODEL.trim()
      : "";
    const modelChain = Array.from(
      new Set((envModel ? [envModel, ...DEFAULT_GEMINI_MODELS] : DEFAULT_GEMINI_MODELS).filter(Boolean))
    );

    const requestBody = JSON.stringify({
      contents: [{ parts }],
      generationConfig
    });

    let lastStatus = 502;
    let lastError = "No response received from Gemini API. Please try again.";
    const triedModels = [];

    for (let i = 0; i < modelChain.length; i++) {
      const model = modelChain[i];
      triedModels.push(model);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      let res;
      try {
        res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: requestBody
        });
      } catch (fetchErr) {
        lastStatus = 502;
        lastError = `Network error contacting Gemini model ${model}.`;
        if (i < modelChain.length - 1) continue;
        return jsonResponse({ error: lastError, triedModels, detail: String(fetchErr) }, 502, corsHeaders);
      }

      let data = {};
      try {
        data = await res.json();
      } catch (_) {
        lastStatus = 502;
        lastError = `Gemini API returned an unexpected response (HTTP ${res.status}).`;
        if (RETRYABLE_STATUSES.has(res.status) && i < modelChain.length - 1) continue;
        return jsonResponse({ error: lastError, model, triedModels }, 502, corsHeaders);
      }

      if (!res.ok) {
        lastStatus = res.status >= 400 && res.status < 600 ? res.status : 502;
        lastError = data?.error?.message || `Gemini API request failed (HTTP ${res.status}).`;
        if (RETRYABLE_STATUSES.has(res.status) && i < modelChain.length - 1) {
          continue;
        }
        return jsonResponse({ error: lastError, status: res.status, model, triedModels }, lastStatus, corsHeaders);
      }

      const outParts = data?.candidates?.[0]?.content?.parts || [];
      const text = outParts.map((p) => p?.text || "").join("").trim();

      if (!text) {
        const reason = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || "";
        return jsonResponse(
          {
            error: reason
              ? `Gemini could not solve this image (${reason}). Please try a clearer, cropped question photo.`
              : "No response text received from Gemini API. Please try again.",
            detail: data?.error?.message || reason,
            model
          },
          502,
          corsHeaders
        );
      }

      return jsonResponse({ text, model, fallbackUsed: i > 0 }, 200, corsHeaders);
    }

    return jsonResponse({ error: lastError, status: lastStatus, triedModels }, lastStatus, corsHeaders);
  } catch (err) {
    return jsonResponse({ error: "Server error while contacting Gemini API.", message: String(err) }, 500, corsHeaders);
  }
}
