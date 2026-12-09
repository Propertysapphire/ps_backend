import React from 'react';

export const StatusBadge = ({ status, statusType = 'ready', className = '' }) => {
  const getBadgeStyle = () => {
    switch (statusType) {
      case 'ready':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'new':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'ongoing':
      default:
        return 'bg-blue-50 text-blue-800 border-blue-200';
    }
  };

  return (
    <span
      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getBadgeStyle()} ${className}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
