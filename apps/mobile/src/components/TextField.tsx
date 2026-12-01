import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { typefaceFor } from '../fonts';
import { useLanguage } from '../i18n/useT';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';

interface TextFieldProps
  extends Pick<
    TextInputProps,
    'value' | 'onChangeText' | 'placeholder' | 'keyboardType' | 'maxLength' | 'multiline' | 'accessibilityLabel'
  > {
  value: string;
  onChangeText: (value: string) => void;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    input: {
      minHeight: minTapSize + 12,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      color: colors.text,
      fontSize: 20,
    },
    multiline: { minHeight: 120, textAlignVertical: 'top' as const },
  });

export function TextField({ multiline, ...rest }: TextFieldProps) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const face = typefaceFor(useLanguage());

  return (
    <TextInput
      {...rest}
      multiline={multiline}
      placeholderTextColor={colors.mutedText}
      selectionColor={colors.primary}
      style={[styles.input, multiline && styles.multiline, { fontFamily: face.medium }]}
    />
  );
}
