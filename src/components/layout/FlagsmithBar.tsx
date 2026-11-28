import React from 'react';
import { useFlagsmith } from '../../context/FlagsmithContext';

export const FlagsmithBar: React.FC = () => {
  const {
    isLiveConnected,
    environmentKey,
    reportFormVariant,
    rawFeatureValue,
    isDepartmentFilterEnabled,
  } = useFlagsmith();

  return (
    <aside
      aria-label="Flagsmith Feature Flag Environment Indicator"
      className="bg-slate-900 text-slate-100 border-b border-slate-800 text-xs py-2 px-4 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Feature flag indicators */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-400">Flags:</span>
            <span className="font-semibold text-white bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
              report_form_variant
            </span>
            <span
              className={`font-semibold px-1.5 py-0.5 rounded border text-[11px] ${
                isDepartmentFilterEnabled
                  ? 'bg-emerald-950/70 border-emerald-600/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Controlled via Flagsmith feature 'filter_by_department'"
            >
              filter_by_department: {isDepartmentFilterEnabled ? 'Active' : 'Off'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-slate-400 pl-2 border-l border-slate-700">
            <span>Status:</span>
            {isLiveConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live SDK Connected ({environmentKey?.slice(0, 8)}...)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Identity Fallback Active
              </span>
            )}
            {rawFeatureValue && (
              <span className="text-slate-400 text-[11px] font-mono">
                [Raw: {rawFeatureValue}]
              </span>
            )}
          </div>
        </div>

        {/* Right: Read-only Assigned Variant Indicator */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-slate-400 text-[11px]">
            Assigned:
          </span>
          <span className="font-mono font-medium text-xs bg-slate-800 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded border border-slate-700 text-white">
            <span className="sm:hidden">{reportFormVariant === 'A' ? 'Ver A' : 'Ver B'}</span>
            <span className="hidden sm:inline">{reportFormVariant === 'A' ? 'Version A (Single-Page)' : 'Version B (Guided Steps)'}</span>
          </span>
        </div>
      </div>
    </aside>
  );
};
