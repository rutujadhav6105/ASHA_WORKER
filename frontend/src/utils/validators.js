import { tr } from '../data/translations';

const L = (lang, mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

export function validateName(value, lang = 'mr') {
  const v = (value ?? '').trim();
  if (v.length < 3) return tr('vShortName', lang);
  if (!/^[a-zA-Z\u0900-\u097F\u0A00-\u0A7F\s.'-]+$/.test(v)) {
    return tr('vInvalidName', lang);
  }
  return '';
}

export function validateRequiredText(value, lang = 'mr', minLen = 2) {
  const v = (value ?? '').trim();
  if (!v) return tr('vRequired', lang);
  if (v.length < minLen) {
    return L(
      lang,
      `किमान ${minLen} अक्षरे आवश्यक आहेत`,
      `कम से कम ${minLen} अक्षर आवश्यक हैं`,
      `Must be at least ${minLen} characters`
    );
  }
  return '';
}

export function validateAshaId(value, lang = 'mr') {
  const v = (value ?? '').trim();
  if (!v) return tr('vRequired', lang);
  if (!/^[A-Z]{2}-ASHA-\d{3,8}$/i.test(v) && !/^ASHA-\w{2,10}$/i.test(v)) {
    return tr('vAshaId', lang);
  }
  return '';
}

export function validateEmail(value, lang = 'mr') {
  const v = (value ?? '').trim();
  if (!v) return tr('vRequired', lang);
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v)) {
    return L(lang, 'वैध ईमेल पत्ता टाका', 'मान्य ईमेल दर्ज करें', 'Enter a valid email address');
  }
  return '';
}

export function validateMobile(value, lang = 'mr', required = true) {
  const v = (value ?? '').trim();
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^[6-9]\d{9}$/.test(v)) return tr('vMobile', lang);
  return '';
}

export function validateAadhaar(value, lang = 'mr', required = true) {
  const v = (value ?? '').replace(/\D/g, '');
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d{12}$/.test(v)) {
    return L(lang, 'आधार क्रमांक १२ अंकी असावा', 'आधार नंबर 12 अंकों का होना चाहिए', 'Aadhaar must be 12 digits');
  }
  return '';
}

export function validateAbha(value, lang = 'mr', required = false) {
  const v = (value ?? '').replace(/\D/g, '');
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d{14}$/.test(v)) {
    return L(lang, 'आभा कार्ड क्रमांक १४ अंकी असावा', 'ABHA नंबर 14 अंकों का होना चाहिए', 'ABHA number must be 14 digits');
  }
  return '';
}

export function validateAge(value, lang = 'mr', { min = 0, max = 120, required = true } = {}) {
  const v = String(value ?? '').trim();
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d+$/.test(v)) {
    return L(lang, 'फक्त पूर्ण अंक टाका', 'केवल अंक दर्ज करें', 'Enter digits only');
  }
  const n = Number(v);
  if (n < min || n > max) {
    return L(
      lang,
      `वय ${min} ते ${max} दरम्यान असावे`,
      `उम्र ${min} से ${max} के बीच होनी चाहिए`,
      `Age must be between ${min} and ${max}`
    );
  }
  return '';
}

export function validateDecimal(value, lang = 'mr', { min = 0, max = 999, required = false } = {}) {
  const v = String(value ?? '').trim();
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d+(\.\d{1,2})?$/.test(v)) {
    return L(lang, 'वैध संख्या टाका (उदा. 11.2)', 'मान्य संख्या दर्ज करें', 'Enter valid number (e.g. 11.2)');
  }
  const n = Number(v);
  if (n < min || n > max) {
    return L(
      lang,
      `मूल्य ${min} ते ${max} दरम्यान असावे`,
      `मान ${min} से ${max} के बीच होना चाहिए`,
      `Value must be between ${min} and ${max}`
    );
  }
  return '';
}

export function validatePositiveInt(value, lang = 'mr', { min = 1, max = 100000, required = true } = {}) {
  const v = String(value ?? '').trim();
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d+$/.test(v)) {
    return L(lang, 'फक्त अंक टाका', 'केवल अंक दर्ज करें', 'Enter whole numbers only');
  }
  const n = Number(v);
  if (n < min || n > max) {
    return L(
      lang,
      `संख्या ${min} ते ${max} दरम्यान असावी`,
      `संख्या ${min} से ${max} के बीच होनी चाहिए`,
      `Must be between ${min} and ${max}`
    );
  }
  return '';
}

export function validateDate(value, lang = 'mr', { allowFuture = false, required = true } = {}) {
  const v = (value ?? '').trim();
  if (!v) return required ? tr('vRequired', lang) : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    return L(lang, 'वैध तारीख निवडा', 'मान्य तारीख चुनें', 'Select a valid date');
  }
  if (!allowFuture) {
    const today = new Date().toISOString().slice(0, 10);
    if (v > today) {
      return L(lang, 'भविष्यातील तारीख चालणार नाही', 'भविष्य की तारीख मान्य नहीं', 'Future date is not allowed');
    }
  }
  return '';
}

export function validateExpiryMonth(value, lang = 'mr') {
  const v = (value ?? '').trim();
  if (!v) return tr('vRequired', lang);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) {
    return L(lang, 'फॉर्मॅट: YYYY-MM (उदा. 2027-06)', 'फॉर्मेट: YYYY-MM (जैसे 2027-06)', 'Format: YYYY-MM (e.g. 2027-06)');
  }
  return '';
}

export function validatePassword(value, lang = 'mr') {
  const v = value ?? '';
  if (v.length < 6) return tr('vShortPass', lang);
  if (!/[a-zA-Z]/.test(v) || !/[0-9]/.test(v)) {
    return tr('vWeakPass', lang);
  }
  return '';
}

export function validateConfirmPassword(value, original, lang = 'mr') {
  if ((value ?? '') !== (original ?? '')) return tr('vPassMismatch', lang);
  return '';
}

export function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 0.35;
  if (password.length >= 8) score += 0.2;
  if (/[0-9]/.test(password)) score += 0.25;
  if (/[A-Z]/.test(password) || /[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 0.2;
  }
  return Math.min(1, score);
}
