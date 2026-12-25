// Checks the backend without a real RevRag key: a tiny fake RevRag server stands in for the real one.
// Run with: npm test
import assert from "node:assert/strict";
import http from "node:http";
import { after, before, beforeEach, test } from "node:test";
import login from "../api/login.js";
import logout from "../api/logout.js";
import me from "../api/me.js";
import revragSession from "../api/revrag-session.js";
import { monthlyPayment } from "../src/emi.js";

const KEY = "test-server-key-not-real";
const routes = { "/api/login": login, "/api/logout": logout, "/api/me": me, "/api/revrag-session": revragSession };
let app, fake, site, seen, fakeStatus;

const listen = (server) => new Promise((done) => server.listen(0, "127.0.0.1", () => done(`http://127.0.0.1:${server.address().port}`)));
const post = (path, { body, cookie } = {}) =>
  fetch(site + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
const signIn = async (id) => (await post("/api/login", { body: { user_id: id } })).headers.get("set-cookie").split(";")[0];

before(async () => {
  fake = http.createServer(async (req, res) => {
    let text = "";
    for await (const piece of req) text += piece;
    seen.push({ url: req.url, auth: req.headers.authorization, body: JSON.parse(text) });
    res.statusCode = fakeStatus;
    res.end(JSON.stringify({ session_token: "short-lived-token", expires_in: 900 }));
  });
  app = http.createServer((req, res) => routes[req.url](req, res));
  process.env.REVRAG_EMBED_URL = await listen(fake);
  site = await listen(app);
});
after(() => { app.close(); fake.close(); });
beforeEach(() => { seen = []; fakeStatus = 200; process.env.REVRAG_SERVER_KEY = KEY; });

test("signed out: the token route answers 401 and never calls RevRag", async () => {
  assert.equal((await post("/api/revrag-session")).status, 401);
  assert.equal(seen.length, 0);
});

test("signed in: the customer from the cookie gets a token, and the key stays on the backend", async () => {
  const reply = await post("/api/revrag-session", { cookie: await signIn("demo-asha"), body: { app_user_id: "someone-else" } });
  const text = await reply.text();
  assert.equal(reply.status, 200);
  assert.equal(JSON.parse(text).session_token, "short-lived-token");
  assert.deepEqual(seen, [{ url: "/embedded-agent/sessions", auth: `Bearer ${KEY}`, body: { app_user_id: "demo-asha" } }]);
  assert.ok(!text.includes(KEY));
});

test("a wrong server key becomes 502, not 401, so nobody is signed out by mistake", async () => {
  fakeStatus = 401;
  assert.equal((await post("/api/revrag-session", { cookie: await signIn("demo-ravi") })).status, 502);
});

test("a missing server key gives a clear 503", async () => {
  delete process.env.REVRAG_SERVER_KEY;
  assert.equal((await post("/api/revrag-session", { cookie: await signIn("demo-ravi") })).status, 503);
});

test("a cookie changed by hand is refused", async () => {
  const cookie = (await signIn("demo-asha")).replace("demo-asha", "demo-meera");
  assert.equal((await fetch(site + "/api/me", { headers: { cookie } })).status, 401);
});

test("an unknown customer cannot sign in, and signing out clears the cookie", async () => {
  assert.equal((await post("/api/login", { body: { user_id: "nobody" } })).status, 422);
  assert.match((await post("/api/logout")).headers.get("set-cookie"), /Max-Age=0/);
});

test("the monthly payment formula is right (₹2,00,000, 18%, 24 months)", () => {
  assert.equal(Math.round(monthlyPayment(200000, 18, 24)), 9985);
});
