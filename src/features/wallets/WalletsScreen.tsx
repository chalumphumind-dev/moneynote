import { useMemo } from 'react';
import { ArrowLeftRight, Plus } from 'lucide-react';
import { Amount } from '../../components/common';
import { useData } from '../../store/data';
import { useUI } from '../../store/ui';
import { useBalances } from '../../lib/hooks';
import { round2 } from '../../lib/format';
import { WalletRow } from './WalletCard';

export function WalletsScreen() {
  const wallets = useData((s) => s.wallets);
  const open = useUI((s) => s.open);
  const balances = useBalances();

  const active = useMemo(() => wallets.filter((w) => !w.archived), [wallets]);
  const archived = useMemo(() => wallets.filter((w) => w.archived), [wallets]);
  const total = round2(active.reduce((s, w) => s + (balances[w.id] ?? 0), 0));

  return (
    <>
      <div className="topbar">
        <h1>กระเป๋า</h1>
        <button className="text-btn" onClick={() => open({ kind: 'walletForm' })}><Plus size={18} />สร้างใหม่</button>
      </div>

      <div className="hero">
        <div className="label">รวม {active.length} กระเป๋า</div>
        <Amount value={total} sign="auto" size="xl" />
      </div>

      <div className="btn-row" style={{ margin: '20px 0 8px' }}>
        <button className="btn secondary" onClick={() => open({ kind: 'tx', preset: { type: 'income' } })}><Plus size={18} />เติมเงิน</button>
        <button className="btn secondary" onClick={() => open({ kind: 'tx', preset: { type: 'transfer' } })}><ArrowLeftRight size={18} />ย้ายเงิน</button>
      </div>

      <div className="rows">
        {active.map((w) => (
          <WalletRow key={w.id} wallet={w} balance={balances[w.id] ?? 0}
            onClick={() => open({ kind: 'walletDetail', walletId: w.id })} />
        ))}
      </div>

      {archived.length > 0 && (
        <details className="more">
          <summary>เก็บถาวร {archived.length} ใบ</summary>
          <div className="rows">
            {archived.map((w) => (
              <WalletRow key={w.id} wallet={w} balance={balances[w.id] ?? 0}
                onClick={() => open({ kind: 'walletDetail', walletId: w.id })} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}
