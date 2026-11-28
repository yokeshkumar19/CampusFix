import React, { useState } from 'react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { UrgencyBadge } from '../components/common/UrgencyBadge';
import { StatusTimeline } from '../components/issues/StatusTimeline';
import { Button } from '../components/common/Button';
import { Textarea } from '../components/common/Textarea';
import { Modal } from '../components/common/Modal';
import { SlideTextButton } from '../components/kokonutui/SlideTextButton';
import type { IssueStatus } from '../types/issue';
import { useCopyToClipboard } from '../hooks/use-copy-to-clipboard';
import { Copy, Check } from 'lucide-react';

interface ReportDetailPageProps {
  issueId: string;
  onBack: () => void;
}

export const ReportDetailPage: React.FC<ReportDetailPageProps> = ({
  issueId,
  onBack,
}) => {
  const { getIssueById, addComment, updateStatus } = useIssues();
  const { user, isAdmin } = useAuth();
  const issue = getIssueById(issueId);
  const { isCopied, copyToClipboard } = useCopyToClipboard();

  const [commentText, setCommentText] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  // Status Change Dialog for quick triage
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<IssueStatus>('in_progress');
  const [statusNote, setStatusNote] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  if (!issue) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#3B1F14]">Incident report not found</h2>
        <p className="text-sm text-[#633B2B]">
          The requested report reference "{issueId}" was not found in the campus registry.
        </p>
        <Button variant="outline" size="md" onClick={onBack}>
          ← Return to incident registry
        </Button>
      </div>
    );
  }

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsPostingComment(true);
    try {
      const author = user?.name || issue.reporterName;
      const role = isAdmin ? 'Campus Administrator' : 'Student Reporter';
      await addComment(issue.id, author, role, commentText);
      setCommentText('');
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingStatus(true);
    setStatusError(null);
    try {
      const noteToSave = statusNote.trim() || `Status updated to ${newStatus.replace('_', ' ')} by operations administrator.`;
      await updateStatus(issue.id, newStatus, noteToSave, technicianName);
      setIsStatusModalOpen(false);
      setStatusNote('');
    } catch (err: unknown) {
      console.error('Update status failed', err);
      setStatusError(err instanceof Error ? err.message : 'Authorization error: Only administrators can update status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const formattedCreated = new Date(issue.createdAt).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBD0C2] pb-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <SlideTextButton
            text="← Back"
            hoverText="Return"
            variant="ghost"
            size="sm"
            onClick={onBack}
          />
          <span className="text-[#E0BCA9]">|</span>
          <button
            type="button"
            onClick={() => copyToClipboard(issue.id)}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FAEAE0] border border-[#E0BCA9] text-xs font-mono font-medium text-[#3B1F14] hover:bg-[#FFF4EC] active:bg-[#F5D8C7] transition-colors cursor-pointer"
            title="Click to copy ticket ID"
          >
            <span>{issue.id}</span>
            {isCopied ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-[#20834B] font-sans font-semibold">
                <Check className="w-3 h-3" />
                Copied
              </span>
            ) : (
              <Copy className="w-3 h-3 text-[#7D4D38]" />
            )}
          </button>
          <UrgencyBadge urgency={issue.urgency} />
          <StatusBadge status={issue.status} size="sm" />
        </div>

        {isAdmin && (
          <SlideTextButton
            text="Update triage status"
            hoverText="Open status modal →"
            variant="secondary"
            size="sm"
            onClick={() => {
              setNewStatus(issue.status);
              setStatusError(null);
              setIsStatusModalOpen(true);
            }}
          />
        )}
      </div>

      {/* Main Grid: 8 cols left, 4 cols right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Title, Description, Photo, Timeline, Comments */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Info */}
          <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-6 sm:p-7 shadow-2xs space-y-4">
            <div>
              <span className="text-xs font-medium text-[#E84A27] block">
                {issue.category}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-[#3B1F14] tracking-tight mt-1 leading-snug">
                {issue.title}
              </h1>
            </div>

            <div className="border-t border-[#F5E6DC] pt-4">
              <h2 className="text-xs font-medium text-[#7D4D38] mb-2">
                Incident description
              </h2>
              <p className="text-sm text-[#3B1F14] leading-relaxed whitespace-pre-line">
                {issue.description}
              </p>
            </div>

            {/* Photo Attachment preview if present */}
            {issue.imageUrl && (
              <div className="border-t border-[#F5E6DC] pt-4">
                <h2 className="text-xs font-medium text-[#7D4D38] mb-2">
                  Attached field photo
                </h2>
                <div
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="relative rounded-xl overflow-hidden border border-[#E0BCA9] bg-[#FFF4EC] cursor-zoom-in max-h-64 group flex items-center justify-center"
                >
                  <img
                    src={issue.imageUrl}
                    alt={`Evidence of ${issue.title}`}
                    className="w-full h-60 object-cover group-hover:scale-[1.01] transition-transform duration-150"
                  />
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#3B1F14]/90 text-white text-xs font-medium rounded-md">
                    Click to zoom
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Timeline Audit Log */}
          <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-6 sm:p-7 shadow-2xs space-y-4">
            <h2 className="text-sm font-semibold text-[#3B1F14] tracking-tight">
              Resolution audit trail
            </h2>
            <StatusTimeline timeline={issue.timeline} currentStatus={issue.status} />
          </div>

          {/* Administration & Reporter Notes */}
          <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-6 sm:p-7 shadow-2xs space-y-5">
            <h2 className="text-sm font-semibold text-[#3B1F14] tracking-tight">
              Updates & work order notes
            </h2>

            <div className="space-y-3">
              {issue.adminComments.length > 0 ? (
                issue.adminComments.map((c) => (
                  <div key={c.id} className="p-4 rounded-lg bg-[#FFF8F4] border border-[#EBD0C2] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#3B1F14]">{c.author}</span>
                        <span className="text-[#A0705B]">•</span>
                        <span className="text-[#7D4D38]">{c.role}</span>
                      </div>
                      <time className="font-mono text-[#7D4D38] text-xs">
                        {new Date(c.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>
                    <p className="text-[#3B1F14] leading-relaxed text-sm">{c.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#7D4D38] italic">No follow-up notes posted yet.</p>
              )}
            </div>

            <form onSubmit={handlePostComment} className="pt-3 border-t border-[#F5E6DC] space-y-3">
              <Textarea
                label="Add a follow-up note"
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!commentText.trim()}
                  isLoading={isPostingComment}
                >
                  Post work order note
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar (4 cols): Location, Assignment, Attribution */}
        <div className="lg:col-span-4 space-y-4">
          {/* Location Card */}
          <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-5 shadow-2xs space-y-3 text-xs">
            <h3 className="font-semibold text-[#3B1F14] text-xs border-b border-[#F5E6DC] pb-2">
              Physical location
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Campus venue:</span>
                <span className="font-semibold text-[#3B1F14] text-sm">{issue.building}</span>
              </div>
              {issue.department && (
                <div>
                  <span className="text-[#7D4D38] text-xs block font-medium">Department / Unit:</span>
                  <span className="inline-flex items-center px-2 py-0.5 mt-0.5 rounded-md bg-[#FFF5EF] text-[#E84A27] font-medium border border-[#EBD0C2] text-xs">
                    {issue.department}
                  </span>
                </div>
              )}
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Floor / level:</span>
                <span className="font-medium text-[#3B1F14]">{issue.floorZone}</span>
              </div>
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Exact room / landmark:</span>
                <span className="font-medium text-[#3B1F14]">{issue.specificLocation}</span>
              </div>
            </div>
          </div>

          {/* Operational Assignment */}
          <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-5 shadow-2xs space-y-3 text-xs">
            <h3 className="font-semibold text-[#3B1F14] text-xs border-b border-[#F5E6DC] pb-2">
              Operations assignment
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Assigned specialist:</span>
                <span className="font-medium text-[#3B1F14] text-sm">
                  {issue.assignedTechnician || 'Unassigned (in triage queue)'}
                </span>
              </div>
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Logged timestamp:</span>
                <span className="font-mono text-[#633B2B] text-xs">{formattedCreated}</span>
              </div>
              <div>
                <span className="text-[#7D4D38] text-xs block font-medium">Reporter:</span>
                <span className="font-medium text-[#3B1F14]">
                  {issue.isAnonymous ? 'Anonymous Student' : `${issue.reporterName} (${issue.reporterEmail})`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {issue.imageUrl && (
        <Modal
          isOpen={isPhotoModalOpen}
          onClose={() => setIsPhotoModalOpen(false)}
          title={`Photo evidence: ${issue.id}`}
          description={issue.title}
          maxWidth="xl"
        >
          <div className="flex items-center justify-center p-2">
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="max-h-[72vh] w-auto rounded-lg object-contain border border-[#E0BCA9]"
            />
          </div>
        </Modal>
      )}

      {/* Status Update Modal for Operations */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Update Incident Triage Status"
        description={`Modify resolution status and assign facilities team for ${issue.id}`}
      >
        <form onSubmit={handleSaveStatus} className="space-y-4 text-xs">
          {statusError && (
            <div className="p-3 rounded-lg bg-[#FFF0EB] border border-[#E84A27] text-[#C22810] font-medium text-xs">
              {statusError}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[#3B1F14] block mb-1.5">
              Select new status <span className="text-[#E84A27]">*</span>
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as IssueStatus)}
              className="w-full h-10 px-3.5 border border-[#E0BCA9] rounded-lg bg-[#FFF8F4] text-[#3B1F14] text-sm focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
            >
              <option value="submitted">Submitted (in intake queue)</option>
              <option value="under_review">Under review (assessing hazard)</option>
              <option value="in_progress">In progress (field work active)</option>
              <option value="resolved">Resolved (repairs verified)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[#3B1F14] block mb-1.5">
              Assigned specialist / lead contractor
            </label>
            <input
              type="text"
              value={technicianName}
              onChange={(e) => setTechnicianName(e.target.value)}
              className="w-full h-10 px-3.5 border border-[#E0BCA9] rounded-lg bg-[#FFF8F4] text-[#3B1F14] text-sm focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
            />
          </div>

          <Textarea
            label="Audit log transition note"
            rows={3}
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="e.g. Technician dispatched, inspection in progress..."
            helperText="Recorded permanently in ticket timeline."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EBD0C2]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsStatusModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isUpdatingStatus}
            >
              Commit status change
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
