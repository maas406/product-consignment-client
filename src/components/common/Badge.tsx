import React from 'react';
import { getStatusBadgeClass } from '../../utils/formatters';

interface BadgeProps {
  status: string;
  label?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ status, label, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';
  const colorClass = getStatusBadgeClass(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full capitalize tracking-wider ${sizeClass} ${colorClass}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
      {label || status.toLowerCase().replace(/_/g, ' ')}
    </span>
  );
};
