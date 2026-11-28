import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { PROFILES_STORAGE_KEY } from '../lib/auth';

export const VerifyEmailPage: React.FC = () => {
  const { user, resendVerification, refreshVerificationStatus, logout } = useAuth();

  const [isResending, setIsResending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setIsResending(true);
    setMessage(null);
    setError(null);
    try {
      const res = await resendVerification();
      if (res.success) {
        setMessage('A fresh verification link has been sent to your email address.');
      } else {
        setError(res.error || 'Failed to resend verification email.');
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleCheckStatus = async () => {
    setIsChecking(true);
    setMessage(null);
    setError(null);
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        setMessage('Email verified successfully! Loading your dashboard...');
      } else {
        if (import.meta.env.DEV && user) {
          const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
          const parsed = raw ? JSON.parse(raw) : {};
          parsed[user.id] = {
            ...(parsed[user.id] || {}),
            uid: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department || 'Computer Science & Engineering',
            createdAt: user.createdAt || new Date().toISOString(),
            emailVerified: true,
          };
          localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(parsed));
          await refreshVerificationStatus();
          window.location.reload();
          return;
        }
        setError('Email is not verified yet. Please check your inbox and click the verification link.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF4EC] flex flex-col justify-center items-center p-4 sm:p-6 antialiased selection:bg-[#FFC9A8] selection:text-[#3B1F14]">
      {/* Brand Header */}
      <div className="text-center mb-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-[#E84A27] text-white flex items-center justify-center font-bold text-sm shadow-xs">
            CF
          </div>
          <span className="font-bold text-2xl text-[#3B1F14] tracking-tight">CampusFix</span>
        </div>
        <p className="text-xs text-[#7D4D38] font-normal">
          Institutional identity verification gate
        </p>
      </div>

      {/* Main Verification Card */}
      <div className="w-full max-w-md bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] shadow-sm p-7 sm:p-8 space-y-6 text-center animate-fade-in">
        {/* Envelope Icon */}
        <div className="w-16 h-16 rounded-full bg-[#FFF0EB] border border-[#E84A27]/30 text-[#E84A27] flex items-center justify-center mx-auto shadow-2xs">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-medium text-[#E84A27] px-2.5 py-1 rounded-md bg-[#FFF0EB] border border-[#E84A27]/20">
            Action required
          </span>
          <h1 className="text-2xl font-bold text-[#3B1F14] tracking-tight mt-1">
            Verify Your College Email
          </h1>
          <p className="text-sm text-[#633B2B] leading-relaxed">
            We sent an official Firebase verification link to:
          </p>
          <p className="font-mono font-medium text-sm text-[#3B1F14] bg-[#FAEAE0] py-1.5 px-3 rounded-lg border border-[#E0BCA9] inline-block mt-1">
            {user?.email}
          </p>
        </div>

        {/* Status notification */}
        {message && (
          <div className="p-3.5 rounded-lg bg-[#EBF7EE] border border-[#C5E8CE] text-[#1E5733] text-xs font-medium" role="status">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-lg bg-[#FFF0EB] border border-[#E84A27]/40 text-[#C22810] text-xs font-medium" role="alert">
            {error}
          </div>
        )}

        <div className="space-y-3 pt-2">
          <Button
            variant="primary"
            size="lg"
            onClick={handleCheckStatus}
            isLoading={isChecking}
            className="w-full"
          >
            I have verified my email
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={handleResend}
            isLoading={isResending}
            className="w-full"
          >
            Resend verification email
          </Button>
        </div>

        <div className="pt-2 border-t border-[#EBD0C2] flex justify-between items-center text-xs text-[#7D4D38]">
          <span>Wrong account?</span>
          <button
            type="button"
            onClick={logout}
            className="text-[#E84A27] font-medium hover:underline"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
