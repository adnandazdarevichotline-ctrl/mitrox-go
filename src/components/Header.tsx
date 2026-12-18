import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Globe,
  Loader2,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import type { TranslationStrings } from '../data/i18n';
import { UPGRADE_TEXT } from '../data/i18nUpgrade';
import { WORLD_CITIES, extractCityName } from '../data/worldwide';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type { AppView, CityConfig, LangCode, PartnerSession } from '../types/app';
import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
} from '../utils/speech';
import { MitroxEmblem } from './BrandMark';
import { LanguageDropdown } from './LanguageDropdown';

interface HeaderProps {
  city: CityConfig | null;
  savedAddress: string;
  onApplyAddress: (address: string) => void;
  onClearAddress: () => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  lang: LangCode;
  onSelectLang: (code: LangCode) => void;
  view: AppView;
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  partnerSession: PartnerSession | null;
  onOpenPartner: () => void;
  onGoHome: () => void;
  t: TranslationStrings;
}

const FEATURED_GLOBAL = WORLD_CITIES.filter((c) => c.featuredGlobal);
const FEATURED_EUROPE = WORLD_CITIES.filter((c) => c.featuredEurope);

export function Header({
  city,
  savedAddress,
  onApplyAddress,
  onClearAddress,
  onRequestGps,
  gpsLoading,
  lang,
  onSelectLang,
  view,
  seniorMode,
  onToggleSeniorMode,
  partnerSession,
  onOpenPartner,
  onGoHome,
  t,
}: HeaderProps) {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [draft, setDraft] = useState(savedAddress);
  const [listening, setListening] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const u = UPGRADE_TEXT[lang];
  const w = WORLDWIDE_TEXT[lang];

  useEffect(() => {
    setDraft(savedAddress);
  }, [savedAddress]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setCityMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setCityMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      recRef.current?.stop();
    };
  }, []);

  function toggleVoice() {
    playArcadeClick(!listening);
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = getLangMeta(lang).bcp47;
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let finalText = '';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript ?? '';
          combined += piece;
          if (event.results[i].isFinal) finalText += ` ${piece}`;
        }
        setDraft(combined.trim());
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => {
        setListening(false);
        const cleaned = finalText.trim();
        if (cleaned) {
          setDraft(cleaned);
          onApplyAddress(cleaned);
          setCityMenuOpen(false);
        }
      };
      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }

  const shortLocationLabel = savedAddress
    ? extractCityName(savedAddress) || savedAddress
    : city?.name || '';

  // Simplified, ultra-high-contrast header when Senior Mode is active
  if (seniorMode) {
    return (
      <header
        dir="ltr"
        className="sticky top-0 z-40 w-full max-w-[100vw] bg-[#050507]/96 backdrop-blur-md border-b-2 border-[#D4AF37]/45"
      >
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 shrink-0 cursor-pointer"
            aria-label={w.backToHome}
          >
            <MitroxEmblem className="w-10 h-10 sm:w-11 sm:h-11" />
            <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.05em] text-white whitespace-nowrap">
              MITROX <span className="text-[#F2CF5E]">GO</span>
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageDropdown
              lang={lang}
              onSelectLang={onSelectLang}
              variant="header"
              ariaLabel={u.languageLabel}
            />
            <button
              type="button"
              onClick={onToggleSeniorMode}
              aria-label={u.seniorExit}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 sm:px-4 rounded-xl bg-[#181820] hover:bg-[#24242F] border-2 border-[#F2CF5E] text-xs sm:text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#F2CF5E] shrink-0" />
              <span className="hidden sm:inline">{w.backToHome}</span>
              <span className="sm:hidden">{w.backToHome.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      dir="ltr"
      className="sticky top-0 z-40 w-full max-w-[100vw] bg-[#070709]/88 backdrop-blur-xl border-b border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3 min-w-0">
        {/* Left: MITROX PORTAL link + official golden shield emblem + MITROX GO */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <a
            href="https://mitrox-portal.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 text-xs font-medium text-[#A8A29E] hover:text-[#E6C768] transition-colors whitespace-nowrap shrink-0 min-h-[40px] min-w-[28px] px-0.5 sm:px-1"
            aria-label={`Back to ${t.portalLink}`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline tracking-wide">{t.portalLink}</span>
            <span className="hidden sm:inline lg:hidden">{t.portalShort}</span>
          </a>

          <span className="h-4 sm:h-5 w-px bg-[#26242C] shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MitroxEmblem className="w-9 h-9 sm:w-11 sm:h-11" />
            <span className="font-display text-[15px] sm:text-[21px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] leading-none text-[#F5F2EB]">
              MITROX <span className="gold-gradient-text">GO</span>
            </span>
          </button>
        </div>

        {/* Center (Desktop xl+ on sub-views): quick Senior shortcut */}
        {view !== 'home' && (
          <button
            type="button"
            onClick={onToggleSeniorMode}
            className="hidden xl:inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl bg-[#241B0A]/80 hover:bg-[#31250E] border border-[#E6C768]/45 text-xs font-semibold text-[#F8E29A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-[#F2CF5E] shrink-0" />
            <span>{u.seniorToggleShort}</span>
          </button>
        )}

        {/* Right: Neutral Worldwide Location + 10-Language Dropdown + Partner Login */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setCityMenuOpen((prev) => !prev)}
              aria-expanded={cityMenuOpen}
              aria-haspopup="dialog"
              className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[40px] px-2 sm:px-3 rounded-lg bg-[#121218]/90 hover:bg-[#191922] border border-[#2B2834] text-xs sm:text-[13px] font-medium text-[#F5F2EB] transition-colors whitespace-nowrap cursor-pointer"
            >
              {shortLocationLabel ? (
                <MapPin className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              )}
              <span className="sm:hidden truncate max-w-[58px]">
                {shortLocationLabel || w.selectLocation}
              </span>
              <span className="hidden sm:inline truncate max-w-[144px]">
                {shortLocationLabel || w.selectLocation}
              </span>
              <ChevronDown className="w-3 h-3 text-[#8A847E] shrink-0 hidden sm:block" />
            </button>

            {cityMenuOpen && (
              <div
                role="dialog"
                aria-label={w.worldwideBadge}
                className="fixed sm:absolute left-2 right-2 sm:left-auto sm:right-0 top-[60px] sm:top-auto sm:mt-2 sm:w-[410px] max-w-[calc(100vw-1rem)] max-h-[82vh] overflow-y-auto rounded-2xl bg-[#101016]/98 backdrop-blur-xl border border-[#2F2B38] shadow-2xl shadow-black/85 p-4 z-50 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#E6C768] leading-snug">
                      {w.worldwideBadge}
                    </p>
                    <p className="text-[11px] text-[#A8A29E] mt-0.5 leading-snug">
                      {w.globalPopoverSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCityMenuOpen(false)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-lg hover:bg-[#1A1A22] flex items-center justify-center text-[#A8A29E] shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Neutral Worldwide Address Input + Voice + GPS */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) {
                      onApplyAddress(draft.trim());
                      setCityMenuOpen(false);
                    }
                  }}
                  className="space-y-2.5 pb-3 border-b border-[#222028]"
                >
                  <label htmlFor="header-addr-input" className="block text-xs font-medium text-[#F5F2EB]">
                    {w.addressLabel}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="header-addr-input"
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={w.addressPlaceholder}
                      className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#09090D] border border-[#2A2832] focus:border-[#D4AF37]/65 px-3 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                    />
                    <button
                      type="button"
                      onClick={toggleVoice}
                      aria-label={listening ? w.voiceAddressStop : w.voiceAddressStart}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer ${
                        listening
                          ? 'bg-[#25D366] border-[#A7F3D0] text-[#04140B]'
                          : 'bg-[#15151C] border-[#2C2A35] text-[#E6C768] hover:bg-[#1F1F29]'
                      }`}
                    >
                      {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onRequestGps();
                        setCityMenuOpen(false);
                      }}
                      disabled={gpsLoading}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#0F2826] hover:bg-[#153835] border border-[#2DD4BF]/45 text-xs font-semibold text-[#CCFBF1] disabled:opacity-60 cursor-pointer"
                    >
                      {gpsLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <LocateFixed className="w-3.5 h-3.5 text-[#2DD4BF]" />
                      )}
                      <span>{gpsLoading ? w.gpsLocating : w.useGps}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      className="flex-1 min-h-[40px] px-3.5 rounded-xl gold-surface text-[#070709] text-xs font-bold whitespace-nowrap disabled:opacity-45 cursor-pointer"
                    >
                      {w.saveAddressBtn}
                    </button>
                  </div>

                  {savedAddress && (
                    <div className="flex items-center justify-between gap-2 text-xs text-[#D6D2C9] pt-0.5">
                      <span className="break-words min-w-0">
                        {u.activeLocation}: {savedAddress}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft('');
                          onClearAddress();
                        }}
                        className="text-amber-300 hover:underline shrink-0 cursor-pointer"
                      >
                        {w.clearLocation}
                      </button>
                    </div>
                  )}
                </form>

                {/* Optional Worldwide Quick Picks (never pre-selected) */}
                <div>
                  <p className="text-xs font-semibold text-[#A8A29E] mb-2">{w.globalCitiesSection}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {FEATURED_GLOBAL.map((item) => (
                      <button
                        key={`g-${item.name}`}
                        type="button"
                        onClick={() => {
                          const label = `${item.name}, ${item.country}`;
                          setDraft(label);
                          onApplyAddress(label);
                          setCityMenuOpen(false);
                        }}
                        className="flex flex-col items-start px-2.5 py-2 rounded-lg text-left bg-[#0B0B10] hover:bg-[#181822] border border-[#1E1D26] text-[#E7E3DA] transition-colors cursor-pointer"
                      >
                        <span className="text-xs font-medium leading-tight">{item.name}</span>
                        <span className="text-[10px] text-[#8A847E] mt-0.5">{item.country}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#222028]">
                  <p className="text-xs font-semibold text-[#A8A29E] mb-2">{w.europeCitiesSection}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {FEATURED_EUROPE.map((item) => (
                      <button
                        key={`e-${item.name}`}
                        type="button"
                        onClick={() => {
                          const label = `${item.name}, ${item.country}`;
                          setDraft(label);
                          onApplyAddress(label);
                          setCityMenuOpen(false);
                        }}
                        className="flex flex-col items-start px-2.5 py-2 rounded-lg text-left bg-[#0B0B10] hover:bg-[#181822] border border-[#1E1D26] text-[#E7E3DA] transition-colors cursor-pointer"
                      >
                        <span className="text-xs font-medium leading-tight">{item.name}</span>
                        <span className="text-[10px] text-[#8A847E] mt-0.5">{item.country}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Golden-bordered 10-language dropdown */}
          <LanguageDropdown
            lang={lang}
            onSelectLang={onSelectLang}
            variant="header"
            ariaLabel={u.languageLabel}
          />

          {/* Partner / Driver Login */}
          <button
            type="button"
            onClick={onOpenPartner}
            aria-label={t.partnerLogin}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[38px] px-2 sm:px-3 rounded-lg text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              partnerSession
                ? 'bg-[#14B89A]/15 border border-[#14B89A]/40 text-[#5EEAD4]'
                : 'border border-[#D4AF37]/45 text-[#E6C768] hover:bg-[#D4AF37]/12'
            }`}
          >
            {partnerSession ? (
              <UserCheck className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
            ) : (
              <User className="w-4 h-4 sm:hidden shrink-0" />
            )}
            <span className="hidden lg:inline">
              {partnerSession ? partnerSession.name : t.partnerLogin}
            </span>
            <span className="hidden sm:inline lg:hidden">
              {partnerSession ? t.partnerPortal : t.partnerShort}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
