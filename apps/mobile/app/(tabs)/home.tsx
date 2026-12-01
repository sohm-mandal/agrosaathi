import { router } from 'expo-router';
import { useRef } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useHelplines, useProfile } from '../../src/api/profile';
import { useCrops, useDocuments } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { HelplineCard } from '../../src/components/HelplineCard';
import { Icon, type IconName } from '../../src/components/Icon';
import { QueryState } from '../../src/components/QueryState';
import { SeasonCard } from '../../src/components/SeasonCard';
import { TopicTile } from '../../src/components/TopicTile';
import { guidesForFarmer, type TopicId } from '../../src/content/topics';
import { useLanguage, useT } from '../../src/i18n/useT';
import type { StringKey } from '../../src/i18n/strings';
import { usePrefs } from '../../src/state/prefs';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

const HERO_IMAGE = require('../../assets/photos/home-hero-wheat.jpg');

const TOPICS: readonly { id: TopicId; key: StringKey; image: number }[] = [
  { id: 'seeds', key: 'topicSeeds', image: require('../../assets/photos/tile-seeds.jpg') },
  { id: 'fertilizer', key: 'topicFertilizer', image: require('../../assets/photos/tile-fertilizer.jpg') },
  { id: 'pests', key: 'topicPests', image: require('../../assets/photos/tile-pests.jpg') },
  { id: 'machines', key: 'topicMachines', image: require('../../assets/photos/tile-machines.jpg') },
];

const LATEST_GUIDE_COUNT = 3;

interface ShortcutProps {
  icon: IconName;
  label: string;
  tint: 'primary' | 'accent';
  onPress: () => void;
}

function Shortcut({ icon, label, tint, onPress }: ShortcutProps) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const isAccent = tint === 'accent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
    >
      <View style={[styles.shortcutIcon, isAccent && styles.shortcutIconAccent]}>
        <Icon name={icon} size={30} color={isAccent ? colors.accent : colors.primary} />
      </View>
      <AppText variant="caption" style={styles.shortcutLabel} numberOfLines={2}>
        {label}
      </AppText>
    </Pressable>
  );
}

export default function HomeScreen() {
  const language = useLanguage();
  const t = useT();
  const cropIds = usePrefs((state) => state.cropIds);
  const crops = useCrops(language);
  const documents = useDocuments(language);
  const profile = useProfile();
  const helplines = useHelplines(language, profile.data?.regionCode ?? null);
  const styles = useThemedStyles(makeStyles);
  const colors = useColors();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const helplineTop = useRef(0);

  const myCrops = crops.data?.filter((crop) => cropIds.includes(crop.id)) ?? [];
  const firstName = profile.data?.firstName;
  const greeting = firstName ? `${t('hello')}, ${firstName}!` : `${t('hello')}!`;
  const hasHelplines = (helplines.data?.length ?? 0) > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <AppText variant="title" accessibilityRole="header">
              {greeting}
            </AppText>
            <AppText variant="caption" tone="muted">
              {t('appName')}
            </AppText>
          </View>
        </View>

        <View style={styles.hero}>
          <Image source={HERO_IMAGE} style={styles.fill} />
          <Svg style={styles.fill} preserveAspectRatio="none" viewBox="0 0 1 1">
            <Defs>
              <LinearGradient id="heroFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0.4" stopColor="#000000" stopOpacity="0" />
                <Stop offset="1" stopColor="#000000" stopOpacity="0.65" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="1" height="1" fill="url(#heroFade)" />
          </Svg>
          <View style={styles.heroCaption}>
            <AppText variant="strong" tone="onPhoto" style={styles.heroText}>
              {t('tagline')}
            </AppText>
          </View>
        </View>

        <View style={styles.shortcuts}>
          <Shortcut icon="mic" label={t('tabAsk')} tint="primary" onPress={() => router.push('/ask')} />
          <Shortcut icon="calendar" label={t('calendarTitle')} tint="primary" onPress={() => router.push('/calendar')} />
          {hasHelplines ? (
            <Shortcut
              icon="phone"
              label={t('helpline')}
              tint="accent"
              onPress={() => scrollRef.current?.scrollTo({ y: helplineTop.current, animated: true })}
            />
          ) : null}
        </View>

        {myCrops.length > 0 && (
          <View style={styles.section}>
            <Heading text={t('myCrops')} size="section" />
            <View style={styles.chips}>
              {myCrops.map((crop) => (
                <View key={crop.id} style={styles.chip}>
                  <Icon name="leaf" size={18} color={colors.primary} />
                  <AppText variant="strong" tone="primary">
                    {crop.name}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        )}

        <SeasonCard />

        <View style={styles.section}>
          <Heading text={t('topics')} size="section" />
          <View style={styles.grid}>
            {TOPICS.map((topic) => (
              <TopicTile
                key={topic.key}
                label={t(topic.key)}
                image={topic.image}
                onPress={() => router.push({ pathname: '/topic/[id]', params: { id: topic.id } })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Heading text={t('newGuides')} size="section" />
          <QueryState
            isLoading={documents.isLoading}
            isError={documents.isError}
            isEmpty={documents.data?.length === 0}
            emptyText={t('noGuides')}
            onRetry={() => documents.refetch()}
          />
          {guidesForFarmer(documents.data ?? [], cropIds, {
            regionCode: profile.data?.regionCode ?? null,
            district: profile.data?.district ?? null,
          })
            .slice(0, LATEST_GUIDE_COUNT)
            .map((document) => (
              <DocumentRow key={document.id} document={document} />
            ))}
        </View>

        <View
          onLayout={(event) => {
            helplineTop.current = event.nativeEvent.layout.y;
          }}
        >
          <HelplineCard />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
    header: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    headerText: { flex: 1 },
    hero: { height: 200, borderRadius: radius.xl, overflow: 'hidden' as const, justifyContent: 'flex-end' as const },
    fill: { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
    heroCaption: {
      flexDirection: 'row' as const,
      alignItems: 'flex-end' as const,
      gap: spacing.md,
      padding: spacing.lg,
    },
    heroText: { flex: 1 },
    shortcuts: { flexDirection: 'row' as const, gap: spacing.md },
    shortcut: {
      ...cardSurface(colors),
      flex: 1,
      minHeight: minTapSize * 2,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      padding: spacing.md,
    },
    shortcutIcon: {
      width: minTapSize,
      height: minTapSize,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    shortcutIconAccent: { backgroundColor: colors.accentSoft },
    shortcutLabel: { textAlign: 'center' as const },
    pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
    section: { gap: spacing.md },
    chips: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.sm },
    chip: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
    },
    grid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.md },
  });
