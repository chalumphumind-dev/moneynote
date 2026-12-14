import { Amount, ThinBar } from '../../components/common';
import { Icon } from '../../lib/icons';
import { money } from '../../lib/format';
import type { Wallet } from '../../types';

export function WalletRow({ wallet, balance, onClick }: { wallet: Wallet; balance: number; onClick: () => void }) {
  const pct = wallet.goal ? (balance / wallet.goal) * 100 : 0;
  return (
    <button className="row" onClick={onClick}>
      <div className="ico" style={{ background: wallet.color, color: '#fff' }}><Icon name={wallet.icon} size={19} /></div>
      <div className="main">
        <div className="title">{wallet.name}</div>
        {wallet.goal ? (
          <>
            <div className="sub">ได้ {Math.max(0, Math.floor(pct))}% ของเป้า {money(wallet.goal)}</div>
            <ThinBar pct={pct} color={wallet.color} />
          </>
        ) : null}
      </div>
      <div className="end"><Amount value={balance} sign="auto" /></div>
    </button>
  );
}

/** Flat printed card used in the home strip. */
export function WalletCardSmall({ wallet, balance, onClick }: { wallet: Wallet; balance: number; onClick: () => void }) {
  return (
    <button className="wcard" style={{ background: wallet.color }} onClick={onClick}>
      <div className="top"><Icon name={wallet.icon} size={16} /><span>{wallet.name}</span></div>
      <Amount value={balance} sign="auto" />
    </button>
  );
}
