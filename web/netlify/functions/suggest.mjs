// POST /.netlify/functions/suggest  { email, digest, handle }
// Env: ANTHROPIC_API_KEY (required), ANTHROPIC_MODEL, PER_EMAIL_DAILY (3), PER_IP_DAILY (10), GLOBAL_DAILY (200), BRAND_CTA_URL
import { getStore } from "@netlify/blobs";

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function bump(store, key, limit) {
  const n = Number((await store.get(key)) || 0);
  if (n >= limit) return false;
  await store.set(key, String(n + 1));
  return true;
}

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "POST only" });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: "Bad JSON" }); }
  const email = String(body.email || "").trim().toLowerCase();
  const digest = String(body.digest || "").slice(0, 12000);
  const handle = String(body.handle || "").slice(0, 60);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Valid email required" });
  if (digest.length < 20) return json(400, { error: "No commits to write about" });

  const env = (k, d) => process.env[k] || d;
  const day = new Date().toISOString().slice(0, 10);
  const ip = context.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const store = getStore("rate-limits");
  if (!(await bump(store, `g:${day}`, Number(env("GLOBAL_DAILY", 200)))))
    return json(429, { error: "Daily demo limit reached. Try tomorrow, or run the open-source version." });
  if (!(await bump(store, `e:${day}:${email}`, Number(env("PER_EMAIL_DAILY", 3)))))
    return json(429, { error: "You've used today's free generations." });
  if (!(await bump(store, `i:${day}:${ip}`, Number(env("PER_IP_DAILY", 10)))))
    return json(429, { error: "Too many requests from this network today." });

  const system = `You turn a developer's recent git commits into marketing content for their business.
Return ONLY valid JSON: {"suggestions":[{"title":"","angle":"","linkedin":"","blog_outline":[""]}]} with exactly 3 suggestions.
- Each suggestion = a different story angle (e.g. problem solved, lesson learned, behind-the-scenes build, customer outcome).
- "linkedin": ready-to-post, under 1200 characters, strong first line, short paragraphs, no emojis, max 3 hashtags.
- "blog_outline": 4-6 section headings with one-line notes.
- Write like a builder, specific and plain. No hype words (revolutionary, game-changer, unlock, leverage, delve).
- Never invent features, metrics or customers not implied by the commits. Never include secrets, keys, emails or personal names found in commits.`;

  const headers = {
    "x-api-key": env("ANTHROPIC_API_KEY", ""),
    "anthropic-version": "2023-06-01",
    "content-type": "application/json",
  };
  const call = (model) => fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      max_tokens: 3000,
      system,
      messages: [{ role: "user", content: `GitHub user: ${handle}\n\nCommit digest:\n${digest}` }],
    }),
  });
  let model = env("ANTHROPIC_MODEL", "claude-sonnet-4-5");
  let r = await call(model);
  if (r.status === 404) {
    // Configured model retired/unknown: pick the newest Sonnet this key can use.
    const m = await fetch("https://api.anthropic.com/v1/models?limit=100", { headers });
    const list = m.ok ? (await m.json()).data || [] : [];
    const pick = list.find((x) => /sonnet/i.test(x.id)) || list[0];
    if (pick) { model = pick.id; r = await call(model); }
    else if (!m.ok) model += ` (model list failed: ${m.status})`;
  }
  if (!r.ok) {
    const raw = await r.text();
    let detail = raw.slice(0, 300);
    try { detail = JSON.parse(raw).error?.message || detail; } catch {}
    console.error("Anthropic error", r.status, model, detail);
    return json(502, { error: "AI service error", status: r.status, model, detail });
  }
  const data = await r.json();
  const text = (data.content || []).map((c) => c.text || "").join("");
  const m = text.match(/\{[\s\S]*\}/);
  try {
    const parsed = JSON.parse(m ? m[0] : text);
    return json(200, { ...parsed, cta_url: env("BRAND_CTA_URL", "https://calendar.app.google/C8Er4QVaYrBz39cEA") });
  } catch {
    console.error("Parse error", text.slice(0, 300));
    return json(502, { error: "Could not parse AI output", detail: text.slice(0, 200) });
  }
};
