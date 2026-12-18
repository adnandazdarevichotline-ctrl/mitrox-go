import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Car,
  Check,
  Languages,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircleHeart,
  Mic,
  MicOff,
  ShoppingBasket,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type { FoodOrder, LangCode, RideBooking } from '../types/app';
import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
} from '../utils/speech';

interface HomeHubProps {
  lang: LangCode;
  savedAddress: string;
  onSaveAddress: (address: string) => void;
  onClearAddress: () => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  gpsError: string | null;
  activeRide: RideBooking | null;
  activeOrder: FoodOrder | null;
  cartCount: number;
  onOpenRide: () => void;
  onOpenExpress: (tab?: 'restaurants' | 'supermarket') => void;
  onOpenInterpreter: () => void;
  onOpenSenior: () => void;
}

export function HomeHub({
  lang,
  savedAddress,
  onSaveAddress,
  onClearAddress,
  onRequestGps,
  gpsLoading,
  gpsError,
  activeRide,
  activeOrder,
  cartCount,
  onOpenRide,
  onOpenExpress,
  onOpenInterpreter,
  onOpenSenior,
}: HomeHubProps) {
  const w = WORLDWIDE_TEXT[lang];
  const [draft, setDraft] = useState(savedAddress);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setDraft(savedAddress);
  }, [savedAddress]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSaveAddress(cleaned);
  }

  function toggleVoiceAddress() {
    setVoiceError(null);
    playArcadeClick(!listening);

    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(w.voiceUnsupported);
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = getLangMeta(lang).bcp47;
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      let finalSpoken = '';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript ?? '';
          combined += piece;
          if (event.results[i].isFinal) {
            finalSpoken += ` ${piece}`;
          }
        }
        setDraft(combined.trim());
      };
      rec.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(w.gpsDenied);
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setVoiceError(w.voiceUnsupported);
        }
      };
      rec.onend = () => {
        setListening(false);
        const cleaned = finalSpoken.trim();
        if (cleaned) {
          setDraft(cleaned);
          onSaveAddress(cleaned);
        }
      };
      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceError(w.voiceUnsupported);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-4">
      {/* Compact Neutral Worldwide Address Bar */}
      <section aria-label={w.addressLabel} className="max-w-3xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="glass-bar rounded-2xl p-2 sm:p-2.5 flex flex-wrap sm:flex-nowrap items-center gap-2"
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px] px-2">
            <MapPin
              className={`w-4 h-4 shrink-0 ${savedAddress ? 'text-[#2DD4BF]' : 'text-[#D4AF37]'}`}
              aria-hidden="true"
            />
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                const cleaned = draft.trim();
                if (!savedAddress && cleaned.length >= 3) {
                  onSaveAddress(cleaned);
                }
              }}
              placeholder={w.addressPlaceholder}
              aria-label={w.addressLabel}
              className="w-full min-w-0 min-h-[42px] bg-transparent text-sm sm:text-[15px] text-[#F7F3EA] placeholder:text-[#9A9389] outline-none"
            />
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft('');
                  onClearAddress();
                }}
                aria-label={w.clearLocation}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#A8A29E] hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end shrink-0">
            <button
              type="button"
              onClick={toggleVoiceAddress}
              aria-label={listening ? w.voiceAddressStop : w.voiceAddressStart}
              aria-pressed={listening}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                listening
                  ? 'bg-[#25D366] border-[#A7F3D0] text-[#04140B] animate-voice-pulse'
                  : 'bg-[#17161E]/85 hover:bg-[#22202B] border-[#34303E] text-[#F2ECE0]'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 text-[#E6C768] shrink-0" />}
              <span className="hidden md:inline">{listening ? w.voiceAddressStop : w.voiceAddressStart}</span>
            </button>

            <button
              type="button"
              onClick={onRequestGps}
              disabled={gpsLoading}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#0F2826]/90 hover:bg-[#153835] border border-[#2DD4BF]/45 text-xs font-semibold text-[#CCFBF1] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {gpsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <LocateFixed className="w-4 h-4 text-[#2DD4BF] shrink-0" />
              )}
              <span>{gpsLoading ? w.gpsLocating : w.useGps}</span>
            </button>

            {draft.trim() && draft.trim() !== savedAddress && (
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 rounded-xl gold-surface text-[#070709] text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{w.saveAddressBtn}</span>
              </button>
            )}
          </div>
        </form>

        <p className="text-[11px] sm:text-xs text-[#9E978D] text-center mt-2 px-2">
          {gpsError || voiceError || (savedAddress ? `${w.gpsActive}: ${savedAddress}` : w.addressSaveHint)}
        </p>
      </section>

      {/* Calm, warm editorial heading */}
      <section className="text-center max-w-2xl mx-auto px-2 space-y-2">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#E6C768]">
          {w.homeKicker}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-semibold text-[#FAF6EE] leading-[1.14] tracking-[-0.01em] text-balance">
          {w.homeTitle}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#BEB7AC] leading-relaxed">
          {w.homeSubtitle}
        </p>
      </section>

      {/* 4 Balanced "Warm Luxury Casual" Frosted-Glass Windows */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* Window 1: MITROX RIDE */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenRide}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenRide();
            }
          }}
          className="glass-window group rounded-[26px] p-6 sm:p-7 flex flex-col justify-between min-h-[250px] sm:min-h-[275px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C768]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-13 h-13 rounded-2xl bg-[#D4AF37]/16 border border-[#E6C768]/38 flex items-center justify-center text-[#F3DF99] shadow-inner shadow-[#D4AF37]/15 shrink-0">
                <Car className="w-6 h-6" strokeWidth={1.85} />
              </div>
              {activeRide && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4]">
                  <span className="w-2 h-2 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
                  {w.activeRidePill}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#E6C768]">{w.winRide.eyebrow}</p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF6EE] leading-snug break-words">
                {w.winRide.title}
              </h2>
              <p className="text-sm text-[#C7C0B5] leading-relaxed">
                {w.winRide.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#A9A297] leading-snug">
              <span>{w.winRide.highlights[0]}</span>
              <span className="mx-1.5 text-[#D4AF37]/60">·</span>
              <span>{w.winRide.highlights[1]}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F3DF99] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              {w.winRide.cta}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </span>
          </div>
        </div>

        {/* Window 2: LIEFERANDO & SUPERMARKET */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenExpress('restaurants')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenExpress('restaurants');
            }
          }}
          className="glass-window group rounded-[26px] p-6 sm:p-7 flex flex-col justify-between min-h-[250px] sm:min-h-[275px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C768]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-13 h-13 rounded-2xl bg-[#E6B84C]/15 border border-[#E6C768]/36 flex items-center justify-center text-[#F5DC8B] shrink-0">
                <UtensilsCrossed className="w-6 h-6" strokeWidth={1.85} />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeOrder && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4]">
                    <span className="w-2 h-2 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
                    {w.activeOrderPill}
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenExpress('supermarket');
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-xl bg-[#181720]/85 hover:bg-[#242230] border border-[#D4AF37]/35 text-xs font-semibold text-[#F3DF99] transition-colors cursor-pointer"
                >
                  <ShoppingBasket className="w-3.5 h-3.5 shrink-0" />
                  <span>{w.openSupermarketQuick}</span>
                  {cartCount > 0 && (
                    <span className="font-mono-num text-[#2DD4BF]">({cartCount})</span>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#E6C768]">{w.winExpress.eyebrow}</p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF6EE] leading-snug break-words">
                {w.winExpress.title}
              </h2>
              <p className="text-sm text-[#C7C0B5] leading-relaxed">
                {w.winExpress.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#A9A297] leading-snug">
              <span>{w.winExpress.highlights[0]}</span>
              <span className="mx-1.5 text-[#D4AF37]/60">·</span>
              <span>{w.winExpress.highlights[1]}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F3DF99] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              {w.winExpress.cta}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </span>
          </div>
        </div>

        {/* Window 3: LIVE PREVODILAC */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenInterpreter}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenInterpreter();
            }
          }}
          className="glass-window group rounded-[26px] p-6 sm:p-7 flex flex-col justify-between min-h-[250px] sm:min-h-[275px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-13 h-13 rounded-2xl bg-[#14B89A]/16 border border-[#2DD4BF]/40 flex items-center justify-center text-[#5EEAD4] shrink-0">
                <Languages className="w-6 h-6" strokeWidth={1.85} />
              </div>
              <span className="text-xs font-mono-num font-semibold text-[#5EEAD4]">
                {lang} ↔ {lang === 'DE' ? 'EN' : 'DE'}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#5EEAD4]">{w.winInterpreter.eyebrow}</p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF6EE] leading-snug break-words">
                {w.winInterpreter.title}
              </h2>
              <p className="text-sm text-[#C7C0B5] leading-relaxed">
                {w.winInterpreter.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#A9A297] leading-snug">
              <span>{w.winInterpreter.highlights[0]}</span>
              <span className="mx-1.5 text-[#2DD4BF]/60">·</span>
              <span>{w.winInterpreter.highlights[1]}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5EEAD4] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              {w.winInterpreter.cta}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </span>
          </div>
        </div>

        {/* Window 4: Warm Amber-Gold Highlighted Senior Mode Window */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenSenior}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenSenior();
            }
          }}
          className="glass-window-amber group rounded-[26px] p-6 sm:p-7 flex flex-col justify-between min-h-[250px] sm:min-h-[275px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE484]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-13 h-13 rounded-2xl gold-surface flex items-center justify-center text-[#070709] shadow-lg shadow-[#D4AF37]/30 shrink-0">
                <MessageCircleHeart className="w-6 h-6" strokeWidth={2} />
              </div>
              <span
                className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#FFF1A8] to-[#D4AF37] shadow-md shadow-[#F2CF5E]/60 mt-1 shrink-0"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#F8DE84]">{w.winSenior.eyebrow}</p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug break-words">
                {w.winSenior.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#EDE5D5] leading-relaxed">
                {w.winSenior.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#F2CF5E]/25 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#E8D8A8] font-medium leading-snug">
              <span>{w.winSenior.highlights[0]}</span>
              <span className="mx-1.5 text-[#F2CF5E]/70">·</span>
              <span>{w.winSenior.highlights[1]}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl gold-surface text-sm font-bold text-[#070709] shadow-md shadow-[#D4AF37]/25 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
              {w.winSenior.cta}
              <ArrowRight className="w-4 h-4 shrink-0" />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
