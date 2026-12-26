import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  HeartHandshake,
  Phone,
  Plus,
  Printer,
  Trash2,
  User,
  X,
} from 'lucide-react';
import CustomSelect from './CustomSelect';
import DatePickerField from './DatePickerField';
import SearchFilterBar from './SearchFilterBar';
import VoiceInput from './VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateDate,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

const EC_MONTHS = [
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

export default function EligibleCoupleSection() {
  const { lang, t, eligibleCouples, setEligibleCouples } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const getMonthLabel = (id) => {
    const m = EC_MONTHS.find((x) => x.id === id);
    return m ? (m[lang] || m.mr) : id || '-';
  };

  const [query, setQuery] = useState('');
  const [esbFilter, setEsbFilter] = useState('All');
  const [openAdd, setOpenAdd] = useState(false);

  // Form fields matching "३. पात्र जोडप्याची यादी व मासिक पाळी रजिस्टर"
  const [rchNo, setRchNo] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [mobile, setMobile] = useState('');
  const [marriageDate, setMarriageDate] = useState('');
  const [lastChildDob, setLastChildDob] = useState('');
  const [month, setMonth] = useState('Dec');
  const [lmpDate, setLmpDate] = useState(new Date().toISOString().slice(0, 10));
  const [fpMethod, setFpMethod] = useState('काहीही नाही');
  const [fpQty, setFpQty] = useState('');
  const [uptStatus, setUptStatus] = useState('लागू नाही');
  const [esbEligible, setEsbEligible] = useState('नाही');
  const [touched, setTouched] = useState({});

  const errors = {
    rchNo: touched.rchNo ? validateRequiredText(rchNo, lang, 2) : '',
    beneficiaryName: touched.beneficiaryName ? validateName(beneficiaryName, lang) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, true) : '',
    marriageDate: touched.marriageDate ? validateDate(marriageDate, lang, { allowFuture: false, required: true }) : '',
    lmpDate: touched.lmpDate ? validateDate(lmpDate, lang, { allowFuture: false, required: true }) : '',
  };

  const closeAddModal = () => {
    setRchNo('');
    setBeneficiaryName('');
    setMobile('');
    setMarriageDate('');
    setLastChildDob('');
    setFpQty('');
    setTouched({});
    setOpenAdd(false);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({
      rchNo: true,
      beneficiaryName: true,
      mobile: true,
      marriageDate: true,
      lmpDate: true,
    });
    if (
      validateRequiredText(rchNo, lang, 2) ||
      validateName(beneficiaryName, lang) ||
      validateMobile(mobile, lang, true) ||
      validateDate(marriageDate, lang, { allowFuture: false, required: true }) ||
      validateDate(lmpDate, lang, { allowFuture: false, required: true })
    ) {
      return;
    }

    setEligibleCouples((prev) => [
      {
        id: `ec-${Date.now()}`,
        rchNo: rchNo.trim(),
        beneficiaryName: beneficiaryName.trim(),
        mobile: mobile.trim(),
        marriageDate,
        lastChildDob: lastChildDob || '-',
        month,
        lmpDate,
        fpMethod,
        fpQty: fpQty.trim() || '-',
        uptStatus,
        esbEligible,
      },
      ...prev,
    ]);

    closeAddModal();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return eligibleCouples.filter((r) => {
      if (esbFilter !== 'All' && r.esbEligible !== esbFilter) return false;
      if (!q) return true;
      return (
        r.beneficiaryName.toLowerCase().includes(q) ||
        r.rchNo.toLowerCase().includes(q) ||
        r.mobile.includes(q) ||
        r.fpMethod.toLowerCase().includes(q) ||
        getMonthLabel(r.month).toLowerCase().includes(q)
      );
    });
  }, [eligibleCouples, esbFilter, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
          <Printer size={15} /> {t('print')}
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{ background: '#7B2FBE', color: '#fff', borderColor: '#7B2FBE' }}
          onClick={() => setOpenAdd(true)}
        >
          <Plus size={16} /> {L('पात्र जोडपे जोडा', 'पात्र दंपति जोड़ें', 'Add Eligible Couple')}
        </button>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('लाभार्थी नाव, RCH क्र., मोबाईल किंवा साधन शोधा...', 'नाम, RCH नं., मोबाइल या साधन खोजें...', 'Search name, RCH no., mobile, method...')}
        activeFilter={esbFilter}
        onFilterChange={setEsbFilter}
        accentColor="#7B2FBE"
        filters={[
          { id: 'All', label: t('all') },
          { id: 'होय', label: L('ESB पात्र (होय)', 'ESB पात्र (हाँ)', 'ESB Eligible (Yes)') },
          { id: 'नाही', label: L('ESB अपात्र (नाही)', 'ESB अपात्र (नहीं)', 'ESB (No)') },
        ]}
      />

      {/* Mobile Cards */}
      <div className="mobile-card-list">
        {filtered.length === 0 ? (
          <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
            {L('अद्याप पात्र जोडप्यांची नोंद नाही.', 'अभी कोई पात्र दंपति रिकॉर्ड नहीं है।', 'No eligible couple records yet.')}
          </div>
        ) : (
          filtered.map((r, idx) => (
            <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #7B2FBE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span>अ.क्र. {idx + 1} • RCH: {r.rchNo}</span>
                    <span style={{ padding: '1px 7px', borderRadius: 999, background: '#F3E8FF', color: '#7B2FBE' }}>
                      {getMonthLabel(r.month)}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.beneficiaryName}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Phone size={12} /> {r.mobile}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEligibleCouples((prev) => prev.filter((x) => x.id !== r.id))}
                  style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                <div><strong>{L('विवाह तारीख', 'विवाह तिथि', 'Marriage')}:</strong> {r.marriageDate} • <strong>{L('शेवटचे अपत्य', 'अंतिम संतान', 'Last Child')}:</strong> {r.lastChildDob}</div>
                <div><strong>{L('मासिक पाळी', 'मासिक धर्म', 'LMP')}:</strong> {r.lmpDate} • <strong>{L('साधन', 'साधन', 'Method')}:</strong> {r.fpMethod} ({r.fpQty})</div>
                <div><strong>UPT:</strong> {r.uptStatus} • <strong>ESB:</strong> {r.esbEligible}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Register Table */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980, fontSize: 11.5 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 8px' }}>{L('अनु.क्र.', 'क्र.सं.', 'Sr.')}</th>
              <th style={{ padding: '10px 8px' }}>{L('RCH जोडपे क्र.', 'RCH दंपति नं.', 'RCH Couple No.')}</th>
              <th style={{ padding: '10px 8px' }}>{L('लाभार्थीचे नाव व मोबाईल', 'लाभार्थी नाम व मोबाइल', 'Beneficiary & Mobile')}</th>
              <th style={{ padding: '10px 8px' }}>{L('विवाहाची तारीख', 'विवाह तिथि', 'Marriage Date')}</th>
              <th style={{ padding: '10px 8px' }}>{L('शेवटच्या अपत्याचा जन्म', 'अंतिम संतान जन्म', 'Last Child DOB')}</th>
              <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
              <th style={{ padding: '10px 8px' }}>{L('मासिक पाळी तारीख', 'मासिक धर्म तिथि', 'LMP Date')}</th>
              <th style={{ padding: '10px 8px' }}>{L('कुटुंब नियोजन साधन व संख्या', 'परिवार नियोजन साधन', 'FP Method & Qty')}</th>
              <th style={{ padding: '10px 8px' }}>{L('UPT तपासणी व निकाल', 'UPT जांच व परिणाम', 'UPT Test & Result')}</th>
              <th style={{ padding: '10px 8px' }}>{L('ESB पात्र', 'ESB पात्र', 'ESB Eligible')}</th>
              <th style={{ padding: '10px 6px' }} />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                  {L('अद्याप पात्र जोडप्यांची नोंद नाही.', 'अभी कोई पात्र दंपति रिकॉर्ड नहीं है।', 'No eligible couple records yet.')}
                </td>
              </tr>
            ) : (
              filtered.map((r, idx) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.rchNo}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <div style={{ fontWeight: 700 }}>{r.beneficiaryName}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.mobile}</div>
                  </td>
                  <td style={{ padding: '10px 8px' }}>{r.marriageDate}</td>
                  <td style={{ padding: '10px 8px' }}>{r.lastChildDob}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#7B2FBE' }}>{getMonthLabel(r.month)}</td>
                  <td style={{ padding: '10px 8px' }}>{r.lmpDate}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>
                    {r.fpMethod} {r.fpQty !== '-' ? `(${r.fpQty})` : ''}
                  </td>
                  <td style={{ padding: '10px 8px' }}>{r.uptStatus}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: r.esbEligible === 'होय' ? '#0D7A45' : 'var(--muted)' }}>
                    {r.esbEligible}
                  </td>
                  <td style={{ padding: '10px 6px' }}>
                    <button
                      type="button"
                      onClick={() => setEligibleCouples((prev) => prev.filter((x) => x.id !== r.id))}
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

      {/* Add Eligible Couple Modal */}
      {openAdd && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form
            className="picker-sheet"
            style={{ padding: 20, maxWidth: 640, maxHeight: '88vh' }}
            onSubmit={handleAdd}
            noValidate
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('पात्र जोडपे व मासिक पाळी नोंदणी', 'पात्र दंपति व मासिक धर्म पंजीकरण', 'Eligible Couple & Cycle Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4, paddingBottom: 12 }}>
              <div className="grid-2">
                <VoiceInput
                  label={L('पात्र जोडपे क्र. (RCH Portal) *', 'पात्र दंपति नं. (RCH) *', 'RCH Portal Couple No. *')}
                  value={rchNo}
                  onChange={setRchNo}
                  onBlur={() => setTouched((x) => ({ ...x, rchNo: true }))}
                  placeholder="RCH-1042"
                  error={errors.rchNo}
                />
                <VoiceInput
                  label={`${t('mobile')} *`}
                  value={mobile}
                  onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  error={errors.mobile}
                />
              </div>

              <VoiceInput
                label={L('लाभार्थीचे संपूर्ण नाव *', 'लाभार्थी का पूरा नाम *', 'Beneficiary Full Name *')}
                value={beneficiaryName}
                onChange={setBeneficiaryName}
                onBlur={() => setTouched((x) => ({ ...x, beneficiaryName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.beneficiaryName}
              />

              <div className="grid-2">
                <DatePickerField
                  label={L('विवाहाची तारीख *', 'विवाह तिथि *', 'Marriage Date *')}
                  value={marriageDate}
                  onChange={setMarriageDate}
                  onBlur={() => setTouched((x) => ({ ...x, marriageDate: true }))}
                  error={errors.marriageDate}
                />
                <DatePickerField
                  label={L('शेवटच्या अपत्याचा जन्म दिनांक', 'अंतिम संतान जन्म तिथि', 'Last Child Birth Date')}
                  value={lastChildDob}
                  onChange={setLastChildDob}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('महिना *', 'महीना *', 'Month *')}
                  value={month}
                  onChange={setMonth}
                  options={EC_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                  icon={Calendar}
                />
                <DatePickerField
                  label={L('मासिक पाळीची तारीख *', 'मासिक धर्म तिथि *', 'Menstrual Date (LMP) *')}
                  value={lmpDate}
                  onChange={setLmpDate}
                  onBlur={() => setTouched((x) => ({ ...x, lmpDate: true }))}
                  error={errors.lmpDate}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('कुटुंब नियोजन साधन', 'परिवार नियोजन साधन', 'FP Method')}
                  value={fpMethod}
                  onChange={setFpMethod}
                  options={[
                    { value: 'काहीही नाही', label: L('काहीही नाही', 'कुछ नहीं', 'None') },
                    { value: 'PPIUD', label: 'PPIUD' },
                    { value: 'CC', label: 'CC (Condom)' },
                    { value: 'अंतरा', label: L('अंतरा (Antara)', 'अंतरा (Antara)', 'Antara') },
                    { value: 'छाया', label: L('छाया (Chhaya)', 'छाया (Chhaya)', 'Chhaya') },
                    { value: 'MALA-N', label: 'MALA-N' },
                  ]}
                  icon={HeartHandshake}
                />
                <VoiceInput
                  label={L('वापरलेली संख्या', 'उपयोग की गई संख्या', 'Quantity Used')}
                  value={fpQty}
                  onChange={(v) => setFpQty(v.replace(/\D/g, '').slice(0, 3))}
                  inputMode="numeric"
                  placeholder="1"
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('UPT चाचणी व निकाल', 'UPT जांच व परिणाम', 'UPT Test & Result')}
                  value={uptStatus}
                  onChange={setUptStatus}
                  options={[
                    { value: 'लागू नाही', label: L('पाळी नियमित (लागू नाही)', 'नियमित (लागू नहीं)', 'Regular (N/A)') },
                    { value: 'केली - निगेटिव्ह', label: L('UPT केली - निगेटिव्ह', 'UPT किया - नेगेटिव', 'UPT Done - Negative') },
                    { value: 'केली - पॉझिटिव्ह', label: L('UPT केली - पॉझिटिव्ह', 'UPT किया - पॉजिटिव', 'UPT Done - Positive') },
                    { value: 'नाही केली', label: L('पाळी चुकली - UPT बाकी', 'UPT बाकी', 'Missed - UPT Pending') },
                  ]}
                  icon={CheckCircle2}
                />
                <CustomSelect
                  label={L('ESB लाभास पात्र आहे का?', 'ESB लाभ पात्र है?', 'Eligible for ESB?')}
                  value={esbEligible}
                  onChange={setEsbEligible}
                  options={[
                    { value: 'नाही', label: L('नाही', 'नहीं', 'No') },
                    { value: 'होय', label: L('होय', 'हाँ', 'Yes') },
                  ]}
                  icon={User}
                />
              </div>
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#7B2FBE', flexShrink: 0, marginTop: 12 }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
