import React from 'react';
import type { IssueReport } from '../../types/issue';
import { StatusBadge } from '../common/StatusBadge';
import { UrgencyBadge } from '../common/UrgencyBadge';
import { Button } from '../common/Button';
import { AnimatedIncidentCard } from '../kokonutui/AnimatedIncidentCard';

interface IncidentTableProps {
  issues: IssueReport[];
  onSelectIssue: (id: string) => void;
  onStatusClick?: (issue: IssueReport) => void;
  isAdmin?: boolean;
  isLoading?: boolean;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  onReportIssue?: () => void;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  issues,
  onSelectIssue,
  onStatusClick,
  isAdmin = false,
  isLoading = false,
  hasActiveFilters = false,
  onResetFilters,
  onReportIssue,
}) => {
  // 1. Loading State (prevent misleading empty state while data is loading)
  if (isLoading) {
    return (
      <div className="py-16 px-6 text-center bg-[#FFFBF7] border border-[#EBD0C2] rounded-xl shadow-2xs space-y-4">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#EBD0C2] border-t-[#E84A27] rounded-full animate-spin" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#3B1F14]">Loading incident reports...</p>
          <p className="text-xs text-[#7D4D38]">Retrieving live facilities records from operations directory.</p>
        </div>
      </div>
    );
  }

  // 2. Empty State (distinguish filter mismatches from genuinely empty reports)
  if (issues.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="py-14 px-6 text-center bg-[#FFFBF7] border border-[#EBD0C2] rounded-xl shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAEAE0] border border-[#E0BCA9] text-[#E84A27] flex items-center justify-center mx-auto shadow-2xs">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <p className="text-sm font-bold text-[#3B1F14]">No matching incident reports</p>
            <p className="text-xs text-[#7D4D38] leading-relaxed">
              No work orders match your active search keyword, trade category, or status filter. Try clearing your search or resetting filters.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onResetFilters && (
              <Button variant="outline" size="sm" onClick={onResetFilters}>
                Reset all filters
              </Button>
            )}
            {onReportIssue && (
              <Button variant="primary" size="sm" onClick={onReportIssue}>
                + Report an issue
              </Button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="py-14 px-6 text-center bg-[#FFFBF7] border border-[#EBD0C2] rounded-xl shadow-2xs space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center mx-auto shadow-2xs">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <p className="text-sm font-bold text-[#3B1F14]">No incident reports on file</p>
          <p className="text-xs text-[#7D4D38] leading-relaxed">
            There are currently no active maintenance or facilities work orders registered for this department. Everything is operating normally.
          </p>
        </div>
        {onReportIssue && (
          <div className="pt-1">
            <Button variant="primary" size="sm" onClick={onReportIssue}>
              + Report an issue
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#FFFBF7] border border-[#EBD0C2] rounded-xl overflow-hidden shadow-2xs">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-[#FAEAE0] border-b border-[#EBD0C2] text-[#3B1F14] font-medium text-xs">
              <th scope="col" className="py-3 px-4 w-32">Ticket</th>
              <th scope="col" className="py-3 px-4">Status</th>
              <th scope="col" className="py-3 px-4">Incident summary</th>
              <th scope="col" className="py-3 px-4">Venue</th>
              <th scope="col" className="py-3 px-4">Category</th>
              <th scope="col" className="py-3 px-4">Priority</th>
              <th scope="col" className="py-3 px-4 w-28 text-right">Reported</th>
              {isAdmin && <th scope="col" className="py-3 px-4 w-32 text-right">Admin action</th>}
              <th scope="col" className="py-3 px-4 w-12 text-right"><span className="sr-only">Inspect</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5E6DC]">
            {issues.map((issue) => {
              const formattedDate = new Date(issue.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              });

              return (
                <tr
                  key={issue.id}
                  onClick={() => onSelectIssue(issue.id)}
                  className="group hover:bg-[#FFF8F4] transition-colors duration-150 cursor-pointer"
                >
                  {/* ID */}
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#3B1F14] group-hover:text-[#E84A27] whitespace-nowrap">
                    {issue.id}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={issue.status} size="sm" />
                  </td>

                  {/* Title & Preview */}
                  <td className="py-3.5 px-4 max-w-sm">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectIssue(issue.id);
                      }}
                      className="text-left font-medium text-[#3B1F14] text-sm group-hover:text-[#E84A27] transition-colors truncate block w-full focus:outline-none focus-visible:underline"
                    >
                      {issue.title}
                    </button>
                  </td>

                  {/* Campus Location */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-[#633B2B]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-[#3B1F14] text-sm block">{issue.building}</span>
                      {issue.department && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FFF5EF] text-[#E84A27] border border-[#EBD0C2] shrink-0">
                          {issue.department}
                        </span>
                      )}
                    </div>
                    <span className="text-[#7D4D38] block text-xs mt-0.5">{issue.specificLocation}</span>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-md bg-[#FAEAE0] text-[#3B1F14] font-normal text-xs border border-[#EBD0C2]">
                      {issue.category}
                    </span>
                  </td>

                  {/* Priority */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <UrgencyBadge urgency={issue.urgency} />
                  </td>

                  {/* Submission Date */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-right font-mono text-xs text-[#7D4D38] tabular-nums">
                    {formattedDate}
                  </td>

                  {/* Admin Direct Action */}
                  {isAdmin && (
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      {onStatusClick ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStatusClick(issue);
                          }}
                          className="text-xs font-medium text-[#E84A27] hover:text-[#D43C1B] hover:underline"
                        >
                          Change status
                        </button>
                      ) : (
                        <span className="text-xs text-[#7D4D38]">&mdash;</span>
                      )}
                    </td>
                  )}

                  {/* Action arrow */}
                  <td className="py-3.5 px-4 text-right text-xs text-[#A87B68] group-hover:text-[#E84A27]">
                    →
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (Kokonut UI Animated Incident Cards) */}
      <div className="md:hidden p-3 space-y-2.5">
        {issues.map((issue) => (
          <AnimatedIncidentCard
            key={issue.id}
            issue={issue}
            onSelect={onSelectIssue}
            isAdmin={isAdmin}
            onStatusClick={onStatusClick}
          />
        ))}
      </div>
    </div>
  );
};
