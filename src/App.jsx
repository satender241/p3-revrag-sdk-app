// The app's frame: checks who is signed in, draws the menu, and picks the screen from the URL.
// Every screen has its own URL, because the RevRag SDK names screens by their URL.
import { useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import AgentStatus from "./AgentStatus.jsx";
import { setAgentUser } from "./revrag.js";
import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import Loan from "./pages/Loan.jsx";
import Apply from "./pages/Apply.jsx";
import Calls from "./pages/Calls.jsx";
import Payment from "./pages/Payment.jsx";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking, null = signed out

  // When the app opens, ask the backend who is signed in, then tell the agent.
  useEffect(() => {
    fetch("/api/me")
      .then((reply) => (reply.ok ? reply.json() : null))
      .catch(() => null)
      .then((found) => {
        setUser(found);
        if (found) setAgentUser(found.id);
      });
  }, []);

  async function signIn(userId) {
    const reply = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });
    if (!reply.ok) throw new Error(`Login failed (status ${reply.status}).`);
    const signedIn = await reply.json();
    setUser(signedIn);
    await setAgentUser(signedIn.id);
  }

  async function signOut() {
    await fetch("/api/logout", { method: "POST" });
    setUser(null);
    await setAgentUser(null);
  }

  if (user === undefined) return <main><p className="note">Opening the app…</p></main>;

  if (!user) {
    return (
      <main>
        <Routes>
          <Route path="/login" element={<Login onSignIn={signIn} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <AgentStatus />
      </main>
    );
  }

  return (
    <main>
      <header>
        <strong className="brand">Sahayak Finance</strong>
        <span className="meta">Hi, {user.name}</span>
        <button className="quiet" onClick={signOut}>Sign out</button>
      </header>
      <nav>
        <NavLink to="/home">Home</NavLink>
        <NavLink to="/loan">Loan plan</NavLink>
        <NavLink to="/apply">Apply</NavLink>
        <NavLink to="/payment">Payment</NavLink>
        <NavLink to="/calls">Call log</NavLink>
      </nav>
      <Routes>
        <Route path="/home" element={<Home user={user} />} />
        <Route path="/loan" element={<Loan />} />
        <Route path="/apply" element={<Apply user={user} />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/calls" element={<Calls />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      <AgentStatus />
    </main>
  );
}
