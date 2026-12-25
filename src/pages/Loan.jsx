// Agent: SHOWN here. People often need help to understand a monthly payment.
import { useState } from "react";
import { Link } from "react-router-dom";
import { monthlyPayment } from "../emi.js";

const rupees = (number) => `₹${Math.round(number).toLocaleString("en-IN")}`;

export default function Loan() {
  const [amount, setAmount] = useState(200000);
  const [months, setMonths] = useState(24);
  const emi = monthlyPayment(amount, 18, months);

  return (
    <section className="card">
      <h1>Your loan plan</h1>
      <label htmlFor="loan-amount">Loan amount: {rupees(amount)}</label>
      <input id="loan-amount" type="range" min="50000" max="1000000" step="10000" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      <label htmlFor="loan-months">Time to repay</label>
      <select id="loan-months" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
        <option value={12}>12 months</option>
        <option value={24}>24 months</option>
        <option value={36}>36 months</option>
      </select>
      <p className="big">{rupees(emi)} a month</p>
      <p className="meta">You repay {rupees(emi * months)} in total. Interest is 18% a year (demo number).</p>
      <Link className="button" to="/apply">Continue to apply</Link>
    </section>
  );
}
