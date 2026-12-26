import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import FieldLabel from './FieldLabel';

const MONTHS = {
  mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

const WEEKDAYS = {
  mr: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
  hi: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
  en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
};

function toISO(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function formatDisplay(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export default function DatePickerField({
  label,
  value,
  onChange,
  onBlur,
  error,
  allowFuture = false,
  placeholder,
}) {
  const { lang } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [open, setOpen] = useState(false);
  const todayISO = new Date().toISOString().slice(0, 10);

  const initialDate = useMemo(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
      const [y, m] = value.split('-').map(Number);
      return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [value]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  useEffect(() => {
    if (open) {
      setViewYear(initialDate.year);
      setViewMonth(initialDate.month);
    }
  }, [open, initialDate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        if (onBlur) onBlur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onBlur]);

  const years = useMemo(() => {
    const cur = new Date().getFullYear();
    const maxY = allowFuture ? cur + 10 : cur;
    const arr = [];
    for (let y = maxY; y >= 1920; y--) arr.push(y);
    return arr;
  }, [allowFuture]);

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (d) => {
    const iso = toISO(viewYear, viewMonth, d);
    if (!allowFuture && iso > todayISO) return;
    onChange(iso);
    setOpen(false);
    if (onBlur) onBlur();
  };

  const monthNames = MONTHS[lang] || MONTHS.mr;
  const weekdayNames = WEEKDAYS[lang] || WEEKDAYS.mr;

  return (
    <div className="field-wrap">
      <FieldLabel label={label} />
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`select-trigger ${error ? 'has-error' : value ? 'has-value' : ''}`}
      >
        <span className="select-text">
          <span className={`select-value ${value ? '' : 'is-placeholder'}`}>
            {value ? formatDisplay(value) : placeholder || L('तारीख निवडा', 'तारीख चुनें', 'Select date')}
          </span>
        </span>
      </button>
      {error && <p className="field-error">{error}</p>}

      {open && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setOpen(false);
              if (onBlur) onBlur();
            }
          }}
        >
          <div className="picker-sheet cal-sheet" role="dialog" aria-modal="true" aria-label={label}>
            <div className="picker-handle" />
            <div className="cal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="picker-badge-icon">
                  <Calendar size={17} />
                </span>
                <strong>{label?.replace('*', '').trim() || L('तारीख निवडा', 'तारीख चुनें', 'Select Date')}</strong>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => {
                  setOpen(false);
                  if (onBlur) onBlur();
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Month & Year Controls */}
            <div className="cal-nav">
              <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>

              <div className="cal-selects">
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="cal-select"
                >
                  {monthNames.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="cal-select"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Next month">
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="cal-grid">
              {weekdayNames.map((w, i) => (
                <div key={i} className="cal-weekday">
                  {w}
                </div>
              ))}

              {/* Day Cells */}
              {days.map((d, idx) => {
                if (!d) return <div key={`empty-${idx}`} />;
                const iso = toISO(viewYear, viewMonth, d);
                const disabled = !allowFuture && iso > todayISO;
                const isSelected = iso === value;
                const isToday = iso === todayISO;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectDay(d)}
                    className={`cal-day ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>

            {/* Footer Quick Actions */}
            <div className="cal-footer">
              <button
                type="button"
                className="nav-pill-btn"
                style={{ fontSize: 12 }}
                onClick={() => {
                  onChange('');
                  setOpen(false);
                  if (onBlur) onBlur();
                }}
              >
                {L('साफ करा', 'साफ़ करें', 'Clear')}
              </button>
              <button
                type="button"
                className="nav-pill-btn"
                style={{
                  fontSize: 12,
                  background: 'var(--green)',
                  color: '#fff',
                  borderColor: 'var(--green)',
                }}
                onClick={() => {
                  onChange(todayISO);
                  setOpen(false);
                  if (onBlur) onBlur();
                }}
              >
                {L('आज', 'आज', 'Today')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
