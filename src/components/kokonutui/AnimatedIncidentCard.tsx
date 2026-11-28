import React from 'react';
import { motion } from 'motion/react';
import type { IssueReport } from '../../types/issue';
import { StatusBadge } from '../common/StatusBadge';
import { UrgencyBadge } from '../common/UrgencyBadge';
import { cn } from '../../lib/utils';

export interface AnimatedIncidentCardProps {
  issue: IssueReport;
  onSelect: (id: string) => void;
  isAdmin?: boolean;
  onStatusClick?: (issue: IssueReport) => void;
  className?: string;
}

/**
 * Kokonut UI Animated Incident Card
 * Features spring hover lift, priority edge accent, live status dot, and interactive triage actions.
 */
export const AnimatedIncidentCard: React.FC<AnimatedIncidentCardProps> = ({
  issue,
  onSelect,
  isAdmin,
  onStatusClick,
  className,
}) => {
  const urgencyBorderColor = {
    critical: 'border-l-[#B91C1C]',
    high: 'border-l-[#E84A27]',
    medium: 'border-l-[#D97706]',
    low: 'border-l-[#2563EB]',
  }[issue.urgency] || 'border-l-[#E0BCA9]';

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.18, ease: 'easeOut' } }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(issue.id)}
      className={cn(
        'group bg-[#FFFBF7] p-4.5 rounded-xl border border-[#EBD0C2] border-l-4 shadow-2xs space-y-3',
        'hover:border-[#E0BCA9] hover:shadow-sm transition-[border-color,box-shadow,background-color] duration-200 cursor-pointer select-none',
        urgencyBorderColor,
        className
      )}
    >
      {/* Top Header: ID & Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#3B1F14] group-hover:text-[#E84A27] transition-colors">
            {issue.id}
          </span>
          {issue.department && (
            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#FFF5EF] text-[#E84A27] border border-[#EBD0C2] shrink-0 truncate max-w-[150px]">
              {issue.department}
            </span>
          )}
        </div>
        <StatusBadge status={issue.status} size="sm" />
      </div>

      {/* Title */}
      <h3 className="font-semibold text-[#3B1F14] text-sm leading-snug group-hover:text-[#E84A27] transition-colors">
        {issue.title}
      </h3>

      {/* Venue & Urgency Row */}
      <div className="flex items-center justify-between text-xs text-[#7D4D38] pt-0.5">
        <div className="flex items-center gap-1.5 truncate max-w-[220px]">
          <svg className="w-3.5 h-3.5 text-[#A0705B] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <span className="truncate">{issue.building}</span>
          <span className="text-[#A0705B]">•</span>
          <span className="truncate text-[11px] text-[#A0705B]">{issue.floorZone}</span>
        </div>
        <UrgencyBadge urgency={issue.urgency} />
      </div>

      {/* Admin Action Row */}
      {isAdmin && onStatusClick && (
        <div className="pt-2.5 border-t border-[#F5E6DC] flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#7D4D38] truncate max-w-[150px]">
            {issue.assignedTechnician ? `Tech: ${issue.assignedTechnician}` : 'Unassigned'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStatusClick(issue);
            }}
            className="text-xs font-semibold text-[#E84A27] hover:text-[#D43C1B] hover:underline py-1 px-2.5 rounded-md hover:bg-[#FAEAE0] active:bg-[#F5D8C7] transition-colors cursor-pointer"
          >
            Change status →
          </button>
        </div>
      )}
    </motion.div>
  );
};
