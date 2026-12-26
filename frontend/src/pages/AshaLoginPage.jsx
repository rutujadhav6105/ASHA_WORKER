import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  HeartPulse,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  UserPlus,
} from 'lucide-react';
import FormInput from '../components/FormInput';
import LangSwitcher from '../components/LangSwitcher';
import { tr } from '../data/translations';
import {
  validateAshaId,
  validateMobile,
  validatePassword,
} from '../utils/validators';

export default function AshaLoginPage({
  lang,
  onLangChange,
  onBack,
  onGoRegister,
  prefill,
  registeredUsers,
}) {
  const [ashaId, setAshaId] = useState(prefill?.ashaId ?? '');
  const [mobile, setMobile] = useState(prefill?.mobile ?? '');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [signedInUser, setSignedInUser] = useState(null);

  const errors = {
    ashaId: touched.ashaId ? validateAshaId(ashaId, lang) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang) : '',
    password: touched.password ? validatePassword(password, lang) : '',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ ashaId: true, mobile: true, password: true });

    const idErr = validateAshaId(ashaId, lang);
    const mobErr = validateMobile(mobile, lang);
    const pwErr = validatePassword(password, lang);
    if (idErr || mobErr || pwErr) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const matched = registeredUsers.find(
        (u) =>
          u.ashaId.toLowerCase() === ashaId.trim().toLowerCase() &&
          u.mobile === mobile.trim()
      );
      setSignedInUser(
        matched ?? {
          name: 'ASHA Worker',
          ashaId: ashaId.trim().toUpperCase(),
          mobile: mobile.trim(),
        }
      );
    }, 650);
  };

  if (signedInUser) {
    return (
      <div className="page-container">
        <div className="top-bar">
          <span className="nav-pill-btn">
            <HeartPulse size={15} />
            {tr('ashaBadge', lang)}
          </span>
          <LangSwitcher lang={lang} onChange={onLangChange} />
        </div>

        <div className="form-card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div className="success-circle">
            <CheckCircle2 size={38} />
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800 }}>
            {tr('loginSuccessTitle', lang)}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--muted)' }}>
            {tr('loginSuccessDesc', lang)}
          </p>

          <div className="summary-card">
            <div className="summary-row">
              <BadgeCheck size={16} />
              <strong>{signedInUser.name}</strong>
              <span>({signedInUser.ashaId})</span>
            </div>
            <div className="summary-row">
              <Phone size={16} />
              <span>{signedInUser.mobile}</span>
            </div>
            {signedInUser.village && (
              <div className="summary-row">
                <MapPin size={16} />
                <span>
                  {signedInUser.village}, {signedInUser.subDistrict}, {signedInUser.district}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setSignedInUser(null);
              setPassword('');
            }}
          >
            <LogOut size={18} />
            {tr('logout', lang)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="top-bar">
        <button
          type="button"
          className="nav-pill-btn back-btn-themed"
          style={{ '--page-accent': '#1A9E5C' }}
          onClick={onBack || onGoRegister}
        >
          <ArrowLeft size={15} />
          {tr('back', lang)}
        </button>
        <LangSwitcher lang={lang} onChange={onLangChange} />
      </div>

      <div className="hero-banner">
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div className="hero-content">
          <div className="hero-icon-wrap">
            <HeartPulse size={28} />
          </div>
          <div>
            <span className="hero-badge">{tr('ashaBadge', lang)}</span>
            <h1 className="hero-title">{tr('loginTitle', lang)}</h1>
            <p className="hero-desc">{tr('loginSub', lang)}</p>
          </div>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="stack-12">
          <FormInput
            id="login-asha-id"
            label={tr('ashaId', lang)}
            value={ashaId}
            onChange={(v) => setAshaId(v.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20))}
            onBlur={() => setTouched((t) => ({ ...t, ashaId: true }))}
            placeholder={tr('ashaIdHint', lang)}
            icon={BadgeCheck}
            error={errors.ashaId}
          />

          <FormInput
            id="login-mobile"
            label={tr('mobile', lang)}
            value={mobile}
            onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => setTouched((t) => ({ ...t, mobile: true }))}
            placeholder={tr('mobileHint', lang)}
            icon={Phone}
            inputMode="numeric"
            maxLength={10}
            error={errors.mobile}
          />

          <FormInput
            id="login-password"
            label={tr('password', lang)}
            type="password"
            value={password}
            onChange={setPassword}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            placeholder={tr('passHint', lang)}
            icon={Lock}
            error={errors.password}
          />
        </div>

        <div className="login-meta-row">
          <button
            type="button"
            className="muted-link-btn"
            onClick={() =>
              alert('Please contact your Block Supervisor or NHM Helpdesk to reset your ASHA password.')
            }
          >
            {tr('forgotPass', lang)}
          </button>
        </div>

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? (
            <span className="spinner" />
          ) : (
            <>
              <LogIn size={18} />
              {tr('btnLogin', lang)}
            </>
          )}
        </button>

        <div className="link-row">
          <button type="button" className="text-link-btn" onClick={onGoRegister}>
            {tr('noAccount', lang)}
          </button>
        </div>
      </form>

      <p className="footer-note">{tr('appSubtitle', lang)}</p>
    </div>
  );
}
