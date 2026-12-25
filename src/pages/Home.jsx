// Agent: SHOWN here.
import { Link } from "react-router-dom";

export default function Home({ user }) {
  return (
    <section className="card">
      <h1>Business loans for small shops</h1>
      <p>Hi {user.name}. Borrow ₹50,000 to ₹10,00,000 for stock, machines or a shop renovation.</p>
      <ul className="plain">
        <li>Interest: 18% a year (demo number)</li>
        <li>Time to repay: 12, 24 or 36 months</li>
        <li>Documents: PAN card and 6 months of bank statements</li>
      </ul>
      <div className="row">
        <Link className="button" to="/loan">See my monthly payment</Link>
        <Link className="button quiet" to="/apply">Apply now</Link>
      </div>
      <p className="meta">Have a question? Tap the round voice button and ask.</p>
    </section>
  );
}
