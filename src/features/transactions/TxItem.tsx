import { ArrowLeftRight } from 'lucide-react';
import { Amount } from '../../components/common';
import { useUI } from '../../store/ui';
import { useCategoryLookup, useWalletLookup } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import type { Transaction } from '../../types';

/** One statement line. Pass `perspective` to show a transfer as in/out for that wallet. */
export function TxItem({ tx, perspective, showWallet = true }: {
  tx: Transaction; perspective?: string; showWallet?: boolean;
}) {
  const open = useUI((s) => s.open);
  const cat = useCategoryLookup();
  const wallet = useWalletLookup();

  let icon, title: string, tone: string, sign: '+' | '−' | undefined;
  const sub: string[] = [];

  if (tx.type === 'transfer') {
    icon = <ArrowLeftRight size={19} strokeWidth={1.75} />;
    title = tx.note || 'ย้ายเงิน';
    sub.push(`${wallet(tx.walletId).name} → ${wallet(tx.toWalletId).name}`);
    if (perspective === tx.toWalletId) { sign = '+'; tone = 'in'; }
    else if (perspective === tx.walletId) { sign = '−'; tone = ''; }
    else { tone = 'neutral'; }
  } else {
    const c = cat(tx.type, tx.category);
    icon = <Icon name={c.icon} size={19} />;
    // The note is what the person wrote, so it leads; the category explains it.
    title = tx.note || c.name;
    if (tx.note) sub.push(c.name);
    if (showWallet) sub.push(wallet(tx.walletId).name);
    sign = tx.type === 'income' ? '+' : '−';
    tone = tx.type === 'income' ? 'in' : '';
  }

  return (
    <button className="row" onClick={() => open({ kind: 'tx', txId: tx.id })}>
      <div className="ico">{icon}</div>
      <div className="main">
        <div className="title">{title}</div>
        {sub.length > 0 && <div className="sub">{sub.join(', ')}</div>}
      </div>
      <div className="end"><Amount value={tx.amount} sign={sign} className={tone} /></div>
    </button>
  );
}
