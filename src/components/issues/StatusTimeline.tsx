import React from 'react';
import type { TimelineEvent, IssueStatus } from '../../types/issue';
import { StatusBadge } from '../common/StatusBadge';

interface StatusTimelineProps {
  timeline: TimelineEvent[];
  currentStatus: IssueStatus;
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ timeline }) => {
  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {timeline.map((event, idx) => {
          const isLast = idx === timeline.length - 1;
          const dateStr = new Date(event.timestamp).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });

          return (
            <li key={event.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-[#EBD0C2]"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex items-start space-x-3.5">
                  {/* Status dot */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF4EC] border-2 border-white ring-1 ring-[#E0BCA9] shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#E84A27]" />
                  </div>

                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={event.status} size="sm" />
                        <span className="text-xs font-semibold text-[#3B1F14]">{event.author}</span>
                        <span className="text-xs text-[#7D4D38]">({event.role})</span>
                      </div>
                      <time className="text-xs font-mono text-[#7D4D38] tabular-nums">{dateStr}</time>
                    </div>

                    <p className="mt-2 text-sm text-[#3B1F14] leading-relaxed bg-[#FFF8F4] p-3.5 rounded-lg border border-[#EBD0C2]">
                      {event.note}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
