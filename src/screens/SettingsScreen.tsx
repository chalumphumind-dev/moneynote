import { useRef } from 'react';
import { ArrowLeft, Download, Plus, Upload, X } from 'lucide-react';
import { snapshot, useData } from '../store/data';
import { normalize } from '../store/migrate';
import { toast, useUI } from '../store/ui';
import { todayISO } from '../lib/date';
import { Icon } from '../lib/icons';
import type { CatType } from '../types';

export function SettingsScreen() {
  const { categories, transactions, debts, wallets, deleteCategory, replaceAll, reset } = useData();
  const { open, setTab } = useUI();
  const fileRef = useRef<HTMLInputElement>(null);

  async function exportData() {
    const json = JSON.stringify({ app: 'MoneyNote', exportedAt: new Date().toISOString(), ...snapshot() }, null, 2);
    const name = `moneynote-backup-${todayISO()}.json`;
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; }
      catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = normalize(JSON.parse(await f.text()));
      if (!data) throw new Error('invalid');
      if (!confirm(`นำเข้า ${data.transactions.length} รายการ, ${data.wallets.length} กระเป๋า, หนี้ ${data.debts.length} รายการ\nข้อมูลปัจจุบันจะถูกแทนที่ทั้งหมด`)) return;
      replaceAll(data);
      toast('นำเข้าเรียบร้อย');
    } catch {
      alert('อ่านไฟล์นี้ไม่ได้ ต้องเป็นไฟล์ที่ส่งออกจาก MoneyNote');
    }
  }

  function removeCategory(type: CatType, id: string) {
    if (categories[type].length <= 1) { toast('ต้องมีอย่างน้อย 1 หมวด'); return; }
    const used = transactions.filter((t) => t.type === type && t.category === id).length;
    if (!confirm(used ? `มี ${used} รายการใช้หมวดนี้อยู่ จะแสดงเป็น "ไม่ระบุ" ลบไหม?` : 'ลบหมวดนี้?')) return;
    deleteCategory(type, id);
  }

  const catSection = (type: CatType, title: string) => (
    <div className="section">
      <div className="section-head">
        <h2>{title}</h2>
        <button className="text-btn" onClick={() => open({ kind: 'category', type })}><Plus size={18} />เพิ่ม</button>
      </div>
      <div className="rows">
        {categories[type].map((c) => (
          <div className="row" key={c.id}>
            <div className="ico"><Icon name={c.icon} size={19} /></div>
            <div className="main">{c.name}</div>
            <button className="del" aria-label={`ลบ ${c.name}`} onClick={() => removeCategory(type, c.id)}><X size={18} /></button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="topbar">
        <button className="icon-btn" aria-label="กลับ" onClick={() => setTab('home')}><ArrowLeft size={20} /></button>
        <h1 style={{ flex: 1 }}>ตั้งค่า</h1>
      </div>

      <div className="section" style={{ marginTop: 0 }}>
        <h2>สำรองข้อมูล</h2>
        <p className="small muted" style={{ margin: '6px 0 14px' }}>
          ข้อมูลอยู่ในเครื่องนี้เท่านั้น ส่งออกเก็บไว้ใน iCloud Drive หรือ Google Drive เป็นระยะ เผื่อเปลี่ยนเครื่อง
        </p>
        <div className="btn-row">
          <button className="btn" onClick={exportData}><Download size={18} />ส่งออก</button>
          <button className="btn secondary" onClick={() => fileRef.current?.click()}><Upload size={18} />นำเข้า</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
      </div>

      {catSection('expense', 'หมวดรายจ่าย')}
      {catSection('income', 'หมวดรายรับ')}

      <div className="section">
        <dl className="facts">
          <div><dt>กระเป๋า</dt><dd className="num">{wallets.length}</dd></div>
          <div><dt>รายการ</dt><dd className="num">{transactions.length}</dd></div>
          <div><dt>หนี้</dt><dd className="num">{debts.length}</dd></div>
          <div><dt>เวอร์ชัน</dt><dd className="num">{__APP_VERSION__}</dd></div>
          <div><dt>อัปเดตล่าสุด</dt><dd>{new Date(__BUILD_TIME__).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })}</dd></div>
        </dl>
        <button className="btn danger" style={{ marginTop: 12 }} onClick={() => {
          if (confirm('ลบข้อมูลทั้งหมด? ย้อนกลับไม่ได้') && confirm('ยืนยันอีกครั้ง ลบทั้งหมดจริงไหม?')) { reset(); toast('ล้างข้อมูลแล้ว'); }
        }}>ลบข้อมูลทั้งหมด</button>
      </div>
    </>
  );
}
