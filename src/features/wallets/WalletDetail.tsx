import { useMemo } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Minus, Plus } from 'lucide-react';
import { SheetFrame } from '../../components/Sheet';
import { Amount } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { useBalances, useSticky } from '../../lib/hooks';
import { sortTxDesc } from '../../lib/calc';
import { dayLabel } from '../../lib/date';
import { money } from '../../lib/format';
import { Icon } from '../../lib/icons';
import { TxItem } from '../transactions/TxItem';

export function WalletDetail({ walletId }: { walletId: string }) {
  const wallet = useSticky(useData((s) => s.wallets.find((w) => w.id === walletId)));
  const wallets = useData((s) => s.wallets);
  const transactions = useData((s) => s.transactions);
  const { updateWallet, deleteWallet } = useData();
  const { open, close } = useUI();
  const balances = useBalances();

  const txs = useMemo(
    () => transactions.filter((t) => t.walletId === walletId || t.toWalletId === walletId).sort(sortTxDesc),
    [transactions, walletId],
  );

  if (!wallet) return null;
  const balance = balances[wallet.id] ?? 0;
  const activeCount = wallets.filter((w) => !w.archived).length;
  const shown = txs.slice(0, 50);
  const otherWallet = wallets.find((w) => !w.archived && w.id !== walletId)?.id;

  function archiveToggle() {
    if (!wallet) return;
    if (!wallet.archived && activeCount <= 1) { toast('ต้องมีกระเป๋าที่ใช้งานอย่างน้อย 1 ใบ'); return; }
    updateWallet(wallet.id, { archived: !wallet.archived });
    toast(wallet.archived ? 'นำกลับมาใช้แล้ว' : 'เก็บถาวรแล้ว');
  }

  function remove() {
    if (!wallet) return;
    if (!wallet.archived && activeCount <= 1) { toast('ต้องมีกระเป๋าที่ใช้งานอย่างน้อย 1 ใบ'); return; }
    if (txs.length) {
      alert(`กระเป๋านี้มี ${txs.length} รายการ จึงลบไม่ได้\nใช้ "เก็บถาวร" เพื่อซ่อนแทน ประวัติยังอยู่ครบ`);
      return;
    }
    if (!confirm(`ลบกระเป๋า "${wallet.name}"?`)) return;
    deleteWallet(wallet.id); close(); toast('ลบแล้ว');
  }

  const goalPct = wallet.goal ? Math.max(0, Math.min(100, (balance / wallet.goal) * 100)) : 0;

  return (
    <SheetFrame title={wallet.name}>
      <section className="wallet-block" style={{ background: wallet.color }}>
        <div className="top">
          <span><Icon name={wallet.icon} size={18} />ยอดคงเหลือ</span>
          {wallet.archived && <span className="tag">เก็บถาวร</span>}
        </div>
        <Amount value={balance} sign="auto" size="lg" />
        {wallet.goal ? (
          <>
            <div className="goal-track"><i style={{ width: `${goalPct}%` }} /></div>
            <div className="goal-text">
              {balance >= wallet.goal ? `ถึงเป้า ${money(wallet.goal)} แล้ว` : `อีก ${money(wallet.goal - balance)} จะถึงเป้า ${money(wallet.goal)}`}
            </div>
          </>
        ) : null}
      </section>

      {!wallet.archived && (
        <div className="actions">
          <button onClick={() => open({ kind: 'tx', preset: { type: 'income', walletId } })}>
            <span className="circle"><Plus size={22} /></span>เติมเงิน
          </button>
          <button onClick={() => open({ kind: 'tx', preset: { type: 'transfer', toWalletId: walletId, walletId: otherWallet } })}>
            <span className="circle"><ArrowDownToLine size={22} /></span>ย้ายเข้า
          </button>
          <button onClick={() => open({ kind: 'tx', preset: { type: 'transfer', walletId } })}>
            <span className="circle"><ArrowUpFromLine size={22} /></span>ย้ายออก
          </button>
          <button onClick={() => open({ kind: 'tx', preset: { type: 'expense', walletId } })}>
            <span className="circle"><Minus size={22} /></span>จ่าย
          </button>
        </div>
      )}

      <div className="section">
        <h2>ความเคลื่อนไหว</h2>
        {shown.length ? shown.map((t, i) => (
          <div key={t.id}>
            {(i === 0 || shown[i - 1].date !== t.date) && <div className="day-head"><span>{dayLabel(t.date)}</span></div>}
            <div className="rows"><TxItem tx={t} perspective={walletId} showWallet={false} /></div>
          </div>
        )) : <p className="muted small">ยังไม่มีรายการ</p>}
        {txs.length > shown.length && <p className="muted small" style={{ textAlign: 'center' }}>แสดง 50 รายการล่าสุด</p>}
      </div>

      <div className="btn-row" style={{ marginTop: 24 }}>
        <button className="btn secondary" onClick={() => open({ kind: 'walletForm', walletId })}>แก้ไข</button>
        <button className="btn secondary" onClick={archiveToggle}>{wallet.archived ? 'นำกลับมาใช้' : 'เก็บถาวร'}</button>
      </div>
      <button className="btn danger" onClick={remove}>ลบกระเป๋า</button>
    </SheetFrame>
  );
}
