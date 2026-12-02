import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';

export interface SoundToggleProps { className?: string }

export function SoundToggle({ className }: SoundToggleProps) {
  const { soundEnabled, toggleSound } = useSound();
  return <button type="button" className={cn('bar-control sound-label', className)}
    aria-label="Sound effects" aria-pressed={soundEnabled} onClick={toggleSound}>
    SOUND [{soundEnabled ? 'ON' : 'OFF'}]
  </button>;
}
