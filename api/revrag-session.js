// POST /api/revrag-session  -> a short-lived RevRag token for the signed-in customer
//
// This is the most important file of P3. The secret server key (rvsk_...) stays here, on the backend.
// The browser only ever gets a token that expires after a short time.
import { currentUser, sendJson } from "../lib/session.js";

export default async function revragSession(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST" });

  // 401 means only one thing to the SDK: nobody is signed in.
  const user = currentUser(req);
  if (!user) return sendJson(res, 401, { error: "Nobody is signed in" });

  if (!process.env.REVRAG_SERVER_KEY) return sendJson(res, 503, { error: "REVRAG_SERVER_KEY is not set on the backend" });

  let reply;
  try {
    reply = await fetch(`${process.env.REVRAG_EMBED_URL || "https://embed.revrag.ai"}/embedded-agent/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.REVRAG_SERVER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ app_user_id: user.id }), // from our own cookie, never from the browser's request
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("[revrag-session] could not reach RevRag:", error.message);
    return sendJson(res, 502, { error: "Could not reach RevRag" });
  }

  // Never pass RevRag's own 401 on: the SDK would think the customer signed out.
  if (!reply.ok) {
    console.error("[revrag-session] RevRag answered", reply.status);
    return sendJson(res, 502, { error: `RevRag answered ${reply.status}` });
  }
  const { session_token, expires_in } = await reply.json();
  sendJson(res, 200, { session_token, expires_in });
}
