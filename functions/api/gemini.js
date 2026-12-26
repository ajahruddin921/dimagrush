const ALLOWED_VISION_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BASE64_CHARS = 4_200_000; // ~3 MB raw image safety ceiling

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function onRequestPost(context) {
  try {
    const apiKey = context.env && context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return jsonResponse(
        { error: "GEMINI_API_KEY is missing in Cloudflare Worker environment settings. Add it in Cloudflare Dashboard → Workers & Pages → Settings → Variables and Secrets." },
        500
      );
    }

    let body;
    try {
      body = await context.request.json();
    } catch (_) {
      return jsonResponse({ error: "Invalid JSON request body." }, 400);
    }

    const {
      prompt = "",
      answer = "",
      explain = "",
      hint = "",
      cat = "Science",
      lang = "hinglish",
      mode = "",
      inlineData = null,
      imageBase64 = "",
      mimeType = ""
    } = body || {};

    // Support either { inlineData: { mimeType, data } } or { imageBase64, mimeType }
    const rawMime = String((inlineData && inlineData.mimeType) || mimeType || "").trim().toLowerCase();
    const rawData = String((inlineData && inlineData.data) || imageBase64 || "").trim();
    const isVision = mode === "photo_doubt" || rawData.length > 0;

    let parts;
    let generationConfig;

    if (isVision) {
      if (!rawData) {
        return jsonResponse({ error: "Please attach a clear question photo before solving." }, 400);
      }
      const cleanMime = rawMime || "image/jpeg";
      if (!ALLOWED_VISION_MIMES.includes(cleanMime)) {
        return jsonResponse({ error: "Unsupported image format. Please upload a JPG, PNG, or WebP photo." }, 400);
      }
      const cleanBase64 = rawData.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "").replace(/\s+/g, "");
      if (!cleanBase64) {
        return jsonResponse({ error: "Could not read image data. Please try another photo." }, 400);
      }
      if (cleanBase64.length > MAX_BASE64_CHARS) {
        return jsonResponse({ error: "Image is too large after compression. Please crop or retake closer to the question." }, 413);
      }

      const langInstruction = lang === "english"
        ? "Answer in clear, simple English for an Indian Class 6-12 / JEE / NEET student."
        : "Answer in clear, friendly Hinglish (easy Hindi + English mix, like a helpful Indian teacher) for a Class 6-12 / JEE / NEET student.";
      const extraNote = String(prompt || "").trim().slice(0, 400);

      const visionPrompt = `${langInstruction}
You are DimagRush Photo Doubt Solver, an expert Indian exam tutor (CBSE/NCERT, JEE, NEET, SSC).
Read the question from the attached photo carefully.
${extraNote ? `Student instruction: ${extraNote}` : "Student instruction: Solve step-by-step clearly."}

Format your reply cleanly using plain readable Unicode math (e.g., x², √, ×, ÷, →, θ, π, ≤, ≥) — do NOT use raw LaTeX delimiters like $ or \\frac:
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
      const langInstruction = lang === "english"
        ? "Explain in clear, simple English for an Indian Class 6-12 student."
        : "Explain in clear, friendly Hinglish (Hindi + English mix, like a helpful Indian teacher) for a Class 6-12 student.";

      const userPrompt = `${langInstruction}
Subject: ${cat}
Question: ${prompt}
Correct Answer: ${answer}
Hint: ${hint}
Short Explanation: ${explain}

Give a short, crisp response in 3 parts:
1. Step-by-Step Solution (2-3 short steps)
2. Core Concept / Formula
3. Quick Exam Shortcut (1 line)
Keep it under 120 words and easy to read on a phone.`;

      parts = [{ text: userPrompt }];
      generationConfig = { temperature: 0.4, maxOutputTokens: 360 };
    }

    const model = context.env.GEMINI_MODEL || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig
      })
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      return jsonResponse({ error: `Gemini API returned an unexpected response (HTTP ${res.status}).` }, 502);
    }

    if (!res.ok) {
      const apiMsg = data?.error?.message || `Gemini API request failed (HTTP ${res.status}).`;
      return jsonResponse({ error: apiMsg, status: res.status }, res.status >= 400 && res.status < 600 ? res.status : 502);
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
          detail: data?.error?.message || reason
        },
        502
      );
    }

    return jsonResponse({ text, model }, 200);
  } catch (err) {
    return jsonResponse({ error: "Server error while contacting Gemini API.", message: String(err) }, 500);
  }
}
