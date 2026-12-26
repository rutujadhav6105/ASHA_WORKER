import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  Edit3,
  FolderUp,
  HeartPulse,
  KeyRound,
  Lock,
  Map,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Settings,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import FieldLabel from '../components/FieldLabel';
import FormInput from '../components/FormInput';
import SearchableSelect from '../components/SearchableSelect';
import { useApp } from '../context/AppContext';
import { LOCATION_DATA } from '../data/locations';
import { buildVaccineWhatsAppReminders } from '../utils/immunizationSchedule';
import {
  getPasswordStrength,
  validateAshaId,
  validateConfirmPassword,
  validateMobile,
  validateName,
  validatePassword,
  validateRequiredText,
} from '../utils/validators';

export function WhatsAppRemindersPage() {
  const { lang, t, vaccines } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [phone, setPhone] = useState('9876543210');
  const [message, setMessage] = useState(
    'नमस्कार! आशा दीदीकडून आठवण: कृपया उद्या सकाळी १० वाजता अंगणवाडी / PHC केंद्रात तपासणी व लसीकरणासाठी या.'
  );
  const [stageByChild, setStageByChild] = useState({});
  const autoVaccineReminders = useMemo(() => buildVaccineWhatsAppReminders(vaccines, lang), [vaccines, lang]);
  const phoneError = validateMobile(phone, lang, true);
  const msgError = validateRequiredText(message, lang, 5);
  const canSend = !phoneError && !msgError;

  const templates = [
    L('नमस्कार! उद्या सकाळी १० वाजता ANC तपासणीसाठी या. कृपया ममता कार्ड सोबत आणा.', 'नमस्ते! कल सुबह 10 बजे ANC जांच के लिए आएं।', 'Namaste! Reminder for your ANC checkup tomorrow at 10 AM. Please bring your Mamta Card.'),
    L('नमस्कार! या आठवड्यात तुमच्या बाळाच्या लसीकरणाची तारीख आहे. अंगणवाडीत नक्की या.', 'नमस्ते! इस सप्ताह आपके बच्चे का टीकाकरण है।', 'Namaste! Your child’s immunization dose is due this week at the Anganwadi center.'),
    L('नमस्कार! कृपया जेवणानंतर दररोज आयर्न व फॉलिक ॲसिड (IFA) गोळी घ्या.', 'नमस्ते! कृपया भोजन के बाद रोज़ IFA गोली लें।', 'Namaste! Please take your daily Iron & Folic Acid (IFA) tablet after meals.'),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
        <MessageCircle size={20} color="#1A9E5C" /> {t('navWhatsApp')}
      </h2>
      <BackButton />

      <div className="form-card">
        <div className="stack-12">
          <div className="field-wrap">
            <FieldLabel label={`${t('mobile')} *`} />
            <div className={`field-box ${phoneError ? 'has-error' : 'has-value'}`}>
              <div className="field-inner">
                <input className="field-input" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
              </div>
            </div>
            {phoneError && <p className="field-error">{phoneError}</p>}
          </div>
          <div className="field-wrap">
            <FieldLabel label={L('संदेश *', 'संदेश *', 'Reminder Message *')} />
            <div className={`field-box ${msgError ? 'has-error' : 'has-value'}`}>
              <div className="field-inner">
                <textarea className="field-input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
            </div>
            {msgError && <p className="field-error">{msgError}</p>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {templates.map((tpl, i) => (
            <button key={i} type="button" className="nav-pill-btn" style={{ fontSize: 11.5 }} onClick={() => setMessage(tpl)}>
              {L(`नमुना ${i + 1}`, `टेम्पलेट ${i + 1}`, `Template ${i + 1}`)}
            </button>
          ))}
        </div>

        <a
          href={canSend ? `https://wa.me/91${phone}?text=${encodeURIComponent(message)}` : '#'}
          target={canSend ? '_blank' : undefined}
          rel="noreferrer"
          onClick={(e) => {
            if (!canSend) e.preventDefault();
          }}
          className="primary-btn"
          style={{ textDecoration: 'none', opacity: canSend ? 1 : 0.55 }}
        >
          <Send size={17} /> {t('sendWhatsApp')}
        </a>
      </div>

      {/* Auto-generated Children Vaccination WhatsApp Reminders */}
      <div className="form-card">
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, color: '#15803D' }}>
          <MessageCircle size={17} />
          {L(
            'बाल लसीकरण WhatsApp संदेश (१ आठवडा, २ दिवस, १ दिवस, आज)',
            'बाल टीकाकरण WhatsApp संदेश (1 सप्ताह, 2 दिन, 1 दिन, आज)',
            'Child Vaccination WhatsApp Reminders (1 Week, 2 Days, 1 Day, Today)'
          )}
        </h3>
        {autoVaccineReminders.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
            {L('अद्याप प्रलंबित लसीकरण नोंद नाही.', 'अभी कोई लंबित टीकाकरण नहीं है।', 'No pending child vaccination schedules yet.')}
          </div>
        ) : (
          <div className="stack-10">
            {autoVaccineReminders.map((item) => {
              const c = item.child;
              const stageId = stageByChild[c.id] || item.activeStageId;
              const stage = item.stages.find((s) => s.id === stageId) || item.stages[0];
              const cleanPhone = (c.phone || phone || '').replace(/\D/g, '');
              const waUrl =
                cleanPhone.length === 10
                  ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(stage.message)}`
                  : `https://wa.me/?text=${encodeURIComponent(stage.message)}`;
              return (
                <div key={c.id} style={{ padding: 12, borderRadius: 12, background: '#F8FAFC', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>{c.childName}</strong>{' '}
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>({c.nextVaccine} • {c.nextDueDate})</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="nav-pill-btn"
                        style={{ fontSize: 11.5, padding: '4px 10px' }}
                        onClick={() => {
                          if (c.phone && /^\d{10}$/.test(c.phone.replace(/\D/g, ''))) {
                            setPhone(c.phone.replace(/\D/g, ''));
                          }
                          setMessage(stage.message);
                        }}
                      >
                        {L('संदेश वापरा', 'संदेश उपयोग करें', 'Load')}
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="nav-pill-btn"
                        style={{ fontSize: 11.5, padding: '4px 10px', background: '#1A9E5C', color: '#fff', borderColor: '#1A9E5C', textDecoration: 'none' }}
                      >
                        <Send size={12} /> WhatsApp
                      </a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {item.stages.map((st) => {
                      const active = st.id === stageId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStageByChild((prev) => ({ ...prev, [c.id]: st.id }))}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 999,
                            border: `1.5px solid ${active ? '#1A9E5C' : '#CBD5E1'}`,
                            background: active ? '#1A9E5C' : '#fff',
                            color: active ? '#fff' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: '#334155', lineHeight: 1.4 }}>
                    {stage.message}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function AiAssistantPopup({ onClose }) {
  const {
    lang,
    t,
    visits = [],
    pregnantWomen = [],
    vaccines = [],
    medicines = [],
    seniorCitizens = [],
    bplList = [],
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: L(
        'नमस्कार आशा ताई! मी तुमचा आशा AI सहाय्यक आहे. गर्भवती तपासणी, HBNC नवजात काळजी, लसीकरण, सरकारी योजना (PMMVY/JSY/JSSK/PM-JAY), मानधन दर, औषध साठा किंवा तुमच्या आजच्या कामांबद्दल कोणताही प्रश्न विचारा.',
        'नमस्ते आशा दीदी! मैं आपका आशा AI सहायक हूँ। गर्भवती जांच, HBNC नवजात देखभाल, टीकाकरण, सरकारी योजनाएं, मानदेय या अपने आज के कार्यों के बारे में कोई भी प्रश्न पूछें।',
        'Namaste ASHA Didi! I am your ASHA AI Assistant. Ask me anything about ANC checkups, HBNC newborn care, immunization, schemes (PMMVY/JSY/JSSK/PM-JAY), incentives, medicines, or your live tasks.'
      ),
    },
  ]);
  const [input, setInput] = useState('');

  const replyFor = (q) => {
    const s = q.toLowerCase();

    // 1. Live App Summary / Today's Work
    if (
      s.includes('आज') ||
      s.includes('काम') ||
      s.includes('pending') ||
      s.includes('summary') ||
      s.includes('status') ||
      s.includes('माहिती') ||
      s.includes('किती') ||
      s.includes('today')
    ) {
      const pendingVisits = visits.filter((v) => v.status !== 'Completed').length;
      const highRisk = pregnantWomen.filter((p) => p.risk === 'High Risk').length;
      const overdueVac = vaccines.filter((v) => v.status === 'Overdue').length;
      const lowStock = medicines.filter((m) => m.status !== 'In Stock').length;
      return L(
        `तुमचा थेट आढावा:\n• प्रलंबित गृहभेटी: ${pendingVisits} (एकूण ${visits.length})\n• गर्भवती महिला: ${pregnantWomen.length} (High Risk: ${highRisk})\n• थकीत लसीकरण: ${overdueVac} (एकूण बालके: ${vaccines.length})\n• कमी औषध साठा: ${lowStock}\n• ज्येष्ठ नागरिक नोंदी: ${seniorCitizens.length} | BPL कुटुंबे: ${bplList.length}`,
        `आपका लाइव विवरण:\n• लंबित गृह भेंट: ${pendingVisits} (कुल ${visits.length})\n• गर्भवती महिलाएं: ${pregnantWomen.length} (हाई-रिस्क: ${highRisk})\n• बकाया टीकाकरण: ${overdueVac}\n• कम दवा स्टॉक: ${lowStock}\n• वरिष्ठ नागरिक: ${seniorCitizens.length} | BPL परिवार: ${bplList.length}`,
        `Your Live Summary:\n• Pending Home Visits: ${pendingVisits} (Total ${visits.length})\n• Pregnant Women: ${pregnantWomen.length} (High Risk: ${highRisk})\n• Overdue Vaccines: ${overdueVac}\n• Low-Stock Medicines: ${lowStock}\n• Senior Citizens: ${seniorCitizens.length} | BPL Families: ${bplList.length}`
      );
    }

    // 2. Pregnancy / ANC / High-Risk / Hb / BP / IFA
    if (
      s.includes('धोका') ||
      s.includes('danger') ||
      s.includes('high risk') ||
      s.includes('लक्षणे') ||
      s.includes('गर्भवती') ||
      s.includes('anc') ||
      s.includes('pregnan') ||
      s.includes('hb') ||
      s.includes('रक्तक्षय') ||
      s.includes('ifa') ||
      s.includes('प्रसूती')
    ) {
      return L(
        'गर्भवती काळजी व धोक्याची लक्षणे:\n• किमान ४ ANC तपासण्या (1st, 2nd, 3rd तिमाहीत) पूर्ण करा.\n• IFA व कॅल्शियम गोळ्या नियमित द्या, Td लसीकरण तपासा.\n• धोक्याची लक्षणे: तीव्र डोकेदुखी, धूसर दिसणे, BP >= 140/90, रक्तस्त्राव, सूज, Hb < 7 g/dL किंवा बाळाची हालचाल कमी होणे — तात्काळ PHC/FRU मध्ये संदर्भित करा!',
        'गर्भावस्था देखभाल व खतरे के लक्षण:\n• कम से कम 4 ANC जांच पूरी कराएं, IFA व कैल्शियम गोलियां दें।\n• खतरे के लक्षण: तेज सिरदर्द, धुंधला दिखना, BP >= 140/90, रक्तस्राव, Hb < 7 g/dL या शिशु की हलचल कम होना — तुरंत PHC/FRU भेजें!',
        'Pregnancy & High-Risk Care:\n• Ensure at least 4 ANC checkups, regular IFA/Calcium tablets, and Td vaccination.\n• Danger Signs: Severe headache, blurred vision, BP >= 140/90, vaginal bleeding, severe anemia (Hb < 7 g/dL), or reduced fetal movement — refer immediately to PHC/FRU!'
      );
    }

    // 3. Newborn Care / HBNC / HBYC / Breastfeeding
    if (
      s.includes('नवजात') ||
      s.includes('hbnc') ||
      s.includes('hbyc') ||
      s.includes('स्तनपान') ||
      s.includes('newborn') ||
      s.includes('breastfeed') ||
      s.includes('kmc') ||
      s.includes('कावीळ') ||
      s.includes('बाळ')
    ) {
      return L(
        'नवजात बालक काळजी (HBNC व HBYC):\n• HBNC भेटी: रुग्णालय प्रसूती असल्यास दिवस 3, 7, 14, 21, 28, 42 ला गृहभेट द्या (घरगुती प्रसूतीसाठी दिवस 1 ला सुद्धा).\n• जन्मानंतर १ तासात स्तनपान सुरू करा व ६ महिने फक्त आईचे दूध द्या.\n• वजन < 2.5 kg असल्यास KMC (कांगारू मदर केअर) द्या. बाळ दूध पित नसेल, ताप किंवा कावीळ असल्यास त्वरित संदर्भित करा.\n• HBYC भेटी: 3, 6, 9, 12 व 15 महिन्यांत पूर्ण करा.',
        'नवजात देखभाल (HBNC व HBYC):\n• HBNC भेंट: संस्थागत प्रसव पर दिन 3, 7, 14, 21, 28, 42 पर गृह भेंट करें।\n• जन्म के 1 घंटे में स्तनपान और 6 माह तक केवल माँ का दूध।\n• वजन < 2.5 kg पर KMC दें। HBYC भेंट 3, 6, 9, 12 व 15 माह पर करें।',
        'Newborn Care (HBNC & HBYC):\n• HBNC visits on Days 3, 7, 14, 21, 28, 42 (plus Day 1 for home delivery).\n• Initiate breastfeeding within 1 hour; exclusive breastfeeding for 6 months.\n• Provide KMC if birth weight < 2.5 kg; HBYC follow-ups at 3, 6, 9, 12, 15 months.'
      );
    }

    // 4. Diarrhea / ORS / Zinc / Fever / Malnutrition / RBSK
    if (
      s.includes('ors') ||
      s.includes('झिंक') ||
      s.includes('जुलाब') ||
      s.includes('zinc') ||
      s.includes('diarrhea') ||
      s.includes('ताप') ||
      s.includes('fever') ||
      s.includes('कुपोषण') ||
      s.includes('rbsk') ||
      s.includes('जंत')
    ) {
      return L(
        'बाल आजार व्यवस्थापन (ORS, झिंक व RBSK):\n• जुलाब: १ पॅकेट ORS १ लिटर स्वच्छ पाण्यात विरघळून थोड्या-थोड्या वेळाने द्या + झिंक २०mg (६ महिन्यांखाली १०mg) दिवसातून १ वेळा १४ दिवस द्या.\n• कुपोषण (SAM/MAM): MUAC व वजन-उंची तपासून अंगणवाडी / NRC ला संदर्भित करा.\n• RBSK अंतर्गत ०-१८ वर्षे बालकांची 4D तपासणी नोंदवा.',
        'बाल रोग प्रबंधन (ORS, जिंक व RBSK):\n• दस्त: 1 पैकेट ORS 1 लीटर पानी में घोलकर पिलाएं + जिंक 20mg (6 माह से कम 10mg) 14 दिन दें।\n• कुपोषण (SAM/MAM) होने पर आंगनवाड़ी / NRC भेजें।',
        'Child Illness Management:\n• Diarrhea: Dissolve 1 ORS packet in 1L clean water (sip frequently) + Zinc 20mg (10mg if <6m) once daily for 14 days.\n• Screen SAM/MAM malnutrition & refer to NRC; log 0–18 yrs children under RBSK.'
      );
    }

    // 5. Vaccination / U-WIN / Tuesday Session
    if (
      s.includes('लस') ||
      s.includes('vaccine') ||
      s.includes('immun') ||
      s.includes('वेळापत्रक') ||
      s.includes('u-win') ||
      s.includes('uwin') ||
      s.includes('मंगळवार') ||
      s.includes('bcg') ||
      s.includes('opv') ||
      s.includes('penta')
    ) {
      return L(
        'लसीकरण वेळापत्रक व U-WIN:\n• जन्म: BCG, OPV-0, Hep-B\n• ६, १०, १४ आठवडे: पेंटाव्हॅलेंट, OPV, रोटाव्हायरस, fIPV, PCV\n• ९ महिने: MR-1, JE-1, Vit-A, PCV-B\n• १६-२४ महिने: MR-2, DPT-B1, OPV-B\n• दर मंगळवारी गावात लसीकरण सत्र असते. लाभार्थ्यांची नोंद U-WIN पोर्टलवर करा व जिओ-टॅग फोटोसह डोस पूर्ण करा.',
        'टीकाकरण समय-सारणी व U-WIN:\n• जन्म: BCG, OPV-0, Hep-B | 6/10/14 सप्ताह: पेंटा, OPV, रोटा, fIPV, PCV | 9 माह: MR-1, Vit-A | 16-24 माह: MR-2, DPT-B1।\n• U-WIN पोर्टल पर पंजीकरण करें और हर मंगलवार सत्र में छूटे टीके पूरे कराएं।',
        'Immunization Schedule & U-WIN:\n• Birth: BCG, OPV-0, Hep-B\n• 6/10/14 wks: Penta, OPV, Rota, fIPV, PCV\n• 9m: MR-1, Vit-A, PCV-B | 16–24m: MR-2, DPT-B1, OPV-B\n• Village sessions run every Tuesday; register beneficiaries on U-WIN and verify with geo-tagged photo.'
      );
    }

    // 6. Schemes (PMMVY / JSY / JSSK / PM-JAY / BPL)
    if (
      s.includes('योजना') ||
      s.includes('scheme') ||
      s.includes('pmmvy') ||
      s.includes('jsy') ||
      s.includes('jssk') ||
      s.includes('pm-jay') ||
      s.includes('ayushman') ||
      s.includes('आयुष्मान') ||
      s.includes('bpl') ||
      s.includes('रेशन')
    ) {
      return L(
        'मुख्य आरोग्य योजना:\n• PMMVY: पहिल्या अपत्यास ₹५,००० (२ हप्ते) व दुसरी मुलगी असल्यास ₹६,०००. (आधार, MCP कार्ड, बँक पासबुक, पात्रता दाखला आवश्यक).\n• JSSK: गर्भवती व १ वर्षापर्यंतच्या आजारी बालकांसाठी मोफत प्रसूती, औषधे, तपासण्या व वाहतूक.\n• JSY: संस्थात्मक प्रसूतीसाठी रोख प्रोत्साहन.\n• PM-JAY: पात्र कुटुंबांना ₹५ लाखांपर्यंत मोफत उपचार. योजना विभागात थेट पोर्टल लिंक उपलब्ध आहे.',
        'प्रमुख स्वास्थ्य योजनाएं:\n• PMMVY: पहले बच्चे पर ₹5,000 और दूसरी बेटी पर ₹6,000। (आधार, MCP कार्ड, बैंक पासबुक आवश्यक)।\n• JSSK: गर्भवती व 1 वर्ष तक के शिशु को मुफ्त इलाज व परिवहन।\n• PM-JAY: ₹5 लाख तक मुफ्त उपचार।',
        'Key Government Schemes:\n• PMMVY: ₹5,000 for 1st child, ₹6,000 for 2nd girl child (requires Aadhaar, MCP card, Bank passbook, Eligibility proof).\n• JSSK: Free delivery, drugs, diagnostics & transport for mothers & infants up to 1 yr.\n• JSY & PM-JAY: Institutional delivery cash incentive & ₹5 Lakh health cover.'
      );
    }

    // 7. Family Planning & Spacing
    if (
      s.includes('कुटुंब') ||
      s.includes('नियोजन') ||
      s.includes('family') ||
      s.includes('spacing') ||
      s.includes('अंतरा') ||
      s.includes('antara') ||
      s.includes('ppiucd') ||
      s.includes('नसबंदी') ||
      s.includes('steril')
    ) {
      return L(
        'कुटुंब नियोजन व अंतर (Spacing):\n• तात्पुरत्या पद्धती: अंतरा इंजेक्शन (दर ३ महिन्यांनी), छाया/माला-N गोळ्या, कंडोम, कॉपर-T (PPIUCD प्रसूतीनंतर ४८ तासांत).\n• २ अपत्यांमध्ये किमान ३ वर्षांचे अंतर ठेवल्यास माता व बाल आरोग्य सुरक्षित राहते (आशा मानधन ₹५००).\n• कायमस्वरूपी पद्धती: स्त्री/पुरुष नसबंदी शस्त्रक्रिया (PHC/CHC समन्वय).',
        'परिवार नियोजन:\n• अस्थायी तरीके: अंतरा इंजेक्शन (हर 3 माह), छाया/माला-N, कंडोम, PPIUCD (प्रसव के 48 घंटे के भीतर)।\n• 2 बच्चों में 3 वर्ष का अंतर रखने पर ₹500 प्रोत्साहन मिलता है।',
        'Family Planning & Birth Spacing:\n• Spacing methods: Antara injection (every 3 months), Chhaya/Mala-N pills, Condoms, PPIUCD (within 48 hrs of delivery).\n• Maintaining 2–3 yrs spacing protects maternal-child health and earns ₹500 ASHA incentive.'
      );
    }

    // 8. Incentives / Earnings / Medicines / Senior Care
    if (
      s.includes('मानधन') ||
      s.includes('incentive') ||
      s.includes('पगार') ||
      s.includes('earning') ||
      s.includes('पैसे') ||
      s.includes('रक्कम')
    ) {
      return L(
        'आशा मानधन दर (NHM):\n• रेकॉर्ड कीपिंग: ₹१,५०० | HWC: ₹१,०००\n• नियमित लसीकरण: ₹१०० (०-१ वर्ष), ₹७५ (१-२ वर्ष), ₹५० (DPT बूस्टर)\n• HBNC लाभार्थी भेट: ₹२५० | HBYC: ₹५०\n• High-Risk ANC: ₹३०० | High-Risk PNC: ₹५००\n• JSY पूर्व/पश्चात: ₹३००/₹३०० (एकूण ₹६००)\n• स्पेसिंग (२-३ / ३-४ वर्षे): ₹५०० | PPIUCD: ₹१५०\n• मासिक मीटिंग: ₹१५० | VHSND: ₹२०० | फोन बिल: ₹१००.',
        'आशा मानदेय दरें:\n• रिकॉर्ड कीपिंग ₹1,500 | HWC ₹1,000 | HBNC ₹250 | हाई-रिस्क ANC ₹300 | हाई-रिस्क PNC ₹500 | स्पेसिंग ₹500 | नियमित टीकाकरण ₹100/₹75 | मीटिंग ₹150।',
        'ASHA Incentive Rates:\n• Record Keeping: ₹1,500 | HWC: ₹1,000 | HBNC: ₹250 | High-Risk ANC: ₹300 | High-Risk PNC: ₹500 | Spacing: ₹500 | Regular Immunization: ₹100/₹75 | PPIUCD: ₹150 | Monthly Meeting: ₹150.'
      );
    }

    if (s.includes('ज्येष्ठ') || s.includes('senior') || s.includes('वृद्ध') || s.includes('औषध') || s.includes('medicine')) {
      return L(
        'ज्येष्ठ नागरिक व औषध सेवा:\n• ज्येष्ठ नागरिक विभागात दर आठवड्याची तपासणी, BP/शुगर तक्रार व दिलेली औषधे नोंदवा.\n• औषध साठा विभागात IFA, ORS, झिंक, पॅरासिटामॉल साठा तपासा; साठा कमी असल्यास PHC कडून मागणी नोंदवा.',
        'वरिष्ठ नागरिक व दवा सेवा:\n• साप्ताहिक स्वास्थ्य जांच, BP/शुगर व दवा वितरण दर्ज करें। दवा स्टॉक कम होने पर PHC से मांग करें।',
        'Senior Care & Medicines:\n• Log weekly checkups, BP/sugar issues, and medicines in Senior Citizen Care.\n• Track IFA, ORS, Zinc, and Paracetamol stock in Medicine Stock and request refills from PHC when low.'
      );
    }

    // 9. Helpful General Fallback for ANY other question
    return L(
      `"${q}" बद्दल मार्गदर्शन:\n• तुम्ही वर दिलेल्या विषय बटणांवर (गर्भवती धोके, HBNC, लसीकरण, योजना, मानधन, आजची कामे) टॅप करू शकता किंवा संबंधित शब्द टाइप करू शकता.\n• वैद्यकीय तपासणी व आपत्कालीन स्थितीसाठी कृपया तुमच्या PHC मधील ANM, CHO किंवा वैद्यकीय अधिकाऱ्यांचा सल्ला घ्या.`,
      `"${q}" के लिए मार्गदर्शन:\n• आप ऊपर दिए विषयों (गर्भवती खतरे, HBNC, टीकाकरण, योजनाएं, मानदेय, आज का काम) के बारे में पूछ सकते हैं।\n• आपातकालीन स्थिति में PHC के ANM/CHO या डॉक्टर से संपर्क करें।`,
      `Guidance for "${q}":\n• You can ask about ANC danger signs, HBNC newborn care, U-WIN immunization, PMMVY/JSY/JSSK/PM-JAY schemes, ASHA incentive rates, or your pending tasks.\n• For clinical emergencies, always consult the ANM, CHO, or Medical Officer at your PHC.`
    );
  };

  const send = (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((prev) => [...prev, { from: 'user', text: q }, { from: 'bot', text: replyFor(q) }]);
    if (!text) setInput('');
  };

  const prompts = [
    L('माझी आजची कामे', 'मेरा आज का काम', 'My Today Tasks'),
    L('गर्भधारणेतील धोक्याची लक्षणे', 'गर्भावस्था खतरे के लक्षण', 'Pregnancy Danger Signs'),
    L('HBNC नवजात भेटी', 'HBNC नवजात भेंट', 'HBNC Newborn Visits'),
    L('लसीकरण वेळापत्रक', 'टीकाकरण समय-सारणी', 'Vaccine Schedule'),
    L('PMMVY / JSSK योजना', 'PMMVY / JSSK योजना', 'PMMVY / JSSK Schemes'),
    L('मानधन दर', 'मानदेय दरें', 'Incentive Rates'),
  ];

  return (
    <div
      style={{
        position: 'fixed',
        right: 22,
        bottom: 88,
        zIndex: 96,
        width: 360,
        maxWidth: 'calc(100vw - 32px)',
        maxHeight: '72vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#fff',
        borderRadius: 18,
        border: '1.5px solid #00897B44',
        boxShadow: '0 18px 42px rgba(15, 23, 42, 0.22)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #00897B, #00695C)',
          color: '#fff',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14.5 }}>
          <Sparkles size={18} />
          <span>{t('navAi')}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            border: 'none',
            background: 'rgba(255,255,255,0.2)',
            color: '#fff',
            borderRadius: 8,
            padding: 4,
            cursor: 'pointer',
            display: 'inline-flex',
          }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: '10px 12px 0', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {prompts.map((q) => (
          <button key={q} type="button" className="nav-pill-btn" style={{ fontSize: 11, padding: '4px 9px' }} onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 210 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.from === 'user' ? 'flex-end' : 'flex-start',
              background: m.from === 'user' ? '#00897B' : '#F1F5F9',
              color: m.from === 'user' ? '#fff' : 'var(--text)',
              padding: '9px 12px',
              borderRadius: 12,
              maxWidth: '85%',
              fontSize: 12.5,
              lineHeight: 1.45,
              whiteSpace: 'pre-line',
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--border)', background: '#F8FAFC' }}
      >
        <input
          className="field-box"
          style={{ flex: 1, padding: '9px 12px', fontSize: 12.5 }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={L('आरोग्य किंवा योजनेबद्दल प्रश्न विचारा...', 'स्वास्थ्य या योजना के बारे में पूछें...', 'Ask a health or scheme question...')}
        />
        <button type="submit" className="nav-pill-btn" style={{ background: '#00897B', color: '#fff', borderColor: '#00897B' }}>
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}

export function NotificationsPage() {
  const {
    lang,
    t,
    user,
    vaccines,
    pregnantWomen,
    visits,
    supervisorAlerts,
    setSupervisorAlerts,
    ashaAlerts,
    setAshaAlerts,
    registeredUsers,
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const isSupervisor = user?.role === 'supervisor';

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [excludedIds, setExcludedIds] = useState({});
  const [notifiedIds, setNotifiedIds] = useState({});
  const [stageByItem, setStageByItem] = useState({});

  // Send in-app notification state (ASHA <-> Supervisor / ASHA Worker)
  const [targetRole, setTargetRole] = useState(isSupervisor ? 'asha-all' : 'supervisor');
  const [notifPriority, setNotifPriority] = useState('Urgent');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifSentBanner, setNotifSentBanner] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);

  const supAshaList = useMemo(() => {
    const list = [];
    try {
      const raw = localStorage.getItem('asha_supervisor_work_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        (parsed.ashaWorkers || []).forEach((w) => {
          if (w.name) list.push({ id: w.id || w.name, label: `${w.name}${w.village ? ` (${w.village})` : ''}` });
        });
      }
    } catch {
      // ignore
    }
    (registeredUsers || [])
      .filter((u) => u.role === 'asha' && u.name)
      .forEach((u) => {
        if (!list.some((x) => x.label.startsWith(u.name))) {
          list.push({ id: u.id || u.name, label: `${u.name}${u.village ? ` (${u.village})` : ''}` });
        }
      });
    return list;
  }, [registeredUsers]);

  const handleSendInAppNotification = (e) => {
    e.preventDefault();
    const text = notifMessage.trim();
    if (!text) return;
    const nowStr = new Date().toLocaleString();
    const senderLabel = `${user?.name || (isSupervisor ? L('पर्यवेक्षक', 'सुपरवाइज़र', 'Supervisor') : L('आशा वर्कर', 'आशा वर्कर', 'ASHA Worker'))}${user?.village ? ` (${user.village})` : ''}`;

    const newAlert = {
      id: `al-${Date.now()}`,
      from: senderLabel,
      fromRole: user?.role || 'asha',
      to: targetRole,
      priority: notifPriority,
      msg: text,
      time: nowStr,
    };

    if (targetRole === 'supervisor') {
      setSupervisorAlerts((prev) => [newAlert, ...(prev || [])]);
      setNotifSentBanner(L('पर्यवेक्षकाला सूचना यशस्वीरित्या पाठवली!', 'सुपरवाइज़र को सूचना सफलतापूर्वक भेजी गई!', 'Notification sent to Supervisor!'));
    } else if (targetRole === 'both') {
      setSupervisorAlerts((prev) => [newAlert, ...(prev || [])]);
      setAshaAlerts((prev) => [newAlert, ...(prev || [])]);
      setNotifSentBanner(L('पर्यवेक्षक व आशा वर्कर यांना सूचना पाठवली!', 'सुपरवाइज़र और आशा वर्कर को सूचना भेजी गई!', 'Notification sent to Supervisor & ASHA Workers!'));
    } else {
      setAshaAlerts((prev) => [newAlert, ...(prev || [])]);
      setNotifSentBanner(L('आशा वर्करला सूचना यशस्वीरित्या पाठवली!', 'आशा वर्कर को सूचना सफलतापूर्वक भेजी गई!', 'Notification sent to ASHA Worker!'));
    }
    setNotifMessage('');
    setComposerOpen(false);
  };

  const shortlist = useMemo(() => {
    const items = [];

    if (isSupervisor) {
      let supWork = { reviews: [], trainings: [], fieldVisits: [] };
      try {
        const raw = localStorage.getItem('asha_supervisor_work_v1');
        if (raw) supWork = JSON.parse(raw);
      } catch {
        // ignore
      }

      // 1. ASHA Work Reviews with pending tasks
      (supWork.reviews || []).forEach((r) => {
        const hasPending = !r.checks?.homeVisits || !r.checks?.pregnantReg || !r.checks?.vaccineList || !r.checks?.reports;
        items.push({
          id: `sup-rev-${r.id}`,
          group: 'review',
          badge: hasPending
            ? L('प्रलंबित काम', 'लंबित कार्य', 'Pending Work')
            : L('आशा तपासणी', 'आशा समीक्षा', 'ASHA Review'),
          badgeColor: hasPending ? '#E65100' : '#1565C0',
          badgeBg: hasPending ? '#FFF3E0' : '#E3F2FD',
          name: `${r.ashaName} (${r.village})`,
          sub: `${r.date} • ${r.pendingNote}`,
          phone: '',
          message: L(
            `नमस्कार ${r.ashaName}! पर्यवेक्षक कार्यालयातून सूचना: ${r.pendingNote}. कृपया काम पूर्ण करून अहवाल अद्ययावत करा.`,
            `नमस्ते ${r.ashaName}! सुपरवाइज़र सूचना: ${r.pendingNote}। कृपया कार्य पूरा करें।`,
            `Namaste ${r.ashaName}! Supervisor Follow-up: ${r.pendingNote}. Please complete and update your report.`
          ),
        });
      });

      // 2. High-Risk Pregnancy Escalations
      pregnantWomen
        .filter((p) => p.risk === 'High Risk')
        .forEach((p) => {
          items.push({
            id: `sup-hr-${p.id}`,
            group: 'highrisk',
            badge: L('High-Risk पाठपुरावा', 'हाई-रिस्क फॉलो-अप', 'High-Risk Follow-up'),
            badgeColor: '#C62828',
            badgeBg: '#FFEBEE',
            name: p.name,
            sub: `${p.village} • ${p.trimester} • Hb: ${p.hb} g/dL • ANC: ${p.ancCount || 0}`,
            phone: p.mobile || p.phone || '',
            message: L(
              `पर्यवेक्षक सूचना: ${p.name} (${p.village}, Hb ${p.hb}) या उच्च धोका गर्भवती महिलेची तात्काळ ANC तपासणी व MO संदर्भ करा.`,
              `सुपरवाइज़र अलर्ट: ${p.name} (${p.village}, Hb ${p.hb}) की तत्काल ANC जांच व MO रेफरल करें।`,
              `Supervisor Alert: High-Risk pregnancy ${p.name} (${p.village}, Hb ${p.hb}) requires immediate ANC & MO referral.`
            ),
          });
        });

      // 3. Overdue Child Vaccinations
      vaccines
        .filter((v) => v.status === 'Overdue')
        .forEach((v) => {
          items.push({
            id: `sup-vac-${v.id}`,
            group: 'vaccine',
            badge: L('थकीत लसीकरण', 'बकाया टीका', 'Overdue Vaccine'),
            badgeColor: '#E53935',
            badgeBg: '#FFEBEE',
            name: v.childName,
            sub: `${L('आई', 'माँ', 'Mother')}: ${v.motherName} • ${v.village} • ${v.nextVaccine || ''}`,
            phone: v.phone || '',
            message: L(
              `पर्यवेक्षक सूचना: बालक ${v.childName} (${v.village}) चे लसीकरण थकीत आहे. कृपया या मंगळवारी लसीकरण पूर्ण करा.`,
              `सुपरवाइज़र सूचना: बच्चा ${v.childName} (${v.village}) का टीकाकरण बकाया है। कृपया पूरा कराएं।`,
              `Supervisor Alert: Child ${v.childName} (${v.village}) has an overdue vaccination. Please ensure completion.`
            ),
          });
        });

      // 4. Incoming ASHA Alerts
      (supervisorAlerts || []).forEach((a) => {
        items.push({
          id: `sup-al-${a.id}`,
          group: 'alerts',
          badge: a.priority || L('सूचना', 'अलर्ट', 'Alert'),
          badgeColor: '#7B2FBE',
          badgeBg: '#F3E8FF',
          name: a.from ? `${a.from}: ${a.msg}` : a.msg,
          sub: `${a.priority} • ${a.time}`,
          phone: '',
          message: `${a.priority}: ${a.msg}`,
        });
      });

      // 5. Meetings, VHND & Training Follow-up
      (supWork.fieldVisits || []).forEach((fv) => {
        items.push({
          id: `sup-fv-${fv.id}`,
          group: 'meetings',
          badge: fv.type,
          badgeColor: '#00897B',
          badgeBg: '#E0F2F1',
          name: `${fv.type} — ${fv.village}`,
          sub: `${fv.date}${fv.notes && fv.notes !== '-' ? ` • ${fv.notes}` : ''}`,
          phone: '',
          message: L(
            `आशा बैठक / VHND सूचना: ${fv.village} येथे ${fv.date} रोजी ${fv.type} आयोजित आहे. सर्व आशा व ANM/CHO यांनी उपस्थित राहावे.`,
            `आशा बैठक / VHND सूचना: ${fv.village} में ${fv.date} को ${fv.type} है। कृपया उपस्थित रहें।`,
            `Supervisor Notice: ${fv.type} at ${fv.village} on ${fv.date}. All ASHAs & ANM/CHO please attend.`
          ),
        });
      });

      return items;
    }

    // 1. Children Vaccination Shortlist (1w, 2d, 1d, Today)
    buildVaccineWhatsAppReminders(vaccines, lang).forEach((r) => {
      const c = r.child;
      const itemId = `vac-${c.id}`;
      const chosenStageId = stageByItem[itemId] || r.activeStageId;
      const stage = r.stages.find((s) => s.id === chosenStageId) || r.stages[0];
      items.push({
        id: itemId,
        group: 'vaccine',
        badge: stage.label,
        badgeColor: r.daysLeft <= 1 ? '#C62828' : '#00897B',
        badgeBg: r.daysLeft <= 1 ? '#FFEBEE' : '#E0F2F1',
        name: c.childName,
        sub: `${L('आई', 'माँ', 'Mother')}: ${c.motherName} • ${c.village} • ${c.nextVaccine} (${c.nextDueDate})`,
        phone: c.phone || '',
        message: stage.message,
        stages: r.stages,
        activeStageId: chosenStageId,
      });
    });

    // 2. Pregnant Women (ANC / High-Risk Shortlist)
    pregnantWomen.forEach((p) => {
      const isHigh = p.risk === 'High Risk';
      items.push({
        id: `anc-${p.id}`,
        group: 'anc',
        badge: isHigh ? t('highRisk') : p.trimester,
        badgeColor: isHigh ? '#C62828' : '#D81B60',
        badgeBg: isHigh ? '#FFEBEE' : '#FCE4EC',
        name: p.name,
        sub: `${p.village} • ${p.trimester} • Hb: ${p.hb} g/dL`,
        phone: p.mobile || p.phone || '',
        message: isHigh
          ? L(
              `नमस्कार ${p.name}! तुमचे Hb ${p.hb} g/dL असून उच्च धोका ANC तपासणीसाठी कृपया लवकरात लवकर PHC केंद्रात या.`,
              `नमस्ते ${p.name}! आपका Hb ${p.hb} g/dL है, कृपया उच्च जोखिम ANC जांच के लिए PHC आएं।`,
              `Namaste ${p.name}! Your Hb is ${p.hb} g/dL. Please visit the PHC promptly for High-Risk ANC follow-up.`
            )
          : L(
              `नमस्कार ${p.name}! आठवण: तुमची ${p.trimester} ANC तपासणी व नियमित आयर्न (IFA) गोळ्या घेणे आवश्यक आहे.`,
              `नमस्ते ${p.name}! रिमाइंडर: आपकी ${p.trimester} ANC जांच और नियमित IFA गोली लेना आवश्यक है।`,
              `Namaste ${p.name}! Reminder for your ${p.trimester} ANC checkup and daily Iron (IFA) tablets.`
            ),
      });
    });

    // 3. Pending Home Visits Shortlist
    visits
      .filter((v) => v.status !== 'Done')
      .forEach((v) => {
        items.push({
          id: `vis-${v.id}`,
          group: 'visit',
          badge: L('गृहभेट', 'गृहभेंट', 'Home Visit'),
          badgeColor: '#1565C0',
          badgeBg: '#E3F2FD',
          name: v.name,
          sub: `${v.type} • ${v.village} • ${v.time}${v.notes ? ` • ${v.notes}` : ''}`,
          phone: v.phone || '',
          message: L(
            `नमस्कार ${v.name}! आशा दीदी आज (${v.time}) ${v.type} तपासणीसाठी गृहभेट देणार आहेत. कृपया घरी उपलब्ध राहा.`,
            `नमस्ते ${v.name}! आशा दीदी आज (${v.time}) ${v.type} जांच के लिए गृहभेंट करेंगी।`,
            `Namaste ${v.name}! ASHA Didi will visit today (${v.time}) for ${v.type}. Please be available.`
          ),
        });
      });

    // 4. Incoming Supervisor / Peer ASHA Notifications
    (ashaAlerts || []).forEach((a) => {
      items.push({
        id: `asha-al-${a.id}`,
        group: 'alerts',
        badge: a.priority || L('सूचना', 'अलर्ट', 'Alert'),
        badgeColor: '#7B2FBE',
        badgeBg: '#F3E8FF',
        name: a.from ? `${a.from}: ${a.msg}` : a.msg,
        sub: `${a.to && a.to !== 'asha-all' ? `${a.to} • ` : ''}${a.time}`,
        phone: '',
        message: `${a.priority}: ${a.msg}`,
      });
    });

    return items;
  }, [isSupervisor, vaccines, pregnantWomen, visits, supervisorAlerts, ashaAlerts, lang, t, stageByItem]);

  const visibleShortlist = shortlist.filter(
    (item) => categoryFilter === 'All' || item.group === categoryFilter
  );
  const selectedShortlist = visibleShortlist.filter((item) => !excludedIds[item.id]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={20} color="#E53935" /> {t('navNotifications')}
        </h2>
        <button
          type="button"
          className="nav-pill-btn"
          style={{ background: '#E53935', color: '#fff', borderColor: '#E53935' }}
          onClick={() => setComposerOpen((v) => !v)}
        >
          {composerOpen ? <X size={15} /> : <Send size={15} />}
          {composerOpen
            ? L('बंद करा', 'बंद करें', 'Close')
            : L('सूचना पाठवा', 'सूचना भेजें', 'Send Notification')}
        </button>
      </div>

      <BackButton />

      {notifSentBanner && (
        <div style={{ padding: '8px 12px', borderRadius: 10, background: '#E8F8F0', border: '1px solid #A5D6A7', color: '#0D7A45', fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><CheckCircle2 size={15} /> {notifSentBanner}</span>
          <button type="button" onClick={() => setNotifSentBanner('')} style={{ border: 'none', background: 'transparent', color: '#0D7A45', cursor: 'pointer', padding: 2 }}><X size={14} /></button>
        </div>
      )}

      {/* Compact Collapsible In-App Notification Composer */}
      {composerOpen && (
        <form className="form-card" onSubmit={handleSendInAppNotification} style={{ padding: 12, borderLeft: '4px solid #E53935' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <select
              className="field-box"
              style={{ flex: '1 1 180px', padding: '8px 10px', fontSize: 12.5 }}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            >
              {!isSupervisor && (
                <option value="supervisor">{L('पर्यवेक्षक (Supervisor)', 'सुपरवाइज़र (Supervisor)', 'Supervisor')}</option>
              )}
              <option value="asha-all">{L('आशा वर्कर (सर्व / All ASHAs)', 'आशा वर्कर (सभी)', 'ASHA Workers (All)')}</option>
              {supAshaList.map((w) => (
                <option key={w.id} value={w.label}>
                  {L('आशा वर्कर', 'आशा वर्कर', 'ASHA')}: {w.label}
                </option>
              ))}
              {!isSupervisor && (
                <option value="both">{L('पर्यवेक्षक व आशा वर्कर दोघे', 'सुपरवाइज़र व आशा दोनों', 'Both Supervisor & ASHA')}</option>
              )}
            </select>

            <select
              className="field-box"
              style={{ width: 160, padding: '8px 10px', fontSize: 12.5 }}
              value={notifPriority}
              onChange={(e) => setNotifPriority(e.target.value)}
            >
              <option value="Urgent">{L('तातडीची (Urgent)', 'तत्काल (Urgent)', 'Urgent')}</option>
              <option value="High Risk">{L('उच्च धोका (High Risk)', 'हाई रिस्क (High Risk)', 'High Risk')}</option>
              <option value="Normal">{L('सामान्य (Normal)', 'सामान्य (Normal)', 'Normal')}</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="field-box"
              style={{ flex: 1, minWidth: 180, padding: '8px 12px', fontSize: 12.5 }}
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              placeholder={
                isSupervisor
                  ? L('आशा वर्करसाठी सूचना संदेश लिहा...', 'आशा वर्कर के लिए संदेश लिखें...', 'Write notification message for ASHA worker...')
                  : L('पर्यवेक्षक किंवा आशा वर्करसाठी संदेश लिहा...', 'सुपरवाइज़र या आशा के लिए संदेश लिखें...', 'Write notification for Supervisor or ASHA worker...')
              }
            />
            <button
              type="submit"
              className="nav-pill-btn"
              style={{ background: '#E53935', color: '#fff', borderColor: '#E53935', padding: '8px 14px' }}
            >
              <Send size={14} /> {L('पाठवा', 'भेजें', 'Send')}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(isSupervisor
          ? [
              { id: 'All', label: `${t('all')} (${shortlist.length})` },
              { id: 'review', label: L('आशा काम तपासणी', 'आशा समीक्षा', 'ASHA Review') },
              { id: 'highrisk', label: L('High-Risk ANC', 'हाई-रिस्क ANC', 'High-Risk') },
              { id: 'vaccine', label: L('थकीत लसीकरण', 'बकाया टीका', 'Overdue Vaccines') },
              { id: 'alerts', label: L('आशा सूचना', 'आशा अलर्ट', 'Alerts') },
              { id: 'meetings', label: L('बैठका व VHND', 'बैठक व VHND', 'Meetings & VHND') },
            ]
          : [
              { id: 'All', label: `${t('all')} (${shortlist.length})` },
              { id: 'alerts', label: L('पर्यवेक्षक / आशा सूचना', 'सुपरवाइज़र / आशा सूचना', 'Alerts & Notices') },
              { id: 'vaccine', label: L('लसीकरण', 'टीकाकरण', 'Vaccination') },
              { id: 'anc', label: L('गर्भवती ANC', 'गर्भवती ANC', 'Pregnant ANC') },
              { id: 'visit', label: L('गृहभेट', 'गृहभेंट', 'Home Visits') },
            ]
        ).map((tab) => {
          const active = categoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className="nav-pill-btn"
              style={{
                background: active ? '#1565C0' : '#fff',
                color: active ? '#fff' : 'var(--text)',
                borderColor: active ? '#1565C0' : 'var(--border)',
              }}
              onClick={() => setCategoryFilter(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="stack-12">
        {visibleShortlist.length === 0 ? (
          <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
            {L('यादीत कोणतीही प्रलंबित सूचना नाही.', 'सूची में कोई लंबित सूचना नहीं है।', 'No shortlisted people pending reminders.')}
          </div>
        ) : (
          visibleShortlist.map((item) => {
            const included = !excludedIds[item.id];
            const sentAt = notifiedIds[item.id];
            const cleanPhone = (item.phone || '').replace(/\D/g, '');
            const waUrl =
              cleanPhone.length === 10
                ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(item.message)}`
                : `https://wa.me/?text=${encodeURIComponent(item.message)}`;
            return (
              <div
                key={item.id}
                className="form-card"
                style={{
                  padding: 14,
                  opacity: included ? 1 : 0.6,
                  borderLeft: `4px solid ${sentAt ? '#1A9E5C' : item.badgeColor}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={included}
                      onChange={() =>
                        setExcludedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      style={{ marginTop: 3, width: 16, height: 16, accentColor: '#1A9E5C' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5 }}>{item.name}</strong>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: item.badgeBg, color: item.badgeColor }}>
                          {item.badge}
                        </span>
                        {sentAt && (
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#E8F8F0', color: '#0D7A45' }}>
                            ✓ {L('पाठवले', 'भेजा गया', 'Sent')} ({sentAt})
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{item.sub}</div>
                    </div>
                  </label>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() =>
                      setNotifiedIds((prev) => ({
                        ...prev,
                        [item.id]: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      }))
                    }
                    className="nav-pill-btn"
                    style={{ fontSize: 11.5, padding: '5px 10px', background: '#1A9E5C', color: '#fff', borderColor: '#1A9E5C', textDecoration: 'none', flexShrink: 0 }}
                  >
                    <Send size={12} /> WhatsApp
                  </a>
                </div>
                {item.stages && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, marginLeft: 26 }}>
                    {item.stages.map((st) => {
                      const active = st.id === item.activeStageId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStageByItem((prev) => ({ ...prev, [item.id]: st.id }))}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 999,
                            border: `1.5px solid ${active ? '#1A9E5C' : '#CBD5E1'}`,
                            background: active ? '#1A9E5C' : '#fff',
                            color: active ? '#fff' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                )}
                {item.group !== 'alerts' && (
                  <div style={{ marginTop: 8, marginLeft: 26, fontSize: 12, color: '#1E293B', background: '#F8FAFC', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)' }}>
                    {item.message}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ProfileSettingsPage({ onLogout }) {
  const {
    user,
    setUser,
    lang,
    setLang,
    t,
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [editing, setEditing] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Change password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');
  const [passTouched, setPassTouched] = useState({});
  const [currPassMismatch, setCurrPassMismatch] = useState('');

  const [name, setName] = useState(user?.name || 'आशा दीदी');
  const [ashaId, setAshaId] = useState(user?.id || 'MH-ASHA-001');
  const [mobile, setMobile] = useState(user?.mobile || '9876543210');
  const [district, setDistrict] = useState(user?.district || 'Wardha');
  const [subDistrict, setSubDistrict] = useState(user?.subDistrict || 'Wardha');
  const [village, setVillage] = useState(user?.village || 'Sevagram');
  const [touched, setTouched] = useState({});

  const districts = useMemo(() => Object.keys(LOCATION_DATA), []);
  const subDistricts = useMemo(
    () => (district ? Object.keys(LOCATION_DATA[district] ?? {}) : []),
    [district]
  );
  const villages = useMemo(
    () => (district && subDistrict ? LOCATION_DATA[district]?.[subDistrict] ?? [] : []),
    [district, subDistrict]
  );

  const openEdit = () => {
    setName(user?.name || 'आशा दीदी');
    setAshaId(user?.id || 'MH-ASHA-001');
    setMobile(user?.mobile || '9876543210');
    setDistrict(user?.district || 'Wardha');
    setSubDistrict(user?.subDistrict || 'Wardha');
    setVillage(user?.village || 'Sevagram');
    setTouched({});
    setEditing(true);
  };

  const errors = {
    name: touched.name ? validateName(name, lang) : '',
    ashaId: touched.ashaId ? validateAshaId(ashaId, lang) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, true) : '',
    district: touched.district && !district ? t('vSelectDistrict') : '',
    subDistrict: touched.subDistrict && !subDistrict ? t('vSelectSubDistrict') : '',
    village: touched.village && !village ? t('vSelectVillage') : '',
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      ashaId: true,
      mobile: true,
      district: true,
      subDistrict: true,
      village: true,
    });
    if (
      validateName(name, lang) ||
      validateAshaId(ashaId, lang) ||
      validateMobile(mobile, lang, true) ||
      !district ||
      !subDistrict ||
      !village
    ) {
      return;
    }

    setUser({
      ...(user || {}),
      name: name.trim(),
      id: ashaId.trim().toUpperCase(),
      ashaId: ashaId.trim().toUpperCase(),
      mobile: mobile.trim(),
      district,
      subDistrict,
      village,
      role: user?.role || 'asha',
    });
    setEditing(false);
    setSavedNotice(L('प्रोफाइल माहिती यशस्वीरित्या अद्ययावत झाली!', 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!', 'Profile details updated successfully!'));
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 240;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setUser({ ...(user || {}), photo: dataUrl });
        setSavedNotice(L('प्रोफाइल फोटो अद्ययावत झाला!', 'प्रोफ़ाइल फोटो अपडेट हो गई!', 'Profile photo updated!'));
        setTimeout(() => setSavedNotice(''), 3500);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setUser({ ...(user || {}), photo: '' });
    setSavedNotice(L('प्रोफाइल फोटो काढला.', 'प्रोफ़ाइल फोटो हटाई गई।', 'Profile photo removed.'));
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const passStrength = getPasswordStrength(newPass);
  const passStrengthColor =
    passStrength < 0.45 ? '#e53935' : passStrength < 0.8 ? '#f59e0b' : '#1a9e5c';
  const passStrengthText =
    passStrength < 0.45 ? t('weak') : passStrength < 0.8 ? t('medium') : t('strong');

  const passErrors = {
    currPass: currPassMismatch || (passTouched.currPass && !currPass ? t('vRequired') : ''),
    newPass: passTouched.newPass ? validatePassword(newPass, lang) : '',
    confPass: passTouched.confPass ? validateConfirmPassword(confPass, newPass, lang) : '',
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPassTouched({ currPass: true, newPass: true, confPass: true });
    setCurrPassMismatch('');

    if (!currPass) return;
    if (user?.password && currPass !== user.password) {
      setCurrPassMismatch(
        L('सध्याचा पासवर्ड चुकीचा आहे', 'वर्तमान पासवर्ड गलत है', 'Current password is incorrect')
      );
      return;
    }
    if (validatePassword(newPass, lang) || validateConfirmPassword(confPass, newPass, lang)) {
      return;
    }

    setUser({ ...(user || {}), password: newPass });
    setCurrPass(''); setNewPass(''); setConfPass('');
    setPassTouched({});
    setChangingPass(false);
    setSavedNotice(L('पासवर्ड यशस्वीरित्या बदलला!', 'पासवर्ड सफलतापूर्वक बदल गया!', 'Password changed successfully!'));
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const displayName = user?.name || (lang === 'en' ? 'ASHA Didi' : 'आशा दीदी');
  const displayId = user?.id || 'MH-ASHA-001';
  const displayMobile = user?.mobile || '9876543210';
  const displayDistrict = user?.district || 'Wardha';
  const displaySubDistrict = user?.subDistrict || 'Wardha';
  const displayVillage = user?.village || 'Sevagram';

  const infoRows = [
    { icon: User, label: t('fullName'), value: displayName },
    { icon: BadgeCheck, label: t('ashaId'), value: displayId },
    { icon: Phone, label: t('mobile'), value: displayMobile },
    { icon: Building2, label: t('district'), value: displayDistrict },
    { icon: Map, label: t('subDistrict'), value: displaySubDistrict },
    { icon: MapPin, label: t('village'), value: displayVillage },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Settings size={20} color="#37474F" /> {t('navProfile')}
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="nav-pill-btn"
            onClick={() => {
              setCurrPass(''); setNewPass(''); setConfPass('');
              setPassTouched({}); setCurrPassMismatch('');
              setChangingPass(true);
            }}
          >
            <KeyRound size={15} /> {L('पासवर्ड बदला', 'पासवर्ड बदलें', 'Change Password')}
          </button>
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: 'var(--green)', color: '#fff', borderColor: 'var(--green)' }}
            onClick={openEdit}
          >
            <Edit3 size={15} /> {L('प्रोफाइल संपादित करा', 'प्रोफ़ाइल संपादित करें', 'Edit Profile')}
          </button>
        </div>
      </div>

      <BackButton />

      {savedNotice && (
        <div style={{ background: '#E8F8F0', border: '1px solid #1A9E5C', color: '#0D7A45', padding: '10px 14px', borderRadius: 12, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={17} />
          {savedNotice}
        </div>
      )}

      {/* ASHA Worker Hero Profile Card with Profile Photo Upload */}
      <div className="hero-banner" style={{ marginBottom: 0 }}>
        <div className="hero-circle-1" />
        <div className="hero-circle-2" />
        <div className="hero-content">
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {user?.photo ? (
              <img
                src={user.photo}
                alt={displayName}
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2.5px solid rgba(255,255,255,0.85)',
                }}
              />
            ) : (
              <div className="hero-icon-wrap" style={{ width: 68, height: 68 }}>
                <HeartPulse size={32} />
              </div>
            )}
            <label
              title={L('फोटो बदला', 'फोटो बदलें', 'Change Photo')}
              style={{
                position: 'absolute',
                right: -2,
                bottom: -2,
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: '#fff',
                color: '#1A9E5C',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              <Camera size={14} />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </label>
          </div>
          <div style={{ flex: 1 }}>
            <span className="hero-badge">{t('ashaBadge')}</span>
            <h3 className="hero-title">{displayName}</h3>
            <p className="hero-desc">
              {displayId} • {displayVillage}, {displaySubDistrict}, {displayDistrict}
            </p>
            {user?.photo && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                style={{
                  marginTop: 6,
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '3px 9px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Trash2 size={11} /> {L('फोटो काढा', 'फोटो हटाएं', 'Remove Photo')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Registration Fields Card */}
      <div className="form-card" style={{ padding: 18 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 800, color: 'var(--green-dark)' }}>
          {L('आशा वर्कर नोंदणी तपशील', 'आशा वर्कर पंजीकरण विवरण', 'ASHA Worker Registration Details')}
        </h3>

        <div className="stack-12">
          {infoRows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: '#F8FAFC',
                  border: '1px solid var(--border)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--muted)', fontWeight: 600 }}>
                  <Icon size={16} color="#1A9E5C" />
                  {row.label}
                </span>
                <strong style={{ fontSize: 13.5, color: 'var(--text)', textAlign: 'right' }}>
                  {row.value}
                </strong>
              </div>
            );
          })}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 12,
              background: '#F8FAFC',
              border: '1px solid var(--border)',
            }}
          >
            <span style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 600 }}>
              {L('अॅप भाषा', 'ऐप भाषा', 'App Language')}
            </span>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => setLang(lang === 'mr' ? 'hi' : lang === 'hi' ? 'en' : 'mr')}
            >
              {lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिंदी' : 'English'}
            </button>
          </div>
        </div>

        <button type="button" className="primary-btn" style={{ background: '#E53935' }} onClick={onLogout}>
          {t('logout')}
        </button>
      </div>

      {/* Edit Profile Modal (all Registration fields) */}
      {editing && (
        <div className="modal-backdrop">
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 480 }} onSubmit={handleSaveProfile} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {L('आशा वर्कर माहिती संपादित करा', 'आशा वर्कर जानकारी संपादित करें', 'Edit ASHA Worker Details')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setEditing(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <FormInput
                id="prof-name"
                label={`${t('fullName')} *`}
                value={name}
                onChange={setName}
                onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                placeholder={t('fullNameHint')}
                icon={User}
                error={errors.name}
              />

              <div className="grid-2">
                <FormInput
                  id="prof-id"
                  label={`${t('ashaId')} *`}
                  value={ashaId}
                  onChange={(v) => setAshaId(v.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20))}
                  onBlur={() => setTouched((x) => ({ ...x, ashaId: true }))}
                  placeholder={t('ashaIdHint')}
                  icon={BadgeCheck}
                  error={errors.ashaId}
                />
                <FormInput
                  id="prof-mob"
                  label={`${t('mobile')} *`}
                  value={mobile}
                  onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                  placeholder={t('mobileHint')}
                  icon={Phone}
                  inputMode="numeric"
                  maxLength={10}
                  error={errors.mobile}
                />
              </div>

              <div className="grid-2">
                <SearchableSelect
                  label={`${t('district')} *`}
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
                  label={`${t('subDistrict')} *`}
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
                label={`${t('village')} *`}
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
            </div>

            <button type="submit" className="primary-btn">
              {t('save')}
            </button>
          </form>
        </div>
      )}

      {/* Change Password Modal */}
      {changingPass && (
        <div className="modal-backdrop">
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 440 }} onSubmit={handleChangePassword} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={18} color="#1A9E5C" />
                {L('पासवर्ड बदला', 'पासवर्ड बदलें', 'Change Password')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={() => setChangingPass(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-12">
              <FormInput
                id="cp-curr"
                label={L('सध्याचा पासवर्ड *', 'वर्तमान पासवर्ड *', 'Current Password *')}
                type="password"
                value={currPass}
                onChange={(v) => { setCurrPass(v); setCurrPassMismatch(''); }}
                onBlur={() => setPassTouched((x) => ({ ...x, currPass: true }))}
                placeholder="••••••"
                icon={Lock}
                error={passErrors.currPass}
              />

              <FormInput
                id="cp-new"
                label={L('नवीन पासवर्ड *', 'नया पासवर्ड *', 'New Password *')}
                type="password"
                value={newPass}
                onChange={setNewPass}
                onBlur={() => setPassTouched((x) => ({ ...x, newPass: true }))}
                placeholder={t('passHint')}
                icon={Lock}
                error={passErrors.newPass}
              />

              {newPass && (
                <div className="strength-row" style={{ marginTop: 0 }}>
                  <span className="strength-label">{t('passStrength')}:</span>
                  <div className="strength-track">
                    <div
                      className="strength-fill"
                      style={{
                        width: `${Math.round(passStrength * 100)}%`,
                        backgroundColor: passStrengthColor,
                      }}
                    />
                  </div>
                  <span className="strength-text" style={{ color: passStrengthColor }}>
                    {passStrengthText}
                  </span>
                </div>
              )}

              <FormInput
                id="cp-conf"
                label={`${t('confirmPass')} *`}
                type="password"
                value={confPass}
                onChange={setConfPass}
                onBlur={() => setPassTouched((x) => ({ ...x, confPass: true }))}
                placeholder={t('confirmHint')}
                icon={Lock}
                error={passErrors.confPass}
              />
            </div>

            <button type="submit" className="primary-btn">
              {L('पासवर्ड जतन करा', 'पासवर्ड सेव करें', 'Update Password')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
