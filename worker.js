import { onRequestPost } from "./functions/api/gemini.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/gemini") {
      if (request.method === "POST") {
        return onRequestPost({ request, env, ctx });
      }
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: { Allow: "POST, OPTIONS" }
        });
      }
      return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          Allow: "POST, OPTIONS"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
