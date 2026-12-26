import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Baby,
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  ClipboardList,
  FileText,
  Grid,
  HeartHandshake,
  HeartPulse,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Pill,
  Sparkles,
  Stethoscope,
  Syringe,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import LangSwitcher from '../components/LangSwitcher';
import PastMonthReportCalendar from '../components/PastMonthReportCalendar';
import { useApp } from '../context/AppContext';
import { AiAssistantPopup } from '../pages/ToolsPages';

export default function DashboardShell({
  activeRoute,
  onNavigate,
  onBack,
  onLogout,
  children,
}) {
  const { lang, setLang, t, user, pregnantWomen, vaccines, medicines, supervisorAlerts, ashaAlerts } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [globalCalOpen, setGlobalCalOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const topRef = useRef(null);
  const [headerH, setHeaderH] = useState(96);

  useEffect(() => {
    const el = topRef.current;
    if (!el) return;
    const update = () => setHeaderH(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [lang, user]);

  const alertCount =
    user?.role === 'supervisor'
      ? vaccines.filter((v) => v.status === 'Overdue').length +
        pregnantWomen.filter((p) => p.risk === 'High Risk').length +
        (supervisorAlerts?.length || 0)
      : vaccines.filter((v) => v.status === 'Overdue').length +
        pregnantWomen.filter((p) => p.risk === 'High Risk').length +
        medicines.filter((m) => m.status !== 'In Stock').length +
        (ashaAlerts?.length || 0);

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const drawerLinks =
    user?.role === 'supervisor'
      ? [
          { id: 'supervisor', label: t('navDashboard'), icon: LayoutDashboard },
          { id: 'sup-asha-workers', label: L('नेमलेल्या आशा वर्कर', 'नियुक्त आशा वर्कर', 'Assigned ASHA Workers'), icon: Users },
          { id: 'sup-performance', label: L('आशा कामगिरी', 'आशा प्रदर्शन', 'ASHA Performance'), icon: Activity },
          { id: 'sup-beneficiary', label: L('लाभार्थी निरीक्षण', 'लाभार्थी निगरानी', 'Beneficiary Monitoring'), icon: UserPlus },
          { id: 'sup-pregnancy', label: L('गर्भवती पाठपुरावा', 'गर्भावस्था ट्रैकिंग', 'Pregnancy Tracking'), icon: HeartPulse },
          { id: 'sup-immunization', label: L('लसीकरण पाठपुरावा', 'टीकाकरण ट्रैकिंग', 'Immunization Tracking'), icon: Syringe },
          { id: 'sup-pending', label: L('प्रलंबित कामे', 'लंबित कार्य', 'Pending Tasks'), icon: ClipboardList },
          { id: 'sup-visits', label: L('क्षेत्र भेट निरीक्षण', 'फील्ड विज़िट निगरानी', 'Field Visit Monitoring'), icon: Calendar },
          { id: 'sup-attendance', label: L('उपस्थिती व काम नोंदी', 'उपस्थिति व गतिविधि', 'Attendance / Activity Records'), icon: CalendarClock },
          { id: 'sup-reports', label: L('मासिक अहवाल', 'मासिक रिपोर्ट', 'Monthly Reports'), icon: BarChart3 },
          { id: 'sup-training', label: L('प्रशिक्षण व बैठका', 'प्रशिक्षण व बैठकें', 'Training & Meetings'), icon: BookOpen },
          { id: 'sup-grievances', label: L('अभिप्राय व तक्रारी', 'सुझाव व शिकायतें', 'Feedback & Grievances'), icon: MessageCircle },
          { id: 'notifications', label: L('सूचना (Notifications)', 'सूचनाएं (Notifications)', 'Notifications'), icon: Bell },
        ]
      : [
          { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
          { id: 'visits', label: t('navVisits'), icon: Home },
          { id: 'maternal', label: t('navMahila'), icon: HeartPulse },
          { id: 'vaccine', label: t('navVaccine'), icon: Syringe },
          { id: 'child-health', label: t('navChildHealth'), icon: Baby },
          { id: 'senior-care', label: t('navSeniorCare'), icon: Stethoscope },
          { id: 'family-planning', label: t('navFamily'), icon: HeartHandshake },
          { id: 'bpl-list', label: lang === 'mr' ? 'BPL कुटुंब यादी' : lang === 'hi' ? 'BPL परिवार सूची' : 'BPL List', icon: BadgeCheck },
          { id: 'medicine', label: t('navMedicine'), icon: Pill },
          { id: 'earnings', label: t('navEarnings'), icon: Wallet },
          { id: 'daily-report', label: t('navDailyReport'), icon: ClipboardList },
          { id: 'registers', label: t('navRegisters'), icon: BookOpen },
          { id: 'reports', label: t('navReports'), icon: BarChart3 },
          { id: 'schemes', label: t('navSchemes'), icon: FileText },
          { id: 'notifications', label: t('navNotifications'), icon: Bell },
        ];

  const go = (id) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  const renderNavList = () => (
    <>
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
        {drawerLinks.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '10px 12px',
                borderRadius: 11,
                border: 'none',
                background: active ? 'var(--green-light)' : 'transparent',
                color: active ? 'var(--green-dark)' : 'var(--text)',
                fontWeight: active ? 700 : 500,
                fontSize: 13.5,
                cursor: 'pointer',
                textAlign: 'left',
                marginBottom: 2,
              }}
            >
              <Icon size={17} color={active ? '#1A9E5C' : '#6B7A8D'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="dash-layout">
      {/* Static & Stable Fixed Top Bar */}
      <div ref={topRef} className="dash-top-fixed">
        {/* Top App Bar — Clean 2-tier responsive header (no overlap on mobile) */}
        <header className="app-header">
        <div className="app-header-top">
          <div className="header-brand" style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              style={{
                border: '1.5px solid var(--border)',
                background: '#fff',
                borderRadius: 10,
                width: 36,
                height: 36,
                flexShrink: 0,
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text)',
              }}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.role === 'supervisor'
                  ? lang === 'mr'
                    ? 'आशा पर्यवेक्षक पोर्टल'
                    : lang === 'hi'
                    ? 'आशा सुपरवाइज़र पोर्टल'
                    : 'Supervisor Portal'
                  : user?.role === 'admin'
                  ? lang === 'mr'
                    ? 'प्रशासक पोर्टल'
                    : lang === 'hi'
                    ? 'एडमिन पोर्टल'
                    : 'Admin Portal'
                  : t('appTitle')}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.village ? `${user.village}, ${user.subDistrict}, ${user.district}` : t('appSubtitle')}
              </div>
            </div>
          </div>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setGlobalCalOpen(true)}
              title={lang === 'mr' ? 'कॅलेंडर' : lang === 'hi' ? 'कैलेंडर' : 'Calendar'}
              aria-label="Calendar"
              className={`header-icon-btn ${globalCalOpen ? 'is-active' : ''}`}
            >
              <Calendar size={17} />
            </button>

            <button
              type="button"
              onClick={() => go('notifications')}
              title={t('navNotifications')}
              aria-label={t('navNotifications')}
              className={`header-icon-btn ${activeRoute === 'notifications' ? 'is-active' : ''}`}
            >
              <Bell size={17} />
              {alertCount > 0 && <span className="header-badge">{alertCount}</span>}
            </button>

            <button
              type="button"
              onClick={() => go('profile')}
              title={t('navProfile')}
              aria-label={t('navProfile')}
              className={`header-icon-btn ${activeRoute === 'profile' ? 'is-active' : ''}`}
              style={{ overflow: 'hidden', padding: 0 }}
            >
              {user?.photo ? (
                <img
                  src={user.photo}
                  alt={user.name || 'Profile'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <User size={17} />
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              title={t('logout')}
              aria-label={t('logout')}
              className="header-icon-btn is-danger"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>

        {/* Sub-header: Greeting + Language Switcher */}
        <div className="app-header-sub">
          <div className="header-greeting" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--green-dark)' }}>
            {(() => {
              const h = new Date().getHours();
              if (h < 12) {
                return lang === 'mr'
                  ? '🙏 नमस्कार, शुभ सकाळ!'
                  : lang === 'hi'
                  ? '🙏 नमस्कार, शुभ प्रभात!'
                  : '🙏 Namaskar, Good Morning!';
              }
              if (h < 17) {
                return lang === 'mr'
                  ? '🙏 नमस्कार, शुभ दुपार!'
                  : lang === 'hi'
                  ? '🙏 नमस्कार, शुभ दोपहर!'
                  : '🙏 Namaskar, Good Afternoon!';
              }
              return lang === 'mr'
                ? '🙏 नमस्कार, शुभ संध्याकाळ!'
                : lang === 'hi'
                ? '🙏 नमस्कार, शुभ संध्या!'
                : '🙏 Namaskar, Good Evening!';
            })()}
          </div>
          <div className="header-lang">
            <LangSwitcher lang={lang} onChange={setLang} />
          </div>
        </div>
      </header>
      </div>

      {/* Body: Desktop Sidebar + Main Content */}
      <div className="dash-body" style={{ paddingTop: headerH }}>
        <aside className="desktop-sidebar" style={{ top: headerH }}>
          {renderNavList()}
        </aside>

        <main className="dash-main">
          <div className="dash-main-inner">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Slide-out Drawer */}
      {drawerOpen && (
        <div
          className="modal-backdrop"
          style={{ justifyContent: 'flex-start', alignItems: 'stretch', padding: 0, zIndex: 120 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            style={{
              width: 295,
              maxWidth: '85vw',
              height: '100dvh',
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '6px 0 28px rgba(0,0,0,0.18)',
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, var(--green), var(--green-dark))',
                color: '#fff',
                padding: '20px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>
                  {user?.name || (lang === 'en' ? 'ASHA Didi' : 'आशा दीदी')}
                </div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>{user?.id || 'MH-ASHA-001'}</div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: 8,
                  padding: 6,
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            {renderNavList()}
          </aside>
        </div>
      )}

      {globalCalOpen && (
        <PastMonthReportCalendar
          modalOnly
          open={globalCalOpen}
          onClose={() => setGlobalCalOpen(false)}
          onNavigate={go}
        />
      )}

      {aiOpen && <AiAssistantPopup onClose={() => setAiOpen(false)} />}

      {/* Floating Circular आशा AI सहाय्यक Button */}
      <button
        type="button"
        onClick={() => setAiOpen((v) => !v)}
        title={t('navAi')}
        aria-label={t('navAi')}
        style={{
          position: 'fixed',
          right: 22,
          bottom: 22,
          zIndex: 95,
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.85)',
          background: 'linear-gradient(135deg, #00897B, #00695C)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 10px 26px rgba(0, 137, 123, 0.38)',
          cursor: 'pointer',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.08)';
          e.currentTarget.style.boxShadow = '0 14px 30px rgba(0, 137, 123, 0.48)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 10px 26px rgba(0, 137, 123, 0.38)';
        }}
      >
        {aiOpen ? <X size={22} /> : <Sparkles size={24} />}
      </button>
    </div>
  );
}
