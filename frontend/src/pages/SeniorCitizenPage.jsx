import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  ChevronDown,
  ChevronUp,
  HeartPulse,
  MessageCircle,
  Pill,
  Plus,
  Printer,
  Stethoscope,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateAge,
  validateDate,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

const SENIOR_MEDICINES = [
  'टॅब. पॅरासिटामॉल 500mg (Paracetamol)',
  'ORS पॅकेट्स (ORS)',
  'टॅब. डायसायक्लोमाइन (Dicyclomine)',
  'कॅल्शियम / व्हिटॅमिन-D (Calcium/Vit-D)',
  'आयर्न व फॉलिक ॲसिड (IFA)',
  'BP / शुगर नियमित औषध (NCD Refill)',
  'खोकला सिरप (Cough Syrup)',
  'वेदनाशामक मलम / गोळी (Pain Relief)',
  'PHC / CHO कडे संदर्भित (Referred)',
  'काहीही नाही (तपासणी सामान्य)',
];

function addDaysISO(dateStr, days) {
  const d = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(d.getTime())) return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function SeniorCitizenPage() {
  const { lang, t, seniorCitizens, setSeniorCitizens } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const today = new Date().toISOString().slice(0, 10);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  // Add Senior Citizen modal
  const [openAddSenior, setOpenAddSenior] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('पुरुष');
  const [mobile, setMobile] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [village, setVillage] = useState('');
  const [visitDate, setVisitDate] = useState(today);
  const [healthReason, setHealthReason] = useState('');
  const [conditions, setConditions] = useState('सामान्य');
  const [touched, setTouched] = useState({});

  // Weekly Checkup & Medicine modal
  const [checkupTarget, setCheckupTarget] = useState(null);
  const [cDate, setCDate] = useState(today);
  const [cBp, setCBp] = useState('');
  const [cSugar, setCSugar] = useState('');
  const [cIssue, setCIssue] = useState('');
  const [cMedicine, setCMedicine] = useState(SENIOR_MEDICINES[0]);
  const [cQty, setCQty] = useState('');
  const [cReferred, setCReferred] = useState('नाही');
  const [cTouched, setCTouched] = useState({});

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    age: touched.age ? validateAge(age, lang, { min: 60, max: 115, required: true }) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, true) : '',
    aadhaar: touched.aadhaar && aadhaar ? validateAadhaar(aadhaar, lang, false) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    visitDate: touched.visitDate ? validateDate(visitDate, lang, { allowFuture: false, required: true }) : '',
    healthReason: touched.healthReason ? validateRequiredText(healthReason, lang, 2) : '',
  };

  const cErrors = {
    date: cTouched.date ? validateDate(cDate, lang, { allowFuture: false, required: true }) : '',
    issue: cTouched.issue ? validateRequiredText(cIssue, lang, 2) : '',
  };

  const handleAddSenior = (e) => {
    e.preventDefault();
    setTouched({ name: true, age: true, mobile: true, aadhaar: true, village: true, visitDate: true, healthReason: true });
    if (
      validateName(name, lang) ||
      validateAge(age, lang, { min: 60, max: 115, required: true }) ||
      validateMobile(mobile, lang, true) ||
      (aadhaar ? validateAadhaar(aadhaar, lang, false) : '') ||
      validateRequiredText(village, lang, 2) ||
      validateDate(visitDate, lang, { allowFuture: false, required: true }) ||
      validateRequiredText(healthReason, lang, 2)
    ) {
      return;
    }

    const newEntry = {
      id: `sr-${Date.now()}`,
      name: name.trim(),
      age: age.trim(),
      gender,
      mobile: mobile.trim(),
      aadhaar: aadhaar.trim(),
      village: village.trim(),
      conditions,
      lastCheckupDate: visitDate,
      nextCheckupDate: addDaysISO(visitDate, 7),
      lastIssue: healthReason.trim(),
      checkups: [],
    };
    setSeniorCitizens((prev) => [newEntry, ...prev]);
    closeAddSenior();
  };

  const closeAddSenior = () => {
    setName(''); setAge(''); setMobile(''); setAadhaar(''); setVillage(''); setHealthReason(''); setVisitDate(today);
    setTouched({});
    setOpenAddSenior(false);
  };

  const openWeeklyCheckup = (senior) => {
    setCheckupTarget(senior);
    setCDate(today);
    setCBp('');
    setCSugar('');
    setCIssue('');
    setCMedicine(SENIOR_MEDICINES[0]);
    setCQty('');
    setCReferred('नाही');
    setCTouched({});
  };

  const handleSaveCheckup = (e) => {
    e.preventDefault();
    setCTouched({ date: true, issue: true });
    if (
      validateDate(cDate, lang, { allowFuture: false, required: true }) ||
      validateRequiredText(cIssue, lang, 2)
    ) {
      return;
    }

    const nextDate = addDaysISO(cDate, 7);
    const checkupEntry = {
      id: `chk-${Date.now()}`,
      date: cDate,
      bp: cBp.trim() || '-',
      sugar: cSugar.trim() || '-',
      issue: cIssue.trim(),
      medicine: cMedicine,
      qty: cQty.trim() || '-',
      referred: cReferred,
      nextDate,
    };

    setSeniorCitizens((prev) =>
      prev.map((s) =>
        s.id === checkupTarget.id
          ? {
              ...s,
              lastCheckupDate: cDate,
              nextCheckupDate: nextDate,
              lastIssue: cIssue.trim(),
              lastMedicine: cMedicine,
              checkups: [checkupEntry, ...(s.checkups || [])],
            }
          : s
      )
    );
    setExpandedId(checkupTarget.id);
    setCheckupTarget(null);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return seniorCitizens.filter((s) => {
      const isDue = !s.nextCheckupDate || s.nextCheckupDate <= today;
      const isReferred = (s.checkups || [])[0]?.referred === 'होय';
      if (filter === 'Due' && !isDue) return false;
      if (filter === 'Checked' && isDue) return false;
      if (filter === 'Referred' && !isReferred) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.village.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        (s.lastIssue || '').toLowerCase().includes(q) ||
        (s.lastMedicine || '').toLowerCase().includes(q)
      );
    });
  }, [seniorCitizens, filter, query, today]);

  const dueCount = seniorCitizens.filter((s) => !s.nextCheckupDate || s.nextCheckupDate <= today).length;
  const totalCheckups = seniorCitizens.reduce((sum, s) => sum + (s.checkups?.length || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Stethoscope size={20} color="#0288D1" /> {t('navSeniorCare')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {L(
              'ज्येष्ठ नागरिकांची विचारपूस, साप्ताहिक आरोग्य तपासणी व आजारावर औषध पुरवठा नोंदवही',
              'वरिष्ठ नागरिकों का हालचाल, साप्ताहिक स्वास्थ्य जांच और दवा वितरण रजिस्टर',
              'Senior citizen health inquiry, weekly checkup & medicine distribution'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={t('navSeniorCare')}
            accentColor="#0288D1"
            summaryText={filtered
              .map(
                (s, i) =>
                  `${i + 1}. ${s.name} (${s.age}y, ${s.village}) - ${s.lastIssue || L('प्रलंबित', 'बाकी', 'Pending')} | Med: ${s.lastMedicine || '-'}`
              )
              .join('\n')}
          />
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#0288D1', color: '#fff', borderColor: '#0288D1' }}
            onClick={() => setOpenAddSenior(true)}
          >
            <Plus size={16} /> {L('ज्येष्ठ नागरिक जोडा', 'वरिष्ठ नागरिक जोड़ें', 'Add Senior Citizen')}
          </button>
        </div>
      </div>

      <BackButton />

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
        <div className="form-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('नोंदणीकृत ज्येष्ठ नागरिक', 'पंजीकृत वरिष्ठ नागरिक', 'Registered Seniors')}</div>
          <div style={{ fontSize: 19, fontWeight: 800, color: '#0288D1' }}>{seniorCitizens.length}</div>
        </div>
        <div className="form-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('या आठवड्यात तपासणी बाकी', 'इस सप्ताह जांच बाकी', 'Weekly Checkup Due')}</div>
          <div style={{ fontSize: 19, fontWeight: 800, color: '#E65100' }}>{dueCount}</div>
        </div>
        <div className="form-card" style={{ padding: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('एकूण साप्ताहिक तपासण्या', 'कुल साप्ताहिक जांच', 'Total Weekly Checkups')}</div>
          <div style={{ fontSize: 19, fontWeight: 800, color: '#0D7A45' }}>{totalCheckups}</div>
        </div>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('नाव, गाव, मोबाईल, आजार किंवा औषध शोधा...', 'नाम, गांव, मोबाइल, रोग या दवा खोजें...', 'Search name, village, issue, medicine...')}
        activeFilter={filter}
        onFilterChange={setFilter}
        accentColor="#0288D1"
        filters={[
          { id: 'All', label: `${t('all')} (${seniorCitizens.length})` },
          { id: 'Due', label: `${L('तपासणी बाकी', 'जांच बाकी', 'Checkup Due')} (${dueCount})` },
          { id: 'Checked', label: L('तपासणी पूर्ण', 'जांच पूर्ण', 'Checked') },
          { id: 'Referred', label: L('संदर्भित (PHC)', 'रेफर (PHC)', 'Referred') },
        ]}
      />

      {/* Senior Citizen Cards */}
      {filtered.length === 0 ? (
        <div className="form-card" style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
          {L('अद्याप ज्येष्ठ नागरिकांची नोंद नाही.', 'अभी कोई वरिष्ठ नागरिक पंजीकृत नहीं है।', 'No senior citizens registered yet.')}
        </div>
      ) : (
        <div className="stack-12">
          {filtered.map((s) => {
            const isDue = !s.nextCheckupDate || s.nextCheckupDate <= today;
            const isOpen = expandedId === s.id;
            const history = s.checkups || [];
            const waMsg = L(
              `नमस्कार ${s.name}! आशा दीदीकडून आपल्या साप्ताहिक आरोग्य तपासणीची आठवण. काही त्रास असल्यास कृपया कळवा.`,
              `नमस्ते ${s.name}! आशा दीदी की ओर से आपकी साप्ताहिक स्वास्थ्य जांच का रिमाइंडर।`,
              `Namaste ${s.name}! Weekly health checkup reminder from ASHA Didi. Please let us know if you need any medicines.`
            );
            return (
              <div key={s.id} className="form-card" style={{ padding: 15, borderLeft: `4px solid ${isDue ? '#E65100' : '#0288D1'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15.5 }}>{s.name}</strong>
                      <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 600 }}>
                        ({s.age} {L('वर्षे', 'वर्ष', 'yrs')}, {s.gender})
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: isDue ? '#FFF3E0' : '#E8F8F0', color: isDue ? '#E65100' : '#0D7A45' }}>
                        {isDue ? L('साप्ताहिक तपासणी बाकी', 'साप्ताहिक जांच बाकी', 'Checkup Due') : L('तपासणी पूर्ण', 'जांच पूर्ण', 'Up to Date')}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>
                      {s.village} • {s.mobile} • {L('स्थिती', 'स्थिति', 'Condition')}: {s.conditions}
                    </div>
                    <div style={{ fontSize: 12, color: '#0288D1', fontWeight: 700, marginTop: 4 }}>
                      {L('पुढील साप्ताहिक तपासणी', 'अगली साप्ताहिक जांच', 'Next Weekly Checkup')}: {s.nextCheckupDate || today}
                      {s.lastIssue ? ` • ${L('तक्रार', 'समस्या', 'Issue')}: ${s.lastIssue}` : ''}
                      {s.lastMedicine ? ` • ${L('औषध', 'दवा', 'Med')}: ${s.lastMedicine}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeniorCitizens((prev) => prev.filter((x) => x.id !== s.id))}
                    style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ background: '#0288D1', color: '#fff', borderColor: '#0288D1', fontSize: 12 }}
                    onClick={() => openWeeklyCheckup(s)}
                  >
                    <Stethoscope size={14} /> {L('साप्ताहिक तपासणी व औषध', 'साप्ताहिक जांच व दवा', 'Weekly Checkup & Medicine')}
                  </button>
                  <a
                    href={`https://wa.me/91${s.mobile}?text=${encodeURIComponent(waMsg)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="nav-pill-btn"
                    style={{ fontSize: 12, textDecoration: 'none', borderColor: '#1A9E5C', color: '#1A9E5C' }}
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                  {history.length > 0 && (
                    <button
                      type="button"
                      className="nav-pill-btn"
                      style={{ fontSize: 12 }}
                      onClick={() => setExpandedId(isOpen ? null : s.id)}
                    >
                      <Calendar size={14} /> {L('तपासणी इतिहास', 'जांच इतिहास', 'History')} ({history.length})
                      {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  )}
                </div>

                {isOpen && history.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {history.map((h) => (
                      <div key={h.id} style={{ padding: '8px 12px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)', fontSize: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                          <span>{h.date} • {h.issue}</span>
                          <span style={{ color: '#0288D1' }}>BP: {h.bp} • Sugar: {h.sugar}</span>
                        </div>
                        <div style={{ color: 'var(--muted)', marginTop: 3 }}>
                          <strong>{L('दिलेले औषध', 'दी गई दवा', 'Medicine')}:</strong> {h.medicine} ({h.qty})
                          {h.referred === 'होय' ? ` • ${L('PHC संदर्भित', 'PHC रेफर', 'Referred to PHC')}` : ''}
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

      {/* Add Senior Citizen Modal */}
      {openAddSenior && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddSenior(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 520 }} onSubmit={handleAddSenior} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('ज्येष्ठ नागरिक नोंदणी (६०+ वर्षे)', 'वरिष्ठ नागरिक पंजीकरण (60+ वर्ष)', 'Register Senior Citizen (60+ yrs)')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddSenior}><X size={18} /></button>
            </div>
            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput label={L('संपूर्ण नाव *', 'पूरा नाम *', 'Full Name *')} value={name} onChange={setName} onBlur={() => setTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} error={errors.name} />
              <div className="grid-2">
                <VoiceInput label={L('वय (६०+ वर्षे) *', 'उम्र (60+ वर्ष) *', 'Age (60+ yrs) *')} value={age} onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 3))} onBlur={() => setTouched((x) => ({ ...x, age: true }))} inputMode="numeric" placeholder="65" error={errors.age} />
                <CustomSelect
                  label={L('लिंग', 'लिंग', 'Gender')}
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'पुरुष', label: L('पुरुष', 'पुरुष', 'Male') },
                    { value: 'स्त्री', label: L('स्त्री', 'महिला', 'Female') },
                    { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                  ]}
                  icon={User}
                />
              </div>
              <div className="grid-2">
                <VoiceInput label={`${t('mobile')} *`} value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setTouched((x) => ({ ...x, mobile: true }))} inputMode="numeric" maxLength={10} placeholder="9876543210" error={errors.mobile} />
                <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={errors.village} />
              </div>
              <div className="grid-2">
                <DatePickerField
                  label={L('भेटीची तारीख *', 'भेंट की तिथि *', 'Visit Date *')}
                  value={visitDate}
                  onChange={setVisitDate}
                  onBlur={() => setTouched((x) => ({ ...x, visitDate: true }))}
                  error={errors.visitDate}
                />
                <VoiceInput
                  label={L('आधार क्रमांक', 'आधार नंबर', 'Aadhaar No.')}
                  value={aadhaar}
                  onChange={(v) => setAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                  onBlur={() => setTouched((x) => ({ ...x, aadhaar: true }))}
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="123456789012"
                  error={errors.aadhaar}
                />
              </div>
              <VoiceInput
                label={L('आरोग्य समस्येचे कारण *', 'स्वास्थ्य समस्या का कारण *', 'Reason of Health Problem *')}
                value={healthReason}
                onChange={setHealthReason}
                onBlur={() => setTouched((x) => ({ ...x, healthReason: true }))}
                placeholder={L('उदा. गुडघेदुखी, BP, थकवा, खोकला', 'जैसे: जोड़ों का दर्द, BP, खांसी', 'e.g. Knee pain, BP, weakness, cough')}
                error={errors.healthReason}
              />
              <CustomSelect
                label={L('पूर्वीचा आजार / स्थिती', 'पूर्व रोग / स्थिति', 'Existing Condition')}
                value={conditions}
                onChange={setConditions}
                options={[
                  'सामान्य',
                  'रक्तदाब (BP)',
                  'मधुमेह (Diabetes)',
                  'BP + मधुमेह',
                  'सांधेदुखी / गुडघेदुखी',
                  'दमा / श्वसन विकार',
                ]}
                icon={HeartPulse}
              />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#0288D1' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {/* Weekly Checkup & Medicine Modal */}
      {checkupTarget && (
        <div className="modal-backdrop">
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 520 }} onSubmit={handleSaveCheckup} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('साप्ताहिक तपासणी व औषध नोंद', 'साप्ताहिक जांच व दवा वितरण', 'Weekly Checkup & Medicine')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setCheckupTarget(null)}><X size={18} /></button>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0288D1', marginBottom: 10 }}>
              {checkupTarget.name} ({checkupTarget.age} {L('वर्षे', 'वर्ष', 'yrs')}, {checkupTarget.village})
            </div>
            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <DatePickerField label={L('तपासणी तारीख *', 'जांच तिथि *', 'Checkup Date *')} value={cDate} onChange={setCDate} onBlur={() => setCTouched((x) => ({ ...x, date: true }))} error={cErrors.date} />
              <div className="grid-2">
                <VoiceInput label={L('रक्तदाब (BP)', 'ब्लड प्रेशर (BP)', 'Blood Pressure (BP)')} value={cBp} onChange={setCBp} placeholder="130/80" />
                <VoiceInput label={L('रक्तातील साखर (Sugar)', 'ब्लड शुगर (mg/dL)', 'Blood Sugar (mg/dL)')} value={cSugar} onChange={(v) => setCSugar(v.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" placeholder="110" />
              </div>
              <VoiceInput label={L('आरोग्य तक्रार / लक्षणे *', 'स्वास्थ्य समस्या / लक्षण *', 'Health Issue Asked *')} value={cIssue} onChange={setCIssue} onBlur={() => setCTouched((x) => ({ ...x, issue: true }))} placeholder={L('उदा. गुडघेदुखी, ताप, चक्कर, सामान्य', 'जैसे: जोड़ों का दर्द, बुखार', 'e.g. Knee pain, fever, normal')} error={cErrors.issue} />
              <div className="grid-2">
                <CustomSelect
                  label={L('दिलेले औषध *', 'दी गई दवा *', 'Medicine Provided *')}
                  value={cMedicine}
                  onChange={setCMedicine}
                  options={SENIOR_MEDICINES}
                  icon={Pill}
                />
                <VoiceInput label={L('औषध प्रमाण', 'दवा मात्रा', 'Quantity')} value={cQty} onChange={(v) => setCQty(v.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" placeholder="4" />
              </div>
              <CustomSelect
                label={L('PHC / CHO कडे संदर्भित?', 'PHC / CHO रेफर किया?', 'Referred to PHC / CHO?')}
                value={cReferred}
                onChange={setCReferred}
                options={[
                  { value: 'नाही', label: L('नाही', 'नहीं', 'No') },
                  { value: 'होय', label: L('होय', 'हाँ', 'Yes') },
                ]}
                icon={Activity}
              />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#0288D1' }}>{t('save')}</button>
          </form>
        </div>
      )}
    </div>
  );
}
