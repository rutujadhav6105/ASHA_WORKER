import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import DatePickerField from '../components/DatePickerField';
import FieldLabel from '../components/FieldLabel';
import SearchFilterBar from '../components/SearchFilterBar';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAge,
  validateDate,
  validateName,
  validateRequiredText,
} from '../utils/validators';

function computeSpacing(firstDob, secondDob, lang = 'mr') {
  if (!firstDob) return { text: '', months: 0 };
  const start = new Date(firstDob);
  const end = secondDob ? new Date(secondDob) : new Date();
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return { text: '', months: 0 };
  }
  const totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;

  if (lang === 'mr') {
    return {
      text: yrs > 0 ? `${yrs} वर्षे ${mos} महिने` : `${mos} महिने`,
      months: totalMonths,
    };
  }
  if (lang === 'hi') {
    return {
      text: yrs > 0 ? `${yrs} वर्ष ${mos} माह` : `${mos} माह`,
      months: totalMonths,
    };
  }
  return {
    text: yrs > 0 ? `${yrs} yr ${mos} mo` : `${mos} mo`,
    months: totalMonths,
  };
}

export default function BirthSpacingPage({ embedded = false }) {
  const { lang, t, birthSpacingRecords, setBirthSpacingRecords } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [search, setSearch] = useState('');
  const [spacingFilter, setSpacingFilter] = useState('All');
  const [openAdd, setOpenAdd] = useState(false);

  // Exact columns from register photo:
  // 1. लाभार्थी नांव, 2. वय, 3. पहिल्या अपत्याची जन्म तारीख, 4. कोणती साधने वापरतात, 5. सध्याची स्थिती, 6. अपत्यामधील अंतर
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [age, setAge] = useState('');
  const [firstChildDob, setFirstChildDob] = useState('');
  const [secondChildDob, setSecondChildDob] = useState('');
  const [methodUsed, setMethodUsed] = useState('कॉपर-T (IUCD)');
  const [currentStatus, setCurrentStatus] = useState('साधन वापरत आहे');
  const [spacingText, setSpacingText] = useState('');
  const [touched, setTouched] = useState({});

  const autoSpacing = useMemo(
    () => computeSpacing(firstChildDob, secondChildDob, lang),
    [firstChildDob, secondChildDob, lang]
  );

  const effectiveSpacing = spacingText.trim() || autoSpacing.text;

  const errors = {
    beneficiaryName: touched.beneficiaryName ? validateName(beneficiaryName, lang) : '',
    age: touched.age ? validateAge(age, lang, { min: 15, max: 55, required: true }) : '',
    firstChildDob: touched.firstChildDob
      ? validateDate(firstChildDob, lang, { allowFuture: false, required: true })
      : '',
    spacingText:
      touched.spacingText && !effectiveSpacing
        ? validateRequiredText(effectiveSpacing, lang, 2)
        : '',
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return birthSpacingRecords.filter((r) => {
      const isSafe = (r.spacingMonths ?? 0) >= 36;
      if (spacingFilter === 'safe' && !isSafe) return false;
      if (spacingFilter === 'followup' && isSafe) return false;
      if (!q) return true;
      return (
        r.beneficiaryName.toLowerCase().includes(q) ||
        r.methodUsed.toLowerCase().includes(q) ||
        r.currentStatus.toLowerCase().includes(q)
      );
    });
  }, [birthSpacingRecords, search, spacingFilter]);

  const safeCount = birthSpacingRecords.filter((r) => (r.spacingMonths ?? 0) >= 36).length;

  const handleSave = (e) => {
    e.preventDefault();
    setTouched({
      beneficiaryName: true,
      age: true,
      firstChildDob: true,
      spacingText: true,
    });

    if (
      validateName(beneficiaryName, lang) ||
      validateAge(age, lang, { min: 15, max: 55, required: true }) ||
      validateDate(firstChildDob, lang, { allowFuture: false, required: true }) ||
      !effectiveSpacing
    ) {
      return;
    }

    setBirthSpacingRecords((prev) => [
      ...prev,
      {
        id: `bs-${Date.now()}`,
        beneficiaryName: beneficiaryName.trim(),
        age: age.trim(),
        firstChildDob,
        secondChildDob: secondChildDob || '',
        methodUsed,
        currentStatus,
        spacing: effectiveSpacing,
        spacingMonths: autoSpacing.months,
      },
    ]);

    closeAddModal();
  };

  const closeAddModal = () => {
    setBeneficiaryName('');
    setAge('');
    setFirstChildDob('');
    setSecondChildDob('');
    setSpacingText('');
    setTouched({});
    setOpenAdd(false);
  };

  const removeRecord = (id) => {
    setBirthSpacingRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: embedded ? 'flex-end' : 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        {!embedded && (
          <div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarClock size={20} color="#7B2FBE" /> {t('navBirthSpacing')}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
              {L(
                'दोन अपत्यांमध्ये किमान ३ वर्षे सुरक्षित अंतर नोंदवही',
                'दो बच्चों के बीच कम से कम 3 वर्ष का सुरक्षित अंतर रजिस्टर',
                'Register for spacing between two children (NHM 3+ years guideline)'
              )}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#7B2FBE', color: '#fff', borderColor: '#7B2FBE' }}
            onClick={() => setOpenAdd(true)}
          >
            <Plus size={16} /> {t('addRecord')}
          </button>
        </div>
      </div>

      {!embedded && <BackButton />}

      {/* Summary & Search */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('एकूण नोंदणीकृत लाभार्थी', 'कुल पंजीकृत लाभार्थी', 'Total Beneficiaries')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#7B2FBE', marginTop: 4 }}>
            {birthSpacingRecords.length}
          </div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
            {L('३+ वर्षे सुरक्षित अंतर', '3+ वर्ष सुरक्षित अंतर', '3+ Years Safe Spacing')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#1A9E5C', marginTop: 4 }}>
            {safeCount}
          </div>
        </div>
      </div>

      <SearchFilterBar
        query={search}
        onQueryChange={setSearch}
        placeholder={L('लाभार्थी नाव, साधन किंवा स्थिती शोधा...', 'लाभार्थी नाम या साधन खोजें...', 'Search beneficiary, method, status...')}
        activeFilter={spacingFilter}
        onFilterChange={setSpacingFilter}
        accentColor="#7B2FBE"
        filters={[
          { id: 'All', label: t('all') },
          { id: 'safe', label: L('३+ वर्षे सुरक्षित', '3+ वर्ष सुरक्षित', '3+ Years Safe') },
          { id: 'followup', label: L('< ३ वर्षे समुपदेशन', '< 3 वर्ष परामर्श', '< 3 Years Follow-up') },
        ]}
      />

      {/* Mobile Card View (< 720px) */}
      <div className="mobile-card-list">
        {filtered.length === 0 ? (
          <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
            {L('अद्याप कोणतीही नोंद नाही. नवीन नोंद करण्यासाठी "नोंद जोडा" वर क्लिक करा.', 'अभी कोई रिकॉर्ड नहीं है।', 'No records yet. Tap "Add Record" to add an entry.')}
          </div>
        ) : (
          filtered.map((r, idx) => {
            const isSafe = (r.spacingMonths ?? 0) >= 36;
            return (
              <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: `4px solid ${isSafe ? '#1A9E5C' : '#FF6B2B'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>अ.क्र. {idx + 1} • {L('वय', 'उम्र', 'Age')}: {r.age}</div>
                    <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.beneficiaryName}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRecord(r.id)}
                    style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>
                  <div><strong>{L('१ ले अपत्य जन्म', 'पहला बच्चा जन्म', '1st Child DOB')}:</strong> {r.firstChildDob}</div>
                  <div><strong>{L('साधन', 'साधन', 'Method')}:</strong> {r.methodUsed}</div>
                  <div><strong>{L('स्थिती', 'स्थिति', 'Status')}:</strong> {r.currentStatus}</div>
                </div>
                <div style={{ marginTop: 8 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: isSafe ? '#E8F8F0' : '#FFF3E0',
                      color: isSafe ? '#0D7A45' : '#E65100',
                    }}
                  >
                    {isSafe && <CheckCircle2 size={12} />}
                    {L('अंतर', 'अंतर', 'Spacing')}: {r.spacing}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Official Register Table (>= 720px Web/Tablet) */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <div style={{ padding: '14px 16px', borderBottom: '2px solid var(--border)', textAlign: 'center', fontWeight: 800, fontSize: 16, color: 'var(--text)' }}>
          {L('दोन अपत्यामधील अंतर', 'दो बच्चों के बीच अंतर', 'Spacing Between Two Children')}
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720, fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>अ.क्र.</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('लाभार्थी नांव', 'लाभार्थी नाम', 'Beneficiary Name')}</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('वय', 'उम्र', 'Age')}</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('पहिल्या अपत्याची जन्म तारीख', 'पहले बच्चे की जन्म तिथि', '1st Child DOB')}</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('कोणती साधने वापरतात', 'उपयोग किया जाने वाला साधन', 'Method Used')}</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('सध्याची स्थिती', 'वर्तमान स्थिति', 'Current Status')}</th>
              <th style={{ padding: '11px 12px', fontWeight: 800 }}>{L('अपत्यामधील अंतर', 'बच्चों में अंतर', 'Spacing')}</th>
              <th style={{ padding: '11px 10px' }} />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 28, textAlign: 'center', color: 'var(--muted)' }}>
                  {L('अद्याप कोणतीही नोंद नाही. नवीन नोंद करण्यासाठी "नोंद जोडा" वर क्लिक करा.', 'अभी कोई रिकॉर्ड नहीं है।', 'No records yet. Tap "Add Record" to add an entry.')}
                </td>
              </tr>
            ) : (
              filtered.map((r, idx) => {
                const isSafe = (r.spacingMonths ?? 0) >= 36;
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '11px 12px', fontWeight: 700 }}>{idx + 1}</td>
                    <td style={{ padding: '11px 12px', fontWeight: 700 }}>{r.beneficiaryName}</td>
                    <td style={{ padding: '11px 12px' }}>{r.age}</td>
                    <td style={{ padding: '11px 12px' }}>{r.firstChildDob}</td>
                    <td style={{ padding: '11px 12px' }}>{r.methodUsed}</td>
                    <td style={{ padding: '11px 12px' }}>{r.currentStatus}</td>
                    <td style={{ padding: '11px 12px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 9px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 700,
                          background: isSafe ? '#E8F8F0' : '#FFF3E0',
                          color: isSafe ? '#0D7A45' : '#E65100',
                        }}
                      >
                        {isSafe && <CheckCircle2 size={12} />}
                        {r.spacing}
                      </span>
                    </td>
                    <td style={{ padding: '11px 10px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => removeRecord(r.id)}
                        style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Record Form Modal */}
      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 480 }} onSubmit={handleSave} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('दोन अपत्यामधील अंतर — नवीन नोंद', 'दो बच्चों में अंतर — नई प्रविष्टि', 'Birth Spacing — New Record')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput
                label={L('लाभार्थी नांव *', 'लाभार्थी का नाम *', 'Beneficiary Name *')}
                value={beneficiaryName}
                onChange={setBeneficiaryName}
                onBlur={() => setTouched((x) => ({ ...x, beneficiaryName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.beneficiaryName}
              />

              <div className="grid-2">
                <VoiceInput
                  label={L('वय (वर्षे) *', 'उम्र (वर्ष) *', 'Age (Years) *')}
                  value={age}
                  onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 2))}
                  onBlur={() => setTouched((x) => ({ ...x, age: true }))}
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="25"
                  error={errors.age}
                />

                <DatePickerField
                  label={L('पहिल्या अपत्याची जन्म तारीख *', 'पहले बच्चे की जन्म तिथि *', '1st Child Birth Date *')}
                  value={firstChildDob}
                  onChange={setFirstChildDob}
                  onBlur={() => setTouched((x) => ({ ...x, firstChildDob: true }))}
                  error={errors.firstChildDob}
                />
              </div>

              <div className="grid-2">
                <div className="field-wrap">
                  <FieldLabel label={L('कोणती साधने वापरतात *', 'कौन सा साधन उपयोग करते हैं *', 'Contraceptive Method *')} />
                  <div className="field-box has-value">
                    <select className="field-input" value={methodUsed} onChange={(e) => setMethodUsed(e.target.value)}>
                      <option value="कॉपर-T (IUCD)">कॉपर-T (IUCD)</option>
                      <option value="अंतरा इंजेक्शन">अंतरा इंजेक्शन</option>
                      <option value="छाया गोळ्या">छाया गोळ्या</option>
                      <option value="माला-N गोळ्या">माला-N गोळ्या</option>
                      <option value="निरोध">निरोध</option>
                      <option value="काहीही नाही">काहीही नाही</option>
                    </select>
                  </div>
                </div>

                <div className="field-wrap">
                  <FieldLabel label={L('सध्याची स्थिती *', 'वर्तमान स्थिति *', 'Current Status *')} />
                  <div className="field-box has-value">
                    <select className="field-input" value={currentStatus} onChange={(e) => setCurrentStatus(e.target.value)}>
                      <option value="साधन वापरत आहे">साधन वापरत आहे</option>
                      <option value="समुपदेशन चालू">समुपदेशन चालू</option>
                      <option value="गर्भवती आहे">गर्भवती आहे</option>
                      <option value="दुसरे अपत्य झाले">दुसरे अपत्य झाले</option>
                    </select>
                  </div>
                </div>
              </div>

              <DatePickerField
                label={L('दुसऱ्या अपत्याची जन्म तारीख (ऐच्छिक)', 'दूसरे बच्चे की जन्म तिथि (वैकल्पिक)', '2nd Child DOB (Optional)')}
                value={secondChildDob}
                onChange={setSecondChildDob}
              />

              <VoiceInput
                label={L('अपत्यामधील अंतर *', 'बच्चों में अंतर *', 'Spacing Between Children *')}
                value={effectiveSpacing}
                onChange={setSpacingText}
                onBlur={() => setTouched((x) => ({ ...x, spacingText: true }))}
                placeholder={L('उदा. ३ वर्षे २ महिने', 'जैसे: 3 वर्ष 2 माह', 'e.g. 3 yr 2 mo')}
                error={errors.spacingText}
              />
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#7B2FBE' }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
