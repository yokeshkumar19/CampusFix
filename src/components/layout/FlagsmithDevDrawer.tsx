import React, { useEffect, useState } from 'react';
import { useFlagsmith } from '../../context/FlagsmithContext';
import { fetchExperimentAnalytics, type ExperimentSummary } from '../../lib/firestoreService';

interface FlagsmithDevDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FlagsmithDevDrawer: React.FC<FlagsmithDevDrawerProps> = ({ isOpen, onClose }) => {
  const {
    isLiveConnected,
    environmentKey,
    reportFormVariant,
    rawFeatureValue,
  } = useFlagsmith();

  const [analytics, setAnalytics] = useState<ExperimentSummary | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchExperimentAnalytics().then(setAnalytics);
    }
  }, [isOpen]);

  // Listen to Shift+D keyboard shortcut to toggle devtools
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        if (
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA'
        ) {
          if (isOpen) onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="devtools-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3B1F14]/60 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#2D160E] text-white rounded-xl border border-[#633B2B] shadow-2xl p-5 w-full max-w-md text-xs space-y-4 animate-modal-in transform-gpu">
        <div className="flex items-center justify-between border-b border-[#4A2619] pb-3">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-[#FF8A5B]" />
            <h2 id="devtools-title" className="font-semibold text-white tracking-tight">Flagsmith A/B Experiment Monitor</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#E0BCA9] hover:text-white p-1 rounded-lg hover:bg-[#3B1F14] transition-colors"
            aria-label="Close Flagsmith DevTools"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2 text-xs text-[#E0BCA9]">
          <div className="flex justify-between">
            <span className="text-[#A87B68]">Experiment flag:</span>
            <span className="font-mono text-[#FF8A5B] font-medium">report_form_variant</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#A87B68]">Flagsmith SDK status:</span>
            <span className={isLiveConnected ? 'text-emerald-400 font-medium' : 'text-[#FFC9A8] font-medium'}>
              {isLiveConnected ? `Live SDK (${environmentKey?.slice(0, 8)}...)` : 'Deterministic identity fallback'}
            </span>
          </div>
          {rawFeatureValue && (
            <div className="flex justify-between">
              <span className="text-[#A87B68]">Remote value:</span>
              <span className="font-mono text-white">"{rawFeatureValue}"</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#A87B68]">Assigned variant:</span>
            <span className="font-medium text-white">
              {reportFormVariant === 'A' ? 'Version A (Single-Page Form)' : 'Version B (Guided Multi-Step)'}
            </span>
          </div>
        </div>

        {/* Experiment Conversion Analytics Table */}
        <div className="pt-3 border-t border-[#4A2619] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#A87B68] font-medium">Real conversion telemetry</span>
            <span className="text-[10px] text-[#A87B68] font-mono">
              {analytics?.isRealData ? 'Firestore recorded' : 'Session cache'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-[#3B1F14] border border-[#633B2B] space-y-1">
              <div className="font-semibold text-white">Version A (Single-Page)</div>
              <div className="flex justify-between text-[#E0BCA9]">
                <span>Views:</span>
                <span className="font-mono">{analytics?.variantA.views || 0}</span>
              </div>
              <div className="flex justify-between text-[#E0BCA9]">
                <span>Submissions:</span>
                <span className="font-mono">{analytics?.variantA.submissions || 0}</span>
              </div>
              <div className="flex justify-between font-medium text-[#FF8A5B] pt-0.5 border-t border-[#4A2619]">
                <span>Conversion:</span>
                <span className="font-mono">{analytics?.variantA.conversionRate || 0}%</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#3B1F14] border border-[#633B2B] space-y-1">
              <div className="font-semibold text-white">Version B (Guided Steps)</div>
              <div className="flex justify-between text-[#E0BCA9]">
                <span>Views:</span>
                <span className="font-mono">{analytics?.variantB.views || 0}</span>
              </div>
              <div className="flex justify-between text-[#E0BCA9]">
                <span>Submissions:</span>
                <span className="font-mono">{analytics?.variantB.submissions || 0}</span>
              </div>
              <div className="flex justify-between font-medium text-[#FF8A5B] pt-0.5 border-t border-[#4A2619]">
                <span>Conversion:</span>
                <span className="font-mono">{analytics?.variantB.conversionRate || 0}%</span>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-[#A87B68] leading-tight">
            Formula: Conversion Rate = Successful Submissions / Form Exposures × 100
          </p>
        </div>

        {/* Assignment Invariant Notice */}
        <div className="pt-3 border-t border-[#4A2619] space-y-1.5">
          <span className="text-[11px] text-[#A87B68] font-medium block">
            A/B assignment policy
          </span>
          <p className="text-[11px] text-[#E0BCA9] leading-relaxed">
            Form variants are automatically assigned by Flagsmith based on the authenticated Firebase user UID. Users cannot manually select or change their assigned version.
          </p>
        </div>
      </div>
    </div>
  );
};
