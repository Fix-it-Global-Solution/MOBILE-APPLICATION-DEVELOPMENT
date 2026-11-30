import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Button, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing } from '../styles/theme';

interface PrimaryButtonProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap | string;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  onPress,
  style,
}) => {
  const theme = useTheme();

  const getMode = (): 'contained' | 'contained-tonal' | 'outlined' => {
    switch (variant) {
      case 'secondary':
        return 'contained-tonal';
      case 'outline':
        return 'outlined';
      case 'danger':
      case 'primary':
      default:
        return 'contained';
    }
  };

  const getButtonColor = (): string | undefined => {
    switch (variant) {
      case 'danger':
        return theme.colors.error;
      case 'secondary':
        return theme.colors.secondaryContainer;
      case 'outline':
        return undefined;
      case 'primary':
      default:
        return theme.colors.primary;
    }
  };

  const getTextColor = (): string | undefined => {
    switch (variant) {
      case 'danger':
        return theme.colors.onError;
      case 'secondary':
        return theme.colors.onSecondaryContainer;
      case 'outline':
        return theme.colors.onSurface;
      case 'primary':
      default:
        return theme.colors.onPrimary;
    }
  };

  return (
    <Button
      mode={getMode()}
      icon={icon}
      loading={loading}
      disabled={disabled || loading}
      onPress={onPress}
      buttonColor={getButtonColor()}
      textColor={getTextColor()}
      contentStyle={styles.content}
      labelStyle={styles.label}
      style={[styles.button, style]}
    >
      {title}
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.md,
  },
  content: {
    minHeight: 48,
    paddingHorizontal: spacing.sm,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
