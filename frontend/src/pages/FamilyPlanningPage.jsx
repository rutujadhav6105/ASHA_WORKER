import React, { useState } from 'react';
import { CalendarClock, HeartHandshake, Home, Plus, Printer, Trash2, Users, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import EligibleCoupleSection from '../components/EligibleCoupleSection';
import FamilySurveySection from '../components/FamilySurveySection';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { validateName, validateRequiredText } from '../utils/validators';
import BirthSpacingPage from './BirthSpacingPage';

const FP_MONTHS = [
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

const FP_SERVICES = [
  'CC (कंडोम)',
  'OP (ओरल कॉन्ट्रासेप्टीव्ह पिल)',
  'ECP (इमर्जन्सी कॉन्ट्रासेप्टीव्ह पिल)',
  'स्त्री शस्त्रक्रिया',
  'पुरुष शस्त्रक्रिया',
  'अंतरा इंजेक्शन (Antara)',
  'छाया गोळ्या (Chhaya)',
  'कॉपर-T (IUCD)',
  'ANC',
];

export default function FamilyPlanningPage({ initialTab = 'fp' }) {
  const { lang, t, familyPlanning, setFamilyPlanning, eligibleCouples, familySurveys } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const getMonthLabel = (id) => {
    const m = FP_MONTHS.find((x) => x.id === id);
    return m ? (m[lang] || m.mr) : id || '-';
  };

  const [activeTab, setActiveTab] = useState(initialTab);
  const [openAdd, setOpenAdd] = useState(false);
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [coupleName, setCoupleName] = useState('');
  const [fpMonth, setFpMonth] = useState('Dec');
  const [method, setMethod] = useState('CC (कंडोम)');
  const [village, setVillage] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [touched, setTouched] = useState({});

  const errors = {
    coupleName: touched.coupleName ? validateName(coupleName, lang) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ coupleName: true, village: true });
    if (validateName(coupleName, lang) || validateRequiredText(village, lang, 2)) return;
    setFamilyPlanning((prev) => [
      {
        id: `fp-${Date.now()}`,
        coupleName: coupleName.trim(),
        month: fpMonth,
        method,
        village: village.trim(),
        followUp: followUp.trim() || L('पुढील महिना', 'अगला महीना', 'Next month'),
      },
      ...prev,
    ]);
    closeAddModal();
  };

  const closeAddModal = () => {
    setCoupleName(''); setVillage(''); setFollowUp('');
    setTouched({});
    setOpenAdd(false);
  };

  const filtered = familyPlanning.filter((item) => {
    const matchMethod = methodFilter === 'All' || (item.method || '').includes(methodFilter);
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.coupleName.toLowerCase().includes(q) ||
      item.village.toLowerCase().includes(q) ||
      item.method.toLowerCase().includes(q) ||
      getMonthLabel(item.month).toLowerCase().includes(q);
    return matchMethod && matchQuery;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <HeartHandshake size={20} color="#7B2FBE" /> {t('navFamily')}
        </h2>
        {activeTab === 'fp' && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <ShareAnmChoButton
              title={t('navFamilyPlan')}
              accentColor="#7B2FBE"
              summaryText={filtered
                .map((r, i) => `${i + 1}. ${r.coupleName} (${getMonthLabel(r.month)}): ${r.method} - ${r.village}`)
                .join('\n')}
            />
            <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
              <Printer size={15} /> {t('print')}
            </button>
            <button type="button" className="nav-pill-btn" style={{ background: '#7B2FBE', color: '#fff', borderColor: '#7B2FBE' }} onClick={() => setOpenAdd(true)}>
              <Plus size={16} /> {t('addRecord')}
            </button>
          </div>
        )}
      </div>

      <BackButton />

      {/* Sub-tabs: Family Planning vs Birth Spacing (दोन अपत्यामधील अंतर) */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: activeTab === 'fp' ? '#7B2FBE' : '#fff',
            color: activeTab === 'fp' ? '#fff' : 'var(--text)',
            borderColor: activeTab === 'fp' ? '#7B2FBE' : 'var(--border)',
          }}
          onClick={() => setActiveTab('fp')}
        >
          <HeartHandshake size={14} /> {t('navFamilyPlan')} ({familyPlanning.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: activeTab === 'spacing' ? '#7B2FBE' : '#fff',
            color: activeTab === 'spacing' ? '#fff' : 'var(--text)',
            borderColor: activeTab === 'spacing' ? '#7B2FBE' : 'var(--border)',
          }}
          onClick={() => setActiveTab('spacing')}
        >
          <CalendarClock size={14} /> {t('navBirthSpacing')}
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: activeTab === 'eligible' ? '#7B2FBE' : '#fff',
            color: activeTab === 'eligible' ? '#fff' : 'var(--text)',
            borderColor: activeTab === 'eligible' ? '#7B2FBE' : 'var(--border)',
          }}
          onClick={() => setActiveTab('eligible')}
        >
          <Users size={14} /> {L('पात्र जोडपी', 'पात्र दंपति', 'Eligible Couple')} ({eligibleCouples.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: activeTab === 'survey' ? '#7B2FBE' : '#fff',
            color: activeTab === 'survey' ? '#fff' : 'var(--text)',
            borderColor: activeTab === 'survey' ? '#7B2FBE' : 'var(--border)',
          }}
          onClick={() => setActiveTab('survey')}
        >
          <Home size={14} /> {L('कुटुंब सर्वेक्षण', 'परिवार सर्वेक्षण', 'Family Survey')} ({familySurveys.length})
        </button>
      </div>

      {activeTab === 'spacing' ? (
        <BirthSpacingPage embedded />
      ) : activeTab === 'eligible' ? (
        <EligibleCoupleSection />
      ) : activeTab === 'survey' ? (
        <FamilySurveySection />
      ) : (
        <>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={L('जननक्षम जोडप्याचे नाव, गाव, महिना किंवा सेवा शोधा...', 'नाम, गांव, महीना या सेवा खोजें...', 'Search couple name, month, service, village...')}
        activeFilter={methodFilter}
        onFilterChange={setMethodFilter}
        accentColor="#7B2FBE"
        filters={[
          { id: 'All', label: t('all') },
          { id: 'CC', label: 'CC' },
          { id: 'OP', label: 'OP' },
          { id: 'ECP', label: 'ECP' },
          { id: 'शस्त्रक्रिया', label: L('शस्त्रक्रिया', 'नसबंदी', 'Sterilization') },
          { id: 'Antara', label: 'अंतरा (Antara)' },
        ]}
      />

      {/* Mobile Card View */}
      <div className="mobile-card-list">
        {filtered.length === 0 ? (
          <div className="form-card" style={{ textAlign: 'center', color: 'var(--muted)', padding: 28 }}>
            {L('अद्याप कुटुंब नियोजन नोंद नाही.', 'अभी कोई परिवार नियोजन रिकॉर्ड नहीं है।', 'No family planning records yet.')}
          </div>
        ) : (
          filtered.map((item, idx) => (
            <div key={item.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #7B2FBE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span>अ.क्र. {idx + 1}</span>
                    {item.month && (
                      <span style={{ padding: '1px 7px', borderRadius: 999, background: '#F3E8FF', color: '#7B2FBE' }}>
                        {getMonthLabel(item.month)}
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: 15 }}>{item.coupleName}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setFamilyPlanning((prev) => prev.filter((x) => x.id !== item.id))}
                  style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div style={{ marginTop: 6 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: '#7B2FBE', background: '#F3E8FF', padding: '3px 10px', borderRadius: 999 }}>
                  {item.method}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6 }}>
                {t('village')}: {item.village} • {L('पुढील भेट', 'अगली फॉलो-अप', 'Follow-up')}: {item.followUp}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Official Register Table (Pages 69–70 Format) */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720, fontSize: 12 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
              <th style={{ padding: '10px 8px' }}>{L('जननक्षम पात्र जोडप्याचे पूर्ण नांव', 'पात्र दंपति का पूरा नाम', 'Eligible Couple Full Name')}</th>
              <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
              <th style={{ padding: '10px 8px' }}>{L('दिलेली सेवा', 'दी गई सेवा', 'Service Provided')}</th>
              <th style={{ padding: '10px 8px' }}>{t('village')}</th>
              <th style={{ padding: '10px 8px' }}>{L('पुढील भेट', 'अगली भेंट', 'Follow-up')}</th>
              <th style={{ padding: '10px 6px' }} />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                  {L('अद्याप कुटुंब नियोजन नोंद नाही.', 'अभी कोई परिवार नियोजन रिकॉर्ड नहीं है।', 'No family planning records yet.')}
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>{item.coupleName}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#7B2FBE' }}>{getMonthLabel(item.month)}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{item.method}</td>
                  <td style={{ padding: '10px 8px' }}>{item.village}</td>
                  <td style={{ padding: '10px 8px' }}>{item.followUp}</td>
                  <td style={{ padding: '10px 6px' }}>
                    <button
                      type="button"
                      onClick={() => setFamilyPlanning((prev) => prev.filter((x) => x.id !== item.id))}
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

      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 540 }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {L('कुटुंब कल्याण सेवा नोंद', 'परिवार कल्याण सेवा फॉर्म', 'Family Planning Service Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>
            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput
                label={L('जननक्षम पात्र जोडप्याचे पूर्ण नांव *', 'पात्र दंपति का पूरा नाम *', 'Eligible Couple Full Name *')}
                value={coupleName}
                onChange={setCoupleName}
                onBlur={() => setTouched((x) => ({ ...x, coupleName: true }))}
                placeholder={t('fullNameHint')}
                error={errors.coupleName}
              />
              <div className="grid-2">
                <CustomSelect
                  label={L('महिना निवडा *', 'महीना चुनें *', 'Select Month *')}
                  value={fpMonth}
                  onChange={setFpMonth}
                  options={FP_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                />
                <CustomSelect
                  label={L('दिलेली सेवा *', 'दी गई सेवा *', 'Service Provided *')}
                  value={method}
                  onChange={setMethod}
                  options={FP_SERVICES}
                />
              </div>
              <div className="grid-2">
                <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={errors.village} />
                <VoiceInput label={L('पुढील भेटीची तारीख', 'अगली तारीख', 'Next Follow-up')} value={followUp} onChange={setFollowUp} placeholder="15 Jan 2027" />
              </div>
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#7B2FBE' }}>{t('save')}</button>
          </form>
        </div>
      )}
        </>
      )}
    </div>
  );
}
