import React, {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '../../lib/utils';

type Modifier = 'mod' | 'ctrl' | 'alt' | 'shift';

interface ParsedShortcut {
  modifiers: Modifier[];
  key: string;
}

interface CommandButtonProps extends ComponentProps<'button'> {
  children?: ReactNode;
  shortcut?: string;
  global?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
}

const APPLE_PLATFORM = /mac|iphone|ipad|ipod/i;
const MODIFIERS = new Set<Modifier>(['mod', 'ctrl', 'alt', 'shift']);

const parseShortcut = (shortcut: string): ParsedShortcut => {
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const modifiers = parts.filter((part): part is Modifier =>
    MODIFIERS.has(part as Modifier)
  );
  const key = parts.find((part) => !MODIFIERS.has(part as Modifier)) ?? 'k';
  return { modifiers, key };
};

const MAC_LABELS: Record<Modifier, string> = {
  mod: '⌘',
  ctrl: '⌃',
  alt: '⌥',
  shift: '⇧',
};
const PC_LABELS: Record<Modifier, string> = {
  mod: 'Ctrl',
  ctrl: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
};

const ARIA_KEYS: Record<Modifier, [string, string]> = {
  mod: ['Meta', 'Control'],
  ctrl: ['Control', 'Control'],
  alt: ['Alt', 'Alt'],
  shift: ['Shift', 'Shift'],
};

const ariaKey = (key: string) => {
  if (key === 'enter') return 'Enter';
  if (key === 'space') return 'Space';
  return key.length === 1 ? key.toUpperCase() : key;
};

const keyLabel = (key: string) => {
  if (key === 'enter') return '↵';
  if (key === 'space') return 'Space';
  return key.length === 1 ? key.toUpperCase() : key;
};

const isKey = (event: KeyboardEvent, key: string) => {
  const pressed = event.key.toLowerCase();
  if (key === 'space') return event.code === 'Space';
  return (
    pressed === key ||
    event.code === `Key${key.toUpperCase()}` ||
    event.code === `Digit${key}`
  );
};

const isModifierDown = (modifier: Modifier, event: KeyboardEvent, isMac: boolean) => {
  switch (modifier) {
    case 'mod':
      return isMac ? event.metaKey : event.ctrlKey;
    case 'ctrl':
      return event.ctrlKey;
    case 'alt':
      return event.altKey;
    case 'shift':
      return event.shiftKey;
    default:
      return false;
  }
};

const matches = (event: KeyboardEvent, shortcut: ParsedShortcut, isMac: boolean) => {
  const needsMod = shortcut.modifiers.includes('mod');
  const needsCtrl = shortcut.modifiers.includes('ctrl');
  const needsAlt = shortcut.modifiers.includes('alt');
  const needsShift = shortcut.modifiers.includes('shift');

  const hasMod = isMac ? event.metaKey : event.ctrlKey;
  const hasCtrl = event.ctrlKey;
  const hasAlt = event.altKey;
  const hasShift = event.shiftKey;

  if (needsMod !== hasMod) return false;
  if (!needsMod && needsCtrl !== hasCtrl) return false;
  if (needsAlt !== hasAlt) return false;
  if (needsShift !== hasShift) return false;

  return isKey(event, shortcut.key);
};

const isTyping = (target: EventTarget | null) => {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
};

function Keycap({ label, pressed }: { label: string; pressed: boolean }) {
  return (
    <kbd
      className={cn(
        'inline-flex min-w-5 h-5 items-center justify-center rounded px-1.5 font-mono text-[10px] font-semibold transition-all duration-75',
        pressed
          ? 'translate-y-0.5 bg-[#E84A27] text-white shadow-none'
          : 'bg-[#FAEAE0] text-[#7D4D38] border border-[#E0BCA9] shadow-2xs'
      )}
    >
      {label}
    </kbd>
  );
}

export const CommandButton: React.FC<CommandButtonProps> = ({
  children,
  shortcut = 'mod+k',
  global = true,
  variant = 'primary',
  className,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isMac] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform;
    return APPLE_PLATFORM.test(platform);
  });
  const [held, setHeld] = useState<{ modifiers: Modifier[]; key: boolean }>({
    modifiers: [],
    key: false,
  });

  const parsed = parseShortcut(shortcut);
  const parsedRef = useRef(parsed);

  useEffect(() => {
    parsedRef.current = parsed;
  }, [parsed]);

  useEffect(() => {
    if (!global) return;

    const sync = (event: KeyboardEvent, isDown: boolean) => {
      const { modifiers, key } = parsedRef.current;
      const next = {
        modifiers: modifiers.filter((m) => isModifierDown(m, event, isMac)),
        key: isDown && isKey(event, key),
      };
      setHeld((current) =>
        current.key === next.key &&
        current.modifiers.join() === next.modifiers.join()
          ? current
          : next
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const current = parsedRef.current;
      const needsModifier = current.modifiers.some((m) => m !== 'shift');
      if (!needsModifier && isTyping(event.target)) return;

      sync(event, true);
      if (
        !event.repeat &&
        matches(event, current, isMac) &&
        !buttonRef.current?.disabled
      ) {
        event.preventDefault();
        buttonRef.current?.click();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => sync(event, false);
    const release = () =>
      setHeld((current) =>
        current.key || current.modifiers.length > 0
          ? { modifiers: [], key: false }
          : current
      );

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', release);
    };
  }, [global, isMac]);

  const labels = isMac ? MAC_LABELS : PC_LABELS;
  const keyshortcuts = [
    ...parsed.modifiers.map((m) => ARIA_KEYS[m][isMac ? 0 : 1]),
    ariaKey(parsed.key),
  ].join('+');

  const variantStyles =
    variant === 'primary'
      ? 'bg-[#E84A27] text-white hover:bg-[#D43C1B] active:bg-[#B83113] border border-transparent shadow-xs'
      : 'bg-white text-[#3B1F14] border border-[#E0BCA9] hover:bg-[#FAEAE0] active:bg-[#F5D8C7] shadow-2xs';

  return (
    <button
      aria-keyshortcuts={keyshortcuts}
      className={cn(
        'group inline-flex h-10 sm:h-9 min-h-[40px] sm:min-h-[36px] cursor-pointer items-center gap-2 sm:gap-2.5 rounded-lg px-3.5 sm:px-3 text-xs font-medium transition-colors',
        variantStyles,
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E84A27] focus-visible:ring-offset-1',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      ref={buttonRef}
      type="button"
      {...props}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="hidden sm:inline-flex items-center gap-1 transition-opacity duration-150"
      >
        {parsed.modifiers.map((modifier) => (
          <Keycap
            key={modifier}
            label={labels[modifier]}
            pressed={held.modifiers.includes(modifier)}
          />
        ))}
        <Keycap label={keyLabel(parsed.key)} pressed={held.key} />
      </span>
    </button>
  );
};
