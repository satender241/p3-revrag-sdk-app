// POST /api/login  {"user_id": "demo-asha"}  -> signs the demo customer in
import { USERS, sendJson, setLoginCookie } from "../lib/session.js";

async function readJson(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body; // on Vercel
  let text = "";
  for await (const piece of req) text += piece; // on your laptop
  return JSON.parse(text || "{}");
}

export default async function login(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST" });
  let body;
  try {
    body = await readJson(req);
  } catch {
    return sendJson(res, 400, { error: "The body is not valid JSON" });
  }
  const user = USERS.find((one) => one.id === body?.user_id);
  if (!user) return sendJson(res, 422, { error: "Unknown demo customer" });
  setLoginCookie(res, user.id);
  sendJson(res, 200, user);
}
