// POST /api/logout  -> signs out
import { clearLoginCookie, sendJson } from "../lib/session.js";

export default function logout(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST" });
  clearLoginCookie(res);
  sendJson(res, 200, { ok: true });
}
