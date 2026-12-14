import { CreditCard, Handshake } from 'lucide-react';
import { Amount, ThinBar } from '../../components/common';
import { debtPaid, debtRemaining } from '../../lib/calc';
import { dateLong, daysBetween, todayISO } from '../../lib/date';
import { instalmentCount, nextDueDate } from '../../lib/debtPlan';
import { money } from '../../lib/format';
import { useUI } from '../../store/ui';
import type { Debt } from '../../types';

/** `short` drops the word "due" for places that already label it. */
export function dueStatus(debt: Debt, short = false): { text: string; tone: '' | 'late' | 'soon' | 'done' } | null {
  if (debtRemaining(debt) <= 0) return { text: 'ชำระครบแล้ว', tone: 'done' };
  const due = nextDueDate(debt);
  if (!due) return null;
  const what = debt.plan ? 'งวดถัดไป' : 'ครบกำหนด';
  const left = daysBetween(todayISO(), due);
  if (left < 0) return { text: short ? `(เลยมา ${-left} วัน)` : `เลยกำหนด ${-left} วัน`, tone: 'late' };
  if (left === 0) return { text: short ? '(วันนี้)' : `${what}วันนี้`, tone: 'soon' };
  if (left <= 7) return { text: short ? `(อีก ${left} วัน)` : `${what}ในอีก ${left} วัน`, tone: 'soon' };
  return short ? null : { text: `${what} ${dateLong(due)}`, tone: '' };
}

export function DueStatus({ debt, short }: { debt: Debt; short?: boolean }) {
  const s = dueStatus(debt, short);
  return s ? <span className={`status ${s.tone}`}>{s.text}</span> : null;
}

export function DebtItem({ debt }: { debt: Debt }) {
  const open = useUI((s) => s.open);
  const paid = debtPaid(debt);
  const pct = debt.amount > 0 ? (paid / debt.amount) * 100 : 0;
  const s = dueStatus(debt);
  const plan = debt.plan
    ? `ผ่อน ${money(debt.plan.perMonth)}/เดือน`
    : debt.title;
  return (
    <button className="row" onClick={() => open({ kind: 'debtDetail', debtId: debt.id })}>
      <div className="ico">{debt.direction === 'owe' ? <CreditCard size={19} strokeWidth={1.75} /> : <Handshake size={19} strokeWidth={1.75} />}</div>
      <div className="main">
        <div className="title">{debt.title && debt.plan ? `${debt.person} ${debt.title}` : debt.person}</div>
        {(plan || s) && (
          <div className="sub">
            {s && <span className={`status ${s.tone}`}>{s.text}</span>}{plan && s ? ', ' : ''}{plan}
          </div>
        )}
        <ThinBar pct={pct} />
      </div>
      <div className="end">
        <Amount value={debtRemaining(debt)} />
        <span className="small muted">
          {debt.plan ? `${Math.min(instalmentCount(debt.amount, debt.plan.perMonth), Math.floor(paid / debt.plan.perMonth + 1e-6))}/${instalmentCount(debt.amount, debt.plan.perMonth)} งวด` : `จาก ${money(debt.amount)}`}
        </span>
      </div>
    </button>
  );
}
