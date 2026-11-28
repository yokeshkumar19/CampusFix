import React, { useState, useEffect, useRef } from 'react';
import { useFlagsmith } from '../../context/FlagsmithContext';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';
import type { IssueFormPayload, IssueReport } from '../../types/issue';
import { GuidedReportForm } from './GuidedReportForm';
import { ExpressReportForm } from './ExpressReportForm';
import { logExperimentTelemetry } from '../../lib/firestoreService';
import { recordExperimentExposure, recordFormConversion } from '../../lib/flagsmith';
import { auth } from '../../lib/firebase';

interface ReportFormContainerProps {
  onSuccess: (createdReport: IssueReport) => void;
  onCancel?: () => void;
}

export const ReportFormContainer: React.FC<ReportFormContainerProps> = ({ onSuccess }) => {
  const { reportFormVariant } = useFlagsmith();
  const { submitIssue } = useIssues();
  const { user } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Prevent duplicate form exposure events caused by React re-renders or StrictMode
  const hasTrackedExposure = useRef(false);

  const activeUid = user?.id || auth.currentUser?.uid;

  // REQUIREMENT 7: Record the experiment exposure when the user actually sees their assigned form variant
  useEffect(() => {
    if (!hasTrackedExposure.current && activeUid && reportFormVariant) {
      hasTrackedExposure.current = true;
      // 1. Record Firestore telemetry (for admin dashboard analytics)
      logExperimentTelemetry(activeUid, 'form_viewed', reportFormVariant);
      // 2. Record Flagsmith experiment exposure ($flag_exposure event)
      recordExperimentExposure(activeUid, reportFormVariant);
    }
  }, [activeUid, reportFormVariant]);

  const handleSubmit = async (payload: IssueFormPayload) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const currentUid = user?.id || auth.currentUser?.uid;
      const enrichedPayload: IssueFormPayload = {
        ...payload,
        department: payload.department || user?.department || 'General Campus Community',
        userId: currentUid,
      };

      const created = await submitIssue(enrichedPayload);

      // REQUIREMENT 8 & 9: Record "report_submitted" only after report is successfully saved, using the same Firebase UID
      if (currentUid) {
        // 1. Record Firestore telemetry
        await logExperimentTelemetry(currentUid, 'report_submitted', reportFormVariant);
        // 2. Record Flagsmith conversion event
        await recordFormConversion(currentUid, reportFormVariant, created.id);
      }

      onSuccess(created);
    } catch (err: unknown) {
      console.error('[CampusFix] Report submission failed:', err);
      setSubmitError(err instanceof Error ? err.message : 'Failed to record campus report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {submitError && (
        <div
          className="p-3.5 rounded-lg bg-[#FFF0EB] border border-[#E84A27]/40 text-[#A6220D] text-xs font-medium"
          role="alert"
        >
          {submitError}
        </div>
      )}

      {/* Flagsmith multivariate experiment delivery */}
      {/* Version A: Simple, clean, single-page campus issue reporting form */}
      {/* Version B: Guided, multi-step campus issue reporting form with step progress, validation, review */}
      {reportFormVariant === 'A' ? (
        <ExpressReportForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      ) : (
        <GuidedReportForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      )}
    </div>
  );
};
