import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, FileText, Users, X } from 'lucide-react';
import BackButton from '../components/BackButton';
import CustomSelect from '../components/CustomSelect';
import SearchFilterBar from '../components/SearchFilterBar';
import SupervisorWorkspaceSection from '../components/SupervisorWorkspaceSection';
import VoiceInput from '../components/VoiceInput';
import { isBplCardColor } from './BplListPage';
import { useApp } from '../context/AppContext';
import {
  validateAadhaar,
  validateMobile,
  validateName,
  validateRequiredText,
} from '../utils/validators';

export function SchemesPage() {
  const { lang, t, enrolledSchemes, setEnrolledSchemes, addBplRecord } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const schemes = [
    {
      id: 'jsy',
      name: L('जननी सुरक्षा योजना (JSY)', 'जननी सुरक्षा योजना (JSY)', 'Janani Suraksha Yojana (JSY)'),
      benefit: L('संस्थात्मक प्रसूतीसाठी ₹१,४०० (ग्रामीण) / ₹१,००० (शहरी) रोख मदत', 'संस्थागत प्रसव के लिए ₹1,400 (ग्रामीण) / ₹1,000 (शहरी)', '₹1,400 (Rural) / ₹1,000 (Urban) cash assistance for institutional delivery'),
      eligibility: L('सरकारी किंवा मान्यताप्राप्त रुग्णालयात प्रसूती होणाऱ्या सर्व गर्भवती महिला.', 'सरकारी या मान्यता प्राप्त अस्पताल में प्रसव कराने वाली गर्भवती महिलाएं।', 'All pregnant women delivering in government or accredited health facilities.'),
      docs: [L('आधार कार्ड', 'आधार कार्ड', 'Aadhaar Card'), L('ममता कार्ड (MCP)', 'ममता कार्ड', 'MCP Card'), L('बँक पासबुक', 'बैंक पासबुक', 'Bank Passbook')],
      docFields: [
        { key: 'aadhaar', label: L('आधार कार्ड क्रमांक *', 'आधार कार्ड नंबर *', 'Aadhaar Card Number *'), type: 'aadhaar', required: true, placeholder: '123456789012' },
        { key: 'mcpCard', label: L('ममता कार्ड (MCP) क्रमांक *', 'ममता कार्ड (MCP) नंबर *', 'MCP Card Number *'), required: true, placeholder: 'MCP-XXXX' },
        { key: 'bankAccount', label: L('बँक पासबुक / खाते क्रमांक *', 'बैंक पासबुक / खाता संख्या *', 'Bank Passbook / Account No. *'), required: true, placeholder: L('खाते क्रमांक व IFSC', 'खाता संख्या व IFSC', 'Account No. & IFSC') },
      ],
    },
    {
      id: 'pmmvy',
      name: L('प्रधानमंत्री मातृ वंदना योजना (PMMVY)', 'प्रधानमंत्री मातृ वंदना योजना (PMMVY)', 'Pradhan Mantri Matru Vandana Yojana (PMMVY)'),
      benefit: L('पहिल्या जिवंत अपत्यासाठी थेट बँक खात्यात ₹५,००० आर्थिक मदत', 'पहले जीवित बच्चे के लिए सीधे बैंक खाते में ₹5,000 सहायता', '₹5,000 in direct bank transfer installments for first live birth'),
      eligibility: L('१९+ वर्षे वयाच्या गर्भवती व स्तनदा माता.', '19+ वर्ष की गर्भवती और स्तनपान कराने वाली माताएं।', 'Pregnant & lactating mothers (19+ years) for first living child.'),
      docs: [
        L('१. गर्भवती महिलेचे आधार कार्ड', '1. गर्भवती महिला का आधार कार्ड', '1. Pregnant woman Aadhaar card'),
        L('२. MCP / RCHI कार्ड (माता व बाल संरक्षण कार्ड)', '2. MCP / RCHI कार्ड (मातृ एवं शिशु सुरक्षा कार्ड)', '2. MCP / RCHI Card (Mother & Child Protection Card)'),
        L('३. बँक पासबुक किंवा पोस्ट ऑफिस खाते तपशील', '3. बैंक पासबुक या पोस्ट ऑफिस खाता विवरण', '3. Bank passbook or Post Office account details'),
        L('४. आधारशी लिंक असलेला मोबाईल नंबर', '4. आधार से लिंक मोबाइल नंबर', '4. Aadhaar-linked mobile number'),
        L('५. पात्रता प्रमाणपत्र (SC/ST, BPL, NFSA, PM-JAY, e-Shram, MGNREGA, दिव्यांग, <₹८ लाख उत्पन्न किंवा PM-KISAN)', '5. पात्रता प्रमाणपत्र (SC/ST, BPL, NFSA, PM-JAY, e-Shram, MGNREGA, दिव्यांग, <₹8 लाख आय या PM-KISAN)', '5. Eligibility Certificate (SC/ST, BPL, NFSA, PM-JAY, e-Shram, MGNREGA, Divyang, <₹8L Income or PM-KISAN)'),
        L('६. गर्भधारणा नोंदणीची माहिती', '6. गर्भावस्था पंजीकरण जानकारी', '6. Pregnancy registration details'),
        L('७. ANC तपासणीची नोंद', '7. ANC जांच रिकॉर्ड', '7. ANC checkup record'),
        L('८. बाळाचे जन्म प्रमाणपत्र (प्रसूतीनंतर)', '8. बच्चे का जन्म प्रमाणपत्र (प्रसव के बाद)', '8. Child birth certificate (after delivery)'),
        L('९. बाळाच्या १४ आठवड्यांच्या लसीकरणाची नोंद (लागू असल्यास)', '9. बच्चे के 14 सप्ताह के टीकाकरण का रिकॉर्ड (यदि लागू हो)', '9. Child 14-week vaccination record (if applicable)'),
      ],
      docFields: [
        { key: 'aadhaar', label: L('गर्भवती महिलेचे आधार कार्ड क्र. *', 'गर्भवती महिला का आधार नंबर *', 'Pregnant Woman Aadhaar No. *'), type: 'aadhaar', required: true, placeholder: '123456789012' },
        { key: 'mcpCard', label: L('MCP / RCHI कार्ड क्रमांक *', 'MCP / RCHI कार्ड नंबर *', 'MCP / RCHI Card No. *'), required: true, placeholder: 'MCP / RCH ID' },
        { key: 'bankAccount', label: L('बँक पासबुक / पोस्ट ऑफिस खाते तपशील *', 'बैंक पासबुक / पोस्ट ऑफिस खाता *', 'Bank Passbook / Post Office A/C *'), required: true, placeholder: L('खाते क्रमांक व IFSC', 'खाता संख्या व IFSC', 'Account No. & IFSC') },
        { key: 'aadhaarMobile', label: L('आधारशी लिंक मोबाईल नंबर *', 'आधार से लिंक मोबाइल नंबर *', 'Aadhaar-linked Mobile No. *'), type: 'mobile', required: true, placeholder: '9876543210' },
        {
          key: 'eligibilityType',
          label: L('पात्रता प्रमाणपत्र प्रकार (कोणतेही एक) *', 'पात्रता प्रमाणपत्र प्रकार (कोई एक) *', 'Eligibility Certificate Type (Any One) *'),
          type: 'select',
          required: true,
          options: [
            { value: 'SC / ST प्रमाणपत्र', label: L('SC / ST प्रमाणपत्र', 'SC / ST प्रमाणपत्र', 'SC / ST Certificate') },
            { value: 'BPL रेशन कार्ड', label: L('BPL रेशन कार्ड', 'BPL राशन कार्ड', 'BPL Ration Card') },
            { value: 'NFSA रेशन कार्ड', label: L('NFSA रेशन कार्ड', 'NFSA राशन कार्ड', 'NFSA Ration Card') },
            { value: 'आयुष्मान भारत PM-JAY कार्ड', label: L('आयुष्मान भारत PM-JAY कार्ड', 'आयुष्मान भारत PM-JAY कार्ड', 'Ayushman Bharat PM-JAY Card') },
            { value: 'e-Shram कार्ड', label: L('e-Shram कार्ड', 'e-Shram कार्ड', 'e-Shram Card') },
            { value: 'MGNREGA जॉब कार्ड', label: L('MGNREGA जॉब कार्ड', 'MGNREGA जॉब कार्ड', 'MGNREGA Job Card') },
            { value: 'दिव्यांग प्रमाणपत्र', label: L('दिव्यांग प्रमाणपत्र', 'दिव्यांग प्रमाणपत्र', 'Disability (Divyang) Certificate') },
            { value: 'वार्षिक उत्पन्न ₹८ लाखांपेक्षा कमी पुरावा', label: L('वार्षिक उत्पन्न < ₹८ लाख पुरावा', 'वार्षिक आय < ₹8 लाख प्रमाण', 'Annual Family Income < ₹8 Lakh Proof') },
            { value: 'PM-KISAN लाभार्थी पुरावा', label: L('PM-KISAN लाभार्थी पुरावा', 'PM-KISAN लाभार्थी प्रमाण', 'PM-KISAN Beneficiary Proof') },
          ],
        },
        { key: 'eligibilityNo', label: L('पात्रता प्रमाणपत्र / कार्ड क्र. *', 'पात्रता प्रमाणपत्र / कार्ड नं. *', 'Eligibility Certificate / Card No. *'), required: true, placeholder: L('प्रमाणपत्र / कार्ड क्रमांक', 'प्रमाणपत्र / कार्ड नंबर', 'Certificate / Card No.') },
        { key: 'pregnancyReg', label: L('गर्भधारणा नोंदणी माहिती *', 'गर्भावस्था पंजीकरण जानकारी *', 'Pregnancy Registration Details *'), required: true, placeholder: L('LMP / नोंदणी क्र. व तारीख', 'LMP / पंजीकरण नं. व तारीख', 'LMP / Reg. No. & Date') },
        { key: 'ancRecord', label: L('ANC तपासणीची नोंद *', 'ANC जांच रिकॉर्ड *', 'ANC Checkup Record *'), required: true, placeholder: L('ANC भेटी संख्या व तारीख', 'ANC विज़िट संख्या व तारीख', 'ANC visits count & date') },
        { key: 'birthCert', label: L('बाळाचे जन्म प्रमाणपत्र (प्रसूतीनंतर)', 'बच्चे का जन्म प्रमाणपत्र (प्रसव बाद)', 'Child Birth Certificate (after delivery)'), required: false, placeholder: L('लागू असल्यास क्र. / तारीख', 'यदि लागू हो तो नं. / तारीख', 'If applicable, No. / Date') },
        { key: 'vaccine14w', label: L('१४ आठवड्यांच्या लसीकरणाची नोंद (लागू असल्यास)', '14 सप्ताह टीकाकरण रिकॉर्ड (यदि लागू हो)', '14-Week Vaccination Record (if applicable)'), required: false, placeholder: L('पेंटा-३ / OPV-३ तारीख', 'पेंटा-3 / OPV-3 तारीख', 'Penta-3 / OPV-3 date') },
      ],
      portalUrl: 'https://pmmvy.wcd.gov.in/',
      portalLabel: L('PMMVY अधिकृत पोर्टल उघडा', 'PMMVY आधिकारिक पोर्टल खोलें', 'Open PMMVY Official Portal'),
    },
    {
      id: 'jssk',
      name: L('जननी शिशु सुरक्षा कार्यक्रम (JSSK)', 'जननी शिशु सुरक्षा कार्यक्रम (JSSK)', 'Janani Shishu Suraksha Karyakram (JSSK)'),
      benefit: L('मोफत प्रसूती, सिझेरियन, औषधे, तपासणी व रुग्णवाहिका सेवा', 'मुफ्त प्रसव, दवाएं, जांच और परिवहन सुविधा', 'Zero-expense delivery, C-section, medicines, diagnostics & transport'),
      eligibility: L('सार्वजनिक रुग्णालयातील सर्व गर्भवती महिला व १ वर्षाखालील आजारी बालके.', 'सरकारी अस्पतालों में सभी गर्भवती महिलाएं और 1 वर्ष तक के बीमार शिशु।', 'All pregnant women and sick newborns up to 1 year in public hospitals.'),
      docs: [
        L('आधार कार्ड (असल्यास)', 'आधार कार्ड (यदि उपलब्ध हो)', 'Aadhaar card (if available)'),
        L('MCP कार्ड / माता व बाल आरोग्य कार्ड', 'MCP कार्ड / मातृ एवं शिशु स्वास्थ्य कार्ड', 'MCP card / Mother and Child Health Card'),
        L('गर्भवती नोंदणी तपशील', 'गर्भावस्था पंजीकरण विवरण', 'Pregnancy registration details'),
        L('रुग्णालय नोंदणी कागदपत्रे', 'अस्पताल पंजीकरण दस्तावेज', 'Hospital registration documents'),
        L('बाळाच्या जन्माचा तपशील (नवजात उपचारांसाठी)', 'शिशु के जन्म का विवरण (शिशु उपचार के लिए)', "Child's birth details (for infant treatment)"),
      ],
      docFields: [
        { key: 'aadhaar', label: L('आधार कार्ड क्रमांक (असल्यास)', 'आधार कार्ड नंबर (यदि उपलब्ध हो)', 'Aadhaar Card (if available)'), type: 'aadhaar', required: false, placeholder: '123456789012' },
        { key: 'mcpCard', label: L('MCP / माता व बाल आरोग्य कार्ड क्र. *', 'MCP / मातृ एवं शिशु कार्ड नंबर *', 'MCP / Mother & Child Health Card No. *'), required: true, placeholder: 'MCP-XXXX' },
        { key: 'pregnancyReg', label: L('गर्भवती नोंदणी तपशील (RCH / ANC क्र.) *', 'गर्भावस्था पंजीकरण विवरण (RCH / ANC नं.) *', 'Pregnancy Registration Details (RCH / ANC No.) *'), required: true, placeholder: L('उदा. RCH-2026-1045', 'जैसे RCH-2026-1045', 'e.g. RCH-2026-1045') },
        { key: 'hospitalReg', label: L('रुग्णालय नोंदणी तपशील (नाव व क्र.) *', 'अस्पताल पंजीकरण विवरण (नाम व नंबर) *', 'Hospital Registration Documents (Facility & Reg. No.) *'), required: true, placeholder: L('उदा. PHC सेवाग्राम - REG 412', 'जैसे PHC सेवाग्राम - REG 412', 'e.g. PHC Sevagram - REG 412') },
        { key: 'childBirthDetails', label: L('बाळाच्या जन्माचा तपशील (नवजात उपचारांसाठी)', 'शिशु के जन्म का विवरण (शिशु उपचार के लिए)', "Child's Birth Details (for infant treatment)"), required: false, placeholder: L('जन्म तारीख / लिंग / वजन', 'जन्म तिथि / लिंग / वजन', 'Birth date / Gender / Weight') },
      ],
    },
    {
      id: 'rbsk',
      name: L('राष्ट्रीय बाल स्वास्थ्य कार्यक्रम (RBSK)', 'राष्ट्रीय बाल स्वास्थ्य कार्यक्रम (RBSK)', 'Rashtriya Bal Swasthya Karyakram (RBSK)'),
      benefit: L('० ते १८ वर्षे वयोगटातील बालकांची मोफत आरोग्य तपासणी व शस्त्रक्रिया', '0 से 18 वर्ष के बच्चों की मुफ्त स्वास्थ्य जांच व उपचार', 'Free 4D screening & treatment for children 0–18 years'),
      eligibility: L('०–१८ वर्षे वयोगटातील सर्व नवजात व शालेय बालके.', '0–18 वर्ष के सभी बच्चे।', 'All children aged 0–18 years.'),
      docs: [
        L('१. बाळाचा जन्म दाखला / वयाचा पुरावा (०–१८ वर्षे)', '1. बच्चे का जन्म प्रमाणपत्र / आयु प्रमाण (0–18 वर्ष)', '1. Child Birth Certificate / Age Proof (0–18 yrs)'),
        L('२. बाळाचे किंवा पालकांचे आधार कार्ड', '2. बच्चे या माता-पिता का आधार कार्ड', '2. Child or Parent Aadhaar Card'),
        L('३. अंगणवाडी / शाळा नोंदणी ओळखपत्र किंवा हजेरी क्र.', '3. आंगनवाड़ी / स्कूल पंजीकरण आईडी या रोल नंबर', '3. Anganwadi / School Registration ID or Roll No.'),
        L('४. MCP कार्ड / लसीकरण कार्ड (०–६ वर्षांसाठी)', '4. MCP कार्ड / टीकाकरण कार्ड (0–6 वर्ष हेतु)', '4. MCP Card / Immunization Card (for 0–6 yrs)'),
        L('५. रेशन कार्ड / कुटुंब ओळखपत्र', '5. राशन कार्ड / परिवार आईडी', '5. Ration Card / Family ID'),
        L('६. RBSK मोबाईल हेल्थ टीम (MHT) तपासणी / रेफरल कार्ड (4Ds)', '6. RBSK मोबाइल हेल्थ टीम (MHT) जांच / रेफरल कार्ड', '6. RBSK Mobile Health Team (MHT) Screening / Referral Card (4Ds)'),
      ],
      docFields: [
        { key: 'childAadhaar', label: L('बाळाचे / पालकांचे आधार कार्ड क्र. *', 'बच्चे / माता-पिता का आधार नंबर *', 'Child / Parent Aadhaar No. *'), type: 'aadhaar', required: true, placeholder: '123456789012' },
        { key: 'birthOrAgeProof', label: L('जन्म दाखला / वयाचा पुरावा क्र. *', 'जन्म प्रमाणपत्र / आयु प्रमाण नं. *', 'Birth Certificate / Age Proof No. *'), required: true, placeholder: L('दाखला क्र. व जन्मतारीख', 'प्रमाणपत्र नं. व जन्मतिथि', 'Cert. No. & DOB') },
        { key: 'anganwadiOrSchool', label: L('अंगणवाडी / शाळा नाव व नोंद क्र. *', 'आंगनवाड़ी / स्कूल का नाम व रोल नं. *', 'Anganwadi / School Name & Reg. No. *'), required: true, placeholder: L('उदा. अंगणवाडी क्र. २ / शाळा क्र. १', 'जैसे आंगनवाड़ी 2 / स्कूल 1', 'e.g. AWC No. 2 / School Roll 14') },
        { key: 'mcpOrVaccineCard', label: L('MCP / लसीकरण कार्ड क्र. (०–६ वर्षे असल्यास)', 'MCP / टीकाकरण कार्ड नं. (0–6 वर्ष हेतु)', 'MCP / Immunization Card No. (0–6 yrs)'), required: false, placeholder: 'MCP / U-WIN ID' },
        { key: 'rationCard', label: L('रेशन कार्ड / कुटुंब ओळख क्र.', 'राशन कार्ड / परिवार आईडी', 'Ration Card / Family ID'), required: false, placeholder: 'RC / HHID' },
        {
          key: 'screeningCategory',
          label: L('4Ds आरोग्य तपासणी गट (RBSK) *', '4Ds स्वास्थ्य जांच श्रेणी (RBSK) *', '4Ds Screening Category (RBSK) *'),
          type: 'select',
          required: true,
          options: [
            { value: 'जन्मजात व्यंग (Defects at Birth)', label: L('जन्मजात व्यंग (Defects at Birth)', 'जन्मजात दोष (Defects at Birth)', 'Defects at Birth') },
            { value: 'पोषण कमतरता (Deficiencies)', label: L('पोषण कमतरता (Deficiencies)', 'पोषण की कमी (Deficiencies)', 'Deficiencies') },
            { value: 'बालपणातील आजार (Childhood Diseases)', label: L('बालपणातील आजार (Childhood Diseases)', 'बचपन के रोग (Childhood Diseases)', 'Childhood Diseases') },
            { value: 'विकासात्मक विलंब / दिव्यांगत्व', label: L('विकासात्मक विलंब / दिव्यांगत्व', 'विकासात्मक देरी / दिव्यांगता', 'Developmental Delays / Disability') },
            { value: 'नियमित तपासणी / निरोगी', label: L('नियमित तपासणी / स्वस्थ', 'नियमित जांच / स्वस्थ', 'Routine Screening / Healthy') },
          ],
        },
        { key: 'mhtReferral', label: L('MHT तपासणी / रेफरल कार्ड क्र. (असल्यास)', 'MHT जांच / रेफरल कार्ड नं. (यदि हो)', 'MHT Screening / Referral Card No.'), required: false, placeholder: 'MHT-REF-XXXX' },
      ],
    },
    {
      id: 'ayushman',
      name: L('आयुष्मान भारत (PM-JAY)', 'आयुष्मान भारत (PM-JAY)', 'Ayushman Bharat (PM-JAY)'),
      benefit: L('प्रति कुटुंब प्रति वर्ष ₹५ लाखांपर्यंत मोफत रुग्णालय उपचार विमा', 'प्रति परिवार प्रति वर्ष ₹5 लाख तक मुफ्त अस्पताल उपचार', '₹5 Lakh per family per year secondary & tertiary hospital cover'),
      eligibility: L('पात्र SECC / रेशन कार्डधारक कुटुंबे.', 'पात्र SECC / राशन कार्ड परिवार।', 'Eligible SECC / Ration Card families.'),
      docs: [L('रेशन कार्ड', 'राशन कार्ड', 'Ration Card'), L('आधार कार्ड', 'आधार कार्ड', 'Aadhaar Card'), L('आयुष्मान ई-कार्ड', 'PM-JAY ई-कार्ड', 'PM-JAY e-Card')],
      docFields: [
        { key: 'rationCard', label: L('रेशन कार्ड / कुटुंब ओळख क्र. *', 'राशन कार्ड / परिवार आईडी *', 'Ration Card / Family ID *'), required: true, placeholder: 'RC / HHID' },
        { key: 'aadhaar', label: L('आधार कार्ड क्रमांक *', 'आधार कार्ड नंबर *', 'Aadhaar Card Number *'), type: 'aadhaar', required: true, placeholder: '123456789012' },
        { key: 'pmjayCard', label: L('आयुष्मान ई-कार्ड क्र. (असल्यास)', 'PM-JAY ई-कार्ड नं. (यदि हो)', 'PM-JAY e-Card No. (if issued)'), required: false, placeholder: 'PMJAY-XXXX' },
      ],
      portalUrl: 'https://beneficiary.nha.gov.in',
      portalLabel: L('नवीन लाभार्थी कार्ड बनवा (PM-JAY पोर्टल)', 'नया लाभार्थी कार्ड बनाएं (PM-JAY पोर्टल)', 'Create New Beneficiary Card (PM-JAY Portal)'),
    },
    {
      id: 'shravanbal',
      name: L(
        'श्रावणबाळ सेवा राज्य निवृत्तीवेतन योजना',
        'श्रवणबाल सेवा राज्य निवृत्तीवेतन योजना',
        'Shravanbal Seva Rajya Nivruttivetan Yojana'
      ),
      benefit: L(
        'दरमहा ₹१,५०० निवृत्तीवेतन (महाराष्ट्र राज्य निवृत्तीवेतन योजना)',
        'प्रति माह ₹1,500 पेंशन (महाराष्ट्र योजना)',
        '₹1,500 per month pension (Maharashtra pension scheme)'
      ),
      eligibility: L(
        'वय ६५ वर्षे किंवा अधिक; किमान १५ वर्षे महाराष्ट्र रहिवासी; कुटुंब BPL किंवा वार्षिक उत्पन्न ₹२१,००० पर्यंत. अर्ज: तलाठी / तहसीलदार / संजय गांधी निराधार योजना शाखा.',
        'आयु 65 वर्ष या अधिक; कम से कम 15 वर्ष महाराष्ट्र निवास; परिवार BPL या वार्षिक आय ₹21,000 तक। आवेदन: तलाठी / तहसीलदार / संजय गांधी निराधार योजना शाखा।',
        'Age 65 years or above; Maharashtra residence at least 15 years; Family must be BPL or annual income up to ₹21,000. Application: Talathi / Tehsildar / Sanjay Gandhi Niradhar Yojana branch.'
      ),
      docs: [
        L('१. आधार कार्ड (वय ६५+ वर्षे पुरावा)', '1. आधार कार्ड (आयु 65+ वर्ष प्रमाण)', '1. Aadhaar Card (Age 65+ yrs proof)'),
        L('२. किमान १५ वर्षे महाराष्ट्र रहिवासी दाखला', '2. कम से कम 15 वर्ष महाराष्ट्र निवास प्रमाणपत्र', '2. Maharashtra Residence Proof (at least 15 years)'),
        L('३. BPL रेशन कार्ड किंवा वार्षिक उत्पन्न ≤ ₹२१,००० दाखला', '3. BPL राशन कार्ड या वार्षिक आय ≤ ₹21,000 प्रमाण', '3. BPL Ration Card or Annual Income Certificate up to ₹21,000'),
        L('४. बँक पासबुक खाते तपशील', '4. बैंक पासबुक खाता विवरण', '4. Bank Passbook Details'),
        L('५. अर्ज कार्यालय: तलाठी / तहसीलदार / संजय गांधी निराधार योजना शाखा', '5. आवेदन कार्यालय: तलाठी / तहसीलदार / संजय गांधी निराधार योजना शाखा', '5. Application Office: Talathi / Tehsildar / Sanjay Gandhi Niradhar Yojana branch'),
      ],
      docFields: [
        { key: 'aadhaar', label: L('आधार कार्ड क्रमांक *', 'आधार कार्ड नंबर *', 'Aadhaar Card Number *'), type: 'aadhaar', required: true, placeholder: '123456789012' },
        { key: 'ageProof', label: L('वय ६५+ वर्षे पुरावा (जन्म / शाळा दाखला / वय) *', 'आयु 65+ वर्ष प्रमाण *', 'Age Proof (65 years or above) *'), required: true, placeholder: L('उदा. ६८ वर्षे - दाखला क्र.', 'उदा. 68 वर्ष - प्रमाण नं.', 'e.g. 68 yrs - Cert. No.') },
        { key: 'residence15Yr', label: L('महाराष्ट्र रहिवासी पुरावा (किमान १५ वर्षे) *', 'महाराष्ट्र निवास प्रमाण (कम से कम 15 वर्ष) *', 'Maharashtra Residence Proof (15+ Years) *'), required: true, placeholder: L('रहिवासी दाखला क्र. / वर्षे', 'निवास प्रमाण नं. / वर्ष', 'Domicile / Residence Cert. No.') },
        {
          key: 'eligibilityType',
          label: L('पात्रता प्रकार (BPL / उत्पन्न ≤ ₹२१,०००) *', 'पात्रता प्रकार (BPL / आय ≤ ₹21,000) *', 'Eligibility Type (BPL / Income ≤ ₹21,000) *'),
          type: 'select',
          required: true,
          options: [
            { value: 'BPL रेशन कार्ड', label: L('BPL रेशन कार्ड', 'BPL राशन कार्ड', 'BPL Ration Card') },
            { value: 'वार्षिक उत्पन्न ₹२१,००० पर्यंत दाखला', label: L('वार्षिक उत्पन्न ≤ ₹२१,००० दाखला', 'वार्षिक आय ≤ ₹21,000 प्रमाण', 'Annual Income up to ₹21,000 Certificate') },
          ],
        },
        { key: 'eligibilityNo', label: L('BPL रेशन कार्ड / उत्पन्न दाखला क्र. *', 'BPL राशन कार्ड / आय प्रमाण नं. *', 'BPL Card / Income Certificate No. *'), required: true, placeholder: L('कार्ड / दाखला क्रमांक', 'कार्ड / प्रमाण नंबर', 'Card / Cert. No.') },
        { key: 'bankAccount', label: L('बँक पासबुक / खाते क्रमांक *', 'बैंक पासबुक / खाता संख्या *', 'Bank Passbook / Account No. *'), required: true, placeholder: L('खाते क्रमांक व IFSC', 'खाता संख्या व IFSC', 'Account No. & IFSC') },
        {
          key: 'applicationOffice',
          label: L('अर्ज सादर केलेले कार्यालय *', 'आवेदन कार्यालय *', 'Application Office *'),
          type: 'select',
          required: true,
          options: [
            { value: 'तलाठी कार्यालय (Talathi)', label: L('तलाठी कार्यालय (Talathi)', 'तलाठी कार्यालय', 'Talathi Office') },
            { value: 'तहसीलदार कार्यालय (Tehsildar)', label: L('तहसीलदार कार्यालय (Tehsildar)', 'तहसीलदार कार्यालय', 'Tehsildar Office') },
            { value: 'संजय गांधी निराधार योजना शाखा', label: L('संजय गांधी निराधार योजना शाखा', 'संजय गांधी निराधार योजना शाखा', 'Sanjay Gandhi Niradhar Yojana Branch') },
          ],
        },
      ],
    },
  ];

  const [selectedId, setSelectedId] = useState(null);
  const [schemeQuery, setSchemeQuery] = useState('');
  const [openEnroll, setOpenEnroll] = useState(false);
  const [benName, setBenName] = useState('');
  const [mobile, setMobile] = useState('');
  const [docValues, setDocValues] = useState({});
  const [touched, setTouched] = useState({});

  const selected = schemes.find((s) => s.id === selectedId);

  const getDocError = (field) => {
    const val = (docValues[field.key] || '').trim();
    if (field.type === 'aadhaar') {
      return validateAadhaar(val, lang, field.required);
    }
    if (field.type === 'mobile') {
      return validateMobile(val, lang, field.required);
    }
    if (field.required) {
      return validateRequiredText(val, lang, 2);
    }
    return '';
  };

  const errors = {
    benName: touched.benName ? validateName(benName, lang) : '',
    mobile: touched.mobile ? validateMobile(mobile, lang, true) : '',
  };

  const closeEnrollModal = () => {
    setBenName('');
    setMobile('');
    setDocValues({});
    setTouched({});
    setOpenEnroll(false);
  };

  const openEnrollModal = () => {
    closeEnrollModal();
    setOpenEnroll(true);
  };

  const handleEnroll = (e) => {
    e.preventDefault();
    if (!selected) return;
    const nextTouched = { benName: true, mobile: true };
    (selected.docFields || []).forEach((f) => {
      nextTouched[f.key] = true;
    });
    setTouched(nextTouched);

    const hasDocError = (selected.docFields || []).some((f) => Boolean(getDocError(f)));
    if (validateName(benName, lang) || validateMobile(mobile, lang, true) || hasDocError) return;

    const savedDocs = {};
    (selected.docFields || []).forEach((f) => {
      const v = (docValues[f.key] || '').trim();
      if (v) savedDocs[f.key] = { label: f.label.replace(' *', ''), value: v };
    });

    setEnrolledSchemes((prev) => [
      {
        id: `en-${Date.now()}`,
        schemeId: selected.id,
        schemeName: selected.name,
        beneficiary: benName.trim(),
        mobile: mobile.trim(),
        documentsData: savedDocs,
        date: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);
    if (isBplCardColor(docValues.eligibilityType || '')) {
      addBplRecord({
        name: benName.trim(),
        rationCardNo: docValues.eligibilityNo || '-',
        cardColor: 'पिवळे (BPL / Yellow)',
        aadhaar: docValues.aadhaar || '-',
        mobile: mobile.trim(),
        address: '-',
        source: selected.name,
      });
    }
    setBenName('');
    setMobile('');
    setDocValues({});
    setTouched({});
    setOpenEnroll(false);
  };

  if (selected) {
    const enrolled = enrolledSchemes.filter((e) => e.schemeId === selected.id);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <BackButton onClick={() => setSelectedId(null)} color="#FF6B2B" label={t('navSchemes')} />

        <div className="form-card">
          <h2 style={{ margin: '0 0 8px', fontSize: 19, fontWeight: 800, color: '#FF6B2B' }}>{selected.name}</h2>
          <p style={{ margin: '0 0 12px', fontSize: 13.5, lineHeight: 1.5 }}><strong>{L('लाभ', 'लाभ', 'Benefit')}:</strong> {selected.benefit}</p>
          <p style={{ margin: '0 0 12px', fontSize: 13.5, lineHeight: 1.5 }}><strong>{L('पात्रता', 'पात्रता', 'Eligibility')}:</strong> {selected.eligibility}</p>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{L('आवश्यक कागदपत्रे:', 'आवश्यक दस्तावेज़:', 'Required Documents:')}</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--muted)' }}>
            {selected.docs.map((d) => <li key={d}>{d}</li>)}
          </ul>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              className="primary-btn"
              style={{ background: '#FF6B2B', marginTop: 0, flex: '1 1 200px', width: 'auto' }}
              onClick={openEnrollModal}
            >
              {L('लाभार्थी नोंदवा', 'लाभार्थी नामांकन करें', 'Enroll Beneficiary')} ({enrolled.length})
            </button>
            {selected.portalUrl && (
              <a
                href={selected.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-btn"
                style={{
                  background: '#1565C0',
                  color: '#fff',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  marginTop: 0,
                  flex: '1 1 220px',
                  width: 'auto',
                }}
              >
                <ExternalLink size={16} />
                {selected.portalLabel}
              </a>
            )}
          </div>
        </div>

        {enrolled.length > 0 && (
          <div className="form-card">
            <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 800 }}>{L('नोंदणीकृत लाभार्थी', 'नामांकित लाभार्थी', 'Enrolled Beneficiaries')}</h3>
            <div className="stack-12">
              {enrolled.map((en) => (
                <div key={en.id} style={{ padding: '8px 10px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)', fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span><strong>{en.beneficiary}</strong> ({en.mobile || '-'})</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: en.autoMatched ? '#0D7A45' : 'var(--muted)' }}>
                      {en.autoMatched ? L('आपोआप पात्र', 'स्वतः पात्र', 'Auto-Matched') : en.date}
                    </span>
                  </div>
                  {en.reason && (
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>{en.reason}</div>
                  )}
                  {en.documentsData && Object.keys(en.documentsData).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {Object.entries(en.documentsData).map(([k, item]) => (
                        <span key={k} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, background: '#FFF0EA', color: '#C2410C', fontWeight: 600 }}>
                          {item.label}: {item.value}
                        </span>
                      ))}
                    </div>
                  )}
                  {en.verifiedDocs && en.verifiedDocs.length > 0 && (
                    <div style={{ fontSize: 11, color: '#0D7A45', marginTop: 4, fontWeight: 600 }}>
                      ✓ {L('तपासलेली कागदपत्रे', 'सत्यापित दस्तावेज़', 'Verified')}: {en.verifiedDocs.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {openEnroll && (
          <div
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeEnrollModal();
            }}
          >
            <form className="picker-sheet" style={{ padding: 20, maxWidth: 660, overflowY: 'auto' }} onSubmit={handleEnroll}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{selected.name}</h3>
                <button type="button" className="icon-close-btn" onClick={closeEnrollModal}><X size={18} /></button>
              </div>
              <div className="stack-12">
                <div className="grid-2">
                  <VoiceInput
                    label={L('लाभार्थ्याचे नाव *', 'लाभार्थी का नाम *', 'Beneficiary Name *')}
                    value={benName}
                    onChange={setBenName}
                    onBlur={() => setTouched((x) => ({ ...x, benName: true }))}
                    placeholder={t('fullNameHint')}
                    error={errors.benName}
                  />
                  <VoiceInput
                    label={`${t('mobile')} *`}
                    value={mobile}
                    onChange={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
                    onBlur={() => setTouched((x) => ({ ...x, mobile: true }))}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder={t('mobileHint')}
                    error={errors.mobile}
                  />
                </div>

                {(selected.docFields || []).length > 0 && (
                  <div className="grid-2">
                    {selected.docFields.map((field) =>
                      field.type === 'select' ? (
                        <CustomSelect
                          key={field.key}
                          label={field.label}
                          value={docValues[field.key] || ''}
                          onChange={(v) => {
                            setDocValues((prev) => ({ ...prev, [field.key]: v }));
                            setTouched((x) => ({ ...x, [field.key]: true }));
                          }}
                          options={field.options || []}
                          error={touched[field.key] ? getDocError(field) : ''}
                        />
                      ) : (
                        <VoiceInput
                          key={field.key}
                          label={field.label}
                          value={docValues[field.key] || ''}
                          onChange={(v) =>
                            setDocValues((prev) => ({
                              ...prev,
                              [field.key]:
                                field.type === 'aadhaar'
                                  ? v.replace(/\D/g, '').slice(0, 12)
                                  : field.type === 'mobile'
                                  ? v.replace(/\D/g, '').slice(0, 10)
                                  : v,
                            }))
                          }
                          onBlur={() => setTouched((x) => ({ ...x, [field.key]: true }))}
                          inputMode={field.type === 'aadhaar' || field.type === 'mobile' ? 'numeric' : 'text'}
                          maxLength={field.type === 'aadhaar' ? 12 : field.type === 'mobile' ? 10 : undefined}
                          placeholder={field.placeholder}
                          error={touched[field.key] ? getDocError(field) : ''}
                        />
                      )
                    )}
                  </div>
                )}
              </div>
              <button type="submit" className="primary-btn" style={{ background: '#FF6B2B' }}>{t('save')}</button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
        <FileText size={20} color="#FF6B2B" /> {t('navSchemes')}
      </h2>
      <BackButton />
      <SearchFilterBar
        query={schemeQuery}
        onQueryChange={setSchemeQuery}
        placeholder={L('योजनेचे नाव किंवा लाभ शोधा...', 'योजना का नाम या लाभ खोजें...', 'Search scheme name or benefit...')}
      />
      <div className="stack-12">
        {schemes
          .filter((s) => {
            const q = schemeQuery.trim().toLowerCase();
            return (
              !q ||
              s.name.toLowerCase().includes(q) ||
              s.benefit.toLowerCase().includes(q) ||
              s.eligibility.toLowerCase().includes(q)
            );
          })
          .map((s) => (
          <button
            key={s.id}
            type="button"
            className="form-card"
            style={{ textAlign: 'left', cursor: 'pointer', padding: 16 }}
            onClick={() => setSelectedId(s.id)}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#FF6B2B' }}>{s.name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text)', marginTop: 4 }}>{s.benefit}</div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>{L('पात्रता व नोंदणीसाठी टॅप करा →', 'पात्रता व नामांकन के लिए टैप करें →', 'Tap to view eligibility & enroll →')}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SupervisorPage({ section = 'overview', onNavigate }) {
  const { lang, t } = useApp();
  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);

  const titles = {
    overview: t('navDashboard'),
    'asha-workers': L('नेमलेल्या आशा वर्कर', 'नियुक्त आशा वर्कर', 'Assigned ASHA Workers'),
    performance: L('आशा कामगिरी', 'आशा प्रदर्शन', 'ASHA Performance'),
    review: L('आशा कामगिरी', 'आशा प्रदर्शन', 'ASHA Performance'),
    beneficiary: L('लाभार्थी निरीक्षण', 'लाभार्थी निगरानी', 'Beneficiary Monitoring'),
    pregnancy: L('गर्भवती पाठपुरावा', 'गर्भावस्था ट्रैकिंग', 'Pregnancy Tracking'),
    immunization: L('लसीकरण पाठपुरावा', 'टीकाकरण ट्रैकिंग', 'Immunization Tracking'),
    pending: L('प्रलंबित कामे', 'लंबित कार्य', 'Pending Tasks'),
    visits: L('क्षेत्र भेट निरीक्षण', 'फील्ड विज़िट निगरानी', 'Field Visit Monitoring'),
    attendance: L('उपस्थिती व काम नोंदी', 'उपस्थिति व गतिविधि', 'Attendance / Activity Records'),
    reports: L('मासिक अहवाल', 'मासिक रिपोर्ट', 'Monthly Reports'),
    training: L('प्रशिक्षण व बैठका', 'प्रशिक्षण व बैठकें', 'Training & Meetings'),
    grievances: L('अभिप्राय व तक्रारी', 'सुझाव व शिकायतें', 'Feedback & Grievances'),
  };

  const sectionColors = {
    overview: '#1565C0',
    'asha-workers': '#1565C0',
    performance: '#0288D1',
    review: '#0288D1',
    beneficiary: '#00897B',
    pregnancy: '#D81B60',
    immunization: '#1A9E5C',
    pending: '#E65100',
    visits: '#7B2FBE',
    attendance: '#37474F',
    reports: '#FF6B2B',
    training: '#00695C',
    grievances: '#C62828',
  };
  const sectionColor = sectionColors[section] || '#1565C0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Users size={20} color={sectionColor} /> {titles[section] || t('navSupervisor')}
      </h2>
      <BackButton color={sectionColor} />
      <SupervisorWorkspaceSection section={section} onNavigate={onNavigate} />
    </div>
  );
}
