import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: 'indigo' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan';
}

const colorStyles = {
  indigo: {
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20 hover:border-indigo-500/40',
    iconBg: 'bg-indigo-500/20 text-indigo-400',
    glow: 'from-indigo-500/10 via-transparent to-transparent',
  },
  emerald: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20 hover:border-emerald-500/40',
    iconBg: 'bg-emerald-500/20 text-emerald-400',
    glow: 'from-emerald-500/10 via-transparent to-transparent',
  },
  amber: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20 hover:border-amber-500/40',
    iconBg: 'bg-amber-500/20 text-amber-400',
    glow: 'from-amber-500/10 via-transparent to-transparent',
  },
  violet: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20 hover:border-violet-500/40',
    iconBg: 'bg-violet-500/20 text-violet-400',
    glow: 'from-violet-500/10 via-transparent to-transparent',
  },
  rose: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20 hover:border-rose-500/40',
    iconBg: 'bg-rose-500/20 text-rose-400',
    glow: 'from-rose-500/10 via-transparent to-transparent',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20 hover:border-cyan-500/40',
    iconBg: 'bg-cyan-500/20 text-cyan-400',
    glow: 'from-cyan-500/10 via-transparent to-transparent',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  description,
  trend,
  color = 'indigo',
}) => {
  const style = colorStyles[color];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-card text-card-foreground backdrop-blur-xl border border-border p-6 transition-all duration-300 hover:border-primary/40`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${style.glow} rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
          <h3 className="mt-2 text-2xl lg:text-3xl font-extrabold text-card-foreground tracking-tight">{value}</h3>
          {trend && (
            <p
              className={`mt-2 text-xs font-semibold flex items-center gap-1 ${
                trend.isPositive ? 'text-emerald-500' : 'text-destructive'
              }`}
            >
              <span>{trend.isPositive ? '↑' : '↓'}</span>
              <span>{trend.value}</span>
            </p>
          )}
          {description && !trend && (
            <p className="mt-2 text-xs text-muted-foreground font-medium">{description}</p>
          )}
        </div>
        <div className={`p-3.5 rounded-xl ${style.iconBg} shadow-inner`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
