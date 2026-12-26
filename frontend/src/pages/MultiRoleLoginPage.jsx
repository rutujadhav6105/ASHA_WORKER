import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  HeartPulse,
  Hospital,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import FormInput from '../components/FormInput';
import LangSwitcher from '../components/LangSwitcher';
import { useApp } from '../context/AppContext';
import {
  validateAshaId,
  validateConfirmPassword,
  validateMobile,
  validatePassword,
} from '../utils/validators';

export default function MultiRoleLoginPage({
  initialTab = 'asha',
  onBack,
  onSuccess,
  onGoRegister,
}) {
  const { lang, setLang, t, registeredUsers } = useApp();
  const [tab, setTab] = useState(initialTab);
  const [idVal, setIdVal] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: verify ID/mobile, 2: OTP + new pass, 3: done
  const [forgotId, setForgotId] = useState('');
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotOtpInput, setForgotOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [forgotTouched, setForgotTouched] = useState({});
  const [forgotError, setForgotError] = useState('');
  const [resetNotice, setResetNotice] = useState('');

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const openForgotModal = () => {
    setForgotId(idVal);
    setForgotMobile(mobile);
    setForgotOtpInput('');
    setGeneratedOtp('');
    setNewPass('');
    setConfirmNewPass('');
    setForgotTouched({});
    setForgotError('');
    setForgotStep(1);
    setForgotOpen(true);
  };

  const closeForgotModal = () => {
    setForgotOpen(false);
    setForgotStep(1);
    setForgotId('');
    setForgotMobile('');
    setForgotOtpInput('');
    setGeneratedOtp('');
    setNewPass('');
    setConfirmNewPass('');
    setForgotTouched({});
    setForgotError('');
  };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const roles = [
    { id: 'asha', label: lang === 'mr' ? 'आशा वर्कर (ASHA Worker)' : lang === 'hi' ? 'आशा वर्कर (ASHA Worker)' : 'ASHA Worker', icon: HeartPulse, color: '#1A9E5C' },
    { id: 'supervisor', label: lang === 'mr' ? 'पर्यवेक्षक (Supervisor)' : lang === 'hi' ? 'सुपरवाइज़र (Supervisor)' : 'Supervisor', icon: Users, color: '#FF6B2B' },
    { id: 'admin', label: lang === 'mr' ? 'प्रशासक (Administrator)' : lang === 'hi' ? 'एडमिन (Administrator)' : 'Administrator', icon: ShieldCheck, color: '#1565C0' },
  ];

  const activeRole = roles.find((x) => x.id === tab) ?? roles[0];
  const activeColor = activeRole.color;
  const ActiveRoleIcon = activeRole.icon;

  const validateId = (v) => {
    const val = (v ?? '').trim();
    if (!val) return t('vRequired');
    if (tab === 'admin') {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'admin@nhm.gov.in';
    }
    if (tab === 'supervisor') {
      return /^SUP-\w{2,10}$/i.test(val) ? '' : 'SUP-WAR01';
    }
    return validateAshaId(val, lang);
  };

  const errors = {
    idVal: touched.idVal ? validateId(idVal) : '',
    mobile: tab !== 'admin' && touched.mobile ? validateMobile(mobile, lang) : '',
    password: touched.password ? validatePassword(password, lang) : '',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ idVal: true, mobile: true, password: true });
    if (
      validateId(idVal) ||
      (tab !== 'admin' && validateMobile(mobile, lang)) ||
      validatePassword(password, lang)
    ) {
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const found = registeredUsers.find(
        (u) => u.id?.toLowerCase() === idVal.trim().toLowerCase()
      );
      onSuccess(
        found ?? {
          name:
            tab === 'admin'
              ? (lang === 'mr' ? 'प्रशासक' : 'NHM Admin')
              : tab === 'supervisor'
              ? (lang === 'mr' ? 'पर्यवेक्षक' : 'Block Supervisor')
              : (lang === 'mr' ? 'आशा दीदी' : 'ASHA Didi'),
          id: idVal.trim().toUpperCase(),
          role: tab,
          mobile: mobile.trim(),
        }
      );
    }, 500);
  };

  const btnText =
    tab === 'admin'
      ? (lang === 'mr' ? 'प्रशासक म्हणून लॉगिन करा' : lang === 'hi' ? 'एडमिन लॉगिन करें' : 'Login as Administrator')
      : tab === 'supervisor'
      ? (lang === 'mr' ? 'पर्यवेक्षक म्हणून लॉगिन करा' : lang === 'hi' ? 'सुपरवाइज़र लॉगिन करें' : 'Login as Supervisor')
      : t('btnLogin');

  return (
    <div className="page-container">
      <div className="top-bar">
        {onBack ? (
          <button
            type="button"
            className="nav-pill-btn back-btn-themed"
            style={{ '--page-accent': activeColor }}
            onClick={onBack}
          >
            <ArrowLeft size={15} />
            {t('back')}
          </button>
        ) : (
          <span
            className="nav-pill-btn"
            style={{ color: activeColor, borderColor: `${activeColor}44` }}
          >
            <Hospital size={15} />
            NHM India
          </span>
        )}
        <LangSwitcher lang={lang} onChange={setLang} />
      </div>

      <div style={{ textAlign: 'center', marginBottom: 18 }}>
        <div
          style={{
            width: 66,
            height: 66,
            margin: '0 auto 10px',
            borderRadius: '50%',
            background: activeColor,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 10px 24px ${activeColor}44`,
          }}
        >
          <Hospital size={32} />
        </div>
        <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>{t('appTitle')}</h1>
        <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
          {t('loginSub')}
        </p>
      </div>

      <div className="form-card" style={{ padding: 20 }}>
        <div style={{ marginBottom: 16 }}>
          <label
            htmlFor="login-role-select"
            style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}
          >
            {lang === 'mr' ? 'भूमिका निवडा (Role)' : lang === 'hi' ? 'भूमिका चुनें (Role)' : 'Select Role'}
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <span
              style={{
                position: 'absolute',
                left: 12,
                color: activeColor,
                display: 'inline-flex',
                pointerEvents: 'none',
              }}
            >
              <ActiveRoleIcon size={18} />
            </span>
            <select
              id="login-role-select"
              value={tab}
              onChange={(e) => {
                setTab(e.target.value);
                setIdVal('');
                setTouched({});
              }}
              style={{
                width: '100%',
                appearance: 'none',
                padding: '11px 38px 11px 40px',
                borderRadius: 12,
                border: `1.5px solid ${activeColor}66`,
                background: `${activeColor}0D`,
                color: 'var(--text)',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              style={{
                position: 'absolute',
                right: 12,
                color: activeColor,
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="stack-12">
            <FormInput
              id="multi-login-id"
              label={tab === 'admin' ? t('email') : tab === 'supervisor' ? t('superId') : t('ashaId')}
              value={idVal}
              onChange={setIdVal}
              onBlur={() => setTouched((x) => ({ ...x, idVal: true }))}
              placeholder={tab === 'admin' ? 'admin@nhm.gov.in' : tab === 'supervisor' ? 'SUP-WAR01' : t('ashaIdHint')}
              icon={tab === 'admin' ? Mail : BadgeCheck}
              error={errors.idVal}
            />

            {tab !== 'admin' && (
              <FormInput
                id="multi-login-mobile"
                label={t('mobile')}
                value={mobile}
                onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                placeholder={t('mobileHint')}
                icon={Phone}
                inputMode="numeric"
                maxLength={10}
                error={errors.mobile}
              />
            )}

            <FormInput
              id="multi-login-pass"
              label={t('password')}
              type="password"
              value={password}
              onChange={setPassword}
              onBlur={() => setTouched((x) => ({ ...x, password: true }))}
              placeholder={t('passHint')}
              icon={Lock}
              error={errors.password}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              className="text-link-btn"
              style={{ color: activeColor, fontSize: 12.5, fontWeight: 700 }}
              onClick={openForgotModal}
            >
              {L('पासवर्ड विसरलात?', 'पासवर्ड भूल गए?', 'Forgot Password?')}
            </button>
          </div>

          {resetNotice && (
            <div
              style={{
                marginTop: 10,
                padding: '9px 12px',
                borderRadius: 10,
                background: `${activeColor}14`,
                border: `1px solid ${activeColor}44`,
                color: activeColor,
                fontSize: 12.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={16} />
              <span>{resetNotice}</span>
            </div>
          )}

          <button
            type="submit"
            className="primary-btn"
            style={{ background: activeColor }}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : <><LogIn size={18} /> {btnText}</>}
          </button>

          <div className="link-row">
            <button type="button" className="text-link-btn" onClick={() => onGoRegister(tab)}>
              {t('noAccount')}
            </button>
          </div>
        </form>
      </div>

      {forgotOpen && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 200 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForgotModal();
          }}
        >
          <div className="form-card" role="dialog" aria-modal="true" style={{ width: '100%', maxWidth: 420, padding: 20, margin: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: `${activeColor}18`,
                    color: activeColor,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <KeyRound size={18} />
                </span>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                    {L('पासवर्ड रीसेट करा', 'पासवर्ड रीसेट करें', 'Reset Password')}
                  </h3>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{activeRole.label}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={closeForgotModal}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--muted)', padding: 4 }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {forgotStep === 1 && (
              <div className="stack-12">
                <FormInput
                  id="forgot-id"
                  label={tab === 'admin' ? t('email') : tab === 'supervisor' ? t('superId') : t('ashaId')}
                  value={forgotId}
                  onChange={setForgotId}
                  onBlur={() => setForgotTouched((x) => ({ ...x, id: true }))}
                  placeholder={tab === 'admin' ? 'admin@nhm.gov.in' : tab === 'supervisor' ? 'SUP-WAR01' : t('ashaIdHint')}
                  icon={tab === 'admin' ? Mail : BadgeCheck}
                  error={forgotTouched.id ? validateId(forgotId) : ''}
                />
                <FormInput
                  id="forgot-mobile"
                  label={t('mobile')}
                  value={forgotMobile}
                  onChange={(v) => setForgotMobile(v.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => setForgotTouched((x) => ({ ...x, mobile: true }))}
                  placeholder={t('mobileHint')}
                  icon={Phone}
                  inputMode="numeric"
                  maxLength={10}
                  error={forgotTouched.mobile ? validateMobile(forgotMobile, lang) : ''}
                />
                {forgotError && <div style={{ color: '#E53935', fontSize: 12.5, fontWeight: 700 }}>{forgotError}</div>}
                <button
                  type="button"
                  className="primary-btn"
                  style={{ background: activeColor, marginTop: 4 }}
                  onClick={() => {
                    setForgotTouched({ id: true, mobile: true });
                    if (validateId(forgotId) || validateMobile(forgotMobile, lang)) return;
                    const otp = String(Math.floor(100000 + Math.random() * 900000));
                    setGeneratedOtp(otp);
                    setForgotError('');
                    setForgotStep(2);
                  }}
                >
                  {L('OTP पाठवा', 'OTP भेजें', 'Send OTP')}
                </button>
              </div>
            )}

            {forgotStep === 2 && (
              <div className="stack-12">
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: `${activeColor}12`,
                    border: `1px solid ${activeColor}40`,
                    color: activeColor,
                    fontSize: 12.5,
                    fontWeight: 700,
                  }}
                >
                  {L(
                    `तुमच्या ${forgotMobile} नंबरवर OTP पाठवला आहे (डेमो OTP: ${generatedOtp})`,
                    `आपके ${forgotMobile} नंबर पर OTP भेजा गया है (डेमो OTP: ${generatedOtp})`,
                    `OTP sent to ${forgotMobile} (Demo OTP: ${generatedOtp})`
                  )}
                </div>

                <FormInput
                  id="forgot-otp"
                  label={L('६ अंकी OTP', '6 अंकों का OTP', '6-Digit OTP')}
                  value={forgotOtpInput}
                  onChange={(v) => setForgotOtpInput(v.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  icon={ShieldCheck}
                  inputMode="numeric"
                  maxLength={6}
                />

                <FormInput
                  id="forgot-new-pass"
                  label={L('नवीन पासवर्ड', 'नया पासवर्ड', 'New Password')}
                  type="password"
                  value={newPass}
                  onChange={setNewPass}
                  onBlur={() => setForgotTouched((x) => ({ ...x, newPass: true }))}
                  placeholder={t('passHint')}
                  icon={Lock}
                  error={forgotTouched.newPass ? validatePassword(newPass, lang) : ''}
                />

                <FormInput
                  id="forgot-confirm-pass"
                  label={t('confirmPass')}
                  type="password"
                  value={confirmNewPass}
                  onChange={setConfirmNewPass}
                  onBlur={() => setForgotTouched((x) => ({ ...x, confirmNewPass: true }))}
                  placeholder={t('confirmHint')}
                  icon={Lock}
                  error={forgotTouched.confirmNewPass ? validateConfirmPassword(confirmNewPass, newPass, lang) : ''}
                />

                {forgotError && <div style={{ color: '#E53935', fontSize: 12.5, fontWeight: 700 }}>{forgotError}</div>}

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="nav-pill-btn back-btn-themed"
                    style={{ '--page-accent': activeColor }}
                    onClick={() => {
                      setForgotError('');
                      setForgotStep(1);
                    }}
                  >
                    <ArrowLeft size={14} /> {t('back')}
                  </button>
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ background: activeColor, marginTop: 0, flex: 1 }}
                    onClick={() => {
                      setForgotTouched((x) => ({ ...x, newPass: true, confirmNewPass: true }));
                      if (forgotOtpInput.trim() !== generatedOtp) {
                        setForgotError(L('चुकीचा OTP. कृपया तपासा.', 'गलत OTP। कृपया जांचें।', 'Invalid OTP. Please check and try again.'));
                        return;
                      }
                      if (validatePassword(newPass, lang) || validateConfirmPassword(confirmNewPass, newPass, lang)) {
                        return;
                      }
                      setIdVal(forgotId.trim().toUpperCase());
                      setPassword(newPass);
                      setResetNotice(L('पासवर्ड यशस्वीरित्या बदलला आहे! आता लॉगिन करा.', 'पासवर्ड सफलतापूर्वक बदला गया! अब लॉगिन करें।', 'Password reset successfully! You can now log in.'));
                      closeForgotModal();
                    }}
                  >
                    {L('पासवर्ड बदला', 'पासवर्ड बदलें', 'Update Password')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
