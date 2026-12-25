// Agent: HIDDEN here (this screen is for staff). It is the P1 page, reused: it lists the calls from the P1 API.
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_CALLS_API_URL || "https://p1-call-log.onrender.com";

export default function Calls() {
  const [calls, setCalls] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading", "ready" or "error"

  async function loadCalls() {
    setStatus("loading");
    try {
      const reply = await fetch(`${API_URL}/calls`);
      if (!reply.ok) throw new Error(`status ${reply.status}`);
      setCalls(await reply.json());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    loadCalls();
  }, []);

  return (
    <section className="card">
      <h1>Call log (from P1)</h1>
      <button className="quiet" onClick={loadCalls} disabled={status === "loading"}>Refresh</button>
      {status === "loading" && <p className="note">Asking the P1 API… its free server sleeps, so the first load can take a minute.</p>}
      {status === "error" && <p className="note error">Couldn’t load the calls from {API_URL}. Press Refresh to try again.</p>}
      {status === "ready" && calls.length === 0 && <p className="note">No calls yet.</p>}
      {status === "ready" && (
        <ul className="calls">
          {calls.map((call) => (
            <li key={call.id}>
              <strong>{call.caller}</strong>{" "}
              <span className="meta">
                #{call.id} · {new Date(call.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
              </span>
              <p>{call.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
