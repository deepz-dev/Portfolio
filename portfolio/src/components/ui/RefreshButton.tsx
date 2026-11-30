import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';

export interface RefreshButtonProps {
  onRefresh?: () => void | Promise<void>;
  iconSize?: number;
  label?: string;
  className?: string;
}

export function RefreshButton({
  onRefresh,
  iconSize = 15,
  label,
  className,
}: RefreshButtonProps) {
  const { playPop } = useSound();
  const rotationRef = useRef<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);

  const handleTapStart = () => {
    rotationRef.current -= 20;
    setRotation(rotationRef.current);
  };

  const handleClick = async () => {
    playPop();
    setIsSpinning(true);
    try {
      await onRefresh?.();
    } finally {
      rotationRef.current -= 340;
      setRotation(rotationRef.current);
      setIsSpinning(false);
    }
  };

  return (
    <motion.button
      type="button"
      onTapStart={handleTapStart}
      onClick={() => void handleClick()}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 350, damping: 22 }}
      aria-label={label ?? 'Replay intro animation'}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border border-border bg-accent-soft text-accent-ink shadow-sm transition-colors hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        label ? 'h-9 px-3.5 text-xs font-medium' : 'h-9 w-9',
        className
      )}
    >
      <motion.span
        animate={{ rotate: rotation }}
        transition={
          isSpinning
            ? { type: 'spring', stiffness: 400, damping: 25 }
            : { type: 'spring', stiffness: 200, damping: 18 }
        }
        className="inline-flex items-center justify-center"
      >
        <RotateCcw size={iconSize} aria-hidden="true" />
      </motion.span>
      {label ? <span>{label}</span> : null}
    </motion.button>
  );
}
