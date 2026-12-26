// National Immunization Schedule (NHM India) auto-generator based on Date of Birth

export const NHM_VACCINE_MILESTONES = [
  {
    id: 'birth',
    offsetDays: 0,
    ageLabel: { mr: 'जन्माच्या वेळी', hi: 'जन्म के समय', en: 'At Birth' },
    vaccines: ['BCG', 'OPV-0', 'Hepatitis B (Birth)'],
  },
  {
    id: '6w',
    offsetDays: 42,
    ageLabel: { mr: '६ आठवडे', hi: '6 सप्ताह', en: '6 Weeks' },
    vaccines: ['OPV-1', 'Pentavalent-1', 'Rotavirus-1', 'fIPV-1', 'PCV-1'],
  },
  {
    id: '10w',
    offsetDays: 70,
    ageLabel: { mr: '१० आठवडे', hi: '10 सप्ताह', en: '10 Weeks' },
    vaccines: ['OPV-2', 'Pentavalent-2', 'Rotavirus-2'],
  },
  {
    id: '14w',
    offsetDays: 98,
    ageLabel: { mr: '१४ आठवडे', hi: '14 सप्ताह', en: '14 Weeks' },
    vaccines: ['OPV-3', 'Pentavalent-3', 'Rotavirus-3', 'fIPV-2', 'PCV-2'],
  },
  {
    id: '9m',
    offsetDays: 270,
    ageLabel: { mr: '९ महिने', hi: '9 महीने', en: '9 Months' },
    vaccines: ['MR-1', 'Vitamin A (Dose 1)', 'PCV Booster'],
  },
  {
    id: '16m',
    offsetDays: 480,
    ageLabel: { mr: '१६–२४ महिने', hi: '16–24 महीने', en: '16–24 Months' },
    vaccines: ['MR-2', 'DPT Booster-1', 'OPV Booster', 'Vitamin A (Dose 2)'],
  },
];

function snapToNextTuesday(dateObj) {
  const d = new Date(dateObj);
  const day = d.getDay(); // 0=Sun, 1=Mon, 2=Tue, ...
  const daysUntilTuesday = (2 - day + 7) % 7;
  d.setDate(d.getDate() + daysUntilTuesday);
  return d;
}

function addDaysISO(dobStr, days) {
  const base = dobStr ? new Date(`${dobStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    const now = new Date();
    now.setDate(now.getDate() + days);
    return snapToNextTuesday(now).toISOString().slice(0, 10);
  }
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  // Child must complete allocated age criteria first, then schedule on next village Tuesday session
  return snapToNextTuesday(d).toISOString().slice(0, 10);
}

export function getAgeInMonths(dobStr, refDateStr) {
  if (!dobStr) return 0;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return 0;
  const ref = refDateStr ? new Date(refDateStr) : new Date();
  if (Number.isNaN(ref.getTime())) return 0;
  let months = (ref.getFullYear() - dob.getFullYear()) * 12 + (ref.getMonth() - dob.getMonth());
  if (ref.getDate() < dob.getDate()) months -= 1;
  return Math.max(0, months);
}

export function formatAgeFromDob(dobStr, lang = 'mr') {
  if (!dobStr) return lang === 'mr' ? 'नवजात' : lang === 'hi' ? 'नवजात' : 'Newborn';
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return lang === 'mr' ? 'नवजात' : 'Newborn';
  const diffDays = Math.max(0, Math.floor((Date.now() - dob.getTime()) / 86400000));
  if (diffDays < 7) return lang === 'mr' ? `${diffDays} दिवस` : lang === 'hi' ? `${diffDays} दिन` : `${diffDays} Days`;
  if (diffDays < 60) {
    const w = Math.floor(diffDays / 7);
    return lang === 'mr' ? `${w} आठवडे` : lang === 'hi' ? `${w} सप्ताह` : `${w} Weeks`;
  }
  const m = Math.floor(diffDays / 30);
  return lang === 'mr' ? `${m} महिने` : lang === 'hi' ? `${m} महीने` : `${m} Months`;
}

export function generateImmunizationSchedule(dobStr, markPastAsGiven = false) {
  const today = new Date().toISOString().slice(0, 10);
  return NHM_VACCINE_MILESTONES.map((m) => {
    const dueDate = addDaysISO(dobStr, m.offsetDays);
    const isPast = dueDate < today;
    return {
      id: m.id,
      ageLabel: m.ageLabel,
      dueDate,
      vaccines: m.vaccines,
      given: markPastAsGiven && isPast,
      givenDate: markPastAsGiven && isPast ? dueDate : null,
    };
  });
}

export function summarizeSchedule(schedule = []) {
  const today = new Date().toISOString().slice(0, 10);
  const pending = schedule.filter((s) => !s.given);
  if (pending.length === 0) {
    return {
      nextVaccine: 'All Completed',
      nextDueDate: '-',
      status: 'Up to Date',
      completedCount: schedule.length,
      totalCount: schedule.length,
    };
  }
  const next = pending[0];
  const hasOverdue = pending.some((s) => s.dueDate < today);
  return {
    nextVaccine: next.vaccines.join(', '),
    nextDueDate: next.dueDate,
    status: hasOverdue ? 'Overdue' : 'Up to Date',
    completedCount: schedule.length - pending.length,
    totalCount: schedule.length,
  };
}

export function getDaysUntilDate(dueDateStr) {
  if (!dueDateStr || dueDateStr === '-') return null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const t0 = new Date(`${todayStr}T00:00:00`);
  const t1 = new Date(`${dueDateStr}T00:00:00`);
  if (Number.isNaN(t1.getTime())) return null;
  return Math.round((t1.getTime() - t0.getTime()) / 86400000);
}

export function getChildVaccineReminderStages(child, lang = 'mr') {
  if (!child || !child.nextDueDate || child.nextDueDate === '-') return null;
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const daysLeft = getDaysUntilDate(child.nextDueDate);
  if (daysLeft === null) return null;

  const mother = child.motherName && child.motherName !== '-' ? child.motherName : L('पालक', 'अभिभावक', 'Parent');
  const childName = child.childName;
  const vax = child.nextVaccine;
  const due = child.nextDueDate;

  const stages = [
    {
      id: '1w',
      label: L('१ आठवडा बाकी', '1 सप्ताह शेष', '1 Week Left'),
      message: L(
        `नमस्कार ${mother}! आठवण: बाळ ${childName} चे ${vax} लसीकरण १ आठवड्यात (${due}) आहे. कृपया अंगणवाडी / PHC केंद्रात या.`,
        `नमस्ते ${mother}! रिमाइंडर: बच्चे ${childName} का ${vax} टीकाकरण 1 सप्ताह में (${due}) है। कृपया आंगनवाड़ी / PHC आएं।`,
        `Namaste ${mother}! Reminder: ${childName}'s ${vax} vaccination is in 1 week (${due}). Please visit the Anganwadi / PHC center.`
      ),
    },
    {
      id: '2d',
      label: L('२ दिवस बाकी', '2 दिन शेष', '2 Days Left'),
      message: L(
        `नमस्कार ${mother}! बाळ ${childName} चे ${vax} लसीकरण २ दिवसांत (${due}) आहे. कृपया ममता कार्ड सोबत ठेवा.`,
        `नमस्ते ${mother}! बच्चे ${childName} का ${vax} टीकाकरण 2 दिन में (${due}) है। कृपया ममता कार्ड साथ लाएं।`,
        `Namaste ${mother}! ${childName}'s ${vax} vaccination is in 2 days (${due}). Please keep the Mamta Card ready.`
      ),
    },
    {
      id: '1d',
      label: L('१ दिवस बाकी', '1 दिन शेष', '1 Day Left'),
      message: L(
        `नमस्कार ${mother}! महत्त्वाची आठवण: उद्या (${due}) बाळ ${childName} चे ${vax} लसीकरण आहे. कृपया वेळेत अंगणवाडीत या.`,
        `नमस्ते ${mother}! महत्वपूर्ण रिमाइंडर: कल (${due}) बच्चे ${childName} का ${vax} टीकाकरण है। समय पर आंगनवाड़ी आएं।`,
        `Namaste ${mother}! Important Reminder: Tomorrow (${due}) is ${childName}'s ${vax} vaccination. Please visit on time.`
      ),
    },
    {
      id: '0d',
      label: L('आज लसीकरण आहे', 'आज टीकाकरण है', 'Today is Vaccination'),
      message: L(
        `नमस्कार ${mother}! आज (${due}) बाळ ${childName} चे ${vax} लसीकरण आहे! कृपया आज नक्की अंगणवाडी / आरोग्य केंद्रात या.`,
        `नमस्ते ${mother}! आज (${due}) बच्चे ${childName} का ${vax} टीकाकरण है! कृपया आज आंगनवाड़ी / स्वास्थ्य केंद्र आएं।`,
        `Namaste ${mother}! Today (${due}) is ${childName}'s ${vax} vaccination! Please visit the Anganwadi / Health Center today.`
      ),
    },
  ];

  const activeStageId =
    daysLeft <= 0 ? '0d' : daysLeft === 1 ? '1d' : daysLeft === 2 ? '2d' : '1w';

  const isDueWindow = daysLeft <= 7;

  return {
    child,
    daysLeft,
    activeStageId,
    isDueWindow,
    stages,
  };
}

export function buildVaccineWhatsAppReminders(vaccines = [], lang = 'mr') {
  return vaccines
    .map((c) => getChildVaccineReminderStages(c, lang))
    .filter(Boolean)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
