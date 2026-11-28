import React from 'react';
import { cn } from '../../lib/utils';

export interface SlideTextButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: string;
  hoverText?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

/**
 * Kokonut UI Animated Slide Text Button
 * On hover, the primary label smoothly slides up and a secondary hover label slides in from below.
 */
const sanitizeText = (str?: string) =>
  str
    ? str
        .replace(/&rarr;/g, '→')
        .replace(/&larr;/g, '←')
        .replace(/&bull;/g, '•')
        .replace(/&amp;/g, '&')
    : '';

export const SlideTextButton: React.FC<SlideTextButtonProps> = ({
  text,
  hoverText,
  variant = 'primary',
  size = 'md',
  icon,
  className,
  ...props
}) => {
  const displayText = sanitizeText(text);
  const slideText = sanitizeText(hoverText ?? text);

  const variantStyles = {
    primary:
      'bg-[#E84A27] text-white hover:bg-[#D43C1B] active:bg-[#BF3213] shadow-xs border border-[#C53514]/30',
    secondary:
      'bg-[#3B1F14] text-white hover:bg-[#25130C] active:bg-[#1A0D08] shadow-xs border border-[#25130C]',
    outline:
      'bg-white text-[#3B1F14] hover:bg-[#FAEAE0] active:bg-[#F5D8C7] border border-[#E0BCA9] shadow-2xs',
    ghost:
      'bg-transparent text-[#633B2B] hover:text-[#3B1F14] hover:bg-[#FAEAE0]/60 active:bg-[#F5D8C7]',
  }[variant];

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 min-h-[44px] px-4 text-xs font-semibold',
    lg: 'h-11 min-h-[48px] px-5 text-sm font-semibold',
  }[size];

  return (
    <button
      className={cn(
        'group relative inline-flex items-center justify-center overflow-hidden rounded-lg font-medium cursor-pointer',
        'transition-[background-color,scale,opacity,box-shadow] duration-200 ease-out active:scale-[0.98]',
        'focus-visible:outline-2 focus-visible:outline-[#E84A27] focus-visible:outline-offset-2',
        variantStyles,
        sizeStyles,
        className
      )}
      {...props}
    >
      <span className="grid justify-items-center transition-transform duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full">
        {/* Default label */}
        <span className="col-start-1 row-start-1 flex items-center gap-2 opacity-100 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0">
          {icon && <span className="shrink-0">{icon}</span>}
          <span>{displayText}</span>
        </span>
        {/* Hover label sliding up */}
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 flex translate-y-full items-center gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {icon && <span className="shrink-0">{icon}</span>}
          <span>{slideText}</span>
        </span>
      </span>
    </button>
  );
};
