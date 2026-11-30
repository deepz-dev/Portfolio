import { SoundToggle } from '@/components/ui/SoundToggle';
import { ThemeSwitch } from '@/components/ui/ThemeSwitch';
import { cn } from '@/lib/utils';

export interface ControlsDockProps {
  className?: string;
}

export function ControlsDock({ className }: ControlsDockProps) {
  return (
    <div
      className={cn(
        'fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full border border-border bg-surface/85 p-1.5 shadow-[0_0_24px_-6px_var(--glow)] backdrop-blur-md',
        className
      )}
    >
      <SoundToggle />
      <ThemeSwitch />
    </div>
  );
}
