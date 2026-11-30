import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MD3Theme } from 'react-native-paper';
import { Theme as NavigationTheme } from '@react-navigation/native';
import {
  fixItDarkTheme,
  fixItLightTheme,
  getNavigationTheme,
} from '../styles/theme';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = '@FixIt:theme_mode';

export interface ThemeContextData {
  themeMode: ThemeMode;
  isDarkMode: boolean;
  paperTheme: MD3Theme;
  navigationTheme: NavigationTheme;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemColorScheme = useColorScheme();
  const initialMode: ThemeMode =
    systemColorScheme === 'dark' ? 'dark' : 'light';

  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialMode);
  const [hasUserPreference, setHasUserPreference] = useState<boolean>(false);

  useEffect(() => {
    async function loadSavedTheme() {
      try {
        const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') {
          setThemeModeState(saved);
          setHasUserPreference(true);
        }
      } catch {
        // Fallback silencioso para a preferência do sistema ou tema claro
      }
    }
    loadSavedTheme();
  }, []);

  useEffect(() => {
    if (!hasUserPreference && systemColorScheme) {
      setThemeModeState(systemColorScheme === 'dark' ? 'dark' : 'light');
    }
  }, [systemColorScheme, hasUserPreference]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    setHasUserPreference(true);
    AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      setHasUserPreference(true);
      AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const isDarkMode = themeMode === 'dark';

  const paperTheme = useMemo(
    () => (isDarkMode ? fixItDarkTheme : fixItLightTheme),
    [isDarkMode]
  );

  const navigationTheme = useMemo(
    () => getNavigationTheme(paperTheme),
    [paperTheme]
  );

  const value = useMemo(
    () => ({
      themeMode,
      isDarkMode,
      paperTheme,
      navigationTheme,
      toggleTheme,
      setThemeMode,
    }),
    [themeMode, isDarkMode, paperTheme, navigationTheme, toggleTheme, setThemeMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export function useAppTheme(): ThemeContextData {
  const context = useContext(ThemeContext);
  if (!context || !context.paperTheme) {
    throw new Error('useAppTheme deve ser utilizado dentro de um ThemeProvider');
  }
  return context;
}
