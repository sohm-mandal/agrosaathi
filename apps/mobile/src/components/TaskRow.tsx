import { StyleSheet, View } from 'react-native';

import type { CropTask } from '../api/calendar';
import { formatWindow } from '../calendar/format';
import { useTaskLabel } from '../calendar/useTaskLabel';
import { useLanguage, useT } from '../i18n/useT';
import { radius, spacing, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { SpeakButton } from './SpeakButton';

interface TaskRowProps {
  task: CropTask;
  cropName: string;
  /** Marks the task as under way this month. */
  active?: boolean;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    text: { flex: 1, gap: spacing.xs },
    badge: {
      alignSelf: 'flex-start' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
    },
  });

export function TaskRow({ task, cropName, active = false }: TaskRowProps) {
  const language = useLanguage();
  const t = useT();
  const taskLabel = useTaskLabel();
  const styles = useThemedStyles(makeStyles);
  const label = `${cropName}: ${taskLabel(task.taskType)}`;
  const window = formatWindow(task, language);

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="strong">{label}</AppText>
        <AppText variant="caption" tone="muted">
          {window}
        </AppText>
        {active ? (
          <View style={styles.badge}>
            <AppText variant="caption" tone="primary">
              {t('now')}
            </AppText>
          </View>
        ) : null}
      </View>
      <SpeakButton text={`${label}. ${window}`} />
    </View>
  );
}
