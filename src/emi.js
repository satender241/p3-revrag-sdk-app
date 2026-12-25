// The standard monthly payment (EMI) formula.
export function monthlyPayment(amount, yearlyPercent, months) {
  const rate = yearlyPercent / 12 / 100;
  const growth = (1 + rate) ** months;
  return (amount * rate * growth) / (growth - 1);
}
