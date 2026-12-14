import { useState } from 'react';
import { SheetFrame } from '../../components/Sheet';
import { AmountInput, Field, Seg } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { currentMonthKey, dateLong, todayISO } from '../../lib/date';
import { instalmentCount, perMonthFor, schedule } from '../../lib/debtPlan';
import { money, parseAmount } from '../../lib/format';
import type { DebtDirection } from '../../types';

type Mode = 'once' | 'plan';

export function DebtForm({ debtId, direction }: { debtId?: string; direction?: DebtDirection }) {
  const existing = useData((s) => s.debts.find((d) => d.id === debtId));
  const { addDebt, updateDebt } = useData();
  const { open, close, setDebtDir } = useUI();

  const [dir, setDir] = useState<DebtDirection>(existing?.direction ?? direction ?? 'owe');
  const [person, setPerson] = useState(existing?.person ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [startDate, setStartDate] = useState(existing?.startDate ?? todayISO());
  const [dueDate, setDueDate] = useState(existing?.plan ? '' : existing?.dueDate ?? '');
  const [note, setNote] = useState(existing?.note ?? '');

  const [mode, setMode] = useState<Mode>(existing?.plan ? 'plan' : 'once');
  const plan = existing?.plan;
  const [perMonth, setPerMonth] = useState(plan ? String(plan.perMonth) : '');
  const [months, setMonths] = useState(plan && existing ? String(plan.amounts?.length ?? instalmentCount(existing.amount, plan.perMonth)) : '');
  // Instalments edited one by one survive until the total, count or per-month amount is changed here.
  const [customAmounts, setCustomAmounts] = useState(plan?.amounts);
  const [firstMonth, setFirstMonth] = useState(plan?.firstMonth ?? currentMonthKey());
  const [day, setDay] = useState(plan ? String(plan.day) : String(new Date().getDate()));

  const total = parseAmount(amount);

  // The two plan fields drive each other: months → per month, per month → months.
  function onMonths(v: string) {
    setMonths(v); setCustomAmounts(undefined);
    const n = parseInt(v, 10);
    if (total > 0 && n > 0) setPerMonth(String(perMonthFor(total, n)));
  }
  function onPerMonth(v: string) {
    setPerMonth(v); setCustomAmounts(undefined);
    const p = parseAmount(v);
    if (total > 0 && p > 0) setMonths(String(instalmentCount(total, p)));
  }
  function onAmount(v: string) {
    setAmount(v); setCustomAmounts(undefined);
    const t = parseAmount(v), n = parseInt(months, 10);
    if (mode === 'plan' && t > 0 && n > 0) setPerMonth(String(perMonthFor(t, n)));
  }

  const per = parseAmount(perMonth);
  const dayNum = parseInt(day, 10);
  const planValid = total > 0 && per > 0 && dayNum >= 1 && dayNum <= 31 && /^\d{4}-\d{2}$/.test(firstMonth);
  const planObj = { perMonth: per, firstMonth, day: dayNum, ...(customAmounts ? { amounts: customAmounts } : {}) };
  const preview = mode === 'plan' && planValid ? schedule(total, planObj) : [];

  function save() {
    if (!person.trim()) { toast('ใส่ชื่อก่อน'); return; }
    if (!(total > 0)) { toast('ใส่ยอดหนี้ก่อน'); return; }
    if (mode === 'plan' && !planValid) { toast('กรอกข้อมูลการผ่อนให้ครบ'); return; }
    if (mode === 'plan' && per > total) { toast('ยอดต่องวดมากกว่ายอดหนี้'); return; }

    const rec = {
      direction: dir, person: person.trim(), title: title.trim(), amount: total, startDate, note: note.trim(),
      plan: mode === 'plan' ? planObj : undefined,
      dueDate: mode === 'plan' ? preview[preview.length - 1].date : dueDate,
    };
    if (existing) { updateDebt(existing.id, rec); open({ kind: 'debtDetail', debtId: existing.id }); }
    else { addDebt(rec); close(); }
    setDebtDir(dir);
    toast('บันทึกแล้ว');
  }

  const isOwe = dir === 'owe';
  return (
    <SheetFrame title={existing ? 'แก้ไขหนี้' : 'หนี้ใหม่'}>
      <Seg value={dir} onChange={setDir}
        options={[{ value: 'owe', label: 'ฉันค้างจ่าย' }, { value: 'lend', label: 'คนอื่นค้างฉัน' }]} />
      <Field label={isOwe ? 'ค้างใคร' : 'ใครค้าง'} htmlFor="d-person">
        <input id="d-person" className="input" placeholder={isOwe ? 'บัตรเครดิต, แม่, เพื่อน' : 'ชื่อเพื่อน'}
          value={person} onChange={(e) => setPerson(e.target.value)} />
      </Field>
      <Field label="เรื่อง" htmlFor="d-title">
        <input id="d-title" className="input" placeholder="ผ่อนมือถือ, ยืมค่าเช่าห้อง" value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="ยอดหนี้ทั้งหมด" htmlFor="d-amount">
        <AmountInput id="d-amount" value={amount} onChange={onAmount} />
      </Field>

      <Field label="การจ่าย">
        <Seg value={mode} onChange={setMode}
          options={[{ value: 'once', label: 'จ่ายครั้งเดียว' }, { value: 'plan', label: 'ผ่อนรายเดือน' }]} />
      </Field>

      {mode === 'once' ? (
        <div className="row2">
          <Field label="วันที่เริ่ม" htmlFor="d-start"><input id="d-start" type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></Field>
          <Field label="ครบกำหนด (ถ้ามี)" htmlFor="d-due"><input id="d-due" type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
        </div>
      ) : (
        <>
          <div className="row2">
            <Field label="จำนวนงวด" htmlFor="d-months">
              <input id="d-months" className="input" inputMode="numeric" placeholder="10" value={months} onChange={(e) => onMonths(e.target.value)} />
            </Field>
            <Field label="งวดละ (บาท)" htmlFor="d-per">
              <input id="d-per" className="input" inputMode="decimal" placeholder="0" value={perMonth} onChange={(e) => onPerMonth(e.target.value)} />
            </Field>
          </div>
          <div className="row2">
            <Field label="งวดแรกเดือน" htmlFor="d-first">
              <input id="d-first" type="month" className="input" value={firstMonth} onChange={(e) => setFirstMonth(e.target.value)} />
            </Field>
            <Field label="จ่ายทุกวันที่" htmlFor="d-day">
              <input id="d-day" className="input" inputMode="numeric" placeholder="15" value={day} onChange={(e) => setDay(e.target.value)} />
            </Field>
          </div>
          {customAmounts && (
            <p className="hint" style={{ marginTop: -4 }}>
              ยอดแต่ละงวดถูกแก้ไว้แล้ว ถ้าเปลี่ยนยอดหนี้ จำนวนงวด หรืองวดละ จะกลับเป็นงวดละเท่ากัน
            </p>
          )}
          {!customAmounts && preview.length > 0 && (
            <p className="hint" style={{ marginTop: -4 }}>
              {preview.length} งวด งวดละ {money(per)}
              {preview[preview.length - 1].amount !== per && ` งวดสุดท้าย ${money(preview[preview.length - 1].amount)}`}
              {' '}จบงวด {dateLong(preview[preview.length - 1].date)}
            </p>
          )}
        </>
      )}

      <Field label="โน้ต" htmlFor="d-note"><input id="d-note" className="input" placeholder="ดอกเบี้ย 0%" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <button className="btn" onClick={save}>บันทึก</button>
    </SheetFrame>
  );
}
