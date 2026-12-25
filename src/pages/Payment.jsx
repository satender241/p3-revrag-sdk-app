// Agent: BLOCKED here. Payment screens must stay private.
export default function Payment() {
  return (
    <section className="card">
      <h1>Pay this month’s instalment</h1>
      <p>Amount due: ₹9,985 (demo number)</p>
      <p className="note">The voice agent is blocked on this screen on purpose, as RevRag’s docs advise for payment screens. No real payment happens here.</p>
    </section>
  );
}
