// Indicative mid-market rate on 2026-12-18; converted retail prices are rounded to $10.
export const INR_PER_USD = 92.31;

export function convertInrToUsd(amount: number) {
  return Math.round(amount / INR_PER_USD / 10) * 10;
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
