import { useEffect, useRef, useState } from 'react';
import { SheetFrame } from '../components/Sheet';
import { Field } from '../components/common';
import { useData } from '../store/data';
import { toast, useUI } from '../store/ui';
import { CATEGORY_ICON_KEYS } from '../lib/iconNames';
import { Icon } from '../lib/icons';
import type { CatType } from '../types';

export function CategoryForm({ type }: { type: CatType }) {
  const addCategory = useData((s) => s.addCategory);
  const close = useUI((s) => s.close);
  const [icon, setIcon] = useState<string>('tag');
  const [name, setName] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setTimeout(() => nameRef.current?.focus(), 300); }, []);

  function save() {
    if (!name.trim()) { toast('ใส่ชื่อหมวดก่อน'); return; }
    addCategory(type, name.trim(), icon);
    close(); toast('เพิ่มหมวดแล้ว');
  }

  return (
    <SheetFrame title={type === 'income' ? 'หมวดรายรับใหม่' : 'หมวดรายจ่ายใหม่'}>
      <Field label="ชื่อหมวด" htmlFor="c-name">
        <input id="c-name" ref={nameRef} className="input" placeholder="สัตว์เลี้ยง" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="ไอคอน">
        <div className="icon-grid">
          {CATEGORY_ICON_KEYS.map((k) => (
            <button key={k} type="button" aria-label={k} className={k === icon ? 'on' : ''} onClick={() => setIcon(k)}>
              <Icon name={k} size={20} />
            </button>
          ))}
        </div>
      </Field>
      <button className="btn" onClick={save}>เพิ่มหมวด</button>
    </SheetFrame>
  );
}
