// Automatic Government Scheme Eligibility Engine (by Age, Gender, Pregnancy & Child Status)

export function evaluateSchemeEligibility({
  name,
  age,
  gender,
  category, // 'pregnant' | 'lactating' | 'child' | 'senior' | 'general'
  dob,
  risk,
  lang = 'mr',
}) {
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const parsedAge = age !== undefined && age !== '' ? Number(age) : null;

  let childAgeYears = parsedAge;
  if (dob && childAgeYears === null) {
    const d = new Date(dob);
    if (!Number.isNaN(d.getTime())) {
      childAgeYears = Math.max(0, (Date.now() - d.getTime()) / (365.25 * 86400000));
    }
  }

  const matched = [];

  // 1. JSY — Pregnant women (18+ yrs)
  if (category === 'pregnant' && (parsedAge === null || parsedAge >= 18)) {
    matched.push({
      schemeId: 'jsy',
      schemeName: L('जननी सुरक्षा योजना (JSY)', 'जननी सुरक्षा योजना (JSY)', 'Janani Suraksha Yojana (JSY)'),
      reason: L(
        `गर्भवती महिला${parsedAge ? ` (वय ${parsedAge} वर्षे)` : ''} — संस्थात्मक प्रसूती मदत पात्र`,
        `गर्भवती महिला${parsedAge ? ` (उम्र ${parsedAge} वर्ष)` : ''} — संस्थागत प्रसव सहायता पात्र`,
        `Pregnant woman${parsedAge ? ` (Age ${parsedAge})` : ''} — eligible for institutional delivery benefit`
      ),
    });
  }

  // 2. PMMVY — Pregnant or Lactating mothers strictly >= 19 years
  if ((category === 'pregnant' || category === 'lactating') && (parsedAge === null || parsedAge >= 19)) {
    matched.push({
      schemeId: 'pmmvy',
      schemeName: L('प्रधानमंत्री मातृ वंदना योजना (PMMVY)', 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)', 'Pradhan Mantri Matru Vandana Yojana (PMMVY)'),
      reason: L(
        `वय ${parsedAge ?? '19+'} वर्षे (≥१९ वर्षे पात्रता पूर्ण) — ₹५,००० हप्ते पात्र`,
        `उम्र ${parsedAge ?? '19+'} वर्ष (≥19 वर्ष पात्रता पूर्ण) — ₹5,000 सहायता पात्र`,
        `Age ${parsedAge ?? '19+'} (meets ≥19 yrs rule) — eligible for ₹5,000 DBT`
      ),
    });
  }

  // 3. JSSK — Pregnant women OR Infant <= 1 year
  if (category === 'pregnant' || (category === 'child' && (childAgeYears === null || childAgeYears <= 1))) {
    matched.push({
      schemeId: 'jssk',
      schemeName: L('जननी शिशु सुरक्षा कार्यक्रम (JSSK)', 'जननी शिशु सुरक्षा कार्यक्रम (JSSK)', 'Janani Shishu Suraksha Karyakram (JSSK)'),
      reason: L(
        category === 'pregnant'
          ? 'गर्भवती महिला — मोफत प्रसूती, औषधे व तपासणी पात्र'
          : '१ वर्षाखालील नवजात शिशु — मोफत उपचार व लसीकरण पात्र',
        category === 'pregnant'
          ? 'गर्भवती महिला — मुफ्त प्रसव व दवाएं पात्र'
          : '1 वर्ष से कम शिशु — मुफ्त उपचार पात्र',
        category === 'pregnant'
          ? 'Pregnant woman — zero-expense delivery & diagnostics'
          : 'Infant ≤ 1 year — free newborn care & transport'
      ),
    });
  }

  // 4. RBSK / Child Health — Children 0–18 years
  if (category === 'child' || (childAgeYears !== null && childAgeYears <= 18)) {
    matched.push({
      schemeId: 'rbsk',
      schemeName: L('राष्ट्रीय बाल स्वास्थ्य कार्यक्रम (RBSK)', 'राष्ट्रीय बाल स्वास्थ्य कार्यक्रम (RBSK)', 'Rashtriya Bal Swasthya Karyakram (RBSK)'),
      reason: L(
        '०–१८ वर्षे बालक — मोफत आरोग्य तपासणी व संदर्भ सेवा पात्र',
        '0–18 वर्ष बालक — मुफ्त स्वास्थ्य जांच पात्र',
        'Child 0–18 yrs — eligible for free screening & referral'
      ),
    });
  }

  // 5. Ayushman Bharat (PM-JAY) — Senior Citizens >= 60 or High Risk
  if (category === 'senior' || (parsedAge !== null && parsedAge >= 60) || risk === 'High Risk') {
    matched.push({
      schemeId: 'ayushman',
      schemeName: L('आयुष्मान भारत (PM-JAY)', 'आयुष्मान भारत (PM-JAY)', 'Ayushman Bharat (PM-JAY)'),
      reason: L(
        parsedAge >= 60
          ? `ज्येष्ठ नागरिक (वय ${parsedAge} वर्षे) — ₹५ लाख आरोग्य विमा पात्र`
          : 'उच्च धोका प्रकरण — ₹५ लाख रुग्णालय विमा तपासणी पात्र',
        parsedAge >= 60
          ? `वरिष्ठ नागरिक (उम्र ${parsedAge}) — ₹5 लाख स्वास्थ्य बीमा पात्र`
          : 'उच्च जोखिम मामला — ₹5 लाख अस्पताल कवर जांच',
        parsedAge >= 60
          ? `Senior citizen (Age ${parsedAge}) — eligible for ₹5L health cover`
          : 'High-risk case — priority ₹5L tertiary care cover'
      ),
    });
  }

  return matched.map((m) => ({
    ...m,
    beneficiary: name,
    age: parsedAge,
    gender: gender || '-',
  }));
}
