/** Amounts are stored as integer minor units (e.g. paisa for PKR, cents for USD). */
export function formatMoney(amount: number, currency = "PKR"): string {
  const major = amount / 100;

  if (currency === "PKR") {
    return `Rs. ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(major))}`;
  }

  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(major);
}
