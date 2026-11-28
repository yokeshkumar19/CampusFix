import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

export type ParticleButtonStatus = 'idle' | 'pending' | 'success' | 'error';

export interface ParticleButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown> | unknown;
  children?: React.ReactNode;
  pendingLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  status?: ParticleButtonStatus;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  particles?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  w: number;
  h: number;
  color: string;
}

const PARTICLE_COUNT = 24;
const GRAVITY = 0.0018;
const DRAG = 0.002;
const LIFETIME = 700;
const BLEED = 60;

function createParticles(originX: number, width: number): Particle[] {
  const colors = ['#E84A27', '#FF7F50', '#F5D8C7', '#20834B', '#FFD700', '#FFFFFF'];
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const spread = (Math.random() - 0.5) * Math.min(width, 140);
    const x = Math.min(Math.max(originX + spread, 4), width - 4);
    const speed = 0.22 + Math.random() * 0.28;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    return {
      x,
      y: 0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.03,
      w: i % 2 === 0 ? 5 : 3,
      h: i % 3 === 0 ? 3 : 4,
      color: colors[i % colors.length],
    };
  });
}

function ParticleBurst({
  originX,
  onDone,
}: {
  originX: number;
  onDone: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    if (!ctx || !parent) return;

    const dpr = window.devicePixelRatio || 1;
    const width = parent.offsetWidth;
    const height = parent.offsetHeight;
    canvas.width = (width + BLEED * 2) * dpr;
    canvas.height = (height + BLEED * 2) * dpr;
    ctx.scale(dpr, dpr);

    const particles = createParticles(originX, width);
    const start = performance.now();
    let animId: number;

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / LIFETIME, 1);
      ctx.clearRect(0, 0, width + BLEED * 2, height + BLEED * 2);

      particles.forEach((p) => {
        p.vy += GRAVITY * 16;
        p.vx *= 1 - DRAG * 16;
        p.x += p.vx * 16;
        p.y += p.vy * 16;
        p.angle += p.spin * 16;

        ctx.save();
        ctx.translate(p.x + BLEED, p.y + BLEED);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (progress < 1) {
        animId = requestAnimationFrame(frame);
      } else {
        onDone();
      }
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [originX, onDone]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute -inset-[60px] z-50 h-[calc(100%+120px)] w-[calc(100%+120px)]"
    />
  );
}

/**
 * Kokonut UI Animated Particle Status Button
 * Transitions between Idle -> Pending -> Success (with particle burst & drawn checkmark)
 */
export const ParticleButton: React.FC<ParticleButtonProps> = ({
  children,
  pendingLabel = 'Processing...',
  successLabel = 'Success!',
  errorLabel = 'Failed',
  status: controlledStatus,
  variant = 'primary',
  size = 'md',
  icon,
  particles = true,
  onClick,
  className,
  disabled,
  ...props
}) => {
  const [internalStatus, setInternalStatus] = useState<ParticleButtonStatus>('idle');
  const [burst, setBurst] = useState<{ id: number; originX: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const status = controlledStatus ?? internalStatus;

  const prevStatusRef = useRef(status);

  useEffect(() => {
    if (prevStatusRef.current !== status && status === 'success' && particles) {
      const button = buttonRef.current;
      const originX = button ? button.offsetWidth / 2 : 100;
      setBurst({ id: Date.now(), originX });
    }
    prevStatusRef.current = status;
  }, [status, particles]);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (status === 'pending') return;

    if (onClick) {
      const res: unknown = onClick(e);
      if (res && typeof (res as Promise<unknown>).then === 'function') {
        setInternalStatus('pending');
        try {
          await (res as Promise<unknown>);
          setInternalStatus('success');
          setTimeout(() => setInternalStatus('idle'), 2200);
        } catch {
          setInternalStatus('error');
          setTimeout(() => setInternalStatus('idle'), 2500);
        }
      }
    }
  };

  const variantStyles = {
    primary:
      'bg-[#E84A27] text-white hover:bg-[#D43C1B] active:bg-[#BF3213] border border-[#C53514]/30 shadow-xs',
    secondary:
      'bg-[#3B1F14] text-white hover:bg-[#25130C] active:bg-[#1A0D08] border border-[#25130C] shadow-xs',
    outline:
      'bg-white text-[#3B1F14] hover:bg-[#FAEAE0] active:bg-[#F5D8C7] border border-[#E0BCA9] shadow-2xs',
  }[variant];

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 min-h-[44px] px-4 text-xs font-semibold',
    lg: 'h-11 min-h-[48px] px-6 text-sm font-semibold',
  }[size];

  return (
    <div className="relative inline-block">
      {burst && (
        <ParticleBurst
          key={burst.id}
          originX={burst.originX}
          onDone={() => setBurst(null)}
        />
      )}
      <motion.button
        ref={buttonRef}
        type="button"
        disabled={disabled || status === 'pending'}
        onClick={handleClick}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'relative inline-flex items-center justify-center overflow-hidden rounded-lg font-medium cursor-pointer',
          'transition-[background-color,border-color,box-shadow] duration-200 ease-out',
          'focus-visible:outline-2 focus-visible:outline-[#E84A27] focus-visible:outline-offset-2',
          status === 'success' && 'bg-[#18683B] hover:bg-[#135430] border-[#135430]',
          status === 'error' && 'bg-[#B91C1C] hover:bg-[#991B1B] border-[#7F1D1D]',
          variantStyles,
          sizeStyles,
          className
        )}
        {...(props as any)}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === 'pending' && (
            <motion.span
              key="pending"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>{pendingLabel}</span>
            </motion.span>
          )}

          {status === 'success' && (
            <motion.span
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 text-white font-semibold whitespace-nowrap"
            >
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span>{successLabel}</span>
            </motion.span>
          )}

          {status === 'error' && (
            <motion.span
              key="error"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              className="flex items-center gap-2 text-white whitespace-nowrap"
            >
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>{errorLabel}</span>
            </motion.span>
          )}

          {status === 'idle' && (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              {icon && <span className="shrink-0">{icon}</span>}
              <span>{children}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};
