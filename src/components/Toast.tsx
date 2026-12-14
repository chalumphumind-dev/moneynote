import { useEffect, useState } from 'react';
import { useUI } from '../store/ui';

export function Toast() {
  const toast = useUI((s) => s.toast);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  return <div className={`toast ${visible ? 'show' : ''}`}>{toast?.msg}</div>;
}
