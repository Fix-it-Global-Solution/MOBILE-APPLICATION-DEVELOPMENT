import {
  MD3DarkTheme,
  MD3LightTheme,
  MD3Theme,
} from 'react-native-paper';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  Theme as NavigationTheme,
} from '@react-navigation/native';
import { CriticidadeNivel, StatusOcorrencia } from '../types';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

/**
 * Tema Claro baseado no Material Design 3 (MD3LightTheme).
 * Personaliza primary e secondary de forma sóbria e institucional,
 * preservando os tokens nativos de superfície, fundo e elevação do MD3.
 */
export const fixItLightTheme: MD3Theme = {
  ...MD3LightTheme,
  dark: false,
  colors: {
    ...MD3LightTheme.colors,
    primary: 'rgb(15, 118, 110)',
    onPrimary: 'rgb(255, 255, 255)',
    primaryContainer: 'rgb(204, 251, 241)',
    onPrimaryContainer: 'rgb(19, 78, 74)',
    secondary: 'rgb(3, 105, 161)',
    onSecondary: 'rgb(255, 255, 255)',
    secondaryContainer: 'rgb(224, 242, 254)',
    onSecondaryContainer: 'rgb(12, 74, 110)',
    tertiary: 'rgb(180, 83, 9)',
    onTertiary: 'rgb(255, 255, 255)',
    tertiaryContainer: 'rgb(254, 243, 199)',
    onTertiaryContainer: 'rgb(120, 53, 15)',
  },
};

/**
 * Tema Escuro baseado no Material Design 3 (MD3DarkTheme).
 * Personaliza primary e secondary de forma sóbria,
 * mantendo os tokens nativos de superfície, fundo e elevação do MD3.
 */
export const fixItDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  dark: true,
  colors: {
    ...MD3DarkTheme.colors,
    primary: 'rgb(94, 234, 212)',
    onPrimary: 'rgb(19, 78, 74)',
    primaryContainer: 'rgb(17, 94, 89)',
    onPrimaryContainer: 'rgb(204, 251, 241)',
    secondary: 'rgb(125, 211, 252)',
    onSecondary: 'rgb(12, 74, 110)',
    secondaryContainer: 'rgb(7, 89, 133)',
    onSecondaryContainer: 'rgb(224, 242, 254)',
    tertiary: 'rgb(251, 191, 36)',
    onTertiary: 'rgb(120, 53, 15)',
    tertiaryContainer: 'rgb(146, 64, 14)',
    onTertiaryContainer: 'rgb(254, 243, 199)',
  },
};

export function getNavigationTheme(paperTheme: MD3Theme): NavigationTheme {
  const baseNav = paperTheme.dark
    ? NavigationDarkTheme
    : NavigationDefaultTheme;

  return {
    ...baseNav,
    dark: paperTheme.dark,
    colors: {
      ...baseNav.colors,
      primary: paperTheme.colors.primary,
      background: paperTheme.colors.background,
      card: paperTheme.colors.elevation.level2,
      text: paperTheme.colors.onSurface,
      border: paperTheme.colors.outlineVariant,
      notification: paperTheme.colors.error,
    },
  };
}

/**
 * Retorna tokens de cor baseados no tema MD3 ativo para cada nível de criticidade,
 * garantindo contraste adequado tanto no modo claro quanto no escuro.
 */
export function getCriticidadeColors(
  theme: MD3Theme,
  criticidade: CriticidadeNivel
): { main: string; container: string; onContainer: string } {
  switch (criticidade) {
    case 'CRITICA':
      return {
        main: theme.colors.error,
        container: theme.colors.errorContainer,
        onContainer: theme.colors.onErrorContainer,
      };
    case 'ALTA':
      return {
        main: theme.colors.tertiary,
        container: theme.colors.tertiaryContainer,
        onContainer: theme.colors.onTertiaryContainer,
      };
    case 'MEDIA':
      return {
        main: theme.colors.secondary,
        container: theme.colors.secondaryContainer,
        onContainer: theme.colors.onSecondaryContainer,
      };
    case 'BAIXA':
    default:
      return {
        main: theme.colors.primary,
        container: theme.colors.primaryContainer,
        onContainer: theme.colors.onPrimaryContainer,
      };
  }
}

/**
 * Retorna tokens de cor baseados no tema MD3 ativo para cada status de ocorrência.
 */
export function getStatusColors(
  theme: MD3Theme,
  status: StatusOcorrencia
): { main: string; container: string; onContainer: string } {
  switch (status) {
    case 'ABERTO':
      return {
        main: theme.colors.error,
        container: theme.colors.errorContainer,
        onContainer: theme.colors.onErrorContainer,
      };
    case 'EM_ANALISE':
      return {
        main: theme.colors.tertiary,
        container: theme.colors.tertiaryContainer,
        onContainer: theme.colors.onTertiaryContainer,
      };
    case 'EM_EXECUCAO':
      return {
        main: theme.colors.secondary,
        container: theme.colors.secondaryContainer,
        onContainer: theme.colors.onSecondaryContainer,
      };
    case 'CONCLUIDO':
      return {
        main: theme.colors.primary,
        container: theme.colors.primaryContainer,
        onContainer: theme.colors.onPrimaryContainer,
      };
    case 'CANCELADO':
    default:
      return {
        main: theme.colors.outline,
        container: theme.colors.surfaceVariant,
        onContainer: theme.colors.onSurfaceVariant,
      };
  }
}
