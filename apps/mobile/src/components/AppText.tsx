import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { typefaceFor, type TypeWeight } from '../fonts';
import { useLanguage } from '../i18n/useT';
import type { LanguageCode } from '../i18n/languages';
import { useColors, type Palette } from '../theme';

type Variant = 'hero' | 'title' | 'name' | 'section' | 'body' | 'strong' | 'caption' | 'button';
type Tone = 'text' | 'muted' | 'primary' | 'onPhoto' | 'danger' | 'primaryText' | 'accent';

const SPEC: Record<Variant, { size: number; line: number; weight: TypeWeight }> = {
  hero: { size: 34, line: 44, weight: 'bold' },
  title: { size: 26, line: 34, weight: 'bold' },
  name: { size: 30, line: 40, weight: 'bold' },
  section: { size: 20, line: 28, weight: 'semibold' },
  body: { size: 18, line: 28, weight: 'regular' },
  strong: { size: 18, line: 26, weight: 'semibold' },
  caption: { size: 15, line: 22, weight: 'medium' },
  button: { size: 20, line: 26, weight: 'bold' },
};

function toneColor(palette: Palette, tone: Tone): string {
  if (tone === 'muted') return palette.mutedText;
  if (tone === 'primary') return palette.primary;
  if (tone === 'onPhoto') return palette.onPhoto;
  if (tone === 'danger') return palette.danger;
  if (tone === 'primaryText') return palette.primaryText;
  if (tone === 'accent') return palette.accent;
  return palette.text;
}

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  /** Draw this string in a specific language's typeface, such as a language name. */
  language?: LanguageCode;
  style?: StyleProp<TextStyle>;
}

export function AppText({ variant = 'body', tone = 'text', language, style, ...rest }: AppTextProps) {
  const appLanguage = useLanguage();
  const colors = useColors();
  const face = typefaceFor(language ?? appLanguage);
  const spec = SPEC[variant];

  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: face[spec.weight],
          fontSize: spec.size,
          lineHeight: spec.line,
          color: toneColor(colors, tone),
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}
