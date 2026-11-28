import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { SlideTextButton } from '../kokonutui/SlideTextButton';

export type PageView = 'landing' | 'report' | 'my_reports' | 'detail' | 'admin';

interface NavbarProps {
  activePage: PageView;
  setActivePage: (page: PageView) => void;
  onSelectIssue?: (id: string) => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  setActivePage,
  onToggleSidebar,
}) => {
  const { user, logout } = useAuth();

  const isUserAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FFFBF7] border-b border-[#EBD0C2] px-4 sm:px-6 flex items-center justify-between select-none">
      {/* Left: Hamburger + Title Breadcrumb */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 text-[#633B2B] hover:text-[#3B1F14] rounded-lg hover:bg-[#FAEAE0] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActivePage('landing')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E84A27] rounded-lg p-1 -m-1"
          aria-label="CampusFix Operations Hub"
        >
          <img
            src="/campusfix-icon.png"
            alt="CampusFix"
            className="w-8 h-8 object-contain shrink-0"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold text-[#0E1E40] text-lg tracking-tight">
              Campus<span className="text-[#F95700]">Fix</span>
            </span>
            <span className="text-[#E0BCA9] hidden sm:inline">•</span>
            <span className="text-xs text-[#7D4D38] font-medium hidden sm:inline">
              Report. Track. Resolve.
            </span>
          </div>
        </button>
      </div>

      {/* Right: User Identity Profile Badge & Actions */}
      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2.5 pl-2">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-[#3B1F14] leading-tight truncate max-w-[160px]">
                {user.name}
              </span>
              <span className="text-[11px] text-[#7D4D38] truncate max-w-[160px]">
                {user.email}
              </span>
            </div>

            {/* Authoritative Role Badge (Non-switchable) */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium border ${
                isUserAdmin
                  ? 'bg-[#3B1F14] text-white border-[#3B1F14]'
                  : 'bg-[#FAEAE0] text-[#3B1F14] border-[#E0BCA9]'
              }`}
              title={`Authenticated as ${user.role} (Assigned by Backend)`}
            >
              {isUserAdmin ? 'Admin' : 'Student'}
            </span>

            {/* Logout button */}
            <button
              type="button"
              onClick={logout}
              title="Sign out of CampusFix"
              className="text-xs text-[#7D4D38] hover:text-[#C22810] font-medium px-2 py-1 rounded-lg hover:bg-[#FAEAE0] transition-colors"
            >
              Sign out
            </button>
          </div>
        )}

        <div className="h-5 w-px bg-[#EBD0C2] hidden sm:block" aria-hidden="true" />

        {/* Action Button: Role-delineated (visible on sm+ screens, handled by bottom nav on mobile) */}
        {isUserAdmin ? (
          activePage !== 'admin' ? (
            <div className="hidden sm:inline-flex">
              <SlideTextButton
                text="Admin triage"
                hoverText="Open queue →"
                variant="secondary"
                size="sm"
                onClick={() => setActivePage('admin')}
              />
            </div>
          ) : null
        ) : (
          activePage !== 'report' ? (
            <div className="hidden sm:inline-flex">
              <SlideTextButton
                text="+ Report an issue"
                hoverText="Report an issue →"
                variant="primary"
                size="sm"
                onClick={() => setActivePage('report')}
              />
            </div>
          ) : (
            <div className="hidden sm:inline-flex">
              <SlideTextButton
                text="← Back to hub"
                hoverText="Return to list"
                variant="outline"
                size="sm"
                onClick={() => setActivePage('landing')}
              />
            </div>
          )
        )}
      </div>
    </header>
  );
};
