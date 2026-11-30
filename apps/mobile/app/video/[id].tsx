import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import YoutubePlayer from 'react-native-youtube-iframe';

import { postJson } from '../../src/api/client';
import { useVideos } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { Heading } from '../../src/components/Heading';
import { QueryState } from '../../src/components/QueryState';
import { useLanguage, useT } from '../../src/i18n/useT';
import { useAuth } from '../../src/state/auth';
import { minTapSize, spacing, useThemedStyles, type Palette } from '../../src/theme';

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const language = useLanguage();
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const token = useAuth((state) => state.token);
  const videos = useVideos(language);
  const video = videos.data?.find((item) => item.id === id);
  const [counted, setCounted] = useState(false);

  useEffect(() => {
    setCounted(false);
  }, [id]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/explore'))} style={styles.back}>
          <AppText variant="strong" tone="primary">{t('back')}</AppText>
        </Pressable>
        <QueryState
          isLoading={videos.isLoading}
          isError={videos.isError}
          isEmpty={!videos.isLoading && !video}
          emptyText={t('noVideos')}
          onRetry={() => videos.refetch()}
        />
        {video ? (
          <>
            <Heading text={video.title} />
            <AppText variant="body" tone="muted">{video.expertName}</AppText>
            {video.publishedBy ? <AppText variant="body" tone="muted">{t('publishedBy')} {video.publishedBy}</AppText> : null}
            <YoutubePlayer
              height={220}
              videoId={video.youtubeVideoId}
              onChangeState={(state: string) => {
                if (state !== 'playing' || counted) return;
                setCounted(true);
                void postJson(`/api/v1/videos/${video.id}/views?lang=${language}`, {}, token).catch(() => undefined);
              }}
            />
            <AppText variant="body">{video.description}</AppText>
            <Pressable onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${video.youtubeVideoId}`)}>
              <AppText variant="strong" tone="primary">{t('openYouTube')}</AppText>
            </Pressable>
          </>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    back: { minHeight: minTapSize, justifyContent: 'center' },
  });
