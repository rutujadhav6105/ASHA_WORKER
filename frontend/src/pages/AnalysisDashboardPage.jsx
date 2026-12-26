import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  HeartPulse,
  Home,
  Pill,
  Printer,
  Syringe,
  TrendingUp,
} from 'lucide-react';
import BackButton from '../components/BackButton';
import { useApp } from '../context/AppContext';

function DonutChart({ value, total, color, bg = '#EEF2F6', label, sub }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={bg}
            strokeWidth="9"
          />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform="rotate(-90 42 42)"
            style={{ transition: 'stroke-dashoffset 0.45s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            fontWeight: 800,
            color,
          }}
        >
          {pct}%
        </div>
      </div>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

export default function AnalysisDashboardPage({ onNavigate }) {
  const {
    lang,
    t,
    visits,
    pregnantWomen,
    vaccines,
    medicines,
    beneficiaries,
    childRecords,
    familyPlanning,
    dailyReports,
    enrolledSchemes,
  } = useApp();

  const L = (mr, hi, en) => (lang === 'mr' ? mr : lang === 'hi' ? hi : en);
  const [selectedMetric, setSelectedMetric] = useState('all');

  const stats = useMemo(() => {
    const completedVisits = visits.filter((v) => v.status === 'Completed').length;
    const pendingVisits = visits.length - completedVisits;
    const highRisk = pregnantWomen.filter((p) => p.risk === 'High Risk').length;
    const normalPreg = pregnantWomen.length - highRisk;
    const upToDateVaccines = vaccines.filter((v) => v.status === 'Up to Date').length;
    const overdueVaccines = vaccines.length - upToDateVaccines;
    const inStockMeds = medicines.filter((m) => m.status === 'In Stock').length;
    const lowStockMeds = medicines.filter((m) => m.status === 'Low Stock').length;
    const outStockMeds = medicines.filter((m) => m.status === 'Out of Stock').length;
    const vitalCount =
      (dailyReports.marriage?.length ?? 0) +
      (dailyReports.birth?.length ?? 0) +
      (dailyReports.death?.length ?? 0);

    return {
      completedVisits,
      pendingVisits,
      highRisk,
      normalPreg,
      upToDateVaccines,
      overdueVaccines,
      inStockMeds,
      lowStockMeds,
      outStockMeds,
      vitalCount,
    };
  }, [visits, pregnantWomen, vaccines, medicines, dailyReports]);

  const moduleBars = [
    { id: 'visits', label: L('गृहभेटी', 'भेंट', 'Visits'), count: visits.length, color: '#1A9E5C' },
    { id: 'maternal', label: L('महिला', 'महिला', 'Mahila'), count: pregnantWomen.length, color: '#D81B60' },
    { id: 'vaccine', label: L('लसीकरण', 'टीका', 'Vaccines'), count: vaccines.length, color: '#00897B' },
    { id: 'child-health', label: L('बाल आरोग्य', 'बाल स्वास्थ्य', 'Child'), count: childRecords.length, color: '#1565C0' },
    { id: 'family-planning', label: L('कुटुंब नियोजन', 'परिवार नियोजन', 'FP'), count: familyPlanning.length, color: '#7B2FBE' },
    { id: 'beneficiaries', label: L('लाभार्थी', 'लाभार्थी', 'Beneficiaries'), count: beneficiaries.length, color: '#0288D1' },
    { id: 'schemes', label: L('योजना', 'योजना', 'Schemes'), count: enrolledSchemes.length, color: '#FF6B2B' },
    { id: 'daily-report', label: L('दैनिक नोंद', 'दैनिक', 'Vitals'), count: stats.vitalCount, color: '#37474F' },
  ];

  const maxBar = Math.max(4, ...moduleBars.map((b) => b.count));

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Visits', visits.length],
      ['Completed Visits', stats.completedVisits],
      ['Pregnant Women', pregnantWomen.length],
      ['High Risk Mothers', stats.highRisk],
      ['Vaccines Up To Date', stats.upToDateVaccines],
      ['Vaccines Overdue', stats.overdueVaccines],
      ['Medicines In Stock', stats.inStockMeds],
      ['Medicines Low/Out', stats.lowStockMeds + stats.outStockMeds],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'asha_analysis_report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const insights = [
    stats.overdueVaccines > 0 && {
      title: L(
        `${stats.overdueVaccines} बालकांचे लसीकरण प्रलंबित आहे`,
        `${stats.overdueVaccines} बच्चों का टीकाकरण बाकी है`,
        `${stats.overdueVaccines} child vaccination(s) overdue`
      ),
      color: '#E53935',
      bg: '#FFEBEE',
      route: 'vaccine',
    },
    stats.highRisk > 0 && {
      title: L(
        `${stats.highRisk} उच्च धोका गर्भवती महिलांचे निरीक्षण आवश्यक`,
        `${stats.highRisk} उच्च जोखिम गर्भवती महिलाओं पर ध्यान आवश्यक`,
        `${stats.highRisk} high-risk pregnancy case(s) need follow-up`
      ),
      color: '#D81B60',
      bg: '#FCE4EC',
      route: 'maternal',
    },
    stats.lowStockMeds + stats.outStockMeds > 0 && {
      title: L(
        `${stats.lowStockMeds + stats.outStockMeds} औषधांचा साठा कमी किंवा संपला आहे`,
        `${stats.lowStockMeds + stats.outStockMeds} दवाओं का स्टॉक कम या समाप्त है`,
        `${stats.lowStockMeds + stats.outStockMeds} medicine(s) low or out of stock`
      ),
      color: '#FF6B2B',
      bg: '#FFF0EA',
      route: 'medicine',
    },
  ].filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={22} color="#1A9E5C" /> {t('navAnalysis')}
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            {L(
              'आरोग्य सेवा, लसीकरण, मातृ काळजी आणि औषध साठ्याचे थेट विश्लेषण',
              'स्वास्थ्य सेवाओं, टीकाकरण, मातृ देखभाल और दवा स्टॉक का लाइव विश्लेषण',
              'Live analytics across home visits, maternal care, vaccines & medicine stock'
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="nav-pill-btn" onClick={exportCsv}>
            <Download size={15} /> {t('exportCsv')}
          </button>
          <button type="button" className="nav-pill-btn" onClick={() => window.print()}>
            <Printer size={15} /> {t('print')}
          </button>
        </div>
      </div>

      <BackButton />

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: L('सर्व विभाग', 'सभी विभाग', 'All Modules') },
          { id: 'health', label: L('मातृ व बाल आरोग्य', 'मातृ एवं बाल स्वास्थ्य', 'Maternal & Child') },
          { id: 'stock', label: L('औषधे व भेटी', 'दवा व भेंट', 'Stock & Visits') },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setSelectedMetric(f.id)}
            className={`lang-btn ${selectedMetric === f.id ? 'active' : ''}`}
            style={{ border: '1px solid var(--border)', padding: '7px 14px', background: selectedMetric === f.id ? 'var(--green)' : '#fff' }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>{L('गृहभेट पूर्णता', 'भेंट पूर्णता', 'Visit Completion')}</span>
            <Home size={17} color="#1A9E5C" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#1A9E5C', marginTop: 6 }}>
            {visits.length ? Math.round((stats.completedVisits / visits.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.completedVisits}/{visits.length} {t('completed')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>{L('उच्च धोका माता', 'उच्च जोखिम माताएं', 'High-Risk Mothers')}</span>
            <HeartPulse size={17} color="#D81B60" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#D81B60', marginTop: 6 }}>
            {stats.highRisk}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {pregnantWomen.length} {L('एकूण नोंदणीकृत', 'कुल पंजीकृत', 'total registered')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>{L('लसीकरण प्रमाण', 'टीकाकरण दर', 'Vaccine Coverage')}</span>
            <Syringe size={17} color="#00897B" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#00897B', marginTop: 6 }}>
            {vaccines.length ? Math.round((stats.upToDateVaccines / vaccines.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.overdueVaccines} {t('overdue')}
          </div>
        </div>

        <div className="form-card" style={{ padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>{L('औषध उपलब्धता', 'दवा उपलब्धता', 'Stock Availability')}</span>
            <Pill size={17} color="#FF6B2B" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FF6B2B', marginTop: 6 }}>
            {medicines.length ? Math.round((stats.inStockMeds / medicines.length) * 100) : 0}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {stats.lowStockMeds + stats.outStockMeds} {t('lowOut')}
          </div>
        </div>
      </div>

      {/* Donut Ring Breakdowns */}
      {(selectedMetric === 'all' || selectedMetric === 'health' || selectedMetric === 'stock') && (
        <div className="form-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={17} color="#1A9E5C" /> {L('प्रमुख आरोग्य निर्देशांक', 'प्रमुख स्वास्थ्य संकेतक', 'Key Health Indicators')}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
            <DonutChart
              value={stats.completedVisits}
              total={visits.length}
              color="#1A9E5C"
              label={t('navVisits')}
              sub={`${stats.completedVisits} ${t('completed')} • ${stats.pendingVisits} ${t('pending')}`}
            />
            <DonutChart
              value={stats.upToDateVaccines}
              total={vaccines.length}
              color="#00897B"
              label={t('navVaccine')}
              sub={`${stats.upToDateVaccines} ${t('upToDate')} • ${stats.overdueVaccines} ${t('overdue')}`}
            />
            <DonutChart
              value={stats.normalPreg}
              total={pregnantWomen.length}
              color="#D81B60"
              label={t('navMahila')}
              sub={`${stats.normalPreg} ${t('normal')} • ${stats.highRisk} ${t('highRisk')}`}
            />
          </div>
        </div>
      )}

      {/* Module Activity Bar Chart */}
      {(selectedMetric === 'all' || selectedMetric === 'health') && (
        <div className="form-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={17} color="#1565C0" /> {L('विभागनिहाय नोंदी तुलना', 'विभागवार रिकॉर्ड तुलना', 'Module-wise Records Comparison')}
          </h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 185, overflowX: 'auto', paddingTop: 18 }}>
            {moduleBars.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onNavigate(b.id)}
                style={{
                  flex: '1 0 64px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 800, color: b.color }}>{b.count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 42,
                    height: `${Math.max(10, Math.round((b.count / maxBar) * 120))}px`,
                    background: b.color,
                    borderRadius: '8px 8px 3px 3px',
                    transition: 'height 0.35s ease',
                  }}
                />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textAlign: 'center' }}>
                  {b.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Medicine Stock Health + Actionable Alerts */}
      <div className="grid-2">
        <div className="form-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 800 }}>
            {L('औषध साठा स्थिती', 'दवा स्टॉक स्थिति', 'Medicine Stock Breakdown')}
          </h3>
          {[
            { label: t('inStock'), count: stats.inStockMeds, color: '#1A9E5C' },
            { label: t('lowStock'), count: stats.lowStockMeds, color: '#FF6B2B' },
            { label: t('outOfStock'), count: stats.outStockMeds, color: '#E53935' },
          ].map((row) => (
            <div key={row.label} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                <span>{row.label}</span>
                <span style={{ color: row.color }}>{row.count}</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${medicines.length ? Math.round((row.count / medicines.length) * 100) : 0}%`,
                    background: row.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="form-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 800 }}>
            {L('तात्काळ कृती सूचना', 'तत्काल कार्रवाई अलर्ट', 'Priority Action Insights')}
          </h3>
          {insights.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0D7A45', fontSize: 13, fontWeight: 600 }}>
              <CheckCircle2 size={18} />
              {L('सर्व कामे अद्ययावत आहेत!', 'सभी कार्य अद्यतन हैं!', 'All tasks are up to date!')}
            </div>
          ) : (
            <div className="stack-12">
              {insights.map((ins, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onNavigate(ins.route)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1px solid ${ins.color}33`,
                    background: ins.bg,
                    color: ins.color,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} />
                    {ins.title}
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
