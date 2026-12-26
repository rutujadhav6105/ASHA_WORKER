import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Baby,
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  FileText,
  HeartHandshake,
  HeartPulse,
  Home,
  Pill,
  Sparkles,
  Stethoscope,
  Syringe,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import PastMonthReportCalendar from '../components/PastMonthReportCalendar';
import { useApp } from '../context/AppContext';

function DonutChart({ value, total, color, bg = '#EEF2F6', label, sub }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle cx="42" cy="42" r={r} fill="none" stroke={bg} strokeWidth="9" />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform="rotate(-90 42 42)"
            style={{ transition: 'stroke-dashoffset 0.45s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            fontWeight: 800,
            color,
          }}
        >
          {pct}%
        </div>
      </div>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

function summarizeMembers(members = []) {
  let male = 0;
  let female = 0;
  let senior = 0;
  let childrenBelow5 = 0;
  let teenagersBelow18 = 0;

  members.forEach((m) => {
    const ageNum = parseInt(m.age, 10);
    const hasAge = !Number.isNaN(ageNum);
    const g = (m.gender || '').trim();

    if (g === 'पुरुष' || g.toLowerCase() === 'male') male += 1;
    else if (g === 'स्त्री' || g.toLowerCase() === 'female') female += 1;

    if (hasAge) {
      if (ageNum >= 60) senior += 1;
      if (ageNum < 5) childrenBelow5 += 1;
      else if (ageNum < 18) teenagersBelow18 += 1;
    }
  });

  return {
    total: members.length,
    male,
    female,
    senior,
    childrenBelow5,
    teenagersBelow18,
  };
}

export default function DashboardHomePage({ onNavigate }) {
  const {
    lang,
    t,
    user,
    visits,
    pregnantWomen,
    vaccines,
    medicines,
    beneficiaries,
    childRecords,
    familyPlanning,
    familySurveys,
    seniorCitizens,
    dailyReports,
    enrolledSchemes,
    supervisorAlerts,
    registeredUsers,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [showFamilyTable, setShowFamilyTable] = useState(true);

  const stats = useMemo(() => {
    const completedVisits = visits.filter((v) => v.status === 'Completed').length;
    const pendingVisits = visits.length - completedVisits;
    const highRisk = pregnantWomen.filter((p) => p.risk === 'High Risk').length;
    const normalPreg = pregnantWomen.length - highRisk;
    const upToDateVaccines = vaccines.filter((v) => v.status === 'Up to Date').length;
    const overdueVaccines = vaccines.length - upToDateVaccines;
    const inStockMeds = medicines.filter((m) => m.status === 'In Stock').length;
    const lowStockMeds = medicines.filter((m) => m.status === 'Low Stock').length;
    const outStockMeds = medicines.filter((m) => m.status === 'Out of Stock').length;
    const vitalCount =
      (dailyReports.marriage?.length ?? 0) +
      (dailyReports.birth?.length ?? 0) +
      (dailyReports.death?.length ?? 0);

    return {
      completedVisits,
      pendingVisits,
      highRisk,
      normalPreg,
      upToDateVaccines,
      overdueVaccines,
      inStockMeds,
      lowStockMeds,
      outStockMeds,
      vitalCount,
    };
  }, [visits, pregnantWomen, vaccines, medicines, dailyReports]);

  const familyStats = useMemo(() => {
    const allMembers = (familySurveys || []).flatMap((f) => f.members || []);
    const summary = summarizeMembers(allMembers);
    const perFamily = (familySurveys || []).map((f) => ({
      ...f,
      summary: summarizeMembers(f.members || []),
    }));
    return {
      totalFamilies: (familySurveys || []).length,
      ...summary,
      seniorCareCount: (seniorCitizens || []).length,
      perFamily,
    };
  }, [familySurveys, seniorCitizens]);

  const quickStats = [
    {
      label: t('navVisits'),
      value: `${stats.completedVisits}/${visits.length}`,
      sub: t('completedToday'),
      color: '#1A9E5C',
      bg: '#E8F8F0',
      route: 'visits',
      icon: Home,
    },
    {
      label: t('navMahila'),
      value: pregnantWomen.length,
      sub: `${stats.highRisk} ${t('highRisk')}`,
      color: '#D81B60',
      bg: '#FCE4EC',
      route: 'maternal',
      icon: HeartPulse,
    },
    {
      label: t('navVaccine'),
      value: vaccines.length,
      sub: `${stats.overdueVaccines} ${t('overdue')}`,
      color: '#00897B',
      bg: '#E0F2F1',
      route: 'vaccine',
      icon: Syringe,
    },
    {
      label: t('navMedicine'),
      value: medicines.length,
      sub: `${stats.lowStockMeds + stats.outStockMeds} ${t('lowOut')}`,
      color: '#FF6B2B',
      bg: '#FFF0EA',
      route: 'medicine',
      icon: Pill,
    },
  ];

  const quickActions = [
    { id: 'registers', label: t('navRegisters'), icon: BookOpen, color: '#1A9E5C' },
    { id: 'child-health', label: t('navChildHealth'), icon: Baby, color: '#1565C0' },
    { id: 'senior-care', label: t('navSeniorCare'), icon: Stethoscope, color: '#0288D1' },
    { id: 'family-planning', label: t('navFamily'), icon: HeartHandshake, color: '#7B2FBE' },
    { id: 'bpl-list', label: L('BPL कुटुंब यादी', 'BPL सूची', 'BPL List'), icon: BadgeCheck, color: '#D97706' },
    { id: 'daily-report', label: t('navDailyReport'), icon: ClipboardList, color: '#37474F' },
    { id: 'ai-assistant', label: t('navAi'), icon: Sparkles, color: '#00897B' },
    { id: 'schemes', label: t('navSchemes'), icon: FileText, color: '#FF6B2B' },
    { id: 'earnings', label: t('navEarnings'), icon: Wallet, color: '#7B2FBE' },
  ];

  const moduleBars = [
    { id: 'visits', label: L('गृहभेटी', 'भेंट', 'Visits'), count: visits.length, color: '#1A9E5C' },
    { id: 'maternal', label: L('महिला', 'महिला', 'Mahila'), count: pregnantWomen.length, color: '#D81B60' },
    { id: 'vaccine', label: L('लसीकरण', 'टीका', 'Vaccines'), count: vaccines.length, color: '#00897B' },
    { id: 'child-health', label: L('बाल आरोग्य', 'बाल स्वास्थ्य', 'Child'), count: childRecords.length, color: '#1565C0' },
    { id: 'family-planning', label: L('कुटुंब सर्वेक्षण', 'परिवार', 'Families'), count: familyStats.totalFamilies, color: '#7B2FBE' },
    { id: 'senior-care', label: L('ज्येष्ठ नागरिक', 'वरिष्ठ नागरिक', 'Seniors'), count: seniorCitizens.length, color: '#0288D1' },
    { id: 'beneficiaries', label: L('लाभार्थी', 'लाभार्थी', 'Beneficiaries'), count: beneficiaries.length, color: '#0097A7' },
    { id: 'schemes', label: L('योजना', 'योजना', 'Schemes'), count: enrolledSchemes.length, color: '#FF6B2B' },
    { id: 'daily-report', label: L('दैनिक नोंद', 'दैनिक', 'Vitals'), count: stats.vitalCount, color: '#37474F' },
  ];

  const maxBar = Math.max(4, ...moduleBars.map((b) => b.count));

  const insights = [
    stats.overdueVaccines > 0 && {
      title: L(
        `${stats.overdueVaccines} बालकांचे लसीकरण प्रलंबित आहे`,
        `${stats.overdueVaccines} बच्चों का टीकाकरण बाकी है`,
        `${stats.overdueVaccines} child vaccination(s) overdue`
      ),
      color: '#E53935',
      bg: '#FFEBEE',
      route: 'vaccine',
    },
    stats.highRisk > 0 && {
      title: L(
        `${stats.highRisk} उच्च धोका गर्भवती महिलांचे निरीक्षण आवश्यक`,
        `${stats.highRisk} उच्च जोखिम गर्भवती महिलाओं पर ध्यान आवश्यक`,
        `${stats.highRisk} high-risk pregnancy case(s) need follow-up`
      ),
      color: '#D81B60',
      bg: '#FCE4EC',
      route: 'maternal',
    },
    stats.lowStockMeds + stats.outStockMeds > 0 && {
      title: L(
        `${stats.lowStockMeds + stats.outStockMeds} औषधांचा साठा कमी किंवा संपला आहे`,
        `${stats.lowStockMeds + stats.outStockMeds} दवाओं का स्टॉक कम या समाप्त है`,
        `${stats.lowStockMeds + stats.outStockMeds} medicine(s) low or out of stock`
      ),
      color: '#FF6B2B',
      bg: '#FFF0EA',
      route: 'medicine',
    },
  ].filter(Boolean);

  const familyCards = [
    {
      label: L('एकूण कुटुंबे', 'कुल परिवार', 'Total Families'),
      value: familyStats.totalFamilies,
      sub: `${familyStats.total} ${L('एकूण सदस्य', 'कुल सदस्य', 'Total Members')}`,
      color: '#7B2FBE',
      bg: '#F3E8FF',
    },
    {
      label: L('पुरुष (Male)', 'पुरुष (Male)', 'Male'),
      value: familyStats.male,
      sub: familyStats.total ? `${Math.round((familyStats.male / familyStats.total) * 100)}%` : '0%',
      color: '#1565C0',
      bg: '#E3F2FD',
    },
    {
      label: L('महिला (Female)', 'महिला (Female)', 'Female'),
      value: familyStats.female,
      sub: familyStats.total ? `${Math.round((familyStats.female / familyStats.total) * 100)}%` : '0%',
      color: '#D81B60',
      bg: '#FCE4EC',
    },
    {
      label: L('ज्येष्ठ नागरिक (६०+)', 'वरिष्ठ नागरिक (60+)', 'Senior Citizens (60+)'),
      value: familyStats.senior,
      sub: `${L('आरोग्य नोंदणी', 'पंजीकृत', 'Care Register')}: ${familyStats.seniorCareCount}`,
      color: '#0288D1',
      bg: '#E1F5FE',
    },
    {
      label: L('५ वर्षांखालील बालके', '5 वर्ष से कम बच्चे', 'Children (< 5 yrs)'),
      value: familyStats.childrenBelow5,
      sub: L('वय ० ते ४ वर्षे', 'आयु 0 से 4 वर्ष', 'Age 0–4 years'),
      color: '#1A9E5C',
      bg: '#E8F8F0',
    },
    {
      label: L('१८ वर्षांखालील किशोरवयीन', '18 वर्ष से कम किशोर', 'Teenagers (< 18 yrs)'),
      value: familyStats.teenagersBelow18,
      sub: L('वय ५ ते १७ वर्षे', 'आयु 5 से 17 वर्ष', 'Age 5–17 years'),
      color: '#FF6B2B',
      bg: '#FFF0EA',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Welcome Banner */}
      <div className="hero-banner" style={{ marginBottom: 0 }}>
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div
          className="hero-content"
          style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, width: '100%' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="hero-icon-wrap">
              <HeartPulse size={28} />
            </div>
            <div>
              <span className="hero-badge">
                {L('डॅशबोर्ड व विश्लेषण', 'डैशबोर्ड और विश्लेषण', 'Dashboard & Analytics')}
              </span>
              <h2 className="hero-title">
                {t('welcomeUser')}, {user?.name || (lang === 'en' ? 'ASHA Didi' : 'आशा दीदी')}!
              </h2>
              <p className="hero-desc">
                {user?.village ? `${user.village}, ${user.subDistrict}, ${user.district}` : t('appSubtitle')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="nav-pill-btn" onClick={() => onNavigate('reports')}>
              <BarChart3 size={15} /> {t('navReports')}
            </button>
          </div>
        </div>
      </div>

      {/* Supervisor Oversight Panel (visible when logged in as Supervisor) */}
      {user?.role === 'supervisor' && (
        <div className="form-card" style={{ padding: 16, borderLeft: '4px solid #FF6B2B', background: '#FFFBF7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 999, background: '#FFF0EA', color: '#FF6B2B' }}>
                {L('पर्यवेक्षक भूमिका सक्रिय', 'सुपरवाइज़र भूमिका सक्रिय', 'Supervisor Role Active')} • {user?.id || 'SUP-WAR01'}
              </span>
              <h3 style={{ margin: '6px 0 0', fontSize: 16, fontWeight: 800 }}>
                {L('ब्लॉक / PHC पर्यवेक्षण डॅशबोर्ड', 'ब्लॉक / PHC पर्यवेक्षण डैशबोर्ड', 'Block / PHC Supervisor Oversight')}
              </h3>
            </div>
            <button
              type="button"
              className="nav-pill-btn"
              style={{ background: '#FF6B2B', color: '#fff', borderColor: '#FF6B2B' }}
              onClick={() => onNavigate('supervisor')}
            >
              <Users size={14} /> {t('navSupervisor')} ({supervisorAlerts.length})
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10 }}>
            <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>{L('नोंदणीकृत आशा', 'पंजीकृत आशा', 'Registered ASHAs')}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#1A9E5C', marginTop: 2 }}>
                {(registeredUsers || []).filter((u) => u.role === 'asha').length || 1}
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>{L('उच्च धोका माता', 'उच्च जोखिम माताएं', 'High-Risk Mothers')}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#D81B60', marginTop: 2 }}>{stats.highRisk}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>{L('थकीत लसीकरण', 'बकाया टीकाकरण', 'Overdue Vaccines')}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#E53935', marginTop: 2 }}>{stats.overdueVaccines}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>{L('आशा सूचना (Alerts)', 'आशा अलर्ट', 'ASHA Alerts')}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#FF6B2B', marginTop: 2 }}>{supervisorAlerts.length}</div>
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        {quickStats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => onNavigate(s.route)}
              style={{
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 14,
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: s.bg,
                    color: s.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={18} />
                </span>
                <strong style={{ fontSize: 20, color: s.color }}>{s.value}</strong>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{s.label}</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Past 1 Month Day-Wise Report Calendar */}
      <PastMonthReportCalendar mode="dashboard" onNavigate={onNavigate} />

      {/* Detailed Family & Population Demographics */}
      <div className="form-card" style={{ padding: 16 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} color="#7B2FBE" />
              {L(
                'कुटुंबांची सविस्तर माहिती व लोकसंख्या विश्लेषण',
                'परिवारों की विस्तृत जानकारी और जनसंख्या विश्लेषण',
                'Detailed Family Information & Population Breakdown'
              )}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--muted)' }}>
              {L(
                'पुरुष, महिला, ज्येष्ठ नागरिक (६०+), ५ वर्षांखालील बालके व १८ वर्षांखालील किशोरवयीन',
                'पुरुष, महिला, वरिष्ठ नागरिक (60+), 5 वर्ष से कम बच्चे और 18 वर्ष से कम किशोर',
                'Male, Female, Senior Citizens (60+), Children below 5 years & Teenagers below 18 years'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => setShowFamilyTable((v) => !v)}
            >
              {showFamilyTable
                ? L('तक्ता लपवा', 'तालिका छिपाएं', 'Hide Family List')
                : L('तक्ता पहा', 'तालिका देखें', 'Show Family List')}
            </button>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => onNavigate('family-planning')}
              style={{ background: '#F3E8FF', color: '#7B2FBE', borderColor: '#D8B4FE' }}
            >
              <UserCheck size={14} /> {L('कुटुंब सर्वेक्षण', 'परिवार सर्वेक्षण', 'Family Survey')}
            </button>
          </div>
        </div>

        {/* 6 Demographic Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          {familyCards.map((c) => (
            <div
              key={c.label}
              style={{
                background: c.bg,
                borderRadius: 14,
                padding: '12px 13px',
                border: `1px solid ${c.color}22`,
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 700, color: c.color }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', margin: '4px 0 2px' }}>
                {c.value}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>{c.sub}</div>
            </div>
          ))}
        </div>

        {/* Family-wise Detailed Table / Mobile Cards */}
        {showFamilyTable && (
          <div style={{ marginTop: 14 }}>
            {familyStats.perFamily.length === 0 ? (
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: '#F8FAFC',
                  border: '1px dashed var(--border)',
                  textAlign: 'center',
                  fontSize: 13,
                  color: 'var(--muted)',
                }}
              >
                {L(
                  'अद्याप कोणतेही कुटुंब सर्वेक्षण नोंदवलेले नाही. "कुटुंब सर्वेक्षण" वर क्लिक करून कुटुंब जोडा.',
                  'अभी तक कोई परिवार सर्वेक्षण दर्ज नहीं है। "परिवार सर्वेक्षण" पर क्लिक करके परिवार जोड़ें।',
                  'No family surveys recorded yet. Click "Family Survey" to add families and members.'
                )}
              </div>
            ) : (
              <>
                <div className="desktop-only" style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1.5px solid var(--border)', textAlign: 'left' }}>
                        <th style={{ padding: '9px 10px' }}>{L('कुटुंब प्रमुख', 'परिवार मुखिया', 'Head of Family')}</th>
                        <th style={{ padding: '9px 10px' }}>{L('पत्ता / संपर्क', 'पता / मोबाइल', 'Address / Mobile')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center' }}>{L('एकूण', 'कुल', 'Total')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center', color: '#1565C0' }}>{L('पुरुष', 'पुरुष', 'Male')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center', color: '#D81B60' }}>{L('महिला', 'महिला', 'Female')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center', color: '#0288D1' }}>{L('ज्येष्ठ (६०+)', 'वरिष्ठ (60+)', 'Senior (60+)')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center', color: '#1A9E5C' }}>{L('बालके (<५)', 'बच्चे (<5)', 'Child (<5)')}</th>
                        <th style={{ padding: '9px 10px', textAlign: 'center', color: '#FF6B2B' }}>{L('किशोर (<१८)', 'किशोर (<18)', 'Teen (<18)')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {familyStats.perFamily.map((f) => (
                        <tr key={f.id} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '9px 10px', fontWeight: 700 }}>{f.headName}</td>
                          <td style={{ padding: '9px 10px', color: 'var(--muted)' }}>
                            {f.address}
                            {f.mobile ? ` • ${f.mobile}` : ''}
                          </td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 800 }}>{f.summary.total}</td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1565C0' }}>{f.summary.male}</td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#D81B60' }}>{f.summary.female}</td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#0288D1' }}>{f.summary.senior}</td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1A9E5C' }}>{f.summary.childrenBelow5}</td>
                          <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#FF6B2B' }}>{f.summary.teenagersBelow18}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mobile-only stack-12">
                  {familyStats.perFamily.map((f) => (
                    <div
                      key={f.id}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: '#F8FAFC',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <strong style={{ fontSize: 13.5 }}>{f.headName}</strong>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#7B2FBE' }}>
                          {f.summary.total} {L('सदस्य', 'सदस्य', 'Members')}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 8 }}>
                        {f.address}
                        {f.mobile ? ` • ${f.mobile}` : ''}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11, fontWeight: 700 }}>
                        <span style={{ padding: '3px 8px', borderRadius: 999, background: '#E3F2FD', color: '#1565C0' }}>
                          {L('पुरुष', 'पुरुष', 'Male')}: {f.summary.male}
                        </span>
                        <span style={{ padding: '3px 8px', borderRadius: 999, background: '#FCE4EC', color: '#D81B60' }}>
                          {L('महिला', 'महिला', 'Female')}: {f.summary.female}
                        </span>
                        <span style={{ padding: '3px 8px', borderRadius: 999, background: '#E1F5FE', color: '#0288D1' }}>
                          {L('ज्येष्ठ', 'वरिष्ठ', 'Senior 60+')}: {f.summary.senior}
                        </span>
                        <span style={{ padding: '3px 8px', borderRadius: 999, background: '#E8F8F0', color: '#1A9E5C' }}>
                          {L('बालके <५', 'बच्चे <5', '<5 yrs')}: {f.summary.childrenBelow5}
                        </span>
                        <span style={{ padding: '3px 8px', borderRadius: 999, background: '#FFF0EA', color: '#FF6B2B' }}>
                          {L('किशोर <१८', 'किशोर <18', '<18 yrs')}: {f.summary.teenagersBelow18}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="form-card" style={{ padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800 }}>{t('quickActions')}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))', gap: 10 }}>
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onNavigate(a.id)}
                style={{
                  border: '1px solid var(--border)',
                  background: '#F8FAFC',
                  borderRadius: 14,
                  padding: '12px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: `${a.color}18`,
                    color: a.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={19} />
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', textAlign: 'center' }}>
                  {a.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Analytics Section (Merged from Analysis Dashboard) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={19} color="#1A9E5C" /> {t('navAnalysis')}
        </h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: L('सर्व विभाग', 'सभी विभाग', 'All Modules') },
            { id: 'health', label: L('मातृ व बाल आरोग्य', 'मातृ एवं बाल स्वास्थ्य', 'Maternal & Child') },
            { id: 'stock', label: L('औषधे व भेटी', 'दवा व भेंट', 'Stock & Visits') },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedMetric(f.id)}
              className={`lang-btn ${selectedMetric === f.id ? 'active' : ''}`}
              style={{
                border: '1px solid var(--border)',
                padding: '6px 12px',
                background: selectedMetric === f.id ? 'var(--green)' : '#fff',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Percentage Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              {L('गृहभेट पूर्णता', 'भेंट पूर्णता', 'Visit Completion')}
            </span>
            <Home size={17} color="#1A9E5C" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#1A9E5C', marginTop: 6 }}>
            {visits.length ? Math.round((stats.completedVisits / visits.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.completedVisits}/{visits.length} {t('completed')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              {L('उच्च धोका माता', 'उच्च जोखिम माताएं', 'High-Risk Mothers')}
            </span>
            <HeartPulse size={17} color="#D81B60" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#D81B60', marginTop: 6 }}>
            {stats.highRisk}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {pregnantWomen.length} {L('एकूण नोंदणीकृत', 'कुल पंजीकृत', 'total registered')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              {L('लसीकरण प्रमाण', 'टीकाकरण दर', 'Vaccine Coverage')}
            </span>
            <Syringe size={17} color="#00897B" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#00897B', marginTop: 6 }}>
            {vaccines.length ? Math.round((stats.upToDateVaccines / vaccines.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.overdueVaccines} {t('overdue')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
              {L('औषध उपलब्धता', 'दवा उपलब्धता', 'Stock Availability')}
            </span>
            <Pill size={17} color="#FF6B2B" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FF6B2B', marginTop: 6 }}>
            {medicines.length ? Math.round((stats.inStockMeds / medicines.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.lowStockMeds + stats.outStockMeds} {t('lowOut')}
          </div>
        </div>
      </div>

      {/* Donut Ring Breakdowns */}
      {(selectedMetric === 'all' || selectedMetric === 'health' || selectedMetric === 'stock') && (
        <div className="form-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={17} color="#1A9E5C" /> {L('प्रमुख आरोग्य निर्देशांक', 'प्रमुख स्वास्थ्य संकेतक', 'Key Health Indicators')}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
            <DonutChart
              value={stats.completedVisits}
              total={visits.length}
              color="#1A9E5C"
              label={t('navVisits')}
              sub={`${stats.completedVisits} ${t('completed')} • ${stats.pendingVisits} ${t('pending')}`}
            />
            <DonutChart
              value={stats.upToDateVaccines}
              total={vaccines.length}
              color="#00897B"
              label={t('navVaccine')}
              sub={`${stats.upToDateVaccines} ${t('upToDate')} • ${stats.overdueVaccines} ${t('overdue')}`}
            />
            <DonutChart
              value={stats.normalPreg}
              total={pregnantWomen.length}
              color="#D81B60"
              label={t('navMahila')}
              sub={`${stats.normalPreg} ${t('normal')} • ${stats.highRisk} ${t('highRisk')}`}
            />
          </div>
        </div>
      )}

      {/* Module Activity Bar Chart */}
      {(selectedMetric === 'all' || selectedMetric === 'health') && (
        <div className="form-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={17} color="#1565C0" /> {L('विभागनिहाय नोंदी तुलना', 'विभागवार रिकॉर्ड तुलना', 'Module-wise Records Comparison')}
          </h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 185, overflowX: 'auto', paddingTop: 18 }}>
            {moduleBars.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onNavigate(b.id)}
                style={{
                  flex: '1 0 64px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 800, color: b.color }}>{b.count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 42,
                    height: `${Math.max(10, Math.round((b.count / maxBar) * 120))}px`,
                    background: b.color,
                    borderRadius: '8px 8px 3px 3px',
                    transition: 'height 0.35s ease',
                  }}
                />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textAlign: 'center' }}>
                  {b.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Medicine Stock Health + Actionable Alerts */}
      <div className="grid-2">
        <div className="form-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 800 }}>
            {L('औषध साठा स्थिती', 'दवा स्टॉक स्थिति', 'Medicine Stock Breakdown')}
          </h3>
          {[
            { label: t('inStock'), count: stats.inStockMeds, color: '#1A9E5C' },
            { label: t('lowStock'), count: stats.lowStockMeds, color: '#FF6B2B' },
            { label: t('outOfStock'), count: stats.outStockMeds, color: '#E53935' },
          ].map((row) => (
            <div key={row.label} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                <span>{row.label}</span>
                <span style={{ color: row.color }}>{row.count}</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${medicines.length ? Math.round((row.count / medicines.length) * 100) : 0}%`,
                    background: row.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="form-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 800 }}>
            {L('तात्काळ कृती सूचना', 'तत्काल कार्रवाई अलर्ट', 'Priority Action Insights')}
          </h3>
          {insights.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0D7A45', fontSize: 13, fontWeight: 600 }}>
              <Activity size={18} />
              {L('सर्व कामे अद्ययावत आहेत!', 'सभी कार्य अद्यतन हैं!', 'All tasks are up to date!')}
            </div>
          ) : (
            <div className="stack-12">
              {insights.map((ins, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onNavigate(ins.route)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1px solid ${ins.color}33`,
                    background: ins.bg,
                    color: ins.color,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} />
                    {ins.title}
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Visits Preview */}
      <div className="form-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>{t('todayVisits')}</h3>
          <button type="button" className="text-link-btn" onClick={() => onNavigate('visits')}>
            {t('viewAll')}
          </button>
        </div>
        <div className="stack-12">
          {visits.slice(0, 3).map((v) => (
            <div
              key={v.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: 12,
                background: '#F8FAFC',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{v.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  {v.reason} • {v.village}
                </div>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: v.status === 'Completed' ? '#E8F8F0' : '#FFF3E0',
                  color: v.status === 'Completed' ? '#0D7A45' : '#E65100',
                }}
              >
                {v.status === 'Completed' ? t('completed') : t('pending')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MoreHubPage({ onNavigate }) {
  const { t, user } = useApp();
  const groups = [
    {
      title: t('healthRecords'),
      items: [
        { id: 'registers', label: t('navRegisters'), icon: BookOpen, color: '#1A9E5C' },
        { id: 'child-health', label: t('navChildHealth'), icon: Baby, color: '#1565C0' },
        { id: 'senior-care', label: t('navSeniorCare'), icon: Stethoscope, color: '#0288D1' },
        { id: 'family-planning', label: t('navFamily'), icon: HeartHandshake, color: '#7B2FBE' },
        { id: 'bpl-list', label: L('BPL कुटुंब यादी', 'BPL सूची', 'BPL List'), icon: BadgeCheck, color: '#D97706' },
        { id: 'medicine', label: t('navMedicine'), icon: Pill, color: '#FF6B2B' },
        { id: 'reports', label: t('navReports'), icon: BarChart3, color: '#5C6BC0' },
        { id: 'daily-report', label: t('navDailyReport'), icon: ClipboardList, color: '#37474F' },
      ],
    },
    {
      title: t('schemesTools'),
      items: [
        { id: 'schemes', label: t('navSchemes'), icon: FileText, color: '#FF6B2B' },
        ...((user?.role === 'supervisor' || user?.role === 'admin')
          ? [{ id: 'supervisor', label: t('navSupervisor'), icon: Users, color: '#1565C0' }]
          : []),
        { id: 'earnings', label: t('navEarnings'), icon: Wallet, color: '#7B2FBE' },
        { id: 'notifications', label: t('navNotifications'), icon: Bell, color: '#E53935' },
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <BackButton />
      {groups.map((g) => (
        <div key={g.title} className="form-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800 }}>{g.title}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
            {g.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  style={{
                    border: '1px solid var(--border)',
                    background: '#F8FAFC',
                    borderRadius: 14,
                    padding: '12px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: `${item.color}18`,
                      color: item.color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={19} />
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', textAlign: 'center' }}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
