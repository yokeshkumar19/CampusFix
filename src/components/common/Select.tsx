import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
  helperText?: string;
  required?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  id,
  label,
  options,
  error,
  helperText,
  required,
  className = '',
  ...props
}) => {
  const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="flex flex-col w-full text-left">
      <label htmlFor={selectId} className="text-xs font-medium text-[#3B1F14] mb-1.5 block">
        {label} {required && <span className="text-[#E84A27]" aria-hidden="true">*</span>}
      </label>

      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full h-11 sm:h-10 min-h-[44px] sm:min-h-[40px] appearance-none px-3.5 pr-10 text-sm text-[#3B1F14] bg-white border rounded-lg shadow-2xs transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27] ${
            error ? 'border-[#E84A27]' : 'border-[#E0BCA9] hover:border-[#FF8A5B]'
          } ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#7D4D38]">
          <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>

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
