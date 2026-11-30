import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { playPop as rawPlayPop, playTick as rawPlayTick, unlockAudio } from '@/lib/sound';

const STORAGE_KEY = 'portfolio-sound-enabled';

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  playTick: () => void;
  playPop: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

function getInitialSoundEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export interface SoundProviderProps {
  children: ReactNode;
}

export function SoundProvider({ children }: SoundProviderProps) {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(getInitialSoundEnabled);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage access errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (!soundEnabled) {
      return;
    }
    const handleFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        unlockAudio();
        rawPlayPop();
      }
      return next;
    });
  }, []);

  const playTick = useCallback(() => {
    if (soundEnabled) {
      rawPlayTick();
    }
  }, [soundEnabled]);

  const playPop = useCallback(() => {
    if (soundEnabled) {
      rawPlayPop();
    }
  }, [soundEnabled]);

  const value = useMemo<SoundContextValue>(
    () => ({
      soundEnabled,
      toggleSound,
      playTick,
      playPop,
    }),
    [soundEnabled, toggleSound, playTick, playPop]
  );

  return createElement(SoundContext.Provider, { value }, children);
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return ctx;
}
