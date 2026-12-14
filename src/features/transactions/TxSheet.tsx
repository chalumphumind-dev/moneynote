import { useEffect, useRef, useState } from 'react';
import { SheetFrame } from '../../components/Sheet';
import { AmountInput, CategoryGrid, Field, Seg, WalletPicker } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { useActiveWallets, useBalances, useSticky } from '../../lib/hooks';
import { todayISO } from '../../lib/date';
import { parseAmount } from '../../lib/format';
import type { Transaction, TxType } from '../../types';

const TYPE_OPTIONS = [
  { value: 'expense' as const, label: 'รายจ่าย', tone: 'expense' as const },
  { value: 'income' as const, label: 'รายรับ', tone: 'income' as const },
  { value: 'transfer' as const, label: 'ย้ายเงิน' },
];

export function TxSheet({ txId, preset }: { txId?: string; preset?: Partial<Transaction> }) {
  const existing = useSticky(useData((s) => s.transactions.find((t) => t.id === txId)));
  const categories = useData((s) => s.categories);
  const allWallets = useData((s) => s.wallets);
  const { addTx, updateTx, deleteTx } = useData();
  const { close, goToDate } = useUI();
  const activeWallets = useActiveWallets();
  const balances = useBalances();
  const amountRef = useRef<HTMLInputElement>(null);

  const start = existing ?? preset ?? {};
  const [type, setType] = useState<TxType>(start.type ?? 'expense');
  const [amount, setAmount] = useState(start.amount ? String(start.amount) : '');
  const [category, setCategory] = useState(start.category);
  const [walletId, setWalletId] = useState(
    start.walletId ?? activeWallets.find((w) => w.id !== start.toWalletId)?.id ?? activeWallets[0]?.id,
  );
  const [toWalletId, setToWalletId] = useState(start.toWalletId);
  const [date, setDate] = useState(start.date ?? todayISO());
  const [note, setNote] = useState(start.note ?? '');

  const editing = !!existing;
  const linkedToDebt = !!existing?.debtId;
  // Archived wallets stay visible when editing an entry that uses one.
  const wallets = allWallets.filter((w) => !w.archived || w.id === walletId || w.id === toWalletId);

  useEffect(() => { if (!editing) setTimeout(() => amountRef.current?.focus(), 300); }, [editing]);

  const cats = type === 'transfer' ? [] : categories[type];
  const effectiveCategory = cats.some((c) => c.id === category) ? category : cats[0]?.id;
  const isTransfer = type === 'transfer';

  function save() {
    const value = parseAmount(amount);
    if (!(value > 0)) { toast('ใส่จำนวนเงินก่อน'); amountRef.current?.focus(); return; }
    if (!walletId) { toast('เลือกกระเป๋าก่อน'); return; }
    if (!date) { toast('เลือกวันที่ก่อน'); return; }
    if (isTransfer && (!toWalletId || toWalletId === walletId)) { toast('เลือกกระเป๋าปลายทาง'); return; }

    const rec = {
      type, amount: value, date, note: note.trim(), walletId,
      category: isTransfer ? undefined : effectiveCategory,
      toWalletId: isTransfer ? toWalletId : undefined,
    };
    if (editing) updateTx(existing.id, rec);
    else { addTx(rec); goToDate(date); }
    close(); toast(editing ? 'แก้ไขแล้ว' : 'บันทึกแล้ว');
  }

  function remove() {
    if (!existing || !confirm(linkedToDebt ? 'ลบรายการนี้? ประวัติการชำระหนี้ที่ผูกไว้จะถูกลบด้วย' : 'ลบรายการนี้?')) return;
    deleteTx(existing.id); close(); toast('ลบแล้ว');
  }

  return (
    <SheetFrame title={editing ? 'แก้ไขรายการ' : 'รายการใหม่'}>
      {!linkedToDebt && <Seg options={TYPE_OPTIONS} value={type} onChange={setType} />}

      <Field label="จำนวนเงิน" htmlFor="tx-amount">
        <AmountInput id="tx-amount" inputRef={amountRef} value={amount} onChange={setAmount} tone={type === 'income' ? 'in' : undefined} />
      </Field>

      <Field label={isTransfer ? 'จาก' : type === 'income' ? 'เข้ากระเป๋า' : 'จ่ายจาก'}>
        <WalletPicker wallets={wallets} value={walletId} balances={balances}
          onChange={(id) => { setWalletId(id); if (id === toWalletId) setToWalletId(undefined); }} />
      </Field>

      {isTransfer ? (
        <Field label="ไปที่">
          <WalletPicker wallets={wallets} value={toWalletId} balances={balances} exclude={walletId} onChange={setToWalletId} />
          {wallets.length < 2 && <p className="hint" style={{ marginTop: 8 }}>ต้องมีอย่างน้อย 2 กระเป๋า สร้างเพิ่มได้ที่แท็บกระเป๋า</p>}
        </Field>
      ) : (
        <Field label="หมวดหมู่">
          <CategoryGrid categories={cats} value={effectiveCategory} onChange={setCategory} />
        </Field>
      )}

      <div className="row2">
        <Field label="วันที่" htmlFor="tx-date">
          <input id="tx-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="โน้ต" htmlFor="tx-note">
          <input id="tx-note" className="input" placeholder={isTransfer ? 'เก็บออม' : 'ข้าวกลางวัน'}
            value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>

      {linkedToDebt && <p className="hint" style={{ marginTop: 0 }}>รายการนี้มาจากการชำระหนี้</p>}
      <button className="btn" onClick={save}>บันทึก</button>
      {editing && <button className="btn danger" onClick={remove}>ลบรายการนี้</button>}
    </SheetFrame>
  );
}
