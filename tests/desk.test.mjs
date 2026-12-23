// node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { onRequestGet } from "../functions/api/desk.js";

const accounts = (user) => ({ fetch: async () => new Response(JSON.stringify({ user })) });
const DESK = { get: async (key) => (key === "desk:story-1" ? { angle: "x" } : null) };
const call = (env, query = "?id=story-1", cookie = "fyf_session=a") =>
  onRequestGet({ env, request: new Request("https://news.fundyourfreedom.in/api/desk" + query, { headers: { cookie } }) });

test("only a signed-in distributor gets notes", async () => {
  assert.equal((await call({ ACCOUNTS: accounts({ isMfd: true }), DESK }, "?id=story-1", "")).status, 401);
  assert.equal((await call({ ACCOUNTS: accounts(null), DESK })).status, 401);
  assert.equal((await call({ ACCOUNTS: accounts({ isMfd: false }), DESK })).status, 403);
  assert.equal((await call({ ACCOUNTS: accounts({ isMfd: "true" }), DESK })).status, 403);
  const ok = await call({ ACCOUNTS: accounts({ isMfd: true }), DESK });
  assert.equal(ok.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await ok.json(), { note: { angle: "x" } });
});

test("fails closed and rejects odd ids", async () => {
  assert.equal((await call({ DESK })).status, 503);
  assert.equal((await call({ ACCOUNTS: { fetch: async () => { throw new Error("down"); } }, DESK })).status, 503);
  assert.equal((await call({ ACCOUNTS: accounts({ isMfd: true }), DESK }, "?id=../secret")).status, 400);
});
