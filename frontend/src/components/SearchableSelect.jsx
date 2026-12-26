import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import FieldLabel from './FieldLabel';

export default function SearchableSelect({
  label,
  placeholder,
  value,
  options,
  onSelect,
  icon: Icon,
  disabled = false,
  error,
  searchPlaceholder = 'Search...',
  emptyText = 'No matching results',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="field-wrap">
      <FieldLabel label={label} />
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(true)}
        className={`select-trigger ${disabled ? 'is-disabled' : ''} ${
          error ? 'has-error' : value ? 'has-value' : ''
        }`}
      >
        <span className="select-text">
          <span className={`select-value ${value ? '' : 'is-placeholder'}`}>
            {value || placeholder}
          </span>
        </span>
        <ChevronDown
          size={18}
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
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="picker-sheet" role="dialog" aria-modal="true" aria-label={label}>
            <div className="picker-handle" />
            <div className="picker-header">
              <div className="picker-title-row">
                {Icon && (
                  <span className="picker-badge-icon">
                    <Icon size={18} />
                  </span>
                )}
                <div>
                  <h3>{placeholder}</h3>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>
                    {filtered.length} / {options.length}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="picker-search">
              <Search size={17} className="picker-search-icon" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
              />
              {query && (
                <button
                  type="button"
                  className="picker-clear-btn"
                  onClick={() => setQuery('')}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="picker-list">
              {filtered.length === 0 ? (
                <div className="picker-empty">{emptyText}</div>
              ) : (
                filtered.map((item) => {
                  const selected = item === value;
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`picker-item ${selected ? 'selected' : ''}`}
                      onClick={() => {
                        onSelect(item);
                        setOpen(false);
                      }}
                    >
                      <span className="picker-item-left">
                        {Icon && <Icon size={17} />}
                        <span>{item}</span>
                      </span>
                      {selected && <Check size={18} />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
