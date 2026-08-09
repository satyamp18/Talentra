import React from 'react';

interface MatchBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export const MatchBadge: React.FC<MatchBadgeProps> = ({ score, size = 'md' }) => {
  let bgColor = 'bg-primary-brand text-surface';
  if (score >= 90) {
    bgColor = 'bg-[#315C4A] text-[#FAF9F6] border border-[#718D68]';
  } else if (score >= 75) {
    bgColor = 'bg-[#718D68] text-[#FAF9F6]';
  } else {
    bgColor = 'bg-[#C9963E] text-[#FAF9F6]';
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-semibold rounded-md',
    md: 'px-3 py-1 text-sm font-bold rounded-lg shadow-sm',
    lg: 'px-4 py-1.5 text-base font-extrabold rounded-xl shadow',
  };

  return (
    <span className={`inline-flex items-center gap-1 font-mono tracking-tight ${bgColor} ${sizeClasses[size]}`}>
      <span>{Math.round(score)}%</span>
      <span className="text-[0.7em] uppercase tracking-wider font-sans font-medium opacity-90">MATCH</span>
    </span>
  );
};
