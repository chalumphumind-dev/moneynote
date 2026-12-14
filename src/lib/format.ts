const nf0 = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Number only, no currency: 1,250 or 1,250.50 */
export function fmtNum(n: number): string {
  const v = round2(Number(n) || 0);
  return (Number.isInteger(v) ? nf0 : nf2).format(v);
}

export const money = (n: number) => '฿' + fmtNum(n);

/** Money with an explicit sign, using a real minus sign for negatives. */
export const signedMoney = (n: number) => (n < 0 ? '−' : '') + money(Math.abs(n));

/** Parses user input like "1,250.50"; returns NaN when invalid. */
export const parseAmount = (s: string | number) => round2(parseFloat(String(s).replace(/,/g, '')));

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
