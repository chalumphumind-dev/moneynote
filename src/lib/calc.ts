import type { Debt, Transaction, Wallet } from '../types';
import { round2 } from './format';

/** Effect of a transaction on a wallet's balance. */
export function walletDelta(t: Transaction, walletId: string): number {
  if (t.type === 'income') return t.walletId === walletId ? t.amount : 0;
  if (t.type === 'expense') return t.walletId === walletId ? -t.amount : 0;
  let d = 0;
  if (t.walletId === walletId) d -= t.amount;
  if (t.toWalletId === walletId) d += t.amount;
  return d;
}

export function walletBalances(wallets: Wallet[], transactions: Transaction[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const w of wallets) out[w.id] = w.initialBalance;
  for (const t of transactions) {
    if (t.type === 'income') out[t.walletId] = (out[t.walletId] ?? 0) + t.amount;
    else if (t.type === 'expense') out[t.walletId] = (out[t.walletId] ?? 0) - t.amount;
    else {
      out[t.walletId] = (out[t.walletId] ?? 0) - t.amount;
      if (t.toWalletId) out[t.toWalletId] = (out[t.toWalletId] ?? 0) + t.amount;
    }
  }
  for (const k in out) out[k] = round2(out[k]);
  return out;
}

/** Income/expense for a month (transfers between own wallets are not counted). */
export function monthTotals(txs: Transaction[], key: string) {
  let income = 0, expense = 0;
  for (const t of txs) {
    if (!t.date.startsWith(key)) continue;
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') expense += t.amount;
  }
  return { income: round2(income), expense: round2(expense) };
}

export const debtPaid = (d: Debt) => round2(d.payments.reduce((s, p) => s + p.amount, 0));
export const debtRemaining = (d: Debt) => Math.max(0, round2(d.amount - debtPaid(d)));

export const sortTxDesc = (a: Transaction, b: Transaction) =>
  (b.date + b.createdAt).localeCompare(a.date + a.createdAt);
