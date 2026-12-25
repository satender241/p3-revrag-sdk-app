// GET /api/me  -> who is signed in? (401 if nobody)
import { currentUser, sendJson } from "../lib/session.js";

export default function me(req, res) {
  const user = currentUser(req);
  if (!user) return sendJson(res, 401, { error: "Nobody is signed in" });
  sendJson(res, 200, user);
}
