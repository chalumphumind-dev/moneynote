import { useMemo } from 'react';
import { Check, Plus } from 'lucide-react';
import { Amount, Empty, MonthSwitch, Seg } from '../../components/common';
import { useData } from '../../store/data';
import { useUI } from '../../store/ui';
import { debtPaid, debtRemaining } from '../../lib/calc';
import { currentMonthKey, dateLong, monthKey, monthLabel, todayISO } from '../../lib/date';
import { monthDue, nextDueDate, type MonthDue } from '../../lib/debtPlan';
import { money, round2 } from '../../lib/format';
import { DebtItem } from './DebtItem';

function MonthDueRow({ m, isOwe }: { m: MonthDue; isOwe: boolean }) {
  const open = useUI((s) => s.open);
  const d = m.debt;
  const done = m.left <= 0;
  const late = !done && !!m.dueDate && m.dueDate < todayISO();
  // The due day sits in the icon box, so the subtitle carries only what it can't show.
  const when = m.instalment ? `งวด ${m.instalment.no}/${m.total}` : m.dueDate ? 'จ่ายครั้งเดียว' : 'ค้างจากเดือนก่อน';
  return (
    <button className="row" onClick={() => open({ kind: 'debtDetail', debtId: d.id })}>
      <div className={`ico ${done ? 'done' : ''}`}>
        {done ? <Check size={19} strokeWidth={2} /> : <span className="num" style={{ fontSize: 15, fontWeight: 700 }}>{(m.dueDate ?? '').slice(8) || '–'}</span>}
      </div>
      <div className="main">
        <div className="title">{d.title ? `${d.person} ${d.title}` : d.person}</div>
        <div className="sub">
          {late && <span className="status late">เลยกำหนด, </span>}
          {when}
          {!done && m.arrears > 0 && <span className="status late">, ค้าง {money(m.arrears)}</span>}
        </div>
      </div>
      <div className="end">
        {done
          ? <><span className="status done">{isOwe ? 'จ่ายแล้ว' : 'ได้รับแล้ว'}</span><span className="small muted" style={{ display: 'block' }}>{money(m.paid)}</span></>
          : <><Amount value={m.left} />{m.paid > 0 && <span className="small muted">จ่ายแล้ว {money(m.paid)}</span>}</>}
      </div>
    </button>
  );
}

export function DebtsScreen() {
  const debts = useData((s) => s.debts);
  const { debtDir: dir, setDebtDir, open, year, month } = useUI();
  const key = monthKey(year, month);
  const isOwe = dir === 'owe';

  const { active, done, total, principal, paidAll, monthItems, monthLeft, monthPaid } = useMemo(() => {
    const list = debts.filter((d) => d.direction === dir);
    const active = list.filter((d) => debtRemaining(d) > 0)
      .sort((a, b) => (nextDueDate(a) || '9999').localeCompare(nextDueDate(b) || '9999'));
    const monthItems = list.map((d) => monthDue(d, key)).filter((m): m is MonthDue => !!m)
      .sort((a, b) => Number(a.left <= 0) - Number(b.left <= 0) || (a.dueDate || '').localeCompare(b.dueDate || ''));
    return {
      active,
      done: list.filter((d) => debtRemaining(d) <= 0),
      total: round2(active.reduce((s, d) => s + debtRemaining(d), 0)),
      // Totals over debts still open, so finished ones don't inflate "paid".
      principal: round2(active.reduce((s, d) => s + d.amount, 0)),
      paidAll: round2(active.reduce((s, d) => s + debtPaid(d), 0)),
      monthItems,
      monthLeft: round2(monthItems.reduce((s, m) => s + m.left, 0)),
      monthPaid: round2(monthItems.reduce((s, m) => s + m.paid, 0)),
    };
  }, [debts, dir, key]);

  const isCurrent = key === currentMonthKey();
  // When the last open debt is due: the day you'd be debt-free if every payment is made.
  const lastDue = active.length && active.every((d) => d.dueDate)
    ? active.reduce((m, d) => (d.dueDate > m ? d.dueDate : m), '') : '';
  const monthName = isCurrent ? 'เดือนนี้' : monthLabel(year, month);
  const monthTotal = monthLeft + monthPaid;

  return (
    <>
      <div className="topbar">
        <h1>หนี้สิน</h1>
        <button className="text-btn" onClick={() => open({ kind: 'debtForm', direction: dir })}><Plus size={18} />เพิ่ม</button>
      </div>
      <Seg value={dir} onChange={setDebtDir}
        options={[{ value: 'owe', label: 'ฉันค้างจ่าย' }, { value: 'lend', label: 'คนอื่นค้างฉัน' }]} />

      <div className="label">{isOwe ? 'ยอดหนี้คงเหลือทั้งหมด' : 'ยอดที่ยังต้องได้คืนทั้งหมด'}</div>
      <Amount value={total} size="xl" className={isOwe ? '' : 'pos'} />
      {principal > 0 ? (
        <>
          <div className="spend-meter">
            <div className="track"><i style={{ width: `${(paidAll / principal) * 100}%` }} /></div>
            <p>{isOwe ? 'จ่ายไปแล้ว' : 'ได้คืนแล้ว'} {money(paidAll)} จากยอด{isOwe ? 'กู้/ยืม' : 'ให้ยืม'}รวม {money(principal)} ({Math.floor((paidAll / principal) * 100)}%)</p>
          </div>
          <div className="figures" style={{ marginTop: 14, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div><span className="label">ยังค้างอยู่</span><span className="fig-text"><b className="num">{active.length}</b> รายการ</span></div>
            <div><span className="label">{isOwe ? 'ปลอดหนี้' : 'ได้คืนครบ'}</span><span className="fig-text">{lastDue ? dateLong(lastDue) : 'ไม่ได้กำหนด'}</span></div>
          </div>
        </>
      ) : null}

      <div className="section">
        <div className="section-head">
          <h2>{isOwe ? 'ต้องจ่าย' : 'ต้องได้รับ'}{monthName}</h2>
          <MonthSwitch />
        </div>
        <Amount value={monthLeft} size="lg" className={isOwe ? '' : 'pos'} />
      </div>
      {monthTotal > 0 && (
        <div className="spend-meter">
          <div className="track"><i style={{ width: `${(monthPaid / monthTotal) * 100}%`, background: 'var(--pos)' }} /></div>
          <p>
            {monthLeft <= 0 ? `${isOwe ? 'จ่าย' : 'ได้รับ'}ครบแล้ว ${money(monthPaid)}`
              : `${isOwe ? 'จ่ายแล้ว' : 'ได้รับแล้ว'} ${money(monthPaid)} จาก ${money(monthTotal)}`}
          </p>
        </div>
      )}

      <div className="section" style={{ marginTop: 16 }}>
        {monthItems.length
          ? <div className="rows">{monthItems.map((m) => <MonthDueRow key={m.debt.id} m={m} isOwe={isOwe} />)}</div>
          : <Empty>{isOwe ? `ไม่มีหนี้ที่ต้องจ่าย${monthName}` : `ไม่มีเงินที่ต้องได้รับ${monthName}`}</Empty>}
      </div>

      <div className="section">
        <div className="section-head" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 10, marginBottom: 0 }}>
          <h2>{isOwe ? 'รายการหนี้' : 'รายการที่ให้ยืม'}</h2>
          <span className="small muted">{active.length} รายการ</span>
        </div>
        {active.length
          ? <div className="rows">{active.map((d) => <DebtItem key={d.id} debt={d} />)}</div>
          : <Empty>{isOwe ? 'ไม่มีหนี้ค้างจ่าย' : 'ไม่มีใครค้างเงินคุณ'}</Empty>}
      </div>

      {done.length > 0 && (
        <details className="more">
          <summary>ชำระครบแล้ว {done.length} รายการ</summary>
          <div className="rows">{done.map((d) => <DebtItem key={d.id} debt={d} />)}</div>
        </details>
      )}
    </>
  );
}
