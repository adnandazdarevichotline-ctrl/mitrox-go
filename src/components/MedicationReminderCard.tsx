import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Mic,
  MicOff,
  Pill,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WORLDWIDE_TEXT, getCurrentHHMM, getTodayDateKey } from '../data/worldwideI18n';
import type { LangCode, MedicationReminder } from '../types/app';
import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  parseMedicationVoice,
  playArcadeClick,
  playReminderChime,
  speakInLang,
  stopSpeech,
} from '../utils/speech';

const STORAGE_KEY = 'mx_med_reminders_v1';
const REMINDERS_EVENT = 'mx:med-reminders-updated';

const DEFAULT_REMINDERS: MedicationReminder[] = [
  {
    id: 'med-morning',
    time: '08:00',
    name: '',
    defaultKey: 'morning',
    enabled: true,
    takenDate: null,
    takenAt: null,
  },
  {
    id: 'med-evening',
    time: '20:00',
    name: '',
    defaultKey: 'evening',
    enabled: true,
    takenDate: null,
    takenAt: null,
  },
];

function loadReminders(): MedicationReminder[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDERS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_REMINDERS;
    return parsed.filter(
      (item): item is MedicationReminder =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as MedicationReminder).id === 'string' &&
        typeof (item as MedicationReminder).time === 'string'
    );
  } catch {
    return DEFAULT_REMINDERS;
  }
}

export function addMedicationReminderFromDeki(time: string, name: string): MedicationReminder | null {
  if (typeof window === 'undefined') return null;
  const cleanedTime = /^\d{2}:\d{2}$/.test(time.trim()) ? time.trim() : '09:00';
  const cleanedName = name.trim().slice(0, 80);
  if (!cleanedName) return null;
  const existing = loadReminders();
  const created: MedicationReminder = {
    id: `med-${Date.now()}`,
    time: cleanedTime,
    name: cleanedName,
    enabled: true,
    takenDate: null,
    takenAt: null,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, created]));
    window.dispatchEvent(new CustomEvent(REMINDERS_EVENT));
  } catch {
    // Ignore storage quota restrictions
  }
  return created;
}

interface MedicationReminderCardProps {
  lang: LangCode;
}

export function MedicationReminderCard({ lang }: MedicationReminderCardProps) {
  const w = WORLDWIDE_TEXT[lang];
  const langMeta = getLangMeta(lang);

  const [reminders, setReminders] = useState<MedicationReminder[]>(loadReminders);
  const [timeInput, setTimeInput] = useState('09:00');
  const [nameInput, setNameInput] = useState('');
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeAlert, setActiveAlert] = useState<MedicationReminder | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [clockTick, setClockTick] = useState(() => `${getTodayDateKey()} ${getCurrentHHMM()}`);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const firedRef = useRef<Set<string>>(new Set());
  const remindersRef = useRef(reminders);
  const savedTimerRef = useRef<number | null>(null);

  remindersRef.current = reminders;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [reminders]);

  useEffect(() => {
    const onExternalUpdate = () => {
      const latest = loadReminders();
      setReminders((prev) => (JSON.stringify(prev) === JSON.stringify(latest) ? prev : latest));
    };
    window.addEventListener(REMINDERS_EVENT, onExternalUpdate);
    return () => window.removeEventListener(REMINDERS_EVENT, onExternalUpdate);
  }, []);

  const getDisplayName = useCallback(
    (r: MedicationReminder) => {
      if (r.defaultKey === 'morning') return w.medDefaultMorning;
      if (r.defaultKey === 'evening') return w.medDefaultEvening;
      return r.name;
    },
    [w.medDefaultEvening, w.medDefaultMorning]
  );

  const triggerReminder = useCallback(
    (reminder: MedicationReminder) => {
      setActiveAlert(reminder);
      playReminderChime();
      const label = getDisplayName(reminder);
      const speech = w.medSpeechTemplate
        .replace('{time}', reminder.time)
        .replace('{name}', label);
      setMicError(null);
      speakInLang(speech, lang, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onError: (msg) => setMicError(msg),
      });
    },
    [getDisplayName, lang, w.medSpeechTemplate]
  );

  const triggerRef = useRef(triggerReminder);
  triggerRef.current = triggerReminder;

  // Check every 10 seconds for scheduled reminders matching the current minute
  useEffect(() => {
    const checkDue = () => {
      const today = getTodayDateKey();
      const hhmm = getCurrentHHMM();
      setClockTick(`${today} ${hhmm}`);
      for (const r of remindersRef.current) {
        if (!r.enabled || r.takenDate === today) continue;
        if (r.time === hhmm) {
          const fireKey = `${r.id}:${today}:${hhmm}`;
          if (!firedRef.current.has(fireKey)) {
            firedRef.current.add(fireKey);
            triggerRef.current(r);
            break;
          }
        }
      }
    };
    const id = window.setInterval(checkDue, 10000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    recognitionRef.current?.stop();
    setListening(false);
    setSpeaking(false);
    setMicError(null);
  }, [lang]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopSpeech();
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  function handleStopVoice() {
    stopSpeech();
    setSpeaking(false);
  }

  function handleTestPreview() {
    const target =
      reminders.find((r) => r.enabled) ?? reminders[0] ?? DEFAULT_REMINDERS[0];
    triggerReminder(target);
  }

  function handleMarkTaken(id: string) {
    stopSpeech();
    setSpeaking(false);
    const today = getTodayDateKey();
    const now = getCurrentHHMM();
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, takenDate: today, takenAt: now } : r))
    );
    setActiveAlert((curr) => (curr?.id === id ? null : curr));
    setMicError(null);
    speakInLang(w.medConfirmedSpeech, lang, {
      onError: (msg) => setMicError(msg),
    });
  }

  function handleUndoTaken(id: string) {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, takenDate: null, takenAt: null } : r))
    );
  }

  function handleToggleEnabled(id: string) {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  function handleDelete(id: string) {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    setActiveAlert((curr) => (curr?.id === id ? null : curr));
  }

  function flashSaved() {
    setSavedNotice(true);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 2600);
  }

  function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    const cleanedName = nameInput.trim();
    const cleanedTime = timeInput.trim() || '09:00';
    if (!cleanedName) return;
    const created: MedicationReminder = {
      id: `med-${Date.now()}`,
      time: cleanedTime,
      name: cleanedName,
      enabled: true,
      takenDate: null,
      takenAt: null,
    };
    setReminders((prev) => [...prev, created]);
    setNameInput('');
    flashSaved();
  }

  function toggleVoiceInput() {
    setMicError(null);
    playArcadeClick(!listening);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(w.voiceUnsupported);
      return;
    }

    try {
      stopSpeech();
      setSpeaking(false);
      const rec = new Ctor();
      rec.lang = langMeta.bcp47;
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      let latestFinal = '';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript ?? '';
          combined += piece;
          if (event.results[i].isFinal) {
            latestFinal += ` ${piece}`;
          }
        }
        const parsed = parseMedicationVoice(combined);
        if (parsed.time) setTimeInput(parsed.time);
        if (parsed.name) setNameInput(parsed.name);
      };

      rec.onerror = (event) => {
        setListening(false);
        if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setMicError(w.voiceUnsupported);
        }
      };

      rec.onend = () => {
        setListening(false);
        const finalText = latestFinal.trim();
        if (finalText) {
          const parsed = parseMedicationVoice(finalText);
          if (parsed.time) setTimeInput(parsed.time);
          if (parsed.name) setNameInput(parsed.name);
        }
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setMicError(w.voiceUnsupported);
    }
  }

  const [todayKey, nowHHMM] = clockTick.split(' ');
  const sortedReminders = useMemo(
    () => [...reminders].sort((a, b) => a.time.localeCompare(b.time)),
    [reminders]
  );

  return (
    <section
      aria-label={w.medTitle}
      className="rounded-3xl bg-[#110F0A]/95 border-2 border-[#E6C768]/55 p-5 sm:p-6 space-y-5 shadow-xl shadow-black/45"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-[#F2CF5E]/18 border-2 border-[#F2CF5E]/70 flex items-center justify-center shrink-0 mt-0.5">
            <Pill className="w-6 h-6 text-[#F7DC80]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F7DC80] leading-tight break-words">
              {w.medTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#E7E3DA] mt-1 leading-snug break-words">
              {w.medSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTestPreview}
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-4 py-2.5 rounded-2xl bg-[#241E0E] hover:bg-[#312913] border-2 border-[#F2CF5E]/70 text-[#FFF2BD] text-base font-bold transition-colors shrink-0 cursor-pointer"
        >
          <Volume2 className="w-5 h-5 shrink-0" />
          <span>{w.medTestBtn}</span>
        </button>
      </div>

      {/* Active Due / Preview Alert Banner */}
      {activeAlert && (
        <div
          role="alert"
          className="rounded-2xl bg-[#0B231E] border-2 border-[#2DD4BF] p-5 space-y-4 shadow-lg shadow-[#14B89A]/25"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#5EEAD4]">
                <Bell className="w-5 h-5 animate-bounce shrink-0" />
                <span>{w.medDueNow}</span>
              </p>
              <p className="text-3xl sm:text-4xl font-black font-mono-num text-[#F7DC80] mt-1">
                {activeAlert.time}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-0.5 leading-snug break-words">
                {getDisplayName(activeAlert)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (speaking) handleStopVoice();
                else triggerReminder(activeAlert);
              }}
              className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#102E29] border-2 border-[#2DD4BF]/70 text-[#CCFBF1] text-base font-bold cursor-pointer shrink-0"
            >
              {speaking ? (
                <VolumeX className="w-5 h-5 shrink-0" />
              ) : (
                <Volume2 className="w-5 h-5 shrink-0" />
              )}
              <span>{speaking ? w.medStopBtn : w.medReplayBtn}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleMarkTaken(activeAlert.id)}
            className="w-full min-h-[72px] px-6 py-4 rounded-2xl bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#041210] text-xl sm:text-2xl font-black flex items-center justify-center gap-3 text-center leading-snug shadow-xl shadow-[#14B89A]/30 transition-transform active:scale-[0.98] cursor-pointer"
          >
            <CheckCircle2 className="w-7 h-7 shrink-0" strokeWidth={2.5} />
            <span>{w.medTakenBtn}</span>
          </button>
        </div>
      )}

      {/* Add Reminder Form (Type or Speak) */}
      <form
        onSubmit={handleAddReminder}
        className="rounded-2xl bg-[#0B0A07] border border-[#352F1E] p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-3">
          <div>
            <label
              htmlFor="med-time-input"
              className="block text-sm sm:text-base font-bold text-[#F3DF99] mb-1.5"
            >
              {w.medTimeLabel}
            </label>
            <input
              id="med-time-input"
              type="time"
              required
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="w-full min-h-[54px] rounded-xl bg-[#14120C] border-2 border-[#3C3522] focus:border-[#F2CF5E] px-3.5 text-xl font-bold font-mono-num text-white outline-none"
            />
          </div>
          <div className="min-w-0">
            <label
              htmlFor="med-name-input"
              className="block text-sm sm:text-base font-bold text-[#F3DF99] mb-1.5"
            >
              {w.medNameLabel}
            </label>
            <input
              id="med-name-input"
              type="text"
              dir={langMeta.dir}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={w.medNamePlaceholder}
              className="w-full min-h-[54px] rounded-xl bg-[#14120C] border-2 border-[#3C3522] focus:border-[#F2CF5E] px-4 text-lg text-white placeholder:text-[#8A847E] outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-pressed={listening}
            className={`min-h-[54px] px-4 rounded-xl border-2 text-base sm:text-lg font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              listening
                ? 'bg-[#2DD4BF] border-[#5EEAD4] text-[#041210] animate-voice-pulse'
                : 'bg-[#19160E] hover:bg-[#241F13] border-[#F2CF5E]/60 text-[#F7DC80]'
            }`}
          >
            {listening ? (
              <MicOff className="w-5 h-5 shrink-0" />
            ) : (
              <Mic className="w-5 h-5 shrink-0" />
            )}
            <span>{listening ? w.medListening : w.medSpeakBtn}</span>
          </button>

          <button
            type="submit"
            disabled={!nameInput.trim()}
            className="min-h-[54px] px-4 rounded-xl bg-[#F2CF5E] hover:bg-[#F7DC80] text-[#050507] text-base sm:text-lg font-extrabold flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-5 h-5 shrink-0" strokeWidth={2.6} />
            <span>{w.medAddBtn}</span>
          </button>
        </div>

        <p className="text-sm text-[#C9C2B4] leading-snug">{w.medSpeakHint}</p>
        {micError && (
          <p className="text-sm font-medium text-amber-200 leading-snug">{micError}</p>
        )}
        {savedNotice && (
          <p className="text-base font-bold text-[#2DD4BF] leading-snug">{w.medSavedHint}</p>
        )}
      </form>

      {/* Saved Reminders List */}
      {sortedReminders.length === 0 ? (
        <p className="text-lg text-[#C9C2B4] text-center py-4">{w.medEmpty}</p>
      ) : (
        <div className="space-y-3">
          {sortedReminders.map((r) => {
            const isTaken = r.takenDate === todayKey;
            const isDue = r.enabled && !isTaken && r.time <= nowHHMM;
            const displayName = getDisplayName(r);
            const statusText = isTaken
              ? `${w.medTakenDone}${r.takenAt ? ` · ${r.takenAt}` : ''}`
              : !r.enabled
                ? w.medPaused
                : isDue
                  ? w.medDueNow
                  : w.medUpcoming;

            return (
              <div
                key={r.id}
                className={`rounded-2xl border-2 p-4 space-y-3 transition-colors ${
                  isTaken
                    ? 'bg-[#0C1916] border-[#2DD4BF]/50'
                    : isDue
                      ? 'bg-[#211A09] border-[#F2CF5E]'
                      : !r.enabled
                        ? 'bg-[#0C0C10] border-[#26242C] opacity-75'
                        : 'bg-[#15130D] border-[#38311F]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="text-2xl sm:text-3xl font-black font-mono-num text-[#F7DC80] leading-none pt-0.5 shrink-0">
                      {r.time}
                    </span>
                    <div className="min-w-0">
                      <p
                        dir={langMeta.dir}
                        className="text-lg sm:text-xl font-bold text-white leading-snug break-words"
                      >
                        {displayName}
                      </p>
                      <p
                        className={`text-sm sm:text-base font-bold mt-0.5 ${
                          isTaken
                            ? 'text-[#5EEAD4]'
                            : isDue
                              ? 'text-[#F7DC80]'
                              : !r.enabled
                                ? 'text-[#9A948A]'
                                : 'text-[#D6D2C9]'
                        }`}
                      >
                        {statusText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => triggerReminder(r)}
                      aria-label={w.medReplayBtn}
                      className="w-11 h-11 rounded-xl bg-[#1F1B10] hover:bg-[#2C2616] border border-[#F2CF5E]/45 text-[#F7DC80] flex items-center justify-center cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(r.id)}
                      aria-pressed={r.enabled}
                      aria-label={r.enabled ? w.medPaused : w.medUpcoming}
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center cursor-pointer ${
                        r.enabled
                          ? 'bg-[#122623] border-[#2DD4BF]/50 text-[#5EEAD4]'
                          : 'bg-[#16161C] border-[#34313E] text-[#8A847E]'
                      }`}
                    >
                      {r.enabled ? (
                        <Bell className="w-5 h-5" />
                      ) : (
                        <BellOff className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      aria-label={w.medDelete}
                      className="w-11 h-11 rounded-xl border border-[#34313E] text-rose-300 hover:bg-rose-500/15 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {isTaken ? (
                  <button
                    type="button"
                    onClick={() => handleUndoTaken(r.id)}
                    className="w-full min-h-[50px] px-4 rounded-xl bg-[#112723] hover:bg-[#173530] border-2 border-[#2DD4BF]/55 text-[#CCFBF1] text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5 shrink-0" />
                    <span>{w.medUndoTaken}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMarkTaken(r.id)}
                    className="w-full min-h-[56px] px-4 rounded-xl bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#041210] text-lg font-extrabold inline-flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <CheckCircle2 className="w-6 h-6 shrink-0" strokeWidth={2.4} />
                    <span>{w.medTakenBtn}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
