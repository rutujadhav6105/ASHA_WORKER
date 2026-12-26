import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Printer, RefreshCw, Search, Wallet } from 'lucide-react';
import CustomSelect from './CustomSelect';
import ShareAnmChoButton from './ShareAnmChoButton';
import { useApp } from '../context/AppContext';
import { getAgeInMonths } from '../utils/immunizationSchedule';

const INCENTIVE_MONTHS = [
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

const OFFICIAL_INCENTIVE_SERVICES = [
  { sr: 1, key: 'record_keeping', mr: 'रेकॉर्ड कीपिंग दाखला', hi: 'रिकॉर्ड कीपिंग प्रमाणपत्र', en: 'Record Keeping Certificate', detail: '-', defaultRate: 1500, autoSource: 'fixed1' },
  { sr: 2, key: 'blood_sample', mr: 'रक्त नमुना', hi: 'रक्त नमूना', en: 'Blood Sample Collection', detail: '-', defaultRate: 15, autoSource: 'blood' },
  { sr: 3, key: 'support_group', mr: 'सपोर्ट ग्रुप', hi: 'सपोर्ट ग्रुप', en: 'Support Group Meeting', detail: '-', defaultRate: 150 },
  { sr: 4, key: 'imm_0_1', mr: 'नियमित लसीकरण', hi: 'नियमित टीकाकरण', en: 'Regular Immunization', detail: '० ते १ वयोगट (0–1 yr)', defaultRate: 100, autoSource: 'imm_0_1' },
  { sr: 5, key: 'imm_1_2', mr: 'नियमित लसीकरण', hi: 'नियमित टीकाकरण', en: 'Regular Immunization', detail: '१ ते २ वयोगट (1–2 yrs)', defaultRate: 75, autoSource: 'imm_1_2' },
  { sr: 6, key: 'dpt_booster', mr: 'डीपीटी बुस्टर', hi: 'डीपीटी बूस्टर', en: 'DPT Booster', detail: '५ ते ७ वयोगट (5–7 yrs)', defaultRate: 50, autoSource: 'dpt_5_7' },
  { sr: 7, key: 'jsy', mr: 'जननी सुरक्षा योजना', hi: 'जननी सुरक्षा योजना', en: 'Janani Suraksha Yojana (JSY)', detail: 'पूर्व / पश्चात / पूर्व-पश्चात (₹300/₹600)', defaultRate: 600, autoSource: 'jsy' },
  { sr: 9, key: 'hbyc', mr: 'HBYC', hi: 'HBYC', en: 'HBYC Visit', detail: '३ महिने ते १५ महिने (3–15 mos)', defaultRate: 50 },
  { sr: 10, key: 'vhnsc', mr: 'VHNSC', hi: 'VHNSC', en: 'VHNSC Meeting', detail: '-', defaultRate: 150 },
  { sr: 11, key: 'vhsnd', mr: 'VHSND', hi: 'VHSND', en: 'VHSND Session', detail: '-', defaultRate: 200 },
  { sr: 12, key: 'phone_bill', mr: 'फोन बिल', hi: 'फोन बिल', en: 'Phone / Mobile Allowance', detail: '-', defaultRate: 100, autoSource: 'fixed1' },
  { sr: 13, key: 'abortion', mr: 'गर्भपात', hi: 'गर्भपात', en: 'Abortion Follow-up', detail: '-', defaultRate: 150 },
  { sr: 14, key: 'nipi_6_59m', mr: 'निपी (NIPI)', hi: 'निपी (NIPI)', en: 'NIPI / IFA Supplementation', detail: '६ ते ५९ महिने (6–59 mos)', defaultRate: 100 },
  { sr: 15, key: 'nipi_20_49y', mr: 'निपी (NIPI)', hi: 'निपी (NIPI)', en: 'NIPI / WIFS', detail: '२० वर्ष ते ४९ वर्ष (20–49 yrs)', defaultRate: 50 },
  { sr: 16, key: 'hwc', mr: 'HWC', hi: 'HWC', en: 'HWC Monthly Incentive', detail: '-', defaultRate: 1000, autoSource: 'fixed1' },
  { sr: 17, key: 'spacing_2_3', mr: 'स्पेसिंग (दोन अपत्यातील अंतर)', hi: 'स्पेसिंग (2–3 वर्ष)', en: 'Birth Spacing (2–3 yrs)', detail: '२ - ३ वर्ष', defaultRate: 500, autoSource: 'spacing_2_3' },
  { sr: 18, key: 'spacing_3_4', mr: 'स्पेसिंग (दोन अपत्यातील अंतर)', hi: 'स्पेसिंग (3–4 वर्ष)', en: 'Birth Spacing (3–4 yrs)', detail: '३ - ४ वर्ष', defaultRate: 500, autoSource: 'spacing_3_4' },
  { sr: 19, key: 'ppiucd', mr: 'PPIUCD', hi: 'PPIUCD', en: 'PPIUCD Insertion Follow-up', detail: '-', defaultRate: 150, autoSource: 'ppiucd' },
  { sr: 20, key: 'mother_meeting', mr: 'माता बैठक', hi: 'माता बैठक', en: 'Mother Meeting', detail: '-', defaultRate: 100 },
  { sr: 21, key: 'asha_report', mr: 'आशा अहवाल', hi: 'आशा रिपोर्ट', en: 'ASHA Monthly Report', detail: '-', defaultRate: 150, autoSource: 'fixed1' },
  { sr: 22, key: 'adolescent_meeting', mr: 'किशोरवयीन मुलीची बैठक', hi: 'किशोरी बैठक', en: 'Adolescent Girls Meeting', detail: '-', defaultRate: 50 },
  { sr: 23, key: 'monthly_meeting', mr: 'आशा मासिक मीटिंग', hi: 'आशा मासिक मीटिंग', en: 'ASHA Monthly Meeting', detail: '-', defaultRate: 150, autoSource: 'fixed1' },
  { sr: 24, key: 'hbnc_250', mr: 'HBNC २५०/-', hi: 'HBNC 250/-', en: 'HBNC Newborn Visit (₹250)', detail: 'लाभार्थी भेट', defaultRate: 250, autoSource: 'hbnc' },
  { sr: 25, key: 'hbnc_125', mr: 'HBNC १२५/-', hi: 'HBNC 125/-', en: 'HBNC Visit (₹125)', detail: '-', defaultRate: 125 },
  { sr: 26, key: 'quarterly_meeting', mr: 'त्रैमासिक मीटिंग', hi: 'त्रैमासिक मीटिंग', en: 'Quarterly Meeting', detail: '-', defaultRate: 75 },
  { sr: 27, key: 'high_risk_anc', mr: 'High Risk ANC', hi: 'High Risk ANC', en: 'High Risk ANC Tracking', detail: '-', defaultRate: 300, autoSource: 'high_risk_anc' },
  { sr: 28, key: 'high_risk_pnc', mr: 'High Risk PNC', hi: 'High Risk PNC', en: 'High Risk PNC Tracking', detail: '-', defaultRate: 500 },
  { sr: 29, key: 'antara', mr: 'अंतरा', hi: 'अंतरा', en: 'Antara Injectable', detail: '-', defaultRate: 100, autoSource: 'antara' },
];

export default function IncentiveTrackerSection() {
  const {
    lang,
    t,
    user,
    visits,
    pregnantWomen,
    vaccines,
    enrolledSchemes,
    birthSpacingRecords,
    familyPlanning,
    registerEntries,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const idx = new Date().getMonth(); // 0=Jan..11=Dec
    const map = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return map[idx] || 'Dec';
  });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'Paid' | 'Pending'

  const [savedByMonth, setSavedByMonth] = useState(() => {
    try {
      const raw = localStorage.getItem('asha_incentive_tracker_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('asha_incentive_tracker_v1', JSON.stringify(savedByMonth));
    } catch {
      // ignore storage quota errors
    }
  }, [savedByMonth]);

  // Compute automatic beneficiary counts from live ASHA work modules
  const autoCounts = useMemo(() => {
    let imm0to1 = 0;
    let imm1to2 = 0;
    let dpt5to7 = 0;

    (vaccines || []).forEach((v) => {
      const givenCount = (v.schedule || []).filter((s) => s.given).length;
      if (givenCount === 0) return;
      const ageM = getAgeInMonths(v.dob);
      if (ageM < 12) imm0to1 += 1;
      else if (ageM <= 24) imm1to2 += 1;
      else if (ageM >= 60 && ageM <= 84) dpt5to7 += 1;
    });

    const jsyCount = (enrolledSchemes || []).filter((e) => e.schemeId === 'jsy').length;
    const highRiskAncCount = (pregnantWomen || []).filter((p) => p.risk === 'High Risk').length;
    const hbncCount = (visits || []).filter((v) => v.status === 'Completed').length;

    let spacing2to3 = 0;
    let spacing3to4 = 0;
    (birthSpacingRecords || []).forEach((r) => {
      const text = `${r.spacing || ''}`;
      if (text.includes('3+') || text.includes('३+') || text.includes('3 ')) spacing3to4 += 1;
      else spacing2to3 += 1;
    });

    const ppiucdCount = (familyPlanning || []).filter((f) =>
      `${f.method || ''}`.toLowerCase().includes('ppiucd')
    ).length;
    const antaraCount = (familyPlanning || []).filter((f) =>
      `${f.method || ''}`.toLowerCase().includes('antara') || `${f.method || ''}`.includes('अंतरा')
    ).length;

    const bloodCount = (registerEntries || []).filter(
      (r) => `${r.subPointLabel || ''}`.includes('रक्त') || `${r.subPointLabel || ''}`.toLowerCase().includes('blood')
    ).length;

    return {
      fixed1: 1,
      imm_0_1: imm0to1,
      imm_1_2: imm1to2,
      dpt_5_7: dpt5to7,
      jsy: jsyCount,
      high_risk_anc: highRiskAncCount,
      hbnc: hbncCount,
      spacing_2_3: spacing2to3,
      spacing_3_4: spacing3to4,
      ppiucd: ppiucdCount,
      antara: antaraCount,
      blood: bloodCount,
    };
  }, [vaccines, enrolledSchemes, pregnantWomen, visits, birthSpacingRecords, familyPlanning, registerEntries]);

  const monthOverrides = savedByMonth[selectedMonth] || {};

  const rows = useMemo(() => {
    return OFFICIAL_INCENTIVE_SERVICES.map((svc) => {
      const ov = monthOverrides[svc.key] || {};
      const autoQty = svc.autoSource ? autoCounts[svc.autoSource] ?? 0 : 0;
      const qty = ov.qty !== undefined ? ov.qty : autoQty;
      const rate = ov.rate !== undefined ? ov.rate : svc.defaultRate;
      const status = ov.status || (qty > 0 ? 'Pending' : 'Pending');
      const total = (Number(qty) || 0) * (Number(rate) || 0);
      const isAuto = Boolean(svc.autoSource) && ov.qty === undefined && autoQty > 0;

      return {
        ...svc,
        title: svc[lang] || svc.mr,
        autoQty,
        qty,
        rate,
        total,
        status,
        isAuto,
      };
    });
  }, [monthOverrides, autoCounts, lang]);

  const updateRow = (key, patch) => {
    setSavedByMonth((prev) => ({
      ...prev,
      [selectedMonth]: {
        ...(prev[selectedMonth] || {}),
        [key]: {
          ...((prev[selectedMonth] || {})[key] || {}),
          ...patch,
        },
      },
    }));
  };

  const resetMonthToAuto = () => {
    setSavedByMonth((prev) => {
      const next = { ...prev };
      delete next[selectedMonth];
      return next;
    });
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter === 'active' && r.qty <= 0) return false;
      if ((statusFilter === 'Paid' || statusFilter === 'Pending') && (r.qty <= 0 || r.status !== statusFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        String(r.sr).includes(q)
      );
    });
  }, [rows, query, statusFilter]);

  const totalEarned = rows.filter((r) => r.status === 'Paid').reduce((s, r) => s + r.total, 0);
  const totalPending = rows.filter((r) => r.status !== 'Paid').reduce((s, r) => s + r.total, 0);
  const grandTotal = totalEarned + totalPending;

  const monthObj = INCENTIVE_MONTHS.find((m) => m.id === selectedMonth) || INCENTIVE_MONTHS[0];
  const monthLabel = monthObj[lang] || monthObj.mr;

  const shareSummary = rows
    .filter((r) => r.qty > 0)
    .map((r) => `${r.sr}. ${r.title}: ${r.qty} × ₹${r.rate} = ₹${r.total}`)
    .join('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header + Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wallet size={20} color="#7B2FBE" /> {t('navEarnings')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>
            {L(
              'कामाच्या नोंदीवरून स्वयंचलित मासिक मोबदला तक्ता (आशा / CHO / MO)',
              'कार्य रिकॉर्ड के अनुसार स्वचालित मासिक मानदेय पत्रक',
              'Automatic monthly incentive claim tracker synced from work records'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={`${t('navEarnings')} (${monthLabel})`}
            accentColor="#7B2FBE"
            summaryText={`${user?.name || 'ASHA'} (${monthLabel}) - Total: ₹${grandTotal}\n${shareSummary}`}
          />
          <button type="button" className="nav-pill-btn" onClick={resetMonthToAuto}>
            <RefreshCw size={14} /> {L('कामावरून सिंक करा', 'कार्य से सिंक करें', 'Auto-Sync Work')}
          </button>
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
        <div className="form-card" style={{ padding: 14, background: 'linear-gradient(135deg, #7B2FBE, #5B21B6)', color: '#fff' }}>
          <div style={{ fontSize: 11.5, opacity: 0.9 }}>{L('एकूण मासिक मोबदला', 'कुल मासिक मानदेय', 'Total Monthly Claim')}</div>
          <div style={{ fontSize: 23, fontWeight: 800, marginTop: 4 }}>₹{grandTotal.toLocaleString()}</div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{L('मिळालेले मानधन (Paid)', 'प्राप्त राशि (Paid)', 'Total Earned (Paid)')}</div>
          <div style={{ fontSize: 23, fontWeight: 800, color: '#0D7A45', marginTop: 4 }}>₹{totalEarned.toLocaleString()}</div>
        </div>
        <div className="form-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{L('येणे बाकी (Pending)', 'बाकी भुगतान (Pending)', 'Pending Payment')}</div>
          <div style={{ fontSize: 23, fontWeight: 800, color: '#FF6B2B', marginTop: 4 }}>₹{totalPending.toLocaleString()}</div>
        </div>
      </div>

      {/* Claim Letter Header + Month Selector + Filter */}
      <div className="form-card" style={{ padding: 14 }}>
        <div className="grid-2" style={{ gap: 12, marginBottom: 10 }}>
          <CustomSelect
            label={L('माहे (महिना निवडा)', 'माह चुनें', 'Select Claim Month')}
            value={selectedMonth}
            onChange={setSelectedMonth}
            options={INCENTIVE_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
          />
          <div className="field-wrap">
            <label className="field-label">{L('सेवा शोधा', 'सेवा खोजें', 'Search Service')}</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={L('सेवेचे नाव किंवा अ.क्र. शोधा...', 'सेवा का नाम खोजें...', 'Search service or sr. no...')}
                className="text-input"
                style={{ paddingRight: 34 }}
              />
              <Search size={15} color="#94A3B8" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
            {L('नाव', 'नाम', 'Name')}: <strong style={{ color: 'var(--text)' }}>{user?.name || 'ASHA Worker'}</strong> •{' '}
            {L('माहे', 'माह', 'Month')}: <strong style={{ color: 'var(--text)' }}>{monthLabel}</strong>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: L('सर्व (२८)', 'सभी (28)', 'All (28)') },
              { id: 'active', label: L('फक्त कामे (>0)', 'केवल सक्रिय (>0)', 'Active (>0)') },
              { id: 'Pending', label: t('pending') },
              { id: 'Paid', label: t('paid') },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`lang-btn ${statusFilter === f.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)', padding: '5px 11px', background: statusFilter === f.id ? '#7B2FBE' : '#fff' }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="mobile-card-list">
        {filteredRows.map((r) => (
          <div key={r.key} className="form-card" style={{ padding: 13, borderLeft: `4px solid ${r.status === 'Paid' ? '#1A9E5C' : '#7B2FBE'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
                  अ.क्र. {r.sr} {r.detail !== '-' ? `• ${r.detail}` : ''}
                </div>
                <strong style={{ fontSize: 14 }}>{r.title}</strong>
                {r.isAuto && (
                  <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>
                    {L('कामावरून सिंक', 'ऑटो सिंक', 'Auto')}
                  </span>
                )}
              </div>
              <strong style={{ fontSize: 15, color: '#7B2FBE' }}>₹{r.total.toLocaleString()}</strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginTop: 10, alignItems: 'end' }}>
              <div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700, marginBottom: 3 }}>{L('प्रती लाभार्थी (₹)', 'दर (₹)', 'Rate (₹)')}</div>
                <input
                  type="number"
                  min={0}
                  value={r.rate}
                  onChange={(e) => updateRow(r.key, { rate: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                  className="text-input"
                  style={{ padding: '6px 8px', fontSize: 13 }}
                />
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 700, marginBottom: 3 }}>{L('लाभार्थी संख्या', 'लाभार्थी संख्या', 'Beneficiaries')}</div>
                <input
                  type="number"
                  min={0}
                  value={r.qty}
                  onChange={(e) => updateRow(r.key, { qty: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                  className="text-input"
                  style={{ padding: '6px 8px', fontSize: 13 }}
                />
              </div>
              <button
                type="button"
                onClick={() => updateRow(r.key, { status: r.status === 'Paid' ? 'Pending' : 'Paid' })}
                style={{
                  border: 'none',
                  borderRadius: 10,
                  padding: '8px 10px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: r.status === 'Paid' ? '#E8F8F0' : '#FFF3E0',
                  color: r.status === 'Paid' ? '#0D7A45' : '#E65100',
                }}
              >
                {r.status === 'Paid' ? t('paid') : t('pending')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Official Register Table */}
      <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 740, fontSize: 12.5 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px 8px', width: 52 }}>{L('अ.क्र.', 'क्र.सं.', 'Sr.')}</th>
              <th style={{ padding: '10px 8px' }}>{L('सेवा', 'सेवा', 'Service')}</th>
              <th style={{ padding: '10px 8px' }}>{L('देलेली सेवा', 'दी गई सेवा', 'Service Details')}</th>
              <th style={{ padding: '10px 8px', width: 125 }}>{L('प्रती लाभार्थी मोबदला', 'प्रति लाभार्थी दर', 'Rate (₹)')}</th>
              <th style={{ padding: '10px 8px', width: 115 }}>{L('लाभार्थी संख्या', 'लाभार्थी संख्या', 'Beneficiaries')}</th>
              <th style={{ padding: '10px 8px', width: 110, textAlign: 'right' }}>{L('मोबदला', 'कुल राशि', 'Amount (₹)')}</th>
              <th style={{ padding: '10px 8px', width: 100, textAlign: 'center' }}>{L('स्थिती', 'स्थिति', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((r) => (
              <tr key={r.key} style={{ borderBottom: '1px solid var(--border)', background: r.qty > 0 ? '#FFFFFF' : '#FAFBFC' }}>
                <td style={{ padding: '8px', fontWeight: 700 }}>{r.sr}</td>
                <td style={{ padding: '8px', fontWeight: 700 }}>
                  {r.title}
                  {r.isAuto && (
                    <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>
                      {L('ऑटो', 'ऑटो', 'Auto')}
                    </span>
                  )}
                </td>
                <td style={{ padding: '8px', color: 'var(--muted)' }}>{r.detail}</td>
                <td style={{ padding: '6px 8px' }}>
                  <input
                    type="number"
                    min={0}
                    value={r.rate}
                    onChange={(e) => updateRow(r.key, { rate: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="text-input"
                    style={{ padding: '5px 8px', fontSize: 12.5, width: 95 }}
                  />
                </td>
                <td style={{ padding: '6px 8px' }}>
                  <input
                    type="number"
                    min={0}
                    value={r.qty}
                    onChange={(e) => updateRow(r.key, { qty: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="text-input"
                    style={{ padding: '5px 8px', fontSize: 12.5, width: 85 }}
                  />
                </td>
                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 800, color: r.total > 0 ? '#7B2FBE' : 'var(--muted)' }}>
                  ₹{r.total.toLocaleString()}
                </td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => updateRow(r.key, { status: r.status === 'Paid' ? 'Pending' : 'Paid' })}
                    style={{
                      border: 'none',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: r.status === 'Paid' ? '#E8F8F0' : '#FFF3E0',
                      color: r.status === 'Paid' ? '#0D7A45' : '#E65100',
                    }}
                  >
                    {r.status === 'Paid' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> {t('paid')}
                      </span>
                    ) : (
                      t('pending')
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: '#F3E8FF', borderTop: '2px solid #D8B4FE' }}>
              <td colSpan={5} style={{ padding: '10px 12px', fontWeight: 800, textAlign: 'right', color: '#5B21B6' }}>
                {L('एकूण मोबदला', 'कुल मानदेय', 'Grand Total')}:
              </td>
              <td style={{ padding: '10px 8px', fontWeight: 800, textAlign: 'right', fontSize: 15, color: '#5B21B6' }}>
                ₹{grandTotal.toLocaleString()}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Official Signature Footer */}
      <div className="form-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-around', fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
        <span>{L('आशा', 'आशा', 'ASHA')}</span>
        <span>CHO</span>
        <span>MO</span>
      </div>
    </div>
  );
}
