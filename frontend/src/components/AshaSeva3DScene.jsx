import React, { useEffect, useState } from 'react';
import { Baby, HeartPulse, Home, ShieldCheck, Syringe, TabletSmartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AshaSeva3DScene({ onNavigate }) {
  const { lang, visits, pregnantWomen, vaccines } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);

  const scenes = [
    {
      id: 'village',
      route: 'visits',
      color: '#1A9E5C',
      badge: L('दृश्य १ • महाराष्ट्र गाव भेट', 'दृश्य 1 • महाराष्ट्र गांव भेंट', 'Scene 1 • Maharashtra Village Visit'),
      title: L('आशा ताईंची गावातील आरोग्य भेट', 'आशा दीदी की गांव स्वास्थ्य भेंट', 'ASHA Worker Visiting a Maharashtra Village'),
      desc: L(
        'कौलारू घरे, सह्याद्रीच्या डोंगररांगा व घरोघरी जाऊन आरोग्य तपासणी करणारी आशा वर्कर.',
        'खपरैल घर, हरियाली और घर-घर जाकर स्वास्थ्य जांच करती आशा कार्यकर्ता.',
        'Door-to-door community health outreach across rural Maharashtra households.'
      ),
      icon: Home,
    },
    {
      id: 'care',
      route: 'maternal',
      color: '#D81B60',
      badge: L('दृश्य २ • माता व बाल सेवा', 'दृश्य 2 • मातृ एवं शिशु सेवा', 'Scene 2 • Maternal, Newborn & Vaccination'),
      title: L('गर्भवती तपासणी, नवजात काळजी व लसीकरण', 'गर्भवती जांच, नवजात देखभाल व टीकाकरण', 'Pregnancy Checkups, Newborn Care & Vaccination'),
      desc: L(
        'नियमित ANC तपासणी, नवजात बालकांची HBNC काळजी आणि वेळेवर लसीकरण सुरक्षा.',
        'नियमित ANC जांच, नवजात शिशु की HBNC देखभाल और समय पर टीकाकरण.',
        'Timely ANC checkups, newborn HBNC monitoring, and immunization protection.'
      ),
      icon: HeartPulse,
    },
    {
      id: 'tablet',
      route: 'reports',
      color: '#1565C0',
      badge: L('दृश्य ३ • डिजिटल आरोग्य नोंदी', 'दृश्य 3 • डिजिटल स्वास्थ्य रिकॉर्ड', 'Scene 3 • Digital Health Records on Tablet'),
      title: L('टॅबलेटवर डिजिटल आरोग्य नोंदी व अहवाल', 'टैबलेट पर डिजिटल स्वास्थ्य रिकॉर्ड', 'Digital Health Records on a Tablet'),
      desc: L(
        'प्रत्येक लाभार्थीची माहिती, U-WIN लसीकरण व दैनिक अहवाल थेट डिजिटल टॅबलेटवर.',
        'हर लाभार्थी की जानकारी, U-WIN टीकाकरण व दैनिक रिपोर्ट सीधे टैबलेट पर.',
        'Real-time beneficiary profiles, U-WIN immunization logs, and instant sync.'
      ),
      icon: TabletSmartphone,
    },
  ];

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, 5200);
    return () => clearInterval(id);
  }, [paused, scenes.length]);

  const active = scenes[sceneIdx];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 10, y: px * 14 });
  };

  return (
    <div
      className="form-card asha-3d-card"
      style={{
        padding: 0,
        overflow: 'hidden',
        border: `1.5px solid ${active.color}33`,
        background: 'linear-gradient(145deg, #f8fffb 0%, #eef7ff 55%, #fff7fa 100%)',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setTilt({ x: 0, y: 0 });
      }}
      onMouseMove={handleMouseMove}
    >
      {/* Top header & scene pills */}
      <div
        style={{
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          borderBottom: '1px solid var(--border)',
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: `${active.color}18`,
              color: active.color,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <active.icon size={17} />
          </span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: active.color, letterSpacing: '0.02em' }}>
              {L('3D अ‍ॅनिमेटेड आशा सेवा संकल्पना', '3D एनिमेटेड आशा सेवा अवधारणा', '3D Animated ASHA Seva Concept')}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text)' }}>{active.title}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {scenes.map((sc, idx) => {
            const Icon = sc.icon;
            const isSel = idx === sceneIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSceneIdx(idx)}
                className="nav-pill-btn"
                style={{
                  padding: '5px 10px',
                  fontSize: 11.5,
                  background: isSel ? sc.color : '#fff',
                  color: isSel ? '#fff' : 'var(--text)',
                  borderColor: isSel ? sc.color : 'var(--border)',
                }}
              >
                <Icon size={13} />
                {sc.id === 'village'
                  ? L('गाव भेट', 'गांव भेंट', 'Village')
                  : sc.id === 'care'
                  ? L('तपासणी व लस', 'जांच व टीका', 'Care & Vaccine')
                  : L('डिजिटल टॅबलेट', 'डिजिटल टैबलेट', 'Tablet')}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div className="asha-3d-stage-wrap">
        <div
          className="asha-3d-stage"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          {/* Scene 1: Maharashtra Village Visit */}
          {active.id === 'village' && (
            <div className="asha-3d-layer" style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 14, alignItems: 'center', width: '100%' }}>
              <div className="asha-3d-illustration asha-float-slow">
                <svg viewBox="0 0 360 190" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 14 }}>
                  <defs>
                    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#BAE6FD" />
                      <stop offset="100%" stopColor="#F0FDF4" />
                    </linearGradient>
                    <linearGradient id="hillGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#4ADE80" />
                      <stop offset="100%" stopColor="#15803D" />
                    </linearGradient>
                  </defs>
                  <rect width="360" height="190" fill="url(#skyGrad)" rx="14" />
                  {/* Sun */}
                  <circle cx="305" cy="36" r="18" fill="#FDE047" opacity="0.95" />
                  <circle cx="305" cy="36" r="26" fill="#FEF08A" opacity="0.35" />
                  {/* Sahyadri Hills */}
                  <path d="M0 128 Q75 68 155 118 T360 108 L360 190 L0 190 Z" fill="url(#hillGrad)" opacity="0.85" />
                  <path d="M0 145 Q110 105 220 138 T360 128 L360 190 L0 190 Z" fill="#22C55E" opacity="0.6" />
                  {/* Village Path */}
                  <path d="M120 190 Q175 155 245 142 L272 145 Q215 162 185 190 Z" fill="#FDE68A" />
                  {/* Maharashtra Wada / Tiled Roof House */}
                  <g transform="translate(222, 74)">
                    <rect x="8" y="34" width="76" height="44" rx="4" fill="#FFF7ED" stroke="#CBD5E1" strokeWidth="1.5" />
                    <polygon points="0,36 46,8 92,36" fill="#EA580C" />
                    <polygon points="6,36 46,12 86,36" fill="#F97316" />
                    <rect x="22" y="48" width="18" height="30" rx="2" fill="#9A3412" />
                    <rect x="54" y="48" width="18" height="16" rx="2" fill="#BAE6FD" stroke="#64748B" strokeWidth="1.2" />
                  </g>
                  {/* Neem Tree */}
                  <g transform="translate(46, 72)">
                    <rect x="16" y="42" width="10" height="38" rx="3" fill="#78350F" />
                    <circle cx="21" cy="30" r="22" fill="#16A34A" />
                    <circle cx="8" cy="36" r="14" fill="#15803D" />
                    <circle cx="34" cy="36" r="14" fill="#22C55E" />
                  </g>
                  {/* Animated ASHA Worker Walking */}
                  <g className="asha-walk-anim" transform="translate(115, 86)">
                    {/* Shadow */}
                    <ellipse cx="22" cy="84" rx="18" ry="4" fill="rgba(15,23,42,0.18)" />
                    {/* Saree body */}
                    <path d="M12 36 L32 36 L36 80 L8 80 Z" fill="#1A9E5C" />
                    <path d="M14 36 L28 36 L18 78 L10 78 Z" fill="#EC4899" opacity="0.85" />
                    {/* Head & Bun */}
                    <circle cx="22" cy="22" r="10" fill="#FDBA74" />
                    <circle cx="28" cy="18" r="5" fill="#1E293B" />
                    <path d="M12 20 Q22 10 32 20" fill="#1E293B" />
                    {/* Medical Kit Bag */}
                    <rect x="30" y="44" width="16" height="13" rx="3" fill="#FFFFFF" stroke="#1565C0" strokeWidth="1.5" />
                    <path d="M38 47 V54 M34.5 50.5 H41.5" stroke="#E53935" strokeWidth="2" strokeLinecap="round" />
                  </g>
                </svg>
              </div>
              <div className="asha-3d-info">
                <span className="asha-3d-pill" style={{ background: '#E8F8F0', color: '#0D7A45' }}>{active.badge}</span>
                <p style={{ margin: '8px 0 12px', fontSize: 13, color: 'var(--text)', lineHeight: 1.55 }}>{active.desc}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="asha-3d-stat">
                    <Home size={14} color="#1A9E5C" /> {visits.length} {L('गृहभेटी', 'गृह भेंट', 'Home Visits')}
                  </span>
                  {onNavigate && (
                    <button type="button" className="nav-pill-btn" style={{ background: '#1A9E5C', color: '#fff', borderColor: '#1A9E5C' }} onClick={() => onNavigate('visits')}>
                      {L('गृहभेट विभाग उघडा', 'गृह भेंट खोलें', 'Open Home Visits')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Scene 2: Pregnancy Checkups, Newborn Care & Vaccination */}
          {active.id === 'care' && (
            <div className="asha-3d-layer" style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 14, alignItems: 'center', width: '100%' }}>
              <div className="asha-3d-illustration asha-float-slow">
                <svg viewBox="0 0 360 190" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 14 }}>
                  <defs>
                    <linearGradient id="careBg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FCE7F3" />
                      <stop offset="100%" stopColor="#E0F2FE" />
                    </linearGradient>
                  </defs>
                  <rect width="360" height="190" fill="url(#careBg)" rx="14" />
                  {/* 3D Floating Card 1: ANC Pregnancy Checkup */}
                  <g className="asha-card-bob-1" transform="translate(20, 26)">
                    <rect width="102" height="136" rx="14" fill="#FFFFFF" stroke="#F9A8D4" strokeWidth="2" />
                    <circle cx="51" cy="42" r="22" fill="#FCE7F3" />
                    <path d="M51 52 C41 44 37 36 42 30 C46 26 51 30 51 33 C51 30 56 26 60 30 C65 36 61 44 51 52 Z" fill="#D81B60" />
                    <text x="51" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#831843">ANC Checkup</text>
                    <rect x="18" y="96" width="66" height="8" rx="4" fill="#FBCFE8" />
                    <rect x="26" y="112" width="50" height="8" rx="4" fill="#F472B6" />
                  </g>
                  {/* 3D Floating Card 2: Newborn Care */}
                  <g className="asha-card-bob-2" transform="translate(130, 18)">
                    <rect width="102" height="148" rx="14" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
                    <circle cx="51" cy="46" r="24" fill="#DBEAFE" />
                    <circle cx="51" cy="44" r="12" fill="#FDBA74" />
                    <path d="M36 60 Q51 52 66 60 L62 72 L40 72 Z" fill="#3B82F6" />
                    <text x="51" y="94" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E3A8A">Newborn HBNC</text>
                    <rect x="18" y="106" width="66" height="8" rx="4" fill="#BFDBFE" />
                    <rect x="24" y="122" width="54" height="8" rx="4" fill="#60A5FA" />
                  </g>
                  {/* 3D Floating Card 3: Vaccination */}
                  <g className="asha-card-bob-3" transform="translate(240, 26)">
                    <rect width="102" height="136" rx="14" fill="#FFFFFF" stroke="#5EEAD4" strokeWidth="2" />
                    <circle cx="51" cy="42" r="22" fill="#CCFBF1" />
                    <path d="M40 53 L58 35 M54 31 L62 39 M44 49 L48 53 M37 56 L42 51" stroke="#00897B" strokeWidth="3" strokeLinecap="round" />
                    <text x="51" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#115E59">Vaccination</text>
                    <rect x="18" y="96" width="66" height="8" rx="4" fill="#99F6E4" />
                    <rect x="24" y="112" width="54" height="8" rx="4" fill="#14B8A6" />
                  </g>
                </svg>
              </div>
              <div className="asha-3d-info">
                <span className="asha-3d-pill" style={{ background: '#FCE4EC', color: '#AD1457' }}>{active.badge}</span>
                <p style={{ margin: '8px 0 12px', fontSize: 13, color: 'var(--text)', lineHeight: 1.55 }}>{active.desc}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="asha-3d-stat">
                    <Baby size={14} color="#D81B60" /> {pregnantWomen.length} ANC
                  </span>
                  <span className="asha-3d-stat">
                    <Syringe size={14} color="#00897B" /> {vaccines.length} {L('लसीकरण', 'टीकाकरण', 'Vaccines')}
                  </span>
                  {onNavigate && (
                    <button type="button" className="nav-pill-btn" style={{ background: '#D81B60', color: '#fff', borderColor: '#D81B60' }} onClick={() => onNavigate('maternal')}>
                      {L('महिला आरोग्य उघडा', 'महिला स्वास्थ्य खोलें', 'Open Maternal Care')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Scene 3: Digital Health Records on a Tablet */}
          {active.id === 'tablet' && (
            <div className="asha-3d-layer" style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 14, alignItems: 'center', width: '100%' }}>
              <div className="asha-3d-illustration" style={{ display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
                <div className="asha-3d-tablet">
                  <div className="asha-3d-tablet-screen">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: '#1565C0' }}>ASHA Digital Tablet</span>
                      <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: '#DCFCE7', color: '#15803D', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <ShieldCheck size={10} /> U-WIN Sync
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 8 }}>
                      <div style={{ background: '#E8F8F0', padding: '6px 4px', borderRadius: 8, textAlign: 'center' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#1A9E5C' }}>{visits.length}</div>
                        <div style={{ fontSize: 9, color: '#166534' }}>Visits</div>
                      </div>
                      <div style={{ background: '#FCE4EC', padding: '6px 4px', borderRadius: 8, textAlign: 'center' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#D81B60' }}>{pregnantWomen.length}</div>
                        <div style={{ fontSize: 9, color: '#9D174D' }}>ANC</div>
                      </div>
                      <div style={{ background: '#E0F2F1', padding: '6px 4px', borderRadius: 8, textAlign: 'center' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#00897B' }}>{vaccines.length}</div>
                        <div style={{ fontSize: 9, color: '#115E59' }}>U-WIN</div>
                      </div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: 6 }}>
                      <div style={{ height: 6, width: '75%', background: '#93C5FD', borderRadius: 4, marginBottom: 5 }} />
                      <div style={{ height: 6, width: '55%', background: '#CBD5E1', borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="asha-3d-info">
                <span className="asha-3d-pill" style={{ background: '#E3F2FD', color: '#1565C0' }}>{active.badge}</span>
                <p style={{ margin: '8px 0 12px', fontSize: 13, color: 'var(--text)', lineHeight: 1.55 }}>{active.desc}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {onNavigate && (
                    <button type="button" className="nav-pill-btn" style={{ background: '#1565C0', color: '#fff', borderColor: '#1565C0' }} onClick={() => onNavigate('reports')}>
                      {L('डिजिटल अहवाल पहा', 'डिजिटल रिपोर्ट देखें', 'View Digital Reports')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
