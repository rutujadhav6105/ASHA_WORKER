import React, { useState } from 'react';
import { Award, Calendar, Camera, CheckCircle2, ChevronDown, ChevronUp, ExternalLink, HeartPulse, MapPin, MessageCircle, Plus, Send, Syringe, Trash2, User, Users, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import SearchFilterBar from '../components/SearchFilterBar';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { getChildVaccineReminderStages } from '../utils/immunizationSchedule';
import { validateAadhaar, validateAge, validateDate, validateMobile, validateName, validateRequiredText } from '../utils/validators';

export default function VaccinationPage() {
  const { lang, t, user, vaccines, pregnantWomen, registerBornChild, toggleVaccineDose } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [sectionTab, setSectionTab] = useState('children'); // 'children' | 'pregnant'
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(vaccines[0]?.id ?? null);
  const [openAdd, setOpenAdd] = useState(false);
  const [childName, setChildName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [dob, setDob] = useState(new Date().toISOString().slice(0, 10));
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedStageByChild, setSelectedStageByChild] = useState({});
  const [uwinNotice, setUwinNotice] = useState('');
  const [pwTdMap, setPwTdMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asha_pw_td_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [touched, setTouched] = useState({});

  // ── Geo-Tagged Photo Proof state (for marking vaccine given) ──
  const [proofTarget, setProofTarget] = useState(null);
  const [proofPhoto, setProofPhoto] = useState('');
  const [proofCoords, setProofCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'fetching' | 'ok' | 'unavailable'
  const [proofErr, setProofErr] = useState('');
  const [viewProof, setViewProof] = useState(null);

  const fetchGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }
    setGpsStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setProofCoords({
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsStatus('ok');
      },
      () => {
        setGpsStatus('unavailable');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const openProofCapture = (target) => {
    setProofTarget(target);
    setProofPhoto('');
    setProofCoords(null);
    setProofErr('');
    fetchGpsLocation();
  };

  const handleProofFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setProofPhoto(canvas.toDataURL('image/jpeg', 0.72));
        setProofErr('');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const confirmProofSubmit = (e) => {
    e.preventDefault();
    if (!proofPhoto) {
      setProofErr(
        L(
          'कृपया लसीकरण केंद्रातील लाभार्थ्याचा जीओ-टॅग फोटो घ्या किंवा निवडा.',
          'कृपया टीकाकरण केंद्र में लाभार्थी की जियो-टैग फोटो लें।',
          'Please capture or upload a beneficiary photo at the vaccination center.'
        )
      );
      return;
    }
    const proofPayload = {
      photoDataUrl: proofPhoto,
      latitude: proofCoords?.latitude ?? null,
      longitude: proofCoords?.longitude ?? null,
      capturedAt: new Date().toLocaleString(),
    };
    if (proofTarget.type === 'child') {
      toggleVaccineDose(proofTarget.childId, proofTarget.milestoneId, proofPayload);
    } else if (proofTarget.type === 'pregnant') {
      togglePwTd(proofTarget.pwId, proofTarget.doseKey, proofPayload);
    }
    setProofTarget(null);
  };

  // ── Other Disease / Villager Vaccination state ──
  const [otherVaccines, setOtherVaccines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asha_other_vaccines_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [openOtherAdd, setOpenOtherAdd] = useState(false);
  const [oName, setOName] = useState('');
  const [oAge, setOAge] = useState('');
  const [oGender, setOGender] = useState('स्त्री');
  const [oPhone, setOPhone] = useState('');
  const [oAadhaar, setOAadhaar] = useState('');
  const [oVillage, setOVillage] = useState('');
  const [oDisease, setODisease] = useState('टायफॉइड (Typhoid)');
  const [oCustomDisease, setOCustomDisease] = useState('');
  const [oDose, setODose] = useState('डोस १ (Dose 1)');
  const [oDate, setODate] = useState(new Date().toISOString().slice(0, 10));
  const [oNextDate, setONextDate] = useState('');
  const [oTouched, setOTouched] = useState({});

  const oErrors = {
    name: oTouched.name ? validateName(oName, lang) : '',
    age: oTouched.age ? validateAge(oAge, lang, { min: 1, max: 110, required: true }) : '',
    aadhaar: oTouched.aadhaar ? validateAadhaar(oAadhaar, lang, true) : '',
    village: oTouched.village ? validateRequiredText(oVillage, lang, 2) : '',
    date: oTouched.date ? validateDate(oDate, lang, { allowFuture: true, required: true }) : '',
    phone: oTouched.phone && oPhone ? validateMobile(oPhone, lang, false) : '',
    customDisease: oTouched.customDisease && oDisease === 'इतर' ? validateRequiredText(oCustomDisease, lang, 2) : '',
  };

  const handleAddOther = (e) => {
    e.preventDefault();
    setOTouched({ name: true, age: true, aadhaar: true, village: true, date: true, phone: true, customDisease: true });
    if (
      validateName(oName, lang) ||
      validateAge(oAge, lang, { min: 1, max: 110, required: true }) ||
      validateAadhaar(oAadhaar, lang, true) ||
      validateRequiredText(oVillage, lang, 2) ||
      validateDate(oDate, lang, { allowFuture: true, required: true }) ||
      (oPhone ? validateMobile(oPhone, lang, false) : '') ||
      (oDisease === 'इतर' ? validateRequiredText(oCustomDisease, lang, 2) : '')
    ) {
      return;
    }

    const diseaseLabel = oDisease === 'इतर' ? oCustomDisease.trim() : oDisease;
    const entry = {
      id: `ov-${Date.now()}`,
      name: oName.trim(),
      age: oAge.trim(),
      gender: oGender,
      aadhaar: oAadhaar.trim(),
      phone: oPhone.trim(),
      village: oVillage.trim(),
      disease: diseaseLabel,
      dose: oDose,
      date: oDate,
      nextDate: oNextDate || '-',
    };
    setOtherVaccines((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem('asha_other_vaccines_v1', JSON.stringify(next));
      return next;
    });
    closeOtherModal();
  };

  const closeOtherModal = () => {
    setOName(''); setOAge(''); setOAadhaar(''); setOPhone(''); setOVillage(''); setOCustomDisease(''); setONextDate('');
    setOTouched({});
    setOpenOtherAdd(false);
  };

  const deleteOtherVaccine = (id) => {
    setOtherVaccines((prev) => {
      const next = prev.filter((x) => x.id !== id);
      localStorage.setItem('asha_other_vaccines_v1', JSON.stringify(next));
      return next;
    });
  };

  const togglePwTd = (pwId, doseKey, proof = null) => {
    setPwTdMap((prev) => {
      const curr = prev[pwId] || {};
      const existing = curr[doseKey];
      const nextVal = existing
        ? null
        : { date: new Date().toISOString().slice(0, 10), proof };
      const next = {
        ...prev,
        [pwId]: { ...curr, [doseKey]: nextVal },
      };
      localStorage.setItem('asha_pw_td_v1', JSON.stringify(next));
      return next;
    });
  };

  const escapeHtml = (str) =>
    String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const openDigitalCertificate = (child) => {
    const schedule = child.schedule || [];
    const doneCount = schedule.filter((s) => s.given).length;
    const rowsHtml = schedule
      .map(
        (m, i) => `
        <tr>
          <td style="text-align:center;">${i + 1}</td>
          <td><strong>${escapeHtml(m.ageLabel?.[lang] || m.ageLabel?.mr || '')}</strong></td>
          <td>${escapeHtml((m.vaccines || []).join(', '))}</td>
          <td>${escapeHtml(m.dueDate)}</td>
          <td>${m.given ? escapeHtml(m.givenDate || m.dueDate) : '-'}</td>
          <td style="font-weight:700;color:${m.given ? '#0D7A45' : '#E65100'};">
            ${m.given ? escapeHtml(L('पूर्ण (Given)', 'पूर्ण (Given)', 'Completed')) : escapeHtml(L('प्रलंबित (Pending)', 'बाकी (Pending)', 'Pending'))}
          </td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(child.childName)} - Vaccination Certificate</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Segoe UI', 'Noto Sans Devanagari', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12px; }
    .cert-box { border: 3px double #00897B; border-radius: 14px; padding: 20px; }
    .cert-head { background: linear-gradient(135deg, #00695C, #00897B); color: #fff; padding: 14px 18px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; }
    .cert-head h1 { margin: 0; font-size: 18px; }
    .cert-head p { margin: 3px 0 0; font-size: 11.5px; opacity: 0.9; }
    .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin: 14px 0; padding: 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; }
    th { background: #e0f2f1; color: #004d40; font-weight: 800; }
    .sigs { display: flex; justify-content: space-between; margin-top: 28px; font-size: 11.5px; font-weight: 700; }
    .sig { border-top: 1px solid #64748b; padding-top: 5px; min-width: 160px; text-align: center; }
  </style>
</head>
<body>
  <div class="cert-box">
    <div class="cert-head">
      <div>
        <h1>${escapeHtml(L('डिजिटल बाल लसीकरण प्रमाणपत्र', 'डिजिटल बाल टीकाकरण प्रमाणपत्र', 'Digital Child Vaccination Certificate'))}</h1>
        <p>U-WIN / Universal Immunization Programme • ${escapeHtml(t('appTitle'))}</p>
      </div>
      <div style="font-size:12px;font-weight:800;">${doneCount}/${schedule.length} ${escapeHtml(L('पूर्ण', 'पूर्ण', 'Done'))}</div>
    </div>
    <div class="info-grid">
      <div><strong>${escapeHtml(L('बाळाचे नाव', 'बच्चे का नाम', 'Child Name'))}:</strong> ${escapeHtml(child.childName)}</div>
      <div><strong>${escapeHtml(L('आईचे नाव', 'माँ का नाम', "Mother's Name"))}:</strong> ${escapeHtml(child.motherName)}</div>
      <div><strong>${escapeHtml(L('जन्म तारीख', 'जन्म तिथि', 'Date of Birth'))}:</strong> ${escapeHtml(child.dob)}</div>
      <div><strong>${escapeHtml(L('गाव', 'गाँव', 'Village'))}:</strong> ${escapeHtml(child.village)}</div>
      <div><strong>${escapeHtml(L('पुढील लस', 'अगला टीका', 'Next Dose'))}:</strong> ${escapeHtml(child.nextVaccine)} (${escapeHtml(child.nextDueDate)})</div>
      <div><strong>${escapeHtml(L('आशा सेविका', 'आशा कार्यकर्ता', 'ASHA Worker'))}:</strong> ${escapeHtml(user?.name || 'आशा दीदी')}</div>
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:36px;text-align:center;">#</th>
          <th>${escapeHtml(L('वय टप्पा', 'आयु चरण', 'Age Milestone'))}</th>
          <th>${escapeHtml(L('लसी', 'टीके', 'Vaccines'))}</th>
          <th>${escapeHtml(L('नियोजित तारीख', 'नियत तिथि', 'Due Date'))}</th>
          <th>${escapeHtml(L('दिलेली तारीख', 'दी गई तिथि', 'Given Date'))}</th>
          <th>${escapeHtml(L('स्थिती', 'स्थिति', 'Status'))}</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="sigs">
      <div class="sig">${escapeHtml(L('आशा स्वयंसेविका सही', 'आशा कार्यकर्ता हस्ताक्षर', 'ASHA Worker'))}</div>
      <div class="sig">${escapeHtml(L('ANM / लसीकरण अधिकारी', 'ANM / टीकाकरण अधिकारी', 'Vaccinator / ANM'))}</div>
    </div>
  </div>
</body>
</html>`;
    const win = window.open('', '_blank', 'width=860,height=680');
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const openUwinForChild = (child) => {
    const details = [
      `Child: ${child.childName}`,
      `Mother: ${child.motherName}`,
      `DOB: ${child.dob}`,
      `Village: ${child.village}`,
      child.phone ? `Mobile: ${child.phone}` : '',
      `Next Vaccine: ${child.nextVaccine} (${child.nextDueDate})`,
    ]
      .filter(Boolean)
      .join(' | ');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(details).catch(() => {});
    }
    setUwinNotice(
      L(
        `${child.childName} चा तपशील कॉपी केला! U-WIN पोर्टलवर लॉगिन करून नोंदणी करा.`,
        `${child.childName} का विवरण कॉपी किया! U-WIN पोर्टल पर लॉगिन करके पंजीकरण करें।`,
        `Copied ${child.childName}'s details! Opening U-WIN portal for registration.`
      )
    );
    setTimeout(() => setUwinNotice(''), 4500);
    window.open('https://uwin.mohfw.gov.in/', '_blank', 'noopener,noreferrer');
  };

  const errors = {
    childName: touched.childName ? validateName(childName, lang) : '',
    motherName: touched.motherName ? validateName(motherName, lang) : '',
    dob: touched.dob ? validateDate(dob, lang, { allowFuture: false, required: true }) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    phone: touched.phone && phone ? validateMobile(phone, lang, false) : '',
  };

  const today = new Date().toISOString().slice(0, 10);
  const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const missedChildrenCount = vaccines.filter((v) => v.status === 'Overdue').length;
  const upcomingChildrenCount = vaccines.filter(
    (v) => v.nextDueDate && v.nextDueDate !== '-' && v.nextDueDate >= today && v.nextDueDate <= in7Days
  ).length;
  const totalDosesGiven = vaccines.reduce(
    (sum, c) => sum + (c.schedule || []).filter((s) => s.given).length,
    0
  );

  const filtered = vaccines.filter((v) => {
    const matchFilter =
      filter === 'All' ||
      (filter === 'Upcoming'
        ? v.nextDueDate && v.nextDueDate !== '-' && v.nextDueDate >= today
        : v.status === filter);
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.childName.toLowerCase().includes(q) ||
      v.motherName.toLowerCase().includes(q) ||
      v.village.toLowerCase().includes(q) ||
      (v.nextVaccine || '').toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ childName: true, motherName: true, dob: true, village: true });
    if (
      validateName(childName, lang) ||
      validateName(motherName, lang) ||
      validateDate(dob, lang, { allowFuture: false, required: true }) ||
      validateRequiredText(village, lang, 2) ||
      (phone ? validateMobile(phone, lang, false) : '')
    ) {
      return;
    }

    const created = registerBornChild({
      childName: childName.trim(),
      motherName: motherName.trim(),
      dob,
      village: village.trim(),
      phone: phone.trim(),
    });
    if (created) setExpandedId(created.id);
    closeAddModal();
  };

  const closeAddModal = () => {
    setChildName(''); setMotherName(''); setVillage(''); setPhone('');
    setTouched({});
    setOpenAdd(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Syringe size={20} color="#00897B" /> {t('navVaccine')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {L(
              'गावात दर मंगळवारी लसीकरण सत्र • बाळाने वयाची अट पूर्ण केल्यानंतरच्या मंगळवारची तारीख आपोआप निश्चित होते',
              'गाँव में हर मंगलवार टीकाकरण सत्र • निर्धारित आयु पूर्ण होने के बाद के मंगलवार की तिथि तय होती है',
              'Village vaccination every Tuesday • Scheduled on the first Tuesday after completing each allocated age milestone'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a
            href="https://uwin.mohfw.gov.in/"
            target="_blank"
            rel="noreferrer"
            className="nav-pill-btn"
            style={{ borderColor: '#1565C0', color: '#1565C0', textDecoration: 'none' }}
          >
            <ExternalLink size={15} /> {L('U-WIN पोर्टल लॉगिन', 'U-WIN पोर्टल लॉगिन', 'U-WIN Portal Login')}
          </a>
          {sectionTab !== 'pregnant' && (
            <button
              type="button"
              className="nav-pill-btn"
              style={{ background: sectionTab === 'other' ? '#6A1B9A' : '#00897B', color: '#fff', borderColor: sectionTab === 'other' ? '#6A1B9A' : '#00897B' }}
              onClick={() => (sectionTab === 'other' ? setOpenOtherAdd(true) : setOpenAdd(true))}
            >
              <Plus size={16} />{' '}
              {sectionTab === 'other'
                ? L('ग्रामस्थ लस जोडा', 'ग्रामीण टीका जोड़ें', 'Add Villager Vaccine')
                : t('addChild')}
            </button>
          )}
        </div>
      </div>

      <BackButton color={sectionTab === 'other' ? '#6A1B9A' : '#00897B'} />

      {uwinNotice && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: '#E3F2FD', border: '1px solid #90CAF9', color: '#1565C0', fontSize: 13, fontWeight: 700 }}>
          <CheckCircle2 size={16} /> {uwinNotice}
        </div>
      )}

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder={
          sectionTab === 'children'
            ? L('बाळ, आई, गाव किंवा लस शोधा...', 'बच्चा, माँ, गांव या टीका खोजें...', 'Search child, mother, village, vaccine...')
            : L('गर्भवती महिलेचे नाव किंवा गाव शोधा...', 'गर्भवती महिला का नाम या गांव खोजें...', 'Search pregnant woman or village...')
        }
        activeFilter={filter}
        onFilterChange={setFilter}
        accentColor="#00897B"
        filters={
          sectionTab === 'children'
            ? [
                { id: 'All', label: `${t('all')} (${vaccines.length})` },
                { id: 'Upcoming', label: `${L('पुढील डोस', 'आगामी डोज़', 'Upcoming')} (${upcomingChildrenCount})` },
                { id: 'Overdue', label: `${L('चुकलेली लस', 'छूटा टीका', 'Missed')} (${missedChildrenCount})` },
                { id: 'Up to Date', label: t('upToDate') },
              ]
            : []
        }
      />

      {/* U-WIN Feature Parity Tabs & KPI Strip */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'children' ? '#00897B' : '#fff',
            color: sectionTab === 'children' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'children' ? '#00897B' : 'var(--border)',
          }}
          onClick={() => setSectionTab('children')}
        >
          <Syringe size={14} /> {L('बालक लसीकरण', 'बाल टीकाकरण', 'Children Vaccination')} ({vaccines.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'pregnant' ? '#D81B60' : '#fff',
            color: sectionTab === 'pregnant' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'pregnant' ? '#D81B60' : 'var(--border)',
          }}
          onClick={() => setSectionTab('pregnant')}
        >
          <HeartPulse size={14} /> {L('गर्भवती महिला लसीकरण', 'गर्भवती महिला टीकाकरण', 'Pregnant Women')} ({pregnantWomen.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: sectionTab === 'other' ? '#6A1B9A' : '#fff',
            color: sectionTab === 'other' ? '#fff' : 'var(--text)',
            borderColor: sectionTab === 'other' ? '#6A1B9A' : 'var(--border)',
          }}
          onClick={() => setSectionTab('other')}
        >
          <Users size={14} /> {L('इतर आजार / ग्रामस्थ लसीकरण', 'अन्य रोग / ग्रामीण टीकाकरण', 'Other Disease / Villagers')} ({otherVaccines.length})
        </button>
      </div>

      {sectionTab === 'children' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
          <div className="form-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('नोंदणीकृत बालके', 'पंजीकृत बच्चे', 'Registered Children')}</div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#00897B' }}>{vaccines.length}</div>
          </div>
          <div className="form-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('पुढील ७ दिवसांत', 'अगले 7 दिनों में', 'Upcoming (7d)')}</div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#1565C0' }}>{upcomingChildrenCount}</div>
          </div>
          <div className="form-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('चुकलेली लस', 'छूटा टीका', 'Missed Doses')}</div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#C62828' }}>{missedChildrenCount}</div>
          </div>
          <div className="form-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>{L('दिलेले डोस', 'दिए गए डोज़', 'Doses Given')}</div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#0D7A45' }}>{totalDosesGiven}</div>
          </div>
        </div>
      )}

      {sectionTab === 'other' ? (
        <div className="stack-12">
          {otherVaccines.filter((o) => {
            const q = query.trim().toLowerCase();
            return !q || o.name.toLowerCase().includes(q) || o.disease.toLowerCase().includes(q) || o.village.toLowerCase().includes(q);
          }).length === 0 ? (
            <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
              {L('अद्याप ग्रामस्थ / इतर आजार लसीकरणाची नोंद नाही.', 'अभी कोई अन्य रोग टीकाकरण रिकॉर्ड नहीं है।', 'No villager / other disease vaccination records yet.')}
            </div>
          ) : (
            otherVaccines
              .filter((o) => {
                const q = query.trim().toLowerCase();
                return !q || o.name.toLowerCase().includes(q) || o.disease.toLowerCase().includes(q) || o.village.toLowerCase().includes(q);
              })
              .map((o) => {
                const msg = L(
                  `नमस्कार ${o.name}! तुमचे ${o.disease} (${o.dose}) लसीकरण नोंदवले आहे.${o.nextDate !== '-' ? ` पुढील तारीख: ${o.nextDate}.` : ''}`,
                  `नमस्ते ${o.name}! आपका ${o.disease} (${o.dose}) टीकाकरण दर्ज है।${o.nextDate !== '-' ? ` अगली तिथि: ${o.nextDate}.` : ''}`,
                  `Namaste ${o.name}! Your ${o.disease} (${o.dose}) vaccination is recorded.${o.nextDate !== '-' ? ` Next due: ${o.nextDate}.` : ''}`
                );
                const cleanPhone = (o.phone || '').replace(/\D/g, '');
                const waUrl = cleanPhone.length === 10 ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                return (
                  <div key={o.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #6A1B9A' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 15 }}>{o.name}</strong>{' '}
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>({o.age} {L('वर्षे', 'वर्ष', 'yrs')}, {o.gender})</span>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#6A1B9A', marginTop: 2 }}>
                          {o.disease} • {o.dose}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          {o.village} • {L('दिनांक', 'तिथि', 'Date')}: {o.date}{o.nextDate !== '-' ? ` • ${L('पुढील', 'अगला', 'Next')}: ${o.nextDate}` : ''}
                        </div>
                        {o.aadhaar && (
                          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                            {L('आधार क्र.', 'आधार नं.', 'Aadhaar')}: {o.aadhaar}
                          </div>
                        )}
                      </div>
                      <button type="button" onClick={() => deleteOtherVaccine(o.id)} style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                      <a href={waUrl} target="_blank" rel="noreferrer" className="nav-pill-btn" style={{ fontSize: 11.5, background: '#1A9E5C', color: '#fff', borderColor: '#1A9E5C', textDecoration: 'none' }}>
                        <Send size={12} /> WhatsApp
                      </a>
                      <a href="https://uwin.mohfw.gov.in/" target="_blank" rel="noreferrer" className="nav-pill-btn" style={{ fontSize: 11.5, borderColor: '#1565C0', color: '#1565C0', textDecoration: 'none' }}>
                        <ExternalLink size={12} /> U-WIN
                      </a>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      ) : sectionTab === 'pregnant' ? (
        <div className="stack-12">
          {pregnantWomen
            .filter((p) => {
              const q = query.trim().toLowerCase();
              return !q || p.name.toLowerCase().includes(q) || p.village.toLowerCase().includes(q);
            })
            .map((p) => {
              const td = pwTdMap[p.id] || {};
              return (
                <div key={p.id} className="form-card" style={{ padding: 15, borderLeft: '4px solid #D81B60' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: 15 }}>{p.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                        {p.village} • {p.trimester} • Hb: {p.hb} g/dL
                      </div>
                    </div>
                    <a
                      href="https://uwin.mohfw.gov.in/"
                      target="_blank"
                      rel="noreferrer"
                      className="nav-pill-btn"
                      style={{ fontSize: 11.5, borderColor: '#1565C0', color: '#1565C0', textDecoration: 'none' }}
                    >
                      <ExternalLink size={13} /> U-WIN
                    </a>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {['Td-1', 'Td-2', 'Td-Booster'].map((dose) => {
                      const entry = td[dose];
                      const givenDate = typeof entry === 'string' ? entry : entry?.date;
                      const proof = typeof entry === 'object' ? entry?.proof : null;
                      return (
                        <div key={dose} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            onClick={() =>
                              givenDate
                                ? togglePwTd(p.id, dose)
                                : openProofCapture({
                                    type: 'pregnant',
                                    pwId: p.id,
                                    doseKey: dose,
                                    title: `${p.name} • ${dose}`,
                                  })
                            }
                            className="nav-pill-btn"
                            style={{
                              fontSize: 11.5,
                              background: givenDate ? '#E8F8F0' : '#fff',
                              color: givenDate ? '#0D7A45' : '#D81B60',
                              borderColor: givenDate ? '#0D7A45' : '#F48FB1',
                            }}
                          >
                            <CheckCircle2 size={13} /> {dose} {givenDate ? `(${givenDate})` : ''}
                          </button>
                          {proof?.photoDataUrl && (
                            <button
                              type="button"
                              className="nav-pill-btn"
                              style={{ fontSize: 11, padding: '4px 8px' }}
                              onClick={() => setViewProof({ title: `${p.name} • ${dose}`, ...proof })}
                            >
                              <Camera size={12} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      ) : (
        <div className="stack-12">
        {filtered.map((c) => {
          const overdue = c.status === 'Overdue';
          const isOpen = expandedId === c.id;
          const schedule = c.schedule || [];
          const doneCount = schedule.filter((s) => s.given).length;
          const waInfo = getChildVaccineReminderStages(c, lang);
          const activeStageId = waInfo ? (selectedStageByChild[c.id] || waInfo.activeStageId) : '1w';
          const activeStage = waInfo?.stages.find((s) => s.id === activeStageId) || waInfo?.stages[0];
          const cleanPhone = (c.phone || '').replace(/\D/g, '');
          const waHref = activeStage
            ? cleanPhone.length === 10
              ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(activeStage.message)}`
              : `https://wa.me/?text=${encodeURIComponent(activeStage.message)}`
            : '#';

          return (
            <div key={c.id} className="form-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 800 }}>{c.childName}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                    {L('आई', 'माँ', 'Mother')}: {c.motherName} • {L('जन्म', 'जन्म', 'DOB')}: {c.dob} • {c.village}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#00897B', marginTop: 6 }}>
                    {L('पुढील लस', 'अगला टीका', 'Next Dose')}: {c.nextVaccine} {c.nextDueDate && c.nextDueDate !== '-' ? `(${c.nextDueDate})` : ''}
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: overdue ? '#FFEBEE' : '#E8F8F0', color: overdue ? '#C62828' : '#0D7A45', whiteSpace: 'nowrap' }}>
                  {overdue ? t('overdue') : t('upToDate')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                  {doneCount}/{schedule.length} {L('टप्पे पूर्ण', 'चरण पूर्ण', 'milestones done')}
                </span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ fontSize: 12, borderColor: '#0D7A45', color: '#0D7A45' }}
                    onClick={() => openDigitalCertificate(c)}
                  >
                    <Award size={13} /> {L('डिजिटल प्रमाणपत्र', 'प्रमाणपत्र', 'Certificate')}
                  </button>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ fontSize: 12, borderColor: '#1565C0', color: '#1565C0' }}
                    onClick={() => openUwinForChild(c)}
                  >
                    <ExternalLink size={13} /> {L('U-WIN नोंदणी', 'U-WIN पंजीकरण', 'Register on U-WIN')}
                  </button>
                  <button
                    type="button"
                    className="nav-pill-btn"
                    style={{ fontSize: 12 }}
                    onClick={() => setExpandedId(isOpen ? null : c.id)}
                  >
                    <Calendar size={14} />
                    {L('लसीकरण वेळापत्रक', 'टीकाकरण अनुसूची', 'Vaccine Schedule')}
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                </div>
              </div>

              {waInfo && activeStage && (
                <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 12, background: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#15803D', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MessageCircle size={14} />
                      {L('WhatsApp संदेश', 'WhatsApp संदेश', 'WhatsApp Reminder')}
                    </span>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="nav-pill-btn"
                      style={{ fontSize: 11.5, padding: '5px 10px', background: '#1A9E5C', color: '#fff', borderColor: '#1A9E5C', textDecoration: 'none' }}
                    >
                      <Send size={13} /> {L('WhatsApp पाठवा', 'WhatsApp भेजें', 'Send WhatsApp')}
                    </a>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    {waInfo.stages.map((st) => {
                      const selected = st.id === activeStageId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStageByChild((prev) => ({ ...prev, [c.id]: st.id }))}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '4px 9px',
                            borderRadius: 999,
                            border: `1.5px solid ${selected ? '#1A9E5C' : '#CBD5E1'}`,
                            background: selected ? '#1A9E5C' : '#fff',
                            color: selected ? '#fff' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 12, color: '#1E293B', lineHeight: 1.45, background: '#fff', padding: '8px 10px', borderRadius: 8, border: '1px solid #DCFCE7' }}>
                    {activeStage.message}
                  </div>
                </div>
              )}

              {isOpen && schedule.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {schedule.map((m) => {
                    const isLate = !m.given && m.dueDate < today;
                    return (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: m.given ? '#E8F8F0' : isLate ? '#FFEBEE' : '#F8FAFC',
                          border: `1px solid ${m.given ? '#A5D6A7' : isLate ? '#FFCDD2' : 'var(--border)'}`,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--text)' }}>
                            {m.ageLabel?.[lang] || m.ageLabel?.mr} • <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{m.dueDate}</span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 2 }}>
                            {m.vaccines.join(', ')}
                          </div>
                          {m.given && m.proof?.photoDataUrl && (
                            <button
                              type="button"
                              onClick={() => setViewProof({ title: `${c.childName} • ${m.vaccines.join(', ')}`, ...m.proof })}
                              style={{
                                marginTop: 4,
                                border: 'none',
                                background: 'transparent',
                                color: '#1565C0',
                                fontSize: 11.5,
                                fontWeight: 700,
                                padding: 0,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <Camera size={12} /> {L('जीओ-टॅग पुरावा पहा', 'जियो-टैग फोटो देखें', 'View Geo-Tagged Proof')}
                              {m.proof.latitude != null ? ` (${m.proof.latitude}, ${m.proof.longitude})` : ''}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            m.given
                              ? toggleVaccineDose(c.id, m.id)
                              : openProofCapture({
                                  type: 'child',
                                  childId: c.id,
                                  milestoneId: m.id,
                                  title: `${c.childName} • ${m.vaccines.join(', ')}`,
                                })
                          }
                          className="nav-pill-btn"
                          style={{
                            fontSize: 11.5,
                            background: m.given ? '#1A9E5C' : '#fff',
                            color: m.given ? '#fff' : '#00897B',
                            borderColor: m.given ? '#1A9E5C' : '#00897B',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <CheckCircle2 size={14} />
                          {m.given ? L('दिले', 'दिया', 'Given') : L('लस द्या', 'टीका दें', 'Mark Given')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}

      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20 }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t('addChild')}</h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>
            <div className="stack-12">
              <VoiceInput label={L('बाळाचे नाव *', 'बच्चे का नाम *', 'Child Name *')} value={childName} onChange={setChildName} onBlur={() => setTouched((x) => ({ ...x, childName: true }))} placeholder={L('बाळाचे नाव टाका', 'बच्चे का नाम लिखें', 'Child name')} error={errors.childName} />
              <VoiceInput label={L('आईचे नाव *', 'माँ का नाम *', "Mother's Name *")} value={motherName} onChange={setMotherName} onBlur={() => setTouched((x) => ({ ...x, motherName: true }))} placeholder={L('आईचे नाव', 'माँ का नाम', 'Mother name')} error={errors.motherName} />
              <DatePickerField
                label={L('जन्म तारीख *', 'जन्म तिथि *', 'Date of Birth *')}
                value={dob}
                onChange={setDob}
                onBlur={() => setTouched((x) => ({ ...x, dob: true }))}
                error={errors.dob}
              />
              <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={L('गावाचे नाव', 'गांव का नाम', 'Village name')} error={errors.village} />
              <VoiceInput label={t('mobile')} value={phone} onChange={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setTouched((x) => ({ ...x, phone: true }))} inputMode="numeric" maxLength={10} placeholder="9876543210" error={errors.phone} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#00897B' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {openOtherAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeOtherModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 520 }} onSubmit={handleAddOther} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('ग्रामस्थ / इतर आजार लसीकरण नोंद', 'ग्रामीण / अन्य रोग टीकाकरण फॉर्म', 'Villager / Other Disease Vaccination')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeOtherModal}><X size={18} /></button>
            </div>
            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput label={L('ग्रामस्थाचे पूर्ण नाव *', 'व्यक्ति का पूरा नाम *', 'Villager Full Name *')} value={oName} onChange={setOName} onBlur={() => setOTouched((x) => ({ ...x, name: true }))} placeholder={t('fullNameHint')} error={oErrors.name} />
              <VoiceInput
                label={L('आधार कार्ड क्रमांक *', 'आधार कार्ड नंबर *', 'Aadhaar Card Number *')}
                value={oAadhaar}
                onChange={(v) => setOAadhaar(v.replace(/\D/g, '').slice(0, 12))}
                onBlur={() => setOTouched((x) => ({ ...x, aadhaar: true }))}
                inputMode="numeric"
                maxLength={12}
                placeholder="123456789012"
                error={oErrors.aadhaar}
              />
              <div className="grid-2">
                <VoiceInput label={`${L('वय', 'उम्र', 'Age')} *`} value={oAge} onChange={(v) => setOAge(v.replace(/\D/g, '').slice(0, 3))} onBlur={() => setOTouched((x) => ({ ...x, age: true }))} inputMode="numeric" placeholder="32" error={oErrors.age} />
                <CustomSelect
                  label={L('लिंग', 'लिंग', 'Gender')}
                  value={oGender}
                  onChange={setOGender}
                  options={[
                    { value: 'स्त्री', label: L('स्त्री', 'महिला', 'Female') },
                    { value: 'पुरुष', label: L('पुरुष', 'पुरुष', 'Male') },
                    { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                  ]}
                  icon={User}
                />
              </div>
              <div className="grid-2">
                <VoiceInput label={t('mobile')} value={oPhone} onChange={(v) => setOPhone(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setOTouched((x) => ({ ...x, phone: true }))} inputMode="numeric" maxLength={10} placeholder="9876543210" error={oErrors.phone} />
                <VoiceInput label={`${t('village')} *`} value={oVillage} onChange={setOVillage} onBlur={() => setOTouched((x) => ({ ...x, village: true }))} placeholder={t('villageHint')} error={oErrors.village} />
              </div>
              <div className="grid-2">
                <CustomSelect
                  label={L('आजार / लस निवडा *', 'रोग / टीका चुनें *', 'Disease / Vaccine *')}
                  value={oDisease}
                  onChange={setODisease}
                  options={[
                    'टायफॉइड (Typhoid)',
                    'हिपॅटायटिस-B (Hepatitis B)',
                    'अँटी-रेबीज (Anti-Rabies / ARV)',
                    'कोविड-19 (COVID-19)',
                    'धनुर्वात (Tetanus / TT)',
                    'इन्फ्लुएंझा (Influenza)',
                    'जपानी मेंदूज्वर (JE)',
                    'HPV (Cervical Cancer)',
                    'इतर',
                  ]}
                  icon={Syringe}
                />
                <CustomSelect
                  label={L('डोस', 'डोज़', 'Dose')}
                  value={oDose}
                  onChange={setODose}
                  options={[
                    'डोस १ (Dose 1)',
                    'डोस २ (Dose 2)',
                    'डोस ३ (Dose 3)',
                    'बूस्टर (Booster)',
                    'सिंगल डोस (Single)',
                  ]}
                />
              </div>
              {oDisease === 'इतर' && (
                <VoiceInput label={L('इतर आजाराचे / लसीचे नाव *', 'अन्य रोग / टीका नाम *', 'Custom Disease / Vaccine *')} value={oCustomDisease} onChange={setOCustomDisease} onBlur={() => setOTouched((x) => ({ ...x, customDisease: true }))} placeholder="Enter disease or vaccine" error={oErrors.customDisease} />
              )}
              <div className="grid-2">
                <DatePickerField label={L('लसीकरण तारीख *', 'टीकाकरण तिथि *', 'Vaccination Date *')} value={oDate} onChange={setODate} onBlur={() => setOTouched((x) => ({ ...x, date: true }))} error={oErrors.date} />
                <DatePickerField label={L('पुढील डोस तारीख', 'अगली तिथि', 'Next Due Date')} value={oNextDate} onChange={setONextDate} allowFuture={true} />
              </div>
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#6A1B9A' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {/* Geo-Tagged Photo Proof Modal */}
      {proofTarget && (
        <div className="modal-backdrop">
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 460 }} onSubmit={confirmProofSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Camera size={18} color="#00897B" /> {L('लसीकरण जीओ-टॅग पुरावा', 'टीकाकरण जियो-टैग प्रमाण', 'Geo-Tagged Vaccination Proof')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setProofTarget(null)}><X size={18} /></button>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#00897B', marginBottom: 10 }}>
              {proofTarget.title}
            </div>
            <div className="stack-12">
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: 16,
                  borderRadius: 12,
                  border: '2px dashed #00897B',
                  background: '#F0FDFA',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <Camera size={24} color="#00897B" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#00695C' }}>
                  {proofPhoto
                    ? L('फोटो बदलण्यासाठी क्लिक करा', 'फोटो बदलने के लिए क्लिक करें', 'Tap to Retake / Change Photo')
                    : L('लसीकरण केंद्रातील फोटो घ्या *', 'टीकाकरण केंद्र से फोटो लें *', 'Capture / Upload Center Photo *')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleProofFile}
                  style={{ display: 'none' }}
                />
              </label>

              {proofPhoto && (
                <img
                  src={proofPhoto}
                  alt="Geo-tagged proof"
                  style={{ width: '100%', maxHeight: 190, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border)' }}
                />
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 12px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)', fontSize: 12 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700, color: gpsStatus === 'ok' ? '#0D7A45' : 'var(--muted)' }}>
                  <MapPin size={14} />
                  {gpsStatus === 'fetching'
                    ? L('GPS लोकेशन घेत आहे...', 'GPS लोकेशन प्राप्त हो रहा है...', 'Fetching GPS location...')
                    : gpsStatus === 'ok' && proofCoords
                    ? `${proofCoords.latitude}° N, ${proofCoords.longitude}° E`
                    : L('GPS अनुपलब्ध (तारीख व वेळ जतन होईल)', 'GPS अनुपलब्ध', 'GPS unavailable (timestamp saved)')}
                </span>
                <button type="button" className="nav-pill-btn" style={{ fontSize: 11, padding: '3px 8px' }} onClick={fetchGpsLocation}>
                  {L('रिफ्रेश', 'रीफ्रेश', 'Refresh')}
                </button>
              </div>

              {proofErr && <p className="field-error">{proofErr}</p>}
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#00897B', marginTop: 14 }}>
              <CheckCircle2 size={16} /> {L('पुरावा जतन करा व लस पूर्ण करा', 'प्रमाण सहेजें व टीका पूर्ण करें', 'Save Proof & Mark Given')}
            </button>
          </form>
        </div>
      )}

      {/* View Saved Geo-Tagged Proof Modal */}
      {viewProof && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewProof(null);
          }}
        >
          <div className="picker-sheet" style={{ padding: 20, maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{viewProof.title}</h3>
              <button type="button" className="icon-close-btn" onClick={() => setViewProof(null)}><X size={18} /></button>
            </div>
            <img
              src={viewProof.photoDataUrl}
              alt={viewProof.title}
              style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }}
            />
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div><strong>{L('वेळ', 'समय', 'Captured At')}:</strong> {viewProof.capturedAt}</div>
              {viewProof.latitude != null && (
                <div>
                  <strong>GPS:</strong> {viewProof.latitude}, {viewProof.longitude}{' '}
                  <a
                    href={`https://maps.google.com/?q=${viewProof.latitude},${viewProof.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#1565C0', fontWeight: 700 }}
                  >
                    ({L('नकाशा पहा', 'मैप देखें', 'View Map')})
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
