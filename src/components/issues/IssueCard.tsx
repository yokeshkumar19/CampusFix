import React from 'react';
import type { IssueReport } from '../../types/issue';
import { StatusBadge } from '../common/StatusBadge';
import { UrgencyBadge } from '../common/UrgencyBadge';

interface IssueCardProps {
  issue: IssueReport;
  onSelect: (id: string) => void;
}

export const IssueCard: React.FC<IssueCardProps> = ({ issue, onSelect }) => {
  const formattedDate = new Date(issue.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article
      onClick={() => onSelect(issue.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(issue.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View report ${issue.id}: ${issue.title}`}
      className="bg-white rounded-lg border border-slate-200/90 p-5 hover:border-slate-300 hover:shadow-xs transition-all duration-150 cursor-pointer flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
    >
      <div>
        {/* Top meta row */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-500 tracking-tight">
              {issue.id}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500">{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <UrgencyBadge urgency={issue.urgency} />
            <StatusBadge status={issue.status} size="sm" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 tracking-tight leading-snug line-clamp-2 hover:text-blue-700 transition-colors">
          {issue.title}
        </h3>

        {/* Location & category */}
        <div className="mt-2 text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-slate-800">{issue.building}</span>
          <span className="text-slate-300">•</span>
          <span>{issue.specificLocation}</span>
        </div>

        {/* Description snippet */}
        <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {issue.description}
        </p>
      </div>

      {/* Card footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
            {issue.category}
          </span>
          {issue.imageUrl && (
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Photo
            </span>
          )}
        </div>

        <span className="text-blue-700 font-semibold group-hover:underline flex items-center gap-1">
          View Details →
        </span>
      </div>
    </article>
  );
};
