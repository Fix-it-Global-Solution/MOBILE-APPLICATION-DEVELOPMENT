import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { Chip, Surface, useTheme } from 'react-native-paper';
import { radius, spacing } from '../styles/theme';

interface FixItLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const FixItLogo: React.FC<FixItLogoProps> = ({
  size = 'md',
  showTagline = true,
}) => {
  const theme = useTheme();
  const dimensions = size === 'lg' ? 120 : size === 'md' ? 88 : 42;
  const innerPadding = size === 'sm' ? 6 : 12;

  return (
    <Surface style={styles.container} elevation={0}>
      <Surface
        elevation={2}
        style={[
          styles.logoWrapper,
          {
            width: dimensions,
            height: dimensions,
            padding: innerPadding,
            borderRadius: size === 'sm' ? radius.md : radius.xl,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outlineVariant,
          },
        ]}
      >
        <Image
          source={require('../../assets/logo.png')}
          tintColor={theme.colors.primary}
          style={{
            width: dimensions - innerPadding * 2,
            height: dimensions - innerPadding * 2,
            tintColor: theme.colors.primary,
          }}
          resizeMode="contain"
        />
      </Surface>

      {showTagline && (
        <Chip
          mode="outlined"
          compact
          icon="shield-checkmark-outline"
          style={[
            styles.taglineChip,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
          textStyle={[
            styles.taglineText,
            { color: theme.colors.onSurfaceVariant },
          ]}
        >
          CITIZENTECH • ZELADORIA INTELIGENTE
        </Chip>
      )}
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  taglineChip: {
    marginTop: spacing.sm,
    borderRadius: radius.full,
  },
  taglineText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
