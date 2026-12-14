import { useState } from 'react';
import { SheetFrame } from '../../components/Sheet';
import { Amount, Field } from '../../components/common';
import { useData } from '../../store/data';
import { toast, useUI } from '../../store/ui';
import { WALLET_COLORS, WALLET_ICONS } from '../../lib/defaults';
import { Icon } from '../../lib/icons';
import { parseAmount } from '../../lib/format';

export function WalletForm({ walletId }: { walletId?: string }) {
  const existing = useData((s) => s.wallets.find((w) => w.id === walletId));
  const { addWallet, updateWallet } = useData();
  const open = useUI((s) => s.open);
  const close = useUI((s) => s.close);

  const [name, setName] = useState(existing?.name ?? '');
  const [icon, setIcon] = useState<string>(existing?.icon ?? WALLET_ICONS[0]);
  const [color, setColor] = useState(existing?.color ?? WALLET_COLORS[0]);
  const [initial, setInitial] = useState(existing ? String(existing.initialBalance || '') : '');
  const [goal, setGoal] = useState(existing?.goal ? String(existing.goal) : '');

  function save() {
    if (!name.trim()) { toast('ตั้งชื่อกระเป๋าก่อน'); return; }
    const initialBalance = initial.trim() ? parseAmount(initial) : 0;
    const goalValue = goal.trim() ? parseAmount(goal) : undefined;
    if (Number.isNaN(initialBalance)) { toast('ยอดเริ่มต้นไม่ถูกต้อง'); return; }
    if (goalValue !== undefined && !(goalValue > 0)) { toast('เป้าหมายไม่ถูกต้อง'); return; }

    const rec = { name: name.trim(), icon, color, initialBalance, goal: goalValue };
    if (existing) {
      updateWallet(existing.id, rec);
      open({ kind: 'walletDetail', walletId: existing.id });
    } else {
      addWallet(rec);
      close();
    }
    toast('บันทึกแล้ว');
  }

  const previewBalance = parseAmount(initial) || 0;

  return (
    <SheetFrame title={existing ? 'แก้ไขกระเป๋า' : 'กระเป๋าใหม่'}>
      <div className="wallet-block" style={{ background: color }}>
        <div className="top"><span><Icon name={icon} size={18} />{name || 'ชื่อกระเป๋า'}</span></div>
        <Amount value={previewBalance} sign="auto" size="lg" />
      </div>

      <Field label="ชื่อ" htmlFor="w-name">
        <input id="w-name" className="input" placeholder="บัญชีออมทรัพย์, เงินเก็บเที่ยว" value={name}
          onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="ไอคอน">
        <div className="icon-grid">
          {WALLET_ICONS.map((i) => (
            <button key={i} type="button" aria-label={i} className={i === icon ? 'on' : ''} onClick={() => setIcon(i)}>
              <Icon name={i} size={20} />
            </button>
          ))}
        </div>
      </Field>
      <Field label="สี">
        <div className="color-row">
          {WALLET_COLORS.map((c) => (
            <button key={c} type="button" aria-label={c} className={c === color ? 'on' : ''}
              style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
      </Field>
      <div className="row2">
        <Field label="เงินที่มีอยู่ตอนนี้" htmlFor="w-initial">
          <input id="w-initial" className="input" inputMode="decimal" placeholder="0" value={initial} onChange={(e) => setInitial(e.target.value)} />
        </Field>
        <Field label="เป้าหมาย (ถ้ามี)" htmlFor="w-goal">
          <input id="w-goal" className="input" inputMode="decimal" placeholder="ไม่ตั้ง" value={goal} onChange={(e) => setGoal(e.target.value)} />
        </Field>
      </div>
      <p className="hint">เงินที่มีอยู่ก่อนเริ่มใช้แอป ไม่นับเป็นรายรับ</p>
      <button className="btn" onClick={save}>{existing ? 'บันทึก' : 'สร้างกระเป๋า'}</button>
    </SheetFrame>
  );
}
