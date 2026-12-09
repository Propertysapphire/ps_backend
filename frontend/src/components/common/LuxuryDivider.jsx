import React from 'react';

export const LuxuryDivider = ({ className = '' }) => {
  return (
    <div className={`flex items-center justify-center gap-4 my-3 ${className}`}>
      <div className="h-px w-16 bg-gradient-to-r from-transparent to-[#C6A15B]" />
      <svg
        className="w-4 h-4 text-[#C6A15B]"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M10 2l2.5 5.5L18 8.5l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-1L10 2z" />
      </svg>
      <div className="h-px w-16 bg-gradient-to-r from-[#C6A15B] to-transparent" />
    </div>
  );
};

export default LuxuryDivider;
