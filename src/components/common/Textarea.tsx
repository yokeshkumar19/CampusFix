import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  maxCharacters?: number;
}

export const Textarea: React.FC<TextareaProps> = ({
  id,
  label,
  error,
  helperText,
  required,
  maxCharacters,
  value,
  className = '',
  rows = 3,
  ...props
}) => {
  const textareaId = id || `textarea-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className="flex flex-col w-full text-left">
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={textareaId} className="text-xs font-medium text-[#3B1F14] block">
          {label} {required && <span className="text-[#E84A27]" aria-hidden="true">*</span>}
        </label>
        {maxCharacters && (
          <span className="text-xs text-[#7D4D38] font-mono tabular-nums">
            {currentLength}/{maxCharacters}
          </span>
        )}
      </div>

      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        value={value}
        maxLength={maxCharacters}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full p-3.5 text-sm leading-relaxed text-[#3B1F14] bg-white border rounded-lg shadow-2xs transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27] placeholder:text-[#A0705B] resize-y ${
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
