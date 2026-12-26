import React from 'react';
import {
  ArrowRight,
  HeartPulse,
  Hospital,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import LangSwitcher from '../components/LangSwitcher';
import { useApp } from '../context/AppContext';

export default function WelcomePage({ onSelectRegisterRole, onGoLogin }) {
  const { lang, setLang } = useApp();

  const roles = [
    {
      key: 'admin',
      title: lang === 'hi' ? 'एडमिन' : lang === 'mr' ? 'प्रशासक' : 'Administrator',
      desc: lang === 'hi' ? 'जिला / राज्य स्तर प्रबंधन' : lang === 'mr' ? 'जिल्हा / राज्य व्यवस्थापन' : 'District & state health management',
      icon: ShieldCheck,
      color: '#1565C0',
      bg: '#E8F0FB',
    },
    {
      key: 'supervisor',
      title: lang === 'hi' ? 'सुपरवाइज़र' : lang === 'mr' ? 'पर्यवेक्षक' : 'Supervisor',
      desc: lang === 'hi' ? 'ब्लॉक / PHC निगरानी' : lang === 'mr' ? 'ब्लॉक / PHC पर्यवेक्षण' : 'Block & PHC monitoring',
      icon: Users,
      color: '#FF6B2B',
      bg: '#FFF0EA',
    },
    {
      key: 'asha',
      title: lang === 'hi' ? 'आशा वर्कर' : lang === 'mr' ? 'आशा वर्कर' : 'ASHA Worker',
      desc: lang === 'hi' ? 'ग्राम स्वास्थ्य सेवा व विज़िट' : lang === 'mr' ? 'गाव आरोग्य सेवा व भेटी' : 'Village health visits & maternal care',
      icon: HeartPulse,
      color: '#1A9E5C',
      bg: '#E8F8F0',
    },
  ];

  return (
    <div className="page-container">
      <div className="top-bar">
        <span className="nav-pill-btn">
          <Hospital size={15} />
          NHM India
        </span>
        <LangSwitcher lang={lang} onChange={setLang} />
      </div>

      <div className="hero-banner" style={{ textAlign: 'center', padding: '28px 20px' }}>
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div style={{ position: 'relative' }}>
          <div
            className="hero-icon-wrap"
            style={{ width: 68, height: 68, margin: '0 auto 12px' }}
          >
            <Hospital size={34} />
          </div>
          <h1 className="hero-title" style={{ fontSize: 22 }}>
            {lang === 'hi' ? 'आशा वर्कर ऐप' : lang === 'mr' ? 'आशा वर्कर ॲप' : 'ASHA Worker App'}
          </h1>
          <p className="hero-desc" style={{ marginTop: 6 }}>
            {lang === 'hi'
              ? 'भारत के हर गांव में स्वास्थ्य कार्यकर्ताओं को सशक्त बनाना'
              : lang === 'mr'
              ? 'भारतातील प्रत्येक गावात आरोग्य कार्यकर्त्यांना सक्षम करणे'
              : 'Empowering health workers across every village of India'}
          </p>
        </div>
      </div>

      <div className="form-card">
        <p style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, color: 'var(--muted)', textAlign: 'center' }}>
          {lang === 'hi'
            ? 'नया यूज़र? पंजीकरण के लिए भूमिका चुनें'
            : lang === 'mr'
            ? 'नवीन युजर? नोंदणीसाठी भूमिका निवडा'
            : 'New User? Choose your role to register'}
        </p>

        <div className="stack-12">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => onSelectRegisterRole(r.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: 16,
                  border: '1.5px solid var(--border)',
                  background: '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = r.color;
                  e.currentTarget.style.background = r.bg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.background = '#fff';
                }}
              >
                <span
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    background: r.bg,
                    color: r.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={23} />
                </span>
                <span style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 15, color: 'var(--text)' }}>
                    {r.title}
                  </strong>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{r.desc}</span>
                </span>
                <ArrowRight size={18} color={r.color} />
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          <button
            type="button"
            className="primary-btn"
            style={{ marginTop: 0, flex: '1 1 200px', width: 'auto' }}
            onClick={() => onGoLogin('asha')}
          >
            <UserCheck size={18} />
            {lang === 'hi'
              ? 'आशा वर्कर लॉगिन'
              : lang === 'mr'
              ? 'आशा वर्कर लॉगिन'
              : 'ASHA Worker Login'}
          </button>
          <button
            type="button"
            className="primary-btn"
            style={{ marginTop: 0, flex: '1 1 180px', width: 'auto', background: '#FF6B2B' }}
            onClick={() => onGoLogin('supervisor')}
          >
            <Users size={18} />
            {lang === 'hi'
              ? 'सुपरवाइज़र लॉगिन'
              : lang === 'mr'
              ? 'पर्यवेक्षक लॉगिन'
              : 'Supervisor Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
