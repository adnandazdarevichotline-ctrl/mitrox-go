import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Languages,
  Loader2,
  LocateFixed,
  MessageSquare,
  Mic,
  MicOff,
  Sparkles,
  Star,
  Wallet,
  X,
} from 'lucide-react';
import {
  HERO_SEDAN_IMAGE,
  NEUTRAL_CITY,
  VEHICLE_TIERS,
  computeTierFare,
  computeWorldwideRouteEstimate,
  formatDuration,
  formatMoney,
  getCityById,
  searchWorldwideSuggestions,
} from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import { UPGRADE_TEXT } from '../data/i18nUpgrade';
import {
  SEE_AND_ENJOY_URL,
  extractCityName,
  findWorldCity,
  geocodeWorldwide,
  getNightlifeSpots,
  parseVoiceRideCommand,
} from '../data/worldwide';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type {
  ChatMessage,
  CityConfig,
  Landmark,
  LangCode,
  PaymentMethod,
  RideBooking,
  RideStatus,
  VehicleTierId,
} from '../types/app';
import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
} from '../utils/speech';
import { MediaImage, VehicleSilhouette } from './BrandMark';
import { LiveInterpreter } from './LiveInterpreter';
import { RouteMapCard } from './RouteMapCard';
import { TranslatedChat } from './TranslatedChat';

interface RideModuleProps {
  city: CityConfig | null;
  lang: LangCode;
  pickup: string;
  dropoff: string;
  savedAddress: string;
  userGps: { lat: number; lng: number } | null;
  onRequestGps: () => void;
  gpsLoading: boolean;
  gpsError: string | null;
  onChangePickup: (val: string) => void;
  onCommitPickup?: (val: string) => void;
  onChangeDropoff: (val: string) => void;
  onSelectNightlifeVenue: (venueAddress: string) => void;
  selectedTier: VehicleTierId;
  onSelectTier: (tier: VehicleTierId) => void;
  payment: PaymentMethod;
  onSelectPayment: (pm: PaymentMethod) => void;
  walletBalance: number;
  activeRide: RideBooking | null;
  onBookRide: (coords?: {
    pickupLatLng?: { lat: number; lng: number };
    dropoffLatLng?: { lat: number; lng: number };
  }) => void;
  onAdvanceRide: () => void;
  onCancelRide: () => void;
  onFinishRide: (rating?: number) => void;
  onAppendRideMessages: (msgs: ChatMessage[]) => void;
  onNotify?: (msg: string) => void;
  t: TranslationStrings;
}

const RIDE_STEPS: RideStatus[] = ['assigned', 'arriving', 'ontrip', 'completed'];

export function RideModule({
  city,
  lang,
  pickup,
  dropoff,
  savedAddress,
  userGps,
  onRequestGps,
  gpsLoading,
  gpsError,
  onChangePickup,
  onCommitPickup,
  onChangeDropoff,
  onSelectNightlifeVenue,
  selectedTier,
  onSelectTier,
  payment,
  onSelectPayment,
  walletBalance,
  activeRide,
  onBookRide,
  onAdvanceRide,
  onCancelRide,
  onFinishRide,
  onAppendRideMessages,
  onNotify,
  t,
}: RideModuleProps) {
  const [focusedField, setFocusedField] = useState<'pickup' | 'dropoff' | null>(null);
  const [mapTarget, setMapTarget] = useState<'pickup' | 'dropoff'>('dropoff');
  const [walletError, setWalletError] = useState(false);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [commTab, setCommTab] = useState<'chat' | 'interpreter'>('chat');
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceInterim, setVoiceInterim] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [geoCache, setGeoCache] = useState<Record<string, { lat: number; lng: number }>>({});
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const inFlightRef = useRef<Set<string>>(new Set());

  const u = UPGRADE_TEXT[lang];
  const w = WORLDWIDE_TEXT[lang];
  const pricingCity = city ?? NEUTRAL_CITY;

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  // Background debounced worldwide geocoding for arbitrary addresses not in WORLD_CITIES
  useEffect(() => {
    const candidates = [pickup.trim(), dropoff.trim()].filter(
      (q) => q.length >= 4 && !findWorldCity(q) && !geoCache[q] && !inFlightRef.current.has(q)
    );
    if (candidates.length === 0) return;

    const timer = window.setTimeout(() => {
      candidates.forEach((q) => {
        if (inFlightRef.current.has(q)) return;
        inFlightRef.current.add(q);
        void geocodeWorldwide(q)
          .then((hits) => {
            if (hits[0]) {
              setGeoCache((prev) =>
                prev[q] ? prev : { ...prev, [q]: { lat: hits[0].lat, lng: hits[0].lng } }
              );
            }
          })
          .finally(() => {
            inFlightRef.current.delete(q);
          });
      });
    }, 550);

    return () => window.clearTimeout(timer);
  }, [pickup, dropoff, geoCache]);

  const pickupLatLngOverride = useMemo(() => {
    const trimmed = pickup.trim();
    if (!trimmed) return undefined;
    if (userGps && savedAddress && trimmed === savedAddress.trim()) return userGps;
    return geoCache[trimmed];
  }, [pickup, savedAddress, userGps, geoCache]);

  const dropoffLatLngOverride = useMemo(() => {
    const trimmed = dropoff.trim();
    if (!trimmed) return undefined;
    return geoCache[trimmed];
  }, [dropoff, geoCache]);

  const estimate = useMemo(
    () =>
      computeWorldwideRouteEstimate(city, pickup, dropoff, {
        pickupLatLng: pickupLatLngOverride,
        dropoffLatLng: dropoffLatLngOverride,
        anchorLatLng: userGps,
      }),
    [city, pickup, dropoff, pickupLatLngOverride, dropoffLatLngOverride, userGps]
  );

  const pickupSuggestions = useMemo(
    () => (focusedField === 'pickup' ? searchWorldwideSuggestions(city, pickup) : []),
    [focusedField, city, pickup]
  );

  const dropoffSuggestions = useMemo(
    () => (focusedField === 'dropoff' ? searchWorldwideSuggestions(city, dropoff) : []),
    [focusedField, city, dropoff]
  );

  const activeTierObj = VEHICLE_TIERS.find((v) => v.id === selectedTier) ?? VEHICLE_TIERS[0];
  const selectedFare = estimate.ready
    ? computeTierFare(pricingCity, activeTierObj, estimate.distanceKm, estimate.durationMin)
    : 0;

  const tierDescription = (id: VehicleTierId) => {
    if (id === 'go') return t.tierDescGo;
    if (id === 'comfort') return t.tierDescComfort;
    if (id === 'xl') return t.tierDescXl;
    return t.tierDescVip;
  };

  const stepLabel = (status: RideStatus) => {
    if (status === 'assigned') return t.rideStepAssigned;
    if (status === 'arriving') return t.rideStepArriving;
    if (status === 'ontrip') return t.rideStepOnTrip;
    return t.rideStepCompleted;
  };

  function toggleVoiceRide() {
    setVoiceError(null);
    playArcadeClick(!voiceListening);

    if (voiceListening) {
      recRef.current?.stop();
      setVoiceListening(false);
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
      setVoiceInterim('');

      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript ?? '';
          combined += piece;
          if (event.results[i].isFinal) finalSpoken += ` ${piece}`;
        }
        setVoiceInterim(combined.trim());
      };

      rec.onerror = (event) => {
        setVoiceListening(false);
        setVoiceInterim('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(w.gpsDenied);
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setVoiceError(w.voiceUnsupported);
        }
      };

      rec.onend = () => {
        setVoiceListening(false);
        const transcript = finalSpoken.trim();
        if (!transcript) return;
        const parsed = parseVoiceRideCommand(transcript);
        if (parsed.pickup) {
          onChangePickup(parsed.pickup);
          onCommitPickup?.(parsed.pickup);
        }
        if (parsed.dropoff) {
          onChangeDropoff(parsed.dropoff);
          onNotify?.(`${w.voiceRideSetToast}: ${parsed.dropoff}`);
        } else {
          setVoiceError(w.voiceRideNoDest);
        }
        setVoiceInterim('');
      };

      recRef.current = rec;
      rec.start();
      setVoiceListening(true);
    } catch {
      setVoiceListening(false);
      setVoiceError(w.voiceUnsupported);
    }
  }

  function handleLandmarkClick(lm: Landmark) {
    if (mapTarget === 'pickup') {
      onChangePickup(lm.name);
      onCommitPickup?.(lm.name);
      setMapTarget('dropoff');
    } else {
      onChangeDropoff(lm.name);
    }
    setWalletError(false);
  }

  function handleIntercityCityClick(cityName: string) {
    if (mapTarget === 'pickup') {
      onChangePickup(cityName);
      onCommitPickup?.(cityName);
      setMapTarget('dropoff');
    } else {
      onChangeDropoff(cityName);
    }
    setWalletError(false);
  }

  function handleRequestClick() {
    if (!estimate.ready) return;
    if (payment === 'wallet' && walletBalance < selectedFare) {
      setWalletError(true);
      return;
    }
    setWalletError(false);
    onBookRide({
      pickupLatLng: pickupLatLngOverride,
      dropoffLatLng: dropoffLatLngOverride,
    });
  }

  if (activeRide) {
    const stepIndex = RIDE_STEPS.indexOf(activeRide.status);
    const isCompleted = activeRide.status === 'completed';
    const rideCityObj = activeRide.cityId ? getCityById(activeRide.cityId) : null;
    const targetCity =
      extractCityName(activeRide.dropoff) ||
      extractCityName(activeRide.pickup) ||
      activeRide.cityLabel ||
      city?.name ||
      '';
    const nightlifeSpots = getNightlifeSpots(targetCity, lang);

    return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Live Tracking & Translated Driver Chat */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101014] border border-[#24222A] p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#2DD4BF]">{t.liveRideTitle}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-0.5 leading-tight">
                {stepLabel(activeRide.status)}
              </h2>
            </div>
            <span className="text-xs font-mono-num text-[#8A847E] shrink-0 pt-1">
              {activeRide.id}
            </span>
          </div>

          {/* 4-Step Live Status Timeline */}
          <div className="mt-5 pb-5 border-b border-[#222028]">
            <div className="grid grid-cols-4 gap-2">
              {RIDE_STEPS.map((st, idx) => {
                const done = idx <= stepIndex;
                const current = idx === stepIndex;
                return (
                  <div key={st} className="min-w-0">
                    <div
                      className={`h-1 rounded-full transition-colors ${
                        done ? 'bg-[#14B89A]' : 'bg-[#26242C]'
                      }`}
                    />
                    <p
                      className={`text-[11px] leading-snug mt-2 ${
                        current
                          ? 'text-[#5EEAD4] font-semibold'
                          : done
                            ? 'text-[#D6D2C9]'
                            : 'text-[#78716C]'
                      }`}
                    >
                      {stepLabel(st)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Driver & Vehicle Summary */}
          <div className="py-5 flex items-center justify-between gap-4 border-b border-[#222028]">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#181820] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                <span className="font-display text-lg font-semibold text-[#E6C768]">
                  {activeRide.driverName
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F5F2EB] truncate">
                  {activeRide.driverName}
                </p>
                <p className="text-xs text-[#A8A29E] truncate mt-0.5">
                  {activeRide.vehicleModel}
                </p>
                <p className="text-xs text-[#A8A29E] mt-1 font-mono-num">
                  <span className="text-[#E6C768]">★ {activeRide.driverRating.toFixed(2)}</span>
                  <span className="mx-1.5 text-[#57534E]">·</span>
                  <span>{activeRide.plate}</span>
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-base font-semibold text-[#E6C768] font-mono-num">
                {formatMoney(activeRide.fare, activeRide.currencySymbol)}
              </p>
              <p className="text-xs text-[#8A847E] mt-0.5">
                {activeRide.payment === 'wallet'
                  ? t.payWallet
                  : activeRide.payment === 'card'
                    ? t.payCard
                    : t.payCash}
              </p>
            </div>
          </div>

          {/* Route line summary */}
          <div className="py-4 space-y-2 text-xs text-[#D6D2C9]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#2DD4BF] shrink-0" />
              <span className="truncate">{activeRide.pickup}</span>
            </div>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] shrink-0" />
              <span className="truncate">{activeRide.dropoff}</span>
            </div>
          </div>

          {/* Action buttons or completion rating */}
          {isCompleted ? (
            <div className="py-4 border-t border-[#222028] space-y-3">
              <p className="text-sm font-medium text-[#F5F2EB]">{t.rateDriver}</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedRating(star)}
                    aria-label={`${star} stars`}
                    className="p-2 rounded-lg hover:bg-[#181820] cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= selectedRating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#57534E]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onFinishRide(selectedRating)}
                className="w-full min-h-[46px] rounded-xl gold-surface text-[#070709] text-sm font-semibold transition-transform active:scale-[0.99] cursor-pointer"
              >
                {t.bookAnotherRide}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 pb-5">
              <button
                type="button"
                onClick={onAdvanceRide}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#14B89A]/15 hover:bg-[#14B89A]/25 border border-[#14B89A]/35 text-[#5EEAD4] text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{t.advanceStatus}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              {activeRide.status !== 'ontrip' && (
                <button
                  type="button"
                  onClick={onCancelRide}
                  className="inline-flex items-center justify-center gap-1 min-h-[42px] px-4 rounded-xl bg-[#17171D] hover:bg-[#20191C] border border-[#2A2832] text-[#D6D2C9] hover:text-rose-300 text-xs font-medium transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.cancelRide}</span>
                </button>
              )}
            </div>
          )}

          {/* Direct Driver Chat / Live Two-Way Voice Interpreter */}
          <div className="space-y-3 pt-2 border-t border-[#222028]">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0A0A0D] border border-[#222028]">
              <button
                type="button"
                onClick={() => setCommTab('chat')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  commTab === 'chat'
                    ? 'bg-[#1A1A23] text-[#F3DF99]'
                    : 'text-[#A8A29E] hover:text-[#F5F2EB]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{u.chatTab}</span>
              </button>
              <button
                type="button"
                onClick={() => setCommTab('interpreter')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  commTab === 'interpreter'
                    ? 'bg-[#102927] text-[#5EEAD4] border border-[#14B89A]/45'
                    : 'text-[#A8A29E] hover:text-[#F5F2EB]'
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{u.liveInterpreterTab}</span>
              </button>
            </div>

            {commTab === 'chat' ? (
              <TranslatedChat
                role="driver"
                personName={activeRide.driverName}
                statusLabel={stepLabel(activeRide.status)}
                userLang={lang}
                messages={activeRide.messages}
                onAppendMessages={onAppendRideMessages}
                t={t}
              />
            ) : (
              <LiveInterpreter lang={lang} variant="compact" context="driver" />
            )}
          </div>
        </div>

        {/* Right: Live Map + Smart NIGHTLIFE & LAST-MINUTE PARTY Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="min-h-[380px] sm:min-h-[440px]">
            <RouteMapCard
              city={rideCityObj}
              ready
              mapMode={activeRide.mapMode}
              pickupLabel={activeRide.pickup}
              dropoffLabel={activeRide.dropoff}
              pickupCoords={activeRide.pickupCoords}
              dropoffCoords={activeRide.dropoffCoords}
              fromLatLng={activeRide.pickupLatLng}
              toLatLng={activeRide.dropoffLatLng}
              isIntercity={activeRide.isIntercity}
              intercityLabel={u.intercityBadge}
              worldLabel={w.globalRouteBadge}
              localLabel={w.localGpsBadge}
              distanceKm={activeRide.distanceKm}
              durationMin={activeRide.durationMin}
              fare={activeRide.fare}
              activeTarget="dropoff"
              onChangeTarget={() => {}}
              liveStatus={activeRide.status}
              t={t}
            />
          </div>

          {/* Smart NIGHTLIFE & LAST-MINUTE PARTY (Nastavi Noć) Card */}
          <div className="glass-window rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[#E6C768]">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{w.nightlifeKicker}</span>
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF6EE] mt-1 leading-snug">
                  {w.nightlifeTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#BEB7AC] mt-1 leading-relaxed">
                  {w.nightlifeSub.replace('{city}', targetCity || w.worldwideShort)}
                </p>
              </div>
              <a
                href={SEE_AND_ENJOY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-[#D4AF37]/50 bg-[#1B170D]/80 hover:bg-[#2A2312] text-xs font-bold text-[#F3DF99] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{w.nightlifeSeeEnjoy}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nightlifeSpots.map((spot) => {
                const venueLabel = targetCity ? `${spot.name}, ${targetCity}` : spot.name;
                return (
                  <div
                    key={spot.id}
                    className="rounded-xl bg-[#0D0D13]/90 border border-[#282532] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#5EEAD4]">
                          {w.nightlifeCategories[spot.category]}
                        </span>
                        <span className="font-mono-num text-[#A8A29E]">
                          {w.nightlifeOpenUntil} {spot.openUntil}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#F5F2EB] leading-snug break-words">
                        {spot.name}
                      </p>
                      <p className="text-xs text-[#A8A29E] leading-snug">
                        {spot.district} · {spot.vibe}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectNightlifeVenue(venueLabel)}
                      className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-[#D4AF37]/16 hover:bg-[#D4AF37] border border-[#D4AF37]/45 text-xs font-bold text-[#F3DF99] hover:text-[#070709] transition-colors cursor-pointer"
                    >
                      <span>{w.nightlifeTakeMe}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Voice Ride Booking + Interactive Route Planner + Vehicle Tier Selector */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101014] border border-[#24222A] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            {/* One-tap WhatsApp-style Voice Ride Booking Bar */}
            <div className="mb-4 rounded-2xl bg-[#0B1612] border border-[#25D366]/35 p-3">
              <button
                type="button"
                onClick={toggleVoiceRide}
                aria-pressed={voiceListening}
                className="w-full flex items-center gap-3 text-left cursor-pointer"
              >
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                    voiceListening
                      ? 'bg-[#25D366] text-[#04140B] animate-voice-pulse'
                      : 'bg-gradient-to-br from-[#25D366] to-[#14B89A] text-[#04140B] shadow-md shadow-[#25D366]/30'
                  }`}
                >
                  {voiceListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#ECFEF4] leading-snug">
                    {voiceListening ? w.voiceRideListening : w.voiceRideIdle}
                  </span>
                  <span className="block text-[11px] text-[#9EDBC0] mt-0.5 leading-snug truncate">
                    {voiceInterim || w.voiceRideHint}
                  </span>
                </span>
              </button>
              {voiceError && (
                <p className="text-[11px] text-amber-300 mt-2 pl-14 leading-snug">{voiceError}</p>
              )}
            </div>

            {/* Pickup & Drop-off Inputs */}
            <div className="relative space-y-3">
              {/* Pickup */}
              <div className="relative">
                <label className="block text-xs text-[#A8A29E] mb-1.5" htmlFor="ride-pickup">
                  {t.pickupLabel}
                </label>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 w-2.5 h-2.5 rounded-full bg-[#2DD4BF]"
                    aria-hidden="true"
                  />
                  <input
                    id="ride-pickup"
                    type="text"
                    value={pickup}
                    onFocus={() => {
                      setFocusedField('pickup');
                      setMapTarget('pickup');
                    }}
                    onBlur={() => {
                      setTimeout(() => setFocusedField(null), 160);
                      if (pickup.trim().length >= 3) onCommitPickup?.(pickup.trim());
                    }}
                    onChange={(e) => onChangePickup(e.target.value)}
                    placeholder={w.addressPlaceholder}
                    className="w-full min-h-[46px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#14B89A]/70 pl-9 pr-20 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={onRequestGps}
                    disabled={gpsLoading}
                    aria-label={w.useGps}
                    title={w.useGps}
                    className="absolute right-12 w-8 h-8 rounded-lg hover:bg-[#14302D] flex items-center justify-center text-[#2DD4BF] disabled:opacity-50 cursor-pointer"
                  >
                    {gpsLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <LocateFixed className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {focusedField === 'pickup' && pickupSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#14141A] border border-[#2C2A34] shadow-2xl shadow-black/70 py-1 z-30">
                    {pickupSuggestions.map((sug) => (
                      <button
                        key={sug.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onChangePickup(sug.label);
                          onCommitPickup?.(sug.label);
                          setFocusedField(null);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs hover:bg-[#1E1E26] cursor-pointer"
                      >
                        <span className="text-[#F5F2EB] font-medium truncate">{sug.label}</span>
                        <span className="text-[#8A847E] ml-2 shrink-0 text-[11px]">{sug.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Swap button */}
              <button
                type="button"
                onClick={() => {
                  const prevPickup = pickup;
                  onChangePickup(dropoff);
                  onChangeDropoff(prevPickup);
                }}
                aria-label={t.swapRoute}
                className="absolute right-2.5 top-[50px] z-20 w-9 h-9 rounded-lg bg-[#181820] hover:bg-[#22222C] border border-[#2C2A34] flex items-center justify-center text-[#E6C768] transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>

              {/* Drop-off */}
              <div className="relative">
                <label className="block text-xs text-[#A8A29E] mb-1.5" htmlFor="ride-dropoff">
                  {t.dropoffLabel}
                </label>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 w-2.5 h-2.5 rounded-full bg-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <input
                    id="ride-dropoff"
                    type="text"
                    value={dropoff}
                    onFocus={() => {
                      setFocusedField('dropoff');
                      setMapTarget('dropoff');
                    }}
                    onBlur={() => setTimeout(() => setFocusedField(null), 160)}
                    onChange={(e) => onChangeDropoff(e.target.value)}
                    placeholder={w.dropoffPlaceholder}
                    className="w-full min-h-[46px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/70 pl-9 pr-11 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
                  />
                </div>
                {focusedField === 'dropoff' && dropoffSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#14141A] border border-[#2C2A34] shadow-2xl shadow-black/70 py-1 z-30">
                    {dropoffSuggestions.map((sug) => (
                      <button
                        key={sug.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onChangeDropoff(sug.label);
                          setFocusedField(null);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs hover:bg-[#1E1E26] cursor-pointer"
                      >
                        <span className="text-[#F5F2EB] font-medium truncate">{sug.label}</span>
                        <span className="text-[#8A847E] ml-2 shrink-0 text-[11px]">{sug.subtitle}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {gpsError && <p className="text-xs text-amber-300 pt-0.5">{gpsError}</p>}
            </div>

            {/* Vehicle Tier Selector */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F2EB]">{t.selectTier}</h3>
                  {estimate.ready && estimate.isIntercity && (
                    <span className="text-[11px] font-semibold text-[#E6C768] whitespace-nowrap">
                      · {estimate.mapMode === 'world' ? w.globalRouteBadge : u.intercityBadge}
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono-num text-[#8A847E]">
                  {estimate.ready
                    ? `${estimate.distanceKm >= 100 ? Math.round(estimate.distanceKm) : estimate.distanceKm.toFixed(1)} km · ${formatDuration(estimate.durationMin)}`
                    : '—'}
                </span>
              </div>

              {!estimate.ready && (
                <p className="text-xs text-[#A8A29E] rounded-xl bg-[#0B0B10] border border-[#22202A] px-3.5 py-2.5 mb-2.5 leading-relaxed">
                  {w.enterRouteHint}
                </p>
              )}

              <div className="divide-y divide-[#1E1D24] border-y border-[#1E1D24]">
                {VEHICLE_TIERS.map((tier) => {
                  const active = tier.id === selectedTier;
                  const fare = estimate.ready
                    ? computeTierFare(pricingCity, tier, estimate.distanceKm, estimate.durationMin)
                    : null;
                  const eta = 3 + tier.etaOffset;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        onSelectTier(tier.id);
                        setWalletError(false);
                      }}
                      className={`w-full flex items-center justify-between gap-3 py-3 px-2.5 -mx-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        active ? 'bg-[#D4AF37]/10' : 'hover:bg-[#16161C]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <VehicleSilhouette tier={tier.id} active={active} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-sm font-semibold leading-snug ${
                                active ? 'text-[#F3DF99]' : 'text-[#F5F2EB]'
                              }`}
                            >
                              {tier.name}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />}
                          </div>
                          <p className="text-xs text-[#A8A29E] leading-snug mt-0.5 break-words">
                            {tierDescription(tier.id)}
                          </p>
                          <p className="text-[11px] text-[#8A847E] font-mono-num mt-0.5">
                            {eta} {t.etaMin} · {tier.seats} {t.seatsShort}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[15px] font-semibold font-mono-num shrink-0 ${
                          active ? 'text-[#E6C768]' : 'text-[#F5F2EB]'
                        }`}
                      >
                        {fare !== null ? formatMoney(fare, pricingCity.currencySymbol) : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Payment + CTA */}
          <div className="mt-5 space-y-3.5">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0A0A0D] border border-[#222028]">
              {(
                [
                  { id: 'wallet', label: t.payWallet, icon: Wallet },
                  { id: 'card', label: t.payCard, icon: CreditCard },
                  { id: 'cash', label: t.payCash, icon: Banknote },
                ] as const
              ).map((pm) => {
                const Icon = pm.icon;
                const active = payment === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => {
                      onSelectPayment(pm.id);
                      setWalletError(false);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                      active
                        ? 'bg-[#191921] text-[#E6C768]'
                        : 'text-[#A8A29E] hover:text-[#F5F2EB]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{pm.label}</span>
                  </button>
                );
              })}
            </div>

            {walletError && (
              <p className="text-xs text-amber-300">{t.insufficientWallet}</p>
            )}

            <button
              type="button"
              onClick={handleRequestClick}
              disabled={!estimate.ready}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 rounded-xl gold-surface text-[#070709] text-sm font-semibold transition-transform active:scale-[0.99] disabled:opacity-45 cursor-pointer"
            >
              <span>
                {estimate.ready
                  ? `${t.requestRide} ${activeTierObj.name} · ${formatMoney(selectedFare, pricingCity.currencySymbol)}`
                  : `${t.requestRide} ${activeTierObj.name}`}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Right: Interactive Visual Route Preview Card */}
        <div className="lg:col-span-7">
          <RouteMapCard
            city={estimate.mapCityId ? getCityById(estimate.mapCityId) : null}
            ready={estimate.ready}
            mapMode={estimate.mapMode}
            gpsCoords={userGps}
            readyTitle={w.mapReadyTitle}
            readySub={w.mapReadySub}
            worldLabel={w.globalRouteBadge}
            localLabel={w.localGpsBadge}
            gpsLabel={w.gpsActive}
            pickupLabel={estimate.from.label}
            dropoffLabel={estimate.to.label}
            pickupCoords={{ x: estimate.from.x, y: estimate.from.y }}
            dropoffCoords={{ x: estimate.to.x, y: estimate.to.y }}
            fromLatLng={{ lat: estimate.from.lat, lng: estimate.from.lng }}
            toLatLng={{ lat: estimate.to.lat, lng: estimate.to.lng }}
            isIntercity={estimate.isIntercity}
            intercityLabel={u.intercityBadge}
            intercityHint={u.intercityMapHint}
            distanceKm={estimate.distanceKm}
            durationMin={estimate.durationMin}
            fare={selectedFare}
            activeTarget={mapTarget}
            onChangeTarget={setMapTarget}
            onSelectLandmark={handleLandmarkClick}
            onSelectIntercityCity={handleIntercityCityClick}
            t={t}
          />
        </div>
      </section>

      {/* Flagship VIP Black Editorial Strip */}
      <section className="relative rounded-2xl overflow-hidden border border-[#24222A] bg-[#0D0D11]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[210px] sm:min-h-[250px]">
            <MediaImage
              src={HERO_SEDAN_IMAGE}
              alt="MITROX VIP Black executive chauffeur sedan at night"
              monogram="VIP"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0D0D11]/90 via-[#0D0D11]/25 to-transparent" />
          </div>
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#D4AF37]">{t.vipBannerKicker}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-1.5 leading-tight text-balance">
              {t.vipBannerTitle}
            </h2>
            <p className="text-sm text-[#A8A29E] mt-2.5 leading-relaxed">{t.vipBannerBody}</p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  onSelectTier('vip');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border border-[#D4AF37]/45 text-[#E6C768] hover:bg-[#D4AF37]/12 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{t.vipBannerCta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
