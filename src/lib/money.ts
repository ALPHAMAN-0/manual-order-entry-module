export function toPaisa(taka: number): number {
  return Math.round(taka * 100);
}

export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

export function hasAtMostTwoDecimals(taka: number): boolean {
  return Number(taka.toFixed(2)) === taka;
}

const formatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBDT(taka: number): string {
  return `৳${formatter.format(taka)}`;
}
