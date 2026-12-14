import type { Debt, DebtPlan } from '../types';
import { addMonths, currentMonthKey, dayInMonth, todayISO } from './date';
import { round2 } from './format';
import { debtPaid, debtRemaining } from './calc';

export interface Installment {
  /** 1-based instalment number */
  no: number;
  month: string; // YYYY-MM
  date: string;  // YYYY-MM-DD
  amount: number;
  /** Total that should be paid once this instalment is done */
  cumulative: number;
}

const MAX_INSTALMENTS = 600;

export const instalmentCount = (amount: number, perMonth: number) =>
  perMonth > 0 ? Math.min(MAX_INSTALMENTS, Math.ceil(round2(amount / perMonth) - 1e-9)) : 0;

/** Rounds up to the satang so `count` instalments always cover the amount. */
export const perMonthFor = (amount: number, count: number) => Math.ceil((amount / count) * 100 - 1e-6) / 100;

/** Equal instalments of `perMonth`, the last one taking the remainder. */
export function evenAmounts(amount: number, perMonth: number): number[] {
  const n = instalmentCount(amount, perMonth);
  return Array.from({ length: n }, (_, i) => (i < n - 1 ? perMonth : round2(amount - perMonth * (n - 1))));
}

export function schedule(amount: number, plan: DebtPlan): Installment[] {
  const amounts = plan.amounts?.length ? plan.amounts : evenAmounts(amount, plan.perMonth);
  const out: Installment[] = [];
  let cum = 0;
  for (let i = 0; i < amounts.length; i++) {
    const amt = amounts[i];
    cum = round2(cum + amt);
    const month = addMonths(plan.firstMonth, i);
    out.push({ no: i + 1, month, date: dayInMonth(month, plan.day), amount: amt, cumulative: cum });
  }
  return out;
}

export const debtSchedule = (d: Debt) => (d.plan ? schedule(d.amount, d.plan) : []);

/** Instalments fully covered by what has been paid. */
export function paidInstalments(d: Debt): number {
  const paid = debtPaid(d);
  return debtSchedule(d).filter((i) => i.cumulative <= paid + 0.004).length;
}

export const sumAmounts = (a: number[]) => round2(a.reduce((s, x) => s + x, 0));

/** How much should have been paid by the end of `key` (YYYY-MM). */
export function expectedThrough(d: Debt, key: string): number {
  if (d.plan) {
    let total = 0;
    for (const i of debtSchedule(d)) if (i.month <= key) total = i.cumulative;
    return total;
  }
  return d.dueDate && d.dueDate.slice(0, 7) <= key ? d.amount : 0;
}

const paidThrough = (d: Debt, key: string) =>
  round2(d.payments.filter((p) => p.date.slice(0, 7) <= key).reduce((s, p) => s + p.amount, 0));
const paidIn = (d: Debt, key: string) =>
  round2(d.payments.filter((p) => p.date.startsWith(key)).reduce((s, p) => s + p.amount, 0));

export interface MonthDue {
  debt: Debt;
  /** Amount scheduled for this month alone */
  scheduled: number;
  /** Unpaid amount from earlier months, carried into this one */
  arrears: number;
  /** Paid during this month */
  paid: number;
  /** Still to pay in this month (includes arrears) */
  left: number;
  /** The instalment falling in this month, if any */
  instalment?: Installment;
  total: number;
  dueDate?: string;
}

/**
 * What a debt asks of a given month.
 * Past/current months: what is still owed for everything due by then.
 * Future months: that month's instalment, minus anything already paid ahead.
 */
export function monthDue(d: Debt, key: string): MonthDue | null {
  const prev = addMonths(key, -1);
  const expBefore = expectedThrough(d, prev);
  const expThrough = expectedThrough(d, key);
  const scheduled = round2(expThrough - expBefore);
  const paidMonth = paidIn(d, key);
  const isFuture = key > currentMonthKey();

  let left: number, arrears: number;
  if (isFuture) {
    const paidAll = debtPaid(d);
    left = Math.max(0, round2(expThrough - Math.max(paidAll, expBefore)));
    arrears = 0;
  } else {
    const paidBefore = paidThrough(d, prev);
    arrears = Math.max(0, round2(expBefore - paidBefore));
    left = Math.max(0, round2(expThrough - paidThrough(d, key)));
  }
  left = Math.min(left, debtRemaining(d));

  if (scheduled <= 0 && left <= 0 && paidMonth <= 0) return null;
  const instalment = debtSchedule(d).find((i) => i.month === key);
  return {
    debt: d, scheduled, arrears, paid: paidMonth, left, instalment,
    total: debtSchedule(d).length,
    dueDate: instalment?.date ?? (d.dueDate?.startsWith(key) ? d.dueDate : undefined),
  };
}

/** Amount to pre-fill when paying: this month's share for a plan, then the next instalment, else everything left. */
export function suggestedPayment(d: Debt): number {
  const remaining = debtRemaining(d);
  if (!d.plan) return remaining;
  const m = monthDue(d, currentMonthKey());
  if (m && m.left > 0) return m.left;
  const paid = debtPaid(d);
  const next = debtSchedule(d).find((i) => i.cumulative > paid + 0.004);
  return next ? Math.min(remaining, round2(next.cumulative - paid)) : remaining;
}

/** The date of the next payment that is not fully covered yet. */
export function nextDueDate(d: Debt): string | undefined {
  if (debtRemaining(d) <= 0) return undefined;
  if (!d.plan) return d.dueDate || undefined;
  const paid = debtPaid(d);
  return debtSchedule(d).find((i) => i.cumulative > paid + 0.004)?.date;
}

export type InstalmentState = 'paid' | 'partial' | 'late' | 'due' | 'upcoming';

export function instalmentState(i: Installment, paid: number): InstalmentState {
  if (paid >= i.cumulative - 0.004) return 'paid';
  if (i.date < todayISO()) return 'late';
  if (paid > i.cumulative - i.amount + 0.004) return 'partial';
  return i.month === currentMonthKey() ? 'due' : 'upcoming';
}
