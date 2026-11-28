import React, { useState, useMemo, useCallback } from 'react';
import { useIssues } from '../context/IssueContext';
import { DEPARTMENTS, type IssueReport, type IssueStatus, type IssueCategory } from '../types/issue';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Textarea } from '../components/common/Textarea';
import { IncidentTable } from '../components/issues/IncidentTable';
import { ParticleButton } from '../components/kokonutui/ParticleButton';

interface AdminDashboardPageProps {
  onSelectIssue: (id: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onSelectIssue,
}) => {
  const {
    issues,
    updateStatus,
    clearAllIssues,
  } = useIssues();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [isPurging, setIsPurging] = useState(false);

  // Status Change Dialog State
  const [activeIssueForStatus, setActiveIssueForStatus] = useState<IssueReport | null>(null);
  const [targetStatus, setTargetStatus] = useState<IssueStatus>('in_progress');
  const [technician, setTechnician] = useState('');
  const [auditNote, setAuditNote] = useState('');
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Metrics
  const totalReports = issues.length;
  const criticalCount = issues.filter((i) => i.urgency === 'critical' || i.urgency === 'high').length;
  const pendingTriageCount = issues.filter((i) => i.status === 'submitted' || i.status === 'under_review').length;
  const inProgressCount = issues.filter((i) => i.status === 'in_progress').length;
  const resolvedCount = issues.filter((i) => i.status === 'resolved').length;

  // Filtered issues
  const filtered = useMemo(() => {
    return issues.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.building.toLowerCase().includes(q) ||
          item.specificLocation.toLowerCase().includes(q) ||
          (item.assignedTechnician && item.assignedTechnician.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (departmentFilter !== 'all' && item.department !== departmentFilter) return false;
      return true;
    });
  }, [issues, searchQuery, statusFilter, categoryFilter, departmentFilter]);

  const openStatusDialog = (issue: IssueReport) => {
    setActiveIssueForStatus(issue);
    setTargetStatus(issue.status);
    setTechnician(issue.assignedTechnician || '');
    setAuditNote('');
    setActionError(null);
  };

  const handleCloseStatusModal = useCallback(() => {
    setActiveIssueForStatus(null);
  }, []);

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssueForStatus) return;

    setIsSubmittingStatus(true);
    setActionError(null);
    try {
      await updateStatus(
        activeIssueForStatus.id,
        targetStatus,
        auditNote || `Status updated to ${targetStatus} by operations admin.`,
        technician
      );
      setActiveIssueForStatus(null);
    } catch (err: unknown) {
      console.error('Update status failed', err);
      setActionError(err instanceof Error ? err.message : 'Authorization error: Failed to update status.');
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Administrator Header */}
      <div className="border-b border-[#EBD0C2] pb-5">
        <div className="flex items-center gap-2 text-xs font-medium text-[#7D4D38] mb-1.5">
          <span>Operations console</span>
          <span>•</span>
          <span>Campus facilities & physical plant</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#3B1F14] tracking-tight">
              Work orders
            </h1>
            <p className="text-sm text-[#7D4D38] mt-0.5">
              Review submitted reports, dispatch maintenance crews, and log resolution notes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7D4D38]">
            <div className="flex items-center gap-1.5 font-mono">
              <span>Live records:</span>
              <span className="font-semibold text-[#3B1F14] tabular-nums bg-white px-2 py-1 rounded-md border border-[#E0BCA9]">
                {filtered.length} of {totalReports}
              </span>
            </div>
            {totalReports > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('Delete all entered incident reports and reset data for clean deployment? This will remove all records from Firestore and local storage.')) {
                    setIsPurging(true);
                    try {
                      if (clearAllIssues) await clearAllIssues();
                    } catch (err) {
                      console.error('Failed to clear data', err);
                      alert('Error clearing records: ' + (err instanceof Error ? err.message : String(err)));
                    } finally {
                      setIsPurging(false);
                    }
                  }
                }}
                disabled={isPurging}
                className="px-2.5 py-1 text-xs font-medium text-[#C22810] hover:text-white bg-[#FFF0EB] hover:bg-[#C22810] border border-[#E84A27]/30 rounded-md transition-colors cursor-pointer"
              >
                {isPurging ? 'Purging data...' : 'Purge all test data'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Operational Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] flex flex-col justify-between">
          <span className="text-xs text-[#7D4D38]">Total work orders</span>
          <div className="mt-3 text-2xl font-bold font-mono text-[#3B1F14] tabular-nums tracking-tight">
            {totalReports}
          </div>
          <p className="text-[11px] text-[#A0705B] mt-1">All departments</p>
        </div>

        <div className={`bg-[#FFFBF7] p-4 rounded-xl border ${criticalCount > 0 ? 'border-[#E84A27]' : 'border-[#EBD0C2]'} flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#7D4D38]">High priority</span>
            {criticalCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#E84A27]" title="Active hazards" />
            )}
          </div>
          <div className={`mt-3 text-2xl font-bold font-mono ${criticalCount > 0 ? 'text-[#E84A27]' : 'text-[#3B1F14]'} tabular-nums tracking-tight`}>
            {criticalCount}
          </div>
          <p className="text-[11px] text-[#A0705B] mt-1">Requires urgent review</p>
        </div>

        <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] flex flex-col justify-between">
          <span className="text-xs text-[#7D4D38]">Pending triage</span>
          <div className="mt-3 text-2xl font-bold font-mono text-[#3B1F14] tabular-nums tracking-tight">
            {pendingTriageCount}
          </div>
          <p className="text-[11px] text-[#A0705B] mt-1">Awaiting dispatch</p>
        </div>

        <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] flex flex-col justify-between">
          <span className="text-xs text-[#7D4D38]">In progress</span>
          <div className="mt-3 text-2xl font-bold font-mono text-[#3B1F14] tabular-nums tracking-tight">
            {inProgressCount}
          </div>
          <p className="text-[11px] text-[#A0705B] mt-1">Crews assigned</p>
        </div>

        <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-xs text-[#7D4D38]">Resolved</span>
          <div className="mt-3 text-2xl font-bold font-mono text-[#20834B] tabular-nums tracking-tight">
            {resolvedCount}
          </div>
          <p className="text-[11px] text-[#A0705B] mt-1">Verified complete</p>
        </div>
      </div>

      {/* Table Filters Toolbar */}
      <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        <div className="relative flex-1 w-full">
          <input
            type="search"
            aria-label="Filter work orders"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-xs text-[#3B1F14] bg-white border border-[#E0BCA9] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
          />
          <svg
            className="w-4 h-4 text-[#7D4D38] absolute left-2.5 top-2.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
          >
            <option value="all">All departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.id}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
            className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
          >
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under review</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
            className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
          >
            <option value="all">All categories</option>
            <option value="Facilities & Maintenance">Facilities</option>
            <option value="Electrical & Power">Electrical</option>
            <option value="Plumbing & Water">Plumbing</option>
            <option value="HVAC & Temperature">HVAC</option>
            <option value="IT & AV Equipment">IT & AV</option>
            <option value="Safety & Accessibility">Safety</option>
          </select>
        </div>
      </div>

      {/* Composed Incident Table in Admin Mode */}
      <IncidentTable
        issues={filtered}
        onSelectIssue={onSelectIssue}
        onStatusClick={openStatusDialog}
        isAdmin={true}
      />

      {/* Status Transition Dialog */}
      {activeIssueForStatus && (
        <Modal
          isOpen={Boolean(activeIssueForStatus)}
          onClose={handleCloseStatusModal}
          title={`Update #${activeIssueForStatus.id}`}
          description={activeIssueForStatus.title}
        >
          <form onSubmit={handleSaveStatus} className="space-y-4 text-xs">
            {actionError && (
              <div className="p-3 rounded-lg bg-[#FFF0EB] border border-[#E84A27] text-[#C22810] font-medium text-xs">
                {actionError}
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-[#3B1F14] block mb-1.5">
                Status <span className="text-[#E84A27]">*</span>
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as IssueStatus)}
                className="w-full h-9 px-3 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] text-xs focus:outline-none focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
              >
                <option value="submitted">Submitted</option>
                <option value="under_review">Under review</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[#3B1F14] block mb-1.5">
                Assigned technician
              </label>
              <input
                type="text"
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="w-full h-9 px-3 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] text-xs focus:outline-none focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
              />
            </div>

            <Textarea
              label="Audit log transition note"
              rows={3}
              value={auditNote}
              onChange={(e) => setAuditNote(e.target.value)}
              placeholder="e.g. Work order assigned to facilities team..."
              helperText="Recorded permanently in ticket timeline."
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EBD0C2]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveIssueForStatus(null)}
              >
                Cancel
              </Button>
              <ParticleButton
                type="submit"
                variant="primary"
                size="sm"
                status={isSubmittingStatus ? 'pending' : 'idle'}
                pendingLabel="Saving..."
                successLabel="Status updated!"
                className="font-semibold text-xs h-9 px-4"
              >
                Save status
              </ParticleButton>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
