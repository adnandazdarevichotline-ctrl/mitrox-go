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
    gender: 'male' as const,
    geminiVoice: 'Charon' as const,
  },
  ivana: {
    id: 'ivana' as const,
    label: 'Ivana',
    gender: 'female' as const,
    geminiVoice: 'Aoede' as const,
  },
};

export const WELCOME_GREETING: Record<LangCode, string> = {
  DE: 'Willkommen bei MITROX GO!',
  BHS: 'Dobrodošli u MITROX GO!',
  IT: 'Benvenuti in MITROX GO!',
  GR: 'Καλώς ήρθατε στο MITROX GO!',
  TR: 'MITROX GO’ya hoş geldiniz!',
  RU: 'Добро пожаловать в MITROX GO!',
  PL: 'Witamy w MITROX GO!',
  RO: 'Bun venit la MITROX GO!',
  AR: 'مرحباً بكم في MITROX GO!',
  EN: 'Welcome to MITROX GO!',
};

export function getWelcomeGreeting(langCode: LangCode): string {
  return WELCOME_GREETING[langCode] ?? WELCOME_GREETING.EN;
}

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
      // Ignore storage write errors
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

export type SpeechEndReason = 'ended' | 'stopped' | 'error';

// Exclusively Gemini AI audio playback via /api/tts (Charon for Mark, Aoede for Ivana).
// Never uses any built-in browser/OS robotic voice synthesizer.
const MAX_AUDIO_CACHE = 48;
const MAX_SEGMENT_CHARS = 850;
const clientAudioCache = new Map<string, Blob>();
const inFlightTts = new Map<string, Promise<Blob>>();

let playbackSeq = 0;
let activeAbort: AbortController | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeCancel: (() => void) | null = null;

function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[*_`~#<>]/g, ' ')
    .replace(/\[\d+\]/g, '')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoTtsSegments(raw: string, maxLen = MAX_SEGMENT_CHARS): string[] {
  const clean = sanitizeForSpeech(raw);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?…؟]+[.!?…؟]*\s*/g) ?? [clean];
  const segments: string[] = [];
  let buffer = '';

  for (const part of sentences) {
    const piece = part.trim();
    if (!piece) continue;
    if (!buffer) {
      if (piece.length <= maxLen) {
        buffer = piece;
      } else {
        let rem = piece;
        while (rem.length > maxLen) {
          const slice = rem.slice(0, maxLen);
          const cut = slice.lastIndexOf(' ');
          const idx = cut > maxLen * 0.5 ? cut : maxLen;
          segments.push(rem.slice(0, idx).trim());
          rem = rem.slice(idx).trim();
        }
        buffer = rem;
      }
      continue;
    }
    if (buffer.length + 1 + piece.length <= maxLen) {
      buffer = `${buffer} ${piece}`;
    } else {
      segments.push(buffer);
      buffer = piece;
    }
  }
  if (buffer) segments.push(buffer);

  return segments.filter((s) => /[\p{L}\p{N}]/u.test(s));
}

function cleanupActiveAudio(): void {
  if (activeAudio) {
    activeAudio.onplay = null;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore pause errors on detached elements
    }
    activeAudio.removeAttribute('src');
    activeAudio.load();
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function stopSpeech(): void {
  playbackSeq += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  cleanupActiveAudio();
  if (activeCancel) {
    const cancel = activeCancel;
    activeCancel = null;
    cancel();
  }
}

function cacheAudioBlob(key: string, blob: Blob): void {
  if (clientAudioCache.has(key)) {
    clientAudioCache.delete(key);
  } else if (clientAudioCache.size >= MAX_AUDIO_CACHE) {
    const oldest = clientAudioCache.keys().next().value;
    if (oldest !== undefined) clientAudioCache.delete(oldest);
  }
  clientAudioCache.set(key, blob);
}

async function fetchGeminiAudio(
  text: string,
  langCode: LangCode,
  voiceId: DekiVoiceId
): Promise<Blob> {
  const key = `${voiceId}:${langCode}:${text}`;
  const cached = clientAudioCache.get(key);
  if (cached) {
    cacheAudioBlob(key, cached);
    return cached;
  }

  const existing = inFlightTts.get(key);
  if (existing) return existing;

  const task = (async () => {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: langCode, voice: voiceId }),
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !contentType.startsWith('audio/')) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        payload.error || 'Deki voice audio is temporarily unavailable. Please try again.'
      );
    }

    const blob = await res.blob();
    if (!blob || blob.size === 0) {
      throw new Error('Deki voice audio was empty. Please try again.');
    }

    cacheAudioBlob(key, blob);
    return blob;
  })();

  inFlightTts.set(key, task);
  try {
    return await task;
  } finally {
    inFlightTts.delete(key);
  }
}

function playAudioBlob(
  blob: Blob,
  seq: number,
  onFirstPlay: () => void
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (playbackSeq !== seq) {
      reject(new DOMException('Playback canceled', 'AbortError'));
      return;
    }

    cleanupActiveAudio();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');

    activeAudio = audio;
    activeObjectUrl = url;

    audio.onplay = () => {
      if (playbackSeq === seq) onFirstPlay();
    };

    audio.onended = () => {
      if (activeAudio === audio) cleanupActiveAudio();
      resolve();
    };

    audio.onerror = () => {
      if (activeAudio === audio) cleanupActiveAudio();
      reject(new Error('Could not play Deki voice audio.'));
    };

    audio.play().catch((err: unknown) => {
      if (activeAudio === audio) cleanupActiveAudio();
      reject(err);
    });
  });
}

/**
 * Speaks text across all 10 languages using ONLY natural human Gemini AI audio
 * output (Charon for Mark, Aoede for Ivana) via /api/tts. Never falls back to
 * any built-in browser/OS voice.
 */
export function speakInLang(
  text: string,
  langCode: LangCode,
  options?: {
    voice?: DekiVoiceId;
    onStart?: () => void;
    onEnd?: (reason: SpeechEndReason) => void;
    onError?: (message: string) => void;
  }
): void {
  stopSpeech();

  const segments = splitIntoTtsSegments(text);
  if (typeof window === 'undefined' || segments.length === 0) {
    options?.onEnd?.(segments.length === 0 ? 'ended' : 'error');
    return;
  }

  const voiceId = options?.voice ?? getSelectedVoice();
  const seq = ++playbackSeq;
  const controller = new AbortController();
  activeAbort = controller;

  let finished = false;
  let started = false;

  const finish = (reason: SpeechEndReason) => {
    if (finished) return;
    finished = true;
    if (playbackSeq === seq) {
      activeAbort = null;
      activeCancel = null;
    }
    options?.onEnd?.(reason);
  };

  activeCancel = () => finish('stopped');

  const notifyStart = () => {
    if (!started && playbackSeq === seq && !finished) {
      started = true;
      options?.onStart?.();
    }
  };

  void (async () => {
    try {
      for (let i = 0; i < segments.length; i += 1) {
        if (playbackSeq !== seq || controller.signal.aborted) {
          finish('stopped');
          return;
        }
        const blob = await fetchGeminiAudio(segments[i], langCode, voiceId);
        if (playbackSeq !== seq || controller.signal.aborted) {
          finish('stopped');
          return;
        }
        await playAudioBlob(blob, seq, notifyStart);
      }
      finish('ended');
    } catch (err: unknown) {
      if (playbackSeq !== seq || controller.signal.aborted) {
        finish('stopped');
        return;
      }
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'AbortError') {
        finish('stopped');
        return;
      }
      if (errName === 'NotAllowedError') {
        options?.onError?.('Tap the speaker icon to play Deki voice audio.');
      } else {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Deki voice audio is temporarily unavailable. Please try again.';
        options?.onError?.(msg);
      }
      finish('error');
    }
  })();
}

/**
 * Greets the user warmly with "Dobrodošli u MITROX GO!" in the selected
 * language using ONLY Gemini AI audio (Aoede for Ivana, Charon for Mark).
 */
export function playWelcomeGreeting(
  langCode: LangCode,
  options?: {
    voice?: DekiVoiceId;
    onStart?: () => void;
    onEnd?: (result: SpeechEndReason) => void;
    onError?: (message: string) => void;
  }
): Promise<SpeechEndReason> {
  return new Promise<SpeechEndReason>((resolve) => {
    speakInLang(getWelcomeGreeting(langCode), langCode, {
      voice: options?.voice,
      onStart: options?.onStart,
      onError: options?.onError,
      onEnd: (reason) => {
        options?.onEnd?.(reason);
        resolve(reason);
      },
    });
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
