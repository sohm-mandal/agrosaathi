import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '../../src/api/profile';
import { useDocuments } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { BackButton } from '../../src/components/BackButton';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { QueryState } from '../../src/components/QueryState';
import { guidesForTopic, isTopicId } from '../../src/content/topics';
import { useLanguage, useT } from '../../src/i18n/useT';
import type { StringKey } from '../../src/i18n/strings';
import { usePrefs } from '../../src/state/prefs';
import { spacing, useThemedStyles, type Palette } from '../../src/theme';

const TOPIC_LABEL: Record<string, StringKey> = {
  seeds: 'topicSeeds',
  fertilizer: 'topicFertilizer',
  pests: 'topicPests',
  machines: 'topicMachines',
};

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
}

export default function TopicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const language = useLanguage();
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const cropIds = usePrefs((state) => state.cropIds);
  const profile = useProfile();
  const documents = useDocuments(language);
  const topic = id && isTopicId(id) ? id : null;
  const guides = topic
    ? guidesForTopic(documents.data ?? [], topic, cropIds, {
        regionCode: profile.data?.regionCode ?? null,
        district: profile.data?.district ?? null,
      })
    : [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton onPress={leave} />
        {topic ? (
          <>
            <Heading text={t(TOPIC_LABEL[topic])} />
            <QueryState
              isLoading={documents.isLoading}
              isError={documents.isError}
              isEmpty={!documents.isLoading && guides.length === 0}
              emptyText={t('topicEmpty')}
              onRetry={() => documents.refetch()}
            />
            {guides.map((document) => (
              <DocumentRow key={document.id} document={document} />
            ))}
          </>
        ) : (
          <AppText variant="body">{t('noGuides')}</AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
  });
