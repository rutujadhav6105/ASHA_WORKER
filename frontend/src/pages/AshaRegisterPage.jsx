import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  HeartPulse,
  Lock,
  LogIn,
  Map,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import FormInput from '../components/FormInput';
import LangSwitcher from '../components/LangSwitcher';
import SearchableSelect from '../components/SearchableSelect';
import { LOCATION_DATA } from '../data/locations';
import { tr } from '../data/translations';
import {
  getPasswordStrength,
  validateAshaId,
  validateConfirmPassword,
  validateMobile,
  validateName,
  validatePassword,
} from '../utils/validators';

export default function AshaRegisterPage({
  lang,
  onLangChange,
  onBack,
  onGoLogin,
  onRegistered,
}) {
  const [name, setName] = useState('');
  const [ashaId, setAshaId] = useState('');
  const [district, setDistrict] = useState('');
  const [subDistrict, setSubDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const districts = useMemo(() => Object.keys(LOCATION_DATA), []);
  const subDistricts = useMemo(
    () => (district ? Object.keys(LOCATION_DATA[district] ?? {}) : []),
    [district]
  );
  const villages = useMemo(
    () => (district && subDistrict ? LOCATION_DATA[district]?.[subDistrict] ?? [] : []),
    [district, subDistrict]
  );

  // Progress steps
  const personalDone = !validateName(name, lang);
  const locationDone =
    !validateAshaId(ashaId, lang) && Boolean(district && subDistrict && village);
  const securityDone =
    !validateMobile(mobile, lang) &&
    !validatePassword(password, lang) &&
    !validateConfirmPassword(confirmPass, password, lang);

  const progressPct = useMemo(() => {
    let filled = 0;
    if (name.trim().length >= 3) filled++;
    if (ashaId.trim()) filled++;
    if (district) filled++;
    if (subDistrict) filled++;
    if (village) filled++;
    if (mobile.trim().length === 10) filled++;
    if (password.length >= 6) filled++;
    if (confirmPass && confirmPass === password) filled++;
    return Math.round((filled / 8) * 100);
  }, [name, ashaId, district, subDistrict, village, mobile, password, confirmPass]);

  const strength = getPasswordStrength(password);
  const strengthColor =
    strength < 0.45 ? '#e53935' : strength < 0.8 ? '#f59e0b' : '#1a9e5c';
  const strengthText =
    strength < 0.45 ? tr('weak', lang) : strength < 0.8 ? tr('medium', lang) : tr('strong', lang);

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    ashaId: touched.ashaId ? validateAshaId(ashaId, lang) : '',
    district: touched.district && !district ? tr('vSelectDistrict', lang) : '',
    subDistrict:
      touched.subDistrict && !subDistrict ? tr('vSelectSubDistrict', lang) : '',
    village: touched.village && !village ? tr('vSelectVillage', lang) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang) : '',
    password: touched.password ? validatePassword(password, lang) : '',
    confirmPass: touched.confirmPass
      ? validateConfirmPassword(confirmPass, password, lang)
      : '',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      ashaId: true,
      district: true,
      subDistrict: true,
      village: true,
      mobile: true,
      password: true,
      confirmPass: true,
    });

    const hasErrors =
      validateName(name, lang) ||
      validateAshaId(ashaId, lang) ||
      !district ||
      !subDistrict ||
      !village ||
      validateMobile(mobile, lang) ||
      validatePassword(password, lang) ||
      validateConfirmPassword(confirmPass, password, lang);

    if (hasErrors) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onRegistered({
        name: name.trim(),
        ashaId: ashaId.trim().toUpperCase(),
        district,
        subDistrict,
        village,
        mobile: mobile.trim(),
      });
      setShowSuccess(true);
    }, 700);
  };

  return (
    <div className="page-container">
      {/* Top Bar */}
      <div className="top-bar">
        <button
          type="button"
          className="nav-pill-btn back-btn-themed"
          style={{ '--page-accent': '#1A9E5C' }}
          onClick={() => (onBack ? onBack() : onGoLogin())}
        >
          <ArrowLeft size={15} />
          {tr('back', lang)}
        </button>
        <LangSwitcher lang={lang} onChange={onLangChange} />
      </div>

      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div className="hero-content">
          <div className="hero-icon-wrap">
            <HeartPulse size={28} />
          </div>
          <div>
            <span className="hero-badge">{tr('ashaBadge', lang)}</span>
            <h1 className="hero-title">{tr('ashaReg', lang)}</h1>
            <p className="hero-desc">{tr('ashaRegDesc', lang)}</p>
          </div>
        </div>
      </div>

      {/* Interactive Progress Card */}
      <div className="progress-card">
        <div className="progress-steps">
          <div className={`progress-step ${personalDone ? 'done' : ''}`}>
            <span className="step-dot">
              {personalDone ? <Check size={13} /> : <User size={13} />}
            </span>
            <span>{tr('stepPersonal', lang)}</span>
          </div>
          <div className={`progress-step ${locationDone ? 'done' : ''}`}>
            <span className="step-dot">
              {locationDone ? <Check size={13} /> : <MapPin size={13} />}
            </span>
            <span>{tr('stepLocation', lang)}</span>
          </div>
          <div className={`progress-step ${securityDone ? 'done' : ''}`}>
            <span className="step-dot">
              {securityDone ? <Check size={13} /> : <ShieldCheck size={13} />}
            </span>
            <span>{tr('stepSecurity', lang)}</span>
          </div>
        </div>
        <div className="progress-bar-row">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="progress-pct">
            {progressPct}% {tr('completed', lang)}
          </span>
        </div>
      </div>

      {/* Registration Form Card */}
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {/* Section 1: Personal */}
        <div className="section-head">
          <span className={`section-badge ${personalDone ? 'done' : ''}`}>
            {personalDone ? <Check size={14} /> : <User size={14} />}
          </span>
          <span className="section-title">{tr('secPersonal', lang)}</span>
        </div>

        <FormInput
          id="reg-name"
          label={tr('fullName', lang)}
          value={name}
          onChange={setName}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          placeholder={tr('fullNameHint', lang)}
          icon={User}
          error={errors.name}
        />

        {/* Section 2: Service Area Location */}
        <div className="section-head" style={{ marginTop: 18 }}>
          <span className={`section-badge ${locationDone ? 'done' : ''}`}>
            {locationDone ? <Check size={14} /> : <Map size={14} />}
          </span>
          <span className="section-title">{tr('secLocation', lang)}</span>
        </div>

        <div className="stack-12">
          <FormInput
            id="reg-asha-id"
            label={tr('ashaId', lang)}
            value={ashaId}
            onChange={(v) => setAshaId(v.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20))}
            onBlur={() => setTouched((t) => ({ ...t, ashaId: true }))}
            placeholder={tr('ashaIdHint', lang)}
            icon={BadgeCheck}
            error={errors.ashaId}
          />

          <div className="grid-2">
            <SearchableSelect
              label={tr('district', lang)}
              placeholder={tr('selectDistrict', lang)}
              value={district}
              options={districts}
              icon={Building2}
              error={errors.district}
              searchPlaceholder={tr('searchHint', lang)}
              emptyText={tr('noResults', lang)}
              onSelect={(val) => {
                setTouched((t) => ({ ...t, district: true }));
                if (val !== district) {
                  setDistrict(val);
                  setSubDistrict('');
                  setVillage('');
                }
              }}
            />

            <SearchableSelect
              label={tr('subDistrict', lang)}
              placeholder={
                district ? tr('selectSubDistrict', lang) : tr('selectDistrictFirst', lang)
              }
              value={subDistrict}
              options={subDistricts}
              icon={Map}
              disabled={!district}
              error={errors.subDistrict}
              searchPlaceholder={tr('searchHint', lang)}
              emptyText={tr('noResults', lang)}
              onSelect={(val) => {
                setTouched((t) => ({ ...t, subDistrict: true }));
                if (val !== subDistrict) {
                  setSubDistrict(val);
                  setVillage('');
                }
              }}
            />
          </div>

          <SearchableSelect
            label={tr('village', lang)}
            placeholder={
              subDistrict
                ? tr('selectVillage', lang)
                : tr('selectSubDistrictFirst', lang)
            }
            value={village}
            options={villages}
            icon={MapPin}
            disabled={!subDistrict}
            error={errors.village}
            searchPlaceholder={tr('searchHint', lang)}
            emptyText={tr('noResults', lang)}
            onSelect={(val) => {
              setTouched((t) => ({ ...t, village: true }));
              setVillage(val);
            }}
          />
        </div>

        {/* Live Assigned Service Area Breadcrumb */}
        {district && (
          <div className="area-pill">
            <span className="area-pill-icon">
              {village ? <CheckCircle2 size={18} /> : <MapPin size={18} />}
            </span>
            <div>
              <div className="area-pill-label">{tr('assignedArea', lang)}</div>
              <div className="area-pill-path">
                {[district, subDistrict, village].filter(Boolean).join('  ›  ')}
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Contact & Security */}
        <div className="section-head" style={{ marginTop: 18 }}>
          <span className={`section-badge ${securityDone ? 'done' : ''}`}>
            {securityDone ? <Check size={14} /> : <ShieldCheck size={14} />}
          </span>
          <span className="section-title">{tr('secContact', lang)}</span>
        </div>

        <div className="stack-12">
          <FormInput
            id="reg-mobile"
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

          <div className="grid-2">
            <FormInput
              id="reg-password"
              label={tr('password', lang)}
              type="password"
              value={password}
              onChange={setPassword}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              placeholder={tr('passHint', lang)}
              icon={Lock}
              error={errors.password}
            />

            <FormInput
              id="reg-confirm"
              label={tr('confirmPass', lang)}
              type="password"
              value={confirmPass}
              onChange={setConfirmPass}
              onBlur={() => setTouched((t) => ({ ...t, confirmPass: true }))}
              placeholder={tr('confirmHint', lang)}
              icon={Lock}
              error={errors.confirmPass}
            />
          </div>
        </div>

        {/* Live Password Strength Meter */}
        {password && (
          <div className="strength-row">
            <span className="strength-label">{tr('passStrength', lang)}:</span>
            <div className="strength-track">
              <div
                className="strength-fill"
                style={{
                  width: `${Math.round(strength * 100)}%`,
                  backgroundColor: strengthColor,
                }}
              />
            </div>
            <span className="strength-text" style={{ color: strengthColor }}>
              {strengthText}
            </span>
          </div>
        )}

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? (
            <span className="spinner" />
          ) : (
            <>
              <UserCheck size={18} />
              {tr('btnRegister', lang)}
            </>
          )}
        </button>

        <div className="link-row">
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onGoLogin()}
          >
            {tr('haveAccount', lang)}
          </button>
        </div>
      </form>

      <p className="footer-note">{tr('appSubtitle', lang)}</p>

      {/* Success Dialog */}
      {showSuccess && (
        <div className="modal-backdrop">
          <div className="success-dialog" role="dialog" aria-modal="true">
            <div className="success-circle">
              <CheckCircle2 size={38} />
            </div>
            <h3>{tr('regSuccess', lang)}</h3>
            <p>{tr('regMsg', lang)}</p>

            <div className="summary-card">
              <div className="summary-row">
                <User size={16} />
                <strong>{name.trim()}</strong>
              </div>
              <div className="summary-row">
                <BadgeCheck size={16} />
                <span>{ashaId.trim().toUpperCase()}</span>
              </div>
              <div className="summary-row">
                <MapPin size={16} />
                <span>
                  {village}, {subDistrict}, {district}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setShowSuccess(false);
                onGoLogin({
                  ashaId: ashaId.trim().toUpperCase(),
                  mobile: mobile.trim(),
                });
              }}
            >
              <LogIn size={18} />
              {tr('goLogin', lang)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
