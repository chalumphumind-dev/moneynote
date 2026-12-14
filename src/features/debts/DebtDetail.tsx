import { useState } from 'react';
import { X } from 'lucide-react';
import { SheetFrame } from '../../components/Sheet';
import { Amount, AmountInput, Field, WalletPicker } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { useActiveWallets, useBalances, useSticky, useWalletLookup } from '../../lib/hooks';
import { debtPaid, debtRemaining } from '../../lib/calc';
import { currentMonthKey, dateLong, todayISO } from '../../lib/date';
import { debtSchedule, instalmentState, monthDue, suggestedPayment, type InstalmentState } from '../../lib/debtPlan';
import { money, parseAmount } from '../../lib/format';
import { DueStatus } from './DebtItem';

export function DebtDetail({ debtId }: { debtId: string }) {
  const debt = useSticky(useData((s) => s.debts.find((d) => d.id === debtId)));
  const transactions = useData((s) => s.transactions);
  const { addPayment, deletePayment, deleteDebt } = useData();
  const { open, close } = useUI();
  const wallets = useActiveWallets();
  const balances = useBalances();
  const walletOf = useWalletLookup();

  // Suggest this month's amount for a plan, otherwise everything left.
  const [amount, setAmount] = useState(() => (debt ? String(suggestedPayment(debt)) : ''));
  const [date, setDate] = useState(todayISO());
  const [record, setRecord] = useState(true);
  const [walletId, setWalletId] = useState(wallets[0]?.id);

  if (!debt) return null;
  const remaining = debtRemaining(debt);
  const paid = debtPaid(debt);
  const isOwe = debt.direction === 'owe';
  const payments = [...debt.payments].sort((a, b) => b.date.localeCompare(a.date));
  const pct = debt.amount ? Math.min(100, (paid / debt.amount) * 100) : 0;
  const sched = debtSchedule(debt);
  const thisMonth = debt.plan ? monthDue(debt, currentMonthKey()) : null;
  const STATE_TEXT: Record<InstalmentState, string> = {
    paid: isOwe ? 'จ่ายแล้ว' : 'ได้รับแล้ว', partial: 'จ่ายบางส่วน', late: 'เลยกำหนด', due: 'เดือนนี้', upcoming: '',
  };

  function savePayment() {
    if (!debt) return;
    const value = parseAmount(amount);
    if (!(value > 0)) { toast('ใส่จำนวนเงินก่อน'); return; }
    if (record && !walletId) { toast('เลือกกระเป๋าก่อน'); return; }
    if (value > remaining && !confirm(`ยอดนี้มากกว่าที่เหลือ (${money(remaining)}) บันทึกต่อไหม?`)) return;
    addPayment(debt.id, value, date || todayISO(), record ? walletId! : null);
    const left = Math.max(0, remaining - value);
    const next = suggestedPayment({ ...debt, payments: [...debt.payments, { id: '', amount: value, date: date || todayISO() }] });
    setAmount(next > 0 ? String(next) : '');
    toast(left <= 0 ? 'ปิดหนี้เรียบร้อย' : 'บันทึกแล้ว');
  }

  function removePayment(id: string, hasTx: boolean) {
    if (!confirm(hasTx ? 'ลบประวัตินี้? รายการรายรับ/รายจ่ายที่ผูกไว้จะถูกลบด้วย' : 'ลบประวัตินี้?')) return;
    deletePayment(debtId, id);
  }

  function removeDebt() {
    if (!debt || !confirm('ลบหนี้นี้?')) return;
    const linked = debt.payments.filter((p) => p.txId).length;
    const removeTx = linked > 0 && confirm(`ลบรายการรายรับ/รายจ่ายที่ผูกกับหนี้นี้ (${linked} รายการ) ด้วยไหม?\n\nOK = ลบด้วย\nCancel = เก็บไว้`);
    deleteDebt(debt.id, removeTx);
    close(); toast('ลบแล้ว');
  }

  return (
    <SheetFrame title={debt.person}>
      <div className="label">{isOwe ? 'ยังต้องจ่ายอีก' : 'ยังต้องได้คืนอีก'}</div>
      <Amount value={remaining} size="xl" className={isOwe ? '' : 'pos'} />
      <div className="spend-meter">
        <div className="track"><i style={{ width: `${pct}%` }} /></div>
        <p>{isOwe ? 'จ่ายแล้ว' : 'ได้คืนแล้ว'} {money(paid)} จาก {money(debt.amount)} ({Math.floor(pct)}%)</p>
      </div>

      <dl className="facts" style={{ marginTop: 14 }}>
        {debt.title && <div><dt>เรื่อง</dt><dd>{debt.title}</dd></div>}
        {debt.plan && <div><dt>ผ่อน</dt><dd>{debt.plan.amounts ? `${sched.length} งวด` : `${money(debt.plan.perMonth)} × ${sched.length} งวด`} ทุกวันที่ {debt.plan.day}</dd></div>}
        {thisMonth && (
          <div><dt>เดือนนี้</dt><dd>{thisMonth.left > 0
            ? <b className="num" style={{ fontSize: 17 }}>เหลือ{isOwe ? 'จ่าย' : 'รับ'} {money(thisMonth.left)}</b>
            : <span className="status done">{STATE_TEXT.paid}ครบ</span>}
            {thisMonth.left > 0 && thisMonth.arrears > 0 && <span className="status late"> (รวมค้าง {money(thisMonth.arrears)})</span>}</dd></div>
        )}
        {debt.dueDate && <div><dt>{debt.plan ? 'งวดสุดท้าย' : 'ครบกำหนด'}</dt><dd>{dateLong(debt.dueDate)}{!debt.plan && <> <DueStatus debt={debt} short /></>}</dd></div>}
        {debt.startDate && <div><dt>เริ่ม</dt><dd>{dateLong(debt.startDate)}</dd></div>}
        {debt.note && <div><dt>โน้ต</dt><dd>{debt.note}</dd></div>}
      </dl>

      {remaining > 0 && (
        <div className="section">
          <h2 style={{ marginBottom: 14 }}>{isOwe ? 'จ่ายหนี้' : 'รับเงินคืน'}</h2>
          <Field label="จำนวน" htmlFor="p-amount">
            <AmountInput id="p-amount" value={amount} onChange={setAmount} small tone={isOwe ? undefined : 'in'} />
          </Field>
          <Field label="วันที่" htmlFor="p-date">
            <input id="p-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <label className="check">
            <input type="checkbox" checked={record} onChange={(e) => setRecord(e.target.checked)} />
            ลงบัญชีเป็น{isOwe ? 'รายจ่าย' : 'รายรับ'}ด้วย
          </label>
          {record && (
            <Field label={isOwe ? 'จ่ายจาก' : 'เข้ากระเป๋า'}>
              <WalletPicker wallets={wallets} value={walletId} onChange={setWalletId} balances={balances} />
            </Field>
          )}
          <button className="btn" onClick={savePayment}>บันทึก</button>
        </div>
      )}

      {sched.length > 0 && (
        <details className="more" open={sched.length <= 6}>
          <summary><h2 style={{ display: 'inline', color: 'var(--ink)' }}>ตารางผ่อน</h2> <span className="small">{sched.length} งวด, แตะงวดเพื่อแก้ยอด</span></summary>
          <div className="rows plain">
            {sched.map((i) => {
              const st = instalmentState(i, paid);
              return (
                <button className={`row sched ${st}`} key={i.no} onClick={() => open({ kind: 'instalment', debtId, index: i.no - 1 })}>
                  <span className="no num">{i.no}</span>
                  <div className="main"><div className="title">{dateLong(i.date)}</div></div>
                  <div className="end">
                    <Amount value={i.amount} />
                    {STATE_TEXT[st] && <span className={`status ${st === 'paid' ? 'done' : st === 'late' ? 'late' : 'soon'}`}>{STATE_TEXT[st]}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </details>
      )}

      <div className="section">
        <h2>ประวัติ{isOwe ? 'การจ่าย' : 'การรับคืน'}</h2>
        {payments.length ? (
          <div className="rows plain" style={{ marginTop: 4 }}>
            {payments.map((p) => {
              const tx = p.txId ? transactions.find((t) => t.id === p.txId) : undefined;
              return (
                <div className="row" key={p.id} style={{ paddingLeft: 'var(--gutter)' }}>
                  <div className="main">
                    <div className="title">{dateLong(p.date)}</div>
                    <div className="sub">{tx ? `${isOwe ? 'จ่ายจาก' : 'เข้า'} ${walletOf(tx.walletId).name}` : 'ไม่ได้ลงบัญชี'}</div>
                  </div>
                  <div className="end"><Amount value={p.amount} /></div>
                  <button className="del" aria-label="ลบ" onClick={() => removePayment(p.id, !!p.txId)}><X size={18} /></button>
                </div>
              );
            })}
          </div>
        ) : <p className="muted small">ยังไม่มี</p>}
      </div>

      <div className="btn-row" style={{ marginTop: 24 }}>
        <button className="btn secondary" onClick={() => open({ kind: 'debtForm', debtId })}>แก้ไข</button>
      </div>
      <button className="btn danger" onClick={removeDebt}>ลบหนี้นี้</button>
    </SheetFrame>
  );
}
