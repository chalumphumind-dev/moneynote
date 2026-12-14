import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppData, CatType, Debt, Transaction, Wallet } from '../types';
import { DEFAULT_CATEGORIES } from '../lib/defaults';
import { uid } from '../lib/format';
import { initialData, normalize } from './migrate';

export type NewTx = Omit<Transaction, 'id' | 'createdAt'>;
export type NewWallet = Omit<Wallet, 'id' | 'createdAt'>;
export type NewDebt = Omit<Debt, 'id' | 'createdAt' | 'payments'>;

interface Actions {
  addTx(tx: NewTx): void;
  updateTx(id: string, patch: Partial<NewTx>): void;
  deleteTx(id: string): void;

  addWallet(w: NewWallet): string;
  updateWallet(id: string, patch: Partial<NewWallet>): void;
  /** Deletes a wallet with no transactions. Returns false if it is in use. */
  deleteWallet(id: string): boolean;

  addDebt(d: NewDebt): void;
  updateDebt(id: string, patch: Partial<NewDebt>): void;
  deleteDebt(id: string, removeLinkedTx: boolean): void;
  /** Replaces a plan's instalment amounts; the debt amount becomes their sum. */
  setInstalments(debtId: string, amounts: number[]): void;
  /** Records a payment; when walletId is given, also creates the matching income/expense. */
  addPayment(debtId: string, amount: number, date: string, walletId: string | null): void;
  deletePayment(debtId: string, paymentId: string): void;

  addCategory(type: CatType, name: string, icon: string): void;
  deleteCategory(type: CatType, id: string): void;

  replaceAll(data: AppData): void;
  reset(): void;
}

export type Store = AppData & Actions;

const now = () => new Date().toISOString();

export const useData = create<Store>()(
  persist(
    (set, get) => ({
      ...initialData(),

      addTx: (tx) => set((s) => ({ transactions: [...s.transactions, { ...tx, id: uid(), createdAt: now() }] })),

      updateTx: (id, patch) => set((s) => {
        const transactions = s.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t));
        const tx = transactions.find((t) => t.id === id);
        // Keep a linked debt payment in sync with its transaction.
        const debts = tx?.debtId
          ? s.debts.map((d) => d.id !== tx.debtId ? d : {
              ...d,
              payments: d.payments.map((p) => (p.id === tx.paymentId ? { ...p, amount: tx.amount, date: tx.date } : p)),
            })
          : s.debts;
        return { transactions, debts };
      }),

      deleteTx: (id) => set((s) => {
        const tx = s.transactions.find((t) => t.id === id);
        return {
          transactions: s.transactions.filter((t) => t.id !== id),
          debts: tx?.debtId
            ? s.debts.map((d) => (d.id === tx.debtId ? { ...d, payments: d.payments.filter((p) => p.id !== tx.paymentId) } : d))
            : s.debts,
        };
      }),

      addWallet: (w) => {
        const id = uid();
        set((s) => ({ wallets: [...s.wallets, { ...w, id, createdAt: now() }] }));
        return id;
      },

      updateWallet: (id, patch) => set((s) => ({ wallets: s.wallets.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),

      deleteWallet: (id) => {
        const used = get().transactions.some((t) => t.walletId === id || t.toWalletId === id);
        if (used) return false;
        set((s) => ({ wallets: s.wallets.filter((w) => w.id !== id) }));
        return true;
      },

      addDebt: (d) => set((s) => ({ debts: [...s.debts, { ...d, id: uid(), payments: [], createdAt: now() }] })),

      updateDebt: (id, patch) => set((s) => ({ debts: s.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),

      setInstalments: (debtId, amounts) => set((s) => ({
        debts: s.debts.map((d) => (d.id !== debtId || !d.plan ? d : {
          ...d,
          amount: Math.round(amounts.reduce((a, x) => a + x, 0) * 100) / 100,
          plan: { ...d.plan, amounts },
        })),
      })),

      deleteDebt: (id, removeLinkedTx) => set((s) => ({
        debts: s.debts.filter((d) => d.id !== id),
        transactions: removeLinkedTx
          ? s.transactions.filter((t) => t.debtId !== id)
          : s.transactions.map((t) => {
              if (t.debtId !== id) return t;
              const { debtId: _d, paymentId: _p, ...rest } = t;
              return rest;
            }),
      })),

      addPayment: (debtId, amount, date, walletId) => set((s) => {
        const debt = s.debts.find((d) => d.id === debtId);
        if (!debt) return {};
        const payment = { id: uid(), amount, date } as Debt['payments'][number];
        let { transactions, categories } = s;
        if (walletId) {
          const isOwe = debt.direction === 'owe';
          const type: CatType = isOwe ? 'expense' : 'income';
          const category = isOwe ? 'debtpay' : 'debtback';
          if (!categories[type].some((c) => c.id === category)) {
            const def = DEFAULT_CATEGORIES[type].find((c) => c.id === category)!;
            categories = { ...categories, [type]: [...categories[type], def] };
          }
          const tx: Transaction = {
            id: uid(), type, amount, date, walletId, category, createdAt: now(),
            note: `${isOwe ? 'จ่ายหนี้' : 'รับคืนจาก'} ${debt.person}${debt.title ? ' · ' + debt.title : ''}`,
            debtId, paymentId: payment.id,
          };
          transactions = [...transactions, tx];
          payment.txId = tx.id;
        }
        return {
          transactions,
          categories,
          debts: s.debts.map((d) => (d.id === debtId ? { ...d, payments: [...d.payments, payment] } : d)),
        };
      }),

      deletePayment: (debtId, paymentId) => set((s) => {
        const p = s.debts.find((d) => d.id === debtId)?.payments.find((x) => x.id === paymentId);
        return {
          debts: s.debts.map((d) => (d.id === debtId ? { ...d, payments: d.payments.filter((x) => x.id !== paymentId) } : d)),
          transactions: p?.txId ? s.transactions.filter((t) => t.id !== p.txId) : s.transactions,
        };
      }),

      addCategory: (type, name, icon) => set((s) => ({
        categories: { ...s.categories, [type]: [...s.categories[type], { id: 'c_' + uid(), name, icon }] },
      })),

      deleteCategory: (type, id) => set((s) => ({
        categories: { ...s.categories, [type]: s.categories[type].filter((c) => c.id !== id) },
      })),

      replaceAll: (data) => set({ ...data }),
      reset: () => set({ ...initialEmpty() }),
    }),
    {
      name: 'moneynote',
      version: 3,
      partialize: ({ version, wallets, transactions, debts, categories }): AppData =>
        ({ version, wallets, transactions, debts, categories }),
      migrate: (persisted) => normalize(persisted) ?? initialEmpty(),
    },
  ),
);

function initialEmpty(): AppData {
  // Reset must not resurrect legacy data, so don't use initialData() here.
  return normalize({ transactions: [], debts: [] })!;
}

/** Plain-data snapshot of the store (for export). */
export function snapshot(): AppData {
  const { version, wallets, transactions, debts, categories } = useData.getState();
  return { version, wallets, transactions, debts, categories };
}
