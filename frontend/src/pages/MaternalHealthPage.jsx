import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  FileWarning,
  HeartHandshake,
  HeartPulse,
  MessageCircle,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import MaternalAbortionSection from '../components/MaternalAbortionSection';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAge,
  validateDate,
  validateDecimal,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

export default function MaternalHealthPage() {
  const { lang, t, pregnantWomen, setPregnantWomen, evaluateAndEnrollSchemes } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  // Main section tabs: 'pregnant' | 'ivf' | 'operation'
  const [sectionTab, setSectionTab] = useState('pregnant');
  const [subTab, setSubTab] = useState('All');
  const [query, setQuery] = useState('');
  const [openAdd, setOpenAdd] = useState(false);

  // ── 1. Pregnant Ladies state ──
  const [name, setName] = useState('');
  const [age, setAge] = useState('24');
  const [husband, setHusband] = useState('');
  const [village, setVillage] = useState('');
  const [trimester, setTrimester] = useState('1st Trimester');
  const [hb, setHb] = useState('11.0');
  const [risk, setRisk] = useState('Normal');
  const [touched, setTouched] = useState({});
  const [matchedNotice, setMatchedNotice] = useState([]);

  // ── 2. IVF Ladies state ──
  const [ivfLadies, setIvfLadies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asha_ivf_ladies_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [ivfName, setIvfName] = useState('');
  const [ivfAge, setIvfAge] = useState('');
  const [ivfHusband, setIvfHusband] = useState('');
  const [ivfMobile, setIvfMobile] = useState('');
  const [ivfVillage, setIvfVillage] = useState('');
  const [ivfCenter, setIvfCenter] = useState('');
  const [ivfStage, setIvfStage] = useState('तपासणी व समुपदेशन');
  const [ivfDate, setIvfDate] = useState(new Date().toISOString().slice(0, 10));
  const [ivfFollowUp, setIvfFollowUp] = useState('');
  const [ivfNotes, setIvfNotes] = useState('');
  const [ivfTouched, setIvfTouched] = useState({});

  // ── 3. Family Planning Operation state ──
  const [fpOperations, setFpOperations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asha_fp_operations_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [opName, setOpName] = useState('');
  const [opAge, setOpAge] = useState('');
  const [opHusband, setOpHusband] = useState('');
  const [opMobile, setOpMobile] = useState('');
  const [opVillage, setOpVillage] = useState('');
  const [opType, setOpType] = useState('स्त्री शस्त्रक्रिया (Tubectomy)');
  const [opDate, setOpDate] = useState(new Date().toISOString().slice(0, 10));
  const [opHospital, setOpHospital] = useState('');
  const [opIncentive, setOpIncentive] = useState('प्रलंबित');
  const [opTouched, setOpTouched] = useState({});

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    age: touched.age ? validateAge(age, lang, { min: 15, max: 55, required: true }) : '',
    husband: touched.husband ? validateName(husband, lang) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    hb: touched.hb ? validateDecimal(hb, lang, { min: 3, max: 20, required: true }) : '',
  };

  const ivfErrors = {
    name: ivfTouched.name ? validateName(ivfName, lang) : '',
    age: ivfTouched.age ? validateAge(ivfAge, lang, { min: 18, max: 55, required: true }) : '',
    husband: ivfTouched.husband ? validateName(ivfHusband, lang) : '',
    mobile: ivfTouched.mobile ? validateMobile(ivfMobile, lang, true) : '',
    village: ivfTouched.village ? validateRequiredText(ivfVillage, lang, 2) : '',
    center: ivfTouched.center ? validateRequiredText(ivfCenter, lang, 2) : '',
    date: ivfTouched.date ? validateDate(ivfDate, lang, { allowFuture: true, required: true }) : '',
  };

  const opErrors = {
    name: opTouched.name ? validateName(opName, lang) : '',
    age: opTouched.age ? validateAge(opAge, lang, { min: 18, max: 55, required: true }) : '',
    husband: opTouched.husband ? validateName(opHusband, lang) : '',
    mobile: opTouched.mobile ? validateMobile(opMobile, lang, true) : '',
    village: opTouched.village ? validateRequiredText(opVillage, lang, 2) : '',
    hospital: opTouched.hospital ? validateRequiredText(opHospital, lang, 2) : '',
    date: opTouched.date ? validateDate(opDate, lang, { allowFuture: false, required: true }) : '',
  };

  const q = query.trim().toLowerCase();

  const filteredPregnant = useMemo(
    () =>
      pregnantWomen.filter((p) => {
        const matchTab =
          subTab === 'High Risk'
            ? p.risk === 'High Risk'
            : subTab === 'ANC Due'
            ? p.ancCount < 4
            : subTab === 'Normal'
            ? p.risk === 'Normal'
            : true;
        const matchQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.husband.toLowerCase().includes(q) ||
          p.village.toLowerCase().includes(q) ||
          p.trimester.toLowerCase().includes(q);
        return matchTab && matchQuery;
      }),
    [pregnantWomen, subTab, q]
  );

  const filteredIvf = useMemo(
    () =>
      ivfLadies.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.husband.toLowerCase().includes(q) ||
          r.village.toLowerCase().includes(q) ||
          r.center.toLowerCase().includes(q) ||
          r.stage.toLowerCase().includes(q)
      ),
    [ivfLadies, q]
  );

  const filteredOps = useMemo(
    () =>
      fpOperations.filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.husband.toLowerCase().includes(q) ||
          r.village.toLowerCase().includes(q) ||
          r.operationType.toLowerCase().includes(q) ||
          r.hospital.toLowerCase().includes(q)
      ),
    [fpOperations, q]
  );

  const handleAddPregnant = (e) => {
    e.preventDefault();
    setTouched({ name: true, age: true, husband: true, village: true, hb: true });
    if (
      validateName(name, lang) ||
      validateAge(age, lang, { min: 15, max: 55, required: true }) ||
      validateName(husband, lang) ||
      validateRequiredText(village, lang, 2) ||
      validateDecimal(hb, lang, { min: 3, max: 20, required: true })
    ) {
      return;
    }

    const parsedAge = parseInt(age, 10);
    setPregnantWomen((prev) => [
      {
        id: `p-${Date.now()}`,
        name: name.trim(),
        age: parsedAge,
        husband: husband.trim(),
        village: village.trim(),
        trimester,
        bloodGroup: 'O+',
        weight: '54',
        hb: hb.trim(),
        risk,
        phone: '9876543210',
        ancCount: 1,
      },
      ...prev,
    ]);
    const matched = evaluateAndEnrollSchemes({
      name: name.trim(),
      age: parsedAge,
      gender: 'Female',
      category: 'pregnant',
      risk,
    });
    setMatchedNotice(matched);
    setTimeout(() => setMatchedNotice([]), 5000);
    setName(''); setAge('24'); setHusband(''); setVillage(''); setHb('11.0');
    setTouched({});
    setOpenAdd(false);
  };

  const handleAddIvf = (e) => {
    e.preventDefault();
    setIvfTouched({ name: true, age: true, husband: true, mobile: true, village: true, center: true, date: true });
    if (
      validateName(ivfName, lang) ||
      validateAge(ivfAge, lang, { min: 18, max: 55, required: true }) ||
      validateName(ivfHusband, lang) ||
      validateMobile(ivfMobile, lang, true) ||
      validateRequiredText(ivfVillage, lang, 2) ||
      validateRequiredText(ivfCenter, lang, 2) ||
      validateDate(ivfDate, lang, { allowFuture: true, required: true })
    ) {
      return;
    }

    const entry = {
      id: `ivf-${Date.now()}`,
      name: ivfName.trim(),
      age: ivfAge.trim(),
      husband: ivfHusband.trim(),
      mobile: ivfMobile.trim(),
      village: ivfVillage.trim(),
      center: ivfCenter.trim(),
      stage: ivfStage,
      date: ivfDate,
      followUp: ivfFollowUp || '-',
      notes: ivfNotes.trim(),
    };
    setIvfLadies((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem('asha_ivf_ladies_v1', JSON.stringify(next));
      return next;
    });
    setIvfName(''); setIvfAge(''); setIvfHusband(''); setIvfMobile(''); setIvfVillage(''); setIvfCenter(''); setIvfFollowUp(''); setIvfNotes('');
    setIvfTouched({});
    setOpenAdd(false);
  };

  const handleAddOp = (e) => {
    e.preventDefault();
    setOpTouched({ name: true, age: true, husband: true, mobile: true, village: true, hospital: true, date: true });
    if (
      validateName(opName, lang) ||
      validateAge(opAge, lang, { min: 18, max: 55, required: true }) ||
      validateName(opHusband, lang) ||
      validateMobile(opMobile, lang, true) ||
      validateRequiredText(opVillage, lang, 2) ||
      validateRequiredText(opHospital, lang, 2) ||
      validateDate(opDate, lang, { allowFuture: false, required: true })
    ) {
      return;
    }

    const entry = {
      id: `op-${Date.now()}`,
      name: opName.trim(),
      age: opAge.trim(),
      husband: opHusband.trim(),
      mobile: opMobile.trim(),
      village: opVillage.trim(),
      operationType: opType,
      date: opDate,
      hospital: opHospital.trim(),
      incentive: opIncentive,
    };
    setFpOperations((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem('asha_fp_operations_v1', JSON.stringify(next));
      return next;
    });
    closeAddModal();
  };

  const closeAddModal = () => {
    setName(''); setAge(''); setHusband(''); setVillage(''); setHb('');
    setTouched({});
    setIvfName(''); setIvfAge(''); setIvfHusband(''); setIvfMobile(''); setIvfVillage(''); setIvfCenter('');
    setIvfTouched({});
    setOpName(''); setOpAge(''); setOpHusband(''); setOpMobile(''); setOpVillage(''); setOpHospital('');
    setOpTouched({});
    setOpenAdd(false);
  };

  const deleteIvf = (id) => {
    setIvfLadies((prev) => {
      const next = prev.filter((x) => x.id !== id);
      localStorage.setItem('asha_ivf_ladies_v1', JSON.stringify(next));
      return next;
    });
  };

  const deleteOp = (id) => {
    setFpOperations((prev) => {
      const next = prev.filter((x) => x.id !== id);
      localStorage.setItem('asha_fp_operations_v1', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <HeartPulse size={20} color="#D81B60" /> {t('navMahila')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {L(
              'गर्भवती महिला, IVF उपचार महिला व कुटुंब कल्याण शस्त्रक्रिया नोंदवही',
              'गर्भवती महिलाएं, IVF उपचार व परिवार नियोजन ऑपरेशन रजिस्टर',
              'Pregnant ladies, IVF treatment & Family Planning operation tracking'
            )}
          </p>
        </div>
        {sectionTab !== 'abortion' && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <ShareAnmChoButton
              title={t('navMahila')}
              accentColor="#D81B60"
              summaryText={
                sectionTab === 'pregnant'
                  ? filteredPregnant.map((p, i) => `${i + 1}. ${p.name} (${p.trimester}, Hb ${p.hb}, ${p.risk})`).join('\n')
                  : sectionTab === 'ivf'
                  ? filteredIvf.map((r, i) => `${i + 1}. ${r.name} (${r.stage} - ${r.center})`).join('\n')
                  : filteredOps.map((r, i) => `${i + 1}. ${r.name} (${r.operationType} - ${r.date})`).join('\n')
              }
            />
            <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
              <Printer size={15} /> {t('print')}
            </button>
            <button type="button" className="nav-pill-btn" style={{ background: '#D81B60', color: '#fff', borderColor: '#D81B60' }} onClick={() => setOpenAdd(true)}>
              <Plus size={16} />{' '}
              {sectionTab === 'pregnant'
                ? t('addMahila')
                : sectionTab === 'ivf'
                ? L('IVF महिला जोडा', 'IVF महिला जोड़ें', 'Add IVF Lady')
                : L('शस्त्रक्रिया नोंद जोडा', 'ऑपरेशन जोड़ें', 'Add Operation')}
            </button>
          </div>
        )}
      </div>

      <BackButton color={sectionTab === 'ivf' ? '#7B2FBE' : sectionTab === 'operation' ? '#00897B' : '#D81B60'} />

      {/* 3 Section Tabs: Pregnant Ladies | IVF Ladies | Family Planning Operation */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'pregnant' ? '#D81B60' : '#fff',
            color: sectionTab === 'pregnant' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'pregnant' ? '#D81B60' : 'var(--border)',
          }}
          onClick={() => { setSectionTab('pregnant'); setQuery(''); }}
        >
          <HeartPulse size={14} /> {L('गर्भवती महिला', 'गर्भवती महिलाएं', 'Pregnant Ladies')} ({pregnantWomen.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'ivf' ? '#7B2FBE' : '#fff',
            color: sectionTab === 'ivf' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'ivf' ? '#7B2FBE' : 'var(--border)',
          }}
          onClick={() => { setSectionTab('ivf'); setQuery(''); }}
        >
          <Sparkles size={14} /> {L('IVF महिला', 'IVF महिलाएं', 'IVF Ladies')} ({ivfLadies.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'operation' ? '#00897B' : '#fff',
            color: sectionTab === 'operation' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'operation' ? '#00897B' : 'var(--border)',
          }}
          onClick={() => { setSectionTab('operation'); setQuery(''); }}
        >
          <HeartHandshake size={14} /> {L('कुटुंब कल्याण शस्त्रक्रिया', 'परिवार नियोजन ऑपरेशन', 'FP Operation')} ({fpOperations.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'abortion' ? '#C62828' : '#fff',
            color: sectionTab === 'abortion' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'abortion' ? '#C62828' : 'var(--border)',
          }}
          onClick={() => { setSectionTab('abortion'); setQuery(''); }}
        >
          <FileWarning size={14} /> {L('गर्भलिंग चाचणी / गर्भपात', 'जांच / गर्भपात', 'Test & Abortion')}
        </button>
      </div>

      {sectionTab === 'abortion' ? (
        <MaternalAbortionSection />
      ) : (
        <>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={
          sectionTab === 'pregnant'
            ? L('नाव, पती, गाव किंवा तिमाही शोधा...', 'नाम, पति, गांव या तिमाही खोजें...', 'Search name, husband, village, trimester...')
            : sectionTab === 'ivf'
            ? L('महिलेचे नाव, केंद्र किंवा टप्पा शोधा...', 'नाम, IVF केंद्र या चरण खोजें...', 'Search name, IVF center or stage...')
            : L('नाव, शस्त्रक्रिया प्रकार किंवा रुग्णालय शोधा...', 'नाम, ऑपरेशन प्रकार या अस्पताल खोजें...', 'Search name, operation type or hospital...')
        }
        activeFilter={subTab}
        onFilterChange={setSubTab}
        accentColor="#D81B60"
        filters={
          sectionTab === 'pregnant'
            ? [
                { id: 'All', label: t('all') },
                { id: 'High Risk', label: t('highRisk') },
                { id: 'Normal', label: t('normal') },
                { id: 'ANC Due', label: L('ANC बाकी', 'ANC बाकी', 'ANC Due') },
              ]
            : []
        }
      />

      {matchedNotice.length > 0 && (
        <div style={{ background: '#E8F8F0', border: '1px solid #1A9E5C', color: '#0D7A45', padding: '10px 14px', borderRadius: 12, fontSize: 12.5, fontWeight: 700 }}>
          {L('पात्र योजना आपोआप जोडल्या:', 'पात्र योजनाएं स्वतः जुड़ीं:', 'Auto-Matched Schemes:')} {matchedNotice.map((m) => m.schemeName).join(', ')}
        </div>
      )}

      {/* ── TAB 1: Pregnant Ladies ── */}
      {sectionTab === 'pregnant' && (
        <div className="stack-12">
          {filteredPregnant.map((p) => {
            const hr = p.risk === 'High Risk';
            return (
              <div key={p.id} className="form-card" style={{ padding: 16, borderLeft: `4px solid ${hr ? '#E53935' : '#1A9E5C'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 800 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {L('पती', 'पति', 'Husband')}: {p.husband} • {p.village}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: hr ? '#FFEBEE' : '#E8F8F0', color: hr ? '#C62828' : '#0D7A45', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {hr && <AlertTriangle size={12} />}
                    {hr ? t('highRisk') : t('normal')}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 14, marginTop: 10, fontSize: 12, color: 'var(--text)', flexWrap: 'wrap' }}>
                  <span><strong>{p.trimester}</strong></span>
                  <span>Hb: <strong>{p.hb} g/dL</strong></span>
                  <span>{L('रक्त गट', 'ब्लड ग्रुप', 'Blood')}: <strong>{p.bloodGroup}</strong></span>
                  <span>{L('ANC भेटी', 'ANC विज़िट', 'ANC Visits')}: <strong>{p.ancCount}/4</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── TAB 2: IVF Ladies ── */}
      {sectionTab === 'ivf' && (
        <div className="stack-12">
          {filteredIvf.length === 0 ? (
            <div className="form-card" style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
              {L('अद्याप IVF महिलांची नोंद नाही.', 'अभी कोई IVF महिला रिकॉर्ड नहीं है।', 'No IVF ladies registered yet.')}
            </div>
          ) : (
            filteredIvf.map((r) => (
              <div key={r.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #7B2FBE' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                      {r.name} <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>({r.age} {L('वर्षे', 'वर्ष', 'yrs')})</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {L('पती', 'पति', 'Husband')}: {r.husband} • {r.village} • {r.mobile}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#7B2FBE', marginTop: 4 }}>
                      {r.stage} • {r.center}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {L('तारीख', 'तिथि', 'Date')}: {r.date}{r.followUp !== '-' ? ` • ${L('पुढील भेट', 'अगली भेंट', 'Next')}: ${r.followUp}` : ''}
                    </div>
                    {r.notes && <div style={{ fontSize: 12, marginTop: 4 }}>{r.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <a
                      href={`https://wa.me/91${r.mobile}?text=${encodeURIComponent(L(`नमस्कार ${r.name}! तुमच्या ${r.center} येथील IVF तपासणी व पुढील भेटीची (${r.followUp}) आठवण.`, `नमस्ते ${r.name}! आपकी IVF जांच की याद।`, `Namaste ${r.name}! Reminder for your IVF follow-up at ${r.center}.`))}`}
                      target="_blank"
                      rel="noreferrer"
                      className="nav-pill-btn"
                      style={{ fontSize: 11.5, textDecoration: 'none', borderColor: '#1A9E5C', color: '#1A9E5C' }}
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                    <button type="button" onClick={() => deleteIvf(r.id)} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── TAB 3: Family Planning Operation ── */}
      {sectionTab === 'operation' && (
        <div className="stack-12">
          {filteredOps.length === 0 ? (
            <div className="form-card" style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
              {L('अद्याप कुटुंब कल्याण शस्त्रक्रिया नोंद नाही.', 'अभी कोई ऑपरेशन रिकॉर्ड नहीं है।', 'No family planning operation records yet.')}
            </div>
          ) : (
            filteredOps.map((r) => (
              <div key={r.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #00897B' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                      {r.name} <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>({r.age} {L('वर्षे', 'वर्ष', 'yrs')})</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {L('पती', 'पति', 'Husband')}: {r.husband} • {r.village} • {r.mobile}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#00897B', marginTop: 4 }}>
                      {r.operationType} • {r.hospital}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {L('शस्त्रक्रिया तारीख', 'ऑपरेशन तिथि', 'Operation Date')}: {r.date} •{' '}
                      <strong style={{ color: r.incentive === 'मिळाले' ? '#0D7A45' : '#E65100' }}>
                        {L('लाभ / मानधन', 'प्रोत्साहन', 'Incentive')}: {r.incentive}
                      </strong>
                    </div>
                  </div>
                  <button type="button" onClick={() => deleteOp(r.id)} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── MODAL FOR ACTIVE TAB ── */}
      {openAdd && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form
            className="picker-sheet"
            style={{ padding: 20, maxWidth: 580, maxHeight: '88vh' }}
            onSubmit={sectionTab === 'pregnant' ? handleAddPregnant : sectionTab === 'ivf' ? handleAddIvf : handleAddOp}
            noValidate
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {sectionTab === 'pregnant'
                  ? L('गर्भवती महिला नोंदणी', 'गर्भवती महिला पंजीकरण', 'Register Pregnant Woman')
                  : sectionTab === 'ivf'
                  ? L('IVF महिला नोंदणी', 'IVF महिला पंजीकरण', 'Register IVF Lady')
                  : L('कुटुंब कल्याण शस्त्रक्रिया नोंदणी', 'परिवार नियोजन ऑपरेशन पंजीकरण', 'Family Planning Operation Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>

            <div className="stack-12" style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4, paddingBottom: 12 }}>
              {sectionTab === 'pregnant' && (
                <>
                  <VoiceInput label={L('महिलेचे नाव *', 'महिला का नाम *', "Woman's Name *")} value={name} onChange={setName} onBlur={() => setTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} error={errors.name} />
                  <div className="grid-2">
                    <VoiceInput label={L('वय (वर्षे) *', 'उम्र (वर्ष) *', 'Age (Years) *')} value={age} onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 2))} onBlur={() => setTouched((x) => ({ ...x, age: true }))} inputMode="numeric" maxLength={2} placeholder="24" error={errors.age} />
                    <VoiceInput label={L('पतीचे नाव *', 'पति का नाम *', 'Husband Name *')} value={husband} onChange={setHusband} onBlur={() => setTouched((x) => ({ ...x, husband: true }))} placeholder={L('पतीचे नाव टाका', 'पति का नाम लिखें', 'Husband name')} error={errors.husband} />
                  </div>
                  <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={L('गावाचे नाव', 'गांव का नाम', 'Village name')} error={errors.village} />
                  <div className="grid-2">
                    <CustomSelect
                      label={L('तिमाही', 'तिमाही', 'Trimester')}
                      value={trimester}
                      onChange={setTrimester}
                      options={[
                        { value: '1st Trimester', label: L('१ ली तिमाही', 'पहली तिमाही', '1st Trimester') },
                        { value: '2nd Trimester', label: L('२ री तिमाही', 'दूसरी तिमाही', '2nd Trimester') },
                        { value: '3rd Trimester', label: L('३ री तिमाही', 'तीसरी तिमाही', '3rd Trimester') },
                      ]}
                    />
                    <CustomSelect
                      label={L('धोका स्थिती', 'जोखिम स्थिति', 'Risk Status')}
                      value={risk}
                      onChange={setRisk}
                      options={[
                        { value: 'Normal', label: t('normal') },
                        { value: 'High Risk', label: t('highRisk') },
                      ]}
                    />
                  </div>
                  <VoiceInput label={L('हिमोग्लोबिन (Hb g/dL) *', 'हीमोग्लोबिन (Hb g/dL) *', 'Hemoglobin (Hb g/dL) *')} value={hb} onChange={(v) => setHb(v.replace(/[^0-9.]/g, ''))} onBlur={() => setTouched((x) => ({ ...x, hb: true }))} inputMode="decimal" placeholder="11.2" error={errors.hb} />
                </>
              )}

              {sectionTab === 'ivf' && (
                <>
                  <VoiceInput label={L('महिलेचे पूर्ण नाव *', 'महिला का पूरा नाम *', "Woman's Full Name *")} value={ivfName} onChange={setIvfName} onBlur={() => setIvfTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} error={ivfErrors.name} />
                  <div className="grid-2">
                    <VoiceInput label={`${L('वय', 'उम्र', 'Age')} *`} value={ivfAge} onChange={(v) => setIvfAge(v.replace(/\D/g, '').slice(0, 2))} onBlur={() => setIvfTouched((x) => ({ ...x, age: true }))} inputMode="numeric" placeholder="29" error={ivfErrors.age} />
                    <VoiceInput label={L('पतीचे नाव *', 'पति का नाम *', 'Husband Name *')} value={ivfHusband} onChange={setIvfHusband} onBlur={() => setIvfTouched((x) => ({ ...x, husband: true }))} placeholder={t('fullNameHint')} error={ivfErrors.husband} />
                  </div>
                  <div className="grid-2">
                    <VoiceInput label={`${t('mobile')} *`} value={ivfMobile} onChange={(v) => setIvfMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setIvfTouched((x) => ({ ...x, mobile: true }))} inputMode="numeric" maxLength={10} placeholder="9876543210" error={ivfErrors.mobile} />
                    <VoiceInput label={`${t('village')} *`} value={ivfVillage} onChange={setIvfVillage} onBlur={() => setIvfTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={ivfErrors.village} />
                  </div>
                  <div className="grid-2">
                    <VoiceInput label={L('IVF केंद्र / रुग्णालय *', 'IVF केंद्र / अस्पताल *', 'IVF Center / Hospital *')} value={ivfCenter} onChange={setIvfCenter} onBlur={() => setIvfTouched((x) => ({ ...x, center: true }))} placeholder={L('उदा. जिल्हा रुग्णालय / IVF सेंटर', 'जैसे: जिला अस्पताल', 'e.g. District IVF Center')} error={ivfErrors.center} />
                    <CustomSelect
                      label={L('उपचार टप्पा *', 'उपचार चरण *', 'Treatment Stage *')}
                      value={ivfStage}
                      onChange={setIvfStage}
                      options={[
                        'तपासणी व समुपदेशन',
                        'औषधोपचार (Stimulation)',
                        'भ्रूण रोपण (Embryo Transfer)',
                        'गर्भधारणा चाचणी (UPT/Beta-hCG)',
                        'गर्भधारणा यशस्वी (ANC)',
                      ]}
                    />
                  </div>
                  <div className="grid-2">
                    <DatePickerField label={L('नोंदणी / भेट तारीख *', 'तिथि *', 'Visit Date *')} value={ivfDate} onChange={setIvfDate} onBlur={() => setIvfTouched((x) => ({ ...x, date: true }))} error={ivfErrors.date} allowFuture={true} />
                    <DatePickerField label={L('पुढील भेट तारीख', 'अगली तिथि', 'Next Follow-up Date')} value={ivfFollowUp} onChange={setIvfFollowUp} allowFuture={true} />
                  </div>
                  <VoiceInput label={L('शेरा / तपासणी नोंद', 'नोट्स', 'Notes')} value={ivfNotes} onChange={setIvfNotes} placeholder={L('तपशील लिहा', 'विवरण लिखें', 'Additional notes')} />
                </>
              )}

              {sectionTab === 'operation' && (
                <>
                  <VoiceInput label={L('महिलेचे पूर्ण नाव *', 'महिला का पूरा नाम *', "Woman's Full Name *")} value={opName} onChange={setOpName} onBlur={() => setOpTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} error={opErrors.name} />
                  <div className="grid-2">
                    <VoiceInput label={`${L('वय', 'उम्र', 'Age')} *`} value={opAge} onChange={(v) => setOpAge(v.replace(/\D/g, '').slice(0, 2))} onBlur={() => setOpTouched((x) => ({ ...x, age: true }))} inputMode="numeric" placeholder="30" error={opErrors.age} />
                    <VoiceInput label={L('पतीचे नाव *', 'पति का नाम *', 'Husband Name *')} value={opHusband} onChange={setOpHusband} onBlur={() => setOpTouched((x) => ({ ...x, husband: true }))} placeholder={t('fullNameHint')} error={opErrors.husband} />
                  </div>
                  <div className="grid-2">
                    <VoiceInput label={`${t('mobile')} *`} value={opMobile} onChange={(v) => setOpMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setOpTouched((x) => ({ ...x, mobile: true }))} inputMode="numeric" maxLength={10} placeholder="9876543210" error={opErrors.mobile} />
                    <VoiceInput label={`${t('village')} *`} value={opVillage} onChange={setOpVillage} onBlur={() => setOpTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={opErrors.village} />
                  </div>
                  <div className="grid-2">
                    <CustomSelect
                      label={L('शस्त्रक्रिया प्रकार *', 'ऑपरेशन प्रकार *', 'Operation Type *')}
                      value={opType}
                      onChange={setOpType}
                      options={[
                        'स्त्री शस्त्रक्रिया (Tubectomy)',
                        'लॅप्रोस्कोपी (Laparoscopy)',
                        'मिनी-लॅप (Mini-Lap)',
                        'प्रसुतीनंतर शस्त्रक्रिया (PPS)',
                        'पुरुष नसबंदी (NSV)',
                        'PPIUCD (तांबी)',
                      ]}
                    />
                    <DatePickerField label={L('शस्त्रक्रिया तारीख *', 'ऑपरेशन तिथि *', 'Operation Date *')} value={opDate} onChange={setOpDate} onBlur={() => setOpTouched((x) => ({ ...x, date: true }))} error={opErrors.date} />
                  </div>
                  <div className="grid-2">
                    <VoiceInput label={L('रुग्णालय / PHC नाव *', 'अस्पताल / PHC नाम *', 'Hospital / PHC Name *')} value={opHospital} onChange={setOpHospital} onBlur={() => setOpTouched((x) => ({ ...x, hospital: true }))} placeholder={L('उदा. PHC सेवाग्राम', 'जैसे: PHC सेवाग्राम', 'e.g. PHC Sevagram')} error={opErrors.hospital} />
                    <CustomSelect
                      label={L('मानधन / लाभ स्थिती', 'प्रोत्साहन स्थिति', 'Incentive Status')}
                      value={opIncentive}
                      onChange={setOpIncentive}
                      options={[
                        { value: 'प्रलंबित', label: t('pending') },
                        { value: 'मिळाले', label: L('मिळाले (Received)', 'प्राप्त (Received)', 'Received') },
                      ]}
                    />
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              className="primary-btn"
              style={{
                background: sectionTab === 'pregnant' ? '#D81B60' : sectionTab === 'ivf' ? '#7B2FBE' : '#00897B',
                flexShrink: 0,
                marginTop: 12,
              }}
            >
              {t('save')}
            </button>
          </form>
        </div>
      )}
        </>
      )}
    </div>
  );
}
