// AWAKE server: serves the static app and sends reminder notifications.
// Everything under /api/ is handled here; every other path is a static file.
import { DurableObject } from "cloudflare:workers";

const RIPS = {"r1": {"t": "And Life Was Happening", "m": "Ordinary moments are life itself."}, "r2": {"t": "The Sky Behind the Clouds", "m": "Not everything the mind says needs to be believed."}, "r3": {"t": "For the Joy of It", "m": "Not everything needs to lead somewhere."}, "r4": {"t": "A Little Less Certain", "m": "Leave a little room for the unexpected."}, "r5": {"t": "Already Part of It", "m": "You belong to the world you admire."}, "r6": {"t": "As Things Change", "m": "Something doesn't have to last forever to be beautiful."}, "r7": {"t": "In the Meantime", "m": "You don't have to become someone else to begin living."}, "r8": {"t": "Seeing Again", "m": "Even the familiar is new today."}, "r9": {"t": "In Its Own Time", "m": "Growth has its own rhythm."}, "r10": {"t": "So Much to Notice", "m": "There is so much here already."}, "r11": {"t": "Having and Being", "m": "A rich life is a deeply experienced life."}, "r12": {"t": "Whose Dream Is It?", "m": "What does a good life mean to you?"}, "r13": {"t": "A Story About Tomorrow", "m": "Tomorrow is not happening yet."}, "r14": {"t": "The Space Before the Reply", "m": "There is room between hearing and responding."}, "r15": {"t": "More Than a Name", "m": "You are more than your description of yourself."}, "r16": {"t": "The Things We Assume", "m": "There is more than one way to see this."}, "r17": {"t": "The Sound of Silence", "m": "Not every quiet moment needs to be filled."}, "r18": {"t": "Without a Verdict", "m": "A difficult day is not a verdict on your life."}, "r19": {"t": "The Mind's Window", "m": "Notice the window you are looking through."}, "r20": {"t": "The Freedom to Wonder", "m": "Knowing something doesn't have to end the wonder."}, "r21": {"t": "An Unfinished Thought", "m": "Some questions deserve to remain open."}, "r22": {"t": "The Quiet Observer", "m": "Thoughts can be noticed as well as followed."}, "r23": {"t": "Muddy Water", "m": "Clarity sometimes needs space, not effort."}, "r24": {"t": "Moving With the Wind", "m": "There is strength in being flexible."}, "r25": {"t": "The Beautifully Useless", "m": "Not everything beautiful needs to be useful."}, "r26": {"t": "Enough for Now", "m": "Some of what you wished for is already here."}, "r27": {"t": "The Way Around", "m": "A different path is still a path."}, "r28": {"t": "An Unfinished Life", "m": "Life can be meaningful while it is still unfinished."}, "r29": {"t": "A Different Kind of Rest", "m": "Rest doesn't need to earn its place."}, "r30": {"t": "What Is in Your Hands", "m": "Care deeply, without trying to control everything."}, "r31": {"t": "A Day Without a Score", "m": "There are many ways for a day to be worthwhile."}, "r32": {"t": "When the Seasons Turn", "m": "Not every season is a season of blooming."}, "r33": {"t": "Room for Both", "m": "Joy and sadness can belong to the same moment."}, "r34": {"t": "A Little Space to Be", "m": "Love leaves room for another person to be."}, "r35": {"t": "The Gift of Attention", "m": "Being present is a way of caring."}, "r36": {"t": "Everyone Is Becoming", "m": "A person is more than the moment in which you meet them."}, "r37": {"t": "A Place Within", "m": "There is something worth discovering in your own company."}, "r38": {"t": "Letting Someone Change", "m": "Leave room for people to surprise you."}, "r39": {"t": "The Invisible Hands", "m": "No ordinary moment exists entirely on its own."}, "r40": {"t": "When Happiness Visits", "m": "Even difficult days can hold moments of joy."}, "r41": {"t": "A Kindness Without Witnesses", "m": "Small kindnesses quietly shape the world."}, "r42": {"t": "Being Human", "m": "Understanding life and learning to live it take time."}, "r43": {"t": "A World Within a Leaf", "m": "There is more to ordinary things than we usually see."}, "r44": {"t": "An Impossible Ordinary Day", "m": "How extraordinary it is to be here at all."}, "r45": {"t": "Before the Words", "m": "Life is more than our descriptions of it."}, "r46": {"t": "The Things That Don't Ask", "m": "Not everything worth noticing asks for your attention."}, "r47": {"t": "The River Is Never Still", "m": "There is no exact return to yesterday."}, "r48": {"t": "A Little Smaller, a Little Larger", "m": "You are part of something unimaginably vast."}, "r49": {"t": "Just This Once", "m": "Today will never happen in quite this way again."}, "r50": {"t": "Awake", "m": "Being alive is already extraordinary."}};
const ORDER = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "r9", "r10", "r11", "r12", "r13", "r14", "r15", "r16", "r17", "r18", "r19", "r20", "r21", "r22", "r23", "r24", "r25", "r26", "r27", "r28", "r29", "r30", "r31", "r32", "r33", "r34", "r35", "r36", "r37", "r38", "r39", "r40", "r41", "r42", "r43", "r44", "r45", "r46", "r47", "r48", "r49", "r50"];
const ROTATION_START = Date.UTC(2026, 11, 12); // same as todayRip() in index.html
const MAX_REMINDERS = 24;

/* ---------------- small helpers ---------------- */
const enc = new TextEncoder();
const b64u = (buf) => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64u = (s) => {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; } return out;
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/* ---------------- time zones ---------------- */
function partsIn(tz, ms) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const p = {}; for (const { type, value } of f.formatToParts(new Date(ms))) p[type] = value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
}
const offsetAt = (tz, ms) => { const p = partsIn(tz, ms); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; };
function localToUTC(tz, y, m, d, h, mi) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const o1 = offsetAt(tz, guess - offsetAt(tz, guess));
  return guess - o1;
}
export function nextAt(tz, hhmm, rep, after) {
  const [h, mi] = hhmm.split(":").map(Number);
  const p = partsIn(tz, after);
  for (let k = 0; k < 9; k++) {
    const day = new Date(Date.UTC(p.y, p.m - 1, p.d + k));
    const wd = day.getUTCDay();
    if (rep === "weekdays" && (wd === 0 || wd === 6)) continue;
    const t = localToUTC(tz, day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h, mi);
    if (t > after) return t;
  }
  return after + 864e5;
}
export function todayIdIn(tz, ms) {
  const p = partsIn(tz, ms);
  const n = Math.round((Date.UTC(p.y, p.m - 1, p.d) - ROTATION_START) / 864e5);
  return ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length];
}
const validTz = (tz) => { try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; } };

/* ---------------- Web Push (RFC 8291 encryption + RFC 8292 VAPID) ---------------- */
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8));
}
export async function encryptPayload(uaPublicB64, authB64, plaintext) {
  const uaPub = unb64u(uaPublicB64), auth = unb64u(authB64);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const body = concat(enc.encode(plaintext), new Uint8Array([2]));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, body));
  const header = new Uint8Array(21); header.set(salt, 0); new DataView(header.buffer).setUint32(16, 4096); header[20] = asPub.length;
  return concat(header, asPub, ct);
}
export async function makeVapidKeys() {
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return { pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)), jwk: await crypto.subtle.exportKey("jwk", kp.privateKey) };
}
export async function vapidHeader(vapid, endpoint, subject) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", vapid.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + claims));
  return `vapid t=${head}.${claims}.${b64u(sig)}, k=${vapid.pub}`;
}
async function sendPush(vapid, sub, payload, subject) {
  const body = await encryptPayload(sub.p256dh, sub.auth, JSON.stringify(payload));
  const res = await fetch(sub.endpoint, {
    method: "POST", body,
    headers: { Authorization: await vapidHeader(vapid, sub.endpoint, subject), TTL: "14400", Urgency: "normal", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream" },
  });
  let text = ""; if (res.status >= 300) { try { text = (await res.text()).slice(0, 200); } catch (e) {} }
  return { status: res.status, text };
}

/* ---------------- the reminder store (one SQLite Durable Object) ---------------- */
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS subs(id TEXT PRIMARY KEY, endpoint TEXT, p256dh TEXT, auth TEXT, tz TEXT, origin TEXT, created INTEGER);
      CREATE TABLE IF NOT EXISTS rems(sub TEXT, rid TEXT, hhmm TEXT, rep TEXT, next_at INTEGER, PRIMARY KEY(sub, rid));
      CREATE INDEX IF NOT EXISTS rems_next ON rems(next_at);
      CREATE TABLE IF NOT EXISTS pools(sub TEXT PRIMARY KEY, items TEXT, ord TEXT, idx INTEGER);
      CREATE TABLE IF NOT EXISTS log(at INTEGER, kind TEXT, host TEXT, status INTEGER, note TEXT);`);
  }
  async vapid() {
    let v = await this.ctx.storage.get("vapid");
    if (!v) { v = await makeVapidKeys(); await this.ctx.storage.put("vapid", v); }
    return v;
  }
  async subId(endpoint) { return b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint))).slice(0, 32); }
  async schedule() {
    const row = this.sql.exec("SELECT MIN(next_at) AS t FROM rems").one();
    if (row && row.t) await this.ctx.storage.setAlarm(row.t); else await this.ctx.storage.deleteAlarm();
  }
  pickMemo(sub) {
    const row = this.sql.exec("SELECT items, ord, idx FROM pools WHERE sub = ?", sub).toArray()[0];
    if (!row) return null;
    const items = JSON.parse(row.items || "[]"); if (!items.length) return null;
    const ids = items.map((x) => x.id);
    let ord = JSON.parse(row.ord || "[]"), idx = row.idx || 0;
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    ord = ord.filter((id) => ids.includes(id));
    if (idx >= ord.length || !ord.length) {           // cycle finished (or first run): new shuffle, no back-to-back repeat
      const last = ord[ord.length - 1]; ord = shuffle(ids); idx = 0;
      if (ord.length > 1 && ord[0] === last) [ord[0], ord[1]] = [ord[1], ord[0]];
    }
    const it = items.find((x) => x.id === ord[idx]);
    this.sql.exec("UPDATE pools SET ord = ?, idx = ? WHERE sub = ?", JSON.stringify(ord), idx + 1, sub);
    return it;
  }
  payload(rid, tz, now, sub) {
    if (rid === "memo") {
      const it = sub && this.pickMemo(sub);
      if (it && it.kind === "note") return { title: "From your garden", body: it.text, url: RIPS[it.rid] ? "./#" + it.rid : "./#garden", tag: "awake-memo" };
      if (it && RIPS[it.id]) return { title: "From your garden", body: RIPS[it.id].m, url: "./#" + it.id, tag: "awake-memo" };
      rid = "today";                                      // nothing chosen yet: fall back to today's Ripple
    }
    if (rid === "today") {
      const id = todayIdIn(tz, now), r = RIPS[id];
      return { title: "Today’s Ripple", body: r.m, url: "./", tag: "awake-today" };
    }
    const r = RIPS[rid];
    return { title: r.t, body: r.m, url: "./#" + rid, tag: "awake-" + rid };
  }
  remindersFor(id) {
    return this.sql.exec("SELECT rid, hhmm AS time, rep, next_at AS next FROM rems WHERE sub = ? ORDER BY rid", id).toArray();
  }
  async fetch(request) {
    const url = new URL(request.url), path = url.pathname;
    if (path === "/api/push/key") return json({ key: (await this.vapid()).pub });
    if (path === "/api/push/stats") {                   // diagnostics: no endpoints or keys, only counts, schedule and recent results
      const alarm = await this.ctx.storage.getAlarm();
      return json({
        now: Date.now(), alarm,
        devices: this.sql.exec("SELECT COUNT(*) AS n FROM subs").one().n,
        reminders: this.sql.exec("SELECT r.rid, r.hhmm, r.rep, r.next_at, s.tz, substr(s.endpoint, 9, 24) AS host FROM rems r JOIN subs s ON s.id = r.sub ORDER BY r.next_at").toArray(),
        log: this.sql.exec("SELECT at, kind, host, status, note FROM log ORDER BY at DESC LIMIT 30").toArray(),
      });
    }
    if (request.method !== "POST") return json({ error: "method" }, 405);
    let b; try { b = await request.json(); } catch { return json({ error: "bad json" }, 400); }
    const endpoint = b && (b.endpoint || (b.sub && b.sub.endpoint));
    if (!endpoint || !/^https:\/\//.test(endpoint) || endpoint.length > 1000) return json({ error: "endpoint" }, 400);
    const id = await this.subId(endpoint);
    const now = Date.now();

    if (path === "/api/push/remind") {
      const { sub, tz, rid, time, rep } = b;
      if (!sub || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ error: "keys" }, 400);
      if (!validTz(tz)) return json({ error: "tz" }, 400);
      if (!(rid === "today" || rid === "memo" || RIPS[rid])) return json({ error: "rid" }, 400);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time || "")) return json({ error: "time" }, 400);
      if (!["daily", "weekdays", "once"].includes(rep)) return json({ error: "rep" }, 400);
      this.sql.exec("INSERT INTO subs(id, endpoint, p256dh, auth, tz, origin, created) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET p256dh=excluded.p256dh, auth=excluded.auth, tz=excluded.tz, origin=excluded.origin",
        id, endpoint, sub.keys.p256dh, sub.keys.auth, tz, url.origin, now);
      const count = this.sql.exec("SELECT COUNT(*) AS n FROM rems WHERE sub = ? AND rid <> ?", id, rid).one().n;
      if (count >= MAX_REMINDERS) return json({ error: "too many" }, 400);
      const next = nextAt(tz, time, rep, now);
      this.sql.exec("INSERT INTO rems(sub, rid, hhmm, rep, next_at) VALUES(?,?,?,?,?) ON CONFLICT(sub, rid) DO UPDATE SET hhmm=excluded.hhmm, rep=excluded.rep, next_at=excluded.next_at", id, rid, time, rep, next);
      await this.schedule();
      return json({ ok: true, next, reminders: this.remindersFor(id) });
    }
    if (path === "/api/push/pool") {
      const raw = Array.isArray(b.items) ? b.items.slice(0, 200) : [];
      const items = [];
      for (const x of raw) {
        if (!x || typeof x.id !== "string" || x.id.length > 40) continue;
        if (RIPS[x.id]) items.push({ id: x.id, kind: "ripple" });
        else if (x.kind === "note" && typeof x.text === "string" && x.text.trim()) items.push({ id: x.id, kind: "note", text: x.text.trim().slice(0, 300), rid: String(x.rid || "garden").slice(0, 12) });
      }
      const old = this.sql.exec("SELECT ord, idx FROM pools WHERE sub = ?", id).toArray()[0];
      this.sql.exec("INSERT INTO pools(sub, items, ord, idx) VALUES(?,?,?,?) ON CONFLICT(sub) DO UPDATE SET items=excluded.items",
        id, JSON.stringify(items), old ? old.ord : "[]", old ? old.idx : 0);
      return json({ ok: true, count: items.length });
    }
    if (path === "/api/push/list") return json({ reminders: this.remindersFor(id) });
    if (path === "/api/push/remove") {
      if (b.rid === "*") this.sql.exec("DELETE FROM rems WHERE sub = ?", id);
      else this.sql.exec("DELETE FROM rems WHERE sub = ? AND rid = ?", id, String(b.rid || ""));
      await this.schedule();
      return json({ ok: true, reminders: this.remindersFor(id) });
    }
    if (path === "/api/push/test") {
      const s = this.sql.exec("SELECT * FROM subs WHERE id = ?", id).toArray()[0];
      if (!s) return json({ error: "unknown device" }, 404);
      let r;
      try { r = await sendPush(await this.vapid(), s, { title: "AWAKE", body: "Notifications are on. A quiet nudge will arrive at your chosen time.", url: "./", tag: "awake-test" }, s.origin); }
      catch (e) { r = { status: 0, text: e && e.message }; }
      this.note("test", s.endpoint, r.status, r.text);
      return json({ ok: r.status > 0 && r.status < 300, status: r.status, detail: r.text });
    }
    return json({ error: "not found" }, 404);
  }
  note(kind, endpoint, status, note) {
    try {
      this.sql.exec("INSERT INTO log(at, kind, host, status, note) VALUES(?,?,?,?,?)", Date.now(), kind, new URL(endpoint).host, status, String(note || "").slice(0, 200));
      this.sql.exec("DELETE FROM log WHERE at < (SELECT MIN(at) FROM (SELECT at FROM log ORDER BY at DESC LIMIT 100))");
    } catch (e) {}
  }
  async alarm() {
    const now = Date.now();
    const due = this.sql.exec("SELECT r.sub, r.rid, r.hhmm, r.rep, s.endpoint, s.p256dh, s.auth, s.tz, s.origin FROM rems r JOIN subs s ON s.id = r.sub WHERE r.next_at <= ? LIMIT 200", now + 30000).toArray();
    const vapid = due.length ? await this.vapid() : null;
    for (const d of due) {
      let status = 0;
      try { const r = await sendPush(vapid, d, this.payload(d.rid, d.tz, now, d.sub), d.origin); status = r.status; this.note(d.rid, d.endpoint, status, r.text); }
      catch (e) { status = 0; this.note(d.rid, d.endpoint, 0, e && e.message); }
      if (status === 404 || status === 410) {           // device unsubscribed: forget it
        this.sql.exec("DELETE FROM rems WHERE sub = ?", d.sub); this.sql.exec("DELETE FROM pools WHERE sub = ?", d.sub); this.sql.exec("DELETE FROM subs WHERE id = ?", d.sub); continue;
      }
      if (d.rep === "once") this.sql.exec("DELETE FROM rems WHERE sub = ? AND rid = ?", d.sub, d.rid);
      else this.sql.exec("UPDATE rems SET next_at = ? WHERE sub = ? AND rid = ?", nextAt(d.tz, d.hhmm, d.rep, now + 60000), d.sub, d.rid);
    }
    await this.schedule();
  }
}

/* ---------- Garden sync ----------
   Each synced Garden has its own small store, addressed by an id derived from the person's sync code.
   Everything arrives encrypted on the device (AES-GCM, key derived from the same code): this server
   only ever sees opaque bytes, never entries or photos. */
const GID = /^[0-9a-f]{64}$/, PKEY = /^[A-Za-z0-9._-]{1,80}$/;
const MAX_DATA = 1500000, MAX_PHOTO = 1900000, MAX_PHOTOS = 3000;
export class Garden extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS g(k INTEGER PRIMARY KEY CHECK (k = 1), v INTEGER, data BLOB, at INTEGER);
      CREATE TABLE IF NOT EXISTS p(key TEXT PRIMARY KEY, data BLOB, at INTEGER);`);
  }
  async fetch(request) {
    const url = new URL(request.url), parts = url.pathname.split("/"), key = parts[5], m = request.method;
    if (parts.length >= 5 && parts[4] !== "" && !(parts[4] === "p" && key)) return json({ error: "path" }, 404);
    if (!key) {                                          // /api/garden/<gid>
      const row = this.sql.exec("SELECT v, data FROM g WHERE k = 1").toArray()[0];
      if (m === "GET") return row ? new Response(row.data, { headers: { "x-v": String(row.v), "cache-control": "no-store" } }) : json({ v: 0 }, 404);
      if (m === "PUT") {
        const want = parseInt(request.headers.get("x-v") || "0", 10), cur = row ? row.v : 0;
        if (want !== cur) return json({ v: cur, conflict: true }, 409);
        const body = await request.arrayBuffer();
        if (!body.byteLength || body.byteLength > MAX_DATA) return json({ error: "size" }, 413);
        this.sql.exec("INSERT INTO g(k, v, data, at) VALUES(1, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, data = excluded.data, at = excluded.at", cur + 1, body, Date.now());
        return json({ v: cur + 1 });
      }
      if (m === "DELETE") { this.sql.exec("DELETE FROM g"); this.sql.exec("DELETE FROM p"); return json({ ok: true }); }
      return json({ error: "method" }, 405);
    }
    if (parts[4] !== "p" || !PKEY.test(key) || parts.length > 6) return json({ error: "path" }, 404);
    if (m === "GET") {
      const row = this.sql.exec("SELECT data FROM p WHERE key = ?", key).toArray()[0];
      return row ? new Response(row.data, { headers: { "cache-control": "no-store" } }) : json({ error: "missing" }, 404);
    }
    if (m === "PUT") {
      const body = await request.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAX_PHOTO) return json({ error: "size" }, 413);
      const n = this.sql.exec("SELECT COUNT(*) AS n FROM p WHERE key <> ?", key).one().n;
      if (n >= MAX_PHOTOS) return json({ error: "full" }, 507);
      this.sql.exec("INSERT INTO p(key, data, at) VALUES(?, ?, ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data, at = excluded.at", key, body, Date.now());
      return json({ ok: true });
    }
    if (m === "DELETE") { this.sql.exec("DELETE FROM p WHERE key = ?", key); return json({ ok: true }); }
    return json({ error: "method" }, 405);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/garden/")) {       // /api/garden/<gid>[/p/<key>]
      const gid = url.pathname.split("/")[3] || "";
      if (!GID.test(gid)) return json({ error: "id" }, 404);
      return env.GARDEN.get(env.GARDEN.idFromName("g:" + gid)).fetch(request);
    }
    if (url.pathname.startsWith("/api/push/")) {
      const hub = env.HUB.get(env.HUB.idFromName("main"));
      return hub.fetch(request);
    }
    const res = await env.ASSETS.fetch(request);
    const id = url.searchParams.get("g"), r = id && RIPS[id];
    const isPage = url.pathname === "/" || url.pathname === "/index.html";
    if (!r || !isPage || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    // A shared Ripple link (/?g=rN&n=note&f=from): give it its own preview, so the message is one link with the painting and the thought
    const from = (url.searchParams.get("f") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const desc = (from ? from + " passed you a Ripple" : "A Ripple for you") + " · " + r.t;
    const set = (v) => ({ element(e) { e.setAttribute("content", v); } });
    const out = new HTMLRewriter()
      .on('meta[property="og:title"]', set(r.m))
      .on('meta[property="og:description"]', set(desc))
      .on('meta[name="description"]', set(desc))
      .on('meta[property="og:image"]', set(url.origin + "/img/og/" + id + ".jpg?v=2"))
      .on('meta[property="og:url"]', set(url.href))
      .on("title", { element(e) { e.setInnerContent(r.t + " · AWAKE"); } })
      .transform(res);
    const h = new Headers(out.headers); h.set("cache-control", "no-cache");
    return new Response(out.body, { status: out.status, headers: h });
  },
};
