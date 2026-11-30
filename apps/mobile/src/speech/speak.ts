import * as Speech from 'expo-speech';

import { findLanguage, type LanguageCode } from '../i18n/languages';

/** Android and iOS refuse very long speech, so long text is read in pieces. */
const MAX_CHUNK = Math.min(Speech.maxSpeechInputLength, 3000);

/** Splits text at sentence ends (or spaces) so no piece is longer than {@link MAX_CHUNK}. */
export function splitForSpeech(text: string, maxLength: number = MAX_CHUNK): string[] {
  const chunks: string[] = [];
  let rest = text.trim();
  while (rest.length > maxLength) {
    const window = rest.slice(0, maxLength);
    const sentenceEnd = Math.max(window.lastIndexOf('. '), window.lastIndexOf('। '), window.lastIndexOf('\n'));
    const cut = sentenceEnd > 0 ? sentenceEnd + 1 : window.lastIndexOf(' ') > 0 ? window.lastIndexOf(' ') : maxLength;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest.length > 0) chunks.push(rest);
  return chunks;
}

type SpeechListener = (playingId: number | null) => void;

let playingId: number | null = null;
let nextId = 0;
const listeners = new Set<SpeechListener>();

function setPlaying(id: number | null): void {
  playingId = id;
  for (const listener of listeners) listener(id);
}

/** Tells the speaker buttons which clip is playing, so only that one can offer stop. */
export function subscribeSpeech(listener: SpeechListener): () => void {
  listeners.add(listener);
  listener(playingId);
  return () => listeners.delete(listener);
}

/** Stops whatever is being read and clears the stop button. */
export function stopSpeaking(): void {
  void Speech.stop();
  setPlaying(null);
}

export function speak(text: string, language: LanguageCode): number {
  const id = ++nextId;
  void Speech.stop();
  const chunks = splitForSpeech(text);
  if (chunks.length === 0) {
    setPlaying(null);
    return id;
  }
  setPlaying(id);
  let pending = chunks.length;
  const options = {
    language: findLanguage(language).speechLocale,
    rate: 0.9,
    onDone: () => {
      pending -= 1;
      if (pending <= 0 && playingId === id) setPlaying(null);
    },
    onStopped: () => {
      if (playingId === id) setPlaying(null);
    },
  };
  for (const chunk of chunks) {
    Speech.speak(chunk, options);
  }
  return id;
}
