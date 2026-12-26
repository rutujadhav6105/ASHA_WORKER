import React, { useState } from 'react';
import { ArrowLeft, BadgeCheck, Building2, Lock, Mail, Map, Phone, ShieldCheck, User, UserCheck, Users } from 'lucide-react';
import FormInput from '../components/FormInput';
import LangSwitcher from '../components/LangSwitcher';
import { useApp } from '../context/AppContext';
import { validateMobile, validateName, validatePassword, validateConfirmPassword } from '../utils/validators';

export default function RoleRegisterPage({ role, onBack, onGoLogin }) {
  const { lang, setLang, t, registerUser } = useApp();
  const [name, setName] = useState('');
  const [idVal, setIdVal] = useState('');
  const [extra, setExtra] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [touched, setTouched] = useState({});
  const [done, setDone] = useState(false);

  const isAdmin = role === 'admin';
  const color = isAdmin ? '#1565C0' : '#FF6B2B';

  const validateId = (v) => {
    const val = (v ?? '').trim();
    if (!val) return t('vRequired');
    if (isAdmin) return /^ADM-\w{2,10}$/i.test(val) ? '' : 'ADM-NHM01';
    return /^SUP-\w{2,10}$/i.test(val) ? '' : 'SUP-WAR01';
  };

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    idVal: touched.idVal ? validateId(idVal) : '',
    extra: touched.extra && !extra.trim() ? t('vRequired') : '',
    email: touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'email@nhm.gov.in' : '',
    mobile: touched.mobile ? validateMobile(mobile, lang) : '',
    password: touched.password ? validatePassword(password, lang) : '',
    confirmPass: touched.confirmPass ? validateConfirmPassword(confirmPass, password, lang) : '',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ name: true, idVal: true, extra: true, email: true, mobile: true, password: true, confirmPass: true });
    if (
      validateName(name, lang) ||
      validateId(idVal) ||
      !extra.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      validateMobile(mobile, lang) ||
      validatePassword(password, lang) ||
      validateConfirmPassword(confirmPass, password, lang)
    ) {
      return;
    }
    registerUser({
      name: name.trim(),
      id: idVal.trim().toUpperCase(),
      role,
      extra: extra.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
    });
    setDone(true);
  };

  return (
    <div className="page-container">
      <div className="top-bar">
        <button
          type="button"
          className="nav-pill-btn back-btn-themed"
          style={{ '--page-accent': color }}
          onClick={onBack}
        >
          <ArrowLeft size={15} /> {t('back')}
        </button>
        <LangSwitcher lang={lang} onChange={setLang} />
      </div>

      <div className="hero-banner" style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}>
        <div className="hero-content">
          <div className="hero-icon-wrap">
            {isAdmin ? <ShieldCheck size={26} /> : <Users size={26} />}
          </div>
          <div>
            <span className="hero-badge">{isAdmin ? t('adminBadge') : t('superBadge')}</span>
            <h1 className="hero-title">{isAdmin ? t('adminReg') : t('superReg')}</h1>
            <p className="hero-desc">{t('appSubtitle')}</p>
          </div>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="stack-12">
          <FormInput id="r-name" label={t('fullName')} value={name} onChange={setName} onBlur={() => setTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} icon={User} error={errors.name} />
          <div className="grid-2">
            <FormInput id="r-id" label={isAdmin ? t('adminId') : t('superId')} value={idVal} onChange={setIdVal} onBlur={() => setTouched((x) => ({ ...x, idVal: true }))} placeholder={isAdmin ? 'ADM-NHM01' : 'SUP-WAR01'} icon={BadgeCheck} error={errors.idVal} />
            <FormInput id="r-extra" label={isAdmin ? t('department') : t('zone')} value={extra} onChange={setExtra} onBlur={() => setTouched((x) => ({ ...x, extra: true }))} placeholder={isAdmin ? 'आरोग्य विभाग' : 'वर्धा ब्लॉक'} icon={isAdmin ? Building2 : Map} error={errors.extra} />
          </div>
          <FormInput id="r-email" label={t('email')} value={email} onChange={setEmail} onBlur={() => setTouched((x) => ({ ...x, email: true }))} placeholder="email@nhm.gov.in" icon={Mail} error={errors.email} />
          <FormInput id="r-mob" label={t('mobile')} value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setTouched((x) => ({ ...x, mobile: true }))} placeholder={t('mobileHint')} icon={Phone} error={errors.mobile} />
          <div className="grid-2">
            <FormInput id="r-pw" label={t('password')} type="password" value={password} onChange={setPassword} onBlur={() => setTouched((x) => ({ ...x, password: true }))} placeholder={t('passHint')} icon={Lock} error={errors.password} />
            <FormInput id="r-cpw" label={t('confirmPass')} type="password" value={confirmPass} onChange={setConfirmPass} onBlur={() => setTouched((x) => ({ ...x, confirmPass: true }))} placeholder={t('confirmHint')} icon={Lock} error={errors.confirmPass} />
          </div>
        </div>
        <button type="submit" className="primary-btn" style={{ background: color }}>
          <UserCheck size={18} /> {isAdmin ? t('adminReg') : t('superReg')}
        </button>
      </form>

      {done && (
        <div className="modal-backdrop">
          <div className="success-dialog">
            <h3>{t('regSuccess')}</h3>
            <p>{t('regMsg')}</p>
            <button type="button" className="primary-btn" style={{ background: color }} onClick={() => onGoLogin(role)}>
              {t('goLogin')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
