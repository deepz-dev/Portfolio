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
import { muteTapSounds, playTapSound, type TapSound } from '@/lib/sound';

const STORAGE_KEY = 'portfolio-sound-enabled';

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  playTap: (sound: TapSound) => void;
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

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) void playTapSound('soundOn');
    else muteTapSounds();
  }, [soundEnabled]);

  const playTap = useCallback((sound: TapSound) => {
    if (soundEnabled) void playTapSound(sound);
  }, [soundEnabled]);

  const value = useMemo<SoundContextValue>(
    () => ({
      soundEnabled,
      toggleSound,
      playTap,
    }),
    [soundEnabled, toggleSound, playTap]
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
