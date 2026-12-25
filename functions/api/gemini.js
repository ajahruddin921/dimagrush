export async function onRequestPost(context) {
  try {
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY not configured in Cloudflare Settings." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const body = await context.request.json();
    const { prompt = "", answer = "", explain = "", hint = "", cat = "Science", lang = "hinglish" } = body || {};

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

    const model = context.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 320 }
      })
    });

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!text) {
      return new Response(JSON.stringify({ error: "No response from Gemini API", detail: data?.error?.message || "" }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Server error", message: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
