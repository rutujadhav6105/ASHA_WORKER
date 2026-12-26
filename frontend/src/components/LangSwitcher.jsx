import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';

const LANGS = [
  { code: 'mr', label: 'मराठी', short: 'मराठी' },
  { code: 'hi', label: 'हिंदी', short: 'हिंदी' },
  { code: 'en', label: 'English', short: 'EN' },
];

export default function LangSwitcher({ lang, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const current = LANGS.find((l) => l.code === lang) || LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: '#fff',
          border: '1.5px solid var(--border)',
          borderRadius: 10,
          padding: '6px 10px',
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--text)',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        <Languages size={15} color="#1A9E5C" />
        <span>{current.short}</span>
        <ChevronDown
          size={14}
          color="#6B7A8D"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.16s ease',
          }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language options"
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 6px)',
            minWidth: 140,
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 5,
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
            zIndex: 80,
          }}
        >
          {LANGS.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(item.code);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 10px',
                  border: 'none',
                  borderRadius: 8,
                  background: active ? 'var(--green-light)' : 'transparent',
                  color: active ? 'var(--green-dark)' : 'var(--text)',
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{item.label}</span>
                {active && <Check size={14} color="#1A9E5C" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
