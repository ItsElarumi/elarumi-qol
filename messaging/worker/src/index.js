const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const encoder = new TextEncoder();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function b64url(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64url(value) {
  const s = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(s + "=".repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
}
async function sha256(value) {
  return b64url(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
function randomToken(bytes = 32) {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return b64url(data);
}
function cookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const match = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : "";
}
function setCookie(name, value, maxAge) {
  return name + "=" + encodeURIComponent(value) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
function clearCookie(name) {
  return name + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}
function originAllowed(request, env) {
  const configured = new URL(env.APP_ORIGIN).origin;
  const supplied = request.headers.get("origin");
  return new URL(request.url).origin === configured && (!supplied || supplied === configured);
}
function requireOrigin(request, env) {
  if (!originAllowed(request, env)) throw new Error("origin");
}
async function getSession(request, env) {
  const token = cookie(request, "elarumi_session");
  if (!token || token.length < 40) return null;
  const row = await env.DB.prepare(
    "SELECT users.id, users.handle, users.display_name, users.minecraft_gamertag, users.gamertag_status FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?"
  ).bind(await sha256(token), Math.floor(Date.now() / 1000)).first();
  return row || null;
}
async function requireSession(request, env) {
  const user = await getSession(request, env);
  if (!user) throw new Error("unauthorized");
  return user;
}
async function validateIdToken(token, expectedNonce, env) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("token");
  const header = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("token");
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== env.MICROSOFT_CLIENT_ID || claims.nonce !== expectedNonce ||
      !claims.sub || !claims.tid || !/^[0-9a-f-]{36}$/i.test(claims.tid) ||
      claims.iss !== "https://login.microsoftonline.com/" + claims.tid + "/v2.0" ||
      !claims.exp || claims.exp <= now || (claims.nbf && claims.nbf > now)) throw new Error("claims");

  const jwksResponse = await fetch("https://login.microsoftonline.com/consumers/discovery/v2.0/keys");
  if (!jwksResponse.ok) throw new Error("jwks");
  const jwks = await jwksResponse.json();
  const jwk = jwks.keys.find(k => k.kid === header.kid && k.kty === "RSA");
  if (!jwk) throw new Error("key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, fromB64url(parts[2]), encoder.encode(parts[0] + "." + parts[1])
  );
  if (!valid) throw new Error("signature");
  return claims;
}
async function startLogin(request, env) {
  const state = randomToken(), nonce = randomToken(), verifier = randomToken(48);
  const challenge = await sha256(verifier);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM oauth_states WHERE expires_at<=?").bind(now).run();
  await env.DB.prepare("INSERT INTO oauth_states(state_hash,nonce,code_verifier,expires_at) VALUES(?,?,?,?)")
    .bind(await sha256(state), nonce, verifier, now + 600).run();
  const redirect = env.APP_ORIGIN.replace(/\/$/, "") + "/auth/callback";
  const url = new URL("https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize");
  url.search = new URLSearchParams({
    client_id: env.MICROSOFT_CLIENT_ID,
    response_type: "code",
    redirect_uri: redirect,
    response_mode: "query",
    scope: "openid profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256"
  }).toString();
  return new Response(null, {
    status: 302,
    headers: { location: url.toString(), "set-cookie": setCookie("elarumi_oauth_state", state, 600), "cache-control": "no-store" }
  });
}
async function finishLogin(request, env, url) {
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  if (!state || !code || state !== cookie(request, "elarumi_oauth_state")) {
    return new Response("Sign-in could not be completed. Please try again.", { status: 400 });
  }
  const stateHash = await sha256(state);
  const record = await env.DB.prepare("SELECT nonce,code_verifier FROM oauth_states WHERE state_hash=? AND expires_at>?")
    .bind(stateHash, Math.floor(Date.now() / 1000)).first();
  if (!record) return new Response("Sign-in expired. Please try again.", { status: 400 });
  await env.DB.prepare("DELETE FROM oauth_states WHERE state_hash=?").bind(stateHash).run();

  const redirect = env.APP_ORIGIN.replace(/\/$/, "") + "/auth/callback";
  const tokenResponse = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.MICROSOFT_CLIENT_ID,
      client_secret: env.MICROSOFT_CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirect,
      code_verifier: record.code_verifier,
      scope: "openid profile"
    })
  });
  if (!tokenResponse.ok) return new Response("Microsoft sign-in failed. Please try again.", { status: 401 });
  const tokenData = await tokenResponse.json();
  const claims = await validateIdToken(tokenData.id_token, record.nonce, env);
  const subjectHash = await sha256(claims.iss + "|" + claims.sub);
  const now = Math.floor(Date.now() / 1000);
  const id = crypto.randomUUID();
  const display = String(claims.name || "Microsoft account").slice(0, 80);
  const handle = "player_" + id.replace(/-/g, "").slice(0, 10);
  await env.DB.prepare(
    "INSERT OR IGNORE INTO users(id,microsoft_subject_hash,display_name,handle,created_at,updated_at) VALUES(?,?,?,?,?,?)"
  ).bind(id, subjectHash, display, handle, now, now).run();
  const user = await env.DB.prepare("SELECT id FROM users WHERE microsoft_subject_hash=?").bind(subjectHash).first();
  const session = randomToken(48);
  const days = Math.min(30, Math.max(1, Number(env.SESSION_DAYS || 7)));
  await env.DB.prepare("INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)")
    .bind(await sha256(session), user.id, now + days * 86400, now).run();
  const headers = new Headers({
    location: env.APP_ORIGIN.replace(/\/$/, "/"),
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY"
  });
  headers.append("set-cookie", setCookie("elarumi_session", session, days * 86400));
  headers.append("set-cookie", clearCookie("elarumi_oauth_state"));
  return new Response(null, { status: 302, headers });
}
async function api(request, env, url) {
  requireOrigin(request, env);
  const user = await requireSession(request, env);
  if (url.pathname === "/api/me" && request.method === "GET") return json({ user });
  if (url.pathname === "/api/profile" && request.method === "PUT") {
    const data = await request.json();
    const handle = String(data.handle || "").trim().toLowerCase();
    const gamertag = String(data.minecraftGamertag || "").trim();
    if (!/^[a-z0-9_]{3,20}$/.test(handle)) return json({ error: "Handle must be 3–20 characters: letters, numbers, underscore." }, 400);
    if (gamertag.length > 32 || /[\r\n<>]/.test(gamertag)) return json({ error: "Invalid gamertag." }, 400);
    try {
      await env.DB.prepare("UPDATE users SET handle=?,minecraft_gamertag=?,gamertag_status='unverified',updated_at=? WHERE id=?")
        .bind(handle, gamertag || null, Math.floor(Date.now() / 1000), user.id).run();
    } catch { return json({ error: "That handle is already taken." }, 409); }
    return json({ ok: true });
  }
  if (url.pathname === "/api/users" && request.method === "GET") {
    const handle = (url.searchParams.get("handle") || "").trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(handle)) return json({ error: "Enter a valid handle." }, 400);
    const found = await env.DB.prepare("SELECT id,handle,display_name,minecraft_gamertag,gamertag_status FROM users WHERE handle=?")
      .bind(handle).first();
    return found ? json({ user: found }) : json({ error: "User not found." }, 404);
  }
  if (url.pathname === "/api/messages" && request.method === "GET") {
    const other = url.searchParams.get("with") || "";
    const recipient = await env.DB.prepare("SELECT id FROM users WHERE handle=? COLLATE NOCASE").bind(other).first();
    if (!recipient) return json({ error: "User not found." }, 404);
    const blocked = await env.DB.prepare("SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)")
      .bind(user.id, recipient.id, recipient.id, user.id).first();
    if (blocked) return json({ error: "Messaging is unavailable." }, 403);
    const rows = await env.DB.prepare(
      "SELECT messages.id,messages.body,messages.created_at,sender.handle AS sender_handle FROM messages JOIN users sender ON sender.id=messages.sender_id WHERE (sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?) ORDER BY created_at DESC LIMIT 100"
    ).bind(user.id, recipient.id, recipient.id, user.id).all();
    return json({ messages: (rows.results || []).reverse() });
  }
  if (url.pathname === "/api/messages" && request.method === "POST") {
    const data = await request.json();
    const handle = String(data.to || "").trim().toLowerCase();
    const body = String(data.body || "").trim();
    if (!/^[a-z0-9_]{3,20}$/.test(handle) || !body || body.length > 1000) return json({ error: "Enter a valid recipient and a message of 1–1,000 characters." }, 400);
    const recipient = await env.DB.prepare("SELECT id FROM users WHERE handle=? COLLATE NOCASE").bind(handle).first();
    if (!recipient || recipient.id === user.id) return json({ error: "Recipient not found." }, 404);
    const blocked = await env.DB.prepare("SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)")
      .bind(user.id, recipient.id, recipient.id, user.id).first();
    if (blocked) return json({ error: "Messaging is unavailable." }, 403);
    const now = Math.floor(Date.now() / 1000), bucket = Math.floor(now / 60);
    await env.DB.prepare("DELETE FROM rate_limits WHERE bucket<?").bind(bucket - 10).run();
    await env.DB.prepare("INSERT INTO rate_limits(user_id,bucket,count) VALUES(?,?,1) ON CONFLICT(user_id,bucket) DO UPDATE SET count=count+1")
      .bind(user.id, bucket).run();
    const rate = await env.DB.prepare("SELECT count FROM rate_limits WHERE user_id=? AND bucket=?").bind(user.id, bucket).first();
    if (rate.count > 10) return json({ error: "Message limit reached. Try again in a minute." }, 429);
    await env.DB.prepare("INSERT INTO messages(id,sender_id,recipient_id,body,created_at) VALUES(?,?,?,?,?)")
      .bind(crypto.randomUUID(), user.id, recipient.id, body, now).run();
    return json({ ok: true }, 201);
  }
  if (url.pathname === "/api/messages" && request.method === "DELETE") {
    const otherHandle = url.searchParams.get("with") || "";
    const other = await env.DB.prepare("SELECT id FROM users WHERE handle=? COLLATE NOCASE").bind(otherHandle).first();
    if (!other) return json({ error: "User not found." }, 404);
    await env.DB.prepare("DELETE FROM messages WHERE (sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?)")
      .bind(user.id, other.id, other.id, user.id).run();
    return json({ ok: true });
  }
  if (url.pathname === "/api/account" && request.method === "DELETE") {
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(user.id).run();
    const headers = new Headers({ "cache-control": "no-store" });
    headers.append("set-cookie", clearCookie("elarumi_session"));
    return new Response(null, { status: 204, headers });
  }
  if (url.pathname === "/api/blocks" && request.method === "POST") {
    const data = await request.json();
    const target = await env.DB.prepare("SELECT id FROM users WHERE handle=? COLLATE NOCASE").bind(String(data.handle || "")).first();
    if (!target || target.id === user.id) return json({ error: "User not found." }, 404);
    await env.DB.prepare("INSERT OR IGNORE INTO blocks(blocker_id,blocked_id,created_at) VALUES(?,?,?)")
      .bind(user.id, target.id, Math.floor(Date.now() / 1000)).run();
    return json({ ok: true });
  }
  if (url.pathname === "/api/reports" && request.method === "POST") {
    const data = await request.json();
    const target = await env.DB.prepare("SELECT id FROM users WHERE handle=? COLLATE NOCASE").bind(String(data.handle || "")).first();
    const category = String(data.category || "").slice(0, 40);
    const details = String(data.details || "").slice(0, 1000);
    if (!target || target.id === user.id || !category) return json({ error: "Invalid report." }, 400);
    await env.DB.prepare("INSERT INTO reports(id,reporter_id,reported_id,category,details,created_at) VALUES(?,?,?,?,?,?)")
      .bind(crypto.randomUUID(), user.id, target.id, category, details, Math.floor(Date.now() / 1000)).run();
    return json({ ok: true }, 201);
  }
  return json({ error: "Not found." }, 404);
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/auth/login" && request.method === "GET") {
        if (!env.MICROSOFT_CLIENT_ID || !env.MICROSOFT_CLIENT_SECRET || !env.DB) return new Response("Messaging service is not configured yet.", { status: 503 });
        return await startLogin(request, env);
      }
      if (url.pathname === "/auth/callback" && request.method === "GET") return await finishLogin(request, env, url);
      if (url.pathname === "/auth/logout" && request.method === "POST") {
        requireOrigin(request, env);
        const session = cookie(request, "elarumi_session");
        if (session) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(session)).run();
        return new Response(null, { status: 204, headers: { "set-cookie": clearCookie("elarumi_session"), "cache-control": "no-store" } });
      }
      if (url.pathname.startsWith("/api/")) return await api(request, env, url);
      if (url.pathname === "/health") return json({ ok: true, service: "elarumi-messaging", stage: "web-companion-preview" });
      if (env.ASSETS) {
        const asset = await env.ASSETS.fetch(request);
        const headers = new Headers(asset.headers);
        headers.set("content-security-policy", "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://login.microsoftonline.com; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:");
        headers.set("referrer-policy", "no-referrer");
        headers.set("x-content-type-options", "nosniff");
        headers.set("x-frame-options", "DENY");
        headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
        headers.set("cross-origin-opener-policy", "same-origin");
        headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
        return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
      }
      return new Response("Not found", { status: 404 });
    } catch (error) {
      if (error.message === "origin") return json({ error: "Origin not allowed." }, 403);
      if (error.message === "unauthorized") return json({ error: "Sign in with Microsoft first." }, 401);
      return json({ error: "Request could not be completed." }, 500);
    }
  }
};
