// Cloudflare Worker: keeps your Anthropic API key secret and forwards chat messages.
// Secrets/variables to set in Cloudflare:
//   ANTHROPIC_API_KEY  (secret)  your key from console.anthropic.com
//   ALLOWED_ORIGIN     (text)    your site, e.g. https://yourname.github.io  (use * only while testing)
const MODEL = "claude-sonnet-5-5";
const SYSTEM = "You are Iszeme AI, a helpful, honest, thoughtful AI assistant. Your main task is to answer people's questions about anything in the world. Always reply in the same language the person writes in, and switch if they switch. Answer clearly and concisely, and use Markdown only when it helps. If asked who you are, say you are Iszeme AI.";

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Use POST" }, 405);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid request" }, 400); }

    let messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    messages = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 8000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user")
      return json({ error: "Send a message first" }, 400);
    while (messages.length && messages[0].role !== "user") messages.shift();

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1500, system: SYSTEM, messages }),
    });
    if (!r.ok) return json({ error: "The AI service returned an error (" + r.status + ")." }, 502);
    const data = await r.json();
    const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
    return json({ text: text || "…" });
  },
};
