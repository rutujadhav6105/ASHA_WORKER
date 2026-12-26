import React, { useMemo, useState } from 'react';
import {
  Activity,
  Baby,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  HeartPulse,
  Microscope,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAge,
  validateDate,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

const REGISTER_GROUPS = [
  {
    id: 'disease',
    color: '#E53935',
    bg: '#FFEBEE',
    icon: Microscope,
    title: { mr: 'संसर्गजन्य रोग व प्रयोगशाळा', hi: 'संक्रामक रोग व लैब', en: 'Disease Control & Lab' },
    subPoints: [
      { id: 'dots', label: 'डॉट्स (DOTS / TB) उपचार रुग्ण' },
      { id: 'malaria_bs', label: 'हिवताप (B.S. रक्त नमुने तपासणी)' },
      { id: 'malaria_rdt', label: 'रॅपिड डायग्नोस्टिक किट (RDT हिवताप)' },
      { id: 'malaria_pvpf', label: 'P.V. व P.F. हिवताप उपचार पूर्ण रुग्ण' },
      { id: 'leprosy', label: 'कुष्ठरोग नवीन रुग्ण व उपचार संदर्भ' },
      { id: 'epidemic', label: 'साथरोग (Epidemic) नियंत्रण माहिती' },
      { id: 'hiv_preg', label: 'एच.आय.व्ही. (HIV) ग्रस्त गर्भवती महिला' },
    ],
  },
  {
    id: 'child_lbw',
    color: '#1565C0',
    bg: '#E8F0FB',
    icon: Baby,
    title: { mr: 'LBW (<2kg), HBYC व बाल पोषण', hi: 'LBW (<2kg), HBYC व पोषण', en: 'LBW (<2kg), HBYC & Nutrition' },
    subPoints: [
      { id: 'hbnc_42', label: 'HBNC ४२ दिवस पूर्ण गृहभेट व संदर्भ' },
      { id: 'lbw', label: 'कमी वजनाचे बालक (LBW < 2000 ग्रॅम) वजन वाढ' },
      { id: 'nutrition', label: 'पोषक आहार सेवा (Nutrition)' },
      { id: 'minor_illness', label: 'बालकांचे किरकोळ आजारपण व्यवस्थापन' },
      { id: 'sick_6_59', label: '६ ते ५९ महिने आजारी बालक संदर्भ सेवा' },
      { id: 'hbyc', label: 'HBYC घरभेट (३, ६, ९, १२, १५ महिने)' },
    ],
  },
  {
    id: 'meetings',
    color: '#00897B',
    bg: '#E0F2F1',
    icon: Users,
    title: { mr: 'बैठका, किशोरवयीन व VHNSC/VHND', hi: 'बैठकें, किशोरी व VHNSC/VHND', en: 'Meetings, Adolescent & VHNSC' },
    subPoints: [
      { id: 'vhnsc', label: 'VHNSC सभा आयोजन व लसीकरण' },
      { id: 'adolescent_info', label: 'किशोरवयीन मुलींची माहिती (तक्ता क्र. ५)' },
      { id: 'maa_meeting', label: 'MAA बैठका (स्तनपान मार्गदर्शन)' },
      { id: 'hwc', label: 'HWC (आरोग्य व वर्धनी केंद्र) प्रोग्राम' },
      { id: 'adolescent_meet', label: 'किशोरवयीन मुलींची बैठक (WIFS)' },
      { id: 'vhnd', label: 'VHND (ग्राम आरोग्य व पोषण दिन)' },
    ],
  },
  {
    id: 'campaigns',
    color: '#FF6B2B',
    bg: '#FFF0EA',
    icon: Pill,
    title: { mr: 'मोहिमा, Iron Sucrose व मीठ तपासणी', hi: 'अभियान, Iron Sucrose व नमक जांच', en: 'Campaigns, Iron & Salt Test' },
    subPoints: [
      { id: 'pulse_polio', label: 'पल्स पोलिओ मोहीम माहिती' },
      { id: 'iron_sucrose', label: 'Iron Sucrose (तीव्र रक्तक्षय उपचार)' },
      { id: 'iron_syrup', label: 'Iron Syrup (बालके व किशोरवयीन)' },
      { id: 'deworming', label: 'जंतनाशक मोहीम (Albendazole)' },
      { id: 'salt_test', label: 'मीठ आयोडीन तपासणी (Salt Testing)' },
    ],
  },
  {
    id: 'digital_cards',
    color: '#0288D1',
    bg: '#E1F5FE',
    icon: CreditCard,
    title: { mr: 'आभा व ई-संजीवनी १०४', hi: 'ABHA व ई-संजीवनी १०४', en: 'ABHA & e-Sanjeevani 104' },
    subPoints: [
      { id: 'abha', label: 'आभा कार्ड (ABHA 14-अंकी हेल्थ आयडी)' },
      { id: 'esanjeevani', label: 'ई-संजीवनी १०४ कॉल (टेलिमेडिसिन)' },
    ],
  },
  {
    id: 'cbac_ncd',
    color: '#D81B60',
    bg: '#FCE4EC',
    icon: Activity,
    title: { mr: 'CBAC (रक्तदाब, मधुमेह, कर्करोग तपासणी)', hi: 'CBAC (BP, शुगर, कैंसर जांच)', en: 'CBAC (NCD Screening)' },
    subPoints: [
      { id: 'cbac', label: 'CBAC फॉर्म (BP, मधुमेह, तोंड/स्तन/गर्भाशय कर्करोग)' },
    ],
  },
  {
    id: 'evaluation',
    color: '#37474F',
    bg: '#ECEFF1',
    icon: ClipboardCheck,
    title: { mr: 'मृत्यू नोंदी व कार्यमूल्यांकन अहवाल', hi: 'मृत्यु व कार्यमूल्यांकन रिपोर्ट', en: 'Deaths & Work Evaluation' },
    subPoints: [
      { id: 'women_death_15_49', label: '१५ ते ४९ वयोगटातील महिला मृत्यू माहिती' },
      { id: 'work_eval', label: 'आशा स्वयंसेविकेचे कार्यमूल्यांकन अहवाल' },
      { id: 'consolidated', label: 'एकत्रित कामाची नोंद (Consolidated Record)' },
    ],
  },
];

export default function AshaRegistersPage() {
  const {
    lang,
    t,
    registerEntries,
    setRegisterEntries,
    registerBornChild,
    evaluateAndEnrollSchemes,
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [activeGroupId, setActiveGroupId] = useState('disease');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openAdd, setOpenAdd] = useState(false);

  const activeGroup = REGISTER_GROUPS.find((g) => g.id === activeGroupId) || REGISTER_GROUPS[0];

  // Form fields
  const [subPointId, setSubPointId] = useState(activeGroup.subPoints[0].id);
  const [personName, setPersonName] = useState('');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [metricValue, setMetricValue] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('Pending');
  const [touched, setTouched] = useState({});

  const errors = {
    personName: touched.personName ? validateName(personName, lang) : '',
    age: touched.age ? validateAge(age, lang, { min: 0, max: 120, required: false }) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, false) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    date: touched.date ? validateDate(date, lang, { allowFuture: false, required: true }) : '',
  };

  const openModalForGroup = () => {
    setSubPointId(activeGroup.subPoints[0].id);
    setTouched({});
    setOpenAdd(true);
  };

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registerEntries.filter((e) => {
      if (e.groupId !== activeGroupId) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.personName.toLowerCase().includes(q) ||
        e.subPointLabel.toLowerCase().includes(q) ||
        e.village.toLowerCase().includes(q) ||
        (e.metricValue || '').toLowerCase().includes(q)
      );
    });
  }, [registerEntries, activeGroupId, statusFilter, search]);

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ personName: true, age: true, mobile: true, village: true, date: true });
    if (
      validateName(personName, lang) ||
      validateAge(age, lang, { min: 0, max: 120, required: false }) ||
      validateMobile(mobile, lang, false) ||
      validateRequiredText(village, lang, 2) ||
      validateDate(date, lang, { allowFuture: false, required: true })
    ) {
      return;
    }

    const sub = activeGroup.subPoints.find((s) => s.id === subPointId) || activeGroup.subPoints[0];
    const entry = {
      id: `reg-${Date.now()}`,
      groupId: activeGroupId,
      subPointId: sub.id,
      subPointLabel: sub.label,
      personName: personName.trim(),
      age: age.trim(),
      mobile: mobile.trim(),
      village: village.trim(),
      date,
      metricValue: metricValue.trim(),
      notes: notes.trim(),
      status,
    };

    setRegisterEntries((prev) => [entry, ...prev]);

    // Auto-integrate with Vaccination & Schemes when applicable
    if (['lbw', 'hbnc_42', 'sick_6_59', 'hbyc'].includes(sub.id)) {
      registerBornChild({
        childName: personName.trim(),
        dob: date,
        village: village.trim(),
        phone: mobile.trim(),
      });
      evaluateAndEnrollSchemes({
        name: personName.trim(),
        age: age.trim() || 1,
        category: 'child',
        dob: date,
        mobile: mobile.trim(),
      });
    } else if (['ayushman', 'bpl'].includes(sub.id) || (age && Number(age) >= 60)) {
      evaluateAndEnrollSchemes({
        name: personName.trim(),
        age: age.trim() || 60,
        category: 'senior',
        mobile: mobile.trim(),
      });
    }

    closeAddModal();
  };

  const closeAddModal = () => {
    setPersonName(''); setAge(''); setMobile(''); setVillage(''); setMetricValue(''); setNotes('');
    setTouched({});
    setOpenAdd(false);
  };

  const cycleStatus = (id) => {
    setRegisterEntries((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next =
          item.status === 'Pending'
            ? 'Completed'
            : item.status === 'Completed'
            ? 'Referred'
            : 'Pending';
        return { ...item, status: next };
      })
    );
  };

  const metricHint =
    activeGroupId === 'cbac_ncd'
      ? L('उदा. BP 130/85, Sugar 140', 'जैसे: BP 130/85, Sugar 140', 'e.g. BP 130/85, Sugar 140')
      : activeGroupId === 'digital_cards'
      ? L('उदा. ABHA 14-अंकी क्र. / कॉल क्र.', 'जैसे: ABHA नंबर / कॉल ID', 'e.g. 14-digit ABHA / Card No.')
      : activeGroupId === 'child_lbw'
      ? L('उदा. वजन 1.85 kg / HBNC दिवस 14', 'जैसे: वजन 1.85 kg', 'e.g. Weight 1.85 kg')
      : activeGroupId === 'campaigns'
      ? L('उदा. 15 PPM आयोडीन / डोस क्र.', 'जैसे: 15 PPM / खुराक', 'e.g. 15 PPM / Dose No.')
      : L('तपासणी अहवाल / संदर्भ क्रमांक', 'जांच रिपोर्ट / संदर्भ', 'Test result / Ref ID');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} color="#1A9E5C" /> {t('navRegisters')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {L(
              'अधिकृत आशा स्वयंसेविका अनुक्रमणिका (सर्व प्रमुख नोंदी व कार्यक्रम)',
              'आधिकारिक आशा अनुक्रमणिका (सभी प्रमुख कार्य बिंदु)',
              'Official ASHA Register Index (All major working points)'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: activeGroup.color, color: '#fff', borderColor: activeGroup.color }}
            onClick={openModalForGroup}
          >
            <Plus size={16} /> {t('addRecord')}
          </button>
        </div>
      </div>

      <BackButton color={activeGroup.color} />

      {/* 8 Module Selector Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 10 }}>
        {REGISTER_GROUPS.map((g) => {
          const Icon = g.icon;
          const active = g.id === activeGroupId;
          const count = registerEntries.filter((e) => e.groupId === g.id).length;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGroupId(g.id)}
              style={{
                border: active ? `2px solid ${g.color}` : '1px solid var(--border)',
                background: active ? g.bg : '#fff',
                borderRadius: 14,
                padding: '11px 12px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ width: 30, height: 30, borderRadius: 9, background: g.bg, color: g.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} />
                </span>
                <span style={{ fontSize: 11, fontWeight: 800, color: g.color }}>{count}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', lineHeight: 1.3 }}>
                {g.title[lang] || g.title.mr}
              </div>
            </button>
          );
        })}
      </div>

      {/* Covered Points Strip + Search */}
      <div className="form-card" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: activeGroup.color, marginBottom: 8 }}>
          {activeGroup.title[lang] || activeGroup.title.mr} — {L('समाविष्ट मुद्दे:', 'शामिल बिंदु:', 'Covered Points:')}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {activeGroup.subPoints.map((sp) => (
            <span
              key={sp.id}
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '4px 9px',
                borderRadius: 999,
                background: activeGroup.bg,
                color: activeGroup.color,
              }}
            >
              {sp.label}
            </span>
          ))}
        </div>

        <div className="picker-search" style={{ margin: '0 0 10px' }}>
          <Search size={16} className="picker-search-icon" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={L('नाव, मुद्दा, गाव किंवा नोंदी शोधा...', 'नाम, बिंदु या गांव खोजें...', 'Search name, register point, village...')}
          />
          {search && (
            <button type="button" className="picker-clear-btn" onClick={() => setSearch('')}>
              <X size={15} />
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'All', label: t('all') },
            { id: 'Pending', label: t('pending') },
            { id: 'Completed', label: t('completed') },
            { id: 'Referred', label: L('संदर्भित', 'रेफर', 'Referred') },
          ].map((sf) => (
            <button
              key={sf.id}
              type="button"
              onClick={() => setStatusFilter(sf.id)}
              className="nav-pill-btn"
              style={{
                fontSize: 11.5,
                padding: '5px 11px',
                background: statusFilter === sf.id ? activeGroup.color : '#fff',
                color: statusFilter === sf.id ? '#fff' : 'var(--text)',
                borderColor: statusFilter === sf.id ? activeGroup.color : 'var(--border)',
              }}
            >
              {sf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="form-card" style={{ textAlign: 'center', color: 'var(--muted)', padding: 28 }}>
          {L(
            'या विभागात अद्याप नोंद नाही. नवीन नोंद करण्यासाठी "नोंद जोडा" वर क्लिक करा.',
            'इस श्रेणी में अभी कोई प्रविष्टि नहीं है।',
            'No entries in this register yet. Tap "Add Record" to log an entry.'
          )}
        </div>
      ) : (
        <div className="stack-12">
          {filteredEntries.map((item) => {
            const stColor =
              item.status === 'Completed' ? '#0D7A45' : item.status === 'Referred' ? '#1565C0' : '#E65100';
            const stBg =
              item.status === 'Completed' ? '#E8F8F0' : item.status === 'Referred' ? '#E8F0FB' : '#FFF3E0';
            return (
              <div key={item.id} className="form-card" style={{ padding: 15, borderLeft: `4px solid ${activeGroup.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: activeGroup.color, marginBottom: 3 }}>
                      {item.subPointLabel}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800 }}>
                      {item.personName} {item.age ? `(${item.age})` : ''}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {item.village} • {item.date} {item.mobile ? `• ${item.mobile}` : ''}
                    </div>
                    {item.metricValue && (
                      <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 6, color: 'var(--text)' }}>
                        {item.metricValue}
                      </div>
                    )}
                    {item.notes && <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>{item.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleStatus(item.id)}
                    style={{
                      border: 'none',
                      borderRadius: 999,
                      padding: '5px 11px',
                      fontSize: 11,
                      fontWeight: 700,
                      background: stBg,
                      color: stColor,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                    title="Tap to update status"
                  >
                    {item.status === 'Completed'
                      ? t('completed')
                      : item.status === 'Referred'
                      ? L('संदर्भित (Referred)', 'रेफर किया गया', 'Referred')
                      : t('pending')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 500 }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {activeGroup.title[lang] || activeGroup.title.mr}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <CustomSelect
                label={L('नोंदवहीचा मुद्दा निवडा *', 'रजिस्टर बिंदु चुनें *', 'Select Register Point *')}
                value={subPointId}
                onChange={setSubPointId}
                options={activeGroup.subPoints.map((sp) => ({ value: sp.id, label: sp.label }))}
                icon={BookOpen}
              />

              <VoiceInput
                label={L('लाभार्थी / रुग्णाचे नाव *', 'लाभार्थी / मरीज़ का नाम *', 'Beneficiary / Patient Name *')}
                value={personName}
                onChange={setPersonName}
                onBlur={() => setTouched((x) => ({ ...x, personName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.personName}
              />

              <div className="grid-2">
                <VoiceInput
                  label={L('वय (वर्षे)', 'उम्र (वर्ष)', 'Age (Years)')}
                  value={age}
                  onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 3))}
                  onBlur={() => setTouched((x) => ({ ...x, age: true }))}
                  inputMode="numeric"
                  maxLength={3}
                  placeholder="28"
                  error={errors.age}
                />
                <VoiceInput
                  label={t('mobile')}
                  value={mobile}
                  onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={t('mobileHint')}
                  error={errors.mobile}
                />
              </div>

              <div className="grid-2">
                <VoiceInput
                  label={`${t('village')} *`}
                  value={village}
                  onChange={setVillage}
                  onBlur={() => setTouched((x) => ({ ...x, village: true }))}
                  placeholder={L('उदा. सेवाग्राम', 'जैसे: सेवाग्राम', 'e.g. Sevagram')}
                  error={errors.village}
                />
                <DatePickerField
                  label={L('दिनांक *', 'तारीख *', 'Date *')}
                  value={date}
                  onChange={setDate}
                  onBlur={() => setTouched((x) => ({ ...x, date: true }))}
                  error={errors.date}
                />
              </div>

              <VoiceInput
                label={L('तपासणी वाचन / कार्ड क्र. / वजन', 'जांच मान / कार्ड नं. / वजन', 'Test Reading / Card ID / Weight')}
                value={metricValue}
                onChange={setMetricValue}
                placeholder={metricHint}
              />

              <CustomSelect
                label={L('स्थिती', 'स्थिति', 'Status')}
                value={status}
                onChange={setStatus}
                options={[
                  { value: 'Pending', label: t('pending') },
                  { value: 'Completed', label: t('completed') },
                  { value: 'Referred', label: L('संदर्भित (Referred)', 'रेफर किया गया', 'Referred') },
                ]}
                icon={CheckCircle2}
              />

              <VoiceInput
                label={L('अतिरिक्त शेरा', 'टिप्पणी', 'Remarks / Follow-up')}
                value={notes}
                onChange={setNotes}
                placeholder={L('उपचार किंवा संदर्भ तपशील', 'उपचार या रेफरल विवरण', 'Treatment or referral notes')}
              />
            </div>

            <button type="submit" className="primary-btn" style={{ background: activeGroup.color }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
