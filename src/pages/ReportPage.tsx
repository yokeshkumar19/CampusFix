import React, { useState } from 'react';
import { ReportFormContainer } from '../components/forms/ReportFormContainer';
import type { IssueReport } from '../types/issue';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';

interface ReportPageProps {
  onNavigate: (page: 'landing' | 'report' | 'my_reports' | 'detail' | 'admin') => void;
  onSelectIssue: (id: string) => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({ onNavigate, onSelectIssue }) => {
  const [createdReport, setCreatedReport] = useState<IssueReport | null>(null);

  const handleSuccess = (report: IssueReport) => {
    setCreatedReport(report);
  };

  const handleReset = () => {
    setCreatedReport(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="border-b border-[#EBD0C2] pb-5">
        <div className="flex items-center gap-2 text-xs text-[#7D4D38] font-mono mb-1">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="hover:text-[#3B1F14] transition-colors"
          >
            Operations hub
          </button>
          <span>/</span>
          <span className="text-[#3B1F14] font-medium">Incident intake</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B1F14] tracking-tight">
          Report Campus Infrastructure Issue
        </h1>
        <p className="text-sm text-[#633B2B] mt-1 leading-relaxed">
          Submit equipment failures, electrical sparks, leaks, or accessibility barriers for immediate facilities triage.
        </p>
      </div>

      {/* Success Receipt State */}
      {createdReport ? (
        <div
          role="region"
          aria-label="Incident submission receipt"
          className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-7 shadow-2xs space-y-5 animate-modal-in"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#20834B]/15 text-[#20834B] flex items-center justify-center font-bold text-base shrink-0">
              &#10003;
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-[#20834B] font-mono">
                Work order logged
              </span>
              <h2 className="text-lg font-bold text-[#3B1F14] tracking-tight">
                Incident queued for physical plant dispatch
              </h2>
              <p className="text-sm text-[#633B2B] leading-relaxed">
                Ticket reference created. You can track engineer assignment, lockout status, and resolution progress.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF8F4] border border-[#EBD0C2] space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-[#F5E6DC] pb-2">
              <span className="text-[#7D4D38] font-medium">Ticket reference:</span>
              <span className="font-mono font-semibold text-[#3B1F14] text-sm">
                {createdReport.id}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-[#F5E6DC] pb-2">
              <span className="text-[#7D4D38] font-medium">Initial status:</span>
              <StatusBadge status={createdReport.status} size="sm" />
            </div>
            <div className="flex items-center justify-between border-b border-[#F5E6DC] pb-2">
              <span className="text-[#7D4D38] font-medium">Venue / location:</span>
              <span className="font-medium text-[#3B1F14]">
                {createdReport.building} • {createdReport.specificLocation}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#7D4D38] font-medium">Category & urgency:</span>
              <span className="font-medium text-[#3B1F14]">
                {createdReport.category} ({createdReport.urgency})
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => onSelectIssue(createdReport.id)}
            >
              View ticket audit dossier →
            </Button>
            <Button
              variant="outline"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => onNavigate('my_reports')}
            >
              Campus work order registry
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full sm:w-auto"
              onClick={handleReset}
            >
              Submit another report
            </Button>
          </div>
        </div>
      ) : (
        <ReportFormContainer
          onSuccess={handleSuccess}
          onCancel={() => onNavigate('landing')}
        />
      )}
    </div>
  );
};
