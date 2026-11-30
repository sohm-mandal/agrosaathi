import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDocuments, useVideos } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { QueryState } from '../../src/components/QueryState';
import { useLanguage, useT } from '../../src/i18n/useT';
import { minTapSize, radius, spacing, useThemedStyles, type Palette } from '../../src/theme';

export default function ExploreScreen() {
  const language = useLanguage();
  const t = useT();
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
          <Pressable key={video.id} style={styles.video} onPress={() => router.push(`/video/${video.id}`)}>
            <AppText variant="strong">{video.title}</AppText>
            <AppText variant="body" tone="muted">{video.expertName}</AppText>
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
      minHeight: minTapSize,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.sm,
    },
  });
