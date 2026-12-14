import { useEffect, useRef, useState } from 'react';
import { SheetFrame } from '../../components/Sheet';
import { AmountInput, Field } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { debtPaid } from '../../lib/calc';
import { dateLong } from '../../lib/date';
import { debtSchedule, sumAmounts } from '../../lib/debtPlan';
import { money, parseAmount } from '../../lib/format';

/** Edit one instalment's amount (optionally carrying it to the instalments after it). */
export function InstalmentSheet({ debtId, index }: { debtId: string; index: number }) {
  const debt = useData((s) => s.debts.find((d) => d.id === debtId));
  const setInstalments = useData((s) => s.setInstalments);
  const open = useUI((s) => s.open);
  const sched = debt ? debtSchedule(debt) : [];
  const inst = sched[index];
  const [value, setValue] = useState(inst ? String(inst.amount) : '');
  const [applyRest, setApplyRest] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => { setTimeout(() => ref.current?.select(), 300); }, []);

  if (!debt || !inst) return null;
  const back = () => open({ kind: 'debtDetail', debtId });

  const amount = parseAmount(value);
  const next = sched.map((i, k) => (k === index || (applyRest && k > index) ? amount : i.amount));
  const newTotal = amount > 0 ? sumAmounts(next) : debt.amount;
  const isLast = index === sched.length - 1;

  function save() {
    if (!(amount > 0)) { toast('ใส่ยอดงวดก่อน'); return; }
    if (newTotal < debtPaid(debt!) && !confirm(`ยอดหนี้รวมใหม่ (${money(newTotal)}) น้อยกว่าที่จ่ายไปแล้ว (${money(debtPaid(debt!))}) บันทึกต่อไหม?`)) return;
    setInstalments(debtId, next);
    back();
    toast('แก้ยอดงวดแล้ว');
  }

  return (
    <SheetFrame title={`งวดที่ ${inst.no} จาก ${sched.length}`}>
      <p className="muted" style={{ margin: '-8px 0 16px' }}>ครบกำหนด {dateLong(inst.date)}</p>
      <Field label="ยอดงวดนี้" htmlFor="i-amount">
        <AmountInput id="i-amount" inputRef={ref} value={value} onChange={setValue} />
      </Field>
      {!isLast && (
        <label className="check">
          <input type="checkbox" checked={applyRest} onChange={(e) => setApplyRest(e.target.checked)} />
          ใช้ยอดนี้กับงวดที่ {inst.no + 1}–{sched.length} ด้วย
        </label>
      )}
      <dl className="facts" style={{ marginBottom: 16 }}>
        <div><dt>ยอดหนี้รวม</dt><dd><span className="num">{money(newTotal)}</span>{newTotal !== debt.amount && <span className="muted small"> (เดิม {money(debt.amount)})</span>}</dd></div>
      </dl>
      <button className="btn" onClick={save}>บันทึก</button>
      <button className="btn secondary" onClick={back}>ยกเลิก</button>
    </SheetFrame>
  );
}
