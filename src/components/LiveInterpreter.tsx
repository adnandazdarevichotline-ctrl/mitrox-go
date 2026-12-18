import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { INTERPRETER_COPY } from '../data/seniorI18n';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type { LangCode } from '../types/app';
import {
  LANGUAGE_META,
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
  speakInLang,
  stopSpeech,
} from '../utils/speech';
import { VoiceToggle, useDekiVoice } from './VoiceToggle';

interface InterpreterTurn {
  id: string;
  direction: 'left-to-right' | 'right-to-left';
  fromLang: LangCode;
  toLang: LangCode;
  original: string;
  translated: string;
  timestamp: string;
}

interface LiveInterpreterProps {
  lang: LangCode;
  variant?: 'senior' | 'compact' | 'page';
  context: 'driver' | 'courier' | 'doctor' | 'pharmacist';
  onClose?: () => void;
}

export function LiveInterpreter({
  lang,
  variant = 'compact',
  context,
  onClose,
}: LiveInterpreterProps) {
  const [voice] = useDekiVoice();
  const [partnerLang, setPartnerLang] = useState<LangCode>(() => (lang === 'DE' ? 'EN' : 'DE'));
  const [swapped, setSwapped] = useState(false);
  const [listeningSide, setListeningSide] = useState<'left' | 'right' | null>(null);
  const [interimText, setInterimText] = useState('');
  const [leftDraft, setLeftDraft] = useState('');
  const [rightDraft, setRightDraft] = useState('');
  const [translating, setTranslating] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    retryText: string;
    retrySide: 'left' | 'right';
  } | null>(null);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [turns, setTurns] = useState<InterpreterTurn[]>([]);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const isSenior = variant === 'senior';
  const isPage = variant === 'page';
  const copy = INTERPRETER_COPY[lang];
  const w = WORLDWIDE_TEXT[lang];

  const otherLangs = LANGUAGE_META.filter((l) => l.code !== lang);
  const safePartner: LangCode = partnerLang === lang ? (lang === 'DE' ? 'EN' : 'DE') : partnerLang;

  useEffect(() => {
    setPartnerLang((prev) => (prev === lang ? (lang === 'DE' ? 'EN' : 'DE') : prev));
  }, [lang]);

  const leftLang: LangCode = swapped ? safePartner : lang;
  const rightLang: LangCode = swapped ? lang : safePartner;
  const leftMeta = getLangMeta(leftLang);
  const rightMeta = getLangMeta(rightLang);

  const leftButtonLabel =
    leftLang === lang ? copy.speakNativeBtn : `${leftMeta.shortName.toUpperCase()} (${leftMeta.code})`;
  const rightButtonLabel =
    rightLang === lang
      ? copy.speakNativeBtn
      : rightLang === 'DE' && lang !== 'DE'
        ? copy.speakGermanBtn
        : copy.speakGermanBtn.includes('{LANG}')
          ? copy.speakGermanBtn.replace('{LANG}', rightMeta.shortName.toUpperCase())
          : `${rightMeta.shortName.toUpperCase()} (${rightMeta.code})`;

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      stopSpeech();
    };
  }, []);

  function playTurn(turn: InterpreterTurn) {
    setMicNotice(null);
    if (speakingId === turn.id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    speakInLang(turn.translated, turn.toLang, {
      voice,
      onStart: () => setSpeakingId(turn.id),
      onEnd: () => setSpeakingId((curr) => (curr === turn.id ? null : curr)),
      onError: (msg) => setMicNotice(msg),
    });
  }

  async function runTranslate(rawText: string, side: 'left' | 'right') {
    const text = rawText.trim();
    if (!text || translating) return;

    const fromLang = side === 'left' ? leftLang : rightLang;
    const toLang = side === 'left' ? rightLang : leftLang;
    setErrorState(null);
    setMicNotice(null);
    setTranslating(true);
    setInterimText('');

    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          fromLang,
          toLang,
          role: context === 'doctor' || context === 'pharmacist' ? context : 'interpreter',
          generateReply: false,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        translatedText?: string;
        error?: string;
      };

      if (!resp.ok || !data.translatedText) {
        setErrorState({
          message: data.error || 'Translation could not be completed. Please try again.',
          retryText: text,
          retrySide: side,
        });
        return;
      }

      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const turn: InterpreterTurn = {
        id: `int-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        direction: side === 'left' ? 'left-to-right' : 'right-to-left',
        fromLang,
        toLang,
        original: text,
        translated: data.translatedText.trim(),
        timestamp: now,
      };
      setTurns((prev) => [turn, ...prev].slice(0, 10));
      if (side === 'left') setLeftDraft('');
      else setRightDraft('');

      speakInLang(turn.translated, turn.toLang, {
        voice,
        onStart: () => setSpeakingId(turn.id),
        onEnd: () => setSpeakingId((curr) => (curr === turn.id ? null : curr)),
        onError: (msg) => setMicNotice(msg),
      });
    } catch {
      setErrorState({
        message: 'Network error while translating. Please check your connection and retry.',
        retryText: text,
        retrySide: side,
      });
    } finally {
      setTranslating(false);
    }
  }

  function toggleMic(side: 'left' | 'right') {
    setMicNotice(null);
    setErrorState(null);
    playArcadeClick(listeningSide !== side);

    if (listeningSide === side) {
      recRef.current?.stop();
      setListeningSide(null);
      return;
    }

    if (listeningSide) {
      recRef.current?.stop();
      setListeningSide(null);
    }

    stopSpeech();
    setSpeakingId(null);

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNotice(copy.micUnsupported);
      return;
    }

    const activeLang = side === 'left' ? leftLang : rightLang;
    const activeMeta = getLangMeta(activeLang);

    try {
      const rec = new Ctor();
      rec.lang = activeMeta.bcp47;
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
        setInterimText(combined.trim());
        if (side === 'left') setLeftDraft(combined.trim());
        else setRightDraft(combined.trim());
      };

      rec.onerror = (event) => {
        setListeningSide(null);
        setInterimText('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicNotice(copy.micDenied);
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setMicNotice(copy.micUnsupported);
        }
      };

      rec.onend = () => {
        setListeningSide(null);
        const finalText = latestFinal.trim();
        if (finalText) {
          void runTranslate(finalText, side);
        }
      };

      recRef.current = rec;
      rec.start();
      setListeningSide(side);
    } catch {
      setListeningSide(null);
      setMicNotice(copy.micUnsupported);
    }
  }

  const latest = turns[0] ?? null;
  const quickPhrases =
    context === 'doctor' || context === 'pharmacist'
      ? copy.quickPhrasesDoctor
      : copy.quickPhrasesRide;

  return (
    <div
      className={
        isSenior
          ? 'rounded-3xl bg-[#0D1116] border-2 border-[#2DD4BF] p-5 sm:p-7 space-y-5 shadow-2xl shadow-black/70'
          : isPage
            ? 'glass-window rounded-[26px] p-5 sm:p-8 space-y-5 max-w-3xl mx-auto'
            : 'rounded-xl bg-[#0B0C10] border border-[#24222A] p-4 space-y-4'
      }
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p
            className={
              isSenior
                ? 'text-sm font-bold text-[#2DD4BF] tracking-wide'
                : 'text-[11px] font-semibold text-[#2DD4BF] tracking-wide'
            }
          >
            {copy.kicker}
          </p>
          <h3
            className={
              isSenior || isPage
                ? 'text-xl sm:text-2xl font-extrabold text-white mt-0.5 leading-snug break-words'
                : 'text-sm font-semibold text-[#F5F2EB] mt-0.5 leading-snug break-words'
            }
          >
            {`${leftMeta.shortName.toUpperCase()} ↔ ${rightMeta.shortName.toUpperCase()}`}
          </h3>
          <p
            className={
              isSenior
                ? 'text-base text-[#D6D2C9] mt-1 leading-relaxed'
                : 'text-xs text-[#A8A29E] mt-0.5 leading-relaxed'
            }
          >
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <VoiceToggle
            size="sm"
            onChange={() => {
              stopSpeech();
              setSpeakingId(null);
              setMicNotice(null);
            }}
          />
          {turns.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setSpeakingId(null);
                setTurns([]);
              }}
              aria-label={copy.clear}
              className={`inline-flex items-center justify-center rounded-lg border border-[#2C2A34] text-[#A8A29E] hover:text-white hover:bg-[#1A1A22] cursor-pointer ${
                isSenior ? 'min-h-[44px] px-3 gap-1.5 text-sm font-semibold' : 'w-8 h-8'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              {isSenior && <span>{copy.clear}</span>}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={() => {
                recRef.current?.stop();
                stopSpeech();
                onClose();
              }}
              aria-label="Close"
              className={`inline-flex items-center justify-center rounded-lg border border-[#2C2A34] text-[#D6D2C9] hover:text-white hover:bg-[#1A1A22] cursor-pointer ${
                isSenior ? 'w-11 h-11' : 'w-8 h-8'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Target / local language picker + Swap (available for all 10 languages) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          htmlFor={`partner-lang-${variant}`}
          className={isSenior ? 'text-base font-bold text-[#F2CF5E]' : 'text-xs text-[#BEB7AC]'}
        >
          {w.localLangLabel}:
        </label>
        <select
          id={`partner-lang-${variant}`}
          value={safePartner}
          onChange={(e) => setPartnerLang(e.target.value as LangCode)}
          className={`rounded-xl bg-[#14141B] border border-[#D4AF37]/60 text-white outline-none cursor-pointer ${
            isSenior ? 'min-h-[48px] px-4 text-base font-semibold' : 'min-h-[38px] px-3 text-xs sm:text-sm'
          }`}
        >
          {otherLangs.map((item) => (
            <option key={item.code} value={item.code}>
              {item.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setSwapped((prev) => !prev)}
          aria-label={w.swapLanguages}
          className={`inline-flex items-center gap-1.5 rounded-xl bg-[#14151D] hover:bg-[#1E202B] border border-[#2C2A36] text-[#E6C768] font-semibold transition-colors cursor-pointer ${
            isSenior ? 'min-h-[48px] px-3.5 text-sm' : 'min-h-[38px] px-3 text-xs'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">{w.swapLanguages}</span>
        </button>
      </div>

      {/* Two-way Speak Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => toggleMic('left')}
          aria-pressed={listeningSide === 'left'}
          className={`w-full rounded-2xl border-2 flex items-center justify-center gap-3 text-center transition-transform active:scale-[0.98] cursor-pointer ${
            isSenior ? 'min-h-[84px] px-4 py-4' : isPage ? 'min-h-[70px] px-4 py-3.5' : 'min-h-[58px] px-3.5 py-3'
          } ${
            listeningSide === 'left'
              ? 'bg-[#2DD4BF] border-white text-[#041210] shadow-lg shadow-[#2DD4BF]/35'
              : 'gold-surface border-[#FFF0B3]/70 text-[#050507] shadow-md shadow-[#D4AF37]/20'
          }`}
        >
          {listeningSide === 'left' ? (
            <MicOff className={isSenior ? 'w-7 h-7 shrink-0' : 'w-5 h-5 shrink-0'} />
          ) : (
            <Mic className={isSenior ? 'w-7 h-7 shrink-0' : 'w-5 h-5 shrink-0'} />
          )}
          <span
            className={`font-extrabold leading-tight break-words ${
              isSenior ? 'text-base sm:text-lg' : isPage ? 'text-sm sm:text-base' : 'text-xs sm:text-[13px]'
            }`}
          >
            {listeningSide === 'left' ? copy.listeningNative : leftButtonLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleMic('right')}
          aria-pressed={listeningSide === 'right'}
          className={`w-full rounded-2xl border-2 flex items-center justify-center gap-3 text-center transition-transform active:scale-[0.98] cursor-pointer ${
            isSenior ? 'min-h-[84px] px-4 py-4' : 'min-h-[58px] px-3.5 py-3'
          } ${
            listeningSide === 'right'
              ? 'bg-[#F2CF5E] border-white text-[#050507] shadow-lg shadow-[#F2CF5E]/35'
              : 'bg-[#102927] hover:bg-[#143633] border-[#2DD4BF] text-[#E7FBF7]'
          }`}
        >
          {listeningSide === 'right' ? (
            <MicOff className={isSenior ? 'w-7 h-7 shrink-0' : 'w-5 h-5 shrink-0'} />
          ) : (
            <Mic className={isSenior ? 'w-7 h-7 shrink-0 text-[#2DD4BF]' : 'w-5 h-5 shrink-0 text-[#2DD4BF]'} />
          )}
          <span
            className={`font-extrabold leading-tight break-words ${
              isSenior ? 'text-base sm:text-lg' : 'text-xs sm:text-[13px]'
            }`}
          >
            {listeningSide === 'right' ? copy.listeningGerman : rightButtonLabel}
          </span>
        </button>
      </div>

      {/* Live transcription / status */}
      {(listeningSide || translating) && (
        <div className="rounded-2xl bg-[#13141B] border border-[#2DD4BF]/40 px-4 py-3 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-[#2DD4BF] animate-spin shrink-0" />
          <p className={isSenior ? 'text-lg text-white break-words' : 'text-xs text-[#F5F2EB] break-words'}>
            {translating
              ? copy.translating
              : interimText ||
                (listeningSide === 'left' ? copy.listeningNative : copy.listeningGerman)}
          </p>
        </div>
      )}

      {micNotice && (
        <p
          className={`rounded-xl bg-amber-500/12 border border-amber-400/40 px-3.5 py-2.5 text-amber-100 leading-relaxed ${
            isSenior ? 'text-base' : 'text-xs'
          }`}
        >
          {micNotice}
        </p>
      )}

      {errorState && (
        <div className="rounded-xl bg-rose-500/12 border border-rose-400/45 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <p
            className={`flex items-start gap-2 text-rose-100 leading-snug min-w-0 flex-1 ${
              isSenior ? 'text-base' : 'text-xs'
            }`}
          >
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <span className="break-words">{errorState.message}</span>
          </p>
          <button
            type="button"
            onClick={() => void runTranslate(errorState.retryText, errorState.retrySide)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-300/45 text-rose-100 text-xs font-semibold shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{w.retry}</span>
          </button>
        </div>
      )}

      {/* Prominent Large-Print Translation Display */}
      {latest ? (
        <div
          className={`rounded-2xl border-2 space-y-3 ${
            latest.direction === 'left-to-right'
              ? 'bg-[#081A18] border-[#2DD4BF]'
              : 'bg-[#19150A] border-[#F2CF5E]'
          } ${isSenior ? 'p-5 sm:p-6' : 'p-4'}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 font-mono-num font-bold ${
                latest.direction === 'left-to-right' ? 'text-[#5EEAD4]' : 'text-[#F7DC80]'
              } ${isSenior ? 'text-sm' : 'text-[11px]'}`}
            >
              <span>{getLangMeta(latest.fromLang).shortName}</span>
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{getLangMeta(latest.toLang).shortName}</span>
            </span>
            <button
              type="button"
              onClick={() => playTurn(latest)}
              className={`inline-flex items-center gap-1.5 rounded-xl border font-bold cursor-pointer ${
                latest.direction === 'left-to-right'
                  ? 'bg-[#10302C] border-[#2DD4BF]/60 text-[#CCFBF1]'
                  : 'bg-[#26200F] border-[#F2CF5E]/60 text-[#FFF2BD]'
              } ${isSenior ? 'min-h-[44px] px-4 text-sm' : 'min-h-[34px] px-2.5 text-xs'}`}
            >
              {speakingId === latest.id ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span>{copy.replay}</span>
            </button>
          </div>

          <p
            dir={getLangMeta(latest.toLang).dir}
            className={`font-extrabold text-white leading-tight break-words ${
              isSenior ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-2xl'
            }`}
          >
            {latest.translated}
          </p>

          <p
            dir={getLangMeta(latest.fromLang).dir}
            className={`text-[#D6D2C9] border-t border-white/10 pt-2.5 break-words leading-snug ${
              isSenior ? 'text-base sm:text-lg' : 'text-xs'
            }`}
          >
            “{latest.original}”
          </p>
        </div>
      ) : (
        <p
          className={`rounded-2xl bg-[#111218] border border-[#24222A] text-center text-[#A8A29E] leading-relaxed ${
            isSenior ? 'p-5 text-base sm:text-lg' : 'p-3.5 text-xs'
          }`}
        >
          {copy.emptyHint}
        </p>
      )}

      {/* Quick Phrases */}
      <div className="space-y-2">
        <p className={isSenior ? 'text-sm font-semibold text-[#D6D2C9]' : 'text-[11px] text-[#8A847E]'}>
          {copy.quickPhrasesLabel}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {quickPhrases.map((phrase) => (
            <button
              key={phrase}
              type="button"
              disabled={translating}
              onClick={() => void runTranslate(phrase, 'left')}
              className={`rounded-xl bg-[#14151D] hover:bg-[#1E202B] border border-[#2C2A36] text-[#F5F2EB] text-left leading-snug transition-colors disabled:opacity-50 cursor-pointer ${
                isSenior ? 'min-h-[44px] px-3.5 py-2 text-sm sm:text-base font-medium' : 'px-2.5 py-1.5 text-[11px]'
              }`}
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>

      {/* Text-input fallbacks for both directions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runTranslate(leftDraft, 'left');
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            dir={leftMeta.dir}
            value={leftDraft}
            onChange={(e) => setLeftDraft(e.target.value)}
            placeholder={copy.typeNativePlaceholder}
            aria-label={copy.typeNativePlaceholder}
            className={`flex-1 min-w-0 rounded-xl bg-[#070709] border border-[#D4AF37]/40 focus:border-[#F2CF5E] px-3 text-white placeholder:text-[#78716C] outline-none ${
              isSenior ? 'min-h-[50px] text-base' : 'min-h-[40px] text-xs'
            }`}
          />
          <button
            type="submit"
            disabled={!leftDraft.trim() || translating}
            aria-label={`${copy.translateBtn} ${leftMeta.code} → ${rightMeta.code}`}
            className={`shrink-0 rounded-xl gold-surface text-[#050507] flex items-center justify-center disabled:opacity-40 cursor-pointer ${
              isSenior ? 'w-12 h-12' : 'w-10 h-10'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runTranslate(rightDraft, 'right');
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            dir={rightMeta.dir}
            value={rightDraft}
            onChange={(e) => setRightDraft(e.target.value)}
            placeholder={
              lang === 'DE'
                ? `${rightMeta.shortName}…`
                : copy.typeGermanPlaceholder
            }
            aria-label={copy.typeGermanPlaceholder}
            className={`flex-1 min-w-0 rounded-xl bg-[#070709] border border-[#2DD4BF]/40 focus:border-[#2DD4BF] px-3 text-white placeholder:text-[#78716C] outline-none ${
              isSenior ? 'min-h-[50px] text-base' : 'min-h-[40px] text-xs'
            }`}
          />
          <button
            type="submit"
            disabled={!rightDraft.trim() || translating}
            aria-label={`${copy.translateBtn} ${rightMeta.code} → ${leftMeta.code}`}
            className={`shrink-0 rounded-xl bg-[#14B89A] hover:bg-[#2DD4BF] text-[#041210] flex items-center justify-center disabled:opacity-40 cursor-pointer ${
              isSenior ? 'w-12 h-12' : 'w-10 h-10'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Previous history */}
      {turns.length > 1 && (
        <div className="space-y-2 max-h-48 overflow-y-auto pt-2 border-t border-[#1F1E26]">
          {turns.slice(1).map((turn) => (
            <button
              key={turn.id}
              type="button"
              onClick={() => playTurn(turn)}
              className="w-full text-left rounded-xl bg-[#12131A] hover:bg-[#191B24] border border-[#23222C] px-3.5 py-2.5 flex items-start justify-between gap-2.5 cursor-pointer"
            >
              <div className="min-w-0">
                <p
                  dir={getLangMeta(turn.toLang).dir}
                  className={
                    isSenior
                      ? 'text-base font-bold text-white leading-snug break-words'
                      : 'text-xs font-semibold text-[#F5F2EB] leading-snug break-words'
                  }
                >
                  {turn.translated}
                </p>
                <p
                  dir={getLangMeta(turn.fromLang).dir}
                  className="text-[11px] text-[#8A847E] mt-0.5 break-words"
                >
                  {turn.fromLang} → {turn.toLang} · {turn.original}
                </p>
              </div>
              <Volume2 className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
