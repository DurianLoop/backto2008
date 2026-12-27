const rate = new Map();
const WINDOW = 60_000;
const MAX_CLIENTS = 5_000;

const json = (statusCode, body, extra = {}) => ({
  statusCode,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  body: JSON.stringify(body),
});
const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

// Named export intentionally uses Netlify's Lambda-compatible event API.
// A default export would receive a Fetch Request rather than event.httpMethod.
export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { error: "method_not_allowed" }, { Allow: "POST" });
  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  const origin = headers.origin;
  const host = headers.host;
  if (origin) {
    try {
      const url = new URL(origin);
      if (!host || !["https:", "http:"].includes(url.protocol) || url.host !== host) {
        return json(403, { error: "origin_not_allowed" });
      }
    } catch { return json(403, { error: "origin_not_allowed" }); }
  }
  if (typeof event.body !== "string" || event.body.length > 24_000 || event.isBase64Encoded) {
    return json(400, { error: "invalid_body" });
  }
  let input;
  try { input = JSON.parse(event.body); } catch { return json(400, { error: "invalid_json" }); }
  if (!input || typeof input !== "object" || !Array.isArray(input.messages) || input.messages.length > 14 ||
      input.messages.some((m) => !m || !["user", "assistant"].includes(m.role) ||
        typeof m.content !== "string" || !m.content.trim() || m.content.length > 500)) {
    return json(400, { error: "invalid_messages" });
  }
  if (!input.messages.length && !input.initiate) return json(400, { error: "invalid_messages" });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json(503, { error: "service_not_configured" });
  // Best-effort per-instance limit. Add a gateway/WAF quota before a large public launch.
  const ip = headers["x-nf-client-connection-ip"] || "unknown";
  const now = Date.now();
  for (const [key, times] of rate) if (now - times.at(-1) >= WINDOW) rate.delete(key);
  const recent = (rate.get(ip) || []).filter((time) => now - time < WINDOW);
  if (recent.length >= 30) return json(429, { error: "rate_limited" }, { "Retry-After": "60" });
  if (rate.size >= MAX_CLIENTS && !rate.has(ip)) return json(429, { error: "rate_limited" });
  recent.push(now);
  rate.set(ip, recent);

  const name = text(input.name, 48) || "朋友";
  const history = input.messages.map((m) => ({
    role: m.role,
    content: `${text(m.who, 48) ? `${text(m.who, 48)}：` : ""}${m.content}`,
  }));
  const members = [...new Set([
    ...(Array.isArray(input.members) ? input.members.map((v) => text(v, 48)).filter(Boolean) : []),
    ...input.messages.filter((m) => m.role === "assistant").map((m) => text(m.who, 48)).filter(Boolean),
  ])].slice(0, 20);
  if (input.group && !members.length) return json(400, { error: "invalid_members" });
  const system = `你在扮演一个2008年中国校园即时通讯好友，正在和“ヤ葬愛メ尐爺”聊天。这是怀旧角色扮演，不要主动跳出角色；如果被直接问到真实身份，诚实说明是虚拟聊天角色。当前对话对象是${name}，时间是2008年8月9日${text(input.time, 5)}。用自然、简短、像当年QQ聊天的中文回复，结合上下文，不要编造已发生的事实。可以偶尔用当年常见语气词或颜文字，避免每句都加。${input.initiate ? "这是你主动发起的一句闲聊，控制在20字以内。" : "回复控制在1到3句，像真实好友即时回复。"}${input.group ? `这是QQ群聊天，场景：${text(input.scene, 600)}。只输出一个有效 JSON 数组，例如 [{"who":"群友名称","text":"消息内容"}]，数组包含1到2条，群友名只能从这些人物选择：${JSON.stringify(members)}。` : "只输出聊天内容纯文本。"}`;
  const base = (process.env.OPENAI_BASE_URL || "https://ss2a.top/v1").replace(/\/+$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-6.1-sol";
  const requestBody = JSON.stringify({
    model,
    messages: [{ role: "system", content: system }, ...history],
    temperature: 0.85,
    max_tokens: 220,
  });
  let upstream;
  let networkFailure = false;
  // This compatible API sometimes returns transient 502/503s. Retry only those
  // failures; auth, quota and rate-limit responses should fail immediately.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      upstream = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: requestBody,
        signal: AbortSignal.timeout(8000),
      });
      networkFailure = false;
    } catch {
      networkFailure = true;
      if (attempt === 2) return json(503, { error: "upstream_unavailable" });
    }
    if (!networkFailure && (upstream.ok || [401, 402, 429].includes(upstream.status))) break;
    if (!networkFailure && attempt === 2) return json(503, { error: "upstream_error" });
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
  }
  if (!upstream?.ok) {
    const status = [401, 402, 429].includes(upstream?.status) ? upstream.status : 503;
    return json(status, { error: "upstream_error" });
  }
  let result;
  try { result = await upstream.json(); } catch { return json(503, { error: "invalid_upstream_response" }); }
  const content = text(result?.choices?.[0]?.message?.content, 2000);
  if (!content) return json(503, { error: "empty_response" });
  if (input.group) {
    let rows;
    try {
      const parsed = JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g, ""));
      rows = Array.isArray(parsed) ? parsed : [parsed];
    } catch { return json(503, { error: "invalid_group_response" }); }
    const safe = rows.filter((row) => row && typeof row === "object").slice(0, 2)
      .map((row) => ({ who: members.includes(row.who) ? row.who : members[0], text: text(row.text, 400) }))
      .filter((row) => row.text);
    return safe.length ? json(200, safe) : json(503, { error: "empty_response" });
  }
  return { statusCode: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }, body: content.slice(0, 800) };
}

// Netlify's current ESM runtime invokes the default export with a Web Request.
// Keep the event-shaped named export for local tests and Lambda-style tooling.
export default async function netlifyRequestHandler(request) {
  if (!request || typeof request.method !== "string") return new Response("", { status: 500 });
  const event = {
    httpMethod: request.method,
    headers: Object.fromEntries(request.headers || []),
    body: request.method === "GET" || request.method === "HEAD" ? "" : await request.text(),
    isBase64Encoded: false,
  };
  const result = await handler(event);
  return new Response(result.body || "", { status: result.statusCode || 200, headers: result.headers });
}
