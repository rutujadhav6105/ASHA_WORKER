import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return iso || '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export default function PastMonthReportCalendar({
  mode = 'dashboard', // 'dashboard' | 'daily'
  selectedDate: controlledDate,
  onSelectDate,
  onNavigate,
  modalOnly = false,
  open: controlledOpen = false,
  onClose,
}) {
  const {
    lang,
    visits,
    dailyReports,
    childBirth0To6m,
    childDeathRecords,
    medicineDistributions,
    seniorCitizens,
    registerEntries,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(
    () => toISO(today.getFullYear(), today.getMonth(), today.getDate()),
    [today]
  );

  const minDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - 30);
    return d;
  }, [today]);

  const minISO = useMemo(
    () => toISO(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()),
    [minDate]
  );

  const [internalDate, setInternalDate] = useState(todayISO);
  const activeDate = controlledDate || internalDate;

  const setActiveDate = (iso) => {
    if (!controlledDate) setInternalDate(iso);
    if (onSelectDate) onSelectDate(iso);
  };

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [calOpen, setCalOpen] = useState(false);

  const isModalOpen = modalOnly ? controlledOpen : calOpen;
  const closeModal = () => {
    if (modalOnly && onClose) onClose();
    else setCalOpen(false);
  };

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen]);

  const canGoPrev =
    viewYear > minDate.getFullYear() ||
    (viewYear === minDate.getFullYear() && viewMonth > minDate.getMonth());
  const canGoNext =
    viewYear < today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth < today.getMonth());

  const prevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  // Build map of ISO date -> day report summary for past 30 days
  const reportByDate = useMemo(() => {
    const map = {};
    const ensure = (iso) => {
      if (!iso || iso < minISO || iso > todayISO) return null;
      if (!map[iso]) {
        map[iso] = {
          marriages: [],
          births: [],
          deaths: [],
          visits: [],
          childBirths: [],
          childDeaths: [],
          medDist: [],
          seniorCheckups: [],
          registers: [],
        };
      }
      return map[iso];
    };

    (dailyReports?.marriage || []).forEach((r) => {
      const bucket = ensure(r.date);
      if (bucket) bucket.marriages.push(r);
    });
    (dailyReports?.birth || []).forEach((r) => {
      const bucket = ensure(r.date);
      if (bucket) bucket.births.push(r);
    });
    (dailyReports?.death || []).forEach((r) => {
      const bucket = ensure(r.date);
      if (bucket) bucket.deaths.push(r);
    });

    if (mode === 'dashboard') {
      (visits || []).forEach((v) => {
        const d = /^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : todayISO;
        const bucket = ensure(d);
        if (bucket) bucket.visits.push(v);
      });
      (childBirth0To6m || []).forEach((r) => {
        const bucket = ensure(r.deliveryDate);
        if (bucket) bucket.childBirths.push(r);
      });
      (childDeathRecords || []).forEach((r) => {
        const bucket = ensure(r.deathDate);
        if (bucket) bucket.childDeaths.push(r);
      });
      (medicineDistributions || []).forEach((r) => {
        const bucket = ensure(r.treatmentDate);
        if (bucket) bucket.medDist.push(r);
      });
      (seniorCitizens || []).forEach((s) => {
        const checkups = s.checkups || [];
        if (checkups.length > 0) {
          checkups.forEach((c) => {
            const bucket = ensure(c.date);
            if (bucket) bucket.seniorCheckups.push({ name: s.name, ...c });
          });
        } else if (s.lastCheckupDate) {
          const bucket = ensure(s.lastCheckupDate);
          if (bucket) bucket.seniorCheckups.push({ name: s.name, issue: s.lastIssue, medicine: s.lastMedicine });
        }
      });
      (registerEntries || []).forEach((r) => {
        const bucket = ensure(r.date);
        if (bucket) bucket.registers.push(r);
      });
    }

    return map;
  }, [
    mode,
    minISO,
    todayISO,
    dailyReports,
    visits,
    childBirth0To6m,
    childDeathRecords,
    medicineDistributions,
    seniorCitizens,
    registerEntries,
  ]);

  const getTotalForDay = (iso) => {
    const b = reportByDate[iso];
    if (!b) return 0;
    return (
      b.marriages.length +
      b.births.length +
      b.deaths.length +
      b.visits.length +
      b.childBirths.length +
      b.childDeaths.length +
      b.medDist.length +
      b.seniorCheckups.length +
      b.registers.length
    );
  };

  const selectedBucket = reportByDate[activeDate] || {
    marriages: [],
    births: [],
    deaths: [],
    visits: [],
    childBirths: [],
    childDeaths: [],
    medDist: [],
    seniorCheckups: [],
    registers: [],
  };

  const selectedTotal = getTotalForDay(activeDate);
  const monthNames = MONTHS[lang] || MONTHS.mr;
  const weekdayNames = WEEKDAYS[lang] || WEEKDAYS.mr;

  const summaryItems =
    mode === 'daily'
      ? [
          { label: L('विवाह नोंद', 'विवाह', 'Marriage'), count: selectedBucket.marriages.length, color: '#7B2FBE', bg: '#F3E8FF' },
          { label: L('जन्म नोंद', 'जन्म', 'Birth'), count: selectedBucket.births.length, color: '#1A9E5C', bg: '#E8F8F0' },
          { label: L('मृत्यू नोंद', 'मृत्यु', 'Death'), count: selectedBucket.deaths.length, color: '#C62828', bg: '#FFEBEE' },
        ]
      : [
          { label: L('गृहभेटी', 'गृह भेंट', 'Home Visits'), count: selectedBucket.visits.length, color: '#1A9E5C', bg: '#E8F8F0', route: 'visits' },
          { label: L('विवाह नोंद', 'विवाह', 'Marriage'), count: selectedBucket.marriages.length, color: '#7B2FBE', bg: '#F3E8FF', route: 'daily-report' },
          { label: L('जन्म नोंद', 'जन्म', 'Birth'), count: selectedBucket.births.length + selectedBucket.childBirths.length, color: '#1565C0', bg: '#E3F2FD', route: 'daily-report' },
          { label: L('मृत्यू नोंद', 'मृत्यु', 'Death'), count: selectedBucket.deaths.length + selectedBucket.childDeaths.length, color: '#C62828', bg: '#FFEBEE', route: 'daily-report' },
          { label: L('औषध वाटप', 'दवा वितरण', 'Medicine'), count: selectedBucket.medDist.length, color: '#FF6B2B', bg: '#FFF0EA', route: 'medicine' },
          { label: L('ज्येष्ठ तपासणी', 'वरिष्ठ जांच', 'Senior Care'), count: selectedBucket.seniorCheckups.length, color: '#0288D1', bg: '#E1F5FE', route: 'senior-care' },
        ];

  const dayEntries = [
    ...selectedBucket.marriages.map((r) => ({ tag: L('विवाह', 'विवाह', 'Marriage'), title: `${r.primaryName} & ${r.secondaryName || '-'}`, sub: r.village, color: '#7B2FBE' })),
    ...selectedBucket.births.map((r) => ({ tag: L('जन्म', 'जन्म', 'Birth'), title: r.primaryName, sub: `${r.secondaryName || '-'} • ${r.village}`, color: '#1A9E5C' })),
    ...selectedBucket.deaths.map((r) => ({ tag: L('मृत्यू', 'मृत्यु', 'Death'), title: r.primaryName, sub: `${r.secondaryName || '-'} • ${r.village}`, color: '#C62828' })),
    ...selectedBucket.visits.map((v) => ({ tag: L('गृहभेट', 'भेंट', 'Visit'), title: v.name, sub: `${v.reason} • ${v.status}`, color: '#1A9E5C' })),
    ...selectedBucket.childBirths.map((r) => ({ tag: L('नवजात नोंद', 'नवजात', 'Newborn'), title: r.childName || r.motherName, sub: `${r.deliveryPlace} • ${r.weight}kg`, color: '#1565C0' })),
    ...selectedBucket.medDist.map((r) => ({ tag: L('औषध', 'दवा', 'Med'), title: r.patientName, sub: r.diagnosis || r.symptoms, color: '#FF6B2B' })),
    ...selectedBucket.seniorCheckups.map((r) => ({ tag: L('ज्येष्ठ', 'वरिष्ठ', 'Senior'), title: r.name, sub: r.issue || r.medicine || '-', color: '#0288D1' })),
    ...selectedBucket.registers.map((r) => ({ tag: L('नोंदवही', 'रजिस्टर', 'Register'), title: r.personName, sub: r.subPointLabel, color: '#37474F' })),
  ];

  const renderCalendarModal = () =>
    isModalOpen && (
      <div
        className="modal-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        <div className="picker-sheet cal-sheet" role="dialog" aria-modal="true" style={{ overflowY: 'auto' }}>
          <div className="picker-handle" />
          <div className="cal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="picker-badge-icon">
                <Calendar size={17} />
              </span>
              <strong>{L('कॅलेंडर व दैनंदिन अहवाल', 'कैलेंडर व दैनिक रिपोर्ट', 'Calendar & Day Report')}</strong>
            </div>
            <button type="button" className="icon-close-btn" onClick={closeModal}>
              <X size={18} />
            </button>
          </div>

          <div className="cal-nav">
            <button
              type="button"
              className="cal-nav-btn"
              onClick={prevMonth}
              disabled={!canGoPrev}
              aria-label="Previous month"
              style={{ opacity: canGoPrev ? 1 : 0.4, cursor: canGoPrev ? 'pointer' : 'not-allowed' }}
            >
              <ChevronLeft size={17} />
            </button>

            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>
              {monthNames[viewMonth]} {viewYear}
            </div>

            <button
              type="button"
              className="cal-nav-btn"
              onClick={nextMonth}
              disabled={!canGoNext}
              aria-label="Next month"
              style={{ opacity: canGoNext ? 1 : 0.4, cursor: canGoNext ? 'pointer' : 'not-allowed' }}
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="cal-grid">
            {weekdayNames.map((w, idx) => (
              <div key={idx} className="cal-weekday">{w}</div>
            ))}
            {days.map((d, idx) => {
              if (!d) return <div key={`e-${idx}`} />;
              const iso = toISO(viewYear, viewMonth, d);
              const isOutOfRange = iso < minISO || iso > todayISO;
              const isSelected = activeDate === iso;
              const isToday = iso === todayISO;
              const dayCount = getTotalForDay(iso);

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isOutOfRange}
                  onClick={() => {
                    setActiveDate(iso);
                    if (!modalOnly) closeModal();
                  }}
                  className={`cal-day ${isSelected ? 'is-selected' : ''} ${isToday && !isSelected ? 'is-today' : ''}`}
                  style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                >
                  <span>{d}</span>
                  {dayCount > 0 && !isOutOfRange && (
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: isSelected ? '#fff' : '#1A9E5C',
                        marginTop: 1,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {modalOnly && (
            <div style={{ padding: '10px 14px 4px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: '#F0FDF4',
                  border: '1px solid #BBF7D0',
                  fontSize: 12,
                }}
              >
                <span>
                  <strong>{formatDisplay(activeDate)}</strong> • {selectedTotal} {L('नोंदी', 'प्रविष्टियां', 'Records')}
                </span>
                {onNavigate && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => {
                      closeModal();
                      onNavigate('daily-report');
                    }}
                  >
                    {L('तपशील पहा', 'विवरण देखें', 'View Details')}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="cal-footer">
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setActiveDate(todayISO);
                if (!modalOnly) closeModal();
              }}
            >
              {L('आजचा दिवस', 'आज', 'Today')}
            </button>
            <button type="button" className="text-link-btn" onClick={closeModal}>
              {L('बंद करा', 'बंद करें', 'Close')}
            </button>
          </div>
        </div>
      </div>
    );

  if (modalOnly) {
    return renderCalendarModal();
  }

  return (
    <div className="form-card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} color="#1A9E5C" />
            {L('मागील १ महिन्याचा दैनंदिन अहवाल', 'पिछले 1 महीने की दैनिक रिपोर्ट', 'Past 1 Month Day-Wise Report')}
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--muted)' }}>
            {formatDisplay(minISO)} – {formatDisplay(todayISO)}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="nav-pill-btn"
            onClick={() => {
              const [y, m] = activeDate.split('-').map(Number);
              if (y && m) {
                setViewYear(y);
                setViewMonth(m - 1);
              }
              setCalOpen(true);
            }}
            style={{ background: '#E8F8F0', color: '#0D7A45', borderColor: '#A5D6A7', fontWeight: 700 }}
          >
            <Calendar size={15} /> {formatDisplay(activeDate)}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            onClick={() => {
              setViewYear(today.getFullYear());
              setViewMonth(today.getMonth());
              setActiveDate(todayISO);
            }}
            style={{ fontSize: 12, padding: '6px 12px' }}
          >
            {L('आजचा दिवस', 'आज', 'Today')}
          </button>
        </div>
      </div>

      {/* Selected Day Report Summary */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 12px',
            borderRadius: 12,
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#15803D' }}>
              {L('निवडलेला दिवस', 'चयनित दिन', 'Selected Date')}
            </div>
            <strong style={{ fontSize: 15, color: 'var(--text)' }}>{formatDisplay(activeDate)}</strong>
          </div>
          <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: '#1A9E5C', color: '#fff' }}>
            {selectedTotal} {L('नोंदी', 'प्रविष्टियां', 'Records')}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
          {summaryItems.map((item) => (
            <div
              key={item.label}
              onClick={() => item.route && onNavigate && onNavigate(item.route)}
              style={{
                background: item.bg,
                borderRadius: 10,
                padding: '8px 10px',
                cursor: item.route && onNavigate ? 'pointer' : 'default',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: item.color }}>{item.label}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{item.count}</div>
            </div>
          ))}
        </div>

        {dayEntries.length === 0 ? (
          <div style={{ padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px dashed var(--border)', textAlign: 'center', fontSize: 12.5, color: 'var(--muted)' }}>
            {L('या तारखेला कोणतीही नोंद नाही.', 'इस तारीख को कोई प्रविष्टि नहीं है।', 'No records logged on this date.')}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 190, overflowY: 'auto' }}>
            {dayEntries.map((e, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: '#F8FAFC',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {e.title}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {e.sub}
                  </div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: `${e.color}18`, color: e.color, flexShrink: 0 }}>
                  {e.tag}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Popup Calendar Modal (same design as DatePickerField) */}
      {renderCalendarModal()}
    </div>
  );
}
