import React, { useMemo, useState } from 'react';
import {
  Activity,
  Baby,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileWarning,
  Hospital,
  Plus,
  Printer,
  Trash2,
  User,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { formatAgeFromDob, getAgeInMonths } from '../utils/immunizationSchedule';
import {
  validateDate,
  validateDecimal,
  validateName,
  validatePositiveInt,
  validateRequiredText,
} from '../utils/validators';

const REGISTER_MONTHS = [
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

const SUMMARY_INDICATORS = [
  { key: 'pregnantCount', mr: 'एकूण गर्भवती महिला', hi: 'कुल गर्भवती महिलाएं', en: 'Total Pregnant Women' },
  { key: 'homeBirths', mr: 'घरी झालेले जन्म (A)', hi: 'घर पर जन्म (A)', en: 'Home Births (A)' },
  { key: 'hospBirths', mr: 'दवाखान्यात झालेले जन्म (B)', hi: 'अस्पताल में जन्म (B)', en: 'Hospital Births (B)' },
  { key: 'otherBirths', mr: 'इतर ठिकाणी झालेले जन्म (C)', hi: 'अन्य स्थान जन्म (C)', en: 'Other Births (C)' },
  { key: 'stillbirths', mr: 'उपजत मृत्यू (E)', hi: 'मृत जन्म (E)', en: 'Stillbirths (E)' },
  { key: 'newbornDeaths', mr: 'नवजात मृत्यू', hi: 'नवजात मृत्यु', en: 'Newborn Deaths' },
  { key: 'infantDeaths', mr: 'अर्भक मृत्यू', hi: 'शिशु मृत्यु', en: 'Infant Deaths' },
  { key: 'maternalDeaths', mr: 'माता मृत्यू', hi: 'मातृ मृत्यु', en: 'Maternal Deaths' },
  { key: 'abortions', mr: 'गर्भपात संख्या', hi: 'गर्भपात संख्या', en: 'Abortions' },
];

export default function ChildHealthPage() {
  const {
    lang,
    t,
    childBirth0To6m,
    setChildBirth0To6m,
    child0To6y,
    setChild0To6y,
    childDeathRecords,
    setChildDeathRecords,
    childMonthlySummary,
    setChildMonthlySummary,
    registerBornChild,
    evaluateAndEnrollSchemes,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const getMonthLabel = (id) => {
    const m = REGISTER_MONTHS.find((x) => x.id === id);
    return m ? (m[lang] || m.mr) : id || '-';
  };

  // Tabs: '0-6m' | '0-6y' | 'death' | 'summary'
  const [activeTab, setActiveTab] = useState('0-6m');
  const [query, setQuery] = useState('');
  const [anmFilter, setAnmFilter] = useState('All');
  const [autoNotice, setAutoNotice] = useState('');

  // Modal state
  const [openAdd, setOpenAdd] = useState(false);

  // ── Unified Birth Registration Form (Auto-qualifies into 0–6m or 0–6y by Birth Date) ──
  const [bMotherName, setBMotherName] = useState('');
  const [bChildName, setBChildName] = useState('');
  const [bAddress, setBAddress] = useState('');
  const [bGender, setBGender] = useState('मुलगा');
  const [bPlace, setBPlace] = useState('दवाखाना');
  const [bDate, setBDate] = useState(new Date().toISOString().slice(0, 10));
  const [bType, setBType] = useState('सामान्य');
  const [bWeight, setBWeight] = useState('');
  const [bAnm, setBAnm] = useState('प्रलंबित');
  const [bTouched, setBTouched] = useState({});
  const [bSubmitError, setBSubmitError] = useState('');

  // ── Stillbirth / Newborn / Child Death Form (Pages 121-122) ──
  const [dMonth, setDMonth] = useState('Dec');
  const [dMotherName, setDMotherName] = useState('');
  const [dAddress, setDAddress] = useState('');
  const [dBirthDate, setDBirthDate] = useState(new Date().toISOString().slice(0, 10));
  const [dDeathDate, setDDeathDate] = useState(new Date().toISOString().slice(0, 10));
  const [dCategory, setDCategory] = useState('नवजात मृत्यू');
  const [dAge, setDAge] = useState('');
  const [dGender, setDGender] = useState('मुलगा');
  const [dDeclaredBy, setDDeclaredBy] = useState('डॉक्टर');
  const [dPlace, setDPlace] = useState('दवाखान्यात');
  const [dCause, setDCause] = useState('');
  const [dAnm, setDAnm] = useState('प्रलंबित');
  const [dTouched, setDTouched] = useState({});

  // ── Monthly ANC, Birth, Newborn & Infant Death Summary Form (Page 22) ──
  const [sMonth, setSMonth] = useState('Dec');
  const [sCategory, setSCategory] = useState('pregnantCount');
  const [sCount, setSCount] = useState('');
  const [sAnm, setSAnm] = useState('प्रलंबित');
  const [sTouched, setSTouched] = useState({});

  const showNotice = (msg) => {
    setAutoNotice(msg);
    setTimeout(() => setAutoNotice(''), 4500);
  };

  // Age criteria helpers
  const bAgeMonths = getAgeInMonths(bDate);

  const validateChildAgeCriteria = (dobStr, maxMonths = 72) => {
    const baseErr = validateDate(dobStr, lang, { allowFuture: false, required: true });
    if (baseErr) return baseErr;
    if (getAgeInMonths(dobStr) > maxMonths) {
      return L(
        'बाळाचे वय ० ते ६ वर्षांपेक्षा जास्त नसावे.',
        'बच्चे की उम्र 0 से 6 वर्ष से अधिक नहीं होनी चाहिए।',
        'Child age must be within 0 to 6 years.'
      );
    }
    return '';
  };

  // Validation
  const bErrors = {
    motherName: bTouched.motherName ? validateName(bMotherName, lang) : '',
    address: bTouched.address ? validateRequiredText(bAddress, lang, 2) : '',
    date: bTouched.date ? validateChildAgeCriteria(bDate, 72) : '',
    weight: bTouched.weight ? validateDecimal(bWeight, lang, { min: 0.4, max: 50, required: bAgeMonths <= 6 }) : '',
  };

  const dErrors = {
    motherName: dTouched.motherName ? validateName(dMotherName, lang) : '',
    address: dTouched.address ? validateRequiredText(dAddress, lang, 2) : '',
    birthDate: dTouched.birthDate ? validateDate(dBirthDate, lang, { allowFuture: false, required: true }) : '',
    deathDate: dTouched.deathDate ? validateDate(dDeathDate, lang, { allowFuture: false, required: true }) : '',
    age: dTouched.age ? validateRequiredText(dAge, lang, 1) : '',
    cause: dTouched.cause ? validateRequiredText(dCause, lang, 2) : '',
  };

  const sErrors = {
    count: sTouched.count ? validatePositiveInt(sCount, lang, { min: 0, max: 500, required: true }) : '',
  };

  // Submit Handlers
  const handleAdd0To6m = (e) => {
    e.preventDefault();
    setBTouched({ motherName: true, address: true, date: true, weight: true });
    const ageMonths = getAgeInMonths(bDate);
    const firstErr =
      validateName(bMotherName, lang) ||
      validateRequiredText(bAddress, lang, 2) ||
      validateChildAgeCriteria(bDate, 72) ||
      validateDecimal(bWeight, lang, { min: 0.4, max: 50, required: ageMonths <= 6 });

    if (firstErr) {
      setBSubmitError(firstErr);
      return;
    }
    setBSubmitError('');

    const displayName = bChildName.trim() || `${bMotherName.trim()} (${L('बाळ', 'शिशु', 'Baby')})`;
    const ageText = formatAgeFromDob(bDate, lang);

    if (ageMonths > 6) {
      // Automatically route children older than 6 months (up to 6 years) to 0-6 Years list
      setChild0To6y((prev) => [
        {
          id: `c06y-${Date.now()}`,
          childName: displayName,
          motherName: bMotherName.trim(),
          address: bAddress.trim(),
          dob: bDate,
          age: ageText,
          anmSigned: bAnm,
        },
        ...prev,
      ]);
      setActiveTab('0-6y');
    } else {
      setChildBirth0To6m((prev) => [
        {
          id: `b06-${Date.now()}`,
          motherName: bMotherName.trim(),
          childName: bChildName.trim(),
          address: bAddress.trim(),
          gender: bGender,
          deliveryPlace: bPlace,
          deliveryDate: bDate,
          deliveryType: bType,
          weight: bWeight.trim(),
          anmSigned: bAnm,
        },
        ...prev,
      ]);
    }

    registerBornChild({
      childName: displayName,
      motherName: bMotherName.trim(),
      dob: bDate,
      village: bAddress.trim(),
    });
    const matched = evaluateAndEnrollSchemes({ name: displayName, category: 'child', dob: bDate });
    showNotice(
      ageMonths > 6
        ? L(
            `${displayName} (${ageText}) हे ६ महिन्यांपेक्षा मोठे असल्याने आपोआप ०–६ वर्षे यादीत व लसीकरणात जोडले!`,
            `${displayName} (${ageText}) 6 माह से अधिक होने के कारण स्वतः 0–6 वर्ष सूची में जुड़ा!`,
            `${displayName} (${ageText}) is >6 months, so auto-placed in 0–6 Years list with ${matched.length} scheme(s)!`
          )
        : L(
            `${displayName} (${ageText}) साठी जन्म नोंद, लसीकरण वेळापत्रक व ${matched.length} योजना जोडल्या!`,
            `${displayName} (${ageText}) का जन्म रिकॉर्ड, टीकाकरण और ${matched.length} योजनाएं जुड़ीं!`,
            `Birth record (${ageText}), vaccination schedule & ${matched.length} scheme(s) added for ${displayName}!`
          )
    );

    setBMotherName('');
    setBChildName('');
    setBAddress('');
    setBWeight('');
    setBTouched({});
    setOpenAdd(false);
  };

  const handleAddDeath = (e) => {
    e.preventDefault();
    setDTouched({ motherName: true, address: true, birthDate: true, deathDate: true, age: true, cause: true });
    if (
      validateName(dMotherName, lang) ||
      validateRequiredText(dAddress, lang, 2) ||
      validateDate(dBirthDate, lang, { allowFuture: false, required: true }) ||
      validateDate(dDeathDate, lang, { allowFuture: false, required: true }) ||
      validateRequiredText(dAge, lang, 1) ||
      validateRequiredText(dCause, lang, 2)
    ) {
      return;
    }

    setChildDeathRecords((prev) => [
      {
        id: `dth-${Date.now()}`,
        month: dMonth,
        motherName: dMotherName.trim(),
        address: dAddress.trim(),
        birthDate: dBirthDate,
        deathDate: dDeathDate,
        category: dCategory,
        age: dAge.trim(),
        gender: dGender,
        declaredBy: dDeclaredBy,
        placeOfDeath: dPlace,
        cause: dCause.trim(),
        anmSigned: dAnm,
      },
      ...prev,
    ]);

    showNotice(
      L(
        'मृत्यू नोंदणी यशस्वीरित्या जतन केली.',
        'मृत्यु पंजीकरण सफलतापूर्वक सहेजा गया।',
        'Death record saved successfully.'
      )
    );

    setDMotherName('');
    setDAddress('');
    setDAge('');
    setDCause('');
    setDTouched({});
    setOpenAdd(false);
  };

  const handleAddSummary = (e) => {
    e.preventDefault();
    setSTouched({ count: true });
    if (validatePositiveInt(sCount, lang, { min: 0, max: 500, required: true })) {
      return;
    }

    const val = parseInt(sCount, 10) || 0;
    setChildMonthlySummary((prev) => {
      const idx = prev.findIndex((r) => r.month === sMonth);
      const base =
        idx >= 0
          ? prev[idx]
          : {
              id: `sum-${Date.now()}`,
              month: sMonth,
              pregnantCount: 0,
              homeBirths: 0,
              hospBirths: 0,
              otherBirths: 0,
              stillbirths: 0,
              newbornDeaths: 0,
              maternalDeaths: 0,
              abortions: 0,
              infantDeaths: 0,
            };
      const merged = {
        ...base,
        [sCategory]: val,
        anmSigned: sAnm,
      };
      const liveBirths = (merged.homeBirths || 0) + (merged.hospBirths || 0) + (merged.otherBirths || 0);
      const totalBirths = liveBirths + (merged.stillbirths || 0);
      const entry = { ...merged, liveBirths, totalBirths };

      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [...prev, entry];
    });

    showNotice(
      L(
        `${getMonthLabel(sMonth)} महिन्याचा जन्म व मृत्यू गोषवारा जतन केला.`,
        `${getMonthLabel(sMonth)} माह का जन्म और मृत्यु सारांश सहेजा गया।`,
        `Monthly summary saved for ${getMonthLabel(sMonth)}.`
      )
    );
    closeAddModal();
  };

  const closeAddModal = () => {
    setBMotherName('');
    setBChildName('');
    setBAddress('');
    setBWeight('');
    setBTouched({});
    setDMotherName('');
    setDAddress('');
    setDAge('');
    setDCause('');
    setDTouched({});
    setSCount('');
    setSTouched({});
    setOpenAdd(false);
  };

  // Filtered Lists with Dynamic Age Criteria (0-6m automatically promotes to 0-6y after 6 months)
  const q = query.trim().toLowerCase();

  const active0To6m = useMemo(
    () => childBirth0To6m.filter((r) => getAgeInMonths(r.deliveryDate) <= 6),
    [childBirth0To6m]
  );

  const active0To6y = useMemo(() => {
    const promotedFromBirth = childBirth0To6m
      .filter((r) => {
        const m = getAgeInMonths(r.deliveryDate);
        return m > 6 && m <= 72;
      })
      .map((r) => ({
        id: r.id,
        childName: r.childName || `${r.motherName} (${L('बाळ', 'शिशु', 'Baby')})`,
        motherName: r.motherName,
        address: r.address,
        dob: r.deliveryDate,
        anmSigned: r.anmSigned,
        fromBirth: true,
      }));
    const direct0To6y = child0To6y.filter((r) => getAgeInMonths(r.dob) <= 72);
    return [...direct0To6y, ...promotedFromBirth];
  }, [childBirth0To6m, child0To6y, lang]);

  const filtered0To6m = useMemo(
    () =>
      active0To6m.filter((r) => {
        if (anmFilter !== 'All' && r.anmSigned !== anmFilter) return false;
        if (!q) return true;
        return (
          r.motherName.toLowerCase().includes(q) ||
          (r.childName || '').toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.deliveryDate.includes(q)
        );
      }),
    [active0To6m, anmFilter, q]
  );

  const filtered0To6y = useMemo(
    () =>
      active0To6y.filter((r) => {
        if (anmFilter !== 'All' && r.anmSigned !== anmFilter) return false;
        if (!q) return true;
        return (
          r.childName.toLowerCase().includes(q) ||
          r.motherName.toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.dob.includes(q)
        );
      }),
    [active0To6y, anmFilter, q]
  );

  const filteredDeath = useMemo(
    () =>
      childDeathRecords.filter((r) => {
        if (anmFilter !== 'All' && r.anmSigned !== anmFilter) return false;
        if (!q) return true;
        return (
          r.motherName.toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.cause.toLowerCase().includes(q) ||
          getMonthLabel(r.month).toLowerCase().includes(q)
        );
      }),
    [childDeathRecords, anmFilter, q]
  );

  const filteredSummary = useMemo(
    () =>
      childMonthlySummary.filter((r) => {
        if (anmFilter !== 'All' && r.anmSigned !== anmFilter) return false;
        if (!q) return true;
        return getMonthLabel(r.month).toLowerCase().includes(q);
      }),
    [childMonthlySummary, anmFilter, q]
  );

  const tabItems = [
    {
      id: '0-6m',
      label: L('० ते ६ महिने / जन्म नोंद', '0–6 माह / जन्म पंजीकरण', '0–6 Months / Birth Record'),
      count: active0To6m.length,
      icon: Baby,
    },
    {
      id: '0-6y',
      label: L('० ते ६ वर्षे बालके', '0–6 वर्ष के बच्चे', '0–6 Years Children'),
      count: active0To6y.length,
      icon: ClipboardList,
    },
    {
      id: 'death',
      label: L('उपजत / बाल मृत्यू नोंद', 'मृत्यू पंजीकरण', 'Death Record'),
      count: childDeathRecords.length,
      icon: FileWarning,
    },
    {
      id: 'summary',
      label: L('ANC, जन्म व मृत्यू गोषवारा', 'मासिक जन्म-मृत्यु सारांश', 'Monthly Birth & Death'),
      count: childMonthlySummary.length,
      icon: Activity,
    },
  ];

  const existingSummaryMonth = childMonthlySummary.find((r) => r.month === sMonth);
  const previewSummary = {
    homeBirths: existingSummaryMonth?.homeBirths || 0,
    hospBirths: existingSummaryMonth?.hospBirths || 0,
    otherBirths: existingSummaryMonth?.otherBirths || 0,
    stillbirths: existingSummaryMonth?.stillbirths || 0,
    ...(sCount !== '' ? { [sCategory]: parseInt(sCount, 10) || 0 } : {}),
  };
  const liveBirthsPreview = (previewSummary.homeBirths || 0) + (previewSummary.hospBirths || 0) + (previewSummary.otherBirths || 0);
  const totalBirthsPreview = liveBirthsPreview + (previewSummary.stillbirths || 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Baby size={20} color="#1565C0" /> {L('बालक / जन्म व मृत्यू नोंदवही', 'बाल / जन्म एवं मृत्यु रजिस्टर', 'Balak / Children & Birth-Death')}
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={L('बालक / जन्म व मृत्यू नोंदवही', 'बाल / जन्म एवं मृत्यु रजिस्टर', 'Balak / Children & Birth-Death')}
            accentColor="#1565C0"
            summaryText={
              activeTab === '0-6m'
                ? filtered0To6m.map((r, i) => `${i + 1}. ${r.motherName} (${r.deliveryDate}, ${r.gender}, ${r.weight}kg)`).join('\n')
                : activeTab === '0-6y'
                ? filtered0To6y.map((r, i) => `${i + 1}. ${r.childName} (${formatAgeFromDob(r.dob, lang)}, ${r.address})`).join('\n')
                : activeTab === 'death'
                ? filteredDeath.map((r, i) => `${i + 1}. ${r.motherName} - ${r.category} (${r.deathDate})`).join('\n')
                : filteredSummary.map((r, i) => `${i + 1}. ${getMonthLabel(r.month)}: Live ${r.liveBirths}, Total ${r.totalBirths}`).join('\n')
            }
          />
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#1565C0', color: '#fff', borderColor: '#1565C0' }}
            onClick={() => setOpenAdd(true)}
          >
            <Plus size={16} />{' '}
            {activeTab === '0-6m' || activeTab === '0-6y'
              ? L('जन्म नोंदणी करा', 'जन्म पंजीकरण करें', 'Birth Registration')
              : activeTab === 'death'
              ? L('मृत्यू नोंद जोडा', 'मृत्यु रिकॉर्ड जोड़ें', 'Add Death Record')
              : L('मासिक गोषवारा जोडा', 'मासिक सारांश जोड़ें', 'Add Monthly Summary')}
          </button>
        </div>
      </div>

      <BackButton />

      {autoNotice && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: '#E8F8F0', border: '1px solid #A5D6A7', color: '#0D7A45', fontSize: 13, fontWeight: 700 }}>
          <CheckCircle2 size={16} /> {autoNotice}
        </div>
      )}

      {/* 4 Register Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className="nav-pill-btn"
              style={{
                background: active ? '#1565C0' : '#fff',
                color: active ? '#fff' : 'var(--text)',
                borderColor: active ? '#1565C0' : 'var(--border)',
              }}
              onClick={() => {
                setActiveTab(tab.id);
                setQuery('');
              }}
            >
              <Icon size={14} /> {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={
          activeTab === '0-6m'
            ? L('मातेचे नाव, पत्ता किंवा तारीख शोधा...', 'माता का नाम, पता या तिथि खोजें...', 'Search mother name, address or date...')
            : activeTab === '0-6y'
            ? L('बाळाचे नाव, आईचे नाव किंवा पत्ता शोधा...', 'बच्चे का नाम, माता का नाम या पता खोजें...', 'Search child name, mother name or address...')
            : activeTab === 'death'
            ? L('महिना, मातेचे नाव, पत्ता किंवा कारण शोधा...', 'महीना, माता का नाम या कारण खोजें...', 'Search month, mother, address or cause...')
            : L('महिना शोधा...', 'महीना खोजें...', 'Search month...')
        }
        activeFilter={anmFilter}
        onFilterChange={setAnmFilter}
        accentColor="#1565C0"
        filters={[]}
      />

      {/* ── TAB 1: 0 to 6 Months / Birth Record (Page 112) ── */}
      {activeTab === '0-6m' && (
        <>
          <div className="mobile-card-list">
            {filtered0To6m.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('० ते ६ महिने बालकांची / जन्म नोंद नाही.', '0 से 6 माह जन्म रिकॉर्ड नहीं है।', 'No 0 to 6 months / birth records yet.')}
              </div>
            ) : (
              filtered0To6m.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #1565C0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                        अ.क्र. {idx + 1} • {r.deliveryDate} • {r.gender}
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.motherName}</div>
                      {r.childName && <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1565C0' }}>{L('बाळ', 'शिशु', 'Baby')}: {r.childName}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setChildBirth0To6m((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                    <div><strong>{L('पत्ता', 'पता', 'Address')}:</strong> {r.address}</div>
                    <div>
                      <strong>{L('प्रसुती', 'प्रसव', 'Delivery')}:</strong> {r.deliveryPlace} ({r.deliveryType}) •{' '}
                      <strong>{L('वजन', 'वज़न', 'Weight')}:</strong> {r.weight} kg
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मातेचे संपूर्ण नांव', 'माता का पूरा नाम', "Mother's Full Name")}</th>
                  <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('बाळाचे लिंग', 'शिशु का लिंग', 'Child Gender')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('प्रसुतीचे ठिकाण', 'प्रसव स्थान', 'Delivery Place')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('प्रसुतीची तारीख', 'प्रसव तिथि', 'Delivery Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वय', 'उम्र', 'Age')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('प्रकार', 'प्रकार', 'Type')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वजन (kg)', 'वज़न (kg)', 'Weight (kg)')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filtered0To6m.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('० ते ६ महिने बालकांची / जन्म नोंद नाही.', '0 से 6 माह जन्म रिकॉर्ड नहीं है।', 'No 0 to 6 months / birth records yet.')}
                    </td>
                  </tr>
                ) : (
                  filtered0To6m.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        {r.motherName}
                        {r.childName ? <div style={{ fontSize: 11, color: '#1565C0' }}>{r.childName}</div> : null}
                      </td>
                      <td style={{ padding: '10px 8px' }}>{r.address}</td>
                      <td style={{ padding: '10px 8px' }}>{r.gender}</td>
                      <td style={{ padding: '10px 8px' }}>{r.deliveryPlace}</td>
                      <td style={{ padding: '10px 8px' }}>{r.deliveryDate}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#0D7A45' }}>{formatAgeFromDob(r.deliveryDate, lang)}</td>
                      <td style={{ padding: '10px 8px' }}>{r.deliveryType}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#1565C0' }}>{r.weight} kg</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button type="button" onClick={() => setChildBirth0To6m((prev) => prev.filter((x) => x.id !== r.id))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── TAB 2: 0 to 6 Years Children (Page 114) ── */}
      {activeTab === '0-6y' && (
        <>
          <div className="mobile-card-list">
            {filtered0To6y.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('० ते ६ वर्षे बालकांची नोंद नाही.', '0 से 6 वर्ष बच्चों का रिकॉर्ड नहीं है।', 'No 0 to 6 years children records yet.')}
              </div>
            ) : (
              filtered0To6y.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #0D7A45' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                        अ.क्र. {idx + 1} • {L('जन्म', 'जन्म', 'DOB')}: {r.dob}
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.childName}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{L('आई', 'माता', 'Mother')}: {r.motherName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChild0To6y((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, fontSize: 12, fontWeight: 700 }}>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>
                      {L('वय', 'उम्र', 'Age')}: {formatAgeFromDob(r.dob, lang)}
                    </span>
                    <span style={{ color: 'var(--muted)' }}>{r.address}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 740, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('बाळाचे नांव', 'बच्चे का नाम', "Child's Name")}</th>
                  <th style={{ padding: '10px 8px' }}>{L('आईचे पूर्ण नांव', 'माता का पूरा नाम', "Mother's Full Name")}</th>
                  <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('जन्म तारीख', 'जन्म तिथि', 'Date of Birth')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वय', 'उम्र', 'Age')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filtered0To6y.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('० ते ६ वर्षे बालकांची नोंद नाही.', '0 से 6 वर्ष बच्चों का रिकॉर्ड नहीं है।', 'No 0 to 6 years children records yet.')}
                    </td>
                  </tr>
                ) : (
                  filtered0To6y.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.childName}</td>
                      <td style={{ padding: '10px 8px' }}>{r.motherName}</td>
                      <td style={{ padding: '10px 8px' }}>{r.address}</td>
                      <td style={{ padding: '10px 8px' }}>{r.dob}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#0D7A45' }}>{formatAgeFromDob(r.dob, lang)}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button type="button" onClick={() => setChild0To6y((prev) => prev.filter((x) => x.id !== r.id))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── TAB 3: Stillbirth / Newborn / Infant / Child Death Record (Pages 121-122) ── */}
      {activeTab === 'death' && (
        <>
          <div className="mobile-card-list">
            {filteredDeath.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('अद्याप मृत्यूची नोंद नाही.', 'अभी कोई मृत्यु रिकॉर्ड नहीं है।', 'No death records yet.')}
              </div>
            ) : (
              filteredDeath.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #C62828' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span>अ.क्र. {idx + 1} • {r.deathDate}</span>
                        <span style={{ padding: '1px 7px', borderRadius: 999, background: '#FFEBEE', color: '#C62828' }}>
                          {getMonthLabel(r.month)}
                        </span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.motherName}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#C62828' }}>{r.category} • {r.age} ({r.gender})</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChildDeathRecords((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                    <div><strong>{L('पत्ता', 'पता', 'Address')}:</strong> {r.address}</div>
                    <div><strong>{L('मृत्यू ठिकाण', 'स्थान', 'Place')}:</strong> {r.placeOfDeath} • <strong>{L('जाहीर केले', 'घोषित', 'Declared')}:</strong> {r.declaredBy}</div>
                    <div><strong>{L('कारण', 'कारण', 'Cause')}:</strong> {r.cause}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 980, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मातेचे संपूर्ण नांव', 'माता का नाम', "Mother's Name")}</th>
                  <th style={{ padding: '10px 8px' }}>{L('पत्ता', 'पता', 'Address')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('जन्म तारीख', 'जन्म तिथि', 'Birth Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू तारीख', 'मृत्यु तिथि', 'Death Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वय', 'उम्र', 'Age')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('लिंग', 'लिंग', 'Gender')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू कोणी जाहीर केला', 'मृत्यु घोषितकर्ता', 'Declared By')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू कोठे झाला', 'मृत्यु स्थान', 'Place of Death')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मृत्यू कारण', 'मृत्यु कारण', 'Cause of Death')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filteredDeath.length === 0 ? (
                  <tr>
                    <td colSpan={12} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('अद्याप मृत्यूची नोंद नाही.', 'अभी कोई मृत्यु रिकॉर्ड नहीं है।', 'No death records yet.')}
                    </td>
                  </tr>
                ) : (
                  filteredDeath.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#C62828' }}>{getMonthLabel(r.month)}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        {r.motherName}
                        <div style={{ fontSize: 11, color: '#C62828' }}>{r.category}</div>
                      </td>
                      <td style={{ padding: '10px 8px' }}>{r.address}</td>
                      <td style={{ padding: '10px 8px' }}>{r.birthDate}</td>
                      <td style={{ padding: '10px 8px' }}>{r.deathDate}</td>
                      <td style={{ padding: '10px 8px' }}>{r.age}</td>
                      <td style={{ padding: '10px 8px' }}>{r.gender}</td>
                      <td style={{ padding: '10px 8px' }}>{r.declaredBy}</td>
                      <td style={{ padding: '10px 8px' }}>{r.placeOfDeath}</td>
                      <td style={{ padding: '10px 8px' }}>{r.cause}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button type="button" onClick={() => setChildDeathRecords((prev) => prev.filter((x) => x.id !== r.id))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── TAB 4: Monthly ANC, Birth, Newborn & Infant Death Summary (Page 22) ── */}
      {activeTab === 'summary' && (
        <>
          <div className="mobile-card-list">
            {filteredSummary.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('अद्याप मासिक गोषवारा नोंद नाही.', 'अभी कोई मासिक सारांश नहीं है।', 'No monthly summary records yet.')}
              </div>
            ) : (
              filteredSummary.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #6A1B9A' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>अ.क्र. {idx + 1}</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#6A1B9A' }}>{getMonthLabel(r.month)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChildMonthlySummary((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, fontSize: 12, fontWeight: 700 }}>
                    <span style={{ color: '#1565C0' }}>{L('गर्भवती', 'गर्भवती', 'Pregnant')}: {r.pregnantCount}</span>
                    <span style={{ color: '#0D7A45' }}>{L('जिवंत जन्म', 'जीवित जन्म', 'Live Births')}: {r.liveBirths}</span>
                    <span style={{ color: '#C62828' }}>{L('उपजत मृत्यू', 'मृत जन्म', 'Stillbirths')}: {r.stillbirths}</span>
                    <span style={{ color: '#E65100' }}>{L('नवजात मृत्यू', 'नवजात मृत्यु', 'Newborn Death')}: {r.newbornDeaths}</span>
                  </div>
                  <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--muted)' }}>
                    {L('घरी', 'घर', 'Home')}: {r.homeBirths} • {L('दवाखाना', 'अस्पताल', 'Hospital')}: {r.hospBirths} • {L('इतर', 'अन्य', 'Other')}: {r.otherBirths}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 740, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('तपशील व संख्या', 'विवरण और संख्या', 'Category & Count')}</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center' }}>{L('जिवंत जन्म (D)', 'जीवित जन्म (D)', 'Live Births (D)')}</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center' }}>{L('एकूण जन्म', 'कुल जन्म', 'Total Births')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filteredSummary.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('अद्याप मासिक गोषवारा नोंद नाही.', 'अभी कोई मासिक सारांश नहीं है।', 'No monthly summary records yet.')}
                    </td>
                  </tr>
                ) : (
                  filteredSummary.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#6A1B9A' }}>{getMonthLabel(r.month)}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {SUMMARY_INDICATORS.filter((ind) => (r[ind.key] || 0) > 0).map((ind) => (
                            <span
                              key={ind.key}
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: '#F3E5F5',
                                color: '#6A1B9A',
                              }}
                            >
                              {ind[lang] || ind.mr}: {r[ind.key]}
                            </span>
                          ))}
                          {SUMMARY_INDICATORS.every((ind) => !(r[ind.key] > 0)) && <span style={{ color: 'var(--muted)' }}>-</span>}
                        </div>
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 800, color: '#0D7A45' }}>{r.liveBirths}</td>
                      <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 800, color: '#1565C0' }}>{r.totalBirths}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button type="button" onClick={() => setChildMonthlySummary((prev) => prev.filter((x) => x.id !== r.id))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── MODAL FOR ACTIVE TAB ── */}
      {openAdd && (
        <div className="modal-backdrop">
          <form
            className="picker-sheet"
            style={{ padding: 20, maxWidth: 520 }}
            onSubmit={
              activeTab === '0-6m' || activeTab === '0-6y'
                ? handleAdd0To6m
                : activeTab === 'death'
                ? handleAddDeath
                : handleAddSummary
            }
            noValidate
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {activeTab === '0-6m' || activeTab === '0-6y'
                  ? L('जन्म नोंदणी', 'जन्म पंजीकरण', 'Birth Registration')
                  : activeTab === 'death'
                  ? L('उपजत / नवजात / बाल मृत्यू नोंदणी', 'मृत्यु पंजीकरण फॉर्म', 'Stillbirth / Child Death Record')
                  : L('मासिक जन्म व मृत्यू गोषवारा', 'मासिक जन्म-मृत्यु सारांश', 'Monthly Birth & Death Summary')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              {(activeTab === '0-6m' || activeTab === '0-6y') && (
                <>
                  <VoiceInput
                    label={L('मातेचे संपूर्ण नांव *', 'माता का पूरा नाम *', "Mother's Full Name *")}
                    value={bMotherName}
                    onChange={setBMotherName}
                    onBlur={() => setBTouched((x) => ({ ...x, motherName: true }))}
                    placeholder={t('fullNameHint')}
                    error={bErrors.motherName}
                  />
                  <VoiceInput
                    label={L('बाळाचे नांव (ऐच्छिक)', 'शिशु का नाम (वैकल्पिक)', "Baby's Name (Optional)")}
                    value={bChildName}
                    onChange={setBChildName}
                    placeholder={L('लसीकरणासाठी नाव', 'टीकाकरण हेतु नाम', 'For vaccination tracking')}
                  />
                  <VoiceInput
                    label={L('पत्ता *', 'पता *', 'Address *')}
                    value={bAddress}
                    onChange={setBAddress}
                    onBlur={() => setBTouched((x) => ({ ...x, address: true }))}
                    placeholder={t('villageHint')}
                    error={bErrors.address}
                  />
                  <div className="grid-2">
                    <CustomSelect
                      label={L('बाळाचे लिंग *', 'शिशु का लिंग *', 'Child Gender *')}
                      value={bGender}
                      onChange={setBGender}
                      options={[
                        { value: 'मुलगा', label: L('मुलगा', 'लड़का', 'Male') },
                        { value: 'मुलगी', label: L('मुलगी', 'लड़की', 'Female') },
                        { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                      ]}
                      icon={User}
                    />
                    <CustomSelect
                      label={L('प्रसुतीचे ठिकाण *', 'प्रसव स्थान *', 'Place of Delivery *')}
                      value={bPlace}
                      onChange={setBPlace}
                      options={[
                        { value: 'दवाखाना', label: L('दवाखाना', 'अस्पताल', 'Hospital') },
                        { value: 'घरी', label: L('घरी', 'घर', 'Home') },
                        { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                      ]}
                      icon={Hospital}
                    />
                  </div>
                  <div className="grid-2">
                    <DatePickerField
                      label={L('जन्म / प्रसुतीची तारीख *', 'जन्म / प्रसव तिथि *', 'Birth / Delivery Date *')}
                      value={bDate}
                      onChange={setBDate}
                      onBlur={() => setBTouched((x) => ({ ...x, date: true }))}
                      error={bErrors.date}
                    />
                    <CustomSelect
                      label={L('प्रसुती प्रकार *', 'प्रसव प्रकार *', 'Delivery Type *')}
                      value={bType}
                      onChange={setBType}
                      options={[
                        { value: 'सामान्य', label: L('सामान्य', 'सामान्य', 'Normal') },
                        { value: 'सिझेरियन', label: L('सिझेरियन', 'सिजेरियन', 'C-Section') },
                      ]}
                      icon={Activity}
                    />
                  </div>
                  <VoiceInput
                    label={
                      bAgeMonths <= 6
                        ? L('वजन (kg) *', 'वज़न (kg) *', 'Birth Weight (kg) *')
                        : L('वजन (kg)', 'वज़न (kg)', 'Weight (kg)')
                    }
                    value={bWeight}
                    onChange={setBWeight}
                    onBlur={() => setBTouched((x) => ({ ...x, weight: true }))}
                    inputMode="decimal"
                    placeholder="2.8"
                    error={bErrors.weight}
                  />
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: bAgeMonths > 72 ? '#FFEBEE' : bAgeMonths > 6 ? '#FFF3E0' : '#E8F8F0',
                      border: `1px solid ${bAgeMonths > 72 ? '#EF9A9A' : bAgeMonths > 6 ? '#FFCC80' : '#A5D6A7'}`,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: bAgeMonths > 72 ? '#C62828' : bAgeMonths > 6 ? '#E65100' : '#0D7A45',
                    }}
                  >
                    {L('वय गट', 'आयु वर्ग', 'Age Criteria')}: <strong>{formatAgeFromDob(bDate, lang)}</strong> •{' '}
                    {bAgeMonths > 72
                      ? L('०–६ वर्षांपेक्षा जास्त', '6 वर्ष से अधिक', 'Exceeds 0–6 yrs limit')
                      : bAgeMonths > 6
                      ? L('०–६ वर्षे गटात आपोआप जाईल', 'स्वतः 0–6 वर्ष सूची में जाएगा', 'Auto-routes to 0–6 Years list')
                      : L('०–६ महिने गट (लसीकरण + योजना लागू)', '0–6 माह वर्ग (टीकाकरण + योजना लागू)', '0–6 Months (Auto vaccines & schemes)')}
                  </div>
                </>
              )}

              {activeTab === 'death' && (
                <>
                  <div className="grid-2">
                    <CustomSelect
                      label={L('महिना *', 'महीना *', 'Month *')}
                      value={dMonth}
                      onChange={setDMonth}
                      options={REGISTER_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                      icon={Calendar}
                    />
                    <CustomSelect
                      label={L('मृत्यू प्रकार *', 'मृत्यु श्रेणी *', 'Death Category *')}
                      value={dCategory}
                      onChange={setDCategory}
                      options={[
                        { value: 'उपजत मृत्यू', label: L('उपजत मृत्यू', 'मृत जन्म', 'Stillbirth') },
                        { value: 'नवजात मृत्यू', label: L('नवजात मृत्यू (०-२८ दिवस)', 'नवजात मृत्यु', 'Newborn Death (0-28d)') },
                        { value: 'अर्भक मृत्यू', label: L('अर्भक मृत्यू (<१ वर्ष)', 'शिशु मृत्यु', 'Infant Death (<1yr)') },
                        { value: 'बाल मृत्यू', label: L('बाल मृत्यू (१-६ वर्षे)', 'बाल मृत्यु', 'Child Death (1-6yr)') },
                        { value: 'माता मृत्यू', label: L('माता मृत्यू', 'मातृ मृत्यु', 'Maternal Death') },
                      ]}
                      icon={FileWarning}
                    />
                  </div>
                  <VoiceInput
                    label={L('मातेचे संपूर्ण नांव *', 'माता का पूरा नाम *', "Mother's Full Name *")}
                    value={dMotherName}
                    onChange={setDMotherName}
                    onBlur={() => setDTouched((x) => ({ ...x, motherName: true }))}
                    placeholder={t('fullNameHint')}
                    error={dErrors.motherName}
                  />
                  <VoiceInput
                    label={L('पत्ता *', 'पता *', 'Address *')}
                    value={dAddress}
                    onChange={setDAddress}
                    onBlur={() => setDTouched((x) => ({ ...x, address: true }))}
                    placeholder={t('villageHint')}
                    error={dErrors.address}
                  />
                  <div className="grid-2">
                    <DatePickerField
                      label={L('जन्म तारीख *', 'जन्म तिथि *', 'Birth Date *')}
                      value={dBirthDate}
                      onChange={setDBirthDate}
                      onBlur={() => setDTouched((x) => ({ ...x, birthDate: true }))}
                      error={dErrors.birthDate}
                    />
                    <DatePickerField
                      label={L('मृत्यू तारीख *', 'मृत्यु तिथि *', 'Death Date *')}
                      value={dDeathDate}
                      onChange={setDDeathDate}
                      onBlur={() => setDTouched((x) => ({ ...x, deathDate: true }))}
                      error={dErrors.deathDate}
                    />
                  </div>
                  <div className="grid-2">
                    <VoiceInput
                      label={L('वय *', 'उम्र *', 'Age at Death *')}
                      value={dAge}
                      onChange={setDAge}
                      onBlur={() => setDTouched((x) => ({ ...x, age: true }))}
                      placeholder={L('उदा. ५ दिवस / २ महिने', 'जैसे: 5 दिन / 2 माह', 'e.g. 5 days / 2 mos')}
                      error={dErrors.age}
                    />
                    <CustomSelect
                      label={L('लिंग *', 'लिंग *', 'Gender *')}
                      value={dGender}
                      onChange={setDGender}
                      options={[
                        { value: 'मुलगा', label: L('मुलगा', 'लड़का', 'Male') },
                        { value: 'मुलगी', label: L('मुलगी', 'लड़की', 'Female') },
                        { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                      ]}
                      icon={User}
                    />
                  </div>
                  <div className="grid-2">
                    <CustomSelect
                      label={L('मृत्यू कोणी जाहीर केला *', 'मृत्यु किसने घोषित की *', 'Declared By *')}
                      value={dDeclaredBy}
                      onChange={setDDeclaredBy}
                      options={[
                        { value: 'डॉक्टर', label: L('डॉक्टर', 'डॉक्टर', 'Doctor') },
                        { value: 'ANM / नर्स', label: L('ANM / नर्स', 'ANM / नर्स', 'ANM / Nurse') },
                        { value: 'आशा स्वयंसेविका', label: L('आशा स्वयंसेविका', 'आशा कार्यकर्ता', 'ASHA Worker') },
                        { value: 'कुटुंब', label: L('कुटुंब', 'परिवार', 'Family') },
                      ]}
                      icon={User}
                    />
                    <CustomSelect
                      label={L('मृत्यू कोठे झाला? *', 'मृत्यु कहाँ हुई? *', 'Place of Death *')}
                      value={dPlace}
                      onChange={setDPlace}
                      options={[
                        { value: 'दवाखान्यात', label: L('दवाखान्यात', 'अस्पताल में', 'Hospital') },
                        { value: 'घरी', label: L('घरी', 'घर पर', 'Home') },
                        { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                      ]}
                      icon={Hospital}
                    />
                  </div>
                  <VoiceInput
                    label={L('मृत्यू कारण *', 'मृत्यु का कारण *', 'Cause of Death *')}
                    value={dCause}
                    onChange={setDCause}
                    onBlur={() => setDTouched((x) => ({ ...x, cause: true }))}
                    placeholder={L('उदा. कमी वजन / श्वसन त्रास', 'जैसे: कम वज़न', 'e.g. Low birth weight')}
                    error={dErrors.cause}
                  />
                </>
              )}

              {activeTab === 'summary' && (
                <>
                  <CustomSelect
                    label={L('महिना निवडा *', 'महीना चुनें *', 'Select Month *')}
                    value={sMonth}
                    onChange={setSMonth}
                    options={REGISTER_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                    icon={Calendar}
                  />
                  <div className="grid-2">
                    <CustomSelect
                      label={L('तपशील / प्रकार निवडा *', 'विवरण चुनें *', 'Select Category *')}
                      value={sCategory}
                      onChange={setSCategory}
                      options={SUMMARY_INDICATORS.map((ind) => ({ value: ind.key, label: ind[lang] || ind.mr }))}
                      icon={ClipboardList}
                    />
                    <VoiceInput
                      label={L('संख्या *', 'संख्या *', 'Count *')}
                      value={sCount}
                      onChange={(v) => setSCount(v.replace(/\D/g, '').slice(0, 3))}
                      onBlur={() => setSTouched((x) => ({ ...x, count: true }))}
                      inputMode="numeric"
                      placeholder="0"
                      error={sErrors.count}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, background: '#E8F8F0', border: '1px solid #A5D6A7', fontSize: 12.5, fontWeight: 700, color: '#0D7A45' }}>
                    <span>{L('जिवंत जन्म (D)', 'जीवित जन्म (D)', 'Live Births (D)')}: <strong>{liveBirthsPreview}</strong></span>
                    <span>{L('एकूण जन्म (A+B+C+E)', 'कुल जन्म', 'Total Births')}: <strong>{totalBirthsPreview}</strong></span>
                  </div>
                </>
              )}
            </div>

            {(activeTab === '0-6m' || activeTab === '0-6y') && bSubmitError && (
              <p className="field-error" style={{ margin: '6px 0 0', textAlign: 'center', fontWeight: 700 }}>
                {bSubmitError}
              </p>
            )}

            <button type="submit" className="primary-btn" style={{ background: '#1565C0' }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
