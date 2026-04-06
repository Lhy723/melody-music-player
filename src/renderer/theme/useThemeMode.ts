import { useCallback, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'melody.theme.mode';

const isThemeMode = (value: string | null): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

const getInitialThemeMode = (): ThemeMode => {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return isThemeMode(stored) ? stored : 'system';
};

const getSystemDark = (): boolean => window.matchMedia('(prefers-color-scheme: dark)').matches;

export const useThemeMode = () => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(getInitialThemeMode);
  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (event: MediaQueryListEvent): void => {
      setSystemDark(event.matches);
    };

    media.addEventListener('change', listener);
    return () => {
      media.removeEventListener('change', listener);
    };
  }, []);

  const resolvedTheme = useMemo<ResolvedTheme>(
    () => (themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode),
    [themeMode, systemDark]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const setThemeMode = useCallback((mode: ThemeMode): void => {
    setThemeModeState(mode);
    window.localStorage.setItem(STORAGE_KEY, mode);
  }, []);

  const toggleThemeMode = useCallback((): void => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setThemeMode]);

  return {
    themeMode,
    resolvedTheme,
    setThemeMode,
    toggleThemeMode,
  };
};
