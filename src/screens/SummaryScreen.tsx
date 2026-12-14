import { useMemo } from 'react';
import { Amount, Empty, MonthSwitch, Seg } from '../components/common';
import { useData } from '../store/data';
import { useUI } from '../store/ui';
import { useCategoryLookup } from '../lib/hooks';
import { monthTotals } from '../lib/calc';
import { monthKey, monthShort } from '../lib/date';
import { money } from '../lib/format';
import { Icon } from '../lib/icons';

export function SummaryScreen() {
  const transactions = useData((s) => s.transactions);
  const { year, month, summaryType: type, setSummaryType } = useUI();
  const cat = useCategoryLookup();
  const key = monthKey(year, month);

  const { total, rows } = useMemo(() => {
    const byCat = new Map<string, number>();
    let total = 0;
    for (const t of transactions) {
      if (t.type !== type || !t.date.startsWith(key)) continue;
      total += t.amount;
      byCat.set(t.category ?? '', (byCat.get(t.category ?? '') ?? 0) + t.amount);
    }
    return { total, rows: [...byCat.entries()].sort((a, b) => b[1] - a[1]) };
  }, [transactions, type, key]);

  const trend = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const d = new Date(year, month - 5 + i, 1);
    return { y: d.getFullYear(), m: d.getMonth(), ...monthTotals(transactions, monthKey(d.getFullYear(), d.getMonth())) };
  }), [transactions, year, month]);
  const max = Math.max(1, ...trend.flatMap((x) => [x.income, x.expense]));

  // The finding goes in the headline.
  const top = rows[0];
  const topPct = top ? Math.round((top[1] / total) * 100) : 0;
  const headline = !top ? null
    : type === 'expense'
      ? <>หมวด<span className="nw">{cat(type, top[0]).name}</span> ใช้มากที่สุด <span className="nw">{topPct}% ของรายจ่าย</span></>
      : <>รายรับส่วนใหญ่มาจาก<span className="nw">{cat(type, top[0]).name}</span> <span className="nw">{topPct}%</span></>;

  const prev = trend[4];
  const cur = trend[5];
  const prevVal = type === 'expense' ? prev.expense : prev.income;
  const change = prevVal > 0 ? ((total - prevVal) / prevVal) * 100 : null;

  return (
    <>
      <div className="topbar">
        <h1>สรุป</h1>
        <MonthSwitch />
      </div>
      <Seg value={type} onChange={setSummaryType} options={[
        { value: 'expense', label: 'รายจ่าย', tone: 'expense' },
        { value: 'income', label: 'รายรับ', tone: 'income' },
      ]} />

      <div className="label">{type === 'income' ? 'รายรับรวม' : 'รายจ่ายรวม'}</div>
      <Amount value={total} size="xl" className={type === 'income' ? 'pos' : ''} />
      {change !== null && (
        <p className="small muted" style={{ margin: '6px 0 0' }}>
          {change >= 0 ? 'มากกว่า' : 'น้อยกว่า'}เดือนก่อน {Math.abs(Math.round(change))}% ({money(prevVal)})
        </p>
      )}

      <div className="section">
        {headline && <p className="headline">{headline}</p>}
        {rows.length ? rows.map(([cid, amt]) => {
          const c = cat(type, cid);
          const pct = total ? (amt / total) * 100 : 0;
          return (
            <div className="cat-row" key={cid}>
              <span className="ico"><Icon name={c.icon} size={20} /></span>
              <span className="name">{c.name}</span>
              <span className="val"><Amount value={amt} /><span className="pct">{pct.toFixed(0)}%</span></span>
              <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            </div>
          );
        }) : <Empty>ไม่มีข้อมูลในเดือนนี้</Empty>}
      </div>

      <div className="section">
        <h2 style={{ marginBottom: 4 }}>6 เดือนล่าสุด</h2>
        <p className="small muted" style={{ margin: '0 0 8px' }}>
          เดือนนี้รับ {money(cur.income)} จ่าย {money(cur.expense)}
        </p>
        <div className="trend">
          {trend.map((x, i) => (
            <div className={`col ${i === 5 ? 'current' : ''}`} key={`${x.y}-${x.m}`}>
              <i className="inc" style={{ height: `${(x.income / max) * 100}%` }} title={`รายรับ ${money(x.income)}`} />
              <i className="exp" style={{ height: `${(x.expense / max) * 100}%` }} title={`รายจ่าย ${money(x.expense)}`} />
            </div>
          ))}
        </div>
        <div className="trend-labels">{trend.map((x) => <span key={`${x.y}-${x.m}`}>{monthShort(x.y, x.m)}</span>)}</div>
        <div className="legend">
          <span><i style={{ background: 'var(--pos)' }} />รายรับ</span>
          <span><i style={{ background: 'var(--ink)' }} />รายจ่าย</span>
        </div>
        <p className="small muted" style={{ marginTop: 12 }}>การย้ายเงินระหว่างกระเป๋าไม่นับเป็นรายรับหรือรายจ่าย</p>
      </div>
    </>
  );
}
