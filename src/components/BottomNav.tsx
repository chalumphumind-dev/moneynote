import { ChartColumn, House, Plus, ReceiptText, Wallet, type LucideIcon } from 'lucide-react';
import { useUI, type Tab } from '../store/ui';

const ITEMS: { tab: Tab; icon: LucideIcon; label: string }[] = [
  { tab: 'home', icon: House, label: 'ภาพรวม' },
  { tab: 'wallets', icon: Wallet, label: 'กระเป๋า' },
  { tab: 'debts', icon: ReceiptText, label: 'หนี้สิน' },
  { tab: 'summary', icon: ChartColumn, label: 'สรุป' },
];

export function BottomNav() {
  const { tab, setTab, open } = useUI();
  const btn = ({ tab: t, icon: I, label }: (typeof ITEMS)[number]) => (
    <button key={t} className={`nav-btn ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)} aria-current={tab === t}>
      <I size={22} strokeWidth={tab === t ? 2.1 : 1.75} />{label}
    </button>
  );
  return (
    <nav className="bottom-nav">
      <div className="inner">
        {ITEMS.slice(0, 2).map(btn)}
        <button className="nav-add" aria-label="เพิ่มรายการ" onClick={() => open({ kind: 'tx' })}><Plus size={24} strokeWidth={2.25} /></button>
        {ITEMS.slice(2).map(btn)}
      </div>
    </nav>
  );
}
