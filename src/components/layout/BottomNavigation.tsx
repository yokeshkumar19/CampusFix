import React from 'react';
import type { PageView } from './Navbar';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';

interface BottomNavigationProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activePage,
  onNavigate,
}) => {
  const { myReports, issues } = useIssues();
  const { isAdmin } = useAuth();

  const triageCount = issues.filter(
    (i) => i.status === 'submitted' || i.status === 'under_review'
  ).length;

  return (
    <nav
      aria-label="Mobile primary navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFBF7]/95 backdrop-blur-xs border-t border-[#EBD0C2] transition-colors select-none"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {/* Operations Hub (Home) */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-lg transition-colors ${
            activePage === 'landing'
              ? 'text-[#E84A27] font-semibold'
              : 'text-[#7D4D38] hover:text-[#3B1F14] active:bg-[#FAEAE0]'
          }`}
          aria-current={activePage === 'landing' ? 'page' : undefined}
        >
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activePage === 'landing' ? 2.2 : 1.75} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-[10px] sm:text-[11px] leading-tight mt-0.5 tracking-tight">Overview</span>
        </button>

        {/* Center Primary Action: Triage Queue for Admins, Report for Students */}
        {isAdmin ? (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-lg transition-colors ${
              activePage === 'admin'
                ? 'text-[#E84A27] font-semibold'
                : 'text-[#7D4D38] hover:text-[#3B1F14] active:bg-[#FAEAE0]'
            }`}
            aria-current={activePage === 'admin' ? 'page' : undefined}
          >
            <div className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
              activePage === 'admin'
                ? 'bg-[#3B1F14] text-white shadow-xs'
                : 'bg-[#FAEAE0] text-[#3B1F14] border border-[#E0BCA9]'
            }`}>
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              {triageCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-[#E84A27] text-white text-[9px] font-mono font-bold rounded-full min-w-4 text-center leading-tight">
                  {triageCount}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] leading-tight mt-0.5 tracking-tight font-semibold">Triage</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-lg transition-colors ${
              activePage === 'report'
                ? 'text-[#E84A27] font-semibold'
                : 'text-[#7D4D38] hover:text-[#3B1F14] active:bg-[#FAEAE0]'
            }`}
            aria-current={activePage === 'report' ? 'page' : undefined}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
              activePage === 'report'
                ? 'bg-[#E84A27] text-white shadow-xs'
                : 'bg-[#FAEAE0] text-[#E84A27] border border-[#E0BCA9]'
            }`}>
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span className="text-[10px] sm:text-[11px] leading-tight mt-0.5 tracking-tight font-semibold">Report</span>
          </button>
        )}

        {/* Third Tab: All Work Orders for Admin, My Reports for Student */}
        {isAdmin ? (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`relative flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-lg transition-colors ${
              activePage === 'admin'
                ? 'text-[#E84A27] font-semibold'
                : 'text-[#7D4D38] hover:text-[#3B1F14] active:bg-[#FAEAE0]'
            }`}
            aria-current={activePage === 'admin' ? 'page' : undefined}
          >
            <div className="relative">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activePage === 'admin' ? 2.2 : 1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {issues.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1.5 py-0.2 bg-[#3B1F14] text-white text-[9px] font-mono font-bold rounded-full min-w-4 text-center leading-tight">
                  {issues.length}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] leading-tight mt-0.5 tracking-tight">Work orders</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('my_reports')}
            className={`relative flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 px-2 rounded-lg transition-colors ${
              activePage === 'my_reports'
                ? 'text-[#E84A27] font-semibold'
                : 'text-[#7D4D38] hover:text-[#3B1F14] active:bg-[#FAEAE0]'
            }`}
            aria-current={activePage === 'my_reports' ? 'page' : undefined}
          >
            <div className="relative">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activePage === 'my_reports' ? 2.2 : 1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {myReports.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1.5 py-0.2 bg-[#E84A27] text-white text-[9px] font-mono font-bold rounded-full min-w-4 text-center leading-tight">
                  {myReports.length}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] leading-tight mt-0.5 tracking-tight">My reports</span>
          </button>
        )}
      </div>
    </nav>
  );
};
