export function todayISO(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const monthKey = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}`;
export const monthLabel = (y: number, m: number) =>
  new Date(y, m, 1).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
export const monthShort = (y: number, m: number) =>
  new Date(y, m, 1).toLocaleDateString('th-TH', { month: 'short' });
export const dateLong = (s: string) =>
  parseISO(s).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
export const daysBetween = (a: string, b: string) =>
  Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86_400_000);

export function dayLabel(s: string): string {
  const diff = daysBetween(s, todayISO());
  if (diff === 0) return 'วันนี้';
  if (diff === 1) return 'เมื่อวาน';
  return parseISO(s).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Adds n months to a YYYY-MM key. */
export function addMonths(key: string, n: number): string {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return monthKey(d.getFullYear(), d.getMonth());
}

/** The given day in a YYYY-MM month, clamped to the month's length (31 → 28 Feb). */
export function dayInMonth(key: string, day: number): string {
  const [y, m] = key.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${key}-${String(Math.min(day, last)).padStart(2, '0')}`;
}

export const currentMonthKey = () => todayISO().slice(0, 7);
export const monthLabelKey = (key: string) => { const [y, m] = key.split('-').map(Number); return monthLabel(y, m - 1); };
export const monthShortKey = (key: string) => { const [y, m] = key.split('-').map(Number); return monthShort(y, m - 1); };
