import type { AppData, Category, CatType } from '../types';

const cat = (id: string, name: string, icon: string): Category => ({ id, name, icon });

export const DEFAULT_CATEGORIES: Record<CatType, Category[]> = {
  expense: [
    cat('food', 'อาหาร', 'utensils'), cat('transport', 'เดินทาง', 'car'), cat('shopping', 'ช้อปปิ้ง', 'shopping-bag'),
    cat('bills', 'ค่าน้ำไฟ/บิล', 'lightbulb'), cat('home', 'ที่พัก', 'house'), cat('health', 'สุขภาพ', 'heart-pulse'),
    cat('fun', 'บันเทิง', 'clapperboard'), cat('edu', 'การศึกษา', 'book-open'), cat('family', 'ครอบครัว', 'users'),
    cat('gift', 'ของขวัญ', 'gift'), cat('debtpay', 'ชำระหนี้', 'hand-coins'), cat('other_e', 'อื่นๆ', 'package'),
  ],
  income: [
    cat('salary', 'เงินเดือน', 'briefcase'), cat('bonus', 'โบนัส', 'party-popper'), cat('side', 'รายได้เสริม', 'laptop'),
    cat('invest', 'ลงทุน', 'trending-up'), cat('debtback', 'รับคืนเงินยืม', 'handshake'), cat('other_i', 'อื่นๆ', 'coins'),
  ],
};

/** Flat, printed-ink colours for wallets. The v2 palette maps index-for-index (see migrate.ts). */
export const WALLET_COLORS = ['#1f2a44', '#1d6fb8', '#12804a', '#c98a12', '#ff4a1c', '#7b3f8c', '#3f3a36', '#b4232a'];
export const OLD_WALLET_COLORS = ['#4f46e5', '#0891b2', '#16a34a', '#d97706', '#db2777', '#7c3aed', '#475569', '#dc2626'];
export { WALLET_ICON_KEYS as WALLET_ICONS } from './iconNames';

export const DEFAULT_WALLET_ID = 'cash';

export function emptyData(): AppData {
  return {
    version: 3,
    wallets: [{
      id: DEFAULT_WALLET_ID, name: 'เงินสด', icon: 'banknote', color: WALLET_COLORS[2],
      initialBalance: 0, createdAt: new Date().toISOString(),
    }],
    transactions: [],
    debts: [],
    categories: structuredClone(DEFAULT_CATEGORIES),
  };
}
