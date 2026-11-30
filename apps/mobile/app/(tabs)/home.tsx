import { router } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCrops, useDocuments } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { HelplineCard } from '../../src/components/HelplineCard';
import { QueryState } from '../../src/components/QueryState';
import { SeasonCard } from '../../src/components/SeasonCard';
import { SpeakButton } from '../../src/components/SpeakButton';
import { TopicTile } from '../../src/components/TopicTile';
import { useLanguage, useT } from '../../src/i18n/useT';
import type { StringKey } from '../../src/i18n/strings';
import { usePrefs } from '../../src/state/prefs';
import { radius, spacing, useThemedStyles, type Palette } from '../../src/theme';

const HERO_IMAGE = require('../../assets/photos/home-hero-wheat.jpg');

const TOPICS: readonly { key: StringKey; image: number }[] = [
  { key: 'topicSeeds', image: require('../../assets/photos/tile-seeds.jpg') },
  { key: 'topicFertilizer', image: require('../../assets/photos/tile-fertilizer.jpg') },
  { key: 'topicPests', image: require('../../assets/photos/tile-pests.jpg') },
  { key: 'topicMachines', image: require('../../assets/photos/tile-machines.jpg') },
];

const LATEST_GUIDE_COUNT = 3;

export default function HomeScreen() {
  const language = useLanguage();
  const t = useT();
  const cropIds = usePrefs((state) => state.cropIds);
  const crops = useCrops(language);
  const documents = useDocuments(language);
  const styles = useThemedStyles(makeStyles);

  const myCrops = crops.data?.filter((crop) => cropIds.includes(crop.id)) ?? [];
  const greeting = `${t('hello')}!`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Image source={HERO_IMAGE} style={styles.heroImage} />
          <View style={styles.heroOverlay}>
            <View style={styles.heroRow}>
              <AppText variant="hero" tone="onPhoto">
                {greeting}
              </AppText>
              <SpeakButton text={`${greeting} ${t('appName')}`} tone="light" />
            </View>
            <AppText variant="body" tone="onPhoto">
              {t('appName')}
            </AppText>
          </View>
        </View>

        {myCrops.length > 0 && (
          <View style={styles.section}>
            <Heading text={t('myCrops')} size="section" />
            <View style={styles.chips}>
              {myCrops.map((crop) => (
                <View key={crop.id} style={styles.chip}>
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
                onPress={() => router.push('/explore')}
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
          {documents.data?.slice(0, LATEST_GUIDE_COUNT).map((document) => (
            <DocumentRow key={document.id} document={document} />
          ))}
        </View>

        <HelplineCard />
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
    hero: { height: 228, justifyContent: 'flex-end', borderRadius: 28, overflow: 'hidden' },
    heroImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
    heroOverlay: { padding: spacing.lg, backgroundColor: colors.overlay },
    heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    section: { gap: spacing.md },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  });
