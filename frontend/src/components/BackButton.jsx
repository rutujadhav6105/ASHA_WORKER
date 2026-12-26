import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ROUTE_ACCENT_COLORS = {
  dashboard: '#1A9E5C',
  analysis: '#1A9E5C',
  more: '#1A9E5C',
  visits: '#1A9E5C',
  maternal: '#D81B60',
  vaccine: '#00897B',
  'child-health': '#1565C0',
  'senior-care': '#0288D1',
  'family-planning': '#7B2FBE',
  'birth-spacing': '#7B2FBE',
  'bpl-list': '#D97706',
  medicine: '#FF6B2B',
  earnings: '#7B2FBE',
  'daily-report': '#37474F',
  registers: '#0D7A45',
  reports: '#5C6BC0',
  schemes: '#FF6B2B',
  notifications: '#E53935',
  whatsapp: '#1A9E5C',
  profile: '#1A9E5C',
  supervisor: '#1565C0',
  'sup-asha-workers': '#1565C0',
  'sup-performance': '#0288D1',
  'sup-review': '#0288D1',
  'sup-beneficiary': '#00897B',
  'sup-pregnancy': '#D81B60',
  'sup-immunization': '#1A9E5C',
  'sup-pending': '#E65100',
  'sup-visits': '#7B2FBE',
  'sup-attendance': '#37474F',
  'sup-reports': '#FF6B2B',
  'sup-training': '#00695C',
  'sup-grievances': '#C62828',
};

export default function BackButton({ onClick, color }) {
  const { t, goBackDash, dashRoute, user } = useApp();

  const isSupervisor = user?.role === 'supervisor';
  const isSupervisorHome =
    isSupervisor && (dashRoute === 'dashboard' || dashRoute === 'analysis');
  const accent =
    color ||
    (isSupervisorHome ? '#1565C0' : ROUTE_ACCENT_COLORS[dashRoute]) ||
    '#1A9E5C';

  return (
    <div>
      <button
        type="button"
        onClick={onClick || goBackDash}
        className="nav-pill-btn back-btn-themed"
        style={{ '--page-accent': accent }}
      >
        <ArrowLeft size={15} />
        <span>{t('back')}</span>
      </button>
    </div>
  );
}
