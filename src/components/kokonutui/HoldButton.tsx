import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface HoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onConfirm: () => void;
  holdDuration?: number; // ms to hold (default 1200ms)
  children: React.ReactNode;
  confirmedText?: string;
  variant?: 'primary' | 'danger' | 'outline';
}

/**
 * Kokonut UI Animated Hold Button
 * Press and hold to confirm high-stakes actions with a smooth filling progress bar.
 */
export const HoldButton: React.FC<HoldButtonProps> = ({
  onConfirm,
  holdDuration = 1200,
  children,
  confirmedText = 'Confirmed!',
  variant = 'primary',
  className,
  disabled,
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const startHold = () => {
    if (disabled || isConfirmed) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!startTimeRef.current) return;
      const elapsed = now - startTimeRef.current;
      const p = Math.min(elapsed / holdDuration, 1);
      setProgress(p * 100);

      if (p >= 1) {
        setIsConfirmed(true);
        setIsHolding(false);
        onConfirm();
        setTimeout(() => {
          setIsConfirmed(false);
          setProgress(0);
        }, 2000);
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  };

  const endHold = () => {
    if (isConfirmed) return;
    setIsHolding(false);
    startTimeRef.current = null;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    // Smoothly drain progress back to zero
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const variantStyles = {
    primary: 'bg-[#E84A27] text-white hover:bg-[#D43C1B] border-[#C53514]/30',
    danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border-[#7F1D1D]',
    outline: 'bg-white text-[#3B1F14] hover:bg-[#FAEAE0] border-[#E0BCA9]',
  }[variant];

  const fillStyles = {
    primary: 'bg-white/25',
    danger: 'bg-white/30',
    outline: 'bg-[#E84A27]/20',
  }[variant];

  return (
    <button
      type="button"
      onMouseDown={startHold}
      onMouseUp={endHold}
      onMouseLeave={endHold}
      onTouchStart={startHold}
      onTouchEnd={endHold}
      disabled={disabled}
      className={cn(
        'group relative inline-flex items-center justify-center overflow-hidden rounded-lg px-4 h-10 min-h-[44px] text-xs font-semibold cursor-pointer select-none',
        'border shadow-xs transition-[background-color,scale] duration-150 active:scale-[0.98]',
        variantStyles,
        className
      )}
    >
      {/* Dynamic progress bar fill */}
      <span
        style={{ width: `${progress}%` }}
        className={cn(
          'absolute left-0 top-0 bottom-0 transition-[width] duration-75 ease-linear pointer-events-none',
          fillStyles
        )}
      />

      <span className="relative z-10 flex items-center gap-2">
        {isConfirmed ? (
          <span className="flex items-center gap-1.5 font-bold">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            <span>{confirmedText}</span>
          </span>
        ) : (
          <>
            <span>{children}</span>
            {isHolding && (
              <span className="text-[10px] font-mono opacity-80 animate-pulse">
                (Hold {Math.round((1 - progress / 100) * 10) / 10}s)
              </span>
            )}
          </>
        )}
      </span>
    </button>
  );
};
