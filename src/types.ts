export type CatType = 'income' | 'expense';
export type TxType = CatType | 'transfer';
export type DebtDirection = 'owe' | 'lend'; // owe = I owe others, lend = others owe me

export interface Wallet {
  id: string;
  name: string;
  icon: string;
  color: string;
  /** Money already in the wallet when it was created (not counted as income). */
  initialBalance: number;
  /** Optional savings goal. */
  goal?: number;
  archived?: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  /** income: wallet receiving money · expense: wallet paying · transfer: source wallet */
  walletId: string;
  /** transfer only: destination wallet */
  toWalletId?: string;
  /** income / expense only */
  category?: string;
  debtId?: string;
  paymentId?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface DebtPayment {
  id: string;
  amount: number;
  date: string;
  txId?: string;
}

/** Monthly instalment plan: pay `perMonth` every month on `day`, starting `firstMonth` (YYYY-MM). */
export interface DebtPlan {
  perMonth: number;
  firstMonth: string;
  day: number;
  /** Set when instalments were edited one by one; the debt amount is then their sum. */
  amounts?: number[];
}

export interface Debt {
  id: string;
  direction: DebtDirection;
  person: string;
  title: string;
  amount: number;
  startDate: string;
  /** Final due date. For a plan this is the last instalment's date. */
  dueDate: string;
  note: string;
  plan?: DebtPlan;
  payments: DebtPayment[];
  createdAt: string;
}

export interface AppData {
  version: 3;
  wallets: Wallet[];
  transactions: Transaction[];
  debts: Debt[];
  categories: Record<CatType, Category[]>;
}
