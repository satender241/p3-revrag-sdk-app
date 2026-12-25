// Agent: SHOWN here, but the PAN box is masked: the agent sees that the box exists, never what is typed in it.
import { useState } from "react";

export default function Apply({ user }) {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <section className="card">
        <h1>Application received</h1>
        <p className="note">Thank you, {user.name}. This is a demo, so nothing was saved or sent anywhere.</p>
        <button onClick={() => setSent(false)}>Start again</button>
      </section>
    );
  }
  return (
    <section className="card">
      <h1>Apply for a loan</h1>
      <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
        <label htmlFor="shop-name">Shop name</label>
        <input id="shop-name" required placeholder="Asha Kirana Store" />
        <label htmlFor="loan-purpose">What is the loan for?</label>
        <select id="loan-purpose" required defaultValue="">
          <option value="" disabled>Choose one</option>
          <option>Buy stock</option>
          <option>Buy a machine</option>
          <option>Renovate the shop</option>
        </select>
        <label htmlFor="pan-number">PAN (type anything, this is a demo)</label>
        <input id="pan-number" data-revrag-mask required placeholder="ABCDE1234F" autoComplete="off" />
        <button type="submit">Send application</button>
      </form>
    </section>
  );
}
