import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import FieldLabel from './FieldLabel';

export default function CustomSelect({
  label,
  value,
  options, // [{ value, label }] or ['str']
  onChange,
  icon: Icon,
  disabled = false,
  error,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const normalized = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o
  );
  const current = normalized.find((o) => o.value === value) || normalized[0];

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
    <div ref={wrapRef} className="field-wrap" style={{ position: 'relative' }}>
      <FieldLabel label={label} />
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`select-trigger ${disabled ? 'is-disabled' : ''} ${
          error ? 'has-error' : value ? 'has-value' : ''
        }`}
      >
        <span className="select-text">
          <span className="select-value">{current?.label || ''}</span>
        </span>
        <ChevronDown
          size={17}
          className="select-chevron"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.18s ease',
          }}
        />
      </button>
      {error && <p className="field-error">{error}</p>}

      {open && (
        <div
          role="listbox"
          className="custom-select-menu"
        >
          {normalized.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                className={`custom-select-option ${active ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {active && <Check size={15} color="#1A9E5C" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
