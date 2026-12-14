import type { CSSProperties, ReactNode, Ref } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useUI } from '../store/ui';
import { monthLabel } from '../lib/date';
import { fmtNum } from '../lib/format';
import { Icon } from '../lib/icons';
import type { Category, Wallet } from '../types';

/** A money figure in condensed numerals with a small baht sign. */
export function Amount({ value, sign, size, className = '' }: {
  value: number; sign?: '+' | '−' | 'auto'; size?: 'xl' | 'lg' | 'md'; className?: string;
}) {
  const s = sign === 'auto' ? (value < 0 ? '−' : '') : sign ?? '';
  return (
    <span className={`amount ${size ?? ''} ${className}`}>
      {s}<span className="cur">฿</span>{fmtNum(Math.abs(value))}
    </span>
  );
}

export function MonthSwitch() {
  const { year, month, shiftMonth } = useUI();
  return (
    <div className="month-switch">
      <button onClick={() => shiftMonth(-1)} aria-label="เดือนก่อน"><ChevronLeft size={20} /></button>
      <span>{monthLabel(year, month)}</span>
      <button onClick={() => shiftMonth(1)} aria-label="เดือนถัดไป"><ChevronRight size={20} /></button>
    </div>
  );
}

interface SegOption<T extends string> { value: T; label: string; tone?: 'income' | 'expense' }
export function Seg<T extends string>({ options, value, onChange }: {
  options: SegOption<T>[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} onClick={() => onChange(o.value)}
          className={o.value === value ? `on ${o.tone ? o.tone + '-on' : ''}` : ''}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return <div className="empty">{icon}<div>{children}</div></div>;
}

export function Field({ label, children, style, htmlFor }: {
  label: string; children: ReactNode; style?: CSSProperties; htmlFor?: string;
}) {
  return <div className="field" style={style}><label htmlFor={htmlFor}>{label}</label>{children}</div>;
}

export function AmountInput({ id, value, onChange, tone, small, inputRef }: {
  id: string; value: string; onChange: (v: string) => void; tone?: 'in'; small?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className={`amount-field ${tone ?? ''} ${small ? 'small-amt' : ''}`}>
      <span className="cur">฿</span>
      <input id={id} ref={inputRef} inputMode="decimal" placeholder="0" autoComplete="off"
        value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function WalletPicker({ wallets, value, onChange, balances, exclude }: {
  wallets: Wallet[]; value?: string; onChange: (id: string) => void;
  balances: Record<string, number>; exclude?: string;
}) {
  return (
    <div className="wallet-picker">
      {wallets.filter((w) => w.id !== exclude).map((w) => (
        <button key={w.id} type="button" onClick={() => onChange(w.id)} className={w.id === value ? 'on' : ''}>
          <span className="dot" style={{ background: w.color }}><Icon name={w.icon} size={16} /></span>
          <span>
            <span className="wp-name">{w.name}</span>
            <span className="wp-bal">฿{fmtNum(balances[w.id] ?? 0)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export function CategoryGrid({ categories, value, onChange }: {
  categories: Category[]; value?: string; onChange: (id: string) => void;
}) {
  return (
    <div className="cat-grid">
      {categories.map((c) => (
        <button key={c.id} type="button" className={c.id === value ? 'on' : ''} onClick={() => onChange(c.id)}>
          <span className="sq"><Icon name={c.icon} size={22} /></span>
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

export function ThinBar({ pct, color }: { pct: number; color?: string }) {
  return (
    <div className="thin-bar">
      <i style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}
