import React from 'react';
import type { PageView } from './Navbar';
import { useIssues } from '../../context/IssueContext';
import { useAuth } from '../../context/AuthContext';
import { useFlagsmith } from '../../context/FlagsmithContext';

interface SidebarProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenDevTools?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { issues, myReports } = useIssues();
  const { user, isAdmin } = useAuth();
  const { reportFormVariant } = useFlagsmith();

  const openCount = issues.filter((i) => i.status !== 'resolved').length;
  const triageCount = issues.filter((i) => i.status === 'submitted' || i.status === 'under_review').length;

  // Build role-delineated navigation links
  const links: { id: PageView; label: string; badge?: number; iconSvg: React.ReactNode }[] = isAdmin
    ? [
        {
          id: 'admin',
          label: 'Admin triage',
          badge: triageCount,
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          ),
        },
        {
          id: 'landing',
          label: 'Operations hub',
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          ),
        },
        {
          id: 'my_reports',
          label: 'All incident records',
          badge: openCount,
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          ),
        },
      ]
    : [
        {
          id: 'landing',
          label: 'Operations hub',
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          ),
        },
        {
          id: 'report',
          label: 'Report an issue',
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 4v16m8-8H4" />
            </svg>
          ),
        },
        {
          id: 'my_reports',
          label: 'My filed reports',
          badge: myReports.length,
          iconSvg: (
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          ),
        },
      ];

  const handleNav = (page: PageView) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile solid backdrop without glassmorphism blur */}
      {isOpenMobile && (
        <div
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#3B1F14]/40 md:hidden animate-fade-in"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-14 bottom-0 left-0 z-40 w-60 bg-[#FDF2EA] border-r border-[#EBD0C2] flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 overflow-y-auto ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="p-3.5 space-y-4">
          {/* Brand Logo in Sidebar */}
          <div className="px-2 py-1 flex items-center justify-center bg-white rounded-lg border border-[#EBD0C2] shadow-2xs">
            <img
              src="/campusfix-logo.png"
              alt="CampusFix"
              className="h-9 w-auto object-contain"
            />
          </div>

          {/* Facility station info */}
          <div className="p-3 rounded-lg bg-white border border-[#E0BCA9] shadow-2xs">
            <span className="text-[11px] text-[#7D4D38] font-medium block">
              Facility station
            </span>
            <span className="font-semibold text-[#3B1F14] text-xs truncate block mt-0.5">
              Campus Physical Plant
            </span>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-[#633B2B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#20834B]" aria-hidden="true" />
              <span>Sensors & crews online</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5" aria-label="Sidebar Navigation">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-[#8C5843] px-2 py-1 block">
              Menu
            </span>
            {links.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`w-full h-10 min-h-[40px] flex items-center justify-between px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#E84A27] font-semibold border border-[#E0BCA9] shadow-2xs'
                      : 'text-[#633B2B] hover:text-[#3B1F14] hover:bg-[#FAEAE0] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {link.iconSvg}
                    <span>{link.label}</span>
                  </div>

                  {typeof link.badge === 'number' && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-[#FFECE5] text-[#E84A27]'
                          : 'bg-[#FAEAE0] text-[#7D4D38]'
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Technical Experiment Telemetry — Only available to authorized administrators */}
          {isAdmin && (
            <div className="p-3 rounded-lg bg-white border border-[#E0BCA9] text-xs space-y-1.5 shadow-2xs mt-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#3B1F14] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E84A27]" />
                  A/B Experiment
                </span>
                <span className="text-[10px] font-mono font-semibold bg-[#FFF5EF] px-1.5 py-0.5 rounded border border-[#EBD0C2] text-[#E84A27]">
                  {reportFormVariant === 'A' ? 'Variant A' : 'Variant B'}
                </span>
              </div>
              <p className="text-[11px] text-[#7D4D38] leading-snug">
                Multivariate form experiment active. Conversion telemetry enabled.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Station Details */}
        <div className="p-3.5 border-t border-[#EBD0C2]">
          {user && (
            <div className="text-[11px] text-[#7D4D38] space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#3B1F14] truncate">{user.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FAEAE0] text-[#7D4D38] border border-[#EBD0C2] uppercase">
                  {user.role}
                </span>
              </div>
              <div className="truncate text-[#7D4D38]">{user.department}</div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
