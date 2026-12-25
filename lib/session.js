// The login cookie. After login the browser carries "user id + signature".
// The signature is made with SESSION_SECRET, so nobody can change the id and pretend to be someone else.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// Demo customers. A real app would look these up in its database.
export const USERS = [
  { id: "demo-asha", name: "Asha" },
  { id: "demo-ravi", name: "Ravi" },
  { id: "demo-meera", name: "Meera" },
];

const COOKIE = "p3_session";
const laptopSecret = randomBytes(32).toString("hex"); // only for a laptop with no SESSION_SECRET set

function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.VERCEL) throw new Error("SESSION_SECRET is not set");
  return laptopSecret;
}

const sign = (id) => createHmac("sha256", secret()).update(id).digest("hex");

export function setLoginCookie(res, userId) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${COOKIE}=${userId}.${sign(userId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secure}`);
}

export function clearLoginCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

// Who is signed in? Returns the user, or null if nobody is (or if the cookie was tampered with).
export function currentUser(req) {
  const found = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!found) return null;
  const [id, signature = ""] = found[1].split(".");
  const expected = Buffer.from(sign(id));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return USERS.find((user) => user.id === id) || null;
}

export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}
