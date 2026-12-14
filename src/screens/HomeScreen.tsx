import { useMemo } from 'react';
import { ChevronRight, CircleAlert, Plus, ReceiptText, Settings } from 'lucide-react';
import { Amount, Empty, MonthSwitch } from '../components/common';
import { useData } from '../store/data';
import { useUI } from '../store/ui';
import { useActiveWallets, useBalances } from '../lib/hooks';
import { debtRemaining, monthTotals, sortTxDesc } from '../lib/calc';
import { currentMonthKey, dayLabel, monthKey, monthLabel, todayISO } from '../lib/date';
import { monthDue, nextDueDate } from '../lib/debtPlan';
import { money, round2 } from '../lib/format';
import { TxItem } from '../features/transactions/TxItem';
import { WalletCardSmall } from '../features/wallets/WalletCard';
import type { Transaction } from '../types';

const todayText = () => new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });

export function HomeScreen() {
  const transactions = useData((s) => s.transactions);
  const debts = useData((s) => s.debts);
  const { year, month, open, setTab } = useUI();
  const wallets = useActiveWallets();
  const balances = useBalances();

  const key = monthKey(year, month);
  const totals = useMemo(() => monthTotals(transactions, key), [transactions, key]);
  const net = round2(totals.income - totals.expense);
  const totalMoney = round2(wallets.reduce((s, w) => s + (balances[w.id] ?? 0), 0));

  const debtInfo = useMemo(() => {
    const active = debts.filter((d) => debtRemaining(d) > 0);
    const sum = (dir: string) => active.filter((d) => d.direction === dir).reduce((s, d) => s + debtRemaining(d), 0);
    const dueThisMonth = round2(debts.filter((d) => d.direction === 'owe')
      .reduce((s, d) => s + (monthDue(d, key)?.left ?? 0), 0));
    const today = todayISO();
    return {
      owe: sum('owe'), lend: sum('lend'), dueThisMonth,
      overdue: active.filter((d) => d.direction === 'owe' && (nextDueDate(d) ?? '9999') < today).length,
    };
  }, [debts, key]);

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of transactions.filter((t) => t.date.startsWith(key)).sort(sortTxDesc)) {
      if (!map.has(t.date)) map.set(t.date, []);
      map.get(t.date)!.push(t);
    }
    return [...map.entries()];
  }, [transactions, key]);

  const spentPct = totals.income > 0 ? (totals.expense / totals.income) * 100 : 0;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="date">{todayText()}</div>
          <h1>ภาพรวม</h1>
        </div>
        <button className="icon-btn" aria-label="ตั้งค่า" onClick={() => setTab('settings')}><Settings size={20} /></button>
      </div>

      <div className="hero">
        <div className="label">เงินทั้งหมด</div>
        <Amount value={totalMoney} sign="auto" size="xl" />
        <div className="wallet-strip">
          {wallets.map((w) => (
            <WalletCardSmall key={w.id} wallet={w} balance={balances[w.id] ?? 0}
              onClick={() => open({ kind: 'walletDetail', walletId: w.id })} />
          ))}
          <button className="wcard add" aria-label="สร้างกระเป๋า" onClick={() => open({ kind: 'walletForm' })}><Plus size={22} /></button>
        </div>
      </div>

      <div className="section">
        <div className="section-head"><h2>รายเดือน</h2><MonthSwitch /></div>
        <div className="figures">
          <div><span className="label">รับ</span><Amount value={totals.income} className="pos" /></div>
          <div><span className="label">จ่าย</span><Amount value={totals.expense} /></div>
          <div><span className="label">เหลือ</span><Amount value={net} sign="auto" /></div>
        </div>
        {(totals.income > 0 || totals.expense > 0) && (
          <div className="spend-meter">
            <div className="track"><i className={spentPct > 100 || !totals.income ? 'over' : ''} style={{ width: `${totals.income ? Math.min(100, spentPct) : 100}%` }} /></div>
            <p>
              {!totals.income ? 'ยังไม่มีรายรับในเดือนนี้'
                : spentPct > 100 ? `ใช้เกินรายรับไป ${money(totals.expense - totals.income)}`
                : `ใช้ไป ${Math.round(spentPct)}% ของรายรับ`}
            </p>
          </div>
        )}
      </div>

      <button className="link-row" style={{ marginTop: 16, borderTop: '1px solid var(--line)' }} onClick={() => setTab('debts')}>
        <ReceiptText size={20} strokeWidth={1.75} />
        <span className="grow">
          <span style={{ display: 'block' }}>
            ต้องจ่ายหนี้{key === currentMonthKey() ? 'เดือนนี้' : monthLabel(year, month)} <b className="num" style={{ fontSize: 17 }}>{money(debtInfo.dueThisMonth)}</b>
          </span>
          <span className="small muted">
            ค้างทั้งหมด {money(debtInfo.owe)}{debtInfo.lend > 0 && `, รอรับคืน ${money(debtInfo.lend)}`}
          </span>
        </span>
        <ChevronRight size={18} className="chev" />
      </button>
      {debtInfo.overdue > 0 && (
        <button className="notice" style={{ width: '100%' }} onClick={() => setTab('debts')}>
          <CircleAlert size={18} />มีหนี้เลยกำหนดจ่าย {debtInfo.overdue} รายการ
        </button>
      )}

      <div className="section">
        <h2>รายการ</h2>
        {groups.length ? groups.map(([date, items]) => {
          const dayNet = items.reduce((s, t) => s + (t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0), 0);
          return (
            <div key={date}>
              <div className="day-head"><span>{dayLabel(date)}</span><span className="num">{dayNet > 0 ? '+' : dayNet < 0 ? '−' : ''}{money(Math.abs(dayNet))}</span></div>
              <div className="rows">{items.map((t) => <TxItem key={t.id} tx={t} />)}</div>
            </div>
          );
        }) : <Empty>ยังไม่มีรายการในเดือนนี้ กด + เพื่อเริ่มจด</Empty>}
      </div>
    </>
  );
}
