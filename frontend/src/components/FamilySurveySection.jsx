import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Heart,
  Home,
  Plus,
  Printer,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import CustomSelect from './CustomSelect';
import SearchFilterBar from './SearchFilterBar';
import VoiceInput from './VoiceInput';
import { isBplCardColor } from '../pages/BplListPage';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateAbha,
  validateAge,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

function summarizeFamilyMembers(members = []) {
  let male = 0;
  let female = 0;
  let below6 = 0;
  let above6 = 0;
  let senior = 0;

  members.forEach((m) => {
    const ageNum = parseInt(m.age, 10) || 0;
    if (m.gender === 'पुरुष') male += 1;
    else if (m.gender === 'स्त्री') female += 1;

    if (ageNum < 6) below6 += 1;
    else if (ageNum < 18) above6 += 1;

    if (ageNum >= 60) senior += 1;
  });

  return {
    total: members.length,
    male,
    female,
    below6,
    above6,
    senior,
  };
}

export default function FamilySurveySection() {
  const { lang, t, familySurveys, setFamilySurveys, addBplRecord } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [targetFamilyId, setTargetFamilyId] = useState(null);

  // Family Header
  const [headName, setHeadName] = useState('');
  const [headAge, setHeadAge] = useState('');
  const [headAadhaar, setHeadAadhaar] = useState('');
  const [headAbha, setHeadAbha] = useState('');
  const [familyIncome, setFamilyIncome] = useState('');
  const [rationCardNo, setRationCardNo] = useState('');
  const [rationCardColor, setRationCardColor] = useState('केशरी (APL / Orange)');
  const [houseAddress, setHouseAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [draftMembers, setDraftMembers] = useState([]);

  // Current Member Draft
  const [mName, setMName] = useState('');
  const [mAge, setMAge] = useState('');
  const [mGender, setMGender] = useState('पुरुष');
  const [mAadhaar, setMAadhaar] = useState('');
  const [mAbha, setMAbha] = useState('');
  const [mEdu, setMEdu] = useState('माध्यमिक (SSC)');
  const [mMarital, setMMarital] = useState('विवाहित');
  const [touched, setTouched] = useState({});
  const [formErr, setFormErr] = useState('');

  const errors = {
    headName: touched.headName && !targetFamilyId ? validateName(headName, lang) : '',
    headAge: touched.headAge && !targetFamilyId ? validateAge(headAge, lang, { min: 18, max: 115, required: true }) : '',
    headAadhaar: touched.headAadhaar && !targetFamilyId ? validateAadhaar(headAadhaar, lang, true) : '',
    headAbha: touched.headAbha && !targetFamilyId && headAbha ? validateAbha(headAbha, lang, false) : '',
    houseAddress: touched.houseAddress && !targetFamilyId ? validateRequiredText(houseAddress, lang, 2) : '',
    mobile: touched.mobile && mobile ? validateMobile(mobile, lang, false) : '',
    mName: touched.mName ? validateName(mName, lang) : '',
    mAge: touched.mAge ? validateAge(mAge, lang, { min: 0, max: 115, required: true }) : '',
    mAadhaar: touched.mAadhaar ? validateAadhaar(mAadhaar, lang, true) : '',
    mAbha: touched.mAbha && mAbha ? validateAbha(mAbha, lang, false) : '',
  };

  const resetMemberDraft = () => {
    setMName('');
    setMAge('');
    setMAadhaar('');
    setMAbha('');
    setTouched((prev) => ({ ...prev, mName: false, mAge: false, mAadhaar: false, mAbha: false }));
  };

  const validateCurrentMember = () =>
    validateName(mName, lang) ||
    validateAge(mAge, lang, { min: 0, max: 115, required: true }) ||
    validateAadhaar(mAadhaar, lang, true) ||
    (mAbha ? validateAbha(mAbha, lang, false) : '');

  const buildMemberObj = () => ({
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: mName.trim(),
    age: mAge.trim(),
    gender: mGender,
    aadhaar: mAadhaar.trim(),
    abha: mAbha.trim() || '-',
    education: mEdu,
    maritalStatus: mMarital,
  });

  const handleAddMemberToDraft = () => {
    setTouched((x) => ({ ...x, mName: true, mAge: true, mAadhaar: true, mAbha: true }));
    const err = validateCurrentMember();
    if (err) {
      setFormErr(err);
      return;
    }
    setFormErr('');
    setDraftMembers((prev) => [...prev, buildMemberObj()]);
    resetMemberDraft();
  };

  const closeAddModal = () => {
    setTargetFamilyId(null);
    setHeadName('');
    setHeadAge('');
    setHeadAadhaar('');
    setHeadAbha('');
    setFamilyIncome('');
    setRationCardNo('');
    setRationCardColor('केशरी (APL / Orange)');
    setHouseAddress('');
    setMobile('');
    setDraftMembers([]);
    resetMemberDraft();
    setTouched({});
    setFormErr('');
    setOpenAdd(false);
  };

  const openNewFamilyModal = () => {
    closeAddModal();
    setOpenAdd(true);
  };

  const openAddMemberToExisting = (family) => {
    setTargetFamilyId(family.id);
    setHeadName(family.headName);
    setHouseAddress(family.address);
    setMobile(family.mobile || '');
    setDraftMembers([]);
    resetMemberDraft();
    setTouched({});
    setFormErr('');
    setOpenAdd(true);
  };

  const handleSaveFamily = (e) => {
    e.preventDefault();
    if (!targetFamilyId) {
      setTouched((x) => ({
        ...x,
        headName: true,
        headAge: true,
        headAadhaar: true,
        headAbha: true,
        houseAddress: true,
        mobile: true,
      }));
      const hdrErr =
        validateName(headName, lang) ||
        validateAge(headAge, lang, { min: 18, max: 115, required: true }) ||
        validateAadhaar(headAadhaar, lang, true) ||
        (headAbha ? validateAbha(headAbha, lang, false) : '') ||
        validateRequiredText(houseAddress, lang, 2) ||
        (mobile ? validateMobile(mobile, lang, false) : '');
      if (hdrErr) {
        setFormErr(hdrErr);
        return;
      }
    }

    let finalMembers = [...draftMembers];
    const hasPendingMemberInputs = mName.trim() || mAge.trim() || mAadhaar.trim();
    if (hasPendingMemberInputs || finalMembers.length === 0) {
      setTouched((x) => ({ ...x, mName: true, mAge: true, mAadhaar: true, mAbha: true }));
      const memErr = validateCurrentMember();
      if (memErr) {
        setFormErr(memErr);
        return;
      }
      finalMembers.push(buildMemberObj());
    }
    setFormErr('');

    if (targetFamilyId) {
      setFamilySurveys((prev) =>
        prev.map((f) =>
          f.id === targetFamilyId ? { ...f, members: [...(f.members || []), ...finalMembers] } : f
        )
      );
      setExpandedId(targetFamilyId);
    } else {
      const id = `fam-${Date.now()}`;
      setFamilySurveys((prev) => [
        {
          id,
          headName: headName.trim(),
          headAge: headAge.trim(),
          headAadhaar: headAadhaar.trim(),
          headAbha: headAbha.trim() || '-',
          income: familyIncome.trim() || '-',
          rationCardNo: rationCardNo.trim() || '-',
          rationCardColor,
          address: houseAddress.trim(),
          mobile: mobile.trim(),
          members: finalMembers,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      setExpandedId(id);
      if (isBplCardColor(rationCardColor)) {
        addBplRecord({
          name: headName.trim(),
          rationCardNo: rationCardNo.trim() || '-',
          cardColor: rationCardColor,
          aadhaar: headAadhaar.trim() || '-',
          mobile: mobile.trim() || '-',
          address: houseAddress.trim(),
          source: L('कुटुंब सर्वेक्षण', 'परिवार सर्वेक्षण', 'Family Survey'),
        });
      }
    }
    closeAddModal();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return familySurveys.filter((f) => {
      if (!q) return true;
      return (
        f.headName.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        (f.members || []).some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            (m.aadhaar || '').includes(q) ||
            (m.abha || '').includes(q)
        )
      );
    });
  }, [familySurveys, query]);

  const overall = useMemo(() => {
    const allMembers = familySurveys.flatMap((f) => f.members || []);
    return summarizeFamilyMembers(allMembers);
  }, [familySurveys]);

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
          onClick={openNewFamilyModal}
        >
          <Plus size={16} /> {L('कुटुंब व सदस्य जोडा', 'परिवार व सदस्य जोड़ें', 'Add Family & Members')}
        </button>
      </div>

      {/* Overall Demographics KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: 8 }}>
        <div className="form-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700 }}>{L('एकूण कुटुंबे', 'कुल परिवार', 'Families')}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#7B2FBE' }}>{familySurveys.length}</div>
        </div>
        <div className="form-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700 }}>{L('एकूण सदस्य', 'कुल सदस्य', 'Members')}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#1565C0' }}>{overall.total}</div>
        </div>
        <div className="form-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700 }}>{L('पुरुष / स्त्री', 'पुरुष / महिला', 'Male / Female')}</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#00897B' }}>{overall.male} / {overall.female}</div>
        </div>
        <div className="form-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700 }}>{L('६ वर्षांखालील / ६+ मुले', '<6y / >6y Child', '<6y / >6y Child')}</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#FF6B2B' }}>{overall.below6} / {overall.above6}</div>
        </div>
        <div className="form-card" style={{ padding: 10 }}>
          <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700 }}>{L('ज्येष्ठ नागरिक (६०+)', 'वरिष्ठ नागरिक', 'Seniors (60+)')}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#0D7A45' }}>{overall.senior}</div>
        </div>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('कुटुंब प्रमुख, सदस्य, आधार, आभा किंवा पत्ता शोधा...', 'मुखिया, सदस्य, आधार या पता खोजें...', 'Search family head, member, Aadhaar, ABHA...')}
        activeFilter="All"
        onFilterChange={() => {}}
        accentColor="#7B2FBE"
        filters={[]}
      />

      {/* Family List */}
      {filtered.length === 0 ? (
        <div className="form-card" style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
          {L('अद्याप कुटुंब सर्वेक्षण नोंद नाही.', 'अभी कोई परिवार सर्वेक्षण रिकॉर्ड नहीं है।', 'No family survey records yet.')}
        </div>
      ) : (
        <div className="stack-12">
          {filtered.map((f, idx) => {
            const stats = summarizeFamilyMembers(f.members || []);
            const isOpen = expandedId === f.id;
            return (
              <div key={f.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #7B2FBE' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                      {L('कुटुंब क्र.', 'परिवार नं.', 'Family #')}{idx + 1} • {f.address}
                    </div>
                    <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 2 }}>
                      {f.headName} {f.headAge ? `(${f.headAge} ${L('वर्षे', 'वर्ष', 'yrs')})` : ''}
                    </div>
                    {(f.headAadhaar || f.rationCardNo || f.income) && (
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {f.headAadhaar && <span><strong>{L('आधार', 'आधार', 'Aadhaar')}:</strong> {f.headAadhaar}</span>}
                        {f.headAbha && f.headAbha !== '-' && <span><strong>ABHA:</strong> {f.headAbha}</span>}
                        {f.income && f.income !== '-' && <span><strong>{L('उत्पन्न', 'आय', 'Income')}:</strong> ₹{f.income}</span>}
                        {f.rationCardNo && f.rationCardNo !== '-' && (
                          <span><strong>{L('रेशन कार्ड', 'राशन कार्ड', 'Ration Card')}:</strong> {f.rationCardNo} ({f.rationCardColor || '-'})</span>
                        )}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, fontSize: 11, fontWeight: 700 }}>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F3E8FF', color: '#7B2FBE' }}>
                        {L('सदस्य', 'सदस्य', 'Members')}: {stats.total}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#E0F2F1', color: '#00695C' }}>
                        {L('पुरुष', 'पुरुष', 'M')}: {stats.male} • {L('स्त्री', 'महिला', 'F')}: {stats.female}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#FFF3E0', color: '#E65100' }}>
                        {L('<६ वर्षे', '<6 वर्ष', '<6y')}: {stats.below6} • {L('६+ वर्षे', '6+ वर्ष', '6+y')}: {stats.above6}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>
                        {L('ज्येष्ठ (६०+)', 'वरिष्ठ', 'Senior')}: {stats.senior}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFamilySurveys((prev) => prev.filter((x) => x.id !== f.id))}
                    style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ fontSize: 12, borderColor: '#7B2FBE', color: '#7B2FBE' }}
                    onClick={() => openAddMemberToExisting(f)}
                  >
                    <Plus size={13} /> {L('सदस्य जोडा', 'सदस्य जोड़ें', 'Add Member')}
                  </button>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ fontSize: 12 }}
                    onClick={() => setExpandedId(isOpen ? null : f.id)}
                  >
                    <Users size={13} /> {L('सदस्य तपशील', 'सदस्य विवरण', 'Member Details')} ({stats.total})
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>

                {isOpen && (f.members || []).length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {f.members.map((m, mi) => (
                      <div key={m.id} style={{ padding: '10px 12px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)', fontSize: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                          <span>{mi + 1}. {m.name} ({m.age} {L('वर्षे', 'वर्ष', 'yrs')}, {m.gender})</span>
                          <span style={{ color: '#7B2FBE' }}>{m.maritalStatus}</span>
                        </div>
                        <div style={{ color: 'var(--muted)', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <span><strong>{L('आधार', 'आधार', 'Aadhaar')}:</strong> {m.aadhaar}</span>
                          <span><strong>ABHA:</strong> {m.abha}</span>
                          <span><strong>{L('शिक्षण', 'शिक्षा', 'Education')}:</strong> {m.education}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Family & Member Modal */}
      {openAdd && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 640, maxHeight: '88vh' }} onSubmit={handleSaveFamily} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {targetFamilyId
                  ? `${L('सदस्य जोडा', 'सदस्य जोड़ें', 'Add Member')} — ${headName}`
                  : L('कुटुंब व सदस्य नोंदणी', 'परिवार व सदस्य पंजीकरण', 'Family & Member Survey')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>

            <div className="stack-12" style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4, paddingBottom: 12 }}>
              {!targetFamilyId && (
                <>
                  <div className="grid-2">
                    <VoiceInput
                      label={L('कुटुंब प्रमुखाचे नाव *', 'मुखिया का नाम *', 'Head of Family Name *')}
                      value={headName}
                      onChange={setHeadName}
                      onBlur={() => setTouched((x) => ({ ...x, headName: true }))}
                      placeholder={t('fullNameHint')}
                      error={errors.headName}
                    />
                    <VoiceInput
                      label={`${L('वय', 'उम्र', 'Age')} *`}
                      value={headAge}
                      onChange={(v) => setHeadAge(v.replace(/\D/g, '').slice(0, 3))}
                      onBlur={() => setTouched((x) => ({ ...x, headAge: true }))}
                      inputMode="numeric"
                      placeholder="42"
                      error={errors.headAge}
                    />
                  </div>
                  <div className="grid-2">
                    <VoiceInput
                      label={L('आधार क्रमांक *', 'आधार नंबर *', 'Aadhaar Number *')}
                      value={headAadhaar}
                      onChange={(v) => setHeadAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                      onBlur={() => setTouched((x) => ({ ...x, headAadhaar: true }))}
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="123456789012"
                      error={errors.headAadhaar}
                    />
                    <VoiceInput
                      label={L('आभा (ABHA) क्रमांक', 'आभा (ABHA) नंबर', 'ABHA Number')}
                      value={headAbha}
                      onChange={(v) => setHeadAbha(v.replace(/\D/g, '').slice(0, 14))}
                      onBlur={() => setTouched((x) => ({ ...x, headAbha: true }))}
                      inputMode="numeric"
                      maxLength={14}
                      placeholder="91123456789012"
                      error={errors.headAbha}
                    />
                  </div>
                  <div className="grid-2">
                    <VoiceInput
                      label={L('वार्षिक कौटुंबिक उत्पन्न (₹)', 'वार्षिक पारिवारिक आय (₹)', 'Annual Family Income (₹)')}
                      value={familyIncome}
                      onChange={(v) => setFamilyIncome(v.replace(/\D/g, '').slice(0, 8))}
                      inputMode="numeric"
                      placeholder="120000"
                    />
                    <VoiceInput
                      label={L('रेशन कार्ड क्रमांक', 'राशन कार्ड नंबर', 'Ration Card Number')}
                      value={rationCardNo}
                      onChange={setRationCardNo}
                      placeholder="RC-XXXX"
                    />
                  </div>
                  <div className="grid-2">
                    <CustomSelect
                      label={L('रेशन कार्ड रंग', 'राशन कार्ड रंग', 'Ration Card Color')}
                      value={rationCardColor}
                      onChange={setRationCardColor}
                      options={[
                        { value: 'केशरी (APL / Orange)', label: L('केशरी (APL / Orange)', 'केसरिया (APL / Orange)', 'Orange (APL)') },
                        { value: 'पिवळे (BPL / Yellow)', label: L('पिवळे (BPL / Yellow)', 'पीला (BPL / Yellow)', 'Yellow (BPL)') },
                        { value: 'पांढरे (White)', label: L('पांढरे (White)', 'सफेद (White)', 'White') },
                        { value: 'अंत्योदय (AAY)', label: L('अंत्योदय (AAY)', 'अंत्योदय (AAY)', 'Antyodaya (AAY)') },
                        { value: 'नाही (No Card)', label: L('कार्ड नाही', 'कार्ड नहीं', 'No Card') },
                      ]}
                    />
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
                  </div>
                  <VoiceInput
                    label={L('घर क्र. / पत्ता *', 'घर नं. / पता *', 'House No. / Address *')}
                    value={houseAddress}
                    onChange={setHouseAddress}
                    onBlur={() => setTouched((x) => ({ ...x, houseAddress: true }))}
                    placeholder={t('villageHint')}
                    error={errors.houseAddress}
                  />
                </>
              )}

              {draftMembers.length > 0 && (
                <div style={{ padding: 10, borderRadius: 10, background: '#F3E8FF', border: '1px solid #D8B4FE', fontSize: 12 }}>
                  <strong style={{ color: '#6B21A8' }}>
                    {L(`तयार सदस्य यादी (${draftMembers.length}):`, `जोड़े गए सदस्य (${draftMembers.length}):`, `Added Members (${draftMembers.length}):`)}
                  </strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    {draftMembers.map((dm) => (
                      <span key={dm.id} style={{ padding: '2px 8px', borderRadius: 999, background: '#fff', color: '#6B21A8', fontWeight: 700 }}>
                        {dm.name} ({dm.age}y)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ paddingTop: 6, borderTop: '1px dashed var(--border)', fontSize: 12.5, fontWeight: 800, color: '#7B2FBE', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Home size={14} /> {L('सदस्याची माहिती भरा', 'सदस्य का विवरण भरें', 'Member Details')}
              </div>

              <VoiceInput
                label={L('सदस्याचे नाव *', 'सदस्य का नाम *', 'Member Name *')}
                value={mName}
                onChange={setMName}
                onBlur={() => setTouched((x) => ({ ...x, mName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.mName}
              />

              <div className="grid-2">
                <VoiceInput
                  label={`${L('वय', 'उम्र', 'Age')} *`}
                  value={mAge}
                  onChange={(v) => setMAge(v.replace(/\D/g, '').slice(0, 3))}
                  onBlur={() => setTouched((x) => ({ ...x, mAge: true }))}
                  inputMode="numeric"
                  placeholder="28"
                  error={errors.mAge}
                />
                <CustomSelect
                  label={L('लिंग *', 'लिंग *', 'Gender *')}
                  value={mGender}
                  onChange={setMGender}
                  options={[
                    { value: 'पुरुष', label: L('पुरुष', 'पुरुष', 'Male') },
                    { value: 'स्त्री', label: L('स्त्री', 'महिला', 'Female') },
                    { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                  ]}
                  icon={User}
                />
              </div>

              <div className="grid-2">
                <VoiceInput
                  label={L('आधार क्रमांक *', 'आधार नंबर *', 'Aadhaar Number *')}
                  value={mAadhaar}
                  onChange={(v) => setMAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                  onBlur={() => setTouched((x) => ({ ...x, mAadhaar: true }))}
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="123456789012"
                  error={errors.mAadhaar}
                />
                <VoiceInput
                  label={L('आभा (ABHA) क्रमांक', 'ABHA नंबर', 'ABHA Number')}
                  value={mAbha}
                  onChange={(v) => setMAbha(v.replace(/\D/g, '').slice(0, 14))}
                  onBlur={() => setTouched((x) => ({ ...x, mAbha: true }))}
                  inputMode="numeric"
                  maxLength={14}
                  placeholder="14 digits"
                  error={errors.mAbha}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('शिक्षण', 'शिक्षा', 'Education')}
                  value={mEdu}
                  onChange={setMEdu}
                  options={[
                    'लागू नाही (बालक)',
                    'निरक्षर (Illiterate)',
                    'प्राथमिक (Primary)',
                    'माध्यमिक (SSC)',
                    'उच्च माध्यमिक (HSC)',
                    'पदवीधर / उच्च शिक्षण',
                  ]}
                  icon={GraduationCap}
                />
                <CustomSelect
                  label={L('वैवाहिक स्थिती', 'वैवाहिक स्थिति', 'Marital Status')}
                  value={mMarital}
                  onChange={setMMarital}
                  options={[
                    'अविवाहित',
                    'विवाहित',
                    'विधवा / विधुर',
                  ]}
                  icon={Heart}
                />
              </div>

              <button
                type="button"
                className="nav-pill-btn"
                style={{ alignSelf: 'flex-start', borderColor: '#7B2FBE', color: '#7B2FBE' }}
                onClick={handleAddMemberToDraft}
              >
                <Plus size={14} /> {L('आणखी एक सदस्य जोडा', 'एक और सदस्य जोड़ें', 'Add Another Member')}
              </button>

              {formErr && <p className="field-error">{formErr}</p>}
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
