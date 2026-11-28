import React from 'react';
import type { IssueStatus } from '../../types/issue';

interface StatusBadgeProps {
  status: IssueStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const configs: Record<
    IssueStatus,
    { label: string; bg: string; text: string; border: string; dot: string }
  > = {
    submitted: {
      label: 'Submitted',
      bg: 'bg-[#FAEAE0]',
      text: 'text-[#5C4033]',
      border: 'border-[#EBD0C2]',
      dot: 'bg-[#7D4D38]',
    },
    under_review: {
      label: 'Under review',
      bg: 'bg-[#FFF0E6]',
      text: 'text-[#9A4B1A]',
      border: 'border-[#FFC9A8]',
      dot: 'bg-[#FF8A5B]',
    },
    in_progress: {
      label: 'In progress',
      bg: 'bg-[#FFECE5]',
      text: 'text-[#9E2B10]',
      border: 'border-[#FFB296]',
      dot: 'bg-[#E84A27]',
    },
    resolved: {
      label: 'Resolved',
      bg: 'bg-[#EBF7EE]',
      text: 'text-[#1E5733]',
      border: 'border-[#C5E8CE]',
      dot: 'bg-[#20834B]',
    },
  };

  const cfg = configs[status];
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5 gap-1.5' : 'text-xs px-2.5 py-1 gap-2';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-md border ${cfg.bg} ${cfg.text} ${cfg.border} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
};
