import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export interface ThemeSwitchProps {
  iconSize?: number;
  className?: string;
  textOnly?: boolean;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => { ready: Promise<void> };
};

export function ThemeSwitch({ iconSize = 16, className, textOnly }: ThemeSwitchProps) {
  const { theme, toggleTheme } = useTheme();
  const { playTap } = useSound();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    playTap(theme === 'dark' ? 'lightTheme' : 'darkTheme');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as DocumentWithViewTransition;

    if (prefersReducedMotion) {
      toggleTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // A document transition freezes hit testing. Reveal just the mobile backdrop
    // so a second tap or swipe can navigate while the theme changes.
    const menu = event.currentTarget.closest('.wheel-dialog');
    if (menu && window.matchMedia('(max-width: 767px)').matches) {
      const previous = getComputedStyle(menu).backgroundColor;
      flushSync(toggleTheme);
      const next = getComputedStyle(menu).backgroundColor;
      const timing = { duration: 320, easing: 'ease-out' };
      menu.animate({ backgroundColor: [previous, previous] }, timing);
      menu.animate({
        backgroundColor: [next, next],
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
      }, { ...timing, pseudoElement: '::before' });
      return;
    }
    if (!doc.startViewTransition) {
      toggleTheme();
      return;
    }

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--vt-x', `${x}px`);
    rootStyle.setProperty('--vt-y', `${y}px`);
    rootStyle.setProperty('--vt-r', `${maxRadius}px`);

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        toggleTheme();
      });
    });
    void transition.ready.catch((error: unknown) => {
      // A viewport resize can skip the animation after the theme has updated.
      if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
    });
  };

  if (textOnly) {
    return (
      <button type="button" className={className} onClick={handleClick}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        Theme <small>{theme}</small>
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'bar-control',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'dark' ? (
          <motion.span
            key="sun"
            initial={{ rotate: -45, scale: 0.5, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 45, scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            className="inline-flex items-center justify-center"
          >
            <Sun size={iconSize} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 45, scale: 0.5, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -45, scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            className="inline-flex items-center justify-center"
          >
            <Moon size={iconSize} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

