import { create } from 'zustand';
import type { CatType, DebtDirection, Transaction } from '../types';
import { parseISO } from '../lib/date';

export type Tab = 'home' | 'wallets' | 'debts' | 'summary' | 'settings';

export type Sheet =
  | { kind: 'tx'; txId?: string; preset?: Partial<Transaction> }
  | { kind: 'walletForm'; walletId?: string }
  | { kind: 'walletDetail'; walletId: string }
  | { kind: 'debtForm'; debtId?: string; direction?: DebtDirection }
  | { kind: 'debtDetail'; debtId: string }
  | { kind: 'instalment'; debtId: string; index: number }
  | { kind: 'category'; type: CatType };

interface UIState {
  tab: Tab;
  year: number;
  month: number;
  debtDir: DebtDirection;
  summaryType: CatType;
  sheet: Sheet | null;
  sheetOpen: boolean;
  /** Changes on every open so sheet forms remount with fresh state. */
  sheetKey: number;
  toast: { msg: string; key: number } | null;

  setTab(tab: Tab): void;
  shiftMonth(step: number): void;
  goToDate(iso: string): void;
  setDebtDir(d: DebtDirection): void;
  setSummaryType(t: CatType): void;
  open(sheet: Sheet): void;
  close(): void;
  showToast(msg: string): void;
}

const today = new Date();

export const useUI = create<UIState>()((set) => ({
  tab: 'home',
  year: today.getFullYear(),
  month: today.getMonth(),
  debtDir: 'owe',
  summaryType: 'expense',
  sheet: null,
  sheetOpen: false,
  sheetKey: 0,
  toast: null,

  setTab: (tab) => { set({ tab }); window.scrollTo(0, 0); },
  shiftMonth: (step) => set((s) => {
    const d = new Date(s.year, s.month + step, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  }),
  goToDate: (iso) => { const d = parseISO(iso); set({ year: d.getFullYear(), month: d.getMonth() }); },
  setDebtDir: (debtDir) => set({ debtDir }),
  setSummaryType: (summaryType) => set({ summaryType }),
  open: (sheet) => set((s) => ({ sheet, sheetOpen: true, sheetKey: s.sheetKey + 1 })),
  close: () => set({ sheetOpen: false }),
  showToast: (msg) => set((s) => ({ toast: { msg, key: (s.toast?.key ?? 0) + 1 } })),
}));

/** Shortcut for non-component code. */
export const toast = (msg: string) => useUI.getState().showToast(msg);
