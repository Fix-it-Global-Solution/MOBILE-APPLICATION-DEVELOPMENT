import React, { useState } from 'react';
import { StyleProp, StyleSheet, TextInputProps, TextStyle } from 'react-native';
import { HelperText, Surface, TextInput, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing } from '../styles/theme';

interface CustomInputProps extends Omit<TextInputProps, 'style' | 'selectionColor' | 'cursorColor'> {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap | string;
  error?: string;
  isPassword?: boolean;
  style?: StyleProp<TextStyle>;
}

export const CustomInput: React.FC<CustomInputProps> = ({
  label,
  icon,
  error,
  isPassword = false,
  editable = true,
  multiline = false,
  numberOfLines,
  style,
  ...rest
}) => {
  const theme = useTheme();
  const [hidePassword, setHidePassword] = useState(isPassword);

  return (
    <Surface style={styles.wrapper} elevation={0}>
      <TextInput
        mode="outlined"
        label={label}
        error={!!error}
        disabled={!editable}
        editable={editable}
        secureTextEntry={isPassword ? hidePassword : false}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textColor={theme.colors.onSurface}
        outlineColor={theme.colors.outline}
        activeOutlineColor={theme.colors.primary}
        style={[
          { backgroundColor: theme.colors.surface },
          multiline && styles.multilineInput,
          style,
        ]}
        left={
          icon ? (
            <TextInput.Icon
              icon={icon}
              color={
                error
                  ? theme.colors.error
                  : theme.colors.onSurfaceVariant
              }
            />
          ) : undefined
        }
        right={
          isPassword ? (
            <TextInput.Icon
              icon={hidePassword ? 'eye-off-outline' : 'eye-outline'}
              disabled={!editable}
              onPress={() => setHidePassword((prev) => !prev)}
            />
          ) : undefined
        }
        {...rest}
      />

      {!!error && (
        <HelperText type="error" visible={!!error} style={styles.helperText}>
          {error}
        </HelperText>
      )}
    </Surface>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  helperText: {
    paddingHorizontal: spacing.xs,
  },
});
