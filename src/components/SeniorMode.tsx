import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Languages,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircleHeart,
  Mic,
  MicOff,
  Minus,
  Phone,
  PhoneCall,
  Plus,
  ShoppingBag,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatMoney, lookupGermanPlz } from '../data/cities';
import { GROCERY_ITEMS, getGroceryLabel, parseSeniorGroceryOrder } from '../data/grocery';
import {
  SENIOR_COPY,
  buildHelpSpeech,
  buildOrderConfirmedSpeech,
  buildReceiptSpeech,
  buildRideConfirmedSpeech,
  detectSeniorRideIntent,
} from '../data/seniorI18n';
import { extractCityName } from '../data/worldwide';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type {
  CityConfig,
  DekiSource,
  EmergencyContact,
  FoodOrder,
  LangCode,
  MatchedGroceryLine,
  OrderStatus,
  RideBooking,
  RideStatus,
} from '../types/app';
import {
  detectWebLookupQuery,
  runLocalDekiFallback,
  runLocalDekiInstant,
} from '../utils/dekiLocal';
import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
  playWelcomeGreeting,
  speakInLang,
  stopSpeech,
} from '../utils/speech';
import { DekiGoogleCard } from './DekiGoogleCard';
import { launchFlyToBasket } from './FlyToBasketOverlay';
import { GroceryIcon } from './GroceryIcon';
import { LanguageDropdown } from './LanguageDropdown';
import { LiveInterpreter } from './LiveInterpreter';
import { MedicationReminderCard, addMedicationReminderFromDeki } from './MedicationReminderCard';
import { VoiceToggle, useDekiVoice } from './VoiceToggle';

const QUICK_ADD_IDS = [
  'gr-mleko',
  'gr-crni-hleb',
  'gr-jabuke',
  'gr-jogurt',
  'gr-cevapi',
  'gr-kafa',
  'gr-jaja',
  'gr-lekovi',
];

const CONVERSATIONAL_CUE_RE =
  /(\?|pri[cč]aj|ispri[cč]aj|rede mit mir|erz[aä]hl|tell me|talk with me|\bvic(?:a|eve|em)?\b|\bwitz\b|\bjokes?\b|(?<!\p{L})[sš]al[au](?!\p{L})|se[cć]am|sje[cć]am|erinnere|remember|\bsavj?et\b|\btipps?\b|\btravel\b|putovanj|kako si|wie geht|how are you|parla con me|racconta|battuta|μ[ίι]λησ|αστε[ίι]ο|sohbet|şaka|поговори|шутк|porozmawiaj|żart|vorbe[sș]te|glum[aă]|تحدث معي|طرفة|voli[sš] li|magst du|do you like|za[sš]to|\bwarum\b|\bwhy\b|\bko si\b|\bwer bist\b|\bwho are you\b)/iu;

const DIRECT_ASSISTANT_RE =
  /(podset|erinner|remind|ricord|θυμ[ιί]σ|hatırlat|напомн|przypomn|aminte[sș]t|ذكرني|prevod|dolmetsch|[uü]bersetz|translat|traduc|μετ[αά]φρασ|çevir|перевед|przet[łl]umac|ترجم|(?<!\p{L})vic(?:a|eve|em)?(?!\p{L})|(?<!\p{L})witz(?!\p{L})|\bjokes?\b|pri[cč][au]|geschicht|\bstory\b|anegdot|anekdot)/iu;

const PHARMACY_WORD_RE =
  /(apotek|apotheke|pharmacy|medik|lekov|lijek|φαρμακ|аптек|farmaci|صيدلي|eczane|medicine|medicines|painkiller|tablett|tablete)/i;

interface SeniorModeProps {
  city: CityConfig | null;
  appLang: LangCode;
  onSelectLang: (code: LangCode) => void;
  deliveryAddress: string;
  onUpdateAddress: (addr: string) => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  emergencyContact: EmergencyContact;
  onSaveEmergencyContact: (contact: EmergencyContact) => void;
  activeOrder: FoodOrder | null;
  onAdvanceOrder: () => void;
  onFinishOrder: () => void;
  onConfirmGroceryOrder: (lines: MatchedGroceryLine[], address: string) => FoodOrder;
  activeRide: RideBooking | null;
  onBookMedicalRide: (destination: string, pickupAddress: string) => RideBooking;
  onAdvanceRide: () => void;
  onCancelRide: () => void;
  onFinishRide: (rating?: number) => void;
}

export function SeniorMode({
  city,
  appLang,
  onSelectLang,
  deliveryAddress,
  onUpdateAddress,
  onRequestGps,
  gpsLoading,
  emergencyContact,
  onSaveEmergencyContact,
  activeOrder,
  onAdvanceOrder,
  onFinishOrder,
  onConfirmGroceryOrder,
  activeRide,
  onBookMedicalRide,
  onAdvanceRide,
  onCancelRide,
  onFinishRide,
}: SeniorModeProps) {
  const [voice] = useDekiVoice();
  const [listening, setListening] = useState(false);
  const [greetingPlaying, setGreetingPlaying] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [lines, setLines] = useState<MatchedGroceryLine[]>([]);
  const [unmatched, setUnmatched] = useState<string[]>([]);
  const [speakingTag, setSpeakingTag] = useState<'receipt' | 'reply' | 'other' | null>(null);
  const [emptyWarning, setEmptyWarning] = useState(false);

  const [dekiReply, setDekiReply] = useState<{
    text: string;
    prompt: string;
    sources?: DekiSource[];
    googleSearchQuery?: string;
  } | null>(null);
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'assistant'; text: string }[]>([]);

  const [showInterpreter, setShowInterpreter] = useState(false);

  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState(deliveryAddress);
  const [addrListening, setAddrListening] = useState(false);

  const [showRidePicker, setShowRidePicker] = useState(false);
  const [customRideDest, setCustomRideDest] = useState('');

  const [helpTriggeredAt, setHelpTriggeredAt] = useState<string | null>(null);
  const [editingContact, setEditingContact] = useState(false);
  const [contactName, setContactName] = useState(emergencyContact.name);
  const [contactPhone, setContactPhone] = useState(emergencyContact.phone);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const addrRecRef = useRef<SpeechRecognitionLike | null>(null);
  const greetedKeyRef = useRef<string | null>(null);
  const addressSectionRef = useRef<HTMLDivElement | null>(null);
  const arcadeBtnRef = useRef<HTMLButtonElement | null>(null);
  const receiptRef = useRef<HTMLDivElement | null>(null);
  const ridePickerRef = useRef<HTMLDivElement | null>(null);
  const interpreterRef = useRef<HTMLDivElement | null>(null);
  const medReminderRef = useRef<HTMLDivElement | null>(null);

  const c = SENIOR_COPY[appLang];
  const w = WORLDWIDE_TEXT[appLang];
  const langMeta = getLangMeta(appLang);
  const areaName = extractCityName(deliveryAddress) || city?.name || '';

  useEffect(() => {
    setAddressDraft(deliveryAddress);
  }, [deliveryAddress]);

  useEffect(() => {
    stopSpeech();
    addrRecRef.current?.stop();
    setAddrListening(false);
    setGreetingPlaying(false);
    setSpeakingTag(null);
  }, [appLang]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      addrRecRef.current?.stop();
      stopSpeech();
    };
  }, []);

  const totalEur = Number(lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
  const totalCount = lines.reduce((s, l) => s + l.quantity, 0);
  const detectedPlz =
    city?.country === 'DE' || !deliveryAddress ? lookupGermanPlz(addressDraft) : null;

  function stopVoice() {
    stopSpeech();
    setGreetingPlaying(false);
    setSpeakingTag(null);
  }

  function speak(text: string, tag: 'receipt' | 'reply' | 'other' = 'other') {
    setMicError(null);
    speakInLang(text, appLang, {
      voice,
      onStart: () => setSpeakingTag(tag),
      onEnd: () => setSpeakingTag((curr) => (curr === tag ? null : curr)),
      onError: (msg) => setMicError(msg),
    });
  }

  function toggleAddressVoice() {
    playArcadeClick(!addrListening);
    if (addrListening) {
      addrRecRef.current?.stop();
      setAddrListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(w.voiceUnsupported);
      return;
    }
    try {
      stopVoice();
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
          if (event.results[i].isFinal) latestFinal += ` ${piece}`;
        }
        if (combined.trim()) {
          setAddressDraft(combined.trim());
          setEditingAddress(true);
        }
      };
      rec.onerror = () => {
        setAddrListening(false);
      };
      rec.onend = () => {
        setAddrListening(false);
        const finalText = latestFinal.trim();
        if (finalText) {
          setAddressDraft(finalText);
          onUpdateAddress(finalText);
          setEditingAddress(false);
        }
      };
      addrRecRef.current = rec;
      rec.start();
      setAddrListening(true);
    } catch {
      setAddrListening(false);
    }
  }

  function getArcadeRect() {
    return arcadeBtnRef.current?.getBoundingClientRect() ?? null;
  }

  function launchMatchedFlights(
    matched: MatchedGroceryLine[],
    fromRect: { left: number; top: number; width: number; height: number } | null
  ) {
    matched.slice(0, 8).forEach((line, idx) => {
      launchFlyToBasket({
        itemId: line.item.id,
        category: line.item.category,
        label: getGroceryLabel(line.item, appLang),
        quantity: line.quantity,
        fromRect,
        target: 'senior',
        delayMs: idx * 140,
        stepIndex: idx,
      });
    });
  }

  function applyCompanionResult(
    rawText: string,
    rawReply: string,
    opts: {
      actionType?: string;
      dropoff?: string;
      category?: string;
      query?: string;
      reminderTime?: string;
      reminderName?: string;
      sources?: DekiSource[];
      googleSearchQuery?: string;
    } = {}
  ) {
    const replyText = rawReply.trim();
    setDekiReply({
      text: replyText,
      prompt: rawText,
      sources: opts.sources,
      googleSearchQuery: opts.googleSearchQuery,
    });
    setChatHistory((prev) =>
      [
        ...prev,
        { sender: 'user' as const, text: rawText },
        { sender: 'assistant' as const, text: replyText },
      ].slice(-10)
    );
    speak(replyText, 'reply');

    if (
      (opts.actionType === 'SET_RIDE_ROUTE' || opts.actionType === 'BOOK_RIDE') &&
      opts.dropoff
    ) {
      setCustomRideDest(opts.dropoff);
      setShowRidePicker(true);
      window.setTimeout(
        () => ridePickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        180
      );
    } else if (opts.actionType === 'FILTER_FOOD' && opts.category === 'market') {
      const marketQuery = (opts.query || '').trim();
      let matchedMarket = marketQuery ? parseSeniorGroceryOrder(marketQuery).matched : [];
      if (matchedMarket.length === 0 && PHARMACY_WORD_RE.test(`${marketQuery} ${rawText}`)) {
        const medItem = GROCERY_ITEMS.find((g) => g.id === 'gr-lekovi');
        if (medItem) {
          matchedMarket = [{ item: medItem, quantity: 1, lineTotal: medItem.priceEur }];
        }
      }
      if (matchedMarket.length > 0) {
        setLines((prev) => {
          const byId = new Map<string, MatchedGroceryLine>();
          for (const existing of prev) byId.set(existing.item.id, existing);
          for (const added of matchedMarket) {
            const existing = byId.get(added.item.id);
            const nextQty = existing ? Math.min(20, existing.quantity + added.quantity) : added.quantity;
            byId.set(added.item.id, {
              item: added.item,
              quantity: nextQty,
              lineTotal: Number((added.item.priceEur * nextQty).toFixed(2)),
            });
          }
          return Array.from(byId.values());
        });
        launchMatchedFlights(matchedMarket, getArcadeRect());
      }
    } else if (opts.actionType === 'OPEN_INTERPRETER') {
      setShowInterpreter(true);
      window.setTimeout(
        () => interpreterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        180
      );
    } else if (opts.actionType === 'ADD_REMINDER') {
      if (opts.reminderTime && opts.reminderName) {
        addMedicationReminderFromDeki(opts.reminderTime, opts.reminderName);
      }
      window.setTimeout(
        () => medReminderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        180
      );
    } else if (opts.actionType === 'OPEN_REMINDERS') {
      window.setTimeout(
        () => medReminderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        180
      );
    }
  }

  async function askDekiCompanion(rawText: string) {
    const cityLabel = deliveryAddress || city?.label || '';
    setEmptyWarning(false);

    const instant = runLocalDekiInstant(rawText, {
      lang: appLang,
      cityName: cityLabel,
      seniorFriendly: true,
    });
    if (instant) {
      applyCompanionResult(rawText, instant.reply, {
        actionType: instant.action?.type,
        dropoff: instant.action?.dropoff,
        category: instant.action?.category,
        query: instant.action?.query,
        reminderTime: instant.action?.reminderTime,
        reminderName: instant.action?.reminderName,
        googleSearchQuery: instant.googleSearchQuery,
      });
      return;
    }

    setThinking(true);
    try {
      const resp = await fetch('/api/deki', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: rawText,
          lang: appLang,
          voice,
          cityName: cityLabel,
          seniorFriendly: true,
          preferSearch: Boolean(detectWebLookupQuery(rawText, cityLabel)),
          history: chatHistory.slice(-10),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        reply?: string;
        actionType?: string;
        dropoff?: string;
        category?: string;
        query?: string;
        reminderTime?: string;
        reminderName?: string;
        googleSearchQuery?: string;
        sources?: { title?: string; url?: string }[];
      };
      if (!resp.ok || !data.reply) {
        const fb = runLocalDekiFallback(rawText, {
          lang: appLang,
          cityName: cityLabel,
          seniorFriendly: true,
        });
        applyCompanionResult(rawText, fb.reply, {
          actionType: fb.action?.type,
          dropoff: fb.action?.dropoff,
          category: fb.action?.category,
          query: fb.action?.query,
          reminderTime: fb.action?.reminderTime,
          reminderName: fb.action?.reminderName,
          googleSearchQuery: fb.googleSearchQuery,
        });
        return;
      }
      const sources: DekiSource[] | undefined = Array.isArray(data.sources)
        ? data.sources
            .filter(
              (s): s is { title?: string; url: string } =>
                typeof s?.url === 'string' && s.url.trim().length > 0
            )
            .map((s) => ({ title: typeof s.title === 'string' ? s.title : '', url: s.url }))
        : undefined;
      const googleSearchQuery =
        (typeof data.googleSearchQuery === 'string' && data.googleSearchQuery.trim()) ||
        detectWebLookupQuery(rawText, cityLabel) ||
        undefined;

      applyCompanionResult(rawText, data.reply, {
        actionType: data.actionType,
        dropoff: data.dropoff,
        category: data.category,
        query: data.query,
        reminderTime: data.reminderTime,
        reminderName: data.reminderName,
        sources: sources && sources.length > 0 ? sources : undefined,
        googleSearchQuery,
      });
    } catch {
      const fb = runLocalDekiFallback(rawText, {
        lang: appLang,
        cityName: cityLabel,
        seniorFriendly: true,
      });
      applyCompanionResult(rawText, fb.reply, {
        actionType: fb.action?.type,
        dropoff: fb.action?.dropoff,
        category: fb.action?.category,
        query: fb.action?.query,
        reminderTime: fb.action?.reminderTime,
        reminderName: fb.action?.reminderName,
        googleSearchQuery: fb.googleSearchQuery,
      });
    } finally {
      setThinking(false);
    }
  }

  async function processInput(
    raw: string,
    options?: {
      autoSpeak?: boolean;
      mode?: 'merge' | 'replace';
      fromRect?: { left: number; top: number; width: number; height: number } | null;
      forceChat?: boolean;
    }
  ) {
    const trimmed = raw.trim();
    if (!trimmed) {
      setEmptyWarning(true);
      return;
    }
    const autoSpeak = options?.autoSpeak ?? true;
    const mode = options?.mode ?? 'merge';
    const fromRect = options?.fromRect ?? getArcadeRect();

    if (options?.forceChat || DIRECT_ASSISTANT_RE.test(trimmed)) {
      await askDekiCompanion(trimmed);
      return;
    }

    const conversational = CONVERSATIONAL_CUE_RE.test(trimmed);
    const hasDigits = /\d/.test(trimmed);
    const parsed = parseSeniorGroceryOrder(trimmed);
    const singleWebLookup =
      parsed.matched.length <= 1 && !hasDigits && Boolean(detectWebLookupQuery(trimmed, ''));
    const treatAsDirectGrocery =
      parsed.matched.length > 0 &&
      !singleWebLookup &&
      !(conversational && parsed.matched.length === 1 && !hasDigits) &&
      !(
        parsed.matched.length === 1 &&
        parsed.matched[0].item.id === 'gr-lekovi' &&
        trimmed.split(/\s+/).length >= 4 &&
        !hasDigits
      );
    if (treatAsDirectGrocery) {
      setEmptyWarning(false);
      setDekiReply(null);
      setUnmatched(parsed.unmatched);

      let nextLines: MatchedGroceryLine[];
      if (mode === 'replace') {
        nextLines = parsed.matched;
      } else {
        const byId = new Map<string, MatchedGroceryLine>();
        for (const existing of lines) byId.set(existing.item.id, existing);
        for (const added of parsed.matched) {
          const prev = byId.get(added.item.id);
          const nextQty = prev ? Math.min(20, prev.quantity + added.quantity) : added.quantity;
          byId.set(added.item.id, {
            item: added.item,
            quantity: nextQty,
            lineTotal: Number((added.item.priceEur * nextQty).toFixed(2)),
          });
        }
        nextLines = Array.from(byId.values());
      }
      setLines(nextLines);
      launchMatchedFlights(parsed.matched, fromRect);

      if (autoSpeak) {
        const nextTotal = Number(nextLines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
        speak(buildReceiptSpeech(appLang, nextLines, nextTotal), 'receipt');
      }
      return;
    }

    const rideIntent = detectSeniorRideIntent(trimmed);
    if (rideIntent.isRide && !conversational) {
      setEmptyWarning(false);
      setShowRidePicker(true);
      if (rideIntent.destination === 'DOCTOR') {
        setCustomRideDest(areaName ? `${c.rideDoctor} (${areaName})` : c.rideDoctor);
      } else if (rideIntent.destination === 'PHARMACY') {
        setCustomRideDest(areaName ? `${c.ridePharmacy} (${areaName})` : c.ridePharmacy);
      }
      window.setTimeout(() => ridePickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 140);
      if (autoSpeak) speak(c.ridePickerTitle, 'other');
      return;
    }

    // Warm friendly conversation ("mali razgovor")
    await askDekiCompanion(trimmed);
  }

  function startListening() {
    stopVoice();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(c.micUnsupported);
      return;
    }

    try {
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
        setTranscript(combined.trim());
      };

      rec.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(c.micDenied);
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setMicError(c.micUnsupported);
        }
      };

      rec.onend = () => {
        setListening(false);
        const finalText = latestFinal.trim();
        if (finalText) {
          setTranscript(finalText);
          void processInput(finalText, { autoSpeak: true, mode: 'merge', fromRect: getArcadeRect() });
        }
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setMicError(c.micUnsupported);
    }
  }

  function toggleArcadeButton() {
    setMicError(null);
    setEmptyWarning(false);
    playArcadeClick(!listening);

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    if (greetingPlaying) {
      startListening();
      return;
    }

    const greetKey = `${voice}:${appLang}`;
    if (greetedKeyRef.current !== greetKey) {
      greetedKeyRef.current = greetKey;
      setGreetingPlaying(true);
      void playWelcomeGreeting(appLang, {
        voice,
        onStart: () => setGreetingPlaying(true),
        onEnd: (res) => {
          setGreetingPlaying(false);
          if (res === 'ended' || res === 'error') {
            startListening();
          }
        },
        onError: (msg) => setMicError(msg),
      });
      return;
    }

    startListening();
  }

  function adjustLineQty(
    itemId: string,
    delta: number,
    fromEl?: HTMLElement | null
  ) {
    const targetItem = lines.find((l) => l.item.id === itemId)?.item;
    if (delta > 0 && targetItem) {
      launchFlyToBasket({
        itemId: targetItem.id,
        category: targetItem.category,
        label: getGroceryLabel(targetItem, appLang),
        quantity: 1,
        fromRect: fromEl?.getBoundingClientRect() ?? null,
        target: 'senior',
      });
    }
    setLines((prev) =>
      prev
        .map((l) => {
          if (l.item.id !== itemId) return l;
          const next = l.quantity + delta;
          return { ...l, quantity: next, lineTotal: Number((l.item.priceEur * next).toFixed(2)) };
        })
        .filter((l) => l.quantity > 0)
    );
  }

  function quickAddItem(itemId: string, fromEl?: HTMLElement | null) {
    const found = GROCERY_ITEMS.find((g) => g.id === itemId);
    if (!found) return;
    setEmptyWarning(false);
    launchFlyToBasket({
      itemId: found.id,
      category: found.category,
      label: getGroceryLabel(found, appLang),
      quantity: 1,
      fromRect: fromEl?.getBoundingClientRect() ?? null,
      target: 'senior',
    });
    setLines((prev) => {
      const existing = prev.find((l) => l.item.id === itemId);
      if (existing) {
        const nextQty = existing.quantity + 1;
        return prev.map((l) =>
          l.item.id === itemId
            ? { ...l, quantity: nextQty, lineTotal: Number((found.priceEur * nextQty).toFixed(2)) }
            : l
        );
      }
      return [...prev, { item: found, quantity: 1, lineTotal: found.priceEur }];
    });
  }

  function requireAddress(): string | null {
    const addr = deliveryAddress.trim();
    if (!addr) {
      setEditingAddress(true);
      speak(w.seniorAddressPrompt, 'other');
      window.setTimeout(
        () => addressSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        100
      );
      return null;
    }
    return addr;
  }

  function handleConfirmOrder() {
    if (lines.length === 0) {
      if (transcript.trim()) {
        const parsed = parseSeniorGroceryOrder(transcript);
        if (parsed.matched.length > 0) {
          setLines(parsed.matched);
          const addr = requireAddress();
          if (!addr) return;
          const created = onConfirmGroceryOrder(parsed.matched, addr);
          speak(buildOrderConfirmedSpeech(appLang, created.total));
          return;
        }
      }
      setEmptyWarning(true);
      speak(c.emptyWarning);
      return;
    }
    const addr = requireAddress();
    if (!addr) return;
    const created = onConfirmGroceryOrder(lines, addr);
    speak(buildOrderConfirmedSpeech(appLang, created.total));
  }

  function handleBookRide(dest: string) {
    const addr = requireAddress();
    if (!addr) return;
    const ride = onBookMedicalRide(dest, addr);
    setShowRidePicker(false);
    setCustomRideDest('');
    speak(buildRideConfirmedSpeech(appLang, ride.dropoff, ride.driverName, ride.etaMin));
  }

  function handleTriggerHelp() {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setHelpTriggeredAt(now);
    speak(buildHelpSpeech(appLang));
  }

  const quickItems = QUICK_ADD_IDS.map((id) => GROCERY_ITEMS.find((g) => g.id === id)).filter(
    (g): g is NonNullable<typeof g> => Boolean(g)
  );

  // Help / Emergency panel
  if (helpTriggeredAt) {
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6">
        <div className="rounded-3xl bg-[#1C0B0D] border-2 border-red-400 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-10 h-10 text-red-400 shrink-0 mt-1" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                {c.helpTitle}
              </h1>
              <p className="text-lg text-red-100 mt-2 leading-relaxed">{c.helpSub}</p>
            </div>
          </div>

          <div className="border-t border-red-400/30 pt-4 space-y-2 text-lg text-white">
            <p>
              <span className="text-red-200">{c.helpSentTime}: </span>
              <strong className="font-mono-num">{helpTriggeredAt}</strong>
            </p>
            <p className="break-words">
              <span className="text-red-200">{c.helpLocation}: </span>
              <strong>{deliveryAddress || w.seniorAddressEmpty}</strong>
            </p>
          </div>

          {emergencyContact.phone && !editingContact ? (
            <div className="space-y-3 pt-2">
              <a
                href={`tel:${emergencyContact.phone.replace(/\s+/g, '')}`}
                className="w-full min-h-[72px] px-6 py-4 rounded-2xl bg-[#F2CF5E] hover:bg-[#F7DC80] text-[#050507] text-xl font-bold flex items-center justify-center gap-3 text-center leading-snug"
              >
                <PhoneCall className="w-7 h-7 shrink-0" />
                <span>
                  {c.helpCallFamily}: {emergencyContact.name || emergencyContact.phone}
                </span>
              </a>
              <button
                type="button"
                onClick={() => setEditingContact(true)}
                className="text-base text-red-200 underline cursor-pointer"
              >
                {c.helpEditContact}
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!contactPhone.trim()) return;
                onSaveEmergencyContact({
                  name: contactName.trim() || 'Family',
                  phone: contactPhone.trim(),
                  relation: 'Family',
                });
                setEditingContact(false);
              }}
              className="space-y-3 pt-2"
            >
              <p className="text-base text-red-100">{c.helpNoContact}</p>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder={c.helpNamePlaceholder}
                className="w-full min-h-[56px] rounded-xl bg-[#0B0506] border-2 border-red-300/40 px-4 text-lg text-white placeholder:text-red-200/50 outline-none"
              />
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder={c.helpPhonePlaceholder}
                className="w-full min-h-[56px] rounded-xl bg-[#0B0506] border-2 border-red-300/40 px-4 text-lg text-white placeholder:text-red-200/50 outline-none"
              />
              <button
                type="submit"
                className="w-full min-h-[60px] rounded-xl bg-[#F2CF5E] text-[#050507] text-lg font-bold cursor-pointer"
              >
                {c.helpSaveContact}
              </button>
            </form>
          )}

          <a
            href="tel:112"
            className="w-full min-h-[72px] px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-xl font-bold flex items-center justify-center gap-3 text-center leading-snug"
          >
            <Phone className="w-7 h-7 shrink-0" />
            <span>{c.helpCall112}</span>
          </a>

          <p className="text-sm text-red-200/90 leading-relaxed">{c.helpCommunityNote}</p>

          <button
            type="button"
            onClick={() => setHelpTriggeredAt(null)}
            className="w-full min-h-[60px] rounded-2xl bg-[#16161C] border-2 border-white/30 text-white text-lg font-bold cursor-pointer"
          >
            {c.helpClose}
          </button>
        </div>
      </section>
    );
  }

  // Active Senior Grocery Order card
  if (activeOrder && activeOrder.prioritySenior) {
    const steps: OrderStatus[] = ['confirmed', 'preparing', 'picked_up', 'arriving'];
    const idx = steps.indexOf(activeOrder.status);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6 pb-16">
        <div className="rounded-3xl bg-[#0C1716] border-2 border-[#2DD4BF] p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-11 h-11 text-[#2DD4BF] shrink-0 mt-0.5" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                {c.orderConfirmedTitle}
              </h1>
              <p className="text-lg text-[#CCFBF1] mt-1.5 leading-relaxed">{c.orderConfirmedSub}</p>
            </div>
          </div>

          <div className="space-y-3 border-y border-[#2DD4BF]/25 py-5">
            {steps.map((st, i) => {
              const done = i <= idx;
              const current = i === idx;
              return (
                <div key={st} className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-bold shrink-0 ${
                      done ? 'bg-[#2DD4BF] text-[#05100F]' : 'bg-[#1D2B29] text-[#8FA8A4]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`text-lg sm:text-xl leading-snug ${
                      current ? 'text-[#5EEAD4] font-bold' : done ? 'text-white' : 'text-[#8FA8A4]'
                    }`}
                  >
                    {c.orderSteps[st]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 text-lg text-white">
            <p className="flex justify-between gap-3">
              <span className="text-[#CCFBF1]">{c.rideDriverLabel}:</span>
              <strong>{activeOrder.courierName}</strong>
            </p>
            <p className="flex justify-between gap-3">
              <span className="text-[#CCFBF1]">{c.totalLabel}:</span>
              <strong className="text-2xl font-mono-num text-[#F2CF5E]">
                {formatMoney(activeOrder.total, '€')}
              </strong>
            </p>
          </div>

          <LiveInterpreter lang={appLang} variant="compact" context="courier" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {idx < steps.length - 1 ? (
              <button
                type="button"
                onClick={onAdvanceOrder}
                className="min-h-[64px] px-5 rounded-2xl bg-[#2DD4BF] text-[#05100F] text-lg font-bold cursor-pointer"
              >
                {c.orderNextStage}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                onFinishOrder();
                setLines([]);
                setTranscript('');
              }}
              className="min-h-[64px] px-5 rounded-2xl bg-[#F2CF5E] text-[#050507] text-lg font-bold cursor-pointer"
            >
              {c.orderNewList}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Active Senior Medical Ride card
  if (activeRide && activeRide.prioritySenior) {
    const steps: RideStatus[] = ['assigned', 'arriving', 'ontrip', 'completed'];
    const idx = steps.indexOf(activeRide.status);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-6 py-6 space-y-6 pb-16">
        <div className="rounded-3xl bg-[#0F1016] border-2 border-[#F2CF5E] p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <Car className="w-11 h-11 text-[#F2CF5E] shrink-0 mt-0.5" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                {c.rideConfirmedTitle}
              </h1>
              <p className="text-lg text-[#F3DF99] mt-1 leading-snug break-words">
                {activeRide.dropoff}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-lg sm:text-xl text-white border-y border-white/15 py-5">
            <p className="flex flex-wrap justify-between gap-2">
              <span className="text-[#D6D2C9]">{c.rideDriverLabel}:</span>
              <strong>{activeRide.driverName}</strong>
            </p>
            <p className="flex flex-wrap justify-between gap-2">
              <span className="text-[#D6D2C9]">{c.rideVehicleLabel}:</span>
              <strong>{activeRide.vehicleModel}</strong>
            </p>
            <p className="flex flex-wrap justify-between gap-2">
              <span className="text-[#D6D2C9]">{c.ridePlateLabel}:</span>
              <strong className="font-mono-num text-[#F2CF5E] text-2xl">{activeRide.plate}</strong>
            </p>
          </div>

          <div className="space-y-3">
            {steps.map((st, i) => {
              const done = i <= idx;
              const current = i === idx;
              return (
                <div key={st} className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-bold shrink-0 ${
                      done ? 'bg-[#2DD4BF] text-[#05100F]' : 'bg-[#22222B] text-[#8A847E]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`text-lg sm:text-xl leading-snug ${
                      current ? 'text-[#5EEAD4] font-bold' : done ? 'text-white' : 'text-[#8A847E]'
                    }`}
                  >
                    {c.rideSteps[st]}
                  </span>
                </div>
              );
            })}
          </div>

          <LiveInterpreter lang={appLang} variant="compact" context="driver" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {activeRide.status === 'completed' ? (
              <button
                type="button"
                onClick={() => onFinishRide(5)}
                className="sm:col-span-2 min-h-[64px] rounded-2xl bg-[#F2CF5E] text-[#050507] text-xl font-bold cursor-pointer"
              >
                {c.rideDone}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onAdvanceRide}
                  className="min-h-[64px] rounded-2xl bg-[#2DD4BF] text-[#05100F] text-lg font-bold cursor-pointer"
                >
                  {c.rideNextStage}
                </button>
                <button
                  type="button"
                  onClick={onCancelRide}
                  className="min-h-[64px] rounded-2xl bg-[#1A1A22] border-2 border-white/25 text-white text-lg font-bold cursor-pointer"
                >
                  {c.rideCancel}
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-7 pb-28">
      {/* Header & Oversized Golden 10-Language Dropdown */}
      <div className="space-y-4">
        <p className="text-sm sm:text-base font-bold text-[#2DD4BF] tracking-wide leading-snug">
          {c.kicker}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
          {c.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#E7E3DA] leading-relaxed">{c.subtitle}</p>

        <div className="space-y-1.5 pt-1">
          <p className="text-sm sm:text-base font-bold text-[#F2CF5E]">{c.languageHeading}</p>
          <LanguageDropdown
            lang={appLang}
            onSelectLang={onSelectLang}
            variant="senior"
            ariaLabel={c.languageHeading}
          />
        </div>
      </div>

      {/* Prominent Live Two-Way Voice Translator Launcher */}
      <div ref={interpreterRef} className="space-y-4">
        {!showInterpreter ? (
          <button
            type="button"
            onClick={() => setShowInterpreter(true)}
            className="w-full min-h-[76px] px-5 py-4 rounded-2xl bg-[#0C2120] hover:bg-[#112E2C] border-2 border-[#2DD4BF] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer shadow-lg shadow-[#14B89A]/15"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-xl bg-[#2DD4BF]/18 border border-[#2DD4BF]/60 flex items-center justify-center shrink-0 mt-0.5">
                <Languages className="w-6 h-6 text-[#5EEAD4]" />
              </span>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-extrabold text-white leading-snug break-words">
                  {c.btnInterpreter}
                </p>
                <p className="text-sm sm:text-base text-[#CCFBF1] mt-0.5 leading-snug break-words">
                  {c.btnInterpreterSub}
                </p>
              </div>
            </div>
          </button>
        ) : (
          <LiveInterpreter
            lang={appLang}
            variant="senior"
            context="doctor"
            onClose={() => setShowInterpreter(false)}
          />
        )}
      </div>

      {/* Address bar */}
      <div
        ref={addressSectionRef}
        className="rounded-2xl bg-[#111116] border-2 border-[#2A2832] p-4 sm:p-5 scroll-mt-24"
      >
        <p className="text-sm sm:text-base text-[#D6D2C9] flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#2DD4BF] shrink-0" />
          <span>{c.addressLabel}</span>
        </p>
        {editingAddress ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (addressDraft.trim()) onUpdateAddress(addressDraft.trim());
              setEditingAddress(false);
            }}
            className="mt-3 space-y-2.5"
          >
            <input
              type="text"
              dir={langMeta.dir}
              value={addressDraft}
              onChange={(e) => setAddressDraft(e.target.value)}
              placeholder={w.addressPlaceholder}
              className="w-full min-h-[56px] rounded-xl bg-[#060608] border-2 border-[#F2CF5E]/60 px-4 text-lg text-white placeholder:text-[#8A847E] outline-none"
            />
            {detectedPlz && (
              <p className="text-base text-[#2DD4BF]">
                {detectedPlz.state} · PLZ {detectedPlz.plz}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="min-h-[52px] px-6 rounded-xl bg-[#F2CF5E] text-[#050507] text-lg font-bold cursor-pointer"
              >
                {c.saveAddress}
              </button>
              <button
                type="button"
                onClick={toggleAddressVoice}
                aria-pressed={addrListening}
                className={`min-h-[52px] px-4 rounded-xl border-2 text-base font-bold inline-flex items-center gap-2 cursor-pointer ${
                  addrListening
                    ? 'bg-[#2DD4BF] border-[#5EEAD4] text-[#041210] animate-voice-pulse'
                    : 'bg-[#17171F] border-[#F2CF5E]/55 text-[#F2CF5E]'
                }`}
              >
                {addrListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>{addrListening ? w.voiceAddressStop : w.voiceAddressStart}</span>
              </button>
              <button
                type="button"
                disabled={gpsLoading}
                onClick={() => {
                  onRequestGps();
                  setEditingAddress(false);
                }}
                className="min-h-[52px] px-4 rounded-xl bg-[#102624] border-2 border-[#2DD4BF]/60 text-[#CCFBF1] text-base font-bold inline-flex items-center gap-2 disabled:opacity-55 cursor-pointer"
              >
                {gpsLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LocateFixed className="w-5 h-5" />
                )}
                <span>{gpsLoading ? w.gpsLocating : w.useGps}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-2 space-y-3">
            <p
              className={`text-xl font-bold break-words leading-snug ${
                deliveryAddress ? 'text-white' : 'text-amber-200/80 font-medium'
              }`}
            >
              {deliveryAddress || w.seniorAddressEmpty}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setEditingAddress(true)}
                className="min-h-[48px] px-4 rounded-xl border-2 border-[#F2CF5E]/60 text-base font-bold text-[#F2CF5E] cursor-pointer"
              >
                {deliveryAddress ? c.changeAddress : w.saveAddressBtn}
              </button>
              <button
                type="button"
                onClick={toggleAddressVoice}
                aria-pressed={addrListening}
                className={`min-h-[48px] px-4 rounded-xl border-2 text-base font-bold inline-flex items-center gap-2 cursor-pointer ${
                  addrListening
                    ? 'bg-[#2DD4BF] border-[#5EEAD4] text-[#041210] animate-voice-pulse'
                    : 'bg-[#17171F] border-[#383444] text-[#F5F2EB]'
                }`}
              >
                {addrListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>{addrListening ? w.voiceAddressStop : w.voiceAddressStart}</span>
              </button>
              <button
                type="button"
                disabled={gpsLoading}
                onClick={onRequestGps}
                className="min-h-[48px] px-4 rounded-xl bg-[#102624] border-2 border-[#2DD4BF]/60 text-[#CCFBF1] text-base font-bold inline-flex items-center gap-2 disabled:opacity-55 cursor-pointer"
              >
                {gpsLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LocateFixed className="w-5 h-5" />
                )}
                <span>{gpsLoading ? w.gpsLocating : w.useGps}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Centerpiece Giant 3D Golden-Yellow Pinball / Arcade Push-Button */}
      <div className="rounded-3xl bg-[#0E0E13] border-2 border-[#D4AF37]/45 p-6 sm:p-9 flex flex-col items-center text-center space-y-6">
        <VoiceToggle
          size="md"
          onChange={(next) => {
            setMicError(null);
            if (listening) {
              recognitionRef.current?.stop();
              setListening(false);
            }
            stopVoice();
            greetedKeyRef.current = `${next}:${appLang}`;
            setGreetingPlaying(true);
            void playWelcomeGreeting(appLang, {
              voice: next,
              onStart: () => setGreetingPlaying(true),
              onEnd: () => setGreetingPlaying(false),
              onError: (msg) => setMicError(msg),
            });
          }}
        />
        <div className="relative flex items-center justify-center py-2">
          <span
            aria-hidden="true"
            className="arcade-aura absolute -inset-6 rounded-full pointer-events-none"
          />
          <div className="arcade-housing relative w-64 h-64 sm:w-72 sm:h-72 rounded-full flex items-center justify-center p-4 pb-6">
            <button
              ref={arcadeBtnRef}
              type="button"
              onClick={toggleArcadeButton}
              aria-pressed={listening}
              aria-label={listening ? c.micListening : c.micIdle}
              className={`arcade-dome w-full h-full rounded-full flex flex-col items-center justify-center gap-2.5 px-5 cursor-pointer select-none ${
                listening ? 'arcade-dome-listening text-[#031210]' : 'text-[#231400]'
              }`}
            >
              {thinking ? (
                <Loader2 className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 animate-spin shrink-0" strokeWidth={2.5} />
              ) : listening ? (
                <MicOff className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 shrink-0" strokeWidth={2.5} />
              ) : greetingPlaying ? (
                <Volume2 className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 animate-pulse shrink-0" strokeWidth={2.5} />
              ) : (
                <Mic className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 shrink-0" strokeWidth={2.5} />
              )}
              <span className="relative z-10 text-base sm:text-xl font-black leading-tight tracking-wide uppercase drop-shadow-sm">
                {thinking ? c.micThinking : listening ? c.micListening : c.micIdle}
              </span>
            </button>
          </div>
        </div>

        <p className="text-lg sm:text-2xl font-extrabold tracking-wide text-[#F7DC80] max-w-md leading-snug uppercase">
          {w.dekiSpeaksLine}
        </p>

        {micError && (
          <p className="w-full rounded-2xl bg-amber-500/15 border-2 border-amber-400/50 px-4 py-3 text-base text-amber-100 leading-relaxed">
            {micError}
          </p>
        )}

        {/* Warm Deki Companion Reply ("mali razgovor") */}
        {dekiReply && (
          <div className="w-full rounded-2xl border-2 border-[#F2CF5E] bg-[#17140B] p-4 sm:p-5 text-left space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-2 text-base font-extrabold text-[#F2CF5E]">
                <MessageCircleHeart className="w-5 h-5 shrink-0" />
                <span>{c.dekiReplyTitle}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  if (speakingTag === 'reply') stopVoice();
                  else speak(dekiReply.text, 'reply');
                }}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[#26200E] border border-[#F2CF5E]/60 text-[#FFF2BD] text-sm font-bold cursor-pointer"
              >
                {speakingTag === 'reply' ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>{speakingTag === 'reply' ? c.stopVoice : c.readAloud}</span>
              </button>
            </div>
            <p className="text-lg sm:text-xl font-medium text-white leading-relaxed break-words">
              {dekiReply.text}
            </p>
            <DekiGoogleCard
              query={dekiReply.googleSearchQuery}
              sources={dekiReply.sources}
              lang={appLang}
              large
            />
          </div>
        )}

        {/* Large Text Input Fallback */}
        <div className="w-full pt-4 border-t border-[#24222A] text-left space-y-3">
          <label htmlFor="senior-order-text" className="block text-lg font-bold text-white">
            {c.orType}
          </label>
          <textarea
            id="senior-order-text"
            dir={langMeta.dir}
            rows={3}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={c.inputPlaceholder}
            className="w-full rounded-2xl bg-[#060608] border-2 border-[#34313E] focus:border-[#F2CF5E] p-4 text-lg sm:text-xl text-white placeholder:text-[#8A847E] outline-none leading-relaxed"
          />
          <button
            type="button"
            disabled={thinking}
            onClick={(e) =>
              void processInput(transcript, {
                autoSpeak: true,
                mode: 'merge',
                fromRect: e.currentTarget.getBoundingClientRect(),
              })
            }
            className="w-full min-h-[60px] rounded-2xl bg-[#1A1A23] hover:bg-[#242430] border-2 border-[#F2CF5E] text-[#F2CF5E] text-lg sm:text-xl font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {thinking ? c.micThinking : c.calculateBtn}
          </button>

          {/* One-tap Examples in selected language */}
          <div className="pt-2 space-y-2">
            <p className="text-base text-[#D6D2C9]">{c.examplesLabel}</p>
            <div className="flex flex-col gap-2">
              {c.examples.map((ex) => (
                <button
                  key={ex.text}
                  type="button"
                  onClick={(e) => {
                    setTranscript(ex.text);
                    void processInput(ex.text, {
                      autoSpeak: true,
                      mode: 'replace',
                      fromRect: e.currentTarget.getBoundingClientRect(),
                      forceChat: ex.kind === 'chat',
                    });
                  }}
                  className="w-full text-left min-h-[54px] px-4 py-3 rounded-xl bg-[#14141B] hover:bg-[#1E1E28] border border-[#2E2C36] text-base sm:text-lg text-[#F5F2EB] leading-snug flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span dir={langMeta.dir} className="break-words">
                    “{ex.text}”
                  </span>
                  {ex.kind === 'chat' ? (
                    <MessageCircleHeart className="w-5 h-5 text-[#F2CF5E] shrink-0" />
                  ) : (
                    <ShoppingBag className="w-5 h-5 text-[#2DD4BF] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Medication Reminder ("PODSETNIK ZA LEKOVE") */}
      <div ref={medReminderRef} className="scroll-mt-24">
        <MedicationReminderCard lang={appLang} />
      </div>

      {/* Quick-add everyday staples (with icons & fly-into-basket) */}
      <div className="space-y-3">
        <p className="text-lg font-bold text-white">{c.quickAddLabel}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {quickItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => quickAddItem(item.id, e.currentTarget)}
              className="min-h-[96px] p-3 rounded-2xl bg-[#111116] hover:bg-[#1B1B24] border-2 border-[#2A2832] hover:border-[#F2CF5E]/70 text-left flex flex-col justify-between gap-2 transition-transform active:scale-[0.97] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-1.5">
                <GroceryIcon itemId={item.id} category={item.category} size="sm" />
                <span className="text-base font-mono-num font-bold text-[#F2CF5E] shrink-0">
                  {formatMoney(item.priceEur, '€')}
                </span>
              </div>
              <span className="text-sm sm:text-base font-bold text-white leading-snug break-words">
                + {getGroceryLabel(item, appLang)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Deki Smart Price Calculator Receipt */}
      {(lines.length > 0 || unmatched.length > 0 || emptyWarning) && (
        <div
          ref={receiptRef}
          className="rounded-3xl bg-[#101015] border-2 border-[#F2CF5E]/75 p-5 sm:p-7 space-y-5 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2A2832]">
            <div className="flex items-center gap-3">
              <span
                data-basket-target="senior"
                className="w-12 h-12 rounded-2xl bg-[#F2CF5E]/15 border-2 border-[#F2CF5E] flex items-center justify-center shrink-0"
              >
                <ShoppingBag className="w-6 h-6 text-[#F2CF5E]" />
              </span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F2CF5E]">{c.receiptTitle}</h2>
                <p className="text-base text-[#E7E3DA] font-mono-num mt-0.5">
                  {totalCount} {c.receiptItems}
                </p>
              </div>
            </div>
            {lines.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (speakingTag === 'receipt') {
                      stopVoice();
                    } else {
                      speak(buildReceiptSpeech(appLang, lines, totalEur), 'receipt');
                    }
                  }}
                  className="inline-flex items-center gap-2 min-h-[52px] px-4 rounded-xl bg-[#102624] border-2 border-[#2DD4BF] text-[#CCFBF1] text-base font-bold cursor-pointer"
                >
                  {speakingTag === 'receipt' ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                  <span>{speakingTag === 'receipt' ? c.stopVoice : c.readAloud}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    setLines([]);
                    setUnmatched([]);
                  }}
                  aria-label="Clear basket"
                  className="w-12 h-12 rounded-xl border-2 border-[#2E2C36] text-rose-300 hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {emptyWarning && lines.length === 0 && (
            <p className="text-lg text-amber-200 leading-relaxed">{c.emptyWarning}</p>
          )}

          {lines.length > 0 && (
            <div className="divide-y divide-[#24222A]">
              {lines.map((line) => (
                <div key={line.item.id} className="py-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <GroceryIcon
                        itemId={line.item.id}
                        category={line.item.category}
                        size="md"
                        className="mt-0.5"
                      />
                      <div className="min-w-0">
                        <p className="text-xl font-bold text-white leading-snug break-words">
                          {getGroceryLabel(line.item, appLang)}
                        </p>
                        <p className="text-base text-[#D6D2C9] font-mono-num mt-0.5">
                          {line.quantity} × {formatMoney(line.item.priceEur, '€')} ({line.item.unit})
                        </p>
                      </div>
                    </div>
                    <p className="text-2xl font-bold font-mono-num text-[#F2CF5E] shrink-0">
                      {formatMoney(line.lineTotal, '€')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-xl bg-[#070709] border-2 border-[#34313E]">
                      <button
                        type="button"
                        onClick={() => adjustLineQty(line.item.id, -1)}
                        aria-label="Decrease"
                        className="w-12 h-12 flex items-center justify-center text-white cursor-pointer"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span className="w-10 text-center text-xl font-bold font-mono-num text-white">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => adjustLineQty(line.item.id, 1, e.currentTarget)}
                        aria-label="Increase"
                        className="w-12 h-12 flex items-center justify-center text-white cursor-pointer"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => adjustLineQty(line.item.id, -line.quantity)}
                      aria-label="Remove"
                      className="min-h-[48px] px-3 rounded-xl text-rose-300 hover:bg-rose-500/10 inline-flex items-center gap-1.5 text-base font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {unmatched.length > 0 && (
            <p className="text-base text-amber-200 leading-relaxed pt-2">
              {c.unmatchedLabel} <strong>{unmatched.join(', ')}</strong>
            </p>
          )}

          {lines.length > 0 && (
            <div className="border-t-2 border-[#2A2832] pt-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-lg text-[#2DD4BF]">
                <span className="leading-snug">{c.deliveryFree}</span>
                <span className="font-mono-num font-bold shrink-0">€0.00</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-2">
                <span className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {c.totalLabel}
                </span>
                <span
                  data-basket-total="senior"
                  className="text-3xl sm:text-4xl font-extrabold font-mono-num text-[#F2CF5E] shrink-0"
                >
                  {formatMoney(totalEur, '€')}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ride Destination Picker */}
      {showRidePicker && (
        <div
          ref={ridePickerRef}
          className="rounded-3xl bg-[#0C1918] border-2 border-[#2DD4BF] p-5 sm:p-6 space-y-3.5 scroll-mt-24"
        >
          <h3 className="text-2xl font-bold text-white leading-snug">{c.ridePickerTitle}</h3>
          <button
            type="button"
            onClick={() =>
              handleBookRide(areaName ? `${c.rideDoctor} (${areaName})` : c.rideDoctor)
            }
            className="w-full min-h-[64px] px-5 rounded-2xl bg-[#2DD4BF] text-[#05100F] text-lg sm:text-xl font-bold cursor-pointer"
          >
            1. {c.rideDoctor}
          </button>
          <button
            type="button"
            onClick={() =>
              handleBookRide(areaName ? `${c.ridePharmacy} (${areaName})` : c.ridePharmacy)
            }
            className="w-full min-h-[64px] px-5 rounded-2xl bg-[#F2CF5E] text-[#050507] text-lg sm:text-xl font-bold cursor-pointer"
          >
            2. {c.ridePharmacy}
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customRideDest.trim()) handleBookRide(customRideDest.trim());
            }}
            className="space-y-2.5 pt-2"
          >
            <input
              type="text"
              value={customRideDest}
              onChange={(e) => setCustomRideDest(e.target.value)}
              placeholder={c.rideCustomPlaceholder}
              className="w-full min-h-[56px] rounded-xl bg-[#060C0B] border-2 border-[#2DD4BF]/50 px-4 text-lg text-white placeholder:text-[#8FA8A4] outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="submit"
                disabled={!customRideDest.trim()}
                className="min-h-[56px] rounded-xl bg-white text-[#050507] text-lg font-bold disabled:opacity-45 cursor-pointer"
              >
                {c.rideBookCustom}
              </button>
              <button
                type="button"
                onClick={() => setShowRidePicker(false)}
                className="min-h-[56px] rounded-xl border-2 border-white/30 text-white text-lg font-bold cursor-pointer"
              >
                {c.rideClose}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3 Giant One-Tap Action Buttons */}
      <div className="space-y-3.5 pt-1">
        <button
          type="button"
          onClick={handleConfirmOrder}
          className="w-full min-h-[82px] px-6 py-4 rounded-2xl bg-[#2DD4BF] hover:bg-[#5EEAD4] text-[#041210] text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-3.5 text-center leading-snug shadow-xl shadow-[#14B89A]/25 transition-transform active:scale-[0.98] cursor-pointer"
        >
          <ShoppingBag className="w-7 h-7 shrink-0" strokeWidth={2.4} />
          <span>
            1. {c.btnOrder}
            {lines.length > 0 ? ` · ${formatMoney(totalEur, '€')}` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowRidePicker((v) => !v);
            window.setTimeout(
              () => ridePickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
              100
            );
          }}
          className="w-full min-h-[82px] px-6 py-4 rounded-2xl bg-[#F2CF5E] hover:bg-[#F7DC80] text-[#050507] text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-3.5 text-center leading-snug shadow-xl shadow-[#D4AF37]/25 transition-transform active:scale-[0.98] cursor-pointer"
        >
          <Car className="w-7 h-7 shrink-0" strokeWidth={2.4} />
          <span>2. {c.btnRide}</span>
        </button>

        <button
          type="button"
          onClick={handleTriggerHelp}
          className="w-full min-h-[82px] px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-500 border-2 border-red-300/60 text-white text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-3.5 text-center leading-snug shadow-xl shadow-red-900/35 transition-transform active:scale-[0.98] cursor-pointer"
        >
          <Phone className="w-7 h-7 shrink-0" strokeWidth={2.4} />
          <span>3. {c.btnHelp}</span>
        </button>
      </div>

      {/* Floating Senior Basket Target (always on-screen so flying items visibly land inside) */}
      <button
        type="button"
        dir="ltr"
        data-basket-target="senior"
        onClick={() => {
          if (receiptRef.current) {
            receiptRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
          }
        }}
        aria-label={`${c.basketLabel}: ${totalCount} · ${formatMoney(totalEur, '€')}`}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 min-h-[58px] px-4 rounded-2xl bg-[#101016]/95 border-2 border-[#F2CF5E] shadow-2xl shadow-black/85 text-white cursor-pointer"
      >
        <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[#F2CF5E] text-[#050507] shrink-0">
          <ShoppingBag className="w-5 h-5" strokeWidth={2.4} />
          <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1 rounded-full bg-[#14B89A] text-[#041210] text-xs font-extrabold font-mono-num flex items-center justify-center border-2 border-[#101016]">
            {totalCount}
          </span>
        </span>
        <span className="text-left leading-tight">
          <span className="block text-[11px] font-bold text-[#F2CF5E] uppercase tracking-wide">
            {c.basketLabel}
          </span>
          <span
            data-basket-total="senior"
            className="block text-base sm:text-lg font-extrabold font-mono-num text-white"
          >
            {formatMoney(totalEur, '€')}
          </span>
        </span>
      </button>
    </section>
  );
}
