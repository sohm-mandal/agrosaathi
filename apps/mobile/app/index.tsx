import { Redirect } from 'expo-router';

import { usePrefs } from '../src/state/prefs';

export default function Index() {
  const hasHydrated = usePrefs((state) => state.hasHydrated);
  const language = usePrefs((state) => state.language);
  const cropCount = usePrefs((state) => state.cropIds.length);

  if (!hasHydrated) {
    return null;
  }
  if (!language) {
    return <Redirect href="/onboarding/welcome" />;
  }
  if (cropCount === 0) {
    return <Redirect href="/onboarding/crops" />;
  }
  return <Redirect href="/home" />;
}
