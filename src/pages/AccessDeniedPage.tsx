import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

interface AccessDeniedPageProps {
  onReturnHome: () => void;
  onViewMyReports: () => void;
}

export const AccessDeniedPage: React.FC<AccessDeniedPageProps> = ({
  onReturnHome,
  onViewMyReports,
}) => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
      <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-8 sm:p-10 shadow-sm text-center space-y-6 animate-modal-in">
        {/* Shield Warning Icon */}
        <div className="w-16 h-16 rounded-full bg-[#FFF0EB] border border-[#E84A27]/30 text-[#E84A27] flex items-center justify-center mx-auto shadow-2xs">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-medium text-[#E84A27] px-2.5 py-1 rounded-md bg-[#FFF0EB] border border-[#E84A27]/20">
            HTTP 403 • Access denied
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B1F14] tracking-tight mt-2">
            Restricted Administrator Console
          </h1>
          <p className="text-sm text-[#633B2B] max-w-lg mx-auto leading-relaxed">
            You are signed in as <span className="font-semibold text-[#3B1F14]">{user?.name}</span> with the{' '}
            <span className="font-mono font-medium text-[#E84A27]">{user?.role}</span> role.
            Access to work order triage, crew dispatch, and status transition logs requires verified{' '}
            <span className="font-semibold text-[#3B1F14]">administrator</span> authorization.
          </p>
        </div>

        {/* Security Audit Notice */}
        <div className="p-4 rounded-xl bg-[#FFF8F4] border border-[#EBD0C2] text-xs text-left space-y-1.5 text-[#633B2B]">
          <span className="font-semibold text-[#3B1F14] block">Role-Based Access Control (RBAC) Enforcement:</span>
          <ul className="list-disc list-inside space-y-0.5 text-[#7D4D38]">
            <li>Students are authorized to view the public Operations Hub and submit/track their own reports.</li>
            <li>Administrative dispatch controls are enforced at both the UI routing and backend API levels.</li>
            <li>If you are a physical plant contractor or facilities director, sign in with your administrative account.</li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button variant="primary" size="md" onClick={onReturnHome}>
            ← Return to student hub
          </Button>
          <Button variant="outline" size="md" onClick={onViewMyReports}>
            View my filed reports
          </Button>
          <Button variant="ghost" size="md" onClick={logout}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
};
