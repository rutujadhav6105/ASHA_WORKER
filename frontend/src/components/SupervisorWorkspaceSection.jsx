import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  MessageCircle,
  Plus,
  Printer,
  Send,
  ShieldCheck,
  Syringe,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import CustomSelect from './CustomSelect';
import DatePickerField from './DatePickerField';
import PastMonthReportCalendar from './PastMonthReportCalendar';
import SearchFilterBar from './SearchFilterBar';
import ShareAnmChoButton from './ShareAnmChoButton';
import VoiceInput from './VoiceInput';
import { useApp } from '../context/AppContext';
import { validateDate, validateMobile, validateName, validateRequiredText } from '../utils/validators';

function SupDonutChart({ value, total, color, bg = '#EEF2F6', label, sub }) {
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
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800, color }}>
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

export default function SupervisorWorkspaceSection({ section = 'overview', onNavigate }) {
  const {
    lang,
    t,
    user,
    visits,
    pregnantWomen,
    vaccines,
    familyPlanning,
    enrolledSchemes,
    dailyReports,
    registeredUsers,
    supervisorAlerts,
    setSupervisorAlerts,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const activeSection = section === 'review' ? 'performance' : section;
  const [query, setQuery] = useState('');
  const [pregFilter, setPregFilter] = useState('all'); // 'all' | 'high'
  const [vacFilter, setVacFilter] = useState('all'); // 'all' | 'Overdue' | 'Up to Date'

  const [supData, setSupData] = useState(() => {
    const defaults = {
      ashaWorkers: [],
      reviews: [],
      trainings: [],
      fieldVisits: [],
      attendance: [],
      grievances: [],
    };
    try {
      const raw = localStorage.getItem('asha_supervisor_work_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ashaWorkers: Array.isArray(parsed.ashaWorkers) ? parsed.ashaWorkers : [],
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
          trainings: Array.isArray(parsed.trainings) ? parsed.trainings : [],
          fieldVisits: Array.isArray(parsed.fieldVisits) ? parsed.fieldVisits : [],
          attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
          grievances: Array.isArray(parsed.grievances) ? parsed.grievances : [],
        };
      }
    } catch {
      // ignore
    }
    return defaults;
  });

  useEffect(() => {
    try {
      localStorage.setItem('asha_supervisor_work_v1', JSON.stringify(supData));
    } catch {
      // ignore
    }
  }, [supData]);

  // Modal states
  const [openWorkerModal, setOpenWorkerModal] = useState(false);
  const [wName, setWName] = useState('');
  const [wVillage, setWVillage] = useState('');
  const [wMobile, setWMobile] = useState('');
  const [wPop, setWPop] = useState('1000');
  const [wTouched, setWTouched] = useState({});

  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [rAshaName, setRAshaName] = useState('');
  const [rVillage, setRVillage] = useState('');
  const [rDate, setRDate] = useState(new Date().toISOString().slice(0, 10));
  const [rChecks, setRChecks] = useState({ homeVisits: true, pregnantReg: true, vaccineList: true, reports: true });
  const [rPendingNote, setRPendingNote] = useState('');
  const [rTouched, setRTouched] = useState({});

  const [openTrainingModal, setOpenTrainingModal] = useState(false);
  const [tTopic, setTTopic] = useState('नवीन आरोग्य योजना मार्गदर्शन');
  const [tDate, setTDate] = useState(new Date().toISOString().slice(0, 10));
  const [tAttendees, setTAttendees] = useState('15');
  const [tNotes, setTNotes] = useState('');
  const [tTouched, setTTouched] = useState({});

  const [openFieldModal, setOpenFieldModal] = useState(false);
  const [fType, setFType] = useState('आशा नियमित बैठक');
  const [fVillage, setFVillage] = useState('');
  const [fDate, setFDate] = useState(new Date().toISOString().slice(0, 10));
  const [fNotes, setFNotes] = useState('');
  const [fTouched, setFTouched] = useState({});

  const [openAttModal, setOpenAttModal] = useState(false);
  const [aName, setAName] = useState('');
  const [aVillage, setAVillage] = useState('');
  const [aDate, setADate] = useState(new Date().toISOString().slice(0, 10));
  const [aStatus, setAStatus] = useState('Present');
  const [aActivity, setAActivity] = useState('');
  const [aTouched, setATouched] = useState({});

  const [openGrvModal, setOpenGrvModal] = useState(false);
  const [gFrom, setGFrom] = useState('');
  const [gCategory, setGCategory] = useState('औषध साठा / मानधन');
  const [gDetails, setGDetails] = useState('');
  const [gTouched, setGTouched] = useState({});

  // Alert state
  const [msg, setMsg] = useState('');
  const [priority, setPriority] = useState('सामान्य');
  const [sentToast, setSentToast] = useState(false);
  const [msgTouched, setMsgTouched] = useState(false);
  const msgError = msgTouched ? validateRequiredText(msg, lang, 5) : '';

  const liveMetrics = useMemo(() => {
    const completedVisits = visits.filter((v) => v.status === 'Completed').length;
    const pendingVisitsList = visits.filter((v) => v.status !== 'Completed');
    const highRiskList = pregnantWomen.filter((p) => p.risk === 'High Risk');
    const overdueVaccines = vaccines.filter((v) => v.status === 'Overdue');
    const upToDateVaccines = vaccines.filter((v) => v.status === 'Up to Date');
    const totalReports =
      (dailyReports.marriage?.length ?? 0) +
      (dailyReports.birth?.length ?? 0) +
      (dailyReports.death?.length ?? 0);
    const regAshas = (registeredUsers || []).filter((u) => u.role === 'asha');
    const allAssignedAshas = [
      ...regAshas.map((u) => ({
        id: `reg-${u.id}`,
        name: u.name || u.id,
        village: u.village || '-',
        mobile: u.mobile || '-',
        population: '1000',
        status: 'Registered',
      })),
      ...(supData.ashaWorkers || []),
    ];
    const pendingReviews = (supData.reviews || []).filter(
      (r) => !r.checks?.homeVisits || !r.checks?.pregnantReg || !r.checks?.vaccineList || !r.checks?.reports
    );

    return {
      completedVisits,
      totalVisits: visits.length,
      pendingVisitsList,
      highRiskList,
      overdueVaccines,
      upToDateVaccines,
      totalReports,
      allAssignedAshas,
      pendingReviews,
    };
  }, [visits, pregnantWomen, vaccines, dailyReports, registeredUsers, supData.ashaWorkers, supData.reviews]);

  const closeWorkerModal = () => { setWName(''); setWVillage(''); setWMobile(''); setWTouched({}); setOpenWorkerModal(false); };
  const closeReviewModal = () => { setRAshaName(''); setRVillage(''); setRPendingNote(''); setRTouched({}); setOpenReviewModal(false); };
  const closeTrainingModal = () => { setTNotes(''); setTTouched({}); setOpenTrainingModal(false); };
  const closeFieldModal = () => { setFVillage(''); setFNotes(''); setFTouched({}); setOpenFieldModal(false); };
  const closeAttModal = () => { setAName(''); setAVillage(''); setAActivity(''); setATouched({}); setOpenAttModal(false); };
  const closeGrvModal = () => { setGFrom(''); setGDetails(''); setGTouched({}); setOpenGrvModal(false); };

  // Handlers
  const handleAddWorker = (e) => {
    e.preventDefault();
    setWTouched({ wName: true, wVillage: true, wMobile: true });
    if (validateName(wName, lang) || validateRequiredText(wVillage, lang, 2) || validateMobile(wMobile, lang, true)) return;
    setSupData((prev) => ({
      ...prev,
      ashaWorkers: [
        { id: `aw-${Date.now()}`, name: wName.trim(), village: wVillage.trim(), mobile: wMobile.trim(), population: wPop || '1000', status: 'Active' },
        ...(prev.ashaWorkers || []),
      ],
    }));
    closeWorkerModal();
  };

  const handleSaveReview = (e) => {
    e.preventDefault();
    setRTouched({ rAshaName: true, rVillage: true, rDate: true });
    if (validateName(rAshaName, lang) || validateRequiredText(rVillage, lang, 2) || validateDate(rDate, lang, { allowFuture: false, required: true })) return;
    setSupData((prev) => ({
      ...prev,
      reviews: [
        { id: `rev-${Date.now()}`, ashaName: rAshaName.trim(), village: rVillage.trim(), date: rDate, checks: rChecks, pendingNote: rPendingNote.trim() || L('सर्व कामे पूर्ण', 'सभी कार्य पूर्ण', 'All checks up to date') },
        ...(prev.reviews || []),
      ],
    }));
    closeReviewModal();
  };

  const handleSaveTraining = (e) => {
    e.preventDefault();
    setTTouched({ tDate: true, tNotes: true });
    if (validateDate(tDate, lang, { allowFuture: false, required: true }) || validateRequiredText(tNotes, lang, 2)) return;
    setSupData((prev) => ({
      ...prev,
      trainings: [
        { id: `trn-${Date.now()}`, topic: tTopic, date: tDate, attendees: tAttendees || '15', notes: tNotes.trim() },
        ...(prev.trainings || []),
      ],
    }));
    closeTrainingModal();
  };

  const handleSaveFieldVisit = (e) => {
    e.preventDefault();
    setFTouched({ fVillage: true, fDate: true });
    if (validateRequiredText(fVillage, lang, 2) || validateDate(fDate, lang, { allowFuture: false, required: true })) return;
    setSupData((prev) => ({
      ...prev,
      fieldVisits: [
        { id: `fv-${Date.now()}`, type: fType, village: fVillage.trim(), date: fDate, notes: fNotes.trim() || '-' },
        ...(prev.fieldVisits || []),
      ],
    }));
    closeFieldModal();
  };

  const handleSaveAttendance = (e) => {
    e.preventDefault();
    setATouched({ aName: true, aVillage: true, aDate: true });
    if (validateName(aName, lang) || validateRequiredText(aVillage, lang, 2) || validateDate(aDate, lang, { allowFuture: false, required: true })) return;
    setSupData((prev) => ({
      ...prev,
      attendance: [
        { id: `att-${Date.now()}`, ashaName: aName.trim(), village: aVillage.trim(), date: aDate, status: aStatus, activity: aActivity.trim() || '-' },
        ...(prev.attendance || []),
      ],
    }));
    closeAttModal();
  };

  const handleSaveGrievance = (e) => {
    e.preventDefault();
    setGTouched({ gFrom: true, gDetails: true });
    if (validateRequiredText(gFrom, lang, 2) || validateRequiredText(gDetails, lang, 3)) return;
    setSupData((prev) => ({
      ...prev,
      grievances: [
        { id: `grv-${Date.now()}`, from: gFrom.trim(), category: gCategory, details: gDetails.trim(), date: new Date().toISOString().slice(0, 10), status: 'Open' },
        ...(prev.grievances || []),
      ],
    }));
    closeGrvModal();
  };

  const handleSendAlert = (e) => {
    e.preventDefault();
    setMsgTouched(true);
    if (validateRequiredText(msg, lang, 5)) return;
    setSupervisorAlerts((prev) => [
      { id: `sup-${Date.now()}`, msg: msg.trim(), priority, time: new Date().toLocaleTimeString() },
      ...prev,
    ]);
    setMsg(''); setMsgTouched(false); setSentToast(true);
    setTimeout(() => setSentToast(false), 2500);
  };

  const escalateHighRisk = (woman) => {
    setSupervisorAlerts((prev) => [
      {
        id: `sup-${Date.now()}`,
        msg: `${L('उच्च धोका गर्भवती संदर्भ', 'उच्च जोखिम गर्भावस्था रेफरल', 'High-Risk Pregnancy Escalation')}: ${woman.name} (${woman.village}, Hb ${woman.hb})`,
        priority: 'उच्च धोका गर्भवती',
        time: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);
    setSentToast(true);
    setTimeout(() => setSentToast(false), 2500);
  };

  const q = query.trim().toLowerCase();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {sentToast && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 12,
            background: '#E8F8F0',
            border: '1px solid #A5D6A7',
            color: '#0D7A45',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <CheckCircle2 size={16} />
          {L('सूचना / संदर्भ यशस्वीरित्या पाठवले गेले!', 'सूचना / रेफरल सफलतापूर्वक भेजा गया!', 'Alert / Escalation sent successfully!')}
        </div>
      )}

      {/* OVERVIEW (Designed like ASHA Worker Dashboard) */}
      {activeSection === 'overview' && (
        <>
          {/* Hero Welcome Banner */}
          <div className="hero-banner" style={{ marginBottom: 0, background: 'linear-gradient(135deg, #1565C0, #0D47A1)' }}>
            <div className="hero-circle-1" />
            <div className="hero-circle-2" />
            <div className="hero-content" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="hero-icon-wrap">
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <span className="hero-badge">
                    {L('NHM मार्गदर्शक: १५–२० आशा कार्यकर्त्यांचे पर्यवेक्षण', 'NHM: 15–20 आशा कार्यकर्ताओं का मार्गदर्शन', 'NHM: 15–20 ASHA Workers Supervision')}
                  </span>
                  <h2 className="hero-title">
                    {t('welcomeUser')}, {user?.name || L('पर्यवेक्षक', 'सुपरवाइज़र', 'Supervisor')}!
                  </h2>
                  <p className="hero-desc">
                    {user?.village ? `${user.village}, ${user.subDistrict}, ${user.district}` : L('आशा पर्यवेक्षक (ASHA Facilitator)', 'आशा सुपरवाइज़र (Facilitator)', 'ASHA Supervisor / Facilitator')}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button type="button" className="nav-pill-btn" onClick={() => onNavigate && onNavigate('sup-reports')}>
                  <BarChart3 size={15} /> {L('मासिक अहवाल', 'मासिक रिपोर्ट', 'Monthly Reports')}
                </button>
                <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
                  <Printer size={15} /> {t('print')}
                </button>
              </div>
            </div>
          </div>

          {/* 4 Top Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
            {[
              {
                label: L('नेमलेल्या आशा वर्कर', 'नियुक्त आशा वर्कर', 'Assigned ASHAs'),
                value: liveMetrics.allAssignedAshas.length,
                sub: L('NHM समूह: १५–२० आशा', 'NHM समूह: 15–20 आशा', 'NHM Cluster: 15–20'),
                color: '#1565C0',
                bg: '#E3F2FD',
                route: 'sup-asha-workers',
                icon: Users,
              },
              {
                label: L('गर्भवती पाठपुरावा', 'गर्भावस्था ट्रैकिंग', 'Pregnancy Tracking'),
                value: pregnantWomen.length,
                sub: `${liveMetrics.highRiskList.length} ${t('highRisk')}`,
                color: '#D81B60',
                bg: '#FCE4EC',
                route: 'sup-pregnancy',
                icon: HeartPulse,
              },
              {
                label: L('लसीकरण पाठपुरावा', 'टीकाकरण ट्रैकिंग', 'Immunization'),
                value: vaccines.length,
                sub: `${liveMetrics.overdueVaccines.length} ${t('overdue')}`,
                color: '#00897B',
                bg: '#E0F2F1',
                route: 'sup-immunization',
                icon: Syringe,
              },
              {
                label: L('प्रलंबित कामे', 'लंबित कार्य', 'Pending Tasks'),
                value: liveMetrics.pendingReviews.length + liveMetrics.pendingVisitsList.length + liveMetrics.overdueVaccines.length,
                sub: `${(supData.grievances || []).filter((g) => g.status === 'Open').length} ${L('तक्रारी', 'शिकायतें', 'Open Grievances')}`,
                color: '#FF6B2B',
                bg: '#FFF0EA',
                route: 'sup-pending',
                icon: ClipboardList,
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onNavigate && onNavigate(s.route)}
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
                    <span style={{ width: 34, height: 34, borderRadius: 10, background: s.bg, color: s.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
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

          {/* Quick Actions (All Supervisor Modules) */}
          <div className="form-card" style={{ padding: 16 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800 }}>
              {L('पर्यवेक्षक कार्य विभाग (Quick Actions)', 'सुपरवाइज़र कार्य विभाग (Quick Actions)', 'Supervisor Quick Actions')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))', gap: 10 }}>
              {[
                { id: 'sup-asha-workers', label: L('नेमलेल्या आशा', 'नियुक्त आशा', 'Assigned ASHAs'), icon: Users, color: '#1565C0' },
                { id: 'sup-performance', label: L('आशा कामगिरी', 'आशा प्रदर्शन', 'ASHA Performance'), icon: Activity, color: '#0288D1' },
                { id: 'sup-beneficiary', label: L('लाभार्थी निरीक्षण', 'लाभार्थी निगरानी', 'Beneficiary Watch'), icon: UserPlus, color: '#00897B' },
                { id: 'sup-pregnancy', label: L('गर्भवती पाठपुरावा', 'गर्भावस्था ट्रैकिंग', 'Pregnancy Tracking'), icon: HeartPulse, color: '#D81B60' },
                { id: 'sup-immunization', label: L('लसीकरण पाठपुरावा', 'टीकाकरण ट्रैकिंग', 'Immunization'), icon: Syringe, color: '#1A9E5C' },
                { id: 'sup-pending', label: L('प्रलंबित कामे', 'लंबित कार्य', 'Pending Tasks'), icon: ClipboardList, color: '#E65100' },
                { id: 'sup-visits', label: L('क्षेत्र भेट निरीक्षण', 'फील्ड विज़िट', 'Field Visits'), icon: Calendar, color: '#7B2FBE' },
                { id: 'sup-attendance', label: L('उपस्थिती व नोंदी', 'उपस्थिति व गतिविधि', 'Attendance'), icon: CalendarClock, color: '#37474F' },
                { id: 'sup-reports', label: L('मासिक अहवाल', 'मासिक रिपोर्ट', 'Monthly Reports'), icon: BarChart3, color: '#FF6B2B' },
                { id: 'sup-training', label: L('प्रशिक्षण व बैठका', 'प्रशिक्षण व बैठकें', 'Training & Meetings'), icon: BookOpen, color: '#00695C' },
                { id: 'sup-grievances', label: L('अभिप्राय व तक्रारी', 'सुझाव व शिकायतें', 'Grievances'), icon: MessageCircle, color: '#C62828' },
                { id: 'notifications', label: L('सूचना', 'सूचनाएं', 'Notifications'), icon: Bell, color: '#5C6BC0' },
              ].map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onNavigate && onNavigate(a.id)}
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
                    <span style={{ width: 38, height: 38, borderRadius: 12, background: `${a.color}18`, color: a.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={19} />
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', textAlign: 'center' }}>{a.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Supervisor Key Performance Indicators (Donut Charts) */}
          <div className="form-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={17} color="#1565C0" /> {L('पर्यवेक्षण कामगिरी निर्देशांक', 'पर्यवेक्षण प्रदर्शन संकेतक', 'Supervision Key Indicators')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
              <SupDonutChart
                value={(supData.reviews || []).length - liveMetrics.pendingReviews.length}
                total={(supData.reviews || []).length}
                color="#1565C0"
                label={L('आशा काम तपासणी पूर्ण', 'आशा कार्य समीक्षा पूर्ण', 'ASHA Reviews Complete')}
                sub={`${(supData.reviews || []).length - liveMetrics.pendingReviews.length}/${(supData.reviews || []).length} ${L('पूर्ण', 'पूर्ण', 'completed')}`}
              />
              <SupDonutChart
                value={liveMetrics.completedVisits}
                total={liveMetrics.totalVisits}
                color="#1A9E5C"
                label={L('घरभेटी पूर्णता', 'गृह भेंट पूर्णता', 'Home Visit Completion')}
                sub={`${liveMetrics.completedVisits}/${liveMetrics.totalVisits} ${t('completed')}`}
              />
              <SupDonutChart
                value={liveMetrics.upToDateVaccines.length}
                total={vaccines.length}
                color="#00897B"
                label={L('लसीकरण प्रमाण', 'टीकाकरण दर', 'Vaccine Coverage')}
                sub={`${liveMetrics.upToDateVaccines.length} ${t('upToDate')} • ${liveMetrics.overdueVaccines.length} ${t('overdue')}`}
              />
            </div>
          </div>

          {/* Priority Follow-ups & High-Risk Preview */}
          <div className="form-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>
                {L('प्राधान्य फॉलो-अप व प्रलंबित कामे', 'प्राथमिकता फॉलो-अप व लंबित कार्य', 'Priority Follow-ups & Pending Tasks')}
              </h3>
              <button type="button" className="text-link-btn" onClick={() => onNavigate && onNavigate('sup-pending')}>
                {t('viewAll')}
              </button>
            </div>
            <div className="stack-12">
              {liveMetrics.highRiskList.slice(0, 2).map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 12, background: '#FFF5F8', border: '1px solid #F8BBD0' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{p.village} • {p.trimester} • Hb: {p.hb}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: '#FCE4EC', color: '#D81B60' }}>
                    {t('highRisk')}
                  </span>
                </div>
              ))}
              {liveMetrics.pendingReviews.slice(0, 2).map((r) => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 12, background: '#FFF8F1', border: '1px solid #FED7AA' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{r.ashaName} ({r.village})</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.pendingNote}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: '#FFF3E0', color: '#E65100' }}>
                    {t('pending')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ASSIGNED ASHA WORKERS */}
      {activeSection === 'asha-workers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
              {L('एकूण नेमलेल्या आशा', 'कुल नियुक्त आशा', 'Total Assigned ASHAs')}: <strong>{liveMetrics.allAssignedAshas.length}</strong> (NHM: 15–20)
            </div>
            <button type="button" className="nav-pill-btn" style={{ background: '#1565C0', color: '#fff', borderColor: '#1565C0' }} onClick={() => setOpenWorkerModal(true)}>
              <Plus size={15} /> {L('आशा वर्कर जोडा', 'आशा वर्कर जोड़ें', 'Add ASHA Worker')}
            </button>
          </div>
          <SearchFilterBar query={query} onQueryChange={setQuery} placeholder={L('आशा नाव किंवा गाव शोधा...', 'आशा नाम या गांव खोजें...', 'Search ASHA name or village...')} />
          <div className="stack-12">
            {liveMetrics.allAssignedAshas
              .filter((w) => !q || w.name.toLowerCase().includes(q) || w.village.toLowerCase().includes(q))
              .map((w) => (
                <div key={w.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #1565C0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <strong style={{ fontSize: 14.5 }}>{w.name}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {w.village} • {t('mobile')}: {w.mobile} • {L('लोकसंख्या', 'जनसंख्या', 'Pop.')}: {w.population}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>{w.status}</span>
                    {!String(w.id).startsWith('reg-') && (
                      <button
                        type="button"
                        onClick={() => setSupData((prev) => ({ ...prev, ashaWorkers: (prev.ashaWorkers || []).filter((x) => x.id !== w.id) }))}
                        style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ASHA PERFORMANCE */}
      {activeSection === 'performance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              {L('आशा कामगिरी तपासणी (घरभेटी, गर्भवती, लसीकरण, अहवाल)', 'आशा कार्य समीक्षा', 'ASHA Performance & Work Inspection')}
            </div>
            <button type="button" className="nav-pill-btn" style={{ background: '#1565C0', color: '#fff', borderColor: '#1565C0' }} onClick={() => setOpenReviewModal(true)}>
              <Plus size={15} /> {L('तपासणी नोंदवा', 'समीक्षा जोड़ें', 'Add ASHA Review')}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
            <div className="form-card" style={{ padding: 12 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('घरभेटी पूर्ण', 'गृह भेंट पूर्ण', 'Home Visits')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#1A9E5C' }}>{liveMetrics.completedVisits}/{liveMetrics.totalVisits}</div></div>
            <div className="form-card" style={{ padding: 12 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('गर्भवती नोंदणी', 'गर्भवती पंजीकरण', 'Pregnant Reg.')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#D81B60' }}>{pregnantWomen.length}</div></div>
            <div className="form-card" style={{ padding: 12 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('पात्र बालके', 'पात्र बच्चे', 'Eligible Children')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#00897B' }}>{vaccines.length}</div></div>
            <div className="form-card" style={{ padding: 12 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('दैनिक अहवाल', 'दैनिक रिपोर्ट', 'Daily Reports')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#37474F' }}>{liveMetrics.totalReports}</div></div>
          </div>
          <SearchFilterBar query={query} onQueryChange={setQuery} placeholder={L('आशा नाव किंवा गाव शोधा...', 'आशा नाम या गांव खोजें...', 'Search ASHA name or village...')} />
          <div className="stack-12">
            {(supData.reviews || [])
              .filter((r) => !q || r.ashaName.toLowerCase().includes(q) || r.village.toLowerCase().includes(q))
              .map((r) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #1565C0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{r.date} • {r.village}</div>
                      <strong style={{ fontSize: 15 }}>{r.ashaName}</strong>
                    </div>
                    <button type="button" onClick={() => setSupData((prev) => ({ ...prev, reviews: prev.reviews.filter((x) => x.id !== r.id) }))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, fontSize: 11, fontWeight: 700 }}>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: r.checks?.homeVisits ? '#E8F8F0' : '#FFEBEE', color: r.checks?.homeVisits ? '#0D7A45' : '#C62828' }}>{r.checks?.homeVisits ? '✓' : '✗'} {L('घरभेटी', 'गृह भेंट', 'Home Visits')}</span>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: r.checks?.pregnantReg ? '#E8F8F0' : '#FFEBEE', color: r.checks?.pregnantReg ? '#0D7A45' : '#C62828' }}>{r.checks?.pregnantReg ? '✓' : '✗'} {L('गर्भवती नोंदणी', 'गर्भवती पंजीकरण', 'Pregnant Reg.')}</span>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: r.checks?.vaccineList ? '#E8F8F0' : '#FFEBEE', color: r.checks?.vaccineList ? '#0D7A45' : '#C62828' }}>{r.checks?.vaccineList ? '✓' : '✗'} {L('लसीकरण यादी', 'टीका सूची', 'Vaccine List')}</span>
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: r.checks?.reports ? '#E8F8F0' : '#FFEBEE', color: r.checks?.reports ? '#0D7A45' : '#C62828' }}>{r.checks?.reports ? '✓' : '✗'} {L('अहवाल तपासणी', 'रिपोर्ट जांच', 'Reports')}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}><strong>{L('शेरा / प्रलंबित काम', 'टिप्पणी', 'Notes')}:</strong> {r.pendingNote}</div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* BENEFICIARY MONITORING */}
      {activeSection === 'beneficiary' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div className="form-card" style={{ padding: 13 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('गर्भवती महिला', 'गर्भवती महिलाएं', 'Pregnant Women')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#D81B60' }}>{pregnantWomen.length}</div></div>
            <div className="form-card" style={{ padding: 13 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('नवजात व बाल लसीकरण', 'टीकाकरण बच्चे', 'Immunization Children')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#00897B' }}>{vaccines.length}</div></div>
            <div className="form-card" style={{ padding: 13 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('नवजात / घरभेटी पूर्ण', 'गृह भेंट पूर्ण', 'Home Visits Done')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#1A9E5C' }}>{liveMetrics.completedVisits}/{liveMetrics.totalVisits}</div></div>
            <div className="form-card" style={{ padding: 13 }}><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('कुटुंब नियोजन नोंदी', 'परिवार नियोजन', 'Family Planning')}</div><div style={{ fontSize: 20, fontWeight: 800, color: '#7B2FBE' }}>{familyPlanning.length}</div></div>
          </div>
          <div className="form-card" style={{ padding: 14 }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 800, color: '#D81B60' }}>{L('तातडीचे लक्ष देण्याजोगे लाभार्थी', 'तत्काल ध्यान देने योग्य लाभार्थी', 'Priority Beneficiaries')}</h4>
            {liveMetrics.highRiskList.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{L('सध्या कोणतेही High-Risk प्रकरण नाही.', 'अभी कोई उच्च जोखिम मामला नहीं।', 'No high-risk priority cases right now.')}</div>
            ) : (
              <div className="stack-12">
                {liveMetrics.highRiskList.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '9px 12px', borderRadius: 10, background: '#FFF5F8', border: '1px solid #F8BBD0' }}>
                    <div style={{ fontSize: 12.5 }}><strong>{p.name}</strong> ({p.village}) • {p.trimester} • Hb: {p.hb}</div>
                    <button type="button" className="nav-pill-btn" style={{ background: '#D81B60', color: '#fff', borderColor: '#D81B60', fontSize: 11.5 }} onClick={() => escalateHighRisk(p)}>
                      <Send size={13} /> {L('MO कडे पाठवा', 'MO को भेजें', 'Escalate to MO')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREGNANCY TRACKING */}
      {activeSection === 'pregnancy' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            placeholder={L('गर्भवती महिलेचे नाव किंवा गाव शोधा...', 'गर्भवती का नाम या गांव खोजें...', 'Search pregnant woman or village...')}
            activeFilter={pregFilter}
            onFilterChange={setPregFilter}
            accentColor="#D81B60"
            filters={[
              { id: 'all', label: `${L('सर्व', 'सभी', 'All')} (${pregnantWomen.length})` },
              { id: 'high', label: `${t('highRisk')} (${liveMetrics.highRiskList.length})` },
            ]}
          />
          <div className="stack-12">
            {pregnantWomen
              .filter((p) => (pregFilter === 'all' || p.risk === 'High Risk') && (!q || p.name.toLowerCase().includes(q) || p.village.toLowerCase().includes(q)))
              .map((p) => (
                <div key={p.id} className="form-card" style={{ padding: 14, borderLeft: `4px solid ${p.risk === 'High Risk' ? '#D81B60' : '#1A9E5C'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 14.5 }}>{p.name}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.village} • {p.trimester} • Hb: {p.hb} g/dL • ANC: {p.ancCount || 0}</div>
                  </div>
                  {p.risk === 'High Risk' ? (
                    <button type="button" className="nav-pill-btn" style={{ background: '#D81B60', color: '#fff', borderColor: '#D81B60', fontSize: 11.5 }} onClick={() => escalateHighRisk(p)}>
                      <AlertTriangle size={13} /> {L('अधिकाऱ्यांना कळवा', 'अधिकारी को भेजें', 'Escalate to MO')}
                    </button>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>{t('normal')}</span>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* IMMUNIZATION TRACKING */}
      {activeSection === 'immunization' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            placeholder={L('बालकाचे नाव, आई किंवा गाव शोधा...', 'बच्चे, माता या गांव खोजें...', 'Search child, mother or village...')}
            activeFilter={vacFilter}
            onFilterChange={setVacFilter}
            accentColor="#00897B"
            filters={[
              { id: 'all', label: `${L('सर्व', 'सभी', 'All')} (${vaccines.length})` },
              { id: 'Overdue', label: `${t('overdue')} (${liveMetrics.overdueVaccines.length})` },
              { id: 'Up to Date', label: `${t('upToDate')} (${liveMetrics.upToDateVaccines.length})` },
            ]}
          />
          <div className="stack-12">
            {vaccines
              .filter((v) => (vacFilter === 'all' || v.status === vacFilter) && (!q || v.childName.toLowerCase().includes(q) || v.village.toLowerCase().includes(q)))
              .map((v) => (
                <div key={v.id} className="form-card" style={{ padding: 14, borderLeft: `4px solid ${v.status === 'Overdue' ? '#E53935' : '#00897B'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 14.5 }}>{v.childName}</strong> <span style={{ fontSize: 12, color: 'var(--muted)' }}>({L('आई', 'माँ', 'Mother')}: {v.motherName})</span>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{v.village} • {v.nextVaccine} ({v.nextDueDate})</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: v.status === 'Overdue' ? '#FFEBEE' : '#E0F2F1', color: v.status === 'Overdue' ? '#C62828' : '#00695C' }}>
                    {v.status === 'Overdue' ? t('overdue') : t('upToDate')}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* PENDING TASKS */}
      {activeSection === 'pending' && (
        <div className="stack-12">
          <div className="form-card" style={{ padding: 14, borderLeft: '4px solid #E65100' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14.5, fontWeight: 800, color: '#E65100' }}>{L('प्रलंबित आशा तपासण्या', 'लंबित आशा समीक्षाएं', 'Pending ASHA Review Follow-ups')} ({liveMetrics.pendingReviews.length})</h4>
            {liveMetrics.pendingReviews.length === 0 ? (
              <div style={{ fontSize: 12.5, color: '#0D7A45' }}>{L('कोणतीही प्रलंबित तपासणी नाही.', 'कोई लंबित समीक्षा नहीं।', 'No pending review tasks.')}</div>
            ) : (
              liveMetrics.pendingReviews.map((r) => (
                <div key={r.id} style={{ padding: '7px 10px', borderRadius: 8, background: '#FFF3E0', color: '#9A3412', fontSize: 12.5, marginBottom: 6 }}>
                  <strong>{r.ashaName} ({r.village}):</strong> {r.pendingNote}
                </div>
              ))
            )}
          </div>
          <div className="form-card" style={{ padding: 14, borderLeft: '4px solid #1565C0' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14.5, fontWeight: 800, color: '#1565C0' }}>{L('प्रलंबित घरभेटी', 'लंबित गृह भेंट', 'Pending Home Visits')} ({liveMetrics.pendingVisitsList.length})</h4>
            {liveMetrics.pendingVisitsList.map((v) => (
              <div key={v.id} style={{ padding: '7px 10px', borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--border)', fontSize: 12.5, marginBottom: 6 }}>
                <strong>{v.name}</strong> ({v.village}) — {v.reason}
              </div>
            ))}
          </div>
          <div className="form-card" style={{ padding: 14, borderLeft: '4px solid #E53935' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14.5, fontWeight: 800, color: '#C62828' }}>{L('थकीत बाल लसीकरण', 'बकाया टीकाकरण', 'Overdue Child Vaccinations')} ({liveMetrics.overdueVaccines.length})</h4>
            {liveMetrics.overdueVaccines.map((v) => (
              <div key={v.id} style={{ padding: '7px 10px', borderRadius: 8, background: '#FFEBEE', color: '#C62828', fontSize: 12.5, marginBottom: 6 }}>
                <strong>{v.childName}</strong> ({v.village}) — {v.nextVaccine} ({v.nextDueDate})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FIELD VISIT MONITORING */}
      {activeSection === 'visits' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>{L('क्षेत्र भेट निरीक्षण (गाव भेट, संयुक्त घरभेट, VHND, ANM/CHO)', 'फील्ड विज़िट निगरानी', 'Field Visit Monitoring')}</div>
            <button type="button" className="nav-pill-btn" style={{ background: '#7B2FBE', color: '#fff', borderColor: '#7B2FBE' }} onClick={() => setOpenFieldModal(true)}>
              <Plus size={15} /> {L('क्षेत्र भेट जोडा', 'विज़िट जोड़ें', 'Add Field Visit')}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'गाव प्रत्यक्ष क्षेत्र भेट', label: L('गाव भेट', 'गांव विज़िट', 'Village Visit') },
              { id: 'आशा सोबत संयुक्त घरभेट', label: L('संयुक्त घरभेट', 'संयुक्त गृह भेंट', 'Joint Home Visit') },
              { id: 'VHND सहभाग', label: L('VHND सहभाग', 'VHND भागीदारी', 'VHND Participation') },
              { id: 'ANM व CHO समन्वय', label: L('ANM / CHO समन्वय', 'ANM / CHO समन्वय', 'ANM & CHO Sync') },
            ].map((act) => (
              <button key={act.id} type="button" className="nav-pill-btn" style={{ fontSize: 11.5, borderColor: '#7B2FBE', color: '#7B2FBE' }} onClick={() => { setFType(act.id); setOpenFieldModal(true); }}>
                + {act.label}
              </button>
            ))}
          </div>
          <div className="stack-12">
            {(supData.fieldVisits || []).map((fv) => (
              <div key={fv.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #7B2FBE' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{fv.date} • {fv.village}</div>
                    <strong style={{ fontSize: 14.5 }}>{fv.type}</strong>
                  </div>
                  <button type="button" onClick={() => setSupData((prev) => ({ ...prev, fieldVisits: prev.fieldVisits.filter((x) => x.id !== fv.id) }))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
                {fv.notes !== '-' && <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6 }}>{fv.notes}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ATTENDANCE / ACTIVITY RECORDS */}
      {activeSection === 'attendance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>{L('आशा उपस्थिती व दैनंदिन कामकाज नोंदी', 'आशा उपस्थिति व गतिविधि रिकॉर्ड', 'ASHA Attendance & Activity Records')}</div>
            <button type="button" className="nav-pill-btn" style={{ background: '#37474F', color: '#fff', borderColor: '#37474F' }} onClick={() => setOpenAttModal(true)}>
              <Plus size={15} /> {L('उपस्थिती नोंदवा', 'उपस्थिति दर्ज करें', 'Log Attendance')}
            </button>
          </div>
          <div className="stack-12">
            {(supData.attendance || []).map((a) => (
              <div key={a.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #37474F', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{a.date} • {a.village}</div>
                  <strong style={{ fontSize: 14.5 }}>{a.ashaName}</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{a.activity}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const order = ['Present', 'Field Visit', 'Meeting', 'Leave'];
                      const next = order[(order.indexOf(a.status) + 1) % order.length];
                      setSupData((prev) => ({
                        ...prev,
                        attendance: (prev.attendance || []).map((x) => (x.id === a.id ? { ...x, status: next } : x)),
                      }));
                    }}
                    style={{ border: 'none', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, cursor: 'pointer', background: a.status === 'Present' ? '#E8F8F0' : a.status === 'Leave' ? '#FFEBEE' : '#E3F2FD', color: a.status === 'Present' ? '#0D7A45' : a.status === 'Leave' ? '#C62828' : '#1565C0' }}
                  >
                    {a.status === 'Present'
                      ? L('उपस्थित', 'उपस्थित', 'Present')
                      : a.status === 'Field Visit'
                      ? L('क्षेत्र भेट', 'फील्ड विज़िट', 'Field Visit')
                      : a.status === 'Meeting'
                      ? L('बैठक', 'बैठक', 'Meeting')
                      : L('रजा', 'अवकाश', 'Leave')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupData((prev) => ({ ...prev, attendance: (prev.attendance || []).filter((x) => x.id !== a.id) }))}
                    style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MONTHLY REPORTS */}
      {activeSection === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-card" style={{ padding: 14 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14.5, fontWeight: 800 }}>{L('मासिक कामगिरी मूल्यांकन सारांश', 'मासिक प्रदर्शन मूल्यांकन सारांश', 'Monthly Performance Monitoring Summary')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 10, background: '#FCE4EC' }}><div style={{ fontSize: 11, fontWeight: 700, color: '#D81B60' }}>{L('गर्भवती नोंदणी', 'गर्भवती पंजीकरण', 'Pregnant Registered')}</div><div style={{ fontSize: 20, fontWeight: 800 }}>{pregnantWomen.length}</div></div>
              <div style={{ padding: 10, borderRadius: 10, background: '#E0F2F1' }}><div style={{ fontSize: 11, fontWeight: 700, color: '#00897B' }}>{L('लसीकरण पूर्ण', 'पूर्ण टीकाकरण', 'Vaccines Up to Date')}</div><div style={{ fontSize: 20, fontWeight: 800 }}>{liveMetrics.upToDateVaccines.length}</div></div>
              <div style={{ padding: 10, borderRadius: 10, background: '#FFF0EA' }}><div style={{ fontSize: 11, fontWeight: 700, color: '#FF6B2B' }}>{L('योजना लाभार्थी', 'योजना लाभार्थी', 'Scheme Beneficiaries')}</div><div style={{ fontSize: 20, fontWeight: 800 }}>{enrolledSchemes.length}</div></div>
              <div style={{ padding: 10, borderRadius: 10, background: '#E3F2FD' }}><div style={{ fontSize: 11, fontWeight: 700, color: '#1565C0' }}>{L('प्रशिक्षणे व भेटी', 'प्रशिक्षण व विज़िट', 'Trainings & Visits')}</div><div style={{ fontSize: 20, fontWeight: 800 }}>{(supData.trainings?.length || 0) + (supData.fieldVisits?.length || 0)}</div></div>
            </div>
          </div>

          <div className="form-card" style={{ padding: 14 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14.5, fontWeight: 800 }}>{L('आरोग्य योजनांच्या अंमलबजावणीचा पाठपुरावा', 'स्वास्थ्य योजना फॉलो-अप', 'Health Schemes Implementation Follow-up')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
              {[{ id: 'jsy', label: 'JSY' }, { id: 'pmmvy', label: 'PMMVY' }, { id: 'jssk', label: 'JSSK' }, { id: 'rbsk', label: 'RBSK' }, { id: 'ayushman', label: 'PM-JAY' }].map((sc) => (
                <div key={sc.id} style={{ padding: '8px 10px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>{sc.label}</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#FF6B2B' }}>{enrolledSchemes.filter((e) => e.schemeId === sc.id).length}</div>
                </div>
              ))}
            </div>
          </div>

          <form className="form-card" onSubmit={handleSendAlert}>
            <div className="stack-12">
              <CustomSelect
                label={L('प्राधान्य स्तर', 'प्राथमिकता', 'Alert Priority')}
                value={priority}
                onChange={setPriority}
                options={[
                  { value: 'सामान्य', label: t('normal') },
                  { value: 'उच्च धोका गर्भवती', label: L('उच्च धोका गर्भवती', 'उच्च जोखिम गर्भावस्था', 'High Risk Pregnancy') },
                  { value: 'तातडीचा औषध तुटवडा', label: L('तातडीचा औषध तुटवडा', 'तत्काल दवा कमी', 'Urgent Medicine Shortage') },
                  { value: 'तातडीचे संदर्भ (Referral)', label: L('तातडीचे संदर्भ (Referral)', 'आपातकालीन रेफरल', 'Emergency Referral') },
                ]}
              />
              <VoiceInput label={L('अपूर्ण कामे / Follow-up सूचना *', 'फॉलो-अप संदेश *', 'Follow-up / Alert Message *')} value={msg} onChange={setMsg} onBlur={() => setMsgTouched(true)} error={msgError} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#1565C0' }}><Send size={17} /> {t('sendAlert')}</button>
          </form>

          {supervisorAlerts.length > 0 && (
            <div className="form-card" style={{ padding: 14 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 800 }}>
                {L('पाठवलेल्या सूचना व फॉलो-अप', 'भेजे गए अलर्ट', 'Sent Alerts & Follow-ups')} ({supervisorAlerts.length})
              </h4>
              <div className="stack-12">
                {supervisorAlerts.map((a) => (
                  <div key={a.id} style={{ padding: '9px 12px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#1565C0' }}>
                      <span>{a.priority}</span>
                      <span>{a.time}</span>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>{a.msg}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TRAINING & MEETINGS */}
      {activeSection === 'training' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>{L('आशा प्रशिक्षण व नियमित बैठका', 'आशा प्रशिक्षण व बैठकें', 'ASHA Training & Meetings')}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="nav-pill-btn" style={{ background: '#00897B', color: '#fff', borderColor: '#00897B' }} onClick={() => setOpenTrainingModal(true)}><Plus size={15} /> {L('प्रशिक्षण जोडा', 'प्रशिक्षण जोड़ें', 'Add Training')}</button>
              <button type="button" className="nav-pill-btn" style={{ background: '#7B2FBE', color: '#fff', borderColor: '#7B2FBE' }} onClick={() => { setFType('आशा नियमित बैठक'); setOpenFieldModal(true); }}><Plus size={15} /> {L('बैठक जोडा', 'बैठक जोड़ें', 'Add Meeting')}</button>
            </div>
          </div>
          <div className="stack-12">
            {(supData.trainings || []).map((tr) => (
              <div key={tr.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #00897B' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{tr.date} • {L('प्रशिक्षण', 'प्रशिक्षण', 'Training')} • {L('उपस्थित आशा', 'उपस्थित आशा', 'Attendees')}: {tr.attendees}</div><strong style={{ fontSize: 14.5 }}>{tr.topic}</strong></div>
                  <button type="button" onClick={() => setSupData((prev) => ({ ...prev, trainings: prev.trainings.filter((x) => x.id !== tr.id) }))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}><Trash2 size={15} /></button>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6 }}>{tr.notes}</div>
              </div>
            ))}
            {(supData.fieldVisits || [])
              .filter((fv) => fv.type.includes('बैठक') || fv.type.includes('समन्वय') || fv.type.includes('Meeting'))
              .map((fv) => (
                <div key={fv.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #7B2FBE' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{fv.date} • {L('बैठक', 'बैठक', 'Meeting')} • {fv.village}</div><strong style={{ fontSize: 14.5 }}>{fv.type}</strong></div>
                    <button type="button" onClick={() => setSupData((prev) => ({ ...prev, fieldVisits: prev.fieldVisits.filter((x) => x.id !== fv.id) }))} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}><Trash2 size={15} /></button>
                  </div>
                  {fv.notes !== '-' && <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6 }}>{fv.notes}</div>}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* FEEDBACK & GRIEVANCES */}
      {activeSection === 'grievances' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>{L('अभिप्राय व तक्रार निवारण', 'सुझाव व शिकायत निवारण', 'Feedback & Grievances')}</div>
            <button type="button" className="nav-pill-btn" style={{ background: '#C62828', color: '#fff', borderColor: '#C62828' }} onClick={() => setOpenGrvModal(true)}>
              <Plus size={15} /> {L('अभिप्राय / तक्रार नोंदवा', 'शिकायत जोड़ें', 'Add Feedback / Grievance')}
            </button>
          </div>
          <div className="stack-12">
            {(supData.grievances || []).map((g) => (
              <div key={g.id} className="form-card" style={{ padding: 14, borderLeft: `4px solid ${g.status === 'Resolved' ? '#1A9E5C' : '#C62828'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div><div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{g.date} • {g.category}</div><strong style={{ fontSize: 14.5 }}>{g.from}</strong></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setSupData((prev) => ({ ...prev, grievances: prev.grievances.map((x) => x.id === g.id ? { ...x, status: x.status === 'Resolved' ? 'Open' : 'Resolved' } : x) }))}
                      style={{ border: 'none', borderRadius: 999, padding: '4px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer', background: g.status === 'Resolved' ? '#E8F8F0' : '#FFEBEE', color: g.status === 'Resolved' ? '#0D7A45' : '#C62828' }}
                    >
                      {g.status === 'Resolved' ? L('सोडवले (Resolved)', 'हल किया गया', 'Resolved') : L('प्रलंबित (Open)', 'खुला (Open)', 'Open')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupData((prev) => ({ ...prev, grievances: (prev.grievances || []).filter((x) => x.id !== g.id) }))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6 }}>{g.details}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {openWorkerModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeWorkerModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 480, overflowY: 'auto' }} onSubmit={handleAddWorker} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('आशा वर्कर जोडा', 'आशा वर्कर जोड़ें', 'Add Assigned ASHA Worker')}</h3><button type="button" className="icon-close-btn" onClick={closeWorkerModal}><X size={18} /></button></div>
            <div className="stack-12">
              <VoiceInput label={L('आशा वर्करचे नाव *', 'आशा का नाम *', 'ASHA Worker Name *')} value={wName} onChange={setWName} onBlur={() => setWTouched((x) => ({ ...x, wName: true }))} error={wTouched.wName ? validateName(wName, lang) : ''} />
              <VoiceInput label={L('गाव / उपकेंद्र *', 'गांव / उपकेंद्र *', 'Village / Sub-Center *')} value={wVillage} onChange={setWVillage} onBlur={() => setWTouched((x) => ({ ...x, wVillage: true }))} error={wTouched.wVillage ? validateRequiredText(wVillage, lang, 2) : ''} />
              <div className="grid-2">
                <VoiceInput label={`${t('mobile')} *`} value={wMobile} onChange={(v) => setWMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setWTouched((x) => ({ ...x, wMobile: true }))} inputMode="numeric" maxLength={10} error={wTouched.wMobile ? validateMobile(wMobile, lang, true) : ''} />
                <VoiceInput label={L('कार्यक्षेत्र लोकसंख्या', 'जनसंख्या', 'Target Population')} value={wPop} onChange={(v) => setWPop(v.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" />
              </div>
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#1565C0' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openReviewModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeReviewModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 540, overflowY: 'auto' }} onSubmit={handleSaveReview} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('आशा काम तपासणी नोंद', 'आशा कार्य समीक्षा', 'ASHA Worker Review')}</h3><button type="button" className="icon-close-btn" onClick={closeReviewModal}><X size={18} /></button></div>
            <div className="stack-12">
              <VoiceInput label={L('आशा वर्करचे नाव *', 'आशा वर्कर का नाम *', 'ASHA Worker Name *')} value={rAshaName} onChange={setRAshaName} onBlur={() => setRTouched((x) => ({ ...x, rAshaName: true }))} error={rTouched.rAshaName ? validateName(rAshaName, lang) : ''} />
              <div className="grid-2">
                <VoiceInput label={L('गाव / उपकेंद्र *', 'गांव / उपकेंद्र *', 'Village / Sub-Center *')} value={rVillage} onChange={setRVillage} onBlur={() => setRTouched((x) => ({ ...x, rVillage: true }))} error={rTouched.rVillage ? validateRequiredText(rVillage, lang, 2) : ''} />
                <DatePickerField label={L('तपासणी तारीख *', 'तिथि *', 'Review Date *')} value={rDate} onChange={setRDate} error={rTouched.rDate ? validateDate(rDate, lang, { allowFuture: false, required: true }) : ''} />
              </div>
              <div style={{ background: '#F8FAFC', border: '1px solid var(--border)', borderRadius: 12, padding: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{L('तपासलेले मुद्दे', 'जांच बिंदु', 'Checked Items')}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12.5 }}>
                  {[['homeVisits', L('घरभेटी झाल्या का', 'गृह भेंट जांच', 'Home Visits')], ['pregnantReg', L('गर्भवती नोंदणी', 'गर्भवती पंजीकरण', 'Pregnant Reg.')], ['vaccineList', L('लसीकरण पात्र यादी', 'टीकाकरण सूची', 'Vaccine List')], ['reports', L('Daily/Monthly अहवाल', 'दैनिक/मासिक रिपोर्ट', 'Reports Checked')]].map(([k, lbl]) => (
                    <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(rChecks[k])} onChange={(e) => setRChecks((prev) => ({ ...prev, [k]: e.target.checked }))} />
                      <span>{lbl}</span>
                    </label>
                  ))}
                </div>
              </div>
              <VoiceInput label={L('प्रलंबित कामे / मार्गदर्शन शेरा', 'लंबित कार्य / टिप्पणी', 'Pending Tasks / Guidance Note')} value={rPendingNote} onChange={setRPendingNote} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#1565C0' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openTrainingModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeTrainingModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 520, overflowY: 'auto' }} onSubmit={handleSaveTraining} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('प्रशिक्षण व मार्गदर्शन नोंद', 'प्रशिक्षण रिकॉर्ड', 'Log ASHA Training')}</h3><button type="button" className="icon-close-btn" onClick={closeTrainingModal}><X size={18} /></button></div>
            <div className="stack-12">
              <CustomSelect label={L('प्रशिक्षण विषय *', 'प्रशिक्षण विषय *', 'Training Topic *')} value={tTopic} onChange={setTTopic} options={[{ value: 'नवीन आरोग्य योजना मार्गदर्शन', label: L('नवीन आरोग्य योजनांची माहिती', 'नई स्वास्थ्य योजनाओं की जानकारी', 'New Health Schemes Guidance') }, { value: 'गर्भवती समुपदेशन प्रशिक्षण', label: L('गर्भवती महिलांचे समुपदेशन', 'गर्भवती महिला परामर्श', 'ANC Maternal Counseling') }, { value: 'बालकांच्या आरोग्याची काळजी', label: L('बालकांच्या आरोग्याची काळजी', 'शिशु स्वास्थ्य देखभाल', 'Child Health Care') }, { value: 'मोबाईल ॲप व पोर्टल वापर', label: L('मोबाईल ॲप / पोर्टल प्रशिक्षण', 'मोबाइल ऐप / पोर्टल प्रशिक्षण', 'Mobile App & Portal Training') }, { value: 'चुकीच्या नोंदी दुरुस्ती मार्गदर्शन', label: L('चुकीच्या नोंदी सुधारणा मार्गदर्शन', 'गलत प्रविष्टि सुधार मार्गदर्शन', 'Record Correction Guidance') }]} />
              <div className="grid-2">
                <DatePickerField label={L('तारीख *', 'तिथि *', 'Date *')} value={tDate} onChange={setTDate} error={tTouched.tDate ? validateDate(tDate, lang, { allowFuture: false, required: true }) : ''} />
                <VoiceInput label={L('उपस्थित आशा संख्या', 'उपस्थित आशा संख्या', 'ASHA Attendees')} value={tAttendees} onChange={(v) => setTAttendees(v.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" />
              </div>
              <VoiceInput label={L('प्रशिक्षण तपशील *', 'प्रशिक्षण विवरण *', 'Training Notes *')} value={tNotes} onChange={setTNotes} onBlur={() => setTTouched((x) => ({ ...x, tNotes: true }))} error={tTouched.tNotes ? validateRequiredText(tNotes, lang, 2) : ''} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#00897B' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openFieldModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeFieldModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 520, overflowY: 'auto' }} onSubmit={handleSaveFieldVisit} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('बैठक / क्षेत्र भेट नोंद', 'बैठक / फील्ड विज़िट', 'Log Meeting / Field Visit')}</h3><button type="button" className="icon-close-btn" onClick={closeFieldModal}><X size={18} /></button></div>
            <div className="stack-12">
              <CustomSelect label={L('भेट / बैठक प्रकार *', 'प्रकार *', 'Activity Type *')} value={fType} onChange={setFType} options={[{ value: 'आशा नियमित बैठक', label: L('आशा वर्कर नियमित बैठक', 'आशा नियमित बैठक', 'Regular ASHA Meeting') }, { value: 'गाव प्रत्यक्ष क्षेत्र भेट', label: L('गावांमध्ये प्रत्यक्ष भेट', 'गांव क्षेत्र विज़िट', 'Village Field Visit') }, { value: 'आशा सोबत संयुक्त घरभेट', label: L('आशा सोबत घरभेट', 'आशा के साथ गृह भेंट', 'Joint Home Visit with ASHA') }, { value: 'VHND सहभाग', label: L('VHND सहभाग', 'VHND भागीदारी', 'VHND Participation') }, { value: 'ANM व CHO समन्वय', label: L('ANM आणि CHO समन्वय बैठक', 'ANM व CHO समन्वय', 'ANM & CHO Coordination') }]} />
              <div className="grid-2">
                <VoiceInput label={L('गाव / ठिकाण *', 'गांव / स्थान *', 'Village / Location *')} value={fVillage} onChange={setFVillage} onBlur={() => setFTouched((x) => ({ ...x, fVillage: true }))} error={fTouched.fVillage ? validateRequiredText(fVillage, lang, 2) : ''} />
                <DatePickerField label={L('तारीख *', 'तिथि *', 'Date *')} value={fDate} onChange={setFDate} error={fTouched.fDate ? validateDate(fDate, lang, { allowFuture: false, required: true }) : ''} />
              </div>
              <VoiceInput label={L('निरीक्षण / शेरा', 'टिप्पणी', 'Remarks')} value={fNotes} onChange={setFNotes} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#7B2FBE' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openAttModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAttModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 500, overflowY: 'auto' }} onSubmit={handleSaveAttendance} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('उपस्थिती व काम नोंद', 'उपस्थिति व गतिविधि', 'Log Attendance / Activity')}</h3><button type="button" className="icon-close-btn" onClick={closeAttModal}><X size={18} /></button></div>
            <div className="stack-12">
              <VoiceInput label={L('आशा वर्करचे नाव *', 'आशा का नाम *', 'ASHA Worker Name *')} value={aName} onChange={setAName} onBlur={() => setATouched((x) => ({ ...x, aName: true }))} error={aTouched.aName ? validateName(aName, lang) : ''} />
              <div className="grid-2">
                <VoiceInput label={L('गाव *', 'गांव *', 'Village *')} value={aVillage} onChange={setAVillage} onBlur={() => setATouched((x) => ({ ...x, aVillage: true }))} error={aTouched.aVillage ? validateRequiredText(aVillage, lang, 2) : ''} />
                <DatePickerField label={L('तारीख *', 'तिथि *', 'Date *')} value={aDate} onChange={setADate} error={aTouched.aDate ? validateDate(aDate, lang, { allowFuture: false, required: true }) : ''} />
              </div>
              <CustomSelect
                label={L('स्थिती *', 'स्थिति *', 'Status *')}
                value={aStatus}
                onChange={setAStatus}
                options={[
                  { value: 'Present', label: L('उपस्थित (Present)', 'उपस्थित (Present)', 'Present') },
                  { value: 'Field Visit', label: L('क्षेत्र भेट (Field Visit)', 'फील्ड विज़िट (Field Visit)', 'Field Visit') },
                  { value: 'Meeting', label: L('बैठक (Meeting)', 'बैठक (Meeting)', 'Meeting') },
                  { value: 'Leave', label: L('रजा (Leave)', 'अवकाश (Leave)', 'Leave') },
                ]}
              />
              <VoiceInput label={L('कामकाज तपशील', 'गतिविधि विवरण', 'Activity Details')} value={aActivity} onChange={setAActivity} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#37474F' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openGrvModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeGrvModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 500, overflowY: 'auto' }} onSubmit={handleSaveGrievance} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{L('अभिप्राय / तक्रार नोंदवा', 'सुझाव / शिकायत जोड़ें', 'Log Feedback / Grievance')}</h3><button type="button" className="icon-close-btn" onClick={closeGrvModal}><X size={18} /></button></div>
            <div className="stack-12">
              <VoiceInput label={L('आशा वर्कर / लाभार्थी नाव *', 'आशा / लाभार्थी का नाम *', 'From (ASHA / Beneficiary) *')} value={gFrom} onChange={setGFrom} onBlur={() => setGTouched((x) => ({ ...x, gFrom: true }))} error={gTouched.gFrom ? validateRequiredText(gFrom, lang, 2) : ''} />
              <CustomSelect label={L('विषय *', 'श्रेणी *', 'Category *')} value={gCategory} onChange={setGCategory} options={[{ value: 'औषध साठा / मानधन', label: L('औषध साठा / मानधन', 'दवा स्टॉक / मानदेय', 'Medicine Stock / Honorarium') }, { value: 'पोर्टल / ॲप तांत्रिक अडचण', label: L('पोर्टल / ॲप अडचण', 'पोर्टल / ऐप समस्या', 'Portal / App Issue') }, { value: 'लाभार्थी सेवा तक्रार', label: L('लाभार्थी सेवा तक्रार', 'लाभार्थी शिकायत', 'Beneficiary Service Issue') }, { value: 'अभिप्राय / सूचना', label: L('अभिप्राय / सूचना', 'सुझाव / फीडबैक', 'Feedback / Suggestion') }]} />
              <VoiceInput label={L('तपशील *', 'विवरण *', 'Details *')} value={gDetails} onChange={setGDetails} onBlur={() => setGTouched((x) => ({ ...x, gDetails: true }))} error={gTouched.gDetails ? validateRequiredText(gDetails, lang, 3) : ''} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#C62828' }}>{t('save')}</button>
          </form>
        </div>
      )}
    </div>
  );
}
