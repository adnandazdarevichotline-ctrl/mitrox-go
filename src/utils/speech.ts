import type { LangCode } from '../types/app';

export interface LanguageMeta {
  code: LangCode;
  name: string;
  shortName: string;
  label: string;
  bcp47: string;
  voicePattern: RegExp;
  strictLocalePattern: RegExp;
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
    voicePattern: /^de([-_]|$)/i,
    strictLocalePattern: /^de[-_](de|at|ch)$/i,
    htmlLang: 'de',
    dir: 'ltr',
  },
  {
    code: 'BHS',
    name: 'Bosanski / Hrvatski / Srpski',
    shortName: 'BHS',
    label: 'Bosanski / Hrvatski / Srpski (BHS)',
    bcp47: 'hr-HR',
    voicePattern: /^(hr|sr|bs|sh)([-_]|$)/i,
    strictLocalePattern: /^(hr[-_]hr|sr[-_]rs|sr[-_]latn[-_]rs|bs[-_]ba)$/i,
    htmlLang: 'bs',
    dir: 'ltr',
  },
  {
    code: 'IT',
    name: 'Italiano',
    shortName: 'Italiano',
    label: 'Italiano (IT)',
    bcp47: 'it-IT',
    voicePattern: /^it([-_]|$)/i,
    strictLocalePattern: /^it[-_]it$/i,
    htmlLang: 'it',
    dir: 'ltr',
  },
  {
    code: 'GR',
    name: 'Ελληνικά',
    shortName: 'Ελληνικά',
    label: 'Ελληνικά (GR)',
    bcp47: 'el-GR',
    voicePattern: /^el([-_]|$)/i,
    strictLocalePattern: /^el[-_]gr$/i,
    htmlLang: 'el',
    dir: 'ltr',
  },
  {
    code: 'TR',
    name: 'Türkçe',
    shortName: 'Türkçe',
    label: 'Türkçe (TR)',
    bcp47: 'tr-TR',
    voicePattern: /^tr([-_]|$)/i,
    strictLocalePattern: /^tr[-_]tr$/i,
    htmlLang: 'tr',
    dir: 'ltr',
  },
  {
    code: 'RU',
    name: 'Русский',
    shortName: 'Русский',
    label: 'Русский (RU)',
    bcp47: 'ru-RU',
    voicePattern: /^ru([-_]|$)/i,
    strictLocalePattern: /^ru[-_]ru$/i,
    htmlLang: 'ru',
    dir: 'ltr',
  },
  {
    code: 'PL',
    name: 'Polski',
    shortName: 'Polski',
    label: 'Polski (PL)',
    bcp47: 'pl-PL',
    voicePattern: /^pl([-_]|$)/i,
    strictLocalePattern: /^pl[-_]pl$/i,
    htmlLang: 'pl',
    dir: 'ltr',
  },
  {
    code: 'RO',
    name: 'Română',
    shortName: 'Română',
    label: 'Română (RO)',
    bcp47: 'ro-RO',
    voicePattern: /^ro([-_]|$)/i,
    strictLocalePattern: /^ro[-_]ro$/i,
    htmlLang: 'ro',
    dir: 'ltr',
  },
  {
    code: 'AR',
    name: 'العربية',
    shortName: 'العربية',
    label: 'العربية (AR)',
    bcp47: 'ar-SA',
    voicePattern: /^ar([-_]|$)/i,
    strictLocalePattern: /^ar[-_](sa|eg|ae|xa|001|jo|lb)$/i,
    htmlLang: 'ar',
    dir: 'rtl',
  },
  {
    code: 'EN',
    name: 'English',
    shortName: 'English',
    label: 'English (EN)',
    bcp47: 'en-US',
    voicePattern: /^en([-_]|$)/i,
    strictLocalePattern: /^en[-_](us|gb|au|ca)$/i,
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

/**
 * Curated soft, warm, accent-free native female voice names per language.
 */
const PREFERRED_FEMALE_VOICES: Record<LangCode, string[]> = {
  DE: ['katja', 'amala', 'seraphina', 'elke', 'luisa', 'vicki', 'anna', 'petra', 'marlene', 'hedda', 'tanja', 'gisela', 'claudia', 'ingrid', 'maja', 'google deutsch'],
  BHS: ['gabrijela', 'sophie', 'lana', 'vesna', 'jelena', 'ivana', 'milica', 'petra', 'ana', 'google hrvatski', 'google srpski'],
  IT: ['elsa', 'isabella', 'federica', 'alice', 'fiamma', 'imelda', 'bianca', 'chiara', 'sofia', 'palmira', 'carla', 'google italiano'],
  GR: ['athina', 'melina', 'eleni', 'sophia', 'nicole', 'nikoletta', 'google ελληνικά'],
  TR: ['emel', 'yelda', 'filiz', 'seda', 'zeynep', 'google türkçe'],
  RU: ['svetlana', 'dariya', 'milena', 'irina', 'katya', 'tatiana', 'tatyana', 'ekaterina', 'alyona', 'google русский'],
  PL: ['zofia', 'agnieszka', 'zosia', 'paulina', 'maja', 'ewa', 'lena', 'google polski'],
  RO: ['alina', 'ioana', 'carmen', 'simona', 'elena', 'google română'],
  AR: ['zariyah', 'salma', 'fatima', 'hoda', 'laila', 'mariam', 'amina', 'rana', 'sana', 'zeina', 'amany', 'layla', 'google العربية'],
  EN: ['ava', 'aria', 'jenny', 'emma', 'sonia', 'libby', 'samantha', 'victoria', 'serena', 'karen', 'clara', 'michelle', 'nora', 'zoe', 'allison', 'google us english', 'google uk english female'],
};

const MALE_VOICE_TOKENS = [
  'male',
  'mann',
  'homme',
  'uomo',
  'hombre',
  'stefan',
  'conrad',
  'killian',
  'markus',
  'florian',
  'kasper',
  'christoph',
  'bernd',
  'klaus',
  'hans',
  'yannick',
  'martin',
  'srecko',
  'srećko',
  'nicholas',
  'nikola',
  'goran',
  'diego',
  'giuseppe',
  'luca',
  'benigno',
  'calimero',
  'lisandro',
  'rinaldo',
  'giorgio',
  'nestoras',
  'nikos',
  'stefanos',
  'ahmet',
  'cem',
  'tolga',
  'dmitry',
  'pavel',
  'yuri',
  'maxim',
  'marek',
  'adam',
  'krzysztof',
  'jacek',
  'jan',
  'emil',
  'andrei',
  'hamed',
  'shakir',
  'hamdan',
  'bassel',
  'fahed',
  'naayf',
  'tarik',
  'majed',
  'maged',
  'guy',
  'davis',
  'ryan',
  'daniel',
  'alex',
  'david',
  'mark',
  'thomas',
  'george',
  'liam',
  'brian',
  'andrew',
  'christopher',
  'eric',
  'roger',
  'steffan',
  'tony',
  'aaron',
  'fred',
  'albert',
  'ralph',
  'reed',
  'rocko',
  'eddy',
  'uk english male',
];

const HIGH_QUALITY_TOKENS = ['natural', 'neural', 'online', 'premium', 'enhanced', 'studio', 'wavenet', 'multilingual', 'google', 'siri'];

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

/**
 * Ranks available SpeechSynthesis voices to strictly prefer the softest,
 * warmest, accent-free native female voice for the target locale.
 * Returns null if no voice matches the target language family (never injects a wrong-language accent).
 */
export function selectBestFemaleVoice<T extends VoiceLike>(
  voices: readonly T[],
  langCode: LangCode
): T | null {
  if (!voices.length) return null;
  const meta = getLangMeta(langCode);
  const preferredNames = PREFERRED_FEMALE_VOICES[langCode];

  let best: T | null = null;
  let bestScore = -Infinity;

  for (const voice of voices) {
    const vLang = voice.lang.trim().toLowerCase().replace(/_/g, '-');
    const vName = voice.name.trim().toLowerCase();

    const exactBcp = vLang === meta.bcp47.toLowerCase();
    const strictLocale = meta.strictLocalePattern.test(vLang);
    const matchesFamily = exactBcp || strictLocale || meta.voicePattern.test(vLang);

    // Strictly reject wrong-language voices so Deki never speaks with a foreign accent
    if (!matchesFamily) continue;

    let score = 0;
    if (exactBcp) score += 120;
    else if (strictLocale) score += 95;
    else score += 60;

    // Prefer exact female name matches (higher priority earlier in list)
    const femaleIdx = preferredNames.findIndex((tok) => vName.includes(tok));
    if (femaleIdx !== -1) {
      score += 220 - Math.min(femaleIdx * 6, 80);
    }

    if (/\b(female|frau|femme|donna|žena|женский|kobieta)\b/i.test(vName)) {
      score += 140;
    }

    // Strongly penalize male voices
    const isMale = MALE_VOICE_TOKENS.some((tok) => {
      if (tok.includes(' ')) return vName.includes(tok);
      const re = new RegExp(`(^|[^a-zčćšđž])${tok}([^a-zčćšđž]|$)`, 'i');
      return re.test(vName);
    });
    if (isMale) {
      score -= 350;
    }

    // Penalize robotic novelty voices
    if (/(compact|espeak|festival|whisper|zarvox|trinoids|boing|bells|bad news|good news|bahh|bubbles|cellos|jester|organ|superstar)/i.test(vName)) {
      score -= 260;
    }

    // Reward natural / neural / enhanced voices
    for (const hq of HIGH_QUALITY_TOKENS) {
      if (vName.includes(hq)) score += 42;
    }

    if (voice.localService === false && femaleIdx !== -1) {
      score += 20;
    }

    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }

  return best;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

function ensureVoicesLoaded(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const current = window.speechSynthesis.getVoices();
    if (current.length > 0) cachedVoices = current;
    if (!voicesListenerAttached && typeof window.speechSynthesis.addEventListener === 'function') {
      voicesListenerAttached = true;
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        const next = window.speechSynthesis.getVoices();
        if (next.length > 0) cachedVoices = next;
      });
    }
  } catch {
    // Ignore speechSynthesis voice listing restrictions
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  ensureVoicesLoaded();
}

let pendingSpeakTimer: number | null = null;

export function stopSpeech(): void {
  if (typeof window !== 'undefined') {
    if (pendingSpeakTimer !== null) {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
  }
}

export const DEKI_VOICE_PITCH = 1.08;
export const DEKI_VOICE_RATE = 0.94;

export function speakInLang(
  text: string,
  langCode: LangCode,
  options?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): void {
  const trimmed = text.trim();
  if (!trimmed || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  const meta = getLangMeta(langCode);

  const dispatch = (voices: SpeechSynthesisVoice[]) => {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(trimmed);
      utter.lang = meta.bcp47;
      utter.rate = options?.rate ?? DEKI_VOICE_RATE;
      utter.pitch = options?.pitch ?? DEKI_VOICE_PITCH;
      utter.volume = 1.0;

      const bestVoice = selectBestFemaleVoice(voices, langCode);
      if (bestVoice) {
        utter.voice = bestVoice;
        utter.lang = bestVoice.lang;
      }

      utter.onstart = () => options?.onStart?.();
      utter.onend = () => options?.onEnd?.();
      utter.onerror = () => options?.onEnd?.();
      window.speechSynthesis.speak(utter);
    } catch {
      options?.onEnd?.();
    }
  };

  stopSpeech();
  const initialVoices = ensureVoicesLoaded();
  if (initialVoices.length > 0) {
    dispatch(initialVoices);
    return;
  }

  // Wait briefly for browser async voice list so we pick the right native female voice
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (pendingSpeakTimer !== null) {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    dispatch(ensureVoicesLoaded());
  };

  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', finish, { once: true });
  } catch {
    // Fallback to timer below
  }
  pendingSpeakTimer = window.setTimeout(finish, 260);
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

  const hhmm = text.match(/(?:^|\s)(?:u|um|at|alle|στις|saat|в|o|la|في|الساعة)?\s*([01]?\d|2[0-3])\s*[:.]\s*([0-5]\d)\s*(am|pm|uhr|sati|сати|ч|h|σ)?(?=\s|$|,)/i);
  if (hhmm) {
    hours = Number(hhmm[1]);
    minutes = Number(hhmm[2]);
    const meridiem = (hhmm[3] || '').toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    cleaned = text.replace(hhmm[0], ' ');
  } else {
    const hourOnly = text.match(/(?:^|\s)(?:u|um|at|alle|στις|saat|в|o|la|في|الساعة)?\s*([01]?\d|2[0-3])\s*(am|pm|uhr|sati|sata|sat|час(?:а|ов)?|ч|h|godz|ore|ora|و?صباحا|مساء)(?=\s|$|,)/i);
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
