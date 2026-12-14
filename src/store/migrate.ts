import type { AppData, Category, CatType, Debt, Transaction, Wallet } from '../types';
import { DEFAULT_CATEGORIES, DEFAULT_WALLET_ID, OLD_WALLET_COLORS, WALLET_COLORS, emptyData } from '../lib/defaults';
import { toIconKey } from '../lib/iconNames';

const LEGACY_KEY = 'moneynote-v1';

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null;

function fixCategories(cats: Record<CatType, Category[]>): Record<CatType, Category[]> {
  const out = {} as Record<CatType, Category[]>;
  for (const type of ['expense', 'income'] as const) {
    out[type] = cats[type].map((c) => {
      const def = DEFAULT_CATEGORIES[type].find((d) => d.id === c.id);
      return { ...c, icon: def && !c.icon?.match(/^[a-z-]+$/) ? def.icon : toIconKey(c.icon) };
    });
  }
  return out;
}

function fixWallet(w: Wallet): Wallet {
  const oldIdx = OLD_WALLET_COLORS.indexOf(w.color);
  return {
    ...w,
    icon: toIconKey(w.icon, 'wallet'),
    color: oldIdx >= 0 ? WALLET_COLORS[oldIdx] : w.color || WALLET_COLORS[0],
  };
}

/**
 * Accepts data from any app version (v1: no wallets, v2: emoji icons) or a backup file,
 * and returns valid current AppData — or null when the shape is unusable.
 */
export function normalize(raw: unknown): AppData | null {
  if (!isObj(raw) || !Array.isArray(raw.transactions) || !Array.isArray(raw.debts)) return null;
  const base = emptyData();

  const wallets: Wallet[] = (Array.isArray(raw.wallets) && raw.wallets.length ? (raw.wallets as Wallet[]) : base.wallets)
    .map(fixWallet);
  const fallbackWallet = wallets.find((w) => !w.archived)?.id ?? wallets[0]?.id ?? DEFAULT_WALLET_ID;

  const transactions = (raw.transactions as Transaction[]).map((t) => ({
    ...t,
    note: t.note ?? '',
    walletId: t.walletId ?? fallbackWallet,
  }));

  const debts = (raw.debts as Debt[]).map((d) => ({ ...d, payments: d.payments ?? [] }));

  const cats = raw.categories as Record<CatType, Category[]> | undefined;
  const categories = cats?.expense && cats?.income ? fixCategories(cats) : base.categories;

  return { version: 3, wallets, transactions, debts, categories };
}

/** Initial data: picks up data saved by the first (pre-Vite) version if present. */
export function initialData(): AppData {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return normalize(JSON.parse(legacy)) ?? emptyData();
  } catch { /* ignore */ }
  return emptyData();
}
