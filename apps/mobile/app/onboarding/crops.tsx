import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCrops } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { QueryState } from '../../src/components/QueryState';
import { useLanguage, useT } from '../../src/i18n/useT';
import { usePrefs } from '../../src/state/prefs';
import { radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

export default function CropsScreen() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const language = useLanguage();
  const t = useT();
  const savedCropIds = usePrefs((state) => state.cropIds);
  const setCropIds = usePrefs((state) => state.setCropIds);
  const [selected, setSelected] = useState<string[]>(savedCropIds);
  const crops = useCrops(language);
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  const save = () => {
    setCropIds(selected);
    if (edit && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Heading text={t('chooseCrops')} />
        <AppText variant="body" tone="muted">
          {t('pickOneOrMore')}
        </AppText>

        <QueryState
          isLoading={crops.isLoading}
          isError={crops.isError}
          isEmpty={crops.data?.length === 0}
          emptyText={t('loadError')}
          onRetry={() => crops.refetch()}
        />

        <View style={styles.grid}>
          {crops.data?.map((crop) => {
            const isSelected = selected.includes(crop.id);
            return (
              <Pressable
                key={crop.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                onPress={() => toggle(crop.id)}
                style={[styles.tile, isSelected && styles.tileSelected]}
              >
                <View style={[styles.check, isSelected && styles.checkOn]}>
                  {isSelected && <Icon name="check" size={22} color={colors.primaryText} />}
                </View>
                <AppText variant="title">{crop.name}</AppText>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <BigButton label={edit ? t('done') : t('next')} onPress={save} disabled={selected.length === 0} />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.lg },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    tile: {
      width: '47.5%',
      minHeight: 148,
      padding: spacing.lg,
      borderRadius: 24,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      justifyContent: 'space-between',
    },
    tileSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    check: {
      width: 32,
      height: 32,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    footer: {
      padding: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.surface,
    },
  });
