import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError, postJson } from '../../src/api/client';
import {
  useFlagGuide,
  useGuide,
  useRecentProgress,
  useSaveProgress,
  useSavedGuides,
  useSendFeedback,
  useToggleSaved,
} from '../../src/api/guide';
import { AppText } from '../../src/components/AppText';
import { BackButton } from '../../src/components/BackButton';
import { BigButton } from '../../src/components/BigButton';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { QueryState } from '../../src/components/QueryState';
import { TextField } from '../../src/components/TextField';
import { useLanguage, useT } from '../../src/i18n/useT';
import { speak, stopSpeaking, subscribeSpeech } from '../../src/speech/speak';
import { useAuth, useIsLoggedIn } from '../../src/state/auth';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

const PROGRESS_SAVE_DELAY_MS = 1500;
/** A section counts as reached once its top is within this share of the screen height. */
const REACHED_SHARE = 0.75;
const MAX_REASON_LENGTH = 500;

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.lg },
    saveRow: {
      minHeight: minTapSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    section: { ...cardSurface(colors), gap: spacing.sm, padding: spacing.lg },
    card: { ...cardSurface(colors), gap: spacing.md, padding: spacing.lg },
    answers: { flexDirection: 'row' as const, gap: spacing.md },
    answer: { flex: 1 },
    link: { minHeight: minTapSize, justifyContent: 'center' as const, alignSelf: 'flex-start' as const },
    pressed: { opacity: 0.7 },
    error: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.dangerSoft },
  });

function leave() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const language = useLanguage();
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const token = useAuth((state) => state.token);

  useEffect(() => {
    if (!id) return;
    void postJson(`/api/v1/documents/${id}/reads?lang=${language}`, {}, token).catch(() => undefined);
  }, [id, language, token]);

  const guide = useGuide(id, language);
  const saved = useSavedGuides(language);
  const toggleSaved = useToggleSaved();
  const recent = useRecentProgress(language);
  const saveProgress = useSaveProgress();
  const sendFeedback = useSendFeedback();
  const flagGuide = useFlagGuide();

  const [answered, setAnswered] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState('');
  const [reported, setReported] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pendingAnswer, setPendingAnswer] = useState<boolean | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const listenId = useRef<number | null>(null);

  useEffect(() => subscribeSpeech(setPlayingId), []);
  // The guide is the only place that reads aloud, so stop when the farmer leaves it.
  useEffect(() => stopSpeaking, []);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const viewportHeight = useRef(0);
  const sectionTops = useRef<Record<number, number>>({});
  const reached = useRef(0);
  const resumed = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sections = guide.data?.sections ?? [];
  const isSaved = saved.data?.some((document) => document.id === id) ?? false;
  const resumeSection = recent.data?.find((item) => item.id === id)?.lastSection ?? 0;

  const requireLogin = (): boolean => {
    if (loggedIn) return true;
    router.push('/login');
    return false;
  };

  const flushProgress = () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
      saveProgress.mutate({ documentId: id, section: reached.current });
    }
  };

  // Save the last position when leaving the screen.
  useEffect(() => flushProgress, []); // eslint-disable-line react-hooks/exhaustive-deps

  const tryResume = () => {
    if (resumed.current || recent.isLoading || sections.length === 0) return;
    if (resumeSection === 0) {
      resumed.current = true;
      return;
    }
    const target = Math.min(resumeSection, sections.length - 1);
    const measured = Object.keys(sectionTops.current).length === sections.length;
    if (!measured) return;
    resumed.current = true;
    reached.current = target;
    scrollRef.current?.scrollTo({ y: sectionTops.current[target], animated: false });
  };

  useEffect(tryResume); // eslint-disable-line react-hooks/exhaustive-deps

  const onSectionLayout = (index: number) => (event: LayoutChangeEvent) => {
    sectionTops.current[index] = event.nativeEvent.layout.y;
    tryResume();
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    // Record only once the saved position is known and restored, so progress never goes backwards.
    const positionKnown = !recent.isLoading && !recent.isError && (resumeSection === 0 || resumed.current);
    if (!loggedIn || !positionKnown || sections.length === 0) return;
    const bottomEdge = event.nativeEvent.contentOffset.y + viewportHeight.current * REACHED_SHARE;
    let index = 0;
    for (let section = 0; section < sections.length; section++) {
      if ((sectionTops.current[section] ?? Infinity) <= bottomEdge) index = section;
    }
    if (index <= reached.current) return;
    reached.current = index;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flushProgress, PROGRESS_SAVE_DELAY_MS);
  };

  const onSave = () => {
    if (!requireLogin()) return;
    toggleSaved.mutate({ documentId: id, saved: !isSaved });
  };

  const onAnswer = (helpful: boolean) => {
    if (!requireLogin()) return;
    setFailed(false);
    setPendingAnswer(helpful);
    sendFeedback.mutate(
      { documentId: id, helpful },
      {
        onSuccess: () => setAnswered(true),
        onError: () => setFailed(true),
        onSettled: () => setPendingAnswer(null),
      },
    );
  };

  const onReport = () => {
    if (!requireLogin()) return;
    setFailed(false);
    flagGuide.mutate(
      { documentId: id, reason: reason.trim() },
      {
        onSuccess: () => {
          setReported(true);
          setReporting(false);
          setReason('');
        },
        onError: () => setFailed(true),
      },
    );
  };

  const notFound = guide.error instanceof ApiError && guide.error.status === 404;
  const listenText = guide.data
    ? [guide.data.title, ...guide.data.sections.map((section) => `${section.heading}. ${section.body}`)].join('\n')
    : '';
  const listening = listenId.current !== null && listenId.current === playingId;

  const onListen = () => {
    if (listening) {
      stopSpeaking();
      return;
    }
    listenId.current = speak(listenText, language);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        scrollEventThrottle={100}
        onScroll={onScroll}
        onLayout={(event) => {
          viewportHeight.current = event.nativeEvent.layout.height;
        }}
        keyboardShouldPersistTaps="handled"
      >
        <BackButton onPress={leave} />

        {notFound ? (
          <View style={styles.card}>
            <AppText variant="body">{t('guideMissing')}</AppText>
          </View>
        ) : (
          <QueryState
            isLoading={guide.isLoading}
            isError={guide.isError}
            isEmpty={false}
            emptyText=""
            onRetry={() => void guide.refetch()}
          />
        )}

        {guide.data ? (
          <>
            <Heading text={guide.data.title} />
            {guide.data.publishedBy ? (
              <AppText variant="body" tone="muted">
                {guide.data.aiGenerated ? `${t('aiChecked')} ` : `${t('publishedBy')} `}
                {guide.data.publishedBy}
              </AppText>
            ) : null}
            <BigButton
              icon={listening ? 'close' : 'speaker'}
              label={listening ? t('stopAudio') : t('listen')}
              onPress={onListen}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSaved, busy: toggleSaved.isPending }}
              onPress={onSave}
              disabled={toggleSaved.isPending}
              style={({ pressed }) => [styles.saveRow, pressed && styles.pressed]}
            >
              {toggleSaved.isPending ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  {isSaved ? <Icon name="check" size={26} color={colors.primary} /> : null}
                  <AppText variant="strong" tone="primary">
                    {isSaved ? t('saved') : t('save')}
                  </AppText>
                </>
              )}
            </Pressable>

            {sections.map((section, index) => (
              <View key={index} style={styles.section} onLayout={onSectionLayout(index)}>
                <Heading text={section.heading} size="section" />
                <AppText variant="body">{section.body}</AppText>
              </View>
            ))}

            <View style={styles.card}>
              <Heading text={t('helpfulQ')} size="section" />
              {answered ? (
                <AppText variant="body" tone="primary">
                  {t('thanks')}
                </AppText>
              ) : (
                <View style={styles.answers}>
                  <View style={styles.answer}>
                    <BigButton kind="secondary" label={t('yes')} onPress={() => onAnswer(true)} loading={pendingAnswer === true} disabled={sendFeedback.isPending && pendingAnswer !== true} />
                  </View>
                  <View style={styles.answer}>
                    <BigButton kind="secondary" label={t('no')} onPress={() => onAnswer(false)} loading={pendingAnswer === false} disabled={sendFeedback.isPending && pendingAnswer !== false} />
                  </View>
                </View>
              )}

              {reported ? (
                <AppText variant="body" tone="primary">
                  {t('reportSent')}
                </AppText>
              ) : reporting ? (
                <>
                  <AppText variant="strong">{t('reportPrompt')}</AppText>
                  <TextField
                    accessibilityLabel={t('reportPrompt')}
                    value={reason}
                    onChangeText={setReason}
                    maxLength={MAX_REASON_LENGTH}
                    multiline
                  />
                  <BigButton
                    label={t('sendReport')}
                    onPress={onReport}
                    loading={flagGuide.isPending}
                    disabled={reason.trim() === ''}
                  />
                </>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => (requireLogin() ? setReporting(true) : undefined)}
                  style={styles.link}
                >
                  <AppText variant="strong" tone="primary">
                    {t('reportWrong')}
                  </AppText>
                </Pressable>
              )}

              {failed ? (
                <View style={styles.error} accessibilityLiveRegion="polite">
                  <AppText variant="body" tone="danger">
                    {t('loadError')}
                  </AppText>
                </View>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
