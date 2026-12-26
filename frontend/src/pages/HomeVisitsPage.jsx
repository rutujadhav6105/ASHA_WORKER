import React, { useState } from 'react';
import { Camera, CheckCircle2, Clock, Home, MapPin, MessageCircle, Plus, Search, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { validateMobile, validateName, validateRequiredText } from '../utils/validators';

export default function HomeVisitsPage() {
  const { lang, t, visits, setVisits } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [openAdd, setOpenAdd] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState({});

  // ── Geo-Tagged Photo Proof state (required to complete Home Visit) ──
  const [proofVisit, setProofVisit] = useState(null);
  const [proofPhoto, setProofPhoto] = useState('');
  const [proofCoords, setProofCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle');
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
      () => setGpsStatus('unavailable'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const openVisitProofModal = (visit) => {
    setProofVisit(visit);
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

  const confirmVisitComplete = (e) => {
    e.preventDefault();
    if (!proofPhoto) {
      setProofErr(
        L(
          'गृहभेट पूर्ण करण्यासाठी लाभार्थ्यासोबतचा जीओ-टॅग फोटो अपलोड करणे आवश्यक आहे.',
          'गृहभेंट पूर्ण करने के लिए लाभार्थी के साथ जियो-टैग फोटो अपलोड करें।',
          'Please capture or upload a geo-tagged photo with the candidate to complete this visit.'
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
    setVisits((prev) =>
      prev.map((v) =>
        v.id === proofVisit.id ? { ...v, status: 'Completed', proof: proofPayload } : v
      )
    );
    setProofVisit(null);
  };

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    phone: touched.phone ? validateMobile(phone, lang, true) : '',
    village: touched.village ? validateRequiredText(village, lang, 2) : '',
    reason: touched.reason ? validateRequiredText(reason, lang, 2) : '',
  };

  const filtered = visits.filter((v) => {
    const matchFilter = filter === 'All' || v.status === filter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.village.toLowerCase().includes(q) ||
      v.reason.toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  const toggleStatus = (visit) => {
    if (visit.status === 'Completed') {
      setVisits((prev) =>
        prev.map((v) => (v.id === visit.id ? { ...v, status: 'Pending' } : v))
      );
    } else {
      openVisitProofModal(visit);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, village: true, reason: true });
    if (
      validateName(name, lang) ||
      validateMobile(phone, lang, true) ||
      validateRequiredText(village, lang, 2) ||
      validateRequiredText(reason, lang, 2)
    ) {
      return;
    }

    setVisits((prev) => [
      {
        id: `v-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim(),
        reason: reason.trim(),
        notes: notes.trim(),
        status: 'Pending',
        date: L('आत्ताच', 'अभी', 'Just now'),
      },
      ...prev,
    ]);
    closeAddModal();
  };

  const closeAddModal = () => {
    setName(''); setPhone(''); setVillage(''); setReason(''); setNotes('');
    setTouched({});
    setOpenAdd(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Home size={20} color="#1A9E5C" /> {t('navVisits')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {visits.filter((v) => v.status === 'Completed').length} {t('completed')} • {visits.filter((v) => v.status === 'Pending').length} {t('pending')}
          </p>
        </div>
        <button type="button" className="nav-pill-btn" style={{ background: 'var(--green)', color: '#fff', borderColor: 'var(--green)' }} onClick={() => setOpenAdd(true)}>
          <Plus size={16} /> {t('addVisit')}
        </button>
      </div>

      <BackButton />

      <div className="form-card" style={{ padding: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="picker-search" style={{ flex: 1, minWidth: 180, margin: 0 }}>
          <Search size={16} className="picker-search-icon" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L('रुग्ण, गाव किंवा कारण शोधा...', 'मरीज़, गांव या कारण खोजें...', 'Search patient, village, reason...')} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { id: 'All', label: t('all') },
            { id: 'Pending', label: t('pending') },
            { id: 'Completed', label: t('completed') },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`lang-btn ${filter === f.id ? 'active' : ''}`}
              style={{ border: '1px solid var(--border)', padding: '7px 12px' }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stack-12">
        {filtered.map((v) => {
          const done = v.status === 'Completed';
          return (
            <div key={v.id} className="form-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{v.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                    {v.reason} • {v.village} • {v.date}
                  </div>
                  {v.notes && <p style={{ margin: '8px 0 0', fontSize: 12.5, color: 'var(--text)' }}>{v.notes}</p>}
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: done ? '#E8F8F0' : '#FFF3E0', color: done ? '#0D7A45' : '#E65100', whiteSpace: 'nowrap' }}>
                  {done ? t('completed') : t('pending')}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button type="button" onClick={() => toggleStatus(v)} className="nav-pill-btn" style={{ fontSize: 12 }}>
                  {done ? <Clock size={14} /> : <CheckCircle2 size={14} />}
                  {done ? t('markPending') : t('markCompleted')}
                </button>
                {done && v.proof?.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setViewProof({ title: `${v.name} • ${v.reason}`, ...v.proof })}
                    className="nav-pill-btn"
                    style={{ fontSize: 12, borderColor: '#1565C0', color: '#1565C0' }}
                  >
                    <Camera size={14} /> {L('जीओ-टॅग पुरावा पहा', 'जियो-टैग फोटो देखें', 'View Geo-Tag Proof')}
                  </button>
                )}
                {v.phone && (
                  <a
                    href={`https://wa.me/91${v.phone}?text=${encodeURIComponent(`नमस्कार ${v.name}, आशा दीदीकडून आपल्या ${v.reason} भेटीची आठवण.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="nav-pill-btn"
                    style={{ textDecoration: 'none', fontSize: 12 }}
                  >
                    <MessageCircle size={14} /> {L('व्हॉट्सॲप', 'व्हाट्सएप', 'WhatsApp')}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20 }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{t('addVisit')}</h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>
            <div className="stack-12">
              <VoiceInput label={L('रुग्णाचे नाव *', 'मरीज़ का नाम *', 'Patient Name *')} value={name} onChange={setName} onBlur={() => setTouched((x) => ({ ...x, name: true }))} placeholder={L('बोला किंवा नाव टाका', 'बोलें या नाम लिखें', 'Speak or type name')} error={errors.name} />
              <VoiceInput label={`${t('mobile')} *`} value={phone} onChange={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))} onBlur={() => setTouched((x) => ({ ...x, phone: true }))} inputMode="numeric" maxLength={10} placeholder={t('mobileHint')} error={errors.phone} />
              <VoiceInput label={`${t('village')} *`} value={village} onChange={setVillage} onBlur={() => setTouched((x) => ({ ...x, village: true }))} placeholder={L('उदा. सेवाग्राम', 'जैसे: सेवाग्राम', 'e.g. Sevagram')} error={errors.village} />
              <VoiceInput label={L('भेटीचे कारण *', 'भेंट का कारण *', 'Visit Reason *')} value={reason} onChange={setReason} onBlur={() => setTouched((x) => ({ ...x, reason: true }))} placeholder={L('उदा. ANC तपासणी / HBNC', 'जैसे: ANC जांच / HBNC', 'e.g. ANC Checkup / HBNC')} error={errors.reason} />
              <VoiceInput label={L('आरोग्य नोंदी', 'स्वास्थ्य नोट्स', 'Health Notes')} value={notes} onChange={setNotes} placeholder={L('तपासणी व दिलेली औषधे', 'जांच और दी गई दवाएं', 'Observations & medicines given')} />
            </div>
            <button type="submit" className="primary-btn">{t('save')}</button>
          </form>
        </div>
      )}

      {/* Geo-Tagged Photo Proof Modal for Completing Home Visit */}
      {proofVisit && (
        <div className="modal-backdrop">
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 460 }} onSubmit={confirmVisitComplete}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Camera size={18} color="#1A9E5C" /> {L('गृहभेट जीओ-टॅग फोटो पुरावा', 'गृहभेंट जियो-टैग फोटो प्रमाण', 'Home Visit Geo-Tag Proof')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setProofVisit(null)}><X size={18} /></button>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0D7A45', marginBottom: 10 }}>
              {proofVisit.name} • {proofVisit.reason} ({proofVisit.village})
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
                  border: '2px dashed #1A9E5C',
                  background: '#F0FDF4',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <Camera size={24} color="#1A9E5C" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0D7A45' }}>
                  {proofPhoto
                    ? L('फोटो बदलण्यासाठी क्लिक करा', 'फोटो बदलने के लिए क्लिक करें', 'Tap to Retake / Change Photo')
                    : L('लाभार्थ्यासोबतचा फोटो घ्या *', 'लाभार्थी के साथ फोटो लें *', 'Capture / Upload Photo with Candidate *')}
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
                  alt="Home visit proof"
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

            <button type="submit" className="primary-btn" style={{ marginTop: 14 }}>
              <CheckCircle2 size={16} /> {L('पुरावा जतन करा व भेट पूर्ण करा', 'प्रमाण सहेजें व भेंट पूर्ण करें', 'Save Proof & Complete Visit')}
            </button>
          </form>
        </div>
      )}

      {/* View Saved Home Visit Geo-Tag Proof */}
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
