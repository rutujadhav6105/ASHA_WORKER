import React, { useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import BackButton from '../components/BackButton';
import DatePickerField from '../components/DatePickerField';
import FieldLabel from '../components/FieldLabel';
import SearchFilterBar from '../components/SearchFilterBar';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateAbha,
  validateAge,
  validateDate,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

export default function BeneficiaryRegPage() {
  const { lang, t, beneficiaries, setBeneficiaries, registerBornChild, evaluateAndEnrollSchemes } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [tab, setTab] = useState('form');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const [headName, setHeadName] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('स्त्री');
  const [mobile, setMobile] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [abha, setAbha] = useState('');
  const [village, setVillage] = useState('');
  const [category, setCategory] = useState('सर्वसाधारण');
  const [touched, setTouched] = useState({});
  const [matchedSchemes, setMatchedSchemes] = useState([]);

  const handleDobChange = (val) => {
    setDob(val);
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      const birth = new Date(val);
      if (!Number.isNaN(birth.getTime()) && birth <= new Date()) {
        const yrs = Math.max(0, Math.floor((Date.now() - birth.getTime()) / (365.25 * 86400000)));
        setAge(String(yrs));
      }
    }
  };

  const errors = {
    headName: touched.headName ? validateName(headName, lang) : '',
    dob: touched.dob ? validateDate(dob, lang, { allowFuture: false, required: true }) : '',
    age: touched.age ? validateAge(age, lang, { min: 0, max: 120, required: true }) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, true) : '',
    aadhaar: touched.aadhaar ? validateAadhaar(aadhaar, lang, true) : '',
    abha: touched.abha ? validateAbha(abha, lang, false) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
  };

  const handleSave = (e) => {
    e.preventDefault();
    setTouched({
      headName: true,
      dob: true,
      age: true,
      mobile: true,
      aadhaar: true,
      abha: true,
      village: true,
    });
    if (
      validateName(headName, lang) ||
      validateDate(dob, lang, { allowFuture: false, required: true }) ||
      validateAge(age, lang, { min: 0, max: 120, required: true }) ||
      validateMobile(mobile, lang, true) ||
      validateAadhaar(aadhaar, lang, true) ||
      validateAbha(abha, lang, false) ||
      validateRequiredText(village, lang, 2)
    ) {
      return;
    }

    setBeneficiaries((prev) => [
      {
        id: `ben-${Date.now()}`,
        headName: headName.trim(),
        dob,
        age: age.trim(),
        gender,
        mobile: mobile.trim(),
        aadhaar: aadhaar.trim(),
        abha: abha.trim(),
        village: village.trim(),
        category,
        date: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);

    if (category === 'बालक (०-५ वर्षे)') {
      registerBornChild({
        childName: headName.trim(),
        dob: dob || new Date().toISOString().slice(0, 10),
        village: village.trim(),
        phone: mobile.trim(),
      });
    }

    const catKey =
      category === 'गर्भवती महिला'
        ? 'pregnant'
        : category === 'स्तनदा माता'
        ? 'lactating'
        : category === 'बालक (०-५ वर्षे)'
        ? 'child'
        : category === 'ज्येष्ठ नागरिक'
        ? 'senior'
        : 'general';

    const matched = evaluateAndEnrollSchemes({
      name: headName.trim(),
      age,
      gender,
      category: catKey,
      dob,
      mobile: mobile.trim(),
    });
    setMatchedSchemes(matched);
    setTimeout(() => setMatchedSchemes([]), 5000);

    setHeadName(''); setDob(''); setAge(''); setMobile(''); setAadhaar(''); setAbha(''); setVillage('');
    setTouched({});
    setTab('list');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
        <UserPlus size={20} color="#1A9E5C" /> {t('navBeneficiaries')}
      </h2>

      <BackButton />

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="nav-pill-btn" style={{ background: tab === 'form' ? 'var(--green)' : '#fff', color: tab === 'form' ? '#fff' : 'var(--text)' }} onClick={() => setTab('form')}>
          <UserPlus size={14} /> {L('नवीन नोंदणी', 'नया पंजीकरण', 'New Registration')}
        </button>
        <button type="button" className="nav-pill-btn" style={{ background: tab === 'list' ? 'var(--green)' : '#fff', color: tab === 'list' ? '#fff' : 'var(--text)' }} onClick={() => setTab('list')}>
          <Users size={14} /> {L('सर्व नोंदी', 'सभी पंजीकरण', 'All Registrations')} ({beneficiaries.length})
        </button>
      </div>

      {matchedSchemes.length > 0 && (
        <div style={{ background: '#E8F8F0', border: '1px solid #1A9E5C', color: '#0D7A45', padding: '10px 14px', borderRadius: 12, fontSize: 12.5, fontWeight: 700 }}>
          {L('वय व श्रेणीनुसार पात्र योजना जोडल्या:', 'उम्र व श्रेणी के अनुसार पात्र योजनाएं जुड़ीं:', 'Eligible schemes auto-enrolled:')} {matchedSchemes.map((m) => m.schemeName).join(', ')}
        </div>
      )}

      {tab === 'form' ? (
        <form className="form-card" onSubmit={handleSave} noValidate>
          <div className="stack-12">
            <div className="section-head" style={{ margin: '0 0 4px' }}>
              <span className="section-title">{t('secPersonal')}</span>
            </div>

            <div className="grid-2">
              <VoiceInput label={L('लाभार्थी / कुटुंब प्रमुखाचे नाव *', 'लाभार्थी / मुखिया का नाम *', 'Beneficiary / Head Name *')} value={headName} onChange={setHeadName} onBlur={() => setTouched((x) => ({ ...x, headName: true }))} placeholder={t('fullNameHint')} error={errors.headName} />
              <div className="field-wrap">
                <FieldLabel label={L('लिंग', 'लिंग', 'Gender')} />
                <div className="field-box has-value">
                  <select className="field-input" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="स्त्री">{L('स्त्री', 'महिला', 'Female')}</option>
                    <option value="पुरुष">{L('पुरुष', 'पुरुष', 'Male')}</option>
                    <option value="इतर">{L('इतर', 'अन्य', 'Other')}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid-2">
              <DatePickerField
                label={L('जन्म तारीख *', 'जन्म तिथि *', 'Date of Birth *')}
                value={dob}
                onChange={handleDobChange}
                onBlur={() => setTouched((x) => ({ ...x, dob: true }))}
                error={errors.dob}
              />

              <VoiceInput label={`${L('वय', 'उम्र', 'Age')} *`} value={age} onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 3))} onBlur={() => setTouched((x) => ({ ...x, age: true }))} inputMode="numeric" maxLength={3} placeholder="28" error={errors.age} />
            </div>

            <div className="section-head" style={{ margin: '8px 0 4px' }}>
              <span className="section-title">{L('ओळखपत्र तपशील', 'पहचान पत्र विवरण', 'Identity Details')}</span>
            </div>

            <div className="grid-2">
              <VoiceInput label={L('आधार क्रमांक (१२ अंकी) *', 'आधार नंबर (12 अंक) *', 'Aadhaar Number (12 digits) *')} value={aadhaar} onChange={(v) => setAadhaar(v.replace(/\D/g, '').slice(0, 12))} onBlur={() => setTouched((x) => ({ ...x, aadhaar: true }))} inputMode="numeric" maxLength={12} placeholder="123456789012" error={errors.aadhaar} />
              <VoiceInput label={L('आभा कार्ड क्रमांक (१४ अंकी)', 'ABHA कार्ड नंबर (14 अंक)', 'ABHA Card Number (14 digits)')} value={abha} onChange={(v) => setAbha(v.replace(/\D/g, '').slice(0, 14))} onBlur={() => setTouched((x) => ({ ...x, abha: true }))} inputMode="numeric" maxLength={14} placeholder="91123456789012" error={errors.abha} />
            </div>

            <div className="section-head" style={{ margin: '8px 0 4px' }}>
              <span className="section-title">{L('संपर्क व श्रेणी', 'संपर्क व श्रेणी', 'Contact & Category')}</span>
            </div>

            <div className="grid-2">
              <VoiceInput label={`${t('mobile')} *`} value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setTouched((x) => ({ ...x, mobile: true }))} inputMode="numeric" maxLength={10} placeholder={t('mobileHint')} error={errors.mobile} />
              <div className="field-wrap">
                <FieldLabel label={L('आरोग्य गट', 'स्वास्थ्य श्रेणी', 'Health Category')} />
                <div className="field-box has-value">
                  <select className="field-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="सर्वसाधारण">{L('सर्वसाधारण', 'सामान्य', 'General')}</option>
                    <option value="गर्भवती महिला">{L('गर्भवती महिला', 'गर्भवती महिला', 'Pregnant Woman')}</option>
                    <option value="स्तनदा माता">{L('स्तनदा माता', 'स्तनपान कराने वाली माँ', 'Lactating Mother')}</option>
                    <option value="बालक (०-५ वर्षे)">{L('बालक (०-५ वर्षे)', 'बच्चा (0-5 वर्ष)', 'Child (0-5 Yr)')}</option>
                    <option value="ज्येष्ठ नागरिक">{L('ज्येष्ठ नागरिक', 'वरिष्ठ नागरिक', 'Senior Citizen')}</option>
                  </select>
                </div>
              </div>
            </div>

            <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={L('उदा. सेवाग्राम', 'जैसे: सेवाग्राम', 'e.g. Sevagram')} error={errors.village} />
          </div>
          <button type="submit" className="primary-btn">{t('save')}</button>
        </form>
      ) : (
        <div className="stack-12">
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            placeholder={L('नाव, आधार, आभा, मोबाईल किंवा गाव शोधा...', 'नाम, आधार, ABHA, मोबाइल या गांव खोजें...', 'Search name, Aadhaar, ABHA, mobile, village...')}
            activeFilter={catFilter}
            onFilterChange={setCatFilter}
            accentColor="#1A9E5C"
            filters={[
              { id: 'All', label: t('all') },
              { id: 'सर्वसाधारण', label: L('सर्वसाधारण', 'सामान्य', 'General') },
              { id: 'गर्भवती महिला', label: L('गर्भवती', 'गर्भवती', 'Pregnant') },
              { id: 'स्तनदा माता', label: L('स्तनदा माता', 'स्तनपान', 'Lactating') },
              { id: 'बालक (०-५ वर्षे)', label: L('बालक', 'बच्चा', 'Child') },
              { id: 'ज्येष्ठ नागरिक', label: L('ज्येष्ठ', 'वरिष्ठ', 'Senior') },
            ]}
          />
          {(() => {
            const list = beneficiaries.filter((b) => {
              const matchCat = catFilter === 'All' || b.category === catFilter;
              const q = query.trim().toLowerCase();
              const matchQ =
                !q ||
                b.headName.toLowerCase().includes(q) ||
                b.village.toLowerCase().includes(q) ||
                b.mobile.includes(q) ||
                (b.aadhaar || '').includes(q) ||
                (b.abha || '').includes(q);
              return matchCat && matchQ;
            });
            return list.length === 0 ? (
              <div className="form-card" style={{ textAlign: 'center', color: 'var(--muted)', padding: 28 }}>
                {L('कोणतेही लाभार्थी सापडले नाहीत.', 'कोई लाभार्थी नहीं मिला।', 'No matching beneficiaries found.')}
              </div>
            ) : (
              list.map((b) => (
                <div key={b.id} className="form-card" style={{ padding: 15 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <strong>{b.headName}</strong>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green-dark)', background: 'var(--green-light)', padding: '3px 9px', borderRadius: 999 }}>
                      {b.category}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                    {b.gender}, {b.age} {L('वर्षे', 'वर्ष', 'yrs')} • {b.village} • {b.mobile}
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8, fontSize: 12, color: 'var(--text)' }}>
                    {b.dob && (
                      <span><strong>{L('जन्म तारीख', 'जन्म तिथि', 'DOB')}:</strong> {b.dob}</span>
                    )}
                    {b.aadhaar && (
                      <span><strong>{L('आधार', 'आधार', 'Aadhaar')}:</strong> {b.aadhaar}</span>
                    )}
                    {b.abha && (
                      <span><strong>{L('आभा', 'ABHA', 'ABHA')}:</strong> {b.abha}</span>
                    )}
                  </div>
                </div>
              ))
            );
          })()}
        </div>
      )}
    </div>
  );
}
