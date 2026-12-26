import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  HeartPulse,
  Lock,
  LogIn,
  Mail,
  Map,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import FormInput from '../components/FormInput';
import LangSwitcher from '../components/LangSwitcher';
import SearchableSelect from '../components/SearchableSelect';
import { useApp } from '../context/AppContext';
import { LOCATION_DATA } from '../data/locations';
import {
  getPasswordStrength,
  validateAshaId,
  validateConfirmPassword,
  validateMobile,
  validateName,
  validatePassword,
} from '../utils/validators';

export default function UnifiedRegisterPage({
  initialRole = 'asha',
  onBack,
  onGoLogin,
}) {
  const { lang, setLang, t, registerUser } = useApp();
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [idVal, setIdVal] = useState('');
  const [district, setDistrict] = useState('');
  const [subDistrict, setSubDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [extra, setExtra] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  const roleOptions = [
    {
      id: 'asha',
      label: lang === 'mr' ? 'आशा वर्कर (ASHA Worker)' : lang === 'hi' ? 'आशा वर्कर (ASHA Worker)' : 'ASHA Worker',
      badge: t('ashaBadge'),
      title: t('ashaReg'),
      desc: t('ashaRegDesc'),
      icon: HeartPulse,
      color: '#1A9E5C',
    },
    {
      id: 'supervisor',
      label: lang === 'mr' ? 'पर्यवेक्षक (Supervisor)' : lang === 'hi' ? 'सुपरवाइज़र (Supervisor)' : 'Supervisor',
      badge: t('superBadge'),
      title: t('superReg'),
      desc: t('appSubtitle'),
      icon: Users,
      color: '#FF6B2B',
    },
    {
      id: 'admin',
      label: lang === 'mr' ? 'प्रशासक (Administrator)' : lang === 'hi' ? 'एडमिन (Administrator)' : 'Administrator',
      badge: t('adminBadge'),
      title: t('adminReg'),
      desc: t('appSubtitle'),
      icon: ShieldCheck,
      color: '#1565C0',
    },
  ];

  const activeRole = roleOptions.find((r) => r.id === role) ?? roleOptions[0];
  const activeColor = activeRole.color;
  const ActiveIcon = activeRole.icon;
  const isAsha = role === 'asha';
  const isAdmin = role === 'admin';

  const districts = useMemo(() => Object.keys(LOCATION_DATA), []);
  const subDistricts = useMemo(
    () => (district ? Object.keys(LOCATION_DATA[district] ?? {}) : []),
    [district]
  );
  const villages = useMemo(
    () => (district && subDistrict ? LOCATION_DATA[district]?.[subDistrict] ?? [] : []),
    [district, subDistrict]
  );

  const validateId = (v) => {
    const val = (v ?? '').trim();
    if (!val) return t('vRequired');
    if (isAsha) return validateAshaId(val, lang);
    if (isAdmin) return /^ADM-\w{2,10}$/i.test(val) ? '' : 'ADM-NHM01';
    return /^SUP-\w{2,10}$/i.test(val) ? '' : 'SUP-WAR01';
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const personalDone = !validateName(name, lang);
  const areaDone = isAsha
    ? !validateId(idVal) && Boolean(district && subDistrict && village)
    : !validateId(idVal) && Boolean(extra.trim()) && emailRegex.test(email.trim());
  const securityDone =
    !validateMobile(mobile, lang) &&
    !validatePassword(password, lang) &&
    !validateConfirmPassword(confirmPass, password, lang);

  const progressPct = useMemo(() => {
    let filled = 0;
    const total = isAsha ? 8 : 7;
    if (name.trim().length >= 3) filled++;
    if (idVal.trim()) filled++;
    if (isAsha) {
      if (district) filled++;
      if (subDistrict) filled++;
      if (village) filled++;
    } else {
      if (extra.trim()) filled++;
      if (emailRegex.test(email.trim())) filled++;
    }
    if (mobile.trim().length === 10) filled++;
    if (password.length >= 6) filled++;
    if (confirmPass && confirmPass === password) filled++;
    return Math.round((filled / total) * 100);
  }, [isAsha, name, idVal, district, subDistrict, village, extra, email, mobile, password, confirmPass]);

  const strength = getPasswordStrength(password);
  const strengthColor =
    strength < 0.45 ? '#e53935' : strength < 0.8 ? '#f59e0b' : '#1a9e5c';
  const strengthLabel =
    strength < 0.45
      ? t('passWeak')
      : strength < 0.8
      ? t('passMed')
      : t('passStrong');

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    idVal: touched.idVal ? validateId(idVal) : '',
    district: isAsha && touched.district && !district ? t('vDistrictReq') : '',
    subDistrict: isAsha && touched.subDistrict && !subDistrict ? t('vSubDistrictReq') : '',
    village: isAsha && touched.village && !village ? t('vVillageReq') : '',
    extra: !isAsha && touched.extra && !extra.trim() ? t('vRequired') : '',
    email: !isAsha && touched.email && !emailRegex.test(email.trim()) ? 'email@nhm.gov.in' : '',
    mobile: touched.mobile ? validateMobile(mobile, lang) : '',
    password: touched.password ? validatePassword(password, lang) : '',
    confirmPass: touched.confirmPass ? validateConfirmPassword(confirmPass, password, lang) : '',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      idVal: true,
      district: true,
      subDistrict: true,
      village: true,
      extra: true,
      email: true,
      mobile: true,
      password: true,
      confirmPass: true,
    });

    const hasAreaError = isAsha
      ? !district || !subDistrict || !village
      : !extra.trim() || !emailRegex.test(email.trim());

    if (
      validateName(name, lang) ||
      validateId(idVal) ||
      hasAreaError ||
      validateMobile(mobile, lang) ||
      validatePassword(password, lang) ||
      validateConfirmPassword(confirmPass, password, lang)
    ) {
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      registerUser({
        name: name.trim(),
        id: idVal.trim().toUpperCase(),
        ashaId: isAsha ? idVal.trim().toUpperCase() : undefined,
        role,
        district: isAsha ? district : undefined,
        subDistrict: isAsha ? subDistrict : undefined,
        village: isAsha ? village : undefined,
        extra: !isAsha ? extra.trim() : undefined,
        email: !isAsha ? email.trim() : undefined,
        mobile: mobile.trim(),
      });
      setShowSuccess(true);
    }, 500);
  };

  return (
    <div className="page-container">
      <div className="top-bar">
        <button
          type="button"
          className="nav-pill-btn back-btn-themed"
          style={{ '--page-accent': activeColor }}
          onClick={onBack}
        >
          <ArrowLeft size={15} />
          {t('back')}
        </button>
        <LangSwitcher lang={lang} onChange={setLang} />
      </div>

      <div
        className="hero-banner"
        style={{ background: `linear-gradient(135deg, ${activeColor}, ${activeColor}dd)` }}
      >
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div className="hero-content">
          <div className="hero-icon-wrap">
            <ActiveIcon size={28} />
          </div>
          <div>
            <span className="hero-badge">{activeRole.badge}</span>
            <h1 className="hero-title">{activeRole.title}</h1>
            <p className="hero-desc">{activeRole.desc}</p>
          </div>
        </div>
      </div>

      {/* Progress Card */}
      <div className="progress-card">
        <div className="progress-steps">
          <div className={`progress-step ${personalDone ? 'done' : ''}`}>
            <span className="step-dot" style={personalDone ? { background: activeColor, borderColor: activeColor } : undefined}>
              {personalDone ? <Check size={13} /> : <User size={13} />}
            </span>
            <span>{t('stepPersonal')}</span>
          </div>
          <div className={`progress-step ${areaDone ? 'done' : ''}`}>
            <span className="step-dot" style={areaDone ? { background: activeColor, borderColor: activeColor } : undefined}>
              {areaDone ? <Check size={13} /> : <MapPin size={13} />}
            </span>
            <span>{t('stepLocation')}</span>
          </div>
          <div className={`progress-step ${securityDone ? 'done' : ''}`}>
            <span className="step-dot" style={securityDone ? { background: activeColor, borderColor: activeColor } : undefined}>
              {securityDone ? <Check size={13} /> : <ShieldCheck size={13} />}
            </span>
            <span>{t('stepSecurity')}</span>
          </div>
        </div>
        <div className="progress-bar-row">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%`, background: activeColor }} />
          </div>
          <span className="progress-pct" style={{ color: activeColor }}>
            {progressPct}% {t('completed')}
          </span>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {/* Role Dropdown */}
        <div style={{ marginBottom: 16 }}>
          <label
            htmlFor="reg-role-select"
            style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}
          >
            {lang === 'mr' ? 'भूमिका निवडा (Select Role)' : lang === 'hi' ? 'भूमिका चुनें (Select Role)' : 'Select Role'}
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
              <ActiveIcon size={18} />
            </span>
            <select
              id="reg-role-select"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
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
              {roleOptions.map((r) => (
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

        {/* Section 1: Personal */}
        <div className="section-head">
          <span className={`section-badge ${personalDone ? 'done' : ''}`}>
            {personalDone ? <Check size={14} /> : <User size={14} />}
          </span>
          <span className="section-title">{t('secPersonal')}</span>
        </div>

        <FormInput
          id="reg-name"
          label={t('fullName')}
          value={name}
          onChange={setName}
          onBlur={() => setTouched((x) => ({ ...x, name: true }))}
          placeholder={t('fullNameHint')}
          icon={User}
          error={errors.name}
        />

        {/* Section 2: Role-specific Area / Details */}
        <div className="section-head" style={{ marginTop: 18 }}>
          <span className={`section-badge ${areaDone ? 'done' : ''}`}>
            {areaDone ? <Check size={14} /> : <Map size={14} />}
          </span>
          <span className="section-title">{t('secLocation')}</span>
        </div>

        <div className="stack-12">
          <FormInput
            id="reg-role-id"
            label={isAsha ? t('ashaId') : isAdmin ? t('adminId') : t('superId')}
            value={idVal}
            onChange={(v) => setIdVal(v.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20))}
            onBlur={() => setTouched((x) => ({ ...x, idVal: true }))}
            placeholder={isAsha ? t('ashaIdHint') : isAdmin ? 'ADM-NHM01' : 'SUP-WAR01'}
            icon={BadgeCheck}
            error={errors.idVal}
          />

          {isAsha ? (
            <>
              <div className="grid-2">
                <SearchableSelect
                  label={t('district')}
                  placeholder={t('selectDistrict')}
                  value={district}
                  options={districts}
                  icon={Building2}
                  error={errors.district}
                  searchPlaceholder={t('searchHint')}
                  emptyText={t('noResults')}
                  onSelect={(val) => {
                    setTouched((x) => ({ ...x, district: true }));
                    if (val !== district) {
                      setDistrict(val);
                      setSubDistrict('');
                      setVillage('');
                    }
                  }}
                />
                <SearchableSelect
                  label={t('subDistrict')}
                  placeholder={district ? t('selectSubDistrict') : t('selectDistrictFirst')}
                  value={subDistrict}
                  options={subDistricts}
                  icon={Map}
                  disabled={!district}
                  error={errors.subDistrict}
                  searchPlaceholder={t('searchHint')}
                  emptyText={t('noResults')}
                  onSelect={(val) => {
                    setTouched((x) => ({ ...x, subDistrict: true }));
                    if (val !== subDistrict) {
                      setSubDistrict(val);
                      setVillage('');
                    }
                  }}
                />
              </div>

              <SearchableSelect
                label={t('village')}
                placeholder={subDistrict ? t('selectVillage') : t('selectSubDistrictFirst')}
                value={village}
                options={villages}
                icon={MapPin}
                disabled={!subDistrict}
                error={errors.village}
                searchPlaceholder={t('searchHint')}
                emptyText={t('noResults')}
                onSelect={(val) => {
                  setTouched((x) => ({ ...x, village: true }));
                  setVillage(val);
                }}
              />

              {district && (
                <div className="area-pill">
                  <span className="area-pill-icon">
                    {village ? <CheckCircle2 size={18} /> : <MapPin size={18} />}
                  </span>
                  <div>
                    <div className="area-pill-label">{t('assignedArea')}</div>
                    <div className="area-pill-path">
                      {[district, subDistrict, village].filter(Boolean).join('  ›  ')}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="grid-2">
              <FormInput
                id="reg-extra"
                label={isAdmin ? t('department') : t('zone')}
                value={extra}
                onChange={setExtra}
                onBlur={() => setTouched((x) => ({ ...x, extra: true }))}
                placeholder={isAdmin ? 'आरोग्य विभाग' : 'वर्धा ब्लॉक'}
                icon={isAdmin ? Building2 : Map}
                error={errors.extra}
              />
              <FormInput
                id="reg-email"
                label={t('email')}
                value={email}
                onChange={setEmail}
                onBlur={() => setTouched((x) => ({ ...x, email: true }))}
                placeholder="email@nhm.gov.in"
                icon={Mail}
                error={errors.email}
              />
            </div>
          )}
        </div>

        {/* Section 3: Contact & Security */}
        <div className="section-head" style={{ marginTop: 18 }}>
          <span className={`section-badge ${securityDone ? 'done' : ''}`}>
            {securityDone ? <Check size={14} /> : <ShieldCheck size={14} />}
          </span>
          <span className="section-title">{t('secContact')}</span>
        </div>

        <div className="stack-12">
          <FormInput
            id="reg-mobile"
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

          <div className="grid-2">
            <FormInput
              id="reg-password"
              label={t('password')}
              type="password"
              value={password}
              onChange={setPassword}
              onBlur={() => setTouched((x) => ({ ...x, password: true }))}
              placeholder={t('passHint')}
              icon={Lock}
              error={errors.password}
            />
            <FormInput
              id="reg-confirm-password"
              label={t('confirmPass')}
              type="password"
              value={confirmPass}
              onChange={setConfirmPass}
              onBlur={() => setTouched((x) => ({ ...x, confirmPass: true }))}
              placeholder={t('confirmHint')}
              icon={Lock}
              error={errors.confirmPass}
            />
          </div>

          {password.length > 0 && (
            <div className="strength-wrap">
              <div className="strength-track">
                <div
                  className="strength-fill"
                  style={{ width: `${strength * 100}%`, background: strengthColor }}
                />
              </div>
              <span className="strength-label" style={{ color: strengthColor }}>
                {strengthLabel}
              </span>
            </div>
          )}
        </div>

        <button type="submit" className="primary-btn" style={{ background: activeColor }} disabled={loading}>
          {loading ? (
            <span className="spinner" />
          ) : (
            <>
              <UserCheck size={18} />
              {activeRole.title}
            </>
          )}
        </button>

        <div className="link-row">
          <button
            type="button"
            className="text-link-btn"
            style={{ color: activeColor }}
            onClick={() => onGoLogin(role)}
          >
            {t('hasAccount')}
          </button>
        </div>
      </form>

      {showSuccess && (
        <div className="modal-backdrop">
          <div className="success-dialog">
            <div className="success-icon-wrap" style={{ background: `${activeColor}18`, color: activeColor }}>
              <CheckCircle2 size={34} />
            </div>
            <h3>{t('regSuccess')}</h3>
            <p>{t('regMsg')}</p>
            <button
              type="button"
              className="primary-btn"
              style={{ background: activeColor }}
              onClick={() => onGoLogin(role, { ashaId: idVal.trim().toUpperCase(), mobile: mobile.trim() })}
            >
              <LogIn size={17} />
              {t('goLogin')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
