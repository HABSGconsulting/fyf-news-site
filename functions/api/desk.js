// Distributor notes for a story. Released only to a signed-in distributor; fails closed.
//   GET /api/desk          -> { mfd: true }          (is this visitor a distributor?)
//   GET /api/desk?id=slug  -> { note: {...}|null }
// Needs two bindings on the Pages project: ACCOUNTS (service binding to the accounts Worker,
// as on the math site) and DESK (the KV namespace the news engine writes to).

const ME_URL = "https://accounts.fundyourfreedom.in/api/me";

const reply = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", ...headers },
  });
const unavailable = () => reply(503, { error: "The sign-in check is unavailable. Please try again shortly." });

/** Only the fyf_session value is read and forwarded; every other cookie stays here. */
function sessionToken(cookieHeader) {
  for (const part of String(cookieHeader || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0 && part.slice(0, at).trim() === "fyf_session") return part.slice(at + 1).trim();
  }
  return "";
}

export async function onRequestGet({ request, env }) {
  if (!env || !env.ACCOUNTS || typeof env.ACCOUNTS.fetch !== "function") return unavailable();
  const token = sessionToken(request.headers.get("Cookie"));
  if (!token) return reply(401, { error: "Please sign in." });

  let user;
  try {
    const res = await env.ACCOUNTS.fetch(ME_URL, { headers: { cookie: "fyf_session=" + token } });
    if (!res.ok) return unavailable();
    const body = await res.json();
    if (!body || typeof body !== "object" || !("user" in body)) return unavailable();
    user = body.user;
  } catch {
    return unavailable();
  }
  if (!user || typeof user !== "object") return reply(401, { error: "Please sign in." });
  if (user.isMfd !== true) return reply(403, { error: "This view is for distributors." });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return reply(200, { mfd: true });
  if (!/^[\p{L}\p{M}\p{N}-]{1,200}$/u.test(id)) return reply(400, { error: "Unknown story." });
  if (!env.DESK) return unavailable();
  try {
    return reply(200, { note: await env.DESK.get("desk:" + id, "json") });
  } catch {
    return unavailable();
  }
}

export async function onRequest() {
  return reply(405, { error: "Method Not Allowed" }, { Allow: "GET" });
}
