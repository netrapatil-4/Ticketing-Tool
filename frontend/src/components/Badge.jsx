import React from 'react';

const base =
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors duration-150';

const variants = {
  priority: {
    Low: 'bg-green-50 text-green-700 border-green-100',
    Medium: 'bg-amber-50 text-amber-700 border-amber-100',
    High: 'bg-red-50 text-red-700 border-red-100',
  },
  status: {
    New: 'bg-blue-50 text-blue-700 border-blue-100',
    Assigned: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    InProgress: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Closed: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  sla: {
    Breached: 'bg-rose-50 text-rose-700 border-rose-100 animate-pulse',
    Ok: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
};

const Badge = ({ type, value }) => {
  const styles = variants[type]?.[value] || 'bg-gray-100 text-gray-600 border-gray-200';
  return <span className={`${base} ${styles}`}>{value}</span>;
};

export default Badge;

