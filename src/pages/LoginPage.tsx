import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { DEPARTMENTS } from '../types/issue';

export const LoginPage: React.FC = () => {
  const { login, register, isLoading } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'login') {
      if (!email.trim()) {
        setErrorMessage('Please enter your institutional email address.');
        return;
      }
      if (!password) {
        setErrorMessage('Please enter your account password.');
        return;
      }
      const res = await login({ email, password });
      if (!res.success) {
        setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
      }
    } else {
      if (!name.trim()) {
        setErrorMessage('Please provide your full legal name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Please provide a valid campus email address.');
        return;
      }
      if (!password || password.length < 6) {
        setErrorMessage('Password must be at least 6 characters in length.');
        return;
      }
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        department: department.trim() || 'CSE',
      });
      if (!res.success) {
        setErrorMessage(res.error || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF4EC] flex flex-col justify-center items-center p-4 sm:p-6 antialiased selection:bg-[#FFC9A8] selection:text-[#3B1F14]">
      {/* Brand Header */}
      <div className="text-center mb-6 space-y-2 flex flex-col items-center">
        <img
          src="/campusfix-logo.png"
          alt="CampusFix - Report. Track. Resolve."
          className="h-16 sm:h-20 w-auto object-contain drop-shadow-2xs"
        />
        <p className="text-xs text-[#7D4D38] font-medium">
          Physical plant operations & infrastructure dispatch
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-md bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] shadow-sm overflow-hidden animate-fade-in">
        {/* Tab Switcher: Login vs Register */}
        <div className="flex border-b border-[#EBD0C2] text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors text-xs sm:text-sm ${
              mode === 'login'
                ? 'border-[#E84A27] text-[#3B1F14] bg-white font-semibold'
                : 'border-transparent text-[#7D4D38] hover:text-[#3B1F14] hover:bg-[#FFF8F4]'
            }`}
          >
            <span className="sm:hidden">Sign in</span>
            <span className="hidden sm:inline">Institutional sign in</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors text-xs sm:text-sm ${
              mode === 'register'
                ? 'border-[#E84A27] text-[#3B1F14] bg-white font-semibold'
                : 'border-transparent text-[#7D4D38] hover:text-[#3B1F14] hover:bg-[#FFF8F4]'
            }`}
          >
            <span className="sm:hidden">Register</span>
            <span className="hidden sm:inline">Register student account</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 sm:p-7 space-y-4">
          {errorMessage && (
            <div
              className="p-3.5 rounded-lg bg-[#FFF0EB] border border-[#E84A27]/40 text-xs leading-relaxed space-y-1 animate-fade-in"
              role="alert"
            >
              <div className="font-semibold text-[#A6220D] flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#E84A27] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Authentication notice</span>
              </div>
              <p className="pl-5 text-[#8A2C17] whitespace-pre-line">{errorMessage}</p>
            </div>
          )}

          {mode === 'register' && (
            <>
              <Input
                label="Full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div>
                <label htmlFor="register-department-select" className="block text-xs font-medium text-[#3B1F14] mb-1.5">
                  Academic department <span className="text-[#E84A27]">*</span>
                </label>
                <select
                  id="register-department-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full h-10 px-3 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] text-xs font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
                  required
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#7D4D38] mt-1">
                  Locks incident feed & reports to your academic department via Flagsmith.
                </p>
              </div>
            </>
          )}

          <Input
            label="Institutional email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-[#3B1F14]">
                Password <span className="text-[#E84A27]">*</span>
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-xs text-[#E84A27] hover:text-[#C22810] font-medium hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-3.5 pr-10 py-2 text-sm bg-white border border-[#E0BCA9] rounded-lg text-[#3B1F14] focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#7D4D38] hover:text-[#E84A27] transition-colors focus:outline-none cursor-pointer"
              >
                {showPassword ? (
                  /* Eye off (slash) icon */
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  /* Eye icon */
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="p-3 rounded-lg bg-[#FAEAE0] border border-[#E0BCA9] text-[#633B2B] text-xs leading-relaxed">
              <span className="font-semibold text-[#3B1F14] block mb-0.5">Role assignment policy:</span>
              All newly registered users are provisioned with the <span className="font-mono font-medium text-[#3B1F14]">Student</span> role by default. Real email verification is dispatched to confirm active enrollment. Admin privileges require backend institutional authorization.
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              {mode === 'login' ? 'Sign in to CampusFix' : 'Register with Firebase Auth'}
            </Button>
          </div>
        </form>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        initialEmail={email}
      />

      {/* Footer Info */}
      <footer className="mt-6 text-center text-xs text-[#7D4D38] space-y-1">
        <p>Campus Physical Plant Management System • RBAC Protected</p>
        <p className="text-[11px] text-[#A87B68]">Facilities Hotline: ext. 4400 • Security Desk: ext. 9110</p>
      </footer>
    </div>
  );
};
