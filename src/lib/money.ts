// Amounts are added and compared in paisa (1 taka = 100 paisa). Whole numbers
// avoid floating point errors such as 0.1 + 0.2 = 0.30000000000000004.

export function toPaisa(taka: number): number {
  return Math.round(taka * 100);
}

export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

export function hasAtMostTwoDecimals(taka: number): boolean {
  return Number(taka.toFixed(2)) === taka;
}

// en-IN gives the lakh grouping used in Bangladesh: 1,28,500.00
const formatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBDT(taka: number): string {
  return `৳${formatter.format(taka)}`;
}
