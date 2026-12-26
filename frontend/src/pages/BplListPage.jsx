import React, { useMemo, useState } from 'react';
import { BadgeCheck, Plus, Printer, Trash2, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

export function isBplCardColor(color = '') {
  const c = String(color).toLowerCase();
  return c.includes('bpl') || c.includes('पिवळे') || c.includes('पीला') || c.includes('अंत्योदय') || c.includes('aay');
}

export default function BplListPage() {
  const {
    lang,
    t,
    bplList,
    setBplList,
    addBplRecord,
    familySurveys,
    enrolledSchemes,
    registerEntries,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'yellow' | 'aay'
  const [openAdd, setOpenAdd] = useState(false);

  const [name, setName] = useState('');
  const [rationCardNo, setRationCardNo] = useState('');
  const [cardColor, setCardColor] = useState('पिवळे (BPL / Yellow)');
  const [aadhaar, setAadhaar] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [touched, setTouched] = useState({});

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    rationCardNo: touched.rationCardNo ? validateRequiredText(rationCardNo, lang, 2) : '',
    aadhaar: touched.aadhaar && aadhaar ? validateAadhaar(aadhaar, lang, false) : '',
    mobile: touched.mobile && mobile ? validateMobile(mobile, lang, false) : '',
    address: touched.address ? validateRequiredText(address, lang, 2) : '',
  };

  // Merge manual/auto-saved bplList with any historical BPL records from Family Survey, PMMVY, and Registers
  const combinedList = useMemo(() => {
    const map = new Map();
    const keyOf = (item) =>
      `${(item.name || '').trim().toLowerCase()}|${(item.rationCardNo || '-').trim().toLowerCase()}`;

    (bplList || []).forEach((b) => {
      map.set(keyOf(b), { ...b, removable: true });
    });

    (familySurveys || []).forEach((f) => {
      if (!isBplCardColor(f.rationCardColor)) return;
      const rec = {
        id: `fam-bpl-${f.id}`,
        name: f.headName,
        rationCardNo: f.rationCardNo || '-',
        cardColor: f.rationCardColor || 'पिवळे (BPL / Yellow)',
        aadhaar: f.headAadhaar || '-',
        mobile: f.mobile || '-',
        address: f.address || '-',
        source: L('कुटुंब सर्वेक्षण', 'परिवार सर्वेक्षण', 'Family Survey'),
        date: f.createdAt || '-',
        removable: false,
      };
      const k = keyOf(rec);
      if (!map.has(k)) map.set(k, rec);
    });

    (enrolledSchemes || []).forEach((en) => {
      const elig = en.documentsData?.eligibilityType?.value || '';
      if (!isBplCardColor(elig)) return;
      const rec = {
        id: `sch-bpl-${en.id}`,
        name: en.beneficiary,
        rationCardNo: en.documentsData?.eligibilityNo?.value || '-',
        cardColor: 'पिवळे (BPL / Yellow)',
        aadhaar: en.documentsData?.aadhaar?.value || '-',
        mobile: en.mobile || '-',
        address: '-',
        source: 'PMMVY / Scheme',
        date: en.date || '-',
        removable: false,
      };
      const k = keyOf(rec);
      if (!map.has(k)) map.set(k, rec);
    });

    (registerEntries || []).forEach((r) => {
      if (r.subPointId !== 'bpl') return;
      const rec = {
        id: `reg-bpl-${r.id}`,
        name: r.personName,
        rationCardNo: r.metricValue || '-',
        cardColor: 'पिवळे (BPL / Yellow)',
        aadhaar: '-',
        mobile: r.mobile || '-',
        address: r.village || '-',
        source: L('आशा नोंदवही', 'आशा रजिस्टर', 'ASHA Register'),
        date: r.date || '-',
        removable: false,
      };
      const k = keyOf(rec);
      if (!map.has(k)) map.set(k, rec);
    });

    return Array.from(map.values());
  }, [bplList, familySurveys, enrolledSchemes, registerEntries, lang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combinedList.filter((b) => {
      const c = String(b.cardColor || '').toLowerCase();
      if (filterType === 'yellow' && (c.includes('अंत्योदय') || c.includes('aay'))) return false;
      if (filterType === 'aay' && !c.includes('अंत्योदय') && !c.includes('aay')) return false;
      if (!q) return true;
      return (
        (b.name || '').toLowerCase().includes(q) ||
        (b.rationCardNo || '').toLowerCase().includes(q) ||
        (b.aadhaar || '').includes(q) ||
        (b.address || '').toLowerCase().includes(q)
      );
    });
  }, [combinedList, filterType, query]);

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ name: true, rationCardNo: true, aadhaar: true, mobile: true, address: true });
    if (
      validateName(name, lang) ||
      validateRequiredText(rationCardNo, lang, 2) ||
      (aadhaar ? validateAadhaar(aadhaar, lang, false) : '') ||
      (mobile ? validateMobile(mobile, lang, false) : '') ||
      validateRequiredText(address, lang, 2)
    ) {
      return;
    }
    addBplRecord({
      name,
      rationCardNo,
      cardColor,
      aadhaar,
      mobile,
      address,
      source: L('थेट नोंद', 'सीधी प्रविष्टि', 'Manual'),
    });
    closeAddModal();
  };

  const closeAddModal = () => {
    setName('');
    setRationCardNo('');
    setAadhaar('');
    setMobile('');
    setAddress('');
    setTouched({});
    setOpenAdd(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BadgeCheck size={20} color="#D97706" />
            {L('दारिद्र्यरेषेखालील (BPL) लाभार्थी यादी', 'गरीबी रेखा से नीचे (BPL) लाभार्थी सूची', 'BPL Card Beneficiaries List')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>
            {L(
              'BPL रेशन कार्डधारक कुटुंबे व लाभार्थी आपोआप येथे जोडले जातात',
              'BPL राशन कार्डधारक परिवार व लाभार्थी स्वतः यहाँ जुड़ जाते हैं',
              'Beneficiaries with BPL / Yellow / AAY cards are automatically added here'
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={L('BPL लाभार्थी यादी', 'BPL लाभार्थी सूची', 'BPL Beneficiaries List')}
            accentColor="#D97706"
            summaryText={filtered
              .map((b, i) => `${i + 1}. ${b.name} (${b.rationCardNo}, ${b.cardColor}) - ${b.address}`)
              .join('\n')}
          />
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#D97706', color: '#fff', borderColor: '#D97706' }}
            onClick={() => setOpenAdd(true)}
          >
            <Plus size={16} /> {L('BPL नोंद जोडा', 'BPL प्रविष्टि जोड़ें', 'Add BPL')}
          </button>
        </div>
      </div>

      <BackButton />

      {/* Summary Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        <div className="form-card" style={{ padding: 13, background: '#FFFBEB', borderColor: '#FDE68A' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#B45309' }}>
            {L('एकूण BPL लाभार्थी', 'कुल BPL लाभार्थी', 'Total BPL Beneficiaries')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#92400E', marginTop: 2 }}>{combinedList.length}</div>
        </div>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('नाव, रेशन कार्ड क्र., आधार किंवा पत्ता शोधा...', 'नाम, राशन कार्ड नं., आधार या पता खोजें...', 'Search name, ration card no., Aadhaar or address...')}
        activeFilter={filterType}
        onFilterChange={setFilterType}
        accentColor="#D97706"
        filters={[
          { id: 'all', label: `${L('सर्व', 'सभी', 'All')} (${combinedList.length})` },
          { id: 'yellow', label: L('पिवळे (BPL)', 'पीला (BPL)', 'Yellow (BPL)') },
          { id: 'aay', label: L('अंत्योदय (AAY)', 'अंत्योदय (AAY)', 'Antyodaya (AAY)') },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="form-card" style={{ textAlign: 'center', color: 'var(--muted)', padding: 28 }}>
          {L('अद्याप कोणतीही BPL नोंद नाही.', 'अभी कोई BPL रिकॉर्ड नहीं है।', 'No BPL beneficiaries recorded yet.')}
        </div>
      ) : (
        <>
          <div className="mobile-card-list">
            {filtered.map((b, idx) => (
              <div key={b.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #D97706' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#B45309' }}>
                      अ.क्र. {idx + 1} • {b.cardColor}
                    </div>
                    <strong style={{ fontSize: 15 }}>{b.name}</strong>
                  </div>
                  {b.removable && (
                    <button
                      type="button"
                      onClick={() => setBplList((prev) => prev.filter((x) => x.id !== b.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  <div><strong>{L('रेशन कार्ड क्र.', 'राशन कार्ड नं.', 'Ration Card No.')}:</strong> {b.rationCardNo}</div>
                  <div><strong>{L('आधार', 'आधार', 'Aadhaar')}:</strong> {b.aadhaar} • <strong>{t('mobile')}:</strong> {b.mobile}</div>
                  <div><strong>{L('पत्ता', 'पता', 'Address')}:</strong> {b.address} • <strong>{L('स्रोत', 'स्रोत', 'Source')}:</strong> {b.source}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 740, fontSize: 12.5 }}>
              <thead>
                <tr style={{ background: '#FFFBEB', borderBottom: '2px solid #FDE68A', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('लाभार्थी / कुटुंब प्रमुख नाव', 'लाभार्थी / मुखिया नाम', 'Beneficiary / Head Name')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('रेशन कार्ड क्र.', 'राशन कार्ड नं.', 'Ration Card No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('कार्ड प्रकार / रंग', 'कार्ड रंग', 'Card Color')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('आधार क्र.', 'आधार नं.', 'Aadhaar No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{t('mobile')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('स्रोत', 'स्रोत', 'Source')}</th>
                  <th style={{ padding: '10px 8px', width: 44 }} />
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, idx) => (
                  <tr key={b.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '9px 8px', fontWeight: 700 }}>{idx + 1}</td>
                    <td style={{ padding: '9px 8px', fontWeight: 700 }}>{b.name}</td>
                    <td style={{ padding: '9px 8px', fontWeight: 700, color: '#B45309' }}>{b.rationCardNo}</td>
                    <td style={{ padding: '9px 8px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#FEF3C7', color: '#92400E' }}>
                        {b.cardColor}
                      </span>
                    </td>
                    <td style={{ padding: '9px 8px' }}>{b.aadhaar}</td>
                    <td style={{ padding: '9px 8px' }}>{b.mobile}</td>
                    <td style={{ padding: '9px 8px' }}>{b.address}</td>
                    <td style={{ padding: '9px 8px', color: 'var(--muted)' }}>{b.source}</td>
                    <td style={{ padding: '9px 8px', textAlign: 'center' }}>
                      {b.removable && (
                        <button
                          type="button"
                          onClick={() => setBplList((prev) => prev.filter((x) => x.id !== b.id))}
                          style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {openAdd && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 560, overflowY: 'auto' }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                {L('BPL लाभार्थी नोंदवा', 'BPL लाभार्थी जोड़ें', 'Add BPL Beneficiary')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>

            <div className="stack-12">
              <div className="grid-2">
                <VoiceInput
                  label={L('लाभार्थी / कुटुंब प्रमुख नाव *', 'लाभार्थी / मुखिया का नाम *', 'Beneficiary / Head Name *')}
                  value={name}
                  onChange={setName}
                  onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                  placeholder={t('fullNameHint')}
                  error={errors.name}
                />
                <VoiceInput
                  label={L('रेशन कार्ड क्रमांक *', 'राशन कार्ड नंबर *', 'Ration Card Number *')}
                  value={rationCardNo}
                  onChange={setRationCardNo}
                  onBlur={() => setTouched((x) => ({ ...x, rationCardNo: true }))}
                  placeholder="BPL-XXXX"
                  error={errors.rationCardNo}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('रेशन कार्ड रंग *', 'राशन कार्ड रंग *', 'Ration Card Color *')}
                  value={cardColor}
                  onChange={setCardColor}
                  options={[
                    { value: 'पिवळे (BPL / Yellow)', label: L('पिवळे (BPL / Yellow)', 'पीला (BPL / Yellow)', 'Yellow (BPL)') },
                    { value: 'अंत्योदय (AAY)', label: L('अंत्योदय (AAY)', 'अंत्योदय (AAY)', 'Antyodaya (AAY)') },
                  ]}
                />
                <VoiceInput
                  label={L('आधार क्रमांक', 'आधार नंबर', 'Aadhaar Number')}
                  value={aadhaar}
                  onChange={(v) => setAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                  onBlur={() => setTouched((x) => ({ ...x, aadhaar: true }))}
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="123456789012"
                  error={errors.aadhaar}
                />
              </div>

              <div className="grid-2">
                <VoiceInput
                  label={t('mobile')}
                  value={mobile}
                  onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  error={errors.mobile}
                />
                <VoiceInput
                  label={L('घर क्र. / पत्ता *', 'घर नं. / पता *', 'House No. / Address *')}
                  value={address}
                  onChange={setAddress}
                  onBlur={() => setTouched((x) => ({ ...x, address: true }))}
                  placeholder={t('villageHint')}
                  error={errors.address}
                />
              </div>
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#D97706' }}>{t('save')}</button>
          </form>
        </div>
      )}
    </div>
  );
}
