import React, { useMemo, useState } from 'react';
import { BarChart3, Calendar, ClipboardList, FileText, Plus, Printer, Trash2, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import PastMonthReportCalendar from '../components/PastMonthReportCalendar';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateAge,
  validateDate,
  validateName,
  validateRequiredText,
} from '../utils/validators';

export function DailyReportPage() {
  const { lang, t, dailyReports, setDailyReports, registerBornChild, evaluateAndEnrollSchemes } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [tab, setTab] = useState('marriage');
  const [query, setQuery] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [primaryName, setPrimaryName] = useState('');
  const [secondaryName, setSecondaryName] = useState('');
  const [village, setVillage] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [deathAge, setDeathAge] = useState('');
  const [deathGender, setDeathGender] = useState('F');
  const [deathPlace, setDeathPlace] = useState('घरी');
  const [deathAadhaar, setDeathAadhaar] = useState('');
  const [deathRemarks, setDeathRemarks] = useState('');
  const [touched, setTouched] = useState({});

  const errors = {
    primaryName: touched.primaryName ? validateName(primaryName, lang) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    date: touched.date ? validateDate(date, lang, { allowFuture: false, required: true }) : '',
    deathAge: touched.deathAge && tab === 'death' ? validateAge(deathAge, lang, { min: 0, max: 120, required: true }) : '',
    deathCause: touched.deathCause && tab === 'death' ? validateRequiredText(secondaryName, lang, 2) : '',
    deathAadhaar: touched.deathAadhaar && tab === 'death' && deathAadhaar ? validateAadhaar(deathAadhaar, lang, false) : '',
  };

  const list = (dailyReports[tab] ?? []).filter((r) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      r.primaryName.toLowerCase().includes(q) ||
      (r.secondaryName || '').toLowerCase().includes(q) ||
      (r.place || '').toLowerCase().includes(q) ||
      (r.aadhaar || '').includes(q) ||
      r.village.toLowerCase().includes(q) ||
      r.date.includes(q)
    );
  });

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ primaryName: true, village: true, date: true, deathAge: true, deathCause: true, deathAadhaar: true });
    if (
      validateName(primaryName, lang) ||
      validateRequiredText(village, lang, 2) ||
      validateDate(date, lang, { allowFuture: false, required: true }) ||
      (tab === 'death' &&
        (validateAge(deathAge, lang, { min: 0, max: 120, required: true }) ||
          validateRequiredText(secondaryName, lang, 2) ||
          (deathAadhaar ? validateAadhaar(deathAadhaar, lang, false) : '')))
    ) {
      return;
    }
    setDailyReports((prev) => ({
      ...prev,
      [tab]: [
        {
          id: `${tab}-${Date.now()}`,
          primaryName: primaryName.trim(),
          secondaryName: secondaryName.trim(),
          village: village.trim(),
          date,
          ...(tab === 'death'
            ? {
                age: deathAge.trim(),
                gender: deathGender,
                place: deathPlace,
                aadhaar: deathAadhaar.trim() || '-',
                remarks: deathRemarks.trim() || '-',
              }
            : {}),
        },
        ...(prev[tab] ?? []),
      ],
    }));
    if (tab === 'birth') {
      registerBornChild({
        childName: primaryName.trim(),
        motherName: secondaryName.trim() || '-',
        dob: date,
        village: village.trim() || 'सेवाग्राम',
      });
      evaluateAndEnrollSchemes({
        name: primaryName.trim(),
        category: 'child',
        dob: date,
      });
    }
    closeAddModal();
  };

  const closeAddModal = () => {
    setPrimaryName(''); setSecondaryName(''); setVillage(''); setDeathAge(''); setDeathAadhaar(''); setDeathRemarks('');
    setTouched({});
    setOpenAdd(false);
  };

  const deleteEntry = (id) => {
    setDailyReports((prev) => ({
      ...prev,
      [tab]: (prev[tab] ?? []).filter((x) => x.id !== id),
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={20} color="#37474F" /> {t('navDailyReport')}
        </h2>
        <button type="button" className="nav-pill-btn" style={{ background: '#37474F', color: '#fff', borderColor: '#37474F' }} onClick={() => setOpenAdd(true)}>
          <Plus size={16} /> {L('नोंद जोडा', 'प्रविष्टि जोड़ें', 'Add Entry')}
        </button>
      </div>

      <BackButton />

      <PastMonthReportCalendar mode="daily" />

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('नाव, गाव किंवा तारीख शोधा...', 'नाम, गांव या तारीख खोजें...', 'Search name, village, or date...')}
        activeFilter={tab}
        onFilterChange={setTab}
        accentColor="#37474F"
        filters={[
          { id: 'marriage', label: `${L('विवाह नोंद', 'विवाह', 'Marriage')} (${dailyReports.marriage.length})` },
          { id: 'birth', label: `${L('जन्म नोंद', 'जन्म', 'Birth')} (${dailyReports.birth.length})` },
          { id: 'death', label: `${L('मृत्यू नोंद', 'मृत्यु', 'Death')} (${dailyReports.death.length})` },
        ]}
      />

      {list.length === 0 ? (
        <div className="form-card" style={{ textAlign: 'center', color: 'var(--muted)', padding: 28 }}>
          {L('अद्याप कोणतीही नोंद नाही.', 'अभी कोई प्रविष्टि नहीं है।', 'No entries recorded yet.')}
        </div>
      ) : tab === 'death' ? (
        <>
          <div className="mobile-card-list">
            {list.map((r, idx) => (
              <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #C62828' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                      अ.क्र. {idx + 1} • {r.date} • {r.age ? `${r.age} / ${r.gender || '-'}` : ''}
                    </div>
                    <strong style={{ fontSize: 15 }}>{r.primaryName}</strong>
                  </div>
                  <button type="button" onClick={() => deleteEntry(r.id)} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  <div><strong>{L('पत्ता', 'पता', 'Address')}:</strong> {r.village}</div>
                  <div><strong>{L('मृत्यू कारण', 'मृत्यु कारण', 'Cause')}:</strong> {r.secondaryName || '-'} • <strong>{L('ठिकाण', 'स्थान', 'Place')}:</strong> {r.place || '-'}</div>
                  {r.remarks && r.remarks !== '-' && <div><strong>{L('शेरा', 'टिप्पणी', 'Remarks')}:</strong> {r.remarks}</div>}
                </div>
              </div>
            ))}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत व्यक्तीचे नांव', 'मृत व्यक्ति का नाम', 'Deceased Name')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('आधार क्र.', 'आधार नं.', 'Aadhaar')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वय / लिंग', 'उम्र / लिंग', 'Age / Gender')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू दिनांक', 'मृत्यु तिथि', 'Death Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू कारण', 'मृत्यु कारण', 'Cause of Death')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('ठिकाण', 'स्थान', 'Place')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('शेरा', 'टिप्पणी', 'Remarks')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {list.map((r, idx) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.primaryName}</td>
                    <td style={{ padding: '10px 8px' }}>{r.aadhaar || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{r.village}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.age ? `${r.age} / ${r.gender || '-'}` : '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{r.date}</td>
                    <td style={{ padding: '10px 8px', color: '#C62828', fontWeight: 600 }}>{r.secondaryName || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{r.place || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{r.remarks || '-'}</td>
                    <td style={{ padding: '10px 6px' }}>
                      <button type="button" onClick={() => deleteEntry(r.id)} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="stack-12">
          {list.map((r) => (
            <div key={r.id} className="form-card" style={{ padding: 15 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{r.primaryName}</strong>
                <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.date}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                {r.secondaryName ? `${r.secondaryName} • ` : ''}{r.village}
              </div>
            </div>
          ))}
        </div>
      )}

      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: tab === 'death' ? 560 : 460, maxHeight: '88vh' }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {tab === 'death'
                  ? L('कार्यक्षेत्रातील इतर मृत्यू नोंद', 'मृत्यु पंजीकरण फॉर्म', 'Death Registration Entry')
                  : L('नवीन नोंद', 'नई प्रविष्टि', 'New Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>
            <div className="stack-12" style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4, paddingBottom: 10 }}>
              <VoiceInput
                label={tab === 'marriage' ? L('वधू / वराचे नाव *', 'वधू / वर का नाम *', 'Bride / Groom Name *') : tab === 'birth' ? L('नवजात / आईचे नाव *', 'नवजात / माँ का नाम *', 'Newborn / Mother Name *') : L('मृत व्यक्तीचे नांव *', 'मृत व्यक्ति का नाम *', 'Deceased Person Name *')}
                value={primaryName}
                onChange={setPrimaryName}
                onBlur={() => setTouched((x) => ({ ...x, primaryName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.primaryName}
              />

              {tab === 'death' ? (
                <>
                  <VoiceInput label={`${L('पत्ता', 'पता', 'Address')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={errors.village} />
                  <div className="grid-2">
                    <VoiceInput
                      label={`${L('वय', 'उम्र', 'Age')} *`}
                      value={deathAge}
                      onChange={(v) => setDeathAge(v.replace(/\D/g, '').slice(0, 3))}
                      onBlur={() => setTouched((x) => ({ ...x, deathAge: true }))}
                      inputMode="numeric"
                      placeholder="48"
                      error={errors.deathAge}
                    />
                    <CustomSelect
                      label={`${L('लिंग', 'लिंग', 'Gender')} *`}
                      value={deathGender}
                      onChange={setDeathGender}
                      options={[
                        { value: 'F', label: L('स्त्री (F)', 'महिला (F)', 'Female (F)') },
                        { value: 'M', label: L('पुरुष (M)', 'पुरुष (M)', 'Male (M)') },
                        { value: 'O', label: L('इतर (O)', 'अन्य (O)', 'Other (O)') },
                      ]}
                    />
                  </div>
                  <div className="grid-2">
                    <DatePickerField
                      label={L('मृत्यू दिनांक *', 'मृत्यु तिथि *', 'Date of Death *')}
                      value={date}
                      onChange={setDate}
                      onBlur={() => setTouched((x) => ({ ...x, date: true }))}
                      error={errors.date}
                    />
                    <CustomSelect
                      label={L('ठिकाण *', 'स्थान *', 'Place of Death *')}
                      value={deathPlace}
                      onChange={setDeathPlace}
                      options={[
                        'घरी',
                        'दवाखाना / सिव्हिल हॉस्पिटल',
                        'इतर',
                      ]}
                    />
                  </div>
                  <VoiceInput
                    label={L('मृत्यू कारण *', 'मृत्यु कारण *', 'Cause of Death *')}
                    value={secondaryName}
                    onChange={setSecondaryName}
                    onBlur={() => setTouched((x) => ({ ...x, deathCause: true }))}
                    placeholder={L('उदा. अटॅक / वृद्धापकाळ', 'जैसे: अटैक / वृद्धावस्था', 'e.g. Heart attack / Old age')}
                    error={errors.deathCause}
                  />
                  <VoiceInput
                    label={L('आधार कार्ड क्रमांक', 'आधार कार्ड नंबर', 'Aadhaar Card Number')}
                    value={deathAadhaar}
                    onChange={(v) => setDeathAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                    onBlur={() => setTouched((x) => ({ ...x, deathAadhaar: true }))}
                    inputMode="numeric"
                    maxLength={12}
                    placeholder="123456789012"
                    error={errors.deathAadhaar}
                  />
                  <VoiceInput
                    label={L('शेरा', 'टिप्पणी', 'Remarks')}
                    value={deathRemarks}
                    onChange={setDeathRemarks}
                    placeholder={L('अतिरिक्त माहिती', 'अतिरिक्त जानकारी', 'Additional remarks')}
                  />
                </>
              ) : (
                <>
                  <VoiceInput
                    label={tab === 'marriage' ? L('जोडीदाराचे नाव', 'जीवनसाथी का नाम', 'Spouse Name') : L('वडिलांचे नाव', 'पिता का नाम', 'Father Name')}
                    value={secondaryName}
                    onChange={setSecondaryName}
                    placeholder={L('तपशील', 'विवरण', 'Details')}
                  />
                  <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={t('village')} error={errors.village} />
                  <DatePickerField
                    label={L('तारीख *', 'तारीख *', 'Event Date *')}
                    value={date}
                    onChange={setDate}
                    onBlur={() => setTouched((x) => ({ ...x, date: true }))}
                    error={errors.date}
                  />
                </>
              )}
            </div>
            <button type="submit" className="primary-btn" style={{ background: tab === 'death' ? '#C62828' : '#37474F', flexShrink: 0, marginTop: 12 }}>{t('save')}</button>
          </form>
        </div>
      )}
    </div>
  );
}

const REPORT_MONTHS = [
  { id: '01', abbr: 'Jan', mr: 'जानेवारी', hi: 'जनवरी', en: 'January' },
  { id: '02', abbr: 'Feb', mr: 'फेब्रुवारी', hi: 'फरवरी', en: 'February' },
  { id: '03', abbr: 'Mar', mr: 'मार्च', hi: 'मार्च', en: 'March' },
  { id: '04', abbr: 'Apr', mr: 'एप्रिल', hi: 'अप्रैल', en: 'April' },
  { id: '05', abbr: 'May', mr: 'मे', hi: 'मई', en: 'May' },
  { id: '06', abbr: 'Jun', mr: 'जून', hi: 'जून', en: 'June' },
  { id: '07', abbr: 'Jul', mr: 'जुलै', hi: 'जुलाई', en: 'July' },
  { id: '08', abbr: 'Aug', mr: 'ऑगस्ट', hi: 'अगस्त', en: 'August' },
  { id: '09', abbr: 'Sep', mr: 'सप्टेंबर', hi: 'सितंबर', en: 'September' },
  { id: '10', abbr: 'Oct', mr: 'ऑक्टोबर', hi: 'अक्टूबर', en: 'October' },
  { id: '11', abbr: 'Nov', mr: 'नोव्हेंबर', hi: 'नवंबर', en: 'November' },
  { id: '12', abbr: 'Dec', mr: 'डिसेंबर', hi: 'दिसंबर', en: 'December' },
];

export function EnhancedReportsPage() {
  const {
    lang,
    t,
    user,
    visits,
    pregnantWomen,
    vaccines,
    childBirth0To6m,
    child0To6y,
    childDeathRecords,
    childMonthlySummary,
    familyPlanning,
    birthSpacingRecords,
    medicines,
    medicineDistributions,
    medicineUsageRecords,
    dailyReports,
    enrolledSchemes,
    registerEntries,
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const currentYear = String(now.getFullYear());

  const [periodMode, setPeriodMode] = useState('month'); // 'day' | 'month' | 'year'
  const [selectedDay, setSelectedDay] = useState(todayIso);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const yearOptions = useMemo(() => {
    const yrs = new Set(['2024', '2025', '2026', '2027', currentYear]);
    return Array.from(yrs).sort().reverse();
  }, [currentYear]);

  const monthObj = REPORT_MONTHS.find((m) => m.id === selectedMonth) || REPORT_MONTHS[0];

  const matchesPeriod = (dateStr, monthAbbr) => {
    const raw = String(dateStr || '').trim();
    if (periodMode === 'day') {
      return raw === selectedDay;
    }
    if (periodMode === 'month') {
      const ym = `${selectedYear}-${selectedMonth}`;
      if (raw.startsWith(ym)) return true;
      if (monthAbbr && monthAbbr === monthObj.abbr) return true;
      return false;
    }
    // year
    if (raw.startsWith(selectedYear)) return true;
    return false;
  };

  const periodLabel =
    periodMode === 'day'
      ? selectedDay
      : periodMode === 'month'
      ? `${monthObj[lang] || monthObj.mr} ${selectedYear}`
      : selectedYear;

  const sections = useMemo(() => {
    // 1. Home Visits
    const visitsInPeriod = visits.filter((v) =>
      v.date ? matchesPeriod(v.date) : periodMode === 'day' ? String(v.time || '').includes('आज') || String(v.time || '').includes('Today') : true
    );
    const visitsDone = visitsInPeriod.filter((v) => v.status === 'Done').length;

    // 2. Maternal Health (ANC)
    const ancInPeriod = pregnantWomen.filter((p) => (p.date ? matchesPeriod(p.date) : periodMode !== 'day'));
    const ancHighRisk = pregnantWomen.filter((p) => p.risk === 'High Risk').length;

    // 3. Vaccination
    const dosesInPeriod = vaccines.reduce(
      (sum, c) => sum + (c.schedule || []).filter((s) => s.given && matchesPeriod(s.givenDate)).length,
      0
    );
    const vaxChildrenInPeriod = vaccines.filter((c) => matchesPeriod(c.dob)).length;
    const overdueVax = vaccines.filter((c) => c.status === 'Overdue').length;

    // 4. Balak / Children (0-6m, 0-6y, Death)
    const b06mInPeriod = childBirth0To6m.filter((r) => matchesPeriod(r.deliveryDate)).length;
    const c06yInPeriod = child0To6y.filter((r) => matchesPeriod(r.dob)).length;
    const deathInPeriod = childDeathRecords.filter((r) => matchesPeriod(r.deathDate, r.month)).length;
    const balakPeriodTotal = b06mInPeriod + c06yInPeriod + deathInPeriod;
    const balakTotal = childBirth0To6m.length + child0To6y.length + childDeathRecords.length + childMonthlySummary.length;

    // 5. Family (Family Planning & Birth Spacing)
    const fpInPeriod = familyPlanning.filter((f) => (f.date ? matchesPeriod(f.date) : periodMode !== 'day')).length;
    const spacingInPeriod = birthSpacingRecords.filter((b) => matchesPeriod(b.secondChildDob || b.firstChildDob)).length;
    const familyPeriodTotal = fpInPeriod + spacingInPeriod;
    const familyTotal = familyPlanning.length + birthSpacingRecords.length;

    // 6. Medicine Stock & Distribution
    const distInPeriod = medicineDistributions.filter((d) => matchesPeriod(d.treatmentDate, d.month)).length;
    const usageInPeriod = medicineUsageRecords.filter((u) =>
      periodMode === 'month' ? (u.months?.[monthObj.abbr] || 0) > 0 : periodMode === 'year'
    ).length;
    const lowStockMeds = medicines.filter((m) => m.status !== 'In Stock').length;
    const medPeriodTotal = distInPeriod + usageInPeriod;
    const medTotal = medicines.length + medicineDistributions.length + medicineUsageRecords.length;

    // 7. Daily Register (Marriage, Birth, Death)
    const dailyAll = [
      ...(dailyReports.marriage || []),
      ...(dailyReports.birth || []),
      ...(dailyReports.death || []),
    ];
    const dailyInPeriod = dailyAll.filter((d) => matchesPeriod(d.date)).length;

    // 8. Government Schemes
    const schemesInPeriod = enrolledSchemes.filter((s) => matchesPeriod(s.date)).length;

    // 9. ASHA Registers
    const regInPeriod = registerEntries.filter((r) => matchesPeriod(r.date)).length;

    return [
      {
        id: 'visits',
        label: t('navVisits'),
        periodCount: visitsInPeriod.length,
        totalCount: visits.length,
        color: '#1A9E5C',
        details: `${L('पूर्ण', 'पूर्ण', 'Done')}: ${visitsDone} • ${L('प्रलंबित', 'लंबित', 'Pending')}: ${Math.max(0, visitsInPeriod.length - visitsDone)}`,
      },
      {
        id: 'maternal',
        label: t('navMahila'),
        periodCount: ancInPeriod.length,
        totalCount: pregnantWomen.length,
        color: '#D81B60',
        details: `${L('उच्च धोका', 'उच्च जोखिम', 'High Risk')}: ${ancHighRisk}`,
      },
      {
        id: 'vaccine',
        label: t('navVaccine'),
        periodCount: dosesInPeriod + vaxChildrenInPeriod,
        totalCount: vaccines.length,
        color: '#00897B',
        details: `${L('दिलेले डोस', 'दिए गए डोज़', 'Doses Given')}: ${dosesInPeriod} • ${L('प्रलंबित', 'बकाया', 'Overdue')}: ${overdueVax}`,
      },
      {
        id: 'balak',
        label: L('बालक (०–६ म./६ व./मृत्यू)', 'बाल (0–6 माह/6 वर्ष/मृत्यु)', 'Balak (0–6m / 0–6y / Death)'),
        periodCount: balakPeriodTotal,
        totalCount: balakTotal,
        color: '#1565C0',
        details: `${L('०–६ म.', '0–6 माह', '0–6m')}: ${b06mInPeriod} • ${L('०–६ व.', '0–6 वर्ष', '0–6y')}: ${c06yInPeriod} • ${L('मृत्यू', 'मृत्यु', 'Death')}: ${deathInPeriod}`,
      },
      {
        id: 'family',
        label: t('navFamily'),
        periodCount: familyPeriodTotal,
        totalCount: familyTotal,
        color: '#7B2FBE',
        details: `${L('कुटुंब नियोजन', 'परिवार नियोजन', 'FP')}: ${fpInPeriod} • ${L('अंतर नोंद', 'अंतर', 'Spacing')}: ${spacingInPeriod}`,
      },
      {
        id: 'medicine',
        label: t('navMedicine'),
        periodCount: medPeriodTotal,
        totalCount: medTotal,
        color: '#FF6B2B',
        details: `${L('वितरण', 'वितरण', 'Dist.')}: ${distInPeriod} • ${L('कमी साठा', 'कम स्टॉक', 'Low Stock')}: ${lowStockMeds}`,
      },
      {
        id: 'daily',
        label: t('navDailyReport'),
        periodCount: dailyInPeriod,
        totalCount: dailyAll.length,
        color: '#37474F',
        details: `${L('विवाह/जन्म/मृत्यू नोंदी', 'विवाह/जन्म/मृत्यु', 'Marriage/Birth/Death')}: ${dailyInPeriod}`,
      },
      {
        id: 'schemes',
        label: t('navSchemes'),
        periodCount: schemesInPeriod,
        totalCount: enrolledSchemes.length,
        color: '#E65100',
        details: `${L('पात्र योजना नोंदणी', 'पात्र योजना', 'Enrolled')}: ${enrolledSchemes.length}`,
      },
      {
        id: 'registers',
        label: t('navRegisters'),
        periodCount: regInPeriod,
        totalCount: registerEntries.length,
        color: '#5C6BC0',
        details: `${L('रजिस्टर नोंदी', 'रजिस्टर प्रविष्टियाँ', 'Register Entries')}: ${registerEntries.length}`,
      },
    ];
  }, [
    visits,
    pregnantWomen,
    vaccines,
    childBirth0To6m,
    child0To6y,
    childDeathRecords,
    childMonthlySummary,
    familyPlanning,
    birthSpacingRecords,
    medicines,
    medicineDistributions,
    medicineUsageRecords,
    dailyReports,
    enrolledSchemes,
    registerEntries,
    periodMode,
    selectedDay,
    selectedMonth,
    selectedYear,
    lang,
    t,
    monthObj.abbr,
  ]);

  const totalInPeriod = sections.reduce((sum, s) => sum + s.periodCount, 0);
  const totalOverall = sections.reduce((sum, s) => sum + s.totalCount, 0);
  const activeSections = sections.filter((s) => s.periodCount > 0).length;
  const maxVal = Math.max(5, ...sections.map((s) => s.periodCount));

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const exportPdfReport = () => {
    const reportTitle =
      periodMode === 'day'
        ? L('दैनिक कामकाज अहवाल', 'दैनिक कार्य रिपोर्ट', 'Daily Working Report')
        : periodMode === 'month'
        ? L('मासिक कामकाज अहवाल', 'मासिक कार्य रिपोर्ट', 'Monthly Working Report')
        : L('वार्षिक कामकाज अहवाल', 'वार्षिक कार्य रिपोर्ट', 'Annual Working Report');

    const rowsHtml = sections
      .map(
        (s, idx) => `
        <tr>
          <td style="text-align:center;font-weight:700;">${idx + 1}</td>
          <td style="font-weight:700;color:${s.color};">${escapeHtml(s.label)}</td>
          <td style="text-align:center;font-weight:800;color:${s.color};">${s.periodCount}</td>
          <td style="text-align:center;font-weight:700;">${s.totalCount}</td>
          <td style="color:#475569;">${escapeHtml(s.details)}</td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(reportTitle)} - ${escapeHtml(periodLabel)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', 'Noto Sans Devanagari', Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 12px; }
    .header { background: linear-gradient(135deg, #0D7A45, #1A9E5C); color: #fff; padding: 16px 20px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { margin: 0; font-size: 19px; font-weight: 800; }
    .header p { margin: 4px 0 0; font-size: 11.5px; opacity: 0.92; }
    .period-pill { background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.45); padding: 6px 12px; border-radius: 999px; font-weight: 800; font-size: 12px; }
    .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 11.5px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; background: #fff; }
    .kpi-label { font-size: 10.5px; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 17px; font-weight: 800; margin-top: 3px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f1f5f9; font-weight: 800; color: #1e293b; }
    tfoot td { background: #ecfdf5; font-weight: 800; color: #065f46; }
    .signatures { display: flex; justify-content: space-between; margin-top: 34px; padding: 0 12px; font-size: 11.5px; font-weight: 700; color: #334155; }
    .sig-box { border-top: 1px solid #64748b; padding-top: 6px; min-width: 170px; text-align: center; }
    .footer-note { margin-top: 18px; text-align: center; font-size: 10px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>${escapeHtml(reportTitle)}</h1>
      <p>${escapeHtml(t('appTitle'))} • ${escapeHtml(t('appSubtitle'))}</p>
    </div>
    <div class="period-pill">${escapeHtml(periodLabel)}</div>
  </div>

  <div class="meta-grid">
    <div><strong>${escapeHtml(L('आशा सेविका', 'आशा कार्यकर्ता', 'ASHA Worker'))}:</strong> ${escapeHtml(user?.name || 'आशा दीदी')} (${escapeHtml(user?.id || 'MH-ASHA-001')})</div>
    <div><strong>${escapeHtml(L('गाव / उपकेंद्र', 'गांव', 'Village'))}:</strong> ${escapeHtml(user?.village || 'Sevagram')}, ${escapeHtml(user?.subDistrict || 'Wardha')}</div>
    <div><strong>${escapeHtml(L('जिल्हा / दिनांक', 'जिला / दिनांक', 'District / Date'))}:</strong> ${escapeHtml(user?.district || 'Wardha')} • ${new Date().toLocaleDateString()}</div>
  </div>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">${escapeHtml(L('अहवाल कालावधी', 'अवधि', 'Period'))}</div><div class="kpi-val" style="color:#5C6BC0;">${escapeHtml(periodLabel)}</div></div>
    <div class="kpi"><div class="kpi-label">${escapeHtml(L('कालावधीतील कामकाज', 'अवधि कार्य', 'Period Activity'))}</div><div class="kpi-val" style="color:#1A9E5C;">${totalInPeriod}</div></div>
    <div class="kpi"><div class="kpi-label">${escapeHtml(L('सक्रिय विभाग', 'सक्रिय अनुभाग', 'Active Sections'))}</div><div class="kpi-val" style="color:#1565C0;">${activeSections} / ${sections.length}</div></div>
    <div class="kpi"><div class="kpi-label">${escapeHtml(L('एकूण नोंदी', 'कुल रिकॉर्ड', 'Total Records'))}</div><div class="kpi-val">${totalOverall}</div></div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:46px;text-align:center;">${escapeHtml(L('अ.क्र.', 'क्र.सं.', 'Sr.'))}</th>
        <th>${escapeHtml(L('विभाग / कार्यक्षेत्र', 'अनुभाग', 'Section'))}</th>
        <th style="width:110px;text-align:center;">${escapeHtml(periodLabel)}</th>
        <th style="width:100px;text-align:center;">${escapeHtml(L('एकूण नोंदी', 'कुल रिकॉर्ड', 'Total'))}</th>
        <th>${escapeHtml(L('तपशील', 'विवरण', 'Details'))}</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2">${escapeHtml(L('एकूण (सर्व विभाग)', 'कुल (सभी अनुभाग)', 'Total (All Sections)'))}</td>
        <td style="text-align:center;">${totalInPeriod}</td>
        <td style="text-align:center;">${totalOverall}</td>
        <td>${escapeHtml(L('सर्व नोंदी अद्ययावत', 'सभी रिकॉर्ड अद्यतन', 'All sections summarized'))}</td>
      </tr>
    </tfoot>
  </table>

  <div class="signatures">
    <div class="sig-box">${escapeHtml(L('आशा स्वयंसेविका सही', 'आशा कार्यकर्ता हस्ताक्षर', 'ASHA Worker Signature'))}</div>
    <div class="sig-box">${escapeHtml(L('ANM / CHO पडताळणी सही', 'ANM / CHO सत्यापन हस्ताक्षर', 'ANM / CHO Verification'))}</div>
  </div>
  <div class="footer-note">National Health Mission • ASHA Worker Digital Register Report</div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={20} color="#5C6BC0" /> {t('navReports')}
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={`${t('navReports')} (${periodLabel})`}
            accentColor="#5C6BC0"
            summaryText={sections.map((s, i) => `${i + 1}. ${s.label}: ${s.periodCount} (${s.details})`).join('\n')}
          />
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#5C6BC0', color: '#fff', borderColor: '#5C6BC0' }}
            onClick={exportPdfReport}
          >
            <FileText size={15} /> {L('PDF अहवाल', 'PDF रिपोर्ट', 'PDF Report')}
          </button>
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
        </div>
      </div>

      <BackButton />

      {/* Day / Month / Year Selector */}
      <div className="form-card" style={{ padding: 14 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {[
            { id: 'day', label: L('दिवस अहवाल (Day)', 'दैनिक रिपोर्ट (Day)', 'Day Report') },
            { id: 'month', label: L('मासिक अहवाल (Month)', 'मासिक रिपोर्ट (Month)', 'Month Report') },
            { id: 'year', label: L('वार्षिक अहवाल (Year)', 'वार्षिक रिपोर्ट (Year)', 'Year Report') },
          ].map((m) => {
            const active = periodMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className="nav-pill-btn"
                style={{
                  background: active ? '#5C6BC0' : '#fff',
                  color: active ? '#fff' : 'var(--text)',
                  borderColor: active ? '#5C6BC0' : 'var(--border)',
                }}
                onClick={() => setPeriodMode(m.id)}
              >
                <Calendar size={14} /> {m.label}
              </button>
            );
          })}
        </div>

        <div className="grid-2" style={{ maxWidth: 480 }}>
          {periodMode === 'day' && (
            <DatePickerField
              label={L('तारीख निवडा', 'तारीख चुनें', 'Select Date')}
              value={selectedDay}
              onChange={setSelectedDay}
            />
          )}
          {periodMode === 'month' && (
            <CustomSelect
              label={L('महिना निवडा', 'महीना चुनें', 'Select Month')}
              value={selectedMonth}
              onChange={setSelectedMonth}
              options={REPORT_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
              icon={Calendar}
            />
          )}
          {(periodMode === 'month' || periodMode === 'year') && (
            <CustomSelect
              label={L('वर्ष निवडा', 'वर्ष चुनें', 'Select Year')}
              value={selectedYear}
              onChange={setSelectedYear}
              options={yearOptions}
              icon={Calendar}
            />
          )}
        </div>
      </div>

      {/* KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('अहवाल कालावधी', 'रिपोर्ट अवधि', 'Report Period')}
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#5C6BC0', marginTop: 4 }}>{periodLabel}</div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('कालावधीतील कामकाज', 'अवधि में कुल कार्य', 'Period Activity Count')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#1A9E5C', marginTop: 4 }}>{totalInPeriod}</div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('सक्रिय विभाग', 'सक्रिय अनुभाग', 'Active Sections')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#1565C0', marginTop: 4 }}>
            {activeSections} / {sections.length}
          </div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('एकूण सर्व नोंदी', 'कुल रिकॉर्ड', 'All-Time Total Records')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#37474F', marginTop: 4 }}>{totalOverall}</div>
        </div>
      </div>

      {/* Bar Chart Across All Sections */}
      <div className="form-card" style={{ padding: 18, overflowX: 'auto' }}>
        <h3 style={{ margin: '0 0 14px', fontSize: 14.5, fontWeight: 800 }}>
          {L(`सर्व विभाग कामकाज आढावा (${periodLabel})`, `सभी अनुभाग कार्य रिपोर्ट (${periodLabel})`, `All-Sections Working Report (${periodLabel})`)}
        </h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 170, gap: 10, minWidth: 560, paddingTop: 18 }}>
          {sections.map((s) => (
            <div key={s.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: s.color }}>{s.periodCount}</span>
              <div
                style={{
                  width: '100%',
                  maxWidth: 44,
                  height: `${Math.max(10, Math.round((s.periodCount / maxVal) * 110))}px`,
                  background: s.color,
                  borderRadius: '8px 8px 4px 4px',
                  transition: 'height 0.3s ease',
                }}
              />
              <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.2 }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Section Cards */}
      <div className="mobile-card-list">
        {sections.map((s, idx) => (
          <div key={s.id} className="form-card" style={{ padding: 14, borderLeft: `4px solid ${s.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>अ.क्र. {idx + 1}</div>
                <div style={{ fontSize: 14.5, fontWeight: 800 }}>{s.label}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.periodCount}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{L('एकूण', 'कुल', 'Total')}: {s.totalCount}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{s.details}</div>
          </div>
        ))}
      </div>

      {/* Desktop All-Sections Report Table */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720, fontSize: 12.5 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
              <th style={{ padding: '10px 12px' }}>{L('विभाग / कार्यक्षेत्र', 'अनुभाग', 'Section')}</th>
              <th style={{ padding: '10px 12px', textAlign: 'center' }}>{periodLabel}</th>
              <th style={{ padding: '10px 12px', textAlign: 'center' }}>{L('एकूण नोंदी', 'कुल रिकॉर्ड', 'Total Records')}</th>
              <th style={{ padding: '10px 12px' }}>{L('तपशील', 'विवरण', 'Details')}</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((s, idx) => (
              <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{idx + 1}</td>
                <td style={{ padding: '10px 12px', fontWeight: 800, color: s.color }}>{s.label}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 800, color: s.color }}>{s.periodCount}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>{s.totalCount}</td>
                <td style={{ padding: '10px 12px', color: 'var(--muted)' }}>{s.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
