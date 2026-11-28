import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  ...props
}) => {
  // Subtly rounded (rounded-lg: 8-10px), never harsh square, never circular pill
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E84A27] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.99]';

  const sizeStyles = {
    sm: 'text-xs px-3 h-9 sm:h-8 min-h-[36px] sm:min-h-[32px] gap-1.5',
    md: 'text-sm px-4 h-11 sm:h-10 min-h-[44px] sm:min-h-[40px] gap-2',
    lg: 'text-sm px-5 h-12 sm:h-11 min-h-[48px] sm:min-h-[44px] gap-2.5 font-semibold',
  }[size];

  const variantStyles = {
    primary:
      'bg-[#E84A27] text-white hover:bg-[#D43C1B] active:bg-[#B83113] border border-transparent shadow-xs',
    secondary:
      'bg-[#3B1F14] text-white hover:bg-[#2A150D] active:bg-[#1A0B06] border border-transparent shadow-xs',
    outline:
      'bg-white text-[#3B1F14] hover:bg-[#FFF4EC] border border-[#E0BCA9] active:bg-[#FAEAE0] shadow-2xs',
    danger:
      'bg-[#C22810] text-white hover:bg-[#A8210C] border border-transparent shadow-xs',
    ghost:
      'bg-transparent text-[#3B1F14] hover:bg-[#FFC9A8]/30 active:bg-[#FFC9A8]/50 border border-transparent',
  }[variant];

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span
          className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent mr-1.5"
          role="status"
          aria-label="Loading"
        />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
};
