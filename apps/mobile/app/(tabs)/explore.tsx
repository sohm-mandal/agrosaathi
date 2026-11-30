import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDocuments } from '../../src/api/queries';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { QueryState } from '../../src/components/QueryState';
import { useLanguage, useT } from '../../src/i18n/useT';
import { spacing, useThemedStyles, type Palette } from '../../src/theme';

export default function ExploreScreen() {
  const language = useLanguage();
  const t = useT();
  const documents = useDocuments(language);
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
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
  });
