import React, { createContext, useContext, useEffect, useState } from 'react';
import { tr as baseTr } from '../data/translations';
import {
  formatAgeFromDob,
  generateImmunizationSchedule,
  summarizeSchedule,
} from '../utils/immunizationSchedule';
import { evaluateSchemeEligibility } from '../utils/schemeEligibility';

const AppContext = createContext(null);

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function buildChildVaccineEntry({ id, childName, motherName, dob, village, phone, markPastAsGiven = false }) {
  const safeDob = dob || new Date().toISOString().slice(0, 10);
  const schedule = generateImmunizationSchedule(safeDob, markPastAsGiven);
  const summary = summarizeSchedule(schedule);
  return {
    id: id || `c-${Date.now()}`,
    childName,
    motherName: motherName || '-',
    dob: safeDob,
    age: formatAgeFromDob(safeDob, 'mr'),
    village: village || 'सेवाग्राम',
    phone: phone || '9876543210',
    schedule,
    ...summary,
  };
}

const INITIAL_VISITS = [];

const INITIAL_PREGNANT = [];

const INITIAL_VACCINES = [];

const INITIAL_MEDICINES = [];

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => loadLS('asha_lang_pref', 'mr'));
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [user, setUser] = useState(() => loadLS('asha_current_user', null));
  const [registeredUsers, setRegisteredUsers] = useState(() => loadLS('asha_registered_users', []));

  const [visits, setVisits] = useState(() => loadLS('asha_visits', INITIAL_VISITS));
  const [pregnantWomen, setPregnantWomen] = useState(() => loadLS('asha_pregnant', INITIAL_PREGNANT));
  const [vaccines, setVaccines] = useState(() => loadLS('asha_vaccines_v2', INITIAL_VACCINES));
  const [medicines, setMedicines] = useState(() => loadLS('asha_medicines', INITIAL_MEDICINES));
  const [childRecords, setChildRecords] = useState(() => loadLS('asha_children', []));
  const [familyPlanning, setFamilyPlanning] = useState(() => loadLS('asha_fp', []));
  const [beneficiaries, setBeneficiaries] = useState(() => loadLS('asha_beneficiaries', []));
  const [dailyReports, setDailyReports] = useState(() => loadLS('asha_daily_reports', { marriage: [], birth: [], death: [] }));
  const [enrolledSchemes, setEnrolledSchemes] = useState(() => loadLS('asha_schemes_enrolled', []));
  const [supervisorAlerts, setSupervisorAlerts] = useState(() => loadLS('asha_sup_alerts', []));
  const [ashaAlerts, setAshaAlerts] = useState(() => loadLS('asha_worker_alerts', []));
  const [documents, setDocuments] = useState(() => loadLS('asha_docs', []));
  const [registerEntries, setRegisterEntries] = useState(() => loadLS('asha_registers_v1', []));
  const [birthSpacingRecords, setBirthSpacingRecords] = useState(() => loadLS('asha_birth_spacing_v1', []));
  const [medicineDistributions, setMedicineDistributions] = useState(() => loadLS('asha_med_dist_v1', []));
  const [medicineUsageRecords, setMedicineUsageRecords] = useState(() => loadLS('asha_med_usage_v1', []));
  const [childBirth0To6m, setChildBirth0To6m] = useState(() => loadLS('asha_child_birth_0_6m_v1', []));
  const [child0To6y, setChild0To6y] = useState(() => loadLS('asha_child_0_6y_v1', []));
  const [childDeathRecords, setChildDeathRecords] = useState(() => loadLS('asha_child_death_v1', []));
  const [childMonthlySummary, setChildMonthlySummary] = useState(() => loadLS('asha_child_monthly_v1', []));
  const [eligibleCouples, setEligibleCouples] = useState(() => loadLS('asha_eligible_couples_v1', []));
  const [seniorCitizens, setSeniorCitizens] = useState(() => loadLS('asha_senior_citizens_v1', []));
  const [familySurveys, setFamilySurveys] = useState(() => loadLS('asha_family_surveys_v1', []));
  const [bplList, setBplList] = useState(() => loadLS('asha_bpl_list_v1', []));
  const [dashRoute, setDashRoute] = useState('dashboard');
  const [routeHistory, setRouteHistory] = useState([]);

  const navigateDash = (nextRoute) => {
    if (nextRoute === dashRoute) return;
    setRouteHistory((prev) => [...prev, dashRoute]);
    setDashRoute(nextRoute);
  };

  const goBackDash = () => {
    setRouteHistory((prev) => {
      if (prev.length === 0) {
        setDashRoute('dashboard');
        return prev;
      }
      const next = [...prev];
      const last = next.pop();
      setDashRoute(last || 'dashboard');
      return next;
    });
  };

  const resetDashNav = () => {
    setRouteHistory([]);
    setDashRoute('dashboard');
  };

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    const addBplRecord = ({ name, rationCardNo = '-', cardColor = 'पिवळे (BPL / Yellow)', aadhaar = '-', mobile = '-', address = '-', source = 'Manual' }) => {
    const cleanName = (name || '').trim();
    if (!cleanName) return;
    setBplList((prev) => {
      const exists = prev.some(
        (b) =>
          b.name.toLowerCase() === cleanName.toLowerCase() &&
          ((rationCardNo && rationCardNo !== '-' && b.rationCardNo === rationCardNo) ||
            (aadhaar && aadhaar !== '-' && b.aadhaar === aadhaar) ||
            b.address === address)
      );
      if (exists) return prev;
      return [
        {
          id: `bpl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          rationCardNo: rationCardNo || '-',
          cardColor,
          aadhaar: aadhaar || '-',
          mobile: mobile || '-',
          address: address || '-',
          source,
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });
  };

  return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => { localStorage.setItem('asha_lang_pref', JSON.stringify(lang)); }, [lang]);
  useEffect(() => { localStorage.setItem('asha_current_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('asha_registered_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);
  useEffect(() => { localStorage.setItem('asha_visits', JSON.stringify(visits)); }, [visits]);
  useEffect(() => { localStorage.setItem('asha_pregnant', JSON.stringify(pregnantWomen)); }, [pregnantWomen]);
  useEffect(() => { localStorage.setItem('asha_vaccines_v2', JSON.stringify(vaccines)); }, [vaccines]);
  useEffect(() => { localStorage.setItem('asha_medicines', JSON.stringify(medicines)); }, [medicines]);
  useEffect(() => { localStorage.setItem('asha_children', JSON.stringify(childRecords)); }, [childRecords]);
  useEffect(() => { localStorage.setItem('asha_fp', JSON.stringify(familyPlanning)); }, [familyPlanning]);
  useEffect(() => { localStorage.setItem('asha_beneficiaries', JSON.stringify(beneficiaries)); }, [beneficiaries]);
  useEffect(() => { localStorage.setItem('asha_daily_reports', JSON.stringify(dailyReports)); }, [dailyReports]);
  useEffect(() => { localStorage.setItem('asha_schemes_enrolled', JSON.stringify(enrolledSchemes)); }, [enrolledSchemes]);
  useEffect(() => { localStorage.setItem('asha_sup_alerts', JSON.stringify(supervisorAlerts)); }, [supervisorAlerts]);
  useEffect(() => { localStorage.setItem('asha_worker_alerts', JSON.stringify(ashaAlerts)); }, [ashaAlerts]);
  useEffect(() => { localStorage.setItem('asha_docs', JSON.stringify(documents)); }, [documents]);
  useEffect(() => { localStorage.setItem('asha_registers_v1', JSON.stringify(registerEntries)); }, [registerEntries]);
  useEffect(() => { localStorage.setItem('asha_birth_spacing_v1', JSON.stringify(birthSpacingRecords)); }, [birthSpacingRecords]);
  useEffect(() => { localStorage.setItem('asha_med_dist_v1', JSON.stringify(medicineDistributions)); }, [medicineDistributions]);
  useEffect(() => { localStorage.setItem('asha_med_usage_v1', JSON.stringify(medicineUsageRecords)); }, [medicineUsageRecords]);
  useEffect(() => { localStorage.setItem('asha_child_birth_0_6m_v1', JSON.stringify(childBirth0To6m)); }, [childBirth0To6m]);
  useEffect(() => { localStorage.setItem('asha_child_0_6y_v1', JSON.stringify(child0To6y)); }, [child0To6y]);
  useEffect(() => { localStorage.setItem('asha_child_death_v1', JSON.stringify(childDeathRecords)); }, [childDeathRecords]);
  useEffect(() => { localStorage.setItem('asha_child_monthly_v1', JSON.stringify(childMonthlySummary)); }, [childMonthlySummary]);
  useEffect(() => { localStorage.setItem('asha_eligible_couples_v1', JSON.stringify(eligibleCouples)); }, [eligibleCouples]);
  useEffect(() => { localStorage.setItem('asha_senior_citizens_v1', JSON.stringify(seniorCitizens)); }, [seniorCitizens]);
  useEffect(() => { localStorage.setItem('asha_family_surveys_v1', JSON.stringify(familySurveys)); }, [familySurveys]);
  useEffect(() => { localStorage.setItem('asha_bpl_list_v1', JSON.stringify(bplList)); }, [bplList]);

  const t = (key) => baseTr(key, lang);

  const registerUser = (newUser) => {
    setRegisteredUsers((prev) => [newUser, ...prev.filter((u) => u.id !== newUser.id)]);
  };

  // Automatically generates and tracks the required NHM vaccination schedule whenever a born child is added
  const registerBornChild = ({ childName, motherName, dob, village, phone }) => {
    const cleanName = (childName || '').trim();
    if (!cleanName) return null;
    const entry = buildChildVaccineEntry({
      childName: cleanName,
      motherName,
      dob,
      village,
      phone,
      markPastAsGiven: false,
    });
    setVaccines((prev) => {
      const exists = prev.some(
        (c) =>
          c.childName.toLowerCase() === cleanName.toLowerCase() &&
          c.dob === entry.dob
      );
      return exists ? prev : [entry, ...prev];
    });
    return entry;
  };

  const toggleVaccineDose = (childId, milestoneId, proof = null) => {
    const today = new Date().toISOString().slice(0, 10);
    setVaccines((prev) =>
      prev.map((child) => {
        if (child.id !== childId) return child;
        const nextSchedule = (child.schedule || []).map((m) => {
          if (m.id !== milestoneId) return m;
          const nextGiven = !m.given;
          return {
            ...m,
            given: nextGiven,
            givenDate: nextGiven ? today : null,
            proof: nextGiven ? proof || m.proof || null : null,
          };
        });
        return {
          ...child,
          schedule: nextSchedule,
          ...summarizeSchedule(nextSchedule),
        };
      })
    );
  };

  const evaluateAndEnrollSchemes = (record) => {
    const matches = evaluateSchemeEligibility({ ...record, lang });
    if (matches.length === 0) return [];
    const today = new Date().toLocaleDateString();
    setEnrolledSchemes((prev) => {
      const additions = matches
        .filter(
          (m) =>
            !prev.some(
              (existing) =>
                existing.schemeId === m.schemeId &&
                existing.beneficiary.toLowerCase() === (m.beneficiary || '').toLowerCase()
            )
        )
        .map((m, idx) => ({
          id: `auto-${m.schemeId}-${Date.now()}-${idx}`,
          schemeId: m.schemeId,
          schemeName: m.schemeName,
          beneficiary: m.beneficiary,
          mobile: record.mobile || '-',
          reason: m.reason,
          autoMatched: true,
          date: today,
        }));
      return [...additions, ...prev];
    });
    return matches;
  };

  const addBplRecord = ({ name, rationCardNo = '-', cardColor = 'पिवळे (BPL / Yellow)', aadhaar = '-', mobile = '-', address = '-', source = 'Manual' }) => {
    const cleanName = (name || '').trim();
    if (!cleanName) return;
    setBplList((prev) => {
      const exists = prev.some(
        (b) =>
          b.name.toLowerCase() === cleanName.toLowerCase() &&
          ((rationCardNo && rationCardNo !== '-' && b.rationCardNo === rationCardNo) ||
            (aadhaar && aadhaar !== '-' && b.aadhaar === aadhaar) ||
            b.address === address)
      );
      if (exists) return prev;
      return [
        {
          id: `bpl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          rationCardNo: rationCardNo || '-',
          cardColor,
          aadhaar: aadhaar || '-',
          mobile: mobile || '-',
          address: address || '-',
          source,
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });
  };

  return (
    <AppContext.Provider
      value={{
        lang, setLang, t, online,
        user, setUser, registeredUsers, registerUser,
        visits, setVisits,
        pregnantWomen, setPregnantWomen,
        vaccines, setVaccines, registerBornChild, toggleVaccineDose,
        medicines, setMedicines,
        childRecords, setChildRecords,
        familyPlanning, setFamilyPlanning,
        evaluateAndEnrollSchemes,
        beneficiaries, setBeneficiaries,
        dailyReports, setDailyReports,
        enrolledSchemes, setEnrolledSchemes,
        supervisorAlerts, setSupervisorAlerts,
        ashaAlerts, setAshaAlerts,
        documents, setDocuments,
        registerEntries, setRegisterEntries,
        birthSpacingRecords, setBirthSpacingRecords,
        medicineDistributions, setMedicineDistributions,
        medicineUsageRecords, setMedicineUsageRecords,
        childBirth0To6m, setChildBirth0To6m,
        child0To6y, setChild0To6y,
        childDeathRecords, setChildDeathRecords,
        childMonthlySummary, setChildMonthlySummary,
        eligibleCouples, setEligibleCouples,
        seniorCitizens, setSeniorCitizens,
        familySurveys, setFamilySurveys,
        bplList, setBplList, addBplRecord,
        dashRoute, routeHistory, navigateDash, goBackDash, resetDashNav,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
