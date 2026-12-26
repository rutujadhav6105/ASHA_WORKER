import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Pill,
  Plus,
  Printer,
  Trash2,
  User,
  Wallet,
  X,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import DatePickerField from '../components/DatePickerField';
import FieldLabel from '../components/FieldLabel';
import SearchFilterBar from '../components/SearchFilterBar';
import ShareAnmChoButton from '../components/ShareAnmChoButton';
import VoiceInput from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import {
  validateAge,
  validateDate,
  validateExpiryMonth,
  validateName,
  validatePositiveInt,
  validateRequiredText,
} from '../utils/validators';

const STOCK_MONTHS = [
  { id: 'Apr', mr: 'एप्रिल', hi: 'अप्रैल', en: 'April' },
  { id: 'May', mr: 'मे', hi: 'मई', en: 'May' },
  { id: 'Jun', mr: 'जून', hi: 'जून', en: 'June' },
  { id: 'Jul', mr: 'जुलै', hi: 'जुलाई', en: 'July' },
  { id: 'Aug', mr: 'ऑगस्ट', hi: 'अगस्त', en: 'August' },
  { id: 'Sep', mr: 'सप्टेंबर', hi: 'सितंबर', en: 'September' },
  { id: 'Oct', mr: 'ऑक्टोबर', hi: 'अक्टूबर', en: 'October' },
  { id: 'Nov', mr: 'नोव्हेंबर', hi: 'नवंबर', en: 'November' },
  { id: 'Dec', mr: 'डिसेंबर', hi: 'दिसंबर', en: 'December' },
  { id: 'Jan', mr: 'जानेवारी', hi: 'जनवरी', en: 'January' },
  { id: 'Feb', mr: 'फेब्रुवारी', hi: 'फ़रवरी', en: 'February' },
  { id: 'Mar', mr: 'मार्च', hi: 'मार्च', en: 'March' },
];

const REGISTER_MEDICINES = [
  { id: 'paracetamol', mr: 'टॅब. पॅरासिटामॉल (Tab. Paracetamol)', hi: 'टैब. पेरासिटामोल (Tab. Paracetamol)', en: 'Tab. Paracetamol' },
  { id: 'ors', mr: 'ORS पॅकेट्स (50)', hi: 'ORS पैकेट (50)', en: 'ORS Packets (50)' },
  { id: 'dicyclomine', mr: 'टॅब. डायसायक्लोमाइन (Tab. Dicyclomine)', hi: 'टैब. डाइसाइक्लोमाइन (Tab. Dicyclomine)', en: 'Tab. Dicyclomine' },
  { id: 'providine', mr: 'प्रोव्हिडीन (Providine)', hi: 'प्रोविडीन (Providine)', en: 'Providine' },
  { id: 'cotton', mr: 'कापूस रोल (Cotton)', hi: 'कॉटन (Cotton)', en: 'Cotton' },
  { id: 'bandages', mr: 'बँडेज 7.5 cm (Bandages)', hi: 'बैंडेज 7.5 cm (Bandages)', en: 'Bandages 7.5 cm' },
  { id: 'zinc', mr: 'झिंक गोळ्या (Zinc)', hi: 'जिंक (Zinc)', en: 'Zinc' },
  { id: 'op', mr: 'OP (गर्भनिरोधक गोळ्या)', hi: 'OP (गर्भनिरोधक गोलियां)', en: 'OP (Oral Pills)' },
  { id: 'cc', mr: 'CC (निरोध)', hi: 'CC (कंडोम)', en: 'CC (Condoms)' },
  { id: 'custom', mr: 'इतर औषध (नाव लिहा)', hi: 'अन्य दवा (नाम लिखें)', en: 'Other Medicine (Custom)' },
];

const KIT_MEDICINES = [
  { key: 'paracetamol', label: 'Tab. Paracetamol 500 mg' },
  { key: 'furazolidine', label: 'Tab. Furazolidine 100 mg' },
  { key: 'gentianViolet', label: 'Gentian Violet 1% w/v' },
  { key: 'ors', label: 'ORS' },
  { key: 'dicyclomine', label: 'Tab. Dicyclomine (500)' },
  { key: 'cotton', label: 'Cotton Absorbent Roll' },
  { key: 'bandages', label: 'Bandages 7.5cm x 4m' },
  { key: 'zinc', label: 'Zinc' },
];

export function MedicineStockPage() {
  const {
    lang,
    t,
    medicines,
    setMedicines,
    medicineDistributions,
    setMedicineDistributions,
    medicineUsageRecords,
    setMedicineUsageRecords,
  } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const [mainTab, setMainTab] = useState('stock'); // 'stock' | 'distribution' | 'usage'

  // ── Stock state (Progressive Monthly Stock Register) ──
  const [openAdd, setOpenAdd] = useState(false);
  const [query, setQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('All');
  const [stockMonth, setStockMonth] = useState('Dec');
  const [stockYear, setStockYear] = useState('2026-27');
  const [selectedMedId, setSelectedMedId] = useState('paracetamol');
  const [name, setName] = useState('');
  const [receivedQty, setReceivedQty] = useState('');
  const [distributedQty, setDistributedQty] = useState('0');
  const [batch, setBatch] = useState('');
  const [expiry, setExpiry] = useState('2027-06');
  const [stockAnm, setStockAnm] = useState('प्रलंबित');
  const [touched, setTouched] = useState({});

  // ── Distribution Register state ──
  const [openDist, setOpenDist] = useState(false);
  const [distQuery, setDistQuery] = useState('');
  const [distFilter, setDistFilter] = useState('All');
  const [distMonth, setDistMonth] = useState('Dec');
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('स्त्री');
  const [treatmentDate, setTreatmentDate] = useState(new Date().toISOString().slice(0, 10));
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [anmSigned, setAnmSigned] = useState('प्रलंबित');
  const [selectedKitMed, setSelectedKitMed] = useState(KIT_MEDICINES[0].key);
  const [selectedKitQty, setSelectedKitQty] = useState('');
  const [distTouched, setDistTouched] = useState({});

  // ── Annual Medicine Usage Register state (Pages 183–184) ──
  const [openUsage, setOpenUsage] = useState(false);
  const [usageQuery, setUsageQuery] = useState('');
  const [usageFilter, setUsageFilter] = useState('All');
  const [usageMedName, setUsageMedName] = useState('');
  const [usageReceived, setUsageReceived] = useState('');
  const [usageExpiry, setUsageExpiry] = useState('');
  const [usageSelectedMonth, setUsageSelectedMonth] = useState('Apr');
  const [usageMonthQty, setUsageMonthQty] = useState('');
  const [usageAnm, setUsageAnm] = useState('प्रलंबित');
  const [usageTouched, setUsageTouched] = useState({});

  const existingUsageMatch = medicineUsageRecords.find(
    (r) =>
      r.medName.toLowerCase() === usageMedName.trim().toLowerCase() &&
      (!usageExpiry || r.expiryDate === usageExpiry)
  );
  const effectiveReceived = parseInt(usageReceived, 10) || existingUsageMatch?.received || 0;
  const monthUsedNum = parseInt(usageMonthQty, 10) || 0;
  const previewMonths = {
    ...(existingUsageMatch?.months || {}),
    ...(monthUsedNum > 0 ? { [usageSelectedMonth]: monthUsedNum } : {}),
  };
  const totalUsedAnnual = STOCK_MONTHS.reduce(
    (sum, m) => sum + (parseInt(previewMonths[m.id], 10) || 0),
    0
  );
  const usageBalance = Math.max(0, effectiveReceived - totalUsedAnnual);

  const usageErrors = {
    usageMedName: usageTouched.usageMedName ? validateRequiredText(usageMedName, lang, 2) : '',
    usageReceived: usageTouched.usageReceived
      ? validatePositiveInt(usageReceived, lang, { min: 1, max: 100000 })
      : '',
    usageExpiry: usageTouched.usageExpiry
      ? validateDate(usageExpiry, lang, { allowFuture: true, required: true })
      : '',
    usageMonthQty: usageTouched.usageMonthQty
      ? validatePositiveInt(usageMonthQty, lang, { min: 0, max: 100000 })
      : '',
    usageExceed:
      (usageTouched.usageReceived || usageTouched.usageMonthQty) && totalUsedAnnual > effectiveReceived
        ? L(
            'एकूण वापर मिळालेल्या औषधांपेक्षा जास्त नसावा',
            'कुल उपयोग प्राप्त दवाओं से अधिक नहीं हो सकता',
            'Total used cannot exceed total received'
          )
        : '',
  };

  const handleAddUsage = (e) => {
    e.preventDefault();
    setUsageTouched({
      usageMedName: true,
      usageReceived: true,
      usageExpiry: true,
      usageMonthQty: true,
    });
    if (
      validateRequiredText(usageMedName, lang, 2) ||
      validatePositiveInt(usageReceived, lang, { min: 1, max: 100000 }) ||
      validateDate(usageExpiry, lang, { allowFuture: true, required: true }) ||
      validatePositiveInt(usageMonthQty, lang, { min: 0, max: 100000 }) ||
      totalUsedAnnual > effectiveReceived
    ) {
      return;
    }

    setMedicineUsageRecords((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.medName.toLowerCase() === usageMedName.trim().toLowerCase() &&
          r.expiryDate === usageExpiry
      );
      if (idx >= 0) {
        const updated = [...prev];
        const target = updated[idx];
        const nextMonths = { ...(target.months || {}) };
        if (monthUsedNum > 0) nextMonths[usageSelectedMonth] = monthUsedNum;
        else delete nextMonths[usageSelectedMonth];
        const nextTotal = STOCK_MONTHS.reduce(
          (sum, m) => sum + (parseInt(nextMonths[m.id], 10) || 0),
          0
        );
        updated[idx] = {
          ...target,
          received: effectiveReceived,
          months: nextMonths,
          totalUsed: nextTotal,
          balance: Math.max(0, effectiveReceived - nextTotal),
          anmSigned: usageAnm,
        };
        return updated;
      }

      const nextMonths = monthUsedNum > 0 ? { [usageSelectedMonth]: monthUsedNum } : {};
      return [
        ...prev,
        {
          id: `use-${Date.now()}`,
          medName: usageMedName.trim(),
          received: effectiveReceived,
          expiryDate: usageExpiry,
          months: nextMonths,
          totalUsed: monthUsedNum,
          balance: Math.max(0, effectiveReceived - monthUsedNum),
          anmSigned: usageAnm,
        },
      ];
    });

    closeUsageModal();
  };

  const closeUsageModal = () => {
    setUsageMedName('');
    setUsageReceived('');
    setUsageExpiry('');
    setUsageMonthQty('');
    setUsageTouched({});
    setOpenUsage(false);
  };

  const filteredUsage = useMemo(() => {
    const q = usageQuery.trim().toLowerCase();
    return medicineUsageRecords.filter((u) => {
      if (usageFilter !== 'All' && u.anmSigned !== usageFilter) return false;
      if (!q) return true;
      return u.medName.toLowerCase().includes(q) || u.expiryDate.includes(q);
    });
  }, [medicineUsageRecords, usageFilter, usageQuery]);

  const getMonthLabel = (id) => {
    const m = STOCK_MONTHS.find((x) => x.id === id);
    return m ? (m[lang] || m.mr) : id || '-';
  };

  const getActiveMonthsText = (monthsObj) => {
    const active = STOCK_MONTHS.filter((m) => (monthsObj?.[m.id] || 0) > 0).map((m) => m[lang] || m.mr);
    return active.length > 0 ? active.join(', ') : '-';
  };

  const recNum = parseInt(receivedQty, 10) || 0;
  const distNum = parseInt(distributedQty, 10) || 0;
  const balanceNum = Math.max(0, recNum - distNum);

  const errors = {
    name: selectedMedId === 'custom' && touched.name ? validateRequiredText(name, lang, 2) : '',
    receivedQty: touched.receivedQty
      ? validatePositiveInt(receivedQty, lang, { min: 1, max: 100000 })
      : '',
    distributedQty:
      touched.distributedQty && distributedQty !== ''
        ? validatePositiveInt(distributedQty, lang, { min: 0, max: 100000 }) ||
          (distNum > recNum
            ? L(
                'वाटप संख्या प्राप्त संख्येपेक्षा जास्त नसावी',
                'वितरण संख्या प्राप्त संख्या से अधिक नहीं हो सकती',
                'Distributed cannot exceed received'
              )
            : '')
        : '',
    batch: touched.batch ? validateRequiredText(batch, lang, 2) : '',
    expiry: touched.expiry ? validateExpiryMonth(expiry, lang) : '',
  };

  const distErrors = {
    patientName: distTouched.patientName ? validateName(patientName, lang) : '',
    age: distTouched.age ? validateAge(age, lang, { min: 0, max: 120, required: true }) : '',
    treatmentDate: distTouched.treatmentDate
      ? validateDate(treatmentDate, lang, { allowFuture: false, required: true })
      : '',
    symptoms: distTouched.symptoms ? validateRequiredText(symptoms, lang, 2) : '',
    diagnosis: distTouched.diagnosis ? validateRequiredText(diagnosis, lang, 2) : '',
    kit: distTouched.kit
      ? validatePositiveInt(selectedKitQty, lang, { min: 1, max: 1000 })
      : '',
  };

  const computeStatus = (n) => (n <= 0 ? 'Out of Stock' : n < 25 ? 'Low Stock' : 'In Stock');
  const statusLabel = (s) => (s === 'In Stock' ? t('inStock') : s === 'Low Stock' ? t('lowStock') : t('outOfStock'));

  const adjustQty = (id, delta) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextQty = Math.max(0, m.qty + delta);
        return { ...m, qty: nextQty, status: computeStatus(nextQty) };
      })
    );
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      receivedQty: true,
      distributedQty: true,
      batch: true,
      expiry: true,
    });
    const customErr = selectedMedId === 'custom' ? validateRequiredText(name, lang, 2) : '';
    const recErr = validatePositiveInt(receivedQty, lang, { min: 1, max: 100000 });
    const distErr =
      distributedQty !== ''
        ? validatePositiveInt(distributedQty, lang, { min: 0, max: 100000 }) ||
          (distNum > recNum ? 'exceeds' : '')
        : '';
    if (
      customErr ||
      recErr ||
      distErr ||
      validateRequiredText(batch, lang, 2) ||
      validateExpiryMonth(expiry, lang)
    ) {
      return;
    }

    const medObj = REGISTER_MEDICINES.find((m) => m.id === selectedMedId);
    const finalName =
      selectedMedId === 'custom'
        ? name.trim()
        : medObj?.[lang] || medObj?.mr || 'Medicine';
    const monthObj = STOCK_MONTHS.find((m) => m.id === stockMonth);
    const monthLabel = monthObj?.[lang] || monthObj?.mr || stockMonth;

    setMedicines((prev) => [
      {
        id: `m-${Date.now()}`,
        name: finalName,
        month: `${monthLabel} (${stockYear})`,
        received: recNum,
        distributed: distNum,
        qty: balanceNum,
        unit: L('नग', 'नग', 'Units'),
        batch: batch.trim().toUpperCase(),
        expiry: expiry.trim(),
        anmSigned: stockAnm,
        status: computeStatus(balanceNum),
      },
      ...prev,
    ]);
    closeAddModal();
  };

  const closeAddModal = () => {
    setName(''); setReceivedQty(''); setDistributedQty('0'); setBatch(''); setExpiry('2027-06');
    setTouched({});
    setOpenAdd(false);
  };

  const handleAddDistribution = (e) => {
    e.preventDefault();
    setDistTouched({
      patientName: true,
      age: true,
      treatmentDate: true,
      symptoms: true,
      diagnosis: true,
      kit: true,
    });
    if (
      validateName(patientName, lang) ||
      validateAge(age, lang, { min: 0, max: 120, required: true }) ||
      validateDate(treatmentDate, lang, { allowFuture: false, required: true }) ||
      validateRequiredText(symptoms, lang, 2) ||
      validateRequiredText(diagnosis, lang, 2) ||
      validatePositiveInt(selectedKitQty, lang, { min: 1, max: 1000 })
    ) {
      return;
    }

    const qtyVal = parseInt(selectedKitQty, 10);
    setMedicineDistributions((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.patientName.toLowerCase() === patientName.trim().toLowerCase() &&
          r.treatmentDate === treatmentDate
      );
      if (idx >= 0) {
        const updated = [...prev];
        const target = updated[idx];
        updated[idx] = {
          ...target,
          month: distMonth,
          symptoms: symptoms.trim(),
          diagnosis: diagnosis.trim(),
          kit: { ...(target.kit || {}), [selectedKitMed]: qtyVal },
          anmSigned,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `dist-${Date.now()}`,
          month: distMonth,
          patientName: patientName.trim(),
          age: age.trim(),
          gender,
          treatmentDate,
          symptoms: symptoms.trim(),
          diagnosis: diagnosis.trim(),
          kit: { [selectedKitMed]: qtyVal },
          anmSigned,
        },
      ];
    });

    closeDistModal();
  };

  const closeDistModal = () => {
    setPatientName('');
    setAge('');
    setSymptoms('');
    setDiagnosis('');
    setSelectedKitQty('');
    setDistTouched({});
    setOpenDist(false);
  };

  const filteredDist = useMemo(() => {
    const q = distQuery.trim().toLowerCase();
    return medicineDistributions.filter((d) => {
      if (distFilter !== 'All' && d.anmSigned !== distFilter) return false;
      if (!q) return true;
      return (
        d.patientName.toLowerCase().includes(q) ||
        d.symptoms.toLowerCase().includes(q) ||
        d.diagnosis.toLowerCase().includes(q) ||
        d.treatmentDate.includes(q) ||
        getMonthLabel(d.month).toLowerCase().includes(q)
      );
    });
  }, [medicineDistributions, distFilter, distQuery]);

  const getDistMedsText = (kit) => {
    const items = KIT_MEDICINES.filter((m) => (kit?.[m.key] || 0) > 0).map((m) => m.label);
    return items.length > 0 ? items.join(', ') : '-';
  };

  const getDistQtyText = (kit) => {
    const items = KIT_MEDICINES.filter((m) => (kit?.[m.key] || 0) > 0).map((m) => kit[m.key]);
    return items.length > 0 ? items.join(', ') : '-';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Pill size={20} color="#FF6B2B" /> {t('navMedicine')}
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <ShareAnmChoButton
            title={t('navMedicine')}
            accentColor="#FF6B2B"
            summaryText={
              mainTab === 'stock'
                ? medicines.map((m, i) => `${i + 1}. ${m.name}: ${m.qty} ${m.unit} (${m.status})`).join('\n')
                : mainTab === 'distribution'
                ? filteredDist.map((r, i) => `${i + 1}. ${r.patientName} (${getMonthLabel(r.month)}): ${getDistMedsText(r.kit)}`).join('\n')
                : filteredUsage.map((r, i) => `${i + 1}. ${r.medName}: Used ${r.totalUsed}, Bal ${r.balance}`).join('\n')
            }
          />
          {mainTab !== 'stock' && (
            <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
              <Printer size={15} /> {t('print')}
            </button>
          )}
          <button
            type="button"
            className="nav-pill-btn"
            style={{ background: '#FF6B2B', color: '#fff', borderColor: '#FF6B2B' }}
            onClick={() =>
              mainTab === 'stock'
                ? setOpenAdd(true)
                : mainTab === 'distribution'
                ? setOpenDist(true)
                : setOpenUsage(true)
            }
          >
            <Plus size={16} />{' '}
            {mainTab === 'stock'
              ? t('addStock')
              : mainTab === 'distribution'
              ? L('औषध वितरण नोंद', 'दवा वितरण जोड़ें', 'Add Distribution')
              : L('औषध वापर नोंद', 'दवा उपयोग जोड़ें', 'Add Usage')}
          </button>
        </div>
      </div>

      <BackButton />

      {/* Main Switcher: Stock vs Distributed Medicine Register */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: mainTab === 'stock' ? '#FF6B2B' : '#fff',
            color: mainTab === 'stock' ? '#fff' : 'var(--text)',
            borderColor: mainTab === 'stock' ? '#FF6B2B' : 'var(--border)',
          }}
          onClick={() => setMainTab('stock')}
        >
          <Pill size={14} /> {t('navMedicine')} ({medicines.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: mainTab === 'distribution' ? '#FF6B2B' : '#fff',
            color: mainTab === 'distribution' ? '#fff' : 'var(--text)',
            borderColor: mainTab === 'distribution' ? '#FF6B2B' : 'var(--border)',
          }}
          onClick={() => setMainTab('distribution')}
        >
          <ClipboardList size={14} />{' '}
          {L('औषध संच वितरण नोंदवही', 'दवा किट वितरण रजिस्टर', 'Distributed Medicine Register')} ({medicineDistributions.length})
        </button>
        <button
          type="button"
          className="nav-pill-btn"
          style={{
            background: mainTab === 'usage' ? '#FF6B2B' : '#fff',
            color: mainTab === 'usage' ? '#fff' : 'var(--text)',
            borderColor: mainTab === 'usage' ? '#FF6B2B' : 'var(--border)',
          }}
          onClick={() => setMainTab('usage')}
        >
          <ClipboardList size={14} />{' '}
          {L('औषध वापराबाबत माहिती', 'दवा उपयोग रजिस्टर', 'Medicine Usage Register')} ({medicineUsageRecords.length})
        </button>
      </div>

      {mainTab === 'stock' ? (
        <>
          <SearchFilterBar
            query={query}
            onQueryChange={setQuery}
            placeholder={L('औषधाचे नाव किंवा बॅच क्र. शोधा...', 'दवा का नाम या बैच खोजें...', 'Search medicine name or batch...')}
            activeFilter={stockFilter}
            onFilterChange={setStockFilter}
            accentColor="#FF6B2B"
            filters={[
              { id: 'All', label: t('all') },
              { id: 'In Stock', label: t('inStock') },
              { id: 'Low Stock', label: t('lowStock') },
              { id: 'Out of Stock', label: t('outOfStock') },
            ]}
          />

          <div className="stack-12">
            {medicines
              .filter((m) => {
                const matchF = stockFilter === 'All' || m.status === stockFilter;
                const q = query.trim().toLowerCase();
                const matchQ =
                  !q || m.name.toLowerCase().includes(q) || m.batch.toLowerCase().includes(q);
                return matchF && matchQ;
              })
              .map((m) => {
                const color = m.status === 'In Stock' ? '#0D7A45' : m.status === 'Low Stock' ? '#E65100' : '#C62828';
                const bg = m.status === 'In Stock' ? '#E8F8F0' : m.status === 'Low Stock' ? '#FFF3E0' : '#FFEBEE';
                return (
                  <div key={m.id} className="form-card" style={{ padding: 15 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 14.5, fontWeight: 800 }}>{m.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          {m.month ? `${m.month} • ` : ''}
                          {L('बॅच', 'बैच', 'Batch')}: {m.batch} • {L('मुदत', 'समाप्ति', 'Exp')}: {m.expiry}
                        </div>
                        {(m.received !== undefined || m.distributed !== undefined) && (
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6, fontSize: 11.5, fontWeight: 700 }}>
                            <span style={{ color: '#1565C0' }}>{L('प्राप्त', 'प्राप्त', 'Received')}: {m.received ?? m.qty}</span>
                            <span style={{ color: '#FF6B2B' }}>{L('वाटप', 'वितरित', 'Distributed')}: {m.distributed ?? 0}</span>
                            <span style={{ color: '#0D7A45' }}>{L('शिल्लक', 'शेष', 'Balance')}: {m.qty}</span>
                            {m.anmSigned && <span style={{ color: 'var(--muted)' }}>• ANM: {m.anmSigned}</span>}
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: bg, color }}>
                        {statusLabel(m.status)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                      <strong style={{ fontSize: 15 }}>{m.qty} {m.unit}</strong>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" className="nav-pill-btn" onClick={() => adjustQty(m.id, -5)}>-5</button>
                        <button type="button" className="nav-pill-btn" onClick={() => adjustQty(m.id, 10)}>+10</button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      ) : mainTab === 'distribution' ? (
        <>
          <SearchFilterBar
            query={distQuery}
            onQueryChange={setDistQuery}
            placeholder={L('रुग्णाचे नाव, लक्षणे, निदान किंवा तारीख शोधा...', 'मरीज़ का नाम, लक्षण या निदान खोजें...', 'Search patient, symptoms, diagnosis, date...')}
            activeFilter={distFilter}
            onFilterChange={setDistFilter}
            accentColor="#FF6B2B"
            filters={[]}
          />

          {/* Mobile Card View */}
          <div className="mobile-card-list">
            {filteredDist.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('अद्याप औषध वितरणाची नोंद नाही.', 'अभी कोई दवा वितरण रिकॉर्ड नहीं है।', 'No medicine distribution records yet.')}
              </div>
            ) : (
              filteredDist.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #FF6B2B' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>अ.क्र. {idx + 1} • {r.treatmentDate}</span>
                        <span style={{ padding: '1px 7px', borderRadius: 999, background: '#FFF0EA', color: '#E05520' }}>
                          {getMonthLabel(r.month)}
                        </span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>
                        {r.patientName} ({r.age} {L('वर्षे', 'वर्ष', 'yrs')}, {r.gender})
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMedicineDistributions((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                    <div><strong>{L('लक्षणे', 'लक्षण', 'Symptoms')}:</strong> {r.symptoms}</div>
                    <div><strong>{L('निदान', 'निदान', 'Diagnosis')}:</strong> {r.diagnosis}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {KIT_MEDICINES.filter((m) => r.kit?.[m.key] > 0).map((m) => (
                      <span key={m.key} style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: '#FFF0EA', color: '#E05520' }}>
                        {m.label}: {r.kit[m.key]}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Official Register Table (Pages 131–132 Format) */}
          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>{L('अ.क्र.', 'क्र.सं.', 'Sr. No.')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('रुग्णाचे नांव', 'मरीज़ का नाम', 'Patient Name')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('वय', 'उम्र', 'Age')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('लिंग', 'लिंग', 'Gender')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('उपचार तारीख', 'उपचार तिथि', 'Treatment Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('लक्षणे', 'लक्षण', 'Symptoms')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('निदान', 'निदान', 'Diagnosis')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('औषधाचे नांव', 'दवा का नाम', 'Medicine Name')}</th>
                  <th style={{ padding: '10px 8px', textAlign: 'center' }}>{L('प्रमाण', 'मात्रा', 'Qty')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filteredDist.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('अद्याप औषध वितरणाची नोंद नाही.', 'अभी कोई दवा वितरण रिकॉर्ड नहीं है।', 'No medicine distribution records yet.')}
                    </td>
                  </tr>
                ) : (
                  filteredDist.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#E05520' }}>{getMonthLabel(r.month)}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.patientName}</td>
                      <td style={{ padding: '10px 8px' }}>{r.age}</td>
                      <td style={{ padding: '10px 8px' }}>{r.gender}</td>
                      <td style={{ padding: '10px 8px' }}>{r.treatmentDate}</td>
                      <td style={{ padding: '10px 8px' }}>{r.symptoms}</td>
                      <td style={{ padding: '10px 8px' }}>{r.diagnosis}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 600, color: '#E05520' }}>{getDistMedsText(r.kit)}</td>
                      <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 700, color: '#E05520' }}>{getDistQtyText(r.kit)}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button
                          type="button"
                          onClick={() => setMedicineDistributions((prev) => prev.filter((x) => x.id !== r.id))}
                          style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <SearchFilterBar
            query={usageQuery}
            onQueryChange={setUsageQuery}
            placeholder={L('औषधाचे नाव किंवा मुदत तारीख शोधा...', 'दवा का नाम या समाप्ति तिथि खोजें...', 'Search medicine name or expiry date...')}
            activeFilter={usageFilter}
            onFilterChange={setUsageFilter}
            accentColor="#FF6B2B"
            filters={[]}
          />

          {/* Mobile Card View */}
          <div className="mobile-card-list">
            {filteredUsage.length === 0 ? (
              <div className="form-card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                {L('अद्याप औषध वापराची नोंद नाही.', 'अभी कोई दवा उपयोग रिकॉर्ड नहीं है।', 'No medicine usage records yet.')}
              </div>
            ) : (
              filteredUsage.map((r, idx) => (
                <div key={r.id} className="form-card" style={{ padding: 14, borderLeft: '4px solid #FF6B2B' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>अ.क्र. {idx + 1} • {L('मुदत', 'समाप्ति', 'Exp')}: {r.expiryDate}</span>
                        <span style={{ padding: '1px 7px', borderRadius: 999, background: '#FFF0EA', color: '#E05520' }}>
                          {getActiveMonthsText(r.months)}
                        </span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{r.medName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMedicineUsageRecords((prev) => prev.filter((x) => x.id !== r.id))}
                      style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6, fontSize: 12, fontWeight: 700 }}>
                    <span style={{ color: '#1565C0' }}>{L('मिळालेली', 'प्राप्त', 'Received')}: {r.received}</span>
                    <span style={{ color: '#FF6B2B' }}>{L('वापरलेली', 'उपयोग', 'Used')}: {r.totalUsed}</span>
                    <span style={{ color: '#0D7A45' }}>{L('शिल्लक', 'शेष', 'Balance')}: {r.balance}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                    {STOCK_MONTHS.filter((m) => r.months?.[m.id] > 0).map((m) => (
                      <span key={m.id} style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#FFF0EA', color: '#E05520' }}>
                        {m[lang] || m.mr}: {r.months[m.id]}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Official Register Table (Pages 183–184) */}
          <div className="form-card desktop-table-wrap" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760, fontSize: 11.5 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px' }}>अ.क्र.</th>
                  <th style={{ padding: '10px 8px' }}>{L('महिना', 'महीना', 'Month')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('औषधाचे नांव', 'दवा का नाम', 'Medicine Name')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('एकूण मिळालेली', 'कुल प्राप्त', 'Total Received')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('मुदत तारीख', 'समाप्ति तिथि', 'Expiry Date')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('एकूण वापरलेली', 'कुल उपयोग', 'Total Used')}</th>
                  <th style={{ padding: '10px 8px' }}>{L('शिल्लक', 'शेष', 'Balance')}</th>
                  <th style={{ padding: '10px 6px' }} />
                </tr>
              </thead>
              <tbody>
                {filteredUsage.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: 26, textAlign: 'center', color: 'var(--muted)' }}>
                      {L('अद्याप औषध वापराची नोंद नाही.', 'अभी कोई दवा उपयोग रिकॉर्ड नहीं है।', 'No medicine usage records yet.')}
                    </td>
                  </tr>
                ) : (
                  filteredUsage.map((r, idx) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#E05520' }}>{getActiveMonthsText(r.months)}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{r.medName}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#1565C0' }}>{r.received}</td>
                      <td style={{ padding: '10px 8px' }}>{r.expiryDate}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 800, color: '#FF6B2B' }}>{r.totalUsed}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 800, color: '#0D7A45' }}>{r.balance}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <button
                          type="button"
                          onClick={() => setMedicineUsageRecords((prev) => prev.filter((x) => x.id !== r.id))}
                          style={{ border: 'none', background: 'transparent', color: '#E53935', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Add Stock Modal — Progressive Monthly Stock Form (Pages 137–138) */}
      {openAdd && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeAddModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 500 }} onSubmit={handleAdd} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('औषध साठा नोंद (Progressive Fig.)', 'दवा स्टॉक पंजीकरण (Progressive Fig.)', 'Medicine Stock Register (Progressive Fig.)')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeAddModal}><X size={18} /></button>
            </div>
            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <div className="grid-2">
                <CustomSelect
                  label={L('महिना *', 'महीना *', 'Month *')}
                  value={stockMonth}
                  onChange={setStockMonth}
                  options={STOCK_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                  icon={Calendar}
                />
                <CustomSelect
                  label={L('आर्थिक वर्ष', 'वित्तीय वर्ष', 'Financial Year')}
                  value={stockYear}
                  onChange={setStockYear}
                  options={['2025-26', '2026-27', '2027-28']}
                  icon={Calendar}
                />
              </div>

              <CustomSelect
                label={L('औषधाचे नाव निवडा *', 'दवा का नाम चुनें *', 'Select Medicine *')}
                value={selectedMedId}
                onChange={setSelectedMedId}
                options={REGISTER_MEDICINES.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                icon={Pill}
              />

              {selectedMedId === 'custom' && (
                <VoiceInput
                  label={L('इतर औषधाचे नाव *', 'अन्य दवा का नाम *', 'Custom Medicine Name *')}
                  value={name}
                  onChange={setName}
                  onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                  placeholder="Albendazole 400mg"
                  error={errors.name}
                />
              )}

              <div className="grid-2">
                <VoiceInput
                  label={L('प्रा.आ.केंद्र / उपकेंद्रातून प्राप्त *', 'PHC / उपकेंद्र से प्राप्त संख्या *', 'Received from PHC/SC *')}
                  value={receivedQty}
                  onChange={(v) => setReceivedQty(v.replace(/\D/g, '').slice(0, 6))}
                  onBlur={() => setTouched((x) => ({ ...x, receivedQty: true }))}
                  inputMode="numeric"
                  placeholder="50"
                  error={errors.receivedQty}
                />
                <VoiceInput
                  label={L('वाटप केलेली संख्या *', 'वितरित संख्या *', 'Distributed Qty *')}
                  value={distributedQty}
                  onChange={(v) => setDistributedQty(v.replace(/\D/g, '').slice(0, 6))}
                  onBlur={() => setTouched((x) => ({ ...x, distributedQty: true }))}
                  inputMode="numeric"
                  placeholder="0"
                  error={errors.distributedQty}
                />
              </div>

              {/* Auto-calculated Balance Preview */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#E8F8F0', border: '1px solid #A5D6A7', fontSize: 13, fontWeight: 700, color: '#0D7A45' }}>
                <span>{L('शिल्लक (Balance = प्राप्त - वाटप)', 'शेष (Balance = प्राप्त - वितरित)', 'Balance (Received - Distributed)')}</span>
                <span style={{ fontSize: 16, fontWeight: 800 }}>{balanceNum}</span>
              </div>

              <div className="grid-2">
                <VoiceInput
                  label={L('बॅच क्र. *', 'बैच नंबर *', 'Batch No. *')}
                  value={batch}
                  onChange={setBatch}
                  onBlur={() => setTouched((x) => ({ ...x, batch: true }))}
                  placeholder="MED-2601"
                  error={errors.batch}
                />
                <VoiceInput
                  label={L('समाप्ती (YYYY-MM) *', 'समाप्ति (YYYY-MM) *', 'Expiry (YYYY-MM) *')}
                  value={expiry}
                  onChange={setExpiry}
                  onBlur={() => setTouched((x) => ({ ...x, expiry: true }))}
                  placeholder="2027-06"
                  error={errors.expiry}
                />
              </div>
            </div>
            <button type="submit" className="primary-btn" style={{ background: '#FF6B2B' }}>{t('save')}</button>
          </form>
        </div>
      )}

      {/* Add Distributed Medicine Modal (Matches Register Photo) */}
      {openDist && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeDistModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 540 }} onSubmit={handleAddDistribution} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('औषध संच वितरण नोंद', 'दवा किट वितरण फॉर्म', 'Distributed Medicine Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeDistModal}><X size={18} /></button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput
                label={L('रुग्णाचे नांव *', 'मरीज़ का नाम *', 'Patient Name *')}
                value={patientName}
                onChange={setPatientName}
                onBlur={() => setDistTouched((x) => ({ ...x, patientName: true }))}
                placeholder={t('fullNameHint')}
                error={distErrors.patientName}
              />

              <div className="grid-2">
                <VoiceInput
                  label={`${L('वय', 'उम्र', 'Age')} *`}
                  value={age}
                  onChange={(v) => setAge(v.replace(/\D/g, '').slice(0, 3))}
                  onBlur={() => setDistTouched((x) => ({ ...x, age: true }))}
                  inputMode="numeric"
                  maxLength={3}
                  placeholder="28"
                  error={distErrors.age}
                />
                <CustomSelect
                  label={L('लिंग', 'लिंग', 'Gender')}
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'स्त्री', label: L('स्त्री', 'महिला', 'Female') },
                    { value: 'पुरुष', label: L('पुरुष', 'पुरुष', 'Male') },
                    { value: 'इतर', label: L('इतर', 'अन्य', 'Other') },
                  ]}
                  icon={User}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('महिना *', 'महीना *', 'Month *')}
                  value={distMonth}
                  onChange={setDistMonth}
                  options={STOCK_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                  icon={Calendar}
                />
                <DatePickerField
                  label={L('उपचार दिलेली तारीख *', 'उपचार तिथि *', 'Treatment Date *')}
                  value={treatmentDate}
                  onChange={setTreatmentDate}
                  onBlur={() => setDistTouched((x) => ({ ...x, treatmentDate: true }))}
                  error={distErrors.treatmentDate}
                />
              </div>

              <div className="grid-2">
                <VoiceInput
                  label={L('रुग्णाची लक्षणे *', 'मरीज़ के लक्षण *', 'Patient Symptoms *')}
                  value={symptoms}
                  onChange={setSymptoms}
                  onBlur={() => setDistTouched((x) => ({ ...x, symptoms: true }))}
                  placeholder={L('उदा. ताप, जुलाब', 'जैसे: बुखार, दस्त', 'e.g. Fever, loose motion')}
                  error={distErrors.symptoms}
                />
                <VoiceInput
                  label={L('निदान *', 'निदान *', 'Diagnosis *')}
                  value={diagnosis}
                  onChange={setDiagnosis}
                  onBlur={() => setDistTouched((x) => ({ ...x, diagnosis: true }))}
                  placeholder={L('उदा. सामान्य ताप', 'जैसे: वायरल बुखार', 'e.g. Viral fever')}
                  error={distErrors.diagnosis}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('औषध निवडा *', 'दवा चुनें *', 'Select Medicine *')}
                  value={selectedKitMed}
                  onChange={setSelectedKitMed}
                  options={KIT_MEDICINES.map((m) => ({ value: m.key, label: m.label }))}
                  icon={Pill}
                />

                <VoiceInput
                  label={L('दिलेले प्रमाण *', 'दी गई मात्रा *', 'Quantity *')}
                  value={selectedKitQty}
                  onChange={(v) => setSelectedKitQty(v.replace(/\D/g, '').slice(0, 4))}
                  onBlur={() => setDistTouched((x) => ({ ...x, kit: true }))}
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4"
                  error={distErrors.kit}
                />
              </div>
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#FF6B2B' }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}

      {/* Add Annual Medicine Usage Modal (Pages 183–184) */}
      {openUsage && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeUsageModal(); }}>
          <form className="picker-sheet" style={{ padding: 20, maxWidth: 540 }} onSubmit={handleAddUsage} noValidate>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>
                {L('औषध वापराबाबत माहिती — नोंद', 'दवा उपयोग विवरण — फॉर्म', 'Medicine Usage Register — Entry')}
              </h3>
              <button type="button" className="icon-close-btn" onClick={closeUsageModal}><X size={18} /></button>
            </div>

            <div className="stack-12" style={{ overflowY: 'auto', paddingRight: 2 }}>
              <VoiceInput
                label={L('औषधाचे नांव *', 'दवा का नाम *', 'Medicine Name *')}
                value={usageMedName}
                onChange={setUsageMedName}
                onBlur={() => setUsageTouched((x) => ({ ...x, usageMedName: true }))}
                placeholder="Paracetamol / ORS"
                error={usageErrors.usageMedName}
              />

              <div className="grid-2">
                <VoiceInput
                  label={L('एकूण मिळालेली औषधे *', 'कुल प्राप्त दवाएं *', 'Total Medicines Received *')}
                  value={usageReceived}
                  onChange={(v) => setUsageReceived(v.replace(/\D/g, '').slice(0, 6))}
                  onBlur={() => setUsageTouched((x) => ({ ...x, usageReceived: true }))}
                  inputMode="numeric"
                  placeholder="20"
                  error={usageErrors.usageReceived}
                />
                <DatePickerField
                  label={L('औषधाची मुदत संपलेली तारीख *', 'दवा समाप्ति तिथि *', 'Medicine Expiry Date *')}
                  value={usageExpiry}
                  onChange={setUsageExpiry}
                  onBlur={() => setUsageTouched((x) => ({ ...x, usageExpiry: true }))}
                  allowFuture={true}
                  error={usageErrors.usageExpiry}
                />
              </div>

              <div className="grid-2">
                <CustomSelect
                  label={L('महिना निवडा *', 'महीना चुनें *', 'Select Month *')}
                  value={usageSelectedMonth}
                  onChange={setUsageSelectedMonth}
                  options={STOCK_MONTHS.map((m) => ({ value: m.id, label: m[lang] || m.mr }))}
                  icon={Calendar}
                />

                <VoiceInput
                  label={L('वापरलेली संख्या *', 'उपयोग की गई संख्या *', 'Used Quantity *')}
                  value={usageMonthQty}
                  onChange={(v) => setUsageMonthQty(v.replace(/\D/g, '').slice(0, 5))}
                  onBlur={() => setUsageTouched((x) => ({ ...x, usageMonthQty: true }))}
                  inputMode="numeric"
                  placeholder="6"
                  error={usageErrors.usageMonthQty}
                />
              </div>

              {usageErrors.usageExceed && <p className="field-error">{usageErrors.usageExceed}</p>}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#E8F8F0', border: '1px solid #A5D6A7', fontSize: 12.5, fontWeight: 700, color: '#0D7A45' }}>
                <span>{L('एकूण वापरलेली', 'कुल उपयोग', 'Total Used')}: <strong>{totalUsedAnnual}</strong></span>
                <span>{L('शिल्लक संख्या', 'शेष संख्या', 'Balance')}: <strong style={{ fontSize: 15 }}>{usageBalance}</strong></span>
              </div>
            </div>

            <button type="submit" className="primary-btn" style={{ background: '#FF6B2B' }}>
              {t('save')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function EarningsPage() {
  const { lang, t, visits, pregnantWomen, vaccines } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const items = [
    { task: L('संस्थात्मक प्रसूती सहाय्य (JSY)', 'संस्थागत प्रसव सहायता (JSY)', 'Institutional Delivery Facilitation (JSY)'), count: 3, rate: 600, status: 'Paid' },
    { task: L('संपूर्ण लसीकरण पाठपुरावा', 'पूर्ण टीकाकरण फॉलो-अप', 'Full Immunization Follow-up'), count: vaccines.length, rate: 100, status: 'Paid' },
    { task: L('ANC तपासणी व उच्च धोका नोंदणी', 'ANC जांच व उच्च जोखिम निगरानी', 'ANC Checkups & High-Risk Tracking'), count: pregnantWomen.length, rate: 300, status: 'Pending' },
    { task: L('HBNC नवजात गृहभेट', 'HBNC नवजात गृह भेंट', 'HBNC Newborn Home Visits'), count: visits.length, rate: 250, status: 'Pending' },
  ];

  const totalEarned = items.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.count * i.rate, 0);
  const totalPending = items.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.count * i.rate, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Wallet size={20} color="#7B2FBE" /> {t('navEarnings')}
      </h2>

      <BackButton />

      <div className="grid-2">
        <div className="form-card" style={{ padding: 16, background: 'linear-gradient(135deg, #7B2FBE, #5B21B6)', color: '#fff' }}>
          <div style={{ fontSize: 12, opacity: 0.85 }}>{L('एकूण मिळालेले मानधन', 'कुल प्राप्त राशि', 'Total Earned (Paid)')}</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>₹{totalEarned.toLocaleString()}</div>
        </div>
        <div className="form-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{L('येणे बाकी मानधन', 'बाकी भुगतान', 'Pending Payment')}</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FF6B2B', marginTop: 4 }}>₹{totalPending.toLocaleString()}</div>
        </div>
      </div>

      <div className="stack-12">
        {items.map((item) => (
          <div key={item.task} className="form-card" style={{ padding: 15, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{item.task}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {item.count} {L('प्रकरणे', 'मामले', 'cases')} × ₹{item.rate}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>₹{(item.count * item.rate).toLocaleString()}</div>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: item.status === 'Paid' ? '#0D7A45' : '#E65100' }}>
                {item.status === 'Paid' ? t('paid') : t('pending')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
