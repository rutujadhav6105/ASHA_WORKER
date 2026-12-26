import React, { useState } from 'react';
import { CheckCircle2, Copy, Send, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateMobile } from '../utils/validators';

export default function ShareAnmChoButton({ title, summaryText, accentColor = '#1565C0' }) {
  const { lang } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [open, setOpen] = useState(false);
  const [recipient, setRecipient] = useState('ANM');
  const [phone, setPhone] = useState(() => localStorage.getItem('asha_anm_cho_phone') || '');
  const [copied, setCopied] = useState(false);

  const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);
  const phoneErr = cleanPhone ? validateMobile(cleanPhone, lang, false) : '';

  const fullText = `*${title}* (${L('प्रति', 'प्रति', 'To')}: ${recipient})\n\n${summaryText || L('नोंदी उपलब्ध नाहीत.', 'कोई रिकॉर्ड उपलब्ध नहीं है।', 'No records available.')}`;

  const handleShareWhatsApp = () => {
    if (cleanPhone && phoneErr) return;
    if (cleanPhone.length === 10) {
      localStorage.setItem('asha_anm_cho_phone', cleanPhone);
    }
    const url =
      cleanPhone.length === 10
        ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(fullText)}`
        : `https://wa.me/?text=${encodeURIComponent(fullText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(fullText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        type="button"
        className="nav-pill-btn"
        style={{ borderColor: accentColor, color: accentColor }}
        onClick={() => setOpen(true)}
      >
        <Share2 size={15} /> {L('ANM / CHO ला पाठवा', 'ANM / CHO को भेजें', 'Share ANM / CHO')}
      </button>

      {open && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="picker-sheet" style={{ padding: 20, maxWidth: 440 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Share2 size={18} color={accentColor} /> {L('ANM किंवा CHO ला शेअर करा', 'ANM या CHO को शेयर करें', 'Share with ANM or CHO')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12">
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>
                  {L('अधिकारी निवडा *', 'अधिकारी चुनें *', 'Select Recipient *')}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['ANM', 'CHO'].map((role) => {
                    const active = recipient === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRecipient(role)}
                        className="nav-pill-btn"
                        style={{
                          flex: 1,
                          justifyContent: 'center',
                          background: active ? accentColor : '#fff',
                          color: active ? '#fff' : 'var(--text)',
                          borderColor: active ? accentColor : 'var(--border)',
                        }}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="field-wrap">
                <label className="field-label-out">
                  {L(`${recipient} मोबाईल क्र. (ऐच्छिक)`, `${recipient} मोबाइल नं. (वैकल्पिक)`, `${recipient} Mobile No. (Optional)`)}
                </label>
                <div className={`field-box ${phoneErr ? 'has-error' : cleanPhone ? 'has-value' : ''}`}>
                  <div className="field-inner">
                    <input
                      className="field-input"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    />
                  </div>
                </div>
                {phoneErr && <p className="field-error">{phoneErr}</p>}
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid var(--border)', borderRadius: 10, padding: 10, fontSize: 12, color: '#334155', maxHeight: 140, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                {fullText}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="nav-pill-btn"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={handleCopy}
                >
                  {copied ? <CheckCircle2 size={15} color="#0D7A45" /> : <Copy size={15} />}
                  {copied ? L('कॉपी केले!', 'कॉपी किया!', 'Copied!') : L('कॉपी करा', 'कॉपी करें', 'Copy')}
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  style={{ flex: 2, marginTop: 0, background: '#1A9E5C' }}
                  onClick={handleShareWhatsApp}
                >
                  <Send size={16} /> {L(`WhatsApp वर ${recipient} ला पाठवा`, `WhatsApp पर ${recipient} को भेजें`, `Send to ${recipient}`)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
