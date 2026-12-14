import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useUI } from '../store/ui';
import { TxSheet } from '../features/transactions/TxSheet';
import { WalletForm } from '../features/wallets/WalletForm';
import { WalletDetail } from '../features/wallets/WalletDetail';
import { DebtForm } from '../features/debts/DebtForm';
import { DebtDetail } from '../features/debts/DebtDetail';
import { InstalmentSheet } from '../features/debts/InstalmentSheet';
import { CategoryForm } from '../screens/CategoryForm';

export function SheetFrame({ title, children }: { title: string; children: ReactNode }) {
  const close = useUI((s) => s.close);
  return (
    <>
      <div className="grip" />
      <div className="sheet-head">
        <h3>{title}</h3>
        <button className="icon-btn" onClick={close} aria-label="ปิด"><X size={18} /></button>
      </div>
      {children}
    </>
  );
}

function SheetContent() {
  const sheet = useUI((s) => s.sheet);
  if (!sheet) return null;
  switch (sheet.kind) {
    case 'tx': return <TxSheet txId={sheet.txId} preset={sheet.preset} />;
    case 'walletForm': return <WalletForm walletId={sheet.walletId} />;
    case 'walletDetail': return <WalletDetail walletId={sheet.walletId} />;
    case 'debtForm': return <DebtForm debtId={sheet.debtId} direction={sheet.direction} />;
    case 'debtDetail': return <DebtDetail debtId={sheet.debtId} />;
    case 'instalment': return <InstalmentSheet debtId={sheet.debtId} index={sheet.index} />;
    case 'category': return <CategoryForm type={sheet.type} />;
  }
}

export function SheetHost() {
  const { sheetOpen, sheetKey, close } = useUI();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { ref.current?.scrollTo(0, 0); }, [sheetKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return (
    <>
      <div className={`overlay ${sheetOpen ? 'show' : ''}`} onClick={close} />
      <div ref={ref} className={`sheet ${sheetOpen ? 'show' : ''}`} role="dialog" aria-modal="true">
        <SheetContent key={sheetKey} />
      </div>
    </>
  );
}
