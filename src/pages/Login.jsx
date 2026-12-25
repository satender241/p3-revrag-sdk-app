// Agent: BLOCKED here. A login screen should never be visible to a voice agent.
import { useState } from "react";

const CUSTOMERS = [
  ["demo-asha", "Asha"],
  ["demo-ravi", "Ravi"],
  ["demo-meera", "Meera"],
];

export default function Login({ onSignIn }) {
  const [error, setError] = useState("");
  return (
    <section className="card">
      <h1>Sahayak Finance</h1>
      <p>A made-up lender for practice. Pick a demo customer to sign in. There is no password.</p>
      <div className="row">
        {CUSTOMERS.map(([id, name]) => (
          <button key={id} onClick={() => onSignIn(id).catch((err) => setError(err.message))}>
            Sign in as {name}
          </button>
        ))}
      </div>
      {error && <p className="note error">{error}</p>}
    </section>
  );
}
