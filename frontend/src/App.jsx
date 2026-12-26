import React, { useEffect, useState } from 'react';
import DashboardShell from './components/DashboardShell';
import { AppProvider, useApp } from './context/AppContext';
import AshaRegistersPage from './pages/AshaRegistersPage';
import UnifiedRegisterPage from './pages/UnifiedRegisterPage';
import BirthSpacingPage from './pages/BirthSpacingPage';
import BplListPage from './pages/BplListPage';
import ChildHealthPage from './pages/ChildHealthPage';
import DashboardHomePage, { MoreHubPage } from './pages/DashboardHomePage';
import FamilyPlanningPage from './pages/FamilyPlanningPage';
import HomeVisitsPage from './pages/HomeVisitsPage';
import MaternalHealthPage from './pages/MaternalHealthPage';
import MultiRoleLoginPage from './pages/MultiRoleLoginPage';
import { DailyReportPage, EnhancedReportsPage } from './pages/ReportsAndDailyPages';
import { SchemesPage, SupervisorPage } from './pages/SchemesAndSupervisorPages';
import SeniorCitizenPage from './pages/SeniorCitizenPage';
import { EarningsPage, MedicineStockPage } from './pages/StockAndFinancePages';
import {
  NotificationsPage,
  ProfileSettingsPage,
} from './pages/ToolsPages';
import VaccinationPage from './pages/VaccinationPage';

function AppRouter() {
  const {
    lang,
    setLang,
    user,
    setUser,
    registeredUsers,
    registerUser,
    dashRoute,
    navigateDash,
    goBackDash,
    resetDashNav,
  } = useApp();

  // authScreen: 'login' | 'register' | 'register-asha' | 'register-admin' | 'register-supervisor'
  const [authScreen, setAuthScreen] = useState(() => {
    const h = window.location.hash;
    if (h === '#/register') return 'register';
    return 'login';
  });
  const [loginTab, setLoginTab] = useState('asha');
  const [prefill, setPrefill] = useState(null);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [user]);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash;
      if (h === '#/login') setAuthScreen('login');
      else if (h === '#/register') setAuthScreen('register');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const requestLogout = () => {
    setConfirmLogoutOpen(true);
  };

  const confirmLogout = () => {
    setConfirmLogoutOpen(false);
    setUser(null);
    resetDashNav();
    setAuthScreen('login');
    window.location.hash = '';
  };

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  if (user) {
    const renderRoute = () => {
      switch (dashRoute) {
        case 'dashboard':
        case 'analysis':
          return user?.role === 'supervisor'
            ? <SupervisorPage section="overview" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'visits':
          return <HomeVisitsPage />;
        case 'maternal':
          return <MaternalHealthPage />;
        case 'vaccine':
          return <VaccinationPage />;
        case 'more':
          return <MoreHubPage onNavigate={navigateDash} />;
        case 'child-health':
          return <ChildHealthPage />;
        case 'senior-care':
          return <SeniorCitizenPage />;
        case 'family-planning':
          return <FamilyPlanningPage />;
        case 'birth-spacing':
          return <FamilyPlanningPage initialTab="spacing" />;
        case 'bpl-list':
          return <BplListPage />;
        case 'medicine':
          return <MedicineStockPage />;
        case 'earnings':
          return <EarningsPage />;
        case 'daily-report':
          return <DailyReportPage />;
        case 'registers':
          return <AshaRegistersPage />;
        case 'reports':
          return <EnhancedReportsPage />;
        case 'schemes':
          return <SchemesPage />;
        case 'supervisor':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="overview" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-asha-workers':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="asha-workers" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-performance':
        case 'sup-review':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="performance" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-beneficiary':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="beneficiary" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-pregnancy':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="pregnancy" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-immunization':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="immunization" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-pending':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="pending" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-visits':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="visits" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-attendance':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="attendance" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-reports':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="reports" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-training':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="training" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'sup-grievances':
          return user?.role === 'supervisor' || user?.role === 'admin'
            ? <SupervisorPage section="grievances" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
        case 'whatsapp':
          return <NotificationsPage />;
        case 'notifications':
          return <NotificationsPage />;
        case 'profile':
          return <ProfileSettingsPage onLogout={requestLogout} />;
        default:
          return user?.role === 'supervisor'
            ? <SupervisorPage section="overview" onNavigate={navigateDash} />
            : <DashboardHomePage onNavigate={navigateDash} />;
      }
    };

    return (
      <>
        <DashboardShell
          activeRoute={dashRoute}
          onNavigate={navigateDash}
          onBack={goBackDash}
          onLogout={requestLogout}
        >
          {renderRoute()}
        </DashboardShell>

        {confirmLogoutOpen && (
          <div
            className="modal-backdrop"
            style={{ zIndex: 200 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setConfirmLogoutOpen(false);
            }}
          >
            <div className="success-dialog" role="dialog" aria-modal="true" style={{ maxWidth: 380 }}>
              <h3 style={{ marginBottom: 8 }}>
                {L('लॉग आउट / बाहेर पडायचे का?', 'लॉग आउट / बाहर निकलें?', 'Confirm Sign Out / Exit')}
              </h3>
              <p style={{ marginBottom: 18 }}>
                {L(
                  'तुम्हाला खरोखर आशा वर्कर पोर्टलमधून लॉग आउट करायचे आहे का?',
                  'क्या आप वाकई आशा वर्कर पोर्टल से लॉग आउट करना चाहते हैं?',
                  'Are you sure you want to sign out of the ASHA Worker Portal?'
                )}
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="nav-pill-btn"
                  style={{ flex: 1, justifyContent: 'center', padding: '11px' }}
                  onClick={() => setConfirmLogoutOpen(false)}
                >
                  {L('रद्द करा', 'रद्द करें', 'Cancel')}
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  style={{ flex: 1, marginTop: 0, height: 42, background: '#E53935' }}
                  onClick={confirmLogout}
                >
                  {L('होय, लॉग आउट', 'हाँ, लॉग आउट', 'Yes, Sign Out')}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <main className="app-shell">
      {authScreen === 'login' && (
        <MultiRoleLoginPage
          initialTab={loginTab}
          onSuccess={(u) => {
            setUser(u);
            resetDashNav();
          }}
          onGoRegister={(role) => {
            setLoginTab(role || 'asha');
            setAuthScreen('register');
          }}
        />
      )}

      {(authScreen === 'register' ||
        authScreen === 'register-asha' ||
        authScreen === 'register-admin' ||
        authScreen === 'register-supervisor') && (
        <UnifiedRegisterPage
          initialRole={
            authScreen === 'register-admin'
              ? 'admin'
              : authScreen === 'register-supervisor'
              ? 'supervisor'
              : loginTab || 'asha'
          }
          onBack={() => {
            window.location.hash = '';
            setAuthScreen('login');
          }}
          onGoLogin={(role, data) => {
            if (data) setPrefill(data);
            setLoginTab(role || 'asha');
            setAuthScreen('login');
          }}
        />
      )}
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
