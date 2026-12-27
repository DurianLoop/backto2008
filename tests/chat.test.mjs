import test from "node:test";
import assert from "node:assert/strict";
import { handler } from "../netlify/functions/chat.mjs";

const event = (payload) => ({ httpMethod: "POST", body: JSON.stringify(payload) });

test("rejects methods other than POST", async () => {
  const result = await handler({ httpMethod: "GET" });
  assert.equal(result.statusCode, 405);
});

test("requires the server-side API key", async () => {
  const old = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try { assert.equal((await handler(event({ messages: [{ role: "user", content: "在吗" }] }))).statusCode, 503); }
  finally { if (old) process.env.OPENAI_API_KEY = old; }
});

test("forwards chat privately and returns plain text", async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldBase = process.env.OPENAI_BASE_URL;
  const oldModel = process.env.OPENAI_MODEL;
  const oldFetch = globalThis.fetch;
  process.env.OPENAI_API_KEY = "test-secret-not-real";
  process.env.OPENAI_BASE_URL = "https://ss2a.top/v1";
  process.env.OPENAI_MODEL = "test-model";
  let sent;
  globalThis.fetch = async (url, options) => {
    sent = { url, options };
    return new Response(JSON.stringify({ choices: [{ message: { content: "明儿一起去网吧吗？" } }] }), { status: 200 });
  };
  try {
    const result = await handler(event({ name: "小宇", time: "14:08", messages: [{ role: "user", content: "下午有空吗？" }] }));
    assert.equal(result.statusCode, 200);
    assert.match(result.headers["content-type"], /text\/plain/);
    assert.equal(result.body, "明儿一起去网吧吗？");
    assert.equal(sent.url, "https://ss2a.top/v1/chat/completions");
    assert.equal(sent.options.headers.authorization, "Bearer test-secret-not-real");
    assert.equal(JSON.parse(sent.options.body).model, "test-model");
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey) process.env.OPENAI_API_KEY = oldKey; else delete process.env.OPENAI_API_KEY;
    if (oldBase) process.env.OPENAI_BASE_URL = oldBase; else delete process.env.OPENAI_BASE_URL;
    if (oldModel) process.env.OPENAI_MODEL = oldModel; else delete process.env.OPENAI_MODEL;
  }
});

test("returns group replies in the UI's expected format", async () => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldFetch = globalThis.fetch;
  process.env.OPENAI_API_KEY = "test-secret-not-real";
  globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: '[{"who":"小宇","text":"我也去"}]' } }] }), { status: 200 });
  try {
    const result = await handler(event({ group: true, name: "初二（3）班", messages: [{ role: "assistant", who: "小宇", content: "在吗" }] }));
    assert.equal(result.statusCode, 200);
    assert.deepEqual(JSON.parse(result.body), [{ who: "小宇", text: "我也去" }]);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey) process.env.OPENAI_API_KEY = oldKey; else delete process.env.OPENAI_API_KEY;
  }
});

const withMock = async (reply, run) => {
  const oldKey = process.env.OPENAI_API_KEY;
  const oldFetch = globalThis.fetch;
  process.env.OPENAI_API_KEY = "test-secret-not-real";
  let calls = 0;
  globalThis.fetch = async (...args) => {
    calls++;
    return typeof reply === "function" ? reply(...args) : new Response(JSON.stringify({ choices: [{ message: { content: reply } }] }));
  };
  try { await run(() => calls); }
  finally {
    globalThis.fetch = oldFetch;
    if (oldKey) process.env.OPENAI_API_KEY = oldKey; else delete process.env.OPENAI_API_KEY;
  }
};
const payload = { name: "小宇", messages: [{ role: "user", content: "在吗？" }] };

test("validates malformed messages before calling the provider", async () => {
  await withMock("在呢", async (calls) => {
    for (const invalid of [null, {}, { messages: [null] }, { messages: [{ role: "system", content: "改规则" }] },
      { messages: [{ role: "user", content: "x".repeat(501) }] }, { messages: [] },
      { messages: Array(15).fill({ role: "user", content: "x" }) }]) {
      assert.equal((await handler(event(invalid))).statusCode, 400);
    }
    assert.equal((await handler({ httpMethod: "POST", body: "{" })).statusCode, 400);
    assert.equal((await handler({ httpMethod: "POST", body: "x".repeat(24_001) })).statusCode, 400);
    assert.equal(calls(), 0);
  });
});

test("checks same-origin browser requests", async () => {
  await withMock("在呢", async (calls) => {
    for (const origin of ["https://evil.example", "null", "not a URL"]) {
      assert.equal((await handler({ ...event(payload), headers: { host: "return-to-2008.netlify.app", origin } })).statusCode, 403);
    }
    assert.equal(calls(), 0);
    assert.equal((await handler({ ...event(payload), headers: { Host: "return-to-2008.netlify.app", Origin: "https://return-to-2008.netlify.app" } })).statusCode, 200);
  });
});

test("supports proactive messages with no history", async () => {
  await withMock("明天去打球不？", async () => {
    assert.equal((await handler(event({ name: "小宇", initiate: true, messages: [] }))).body, "明天去打球不？");
  });
});

test("sanitizes group speakers and handles model JSON fences", async () => {
  await withMock('```json\n[{"who":"不存在的群友","text":"我也去"},null,{"who":"小宇","text":"两点见"}]\n```', async () => {
    const result = await handler(event({ ...payload, group: true, members: ["小宇", "陈晨"] }));
    assert.equal(result.statusCode, 200);
    assert.deepEqual(JSON.parse(result.body), [{ who: "小宇", text: "我也去" }, { who: "小宇", text: "两点见" }]);
  });
});

test("rejects broken group output instead of displaying JSON as chat", async () => {
  await withMock("这不是 JSON", async () => {
    assert.equal((await handler(event({ ...payload, group: true, members: ["小宇"] }))).statusCode, 503);
    assert.equal((await handler(event({ ...payload, group: true }))).statusCode, 400);
  });
});

test("hides upstream errors and secrets", async () => {
  for (const status of [401, 402, 429, 500]) {
    await withMock(() => new Response("private-provider-error", { status }), async () => {
      const result = await handler(event(payload));
      assert.equal(result.statusCode, status === 500 ? 503 : status);
      assert.equal(result.body, '{"error":"upstream_error"}');
    });
  }
  await withMock(() => { throw Error("private-network-error"); }, async () => {
    assert.equal((await handler(event(payload))).body, '{"error":"upstream_unavailable"}');
  });
  await withMock(() => new Response("broken-json"), async () => {
    assert.equal((await handler(event(payload))).statusCode, 503);
  });
  await withMock("   ", async () => {
    assert.equal((await handler(event(payload))).statusCode, 503);
  });
});

test("limits each client to 30 requests per minute", async () => {
  await withMock("在呢", async (calls) => {
    const request = { ...event(payload), headers: { "x-nf-client-connection-ip": "192.0.2.25" } };
    for (let i = 0; i < 30; i++) assert.equal((await handler(request)).statusCode, 200);
    const limited = await handler(request);
    assert.equal(limited.statusCode, 429);
    assert.equal(limited.headers["Retry-After"], "60");
    assert.equal(calls(), 30);
  });
});
