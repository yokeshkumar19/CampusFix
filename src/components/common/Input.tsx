import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  id,
  label,
  error,
  helperText,
  required,
  className = '',
  ...props
}) => {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col w-full text-left">
      <label htmlFor={inputId} className="text-xs font-medium text-[#3B1F14] mb-1.5 block">
        {label} {required && <span className="text-[#E84A27]" aria-hidden="true">*</span>}
      </label>

      <input
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full h-11 sm:h-10 min-h-[44px] sm:min-h-[40px] px-3.5 text-sm text-[#3B1F14] bg-white border rounded-lg shadow-2xs transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27] placeholder:text-[#A0705B] ${
          error ? 'border-[#E84A27] bg-[#FFF0EB]' : 'border-[#E0BCA9] hover:border-[#FF8A5B]'
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={errorId} className="text-xs text-[#C22810] font-medium mt-1.5" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[#7D4D38] mt-1.5 leading-normal">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
