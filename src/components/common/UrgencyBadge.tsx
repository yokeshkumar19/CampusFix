import React from 'react';
import type { IssueUrgency } from '../../types/issue';

interface UrgencyBadgeProps {
  urgency: IssueUrgency;
}

export const UrgencyBadge: React.FC<UrgencyBadgeProps> = ({ urgency }) => {
  const configs: Record<IssueUrgency, { label: string; style: string }> = {
    low: {
      label: 'Routine',
      style: 'bg-[#FAEAE0] text-[#5C4033] border-[#EBD0C2]',
    },
    medium: {
      label: 'Medium',
      style: 'bg-[#FFF0E6] text-[#9A4B1A] border-[#FFC9A8]',
    },
    high: {
      label: 'High priority',
      style: 'bg-[#FFECE5] text-[#9E2B10] border-[#FFB296] font-medium',
    },
    critical: {
      label: 'Critical hazard',
      style: 'bg-[#FCE8E5] text-[#8C1B06] border-[#F59E90] font-semibold',
    },
  };

  const cfg = configs[urgency];

  return (
    <span
      className={`inline-flex items-center text-xs font-mono px-2 py-0.5 rounded-md border ${cfg.style}`}
    >
      {cfg.label}
    </span>
  );
};
