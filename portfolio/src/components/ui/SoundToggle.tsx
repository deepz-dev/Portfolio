import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';

export interface SoundToggleProps {
  iconSize?: number;
  className?: string;
}

export function SoundToggle({ iconSize = 16, className }: SoundToggleProps) {
  const { soundEnabled, toggleSound } = useSound();

  return (
    <motion.button
      type="button"
      onClick={toggleSound}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
      aria-pressed={soundEnabled}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-elevated shadow-sm transition-colors hover:border-border-strong hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        soundEnabled ? 'text-accent-ink' : 'text-text-muted',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {soundEnabled ? (
          <motion.span
            key="volume-on"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            className="inline-flex items-center justify-center"
          >
            <Volume2 size={iconSize} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="volume-off"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            className="inline-flex items-center justify-center"
          >
            <VolumeX size={iconSize} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
