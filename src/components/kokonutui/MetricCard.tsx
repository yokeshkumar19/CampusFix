import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

export interface MetricCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  colorTheme?: 'terracotta' | 'amber' | 'emerald' | 'blue';
  isActive?: boolean;
  onClick?: () => void;
  showTrendChart?: boolean;
  className?: string;
}

/**
 * Kokonut UI Animated Metric KPI Card
 * Features spring hover elevation, animated live status dot, clean typography,
 * and optional trend wave (hidden when historical data is insufficient).
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtitle,
  trend,
  trendDirection = 'neutral',
  colorTheme = 'terracotta',
  isActive = false,
  onClick,
  showTrendChart = false,
  className,
}) => {
  const themeStyles = {
    terracotta: {
      dot: 'bg-[#E84A27]',
      ring: 'bg-[#E84A27]/20',
      sparkline: '#E84A27',
      badge: 'text-[#E84A27] bg-[#FFECE5] border-[#F5D8C7]',
    },
    amber: {
      dot: 'bg-[#D97706]',
      ring: 'bg-[#D97706]/20',
      sparkline: '#D97706',
      badge: 'text-[#B45309] bg-[#FEF3C7] border-[#FDE68A]',
    },
    emerald: {
      dot: 'bg-[#16A34A]',
      ring: 'bg-[#16A34A]/20',
      sparkline: '#16A34A',
      badge: 'text-[#15803D] bg-[#DCFCE7] border-[#BBF7D0]',
    },
    blue: {
      dot: 'bg-[#2563EB]',
      ring: 'bg-[#2563EB]/20',
      sparkline: '#2563EB',
      badge: 'text-[#1D4ED8] bg-[#DBEAFE] border-[#BFDBFE]',
    },
  }[colorTheme];

  return (
    <motion.div
      role="button"
      tabIndex={0}
      whileHover={{ y: -2, transition: { duration: 0.15, ease: 'easeOut' } }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        'group relative bg-[#FFFBF7] p-4 sm:p-4.5 rounded-xl border border-[#EBD0C2] flex flex-col justify-between overflow-hidden',
        'transition-[border-color,box-shadow,background-color] duration-150 cursor-pointer select-none',
        'hover:border-[#E0BCA9] hover:shadow-xs',
        'focus-visible:outline-2 focus-visible:outline-[#E84A27] focus-visible:outline-offset-1',
        isActive && 'ring-2 ring-[#E84A27] border-[#E84A27] bg-[#FFF8F3] shadow-xs',
        className
      )}
    >
      {/* Background ambient glow effect on hover */}
      <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-[#FAEAE0]/40 blur-xl pointer-events-none group-hover:scale-150 transition-transform duration-500" />

      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', themeStyles.dot)} />
            <span className={cn('relative inline-flex rounded-full h-2 w-2', themeStyles.dot)} />
          </span>
          <span className="text-xs font-semibold text-[#3B1F14] truncate tracking-tight">{label}</span>
        </div>

        {trend && (
          <span className={cn('text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border shrink-0', themeStyles.badge)}>
            {trendDirection === 'up' && '↑ '}
            {trendDirection === 'down' && '↓ '}
            {trend}
          </span>
        )}
      </div>

      {/* Main Metric Value */}
      <div className="mt-3 mb-2 relative z-10 flex items-baseline justify-between">
        <span className="text-3xl font-extrabold font-mono text-[#3B1F14] tabular-nums tracking-tight">
          {value}
        </span>

        {/* Decorative mini sparkline curve: only displayed when there is sufficient historical data */}
        {showTrendChart && (
          <svg className="w-16 h-7 opacity-35 group-hover:opacity-75 transition-opacity duration-300 shrink-0" viewBox="0 0 64 24" fill="none">
            <path
              d="M2 18 C 12 18, 16 6, 26 10 C 36 14, 42 4, 52 8 C 58 10, 60 4, 62 3"
              stroke={themeStyles.sparkline}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Bottom Subtitle & Interactive State */}
      <div className="text-[11px] text-[#7D4D38] font-normal truncate relative z-10 flex items-center justify-between pt-1 border-t border-[#F5E6DC]/70">
        <span className="truncate">{subtitle}</span>
        {isActive ? (
          <span className="text-[#E84A27] font-semibold text-[10px] shrink-0 ml-1">
            Active filter
          </span>
        ) : (
          <span className="text-[#E84A27] opacity-0 group-hover:opacity-100 transition-opacity duration-150 font-semibold text-[10px] shrink-0 ml-1">
            Filter →
          </span>
        )}
      </div>
    </motion.div>
  );
};
