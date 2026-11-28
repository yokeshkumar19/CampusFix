import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEmail?: string;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  initialEmail = '',
}) => {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please provide your registered campus email.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await sendPasswordReset(email);
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.error || 'Failed to dispatch password reset email.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Reset account password"
      description="Enter your institutional email to receive an official password reset link from Firebase Authentication."
      maxWidth="md"
    >
      {success ? (
        <div className="space-y-4 py-2 text-center">
          <div className="w-12 h-12 rounded-full bg-[#EBF7EE] text-[#1E5733] flex items-center justify-center mx-auto text-xl font-bold">
            &#10003;
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#3B1F14]">Password reset email sent</h3>
            <p className="text-xs text-[#633B2B] leading-relaxed">
              If an account is associated with <span className="font-medium font-mono text-[#3B1F14]">{email}</span>, you will receive a secure password reset link shortly.
            </p>
          </div>
          <div className="pt-2">
            <Button variant="primary" size="sm" onClick={handleClose} className="w-full">
              Back to sign in
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs pt-1">
          {error && (
            <div className="p-3 rounded-lg bg-[#FFF0EB] border border-[#E84A27]/40 text-[#C22810] text-xs font-medium" role="alert">
              {error}
            </div>
          )}

          <Input
            label="Campus email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            helperText="We will send a secure password recovery link to this address."
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EBD0C2]">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Send reset link
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
