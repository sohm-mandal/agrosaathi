import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDocuments, useVideos } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { QueryState } from '../../src/components/QueryState';
import { useLanguage, useT } from '../../src/i18n/useT';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

export default function ExploreScreen() {
  const language = useLanguage();
  const t = useT();
  const colors = useColors();
  const documents = useDocuments(language);
  const videos = useVideos(language);
  const styles = useThemedStyles(makeStyles);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Heading text={t('allGuides')} />
        <QueryState
          isLoading={documents.isLoading}
          isError={documents.isError}
          isEmpty={documents.data?.length === 0}
          emptyText={t('noGuides')}
          onRetry={() => documents.refetch()}
        />
        {documents.data?.map((document) => (
          <DocumentRow key={document.id} document={document} />
        ))}
        <Heading text={t('videos')} size="section" />
        <QueryState
          isLoading={videos.isLoading}
          isError={videos.isError}
          isEmpty={videos.data?.length === 0}
          emptyText={t('noVideos')}
          onRetry={() => videos.refetch()}
        />
        {videos.data?.map((video) => (
          <Pressable
            key={video.id}
            accessibilityRole="button"
            accessibilityLabel={video.title}
            style={({ pressed }) => [styles.video, pressed && styles.pressed]}
            onPress={() => router.push(`/video/${video.id}`)}
          >
            <View style={styles.play}>
              <Icon name="play" size={28} color={colors.accent} />
            </View>
            <View style={styles.videoText}>
              <AppText variant="strong">{video.title}</AppText>
              <AppText variant="caption" tone="muted">{video.expertName}</AppText>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    video: {
      ...cardSurface(colors),
      minHeight: minTapSize + 24,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.md,
    },
    play: {
      width: minTapSize - 4,
      height: minTapSize - 4,
      borderRadius: radius.lg,
      backgroundColor: colors.accentSoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    videoText: { flex: 1, gap: spacing.xs },
    pressed: { opacity: 0.85 },
  });
