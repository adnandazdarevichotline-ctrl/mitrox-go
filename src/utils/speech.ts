import type { LangCode } from '../types/app';

export interface LanguageMeta {
  code: LangCode;
  name: string;
  shortName: string;
  label: string;
  bcp47: string;
  htmlLang: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_META: LanguageMeta[] = [
  {
    code: 'DE',
    name: 'Deutsch',
    shortName: 'Deutsch',
    label: 'Deutsch (DE)',
    bcp47: 'de-DE',
    htmlLang: 'de',
    dir: 'ltr',
  },
  {
    code: 'BHS',
    name: 'Bosanski / Hrvatski / Srpski',
    shortName: 'BHS',
    label: 'Bosanski / Hrvatski / Srpski (BHS)',
    bcp47: 'hr-HR',
    htmlLang: 'bs',
    dir: 'ltr',
  },
  {
    code: 'IT',
    name: 'Italiano',
    shortName: 'Italiano',
    label: 'Italiano (IT)',
    bcp47: 'it-IT',
    htmlLang: 'it',
    dir: 'ltr',
  },
  {
    code: 'GR',
    name: 'Ελληνικά',
    shortName: 'Ελληνικά',
    label: 'Ελληνικά (GR)',
    bcp47: 'el-GR',
    htmlLang: 'el',
    dir: 'ltr',
  },
  {
    code: 'TR',
    name: 'Türkçe',
    shortName: 'Türkçe',
    label: 'Türkçe (TR)',
    bcp47: 'tr-TR',
    htmlLang: 'tr',
    dir: 'ltr',
  },
  {
    code: 'RU',
    name: 'Русский',
    shortName: 'Русский',
    label: 'Русский (RU)',
    bcp47: 'ru-RU',
    htmlLang: 'ru',
    dir: 'ltr',
  },
  {
    code: 'PL',
    name: 'Polski',
    shortName: 'Polski',
    label: 'Polski (PL)',
    bcp47: 'pl-PL',
    htmlLang: 'pl',
    dir: 'ltr',
  },
  {
    code: 'RO',
    name: 'Română',
    shortName: 'Română',
    label: 'Română (RO)',
    bcp47: 'ro-RO',
    htmlLang: 'ro',
    dir: 'ltr',
  },
  {
    code: 'AR',
    name: 'العربية',
    shortName: 'العربية',
    label: 'العربية (AR)',
    bcp47: 'ar-SA',
    htmlLang: 'ar',
    dir: 'rtl',
  },
  {
    code: 'EN',
    name: 'English',
    shortName: 'English',
    label: 'English (EN)',
    bcp47: 'en-US',
    htmlLang: 'en',
    dir: 'ltr',
  },
];

export const VALID_LANG_CODES = new Set<LangCode>(LANGUAGE_META.map((l) => l.code));

export function isValidLang(value: unknown): value is LangCode {
  return typeof value === 'string' && VALID_LANG_CODES.has(value as LangCode);
}

export function getLangMeta(code: LangCode): LanguageMeta {
  return LANGUAGE_META.find((l) => l.code === code) ?? LANGUAGE_META[0];
}

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type DekiVoiceId = 'ivana' | 'mark';

export const DEKI_VOICES = {
  mark: {
    id: 'mark' as const,
    label: 'Mark',
    geminiVoice: 'Charon' as const,
    welcomeSrc: '/audio/mark-bosna.mp3',
  },
  ivana: {
    id: 'ivana' as const,
    label: 'Ivana',
    geminiVoice: 'Aoede' as const,
    welcomeSrc: '/audio/ivana.mp3',
  },
};

const VOICE_STORAGE_KEY = 'mx_deki_voice_v1';
const voiceListeners = new Set<(voice: DekiVoiceId) => void>();

function readInitialVoice(): DekiVoiceId {
  if (typeof window === 'undefined') return 'ivana';
  try {
    const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
    return saved === 'mark' ? 'mark' : 'ivana';
  } catch {
    return 'ivana';
  }
}

let currentVoice: DekiVoiceId = readInitialVoice();

export function getSelectedVoice(): DekiVoiceId {
  return currentVoice;
}

export function setSelectedVoice(voice: DekiVoiceId): void {
  const next: DekiVoiceId = voice === 'mark' ? 'mark' : 'ivana';
  if (currentVoice === next) return;
  currentVoice = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors
    }
  }
  voiceListeners.forEach((fn) => fn(next));
}

export function subscribeVoiceChange(listener: (voice: DekiVoiceId) => void): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

// Shared single-channel HTMLAudio playback & LRU cache for Gemini TTS WAV blobs
const CLIENT_TTS_CACHE_MAX = 40;
const ttsBlobCache = new Map<string, string>();

let playbackSeq = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeCancel: (() => void) | null = null;

function rememberBlobUrl(key: string, url: string): void {
  if (ttsBlobCache.has(key)) {
    ttsBlobCache.delete(key);
  } else if (ttsBlobCache.size >= CLIENT_TTS_CACHE_MAX) {
    const oldest = ttsBlobCache.entries().next().value as [string, string] | undefined;
    if (oldest) {
      ttsBlobCache.delete(oldest[0]);
      try {
        URL.revokeObjectURL(oldest[1]);
      } catch {
        // Ignore revoke errors
      }
    }
  }
  ttsBlobCache.set(key, url);
}

export function stopSpeech(): void {
  playbackSeq += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.src = '';
    } catch {
      // Ignore audio teardown errors
    }
    activeAudio = null;
  }
  if (activeCancel) {
    const cancel = activeCancel;
    activeCancel = null;
    cancel();
  }
}

export type WelcomeGreetingResult = 'ended' | 'missing' | 'stopped';

/**
 * Plays the user-uploaded welcome MP3 greeting for the selected voice
 * (/audio/ivana.mp3 or /audio/mark-bosna.mp3). Resolves with 'missing'
 * if the MP3 file is absent or unreadable so callers never hang.
 */
export function playWelcomeGreeting(options?: {
  voice?: DekiVoiceId;
  onStart?: () => void;
  onEnd?: (result: WelcomeGreetingResult) => void;
  onMissing?: () => void;
}): Promise<WelcomeGreetingResult> {
  stopSpeech();
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    options?.onMissing?.();
    options?.onEnd?.('missing');
    return Promise.resolve('missing');
  }

  const voice = options?.voice ?? getSelectedVoice();
  const src = DEKI_VOICES[voice].welcomeSrc;
  const seq = ++playbackSeq;

  return new Promise<WelcomeGreetingResult>((resolve) => {
    let settled = false;
    const finish = (result: WelcomeGreetingResult) => {
      if (settled) return;
      settled = true;
      if (playbackSeq === seq) {
        activeAudio = null;
        activeCancel = null;
      }
      if (result === 'missing') options?.onMissing?.();
      options?.onEnd?.(result);
      resolve(result);
    };

    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      activeAudio = audio;
      activeCancel = () => finish('stopped');

      audio.onended = () => finish('ended');
      audio.onerror = () => finish('missing');

      options?.onStart?.();
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          finish(playbackSeq === seq ? 'missing' : 'stopped');
        });
      }
    } catch {
      finish('missing');
    }
  });
}

/**
 * Speaks dynamic text in any of the 10 supported languages using server-side
 * Gemini AI audio voice output (Charon for Mark, Aoede for Ivana).
 * Never uses browser speechSynthesis.
 */
export function speakInLang(
  text: string,
  langCode: LangCode,
  options?: {
    voice?: DekiVoiceId;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (message: string) => void;
  }
): void {
  const trimmed = text.trim();
  stopSpeech();
  if (!trimmed || typeof window === 'undefined' || typeof Audio === 'undefined') {
    options?.onEnd?.();
    return;
  }

  const voice = options?.voice ?? getSelectedVoice();
  const seq = ++playbackSeq;
  const cacheKey = `${voice}:${langCode}:${trimmed}`;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (playbackSeq === seq) {
      activeAudio = null;
      activeAbort = null;
      activeCancel = null;
    }
    options?.onEnd?.();
  };

  activeCancel = finish;
  options?.onStart?.();

  const playUrl = (url: string) => {
    if (playbackSeq !== seq) {
      finish();
      return;
    }
    try {
      const audio = new Audio(url);
      activeAudio = audio;
      audio.onended = () => finish();
      audio.onerror = () => {
        if (playbackSeq === seq) {
          options?.onError?.('Could not play AI voice audio.');
        }
        finish();
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (playbackSeq === seq) {
            options?.onError?.('Tap play to allow audio playback.');
          }
          finish();
        });
      }
    } catch {
      if (playbackSeq === seq) {
        options?.onError?.('Could not start AI voice audio.');
      }
      finish();
    }
  };

  const cachedUrl = ttsBlobCache.get(cacheKey);
  if (cachedUrl) {
    ttsBlobCache.delete(cacheKey);
    ttsBlobCache.set(cacheKey, cachedUrl);
    playUrl(cachedUrl);
    return;
  }

  const controller = new AbortController();
  activeAbort = controller;

  void fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: trimmed.slice(0, 900), lang: langCode, voice }),
    signal: controller.signal,
  })
    .then(async (resp) => {
      if (playbackSeq !== seq) {
        finish();
        return;
      }
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as { error?: string };
        options?.onError?.(data.error || 'Voice playback is temporarily unavailable.');
        finish();
        return;
      }
      const blob = await resp.blob();
      if (playbackSeq !== seq) {
        finish();
        return;
      }
      if (!blob.size) {
        options?.onError?.('Voice audio response was empty.');
        finish();
        return;
      }
      const url = URL.createObjectURL(blob);
      rememberBlobUrl(cacheKey, url);
      playUrl(url);
    })
    .catch((err: unknown) => {
      if (playbackSeq === seq && !(err instanceof DOMException && err.name === 'AbortError')) {
        options?.onError?.('Network error while loading AI voice.');
      }
      finish();
    });
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Subtle warm two-note chime when a grocery item lands in the basket.
 */
export function playBasketChime(stepIndex = 0): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const semitoneShift = Math.pow(2, (stepIndex % 5) / 12);
    const notes = [659.25 * semitoneShift, 880 * semitoneShift];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Gentle, comforting 4-note harp chime for Senior Mode medication reminders.
 */
export function playReminderChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.16;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.62);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.66);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Crisp tactile click sound when pressing the golden Senior Mode arcade button.
 */
export function playArcadeClick(active = false): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(active ? 520 : 360, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 760 : 190, now + 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // Ignore audio context restrictions
  }
}

function normalizeArabicDigits(input: string): string {
  return input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/**
 * Parses a spoken medication reminder into HH:MM time and cleaned medication name.
 * Examples: "08:00 lek za pritisak", "um 20 Uhr Abendtablette", "at 8:30 pm vitamins".
 */
export function parseMedicationVoice(raw: string): { time: string | null; name: string } {
  const text = normalizeArabicDigits(raw).trim();
  if (!text) return { time: null, name: '' };

  let hours: number | null = null;
  let minutes = 0;
  let cleaned = text;

  const hhmm = text.match(
    /(?:^|\s)(?:u|um|at|alle|στις|saat|в|o|la|في|الساعة)?\s*([01]?\d|2[0-3])\s*[:.]\s*([0-5]\d)\s*(am|pm|uhr|sati|сати|ч|h|σ)?(?=\s|$|,)/i
  );
  if (hhmm) {
    hours = Number(hhmm[1]);
    minutes = Number(hhmm[2]);
    const meridiem = (hhmm[3] || '').toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    cleaned = text.replace(hhmm[0], ' ');
  } else {
    const hourOnly = text.match(
      /(?:^|\s)(?:u|um|at|alle|στις|saat|в|o|la|في|الساعة)?\s*([01]?\d|2[0-3])\s*(am|pm|uhr|sati|sata|sat|час(?:а|ов)?|ч|h|godz|ore|ora|و?صباحا|مساء)(?=\s|$|,)/i
    );
    if (hourOnly) {
      hours = Number(hourOnly[1]);
      const meridiem = (hourOnly[2] || '').toLowerCase();
      if ((meridiem === 'pm' || meridiem.includes('مساء')) && hours < 12) hours += 12;
      if ((meridiem === 'am' || meridiem.includes('صباح')) && hours === 12) hours = 0;
      cleaned = text.replace(hourOnly[0], ' ');
    }
  }

  cleaned = cleaned
    .replace(/^[\s,–—-]+|[\s,–—-]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (hours !== null && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    return { time: `${hh}:${mm}`, name: cleaned };
  }

  return { time: null, name: cleaned };
}
