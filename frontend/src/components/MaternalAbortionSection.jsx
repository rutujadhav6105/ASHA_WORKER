import React, { useMemo, useState } from 'react';
import {
  FileWarning,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import CustomSelect from './CustomSelect';
import DatePickerField from './DatePickerField';
import SearchFilterBar from './SearchFilterBar';
import ShareAnmChoButton from './ShareAnmChoButton';
import VoiceInput from './VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAge,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

const REG_MONTHS = [
  { id: 'Apr', mr: 'एप्रिल', hi: 'अप्रैल', en: 'April' },
  { id: 'May', mr: 'मे', hi: 'मई', en: 'May' },
  { id: 'Jun', mr: 'जून', hi: 'जून', en: 'June' },
  { id: 'Jul', mr: 'जुलै', hi: 'जुलाई', en: 'July' },
  { id: 'Aug', mr: 'ऑगस्ट', hi: 'अगस्त', en: 'August' },
  { id: 'Sep', mr: 'सप्टेंबर', hi: 'सितंबर', en: 'September' },
  { id: 'Oct', mr: 'ऑक्टोबर', hi: 'अक्टूबर', en: 'October' },
  { id: 'Nov', mr: 'नोव्हेंबर', hi: 'नवंबर', en: 'November' },
  { id: 'Dec', mr: 'डिसेंबर', hi: 'दिसंबर', en: 'December' },
  { id: 'Jan', mr: 'जानेवारी', hi: 'जनवरी', en: 'January' },
  { id: 'Feb', mr: 'फेब्रुवारी', hi: 'फरवरी', en: 'February' },
  { id: 'Mar', mr: 'मार्च', hi: 'मार्च', en: 'March' },
];

export default function MaternalAbortionSection() {
  const { lang, t } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const getMonthLabel = (id) => {
    const m = REG_MONTHS.find((x) => x.id === id);
    return m ? (m[lang] || m.mr) : id || '-';
  };

  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asha_maternal_abortion_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState('');
  const [openAdd, setOpenAdd] = useState(false);

  // Form fields (Pages 63–64)
  const [month, setMonth] = useState('Dec');
  const [isNil, setIsNil] = useState(false);
  const [womanName, setWomanName] = useState('');
  const [age, setAge] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [boysCount, setBoysCount] = useState('0');
  const [girlsCount, setGirlsCount] = useState('0');
  const [testDate, setTestDate] = useState('');
  const [abortionDate, setAbortionDate] = useState('');
  const [testCenter, setTestCenter] = useState('');
  const [abortionCenter, setAbortionCenter] = useState('');
  const [remarks, setRemarks] = useState('');
  const [touched, setTouched] = useState({});

  const errors = {
    womanName: !isNil && touched.womanName ? validateName(womanName, lang) : '',
    age: !isNil && touched.age ? validateAge(age, lang, { min: 15, max: 55, required: true }) : '',
    address: !isNil && touched.address ? validateRequiredText(address, lang, 2) : '',
    phone: !isNil && touched.phone && phone ? validateMobile(phone, lang, false) : '',
  };

  const persist = (next) => {
    setRecords(next);
    localStorage.setItem('asha_maternal_abortion_v1', JSON.stringify(next));
  };

  const closeAddModal = () => {
    setIsNil(false);
    setWomanName('');
    setAge('');
    setAddress('');
    setPhone('');
    setBoysCount('0');
    setGirlsCount('0');
    setTestDate('');
    setAbortionDate('');
    setTestCenter('');
    setAbortionCenter('');
    setRemarks('');
    setTouched({});
    setOpenAdd(false);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!isNil) {
      setTouched({ womanName: true, age: true, address: true, phone: true });
      if (
        validateName(womanName, lang) ||
        validateAge(age, lang, { min: 15, max: 55, required: true }) ||
        validateRequiredText(address, lang, 2) ||
        (phone ? validateMobile(phone, lang, false) : '')
      ) {
        return;
      }
    }

    const entry = {
      id: `ab-${Date.now()}`,
      month,
      isNil,
      womanName: isNil ? L('निरंक (Nil)', 'निरंक (Nil)', 'Nil') : womanName.trim(),
      age: isNil ? '-' : age.trim(),
      address: isNil ? '-' : address.trim(),
      phone: isNil ? '-' : phone.trim() || '-',
      boysCount: isNil ? '-' : boysCount || '0',
      girlsCount: isNil ? '-' : girlsCount || '0',
      testDate: isNil ? '-' : testDate || '-',
      abortionDate: isNil ? '-' : abortionDate || '-',
      testCenter: isNil ? '-' : testCenter.trim() || '-',
      abortionCenter: isNil ? '-' : abortionCenter.trim() || '-',
      remarks: remarks.trim() || '-',
    };
    persist([entry, ...records]);
    closeAddModal();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(
      (r) =>
        !q ||
        r.womanName.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        getMonthLabel(r.month).toLowerCase().includes(q) ||
        (r.testCenter || '').toLowerCase().includes(q) ||
        (r.abortionCenter || '').toLowerCase().includes(q)
    );
  }, [records, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
        <ShareAnmChoButton
          title={L('गर्भलिंग चाचणी व गर्भपात नोंदवही', 'गर्भपात / जांच रजिस्टर', 'Sex Test & Abortion Register')}
          accentColor="#C62828"
          summaryText={filtered
            .map((r, i) => `${i + 1}. ${getMonthLabel(r.month)} - ${r.womanName}${!r.isNil ? ` (${r.address}, Test: ${r.testDate}, Abortion: ${r.abortionDate})` : ''}`)
            .join('\n')}
        />
        <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
          <Printer size={15} /> {t('print')}
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{ background: '#C62828', color: '#fff', borderColor: '#C62828' }}
          onClick={() => setOpenAdd(true)}
        >
          <Plus size={16} /> {L('चाचणी / गर्भपात नोंद', 'जांच / गर्भपात जोड़ें', 'Add Test / Abortion')}
        </button>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('महिना, महिलेचे नाव, पत्ता किंवा संस्थेचे नाव शोधा...', 'महीना, नाम, पता या केंद्र खोजें...', 'Search month, woman name, address or center...')}
        activeFilter="All"
        onFilterChange={() => {}}
        accentColor="#C62828"
        filters={[]}
      />

      {/* Mobile Card View */}
      <div className="mobile-card-list">
        {filtered.length === 0 ? (
          <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
            {L('अद्याप गर्भलिंग चाचणी / गर्भपात नोंद नाही.', 'अभी कोई रिकॉर्ड नहीं है।', 'No records yet.')}
          </div>
        ) : (
          filtered.map((r, idx) => (
            <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #C62828' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span>अ.क्र. {idx + 1}</span>
                    <span style={{ padding: '1px 7px', borderRadius: 999, background: '#FFEBEE', color: '#C62828' }}>
                      {getMonthLabel(r.month)}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.womanName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => persist(records.filter((x) => x.id !== r.id))}
                  style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {!r.isNil && (
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  <div>{L('वय', 'उम्र', 'Age')}: {r.age} • {r.address} • {r.phone}</div>
                  <div>{L('जिवंत अपत्ये', 'जीवित संतान', 'Living Children')}: {L('मुले', 'लड़के', 'Boys')} {r.boysCount}, {L('मुली', 'लड़कियाँ', 'Girls')} {r.girlsCount}</div>
                  <div>{L('चाचणी', 'जांच', 'Test')}: {r.testDate} ({r.testCenter})</div>
                  <div>{L('गर्भपात', 'गर्भपात', 'Abortion')}: {r.abortionDate} ({r.abortionCenter})</div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Official Register Table (Pages 63–64 Format) */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1020, fontSize: 11.5 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr.')}</th>
              <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
              <th style={{ padding: '10px 8px' }}>{L('महिलेचे नांव', 'महिला का नाम', "Woman's Name")}</th>
              <th style={{ padding: '10px 8px' }}>{L('वय', 'उम्र', 'Age')}</th>
              <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
              <th style={{ padding: '10px 8px' }}>{L('संपर्क क्र.', 'संपर्क नं.', 'Contact')}</th>
              <th style={{ padding: '10px 8px', textAlign: 'center' }}>{L('मुले / मुली', 'लड़के / लड़कियाँ', 'Boys / Girls')}</th>
              <th style={{ padding: '10px 8px' }}>{L('चाचणी दिनांक', 'जांच तिथि', 'Test Date')}</th>
              <th style={{ padding: '10px 8px' }}>{L('गर्भपात दिनांक', 'गर्भपात तिथि', 'Abortion Date')}</th>
              <th style={{ padding: '10px 8px' }}>{L('चाचणी आरोग्य संस्था', 'जांच केंद्र', 'Test Center')}</th>
              <th style={{ padding: '10px 8px' }}>{L('गर्भपात आरोग्य संस्था', 'गर्भपात केंद्र', 'Abortion Center')}</th>
              <th style={{ padding: '10px 8px' }}>{L('शेरा', 'टिप्पणी', 'Remarks')}</th>
              <th style={{ padding: '10px 6px' }} />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={13} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                  {L('अद्याप गर्भलिंग चाचणी / गर्भपात नोंद नाही.', 'अभी कोई रिकॉर्ड नहीं है।', 'No records yet.')}
                </td>
              </tr>
            ) : (
              filtered.map((r, idx) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#C62828' }}>{getMonthLabel(r.month)}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.womanName}</td>
                  <td style={{ padding: '10px 8px' }}>{r.age}</td>
                  <td style={{ padding: '10px 8px' }}>{r.address}</td>
                  <td style={{ padding: '10px 8px' }}>{r.phone}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}>{r.isNil ? '-' : `${r.boysCount} / ${r.girlsCount}`}</td>
                  <td style={{ padding: '10px 8px' }}>{r.testDate}</td>
                  <td style={{ padding: '10px 8px' }}>{r.abortionDate}</td>
                  <td style={{ padding: '10px 8px' }}>{r.testCenter}</td>
                  <td style={{ padding: '10px 8px' }}>{r.abortionCenter}</td>
                  <td style={{ padding: '10px 8px' }}>{r.remarks}</td>
                  <td style={{ padding: '10px 6px' }}>
                    <button
                      type="button"
                      onClick={() => persist(records.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Record Modal */}
      {openAdd && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 640, maxHeight: '88vh' }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileWarning size={18} color="#C62828" />
                {L('गर्भलिंग चाचणी व गर्भपात नोंदणी', 'गर्भपात व जांच पंजीकरण', 'Sex Test & Abortion Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4, paddingBottom: 12 }}>
              <div className="grid-2" style={{ alignItems: 'end' }}>
                <CustomSelect
                  label={L('महिना निवडा *', 'महीना चुनें *', 'Select Month *')}
                  value={month}
                  onChange={setMonth}
                  options={REG_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10, border: '1.5px solid var(--border)', cursor: 'pointer', fontSize: 12.5, fontWeight: 700, background: isNil ? '#FFEBEE' : '#fff', color: isNil ? '#C62828' : 'var(--text)' }}>
                  <input
                    type="checkbox"
                    checked={isNil}
                    onChange={(e) => setIsNil(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: '#C62828' }}
                  />
                  {L('या महिन्यात निरंक (Nil)', 'इस माह निरंक (Nil)', 'Mark Month as Nil')}
                </label>
              </div>

              {!isNil && (
                <>
                  <VoiceInput
                    label={L('गर्भलिंग चाचणी / गर्भपात केलेल्या महिलेचे नांव *', 'महिला का नाम *', "Woman's Full Name *")}
                    value={womanName}
                    onChange={setWomanName}
                    onBlur={() => setTouched((x) => ({ ...x, womanName: true }))}
                    placeholder={t('fullNameHint')}
                    error={errors.womanName}
                  />
                  <div className="grid-2">
                    <VoiceInput
                      label={`${L('वय', 'उम्र', 'Age')} *`}
                      value={age}
                      onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 2))}
                      onBlur={() => setTouched((x) => ({ ...x, age: true }))}
                      inputMode="numeric"
                      placeholder="26"
                      error={errors.age}
                    />
                    <VoiceInput
                      label={L('संपर्क क्रमांक', 'संपर्क नंबर', 'Contact No.')}
                      value={phone}
                      onChange={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                      onBlur={() => setTouched((x) => ({ ...x, phone: true }))}
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      error={errors.phone}
                    />
                  </div>
                  <VoiceInput
                    label={`${L('पत्ता', 'पता', 'Address')} *`}
                    value={address}
                    onChange={setAddress}
                    onBlur={() => setTouched((x) => ({ ...x, address: true }))}
                    placeholder={t('villageHint')}
                    error={errors.address}
                  />
                  <div className="grid-2">
                    <VoiceInput
                      label={L('जिवंत मुले संख्या', 'जीवित लड़के', 'Living Boys')}
                      value={boysCount}
                      onChange={(v) => setBoysCount(v.replace(/\D/g, '').slice(0, 2))}
                      inputMode="numeric"
                      placeholder="0"
                    />
                    <VoiceInput
                      label={L('जिवंत मुली संख्या', 'जीवित लड़कियाँ', 'Living Girls')}
                      value={girlsCount}
                      onChange={(v) => setGirlsCount(v.replace(/\D/g, '').slice(0, 2))}
                      inputMode="numeric"
                      placeholder="0"
                    />
                  </div>
                  <div className="grid-2">
                    <DatePickerField
                      label={L('गर्भलिंग चाचणी दिनांक', 'जांच तिथि', 'Sex Test Date')}
                      value={testDate}
                      onChange={setTestDate}
                    />
                    <DatePickerField
                      label={L('गर्भपात केल्याचा दिनांक', 'गर्भपात तिथि', 'Abortion Date')}
                      value={abortionDate}
                      onChange={setAbortionDate}
                    />
                  </div>
                  <div className="grid-2">
                    <VoiceInput
                      label={L('चाचणी आरोग्य संस्थेचे नांव', 'जांच केंद्र का नाम', 'Test Health Center')}
                      value={testCenter}
                      onChange={setTestCenter}
                      placeholder={L('रुग्णालय / केंद्र', 'अस्पताल / केंद्र', 'Hospital / Clinic')}
                    />
                    <VoiceInput
                      label={L('गर्भपात आरोग्य संस्थेचे नांव', 'गर्भपात केंद्र का नाम', 'Abortion Health Center')}
                      value={abortionCenter}
                      onChange={setAbortionCenter}
                      placeholder={L('रुग्णालय / केंद्र', 'अस्पताल / केंद्र', 'Hospital / Clinic')}
                    />
                  </div>
                </>
              )}

              <VoiceInput
                label={L('शेरा', 'टिप्पणी', 'Remarks')}
                value={remarks}
                onChange={setRemarks}
                placeholder={L('अतिरिक्त माहिती', 'अतिरिक्त जानकारी', 'Additional remarks')}
              />
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#C62828', flexShrink: 0, marginTop: 12 }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
