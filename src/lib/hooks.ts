import { useMemo, useRef } from 'react';
import { useData } from '../store/data';
import { walletBalances } from './calc';
import type { Category, CatType, Wallet } from '../types';

/** Current balance of every wallet, recomputed only when data changes. */
export function useBalances() {
  const wallets = useData((s) => s.wallets);
  const transactions = useData((s) => s.transactions);
  return useMemo(() => walletBalances(wallets, transactions), [wallets, transactions]);
}

export function useActiveWallets(): Wallet[] {
  const wallets = useData((s) => s.wallets);
  return useMemo(() => wallets.filter((w) => !w.archived), [wallets]);
}

export function useWalletLookup() {
  const wallets = useData((s) => s.wallets);
  return useMemo(() => {
    const map = new Map(wallets.map((w) => [w.id, w]));
    return (id?: string): Wallet =>
      (id && map.get(id)) || { id: id ?? '', name: 'ไม่ทราบกระเป๋า', icon: 'wallet', color: '#6e6a64', initialBalance: 0, createdAt: '' };
  }, [wallets]);
}

export function useCategoryLookup() {
  const categories = useData((s) => s.categories);
  return useMemo(() => (type: CatType, id?: string): Category =>
    categories[type].find((c) => c.id === id)
      ?? { id: id ?? '', name: 'ไม่ระบุ', icon: type === 'income' ? 'coins' : 'package' }, [categories]);
}

/** Keeps the last defined value, so a sheet can finish its close animation after its item is deleted. */
export function useSticky<T>(value: T | undefined): T | undefined {
  const ref = useRef(value);
  if (value !== undefined) ref.current = value;
  return ref.current;
}
