import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Loader2, MessageSquare, Send, Volume2, VolumeX, X } from 'lucide-react';
import type { TranslationStrings } from '../data/i18n';
import { RESTAURANTS } from '../data/restaurants';
import { extractCityName } from '../data/worldwide';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type {
  AppMode,
  CityConfig,
  DekiAction,
  DekiMessage,
  FoodCategory,
  LangCode,
  PartnerRole,
  VehicleTierId,
} from '../types/app';
import { playWelcomeGreeting, speakInLang, stopSpeech } from '../utils/speech';
import { VoiceToggle, useDekiVoice } from './VoiceToggle';

interface DekiAssistantProps {
  city: CityConfig | null;
  savedAddress: string;
  lang: LangCode;
  mode: AppMode;
  pickup: string;
  dropoff: string;
  onExecuteAction: (action: DekiAction) => void;
  t: TranslationStrings;
}

const VALID_TIERS: VehicleTierId[] = ['go', 'comfort', 'xl', 'vip'];
const VALID_CATEGORIES: FoodCategory[] = ['all', 'balkan', 'pizza', 'sushi', 'market', 'coffee'];
const VALID_ROLES: PartnerRole[] = ['driver', 'fleet', 'restaurant'];

export function DekiAssistant({
  city,
  savedAddress,
  lang,
  mode,
  pickup,
  dropoff,
  onExecuteAction,
  t,
}: DekiAssistantProps) {
  const [voice] = useDekiVoice();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<DekiMessage[]>([]);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  function closePanel() {
    setOpen(false);
    setSpeakingMsgId(null);
    stopSpeech();
  }

  function togglePanel() {
    if (open) {
      closePanel();
      return;
    }
    setVoiceNotice(null);
    setOpen(true);
    void playWelcomeGreeting({ voice });
  }

  function toggleSpeakMessage(id: string, text: string) {
    setVoiceNotice(null);
    if (speakingMsgId === id) {
      stopSpeech();
      setSpeakingMsgId(null);
      return;
    }
    speakInLang(text, lang, {
      voice,
      onStart: () => setSpeakingMsgId(id),
      onEnd: () => setSpeakingMsgId((curr) => (curr === id ? null : curr)),
      onError: (msg) => setVoiceNotice(msg),
    });
  }

  const w = WORLDWIDE_TEXT[lang];
  const station =
    city?.landmarks.find((l) => l.id === city.stationLandmarkId)?.name ??
    city?.landmarks[1]?.name ??
    w.neutralDestinationSample;
  const locLabel =
    city?.name || extractCityName(savedAddress) || savedAddress || w.worldwideShort;

  const starterPrompts = [
    t.dekiPromptRide.replace('{station}', station),
    t.dekiPromptFood,
    t.dekiPromptPartner,
  ];

  async function sendPrompt(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    const userMsg: DekiMessage = { id: `du-${Date.now()}`, sender: 'user', text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const restaurantsSummary = RESTAURANTS.map(
        (r) =>
          `${r.id} | ${r.name} | category=${r.category} | rating=${r.rating} | eta=${r.etaRange} | dishes=${r.items
            .map((i) => i.name)
            .join(', ')}`
      );

      const res = await fetch('/api/deki', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
          lang,
          voice,
          cityName: savedAddress || city?.label || '',
          mode,
          pickup,
          dropoff,
          landmarks: city ? city.landmarks.map((l) => l.name) : [],
          restaurants: restaurantsSummary,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as Record<string, string>;

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `de-${Date.now()}`,
            sender: 'assistant',
            text: data.error || 'Deki could not respond right now. Please try again.',
            error: true,
          },
        ]);
        return;
      }

      let action: DekiAction | undefined;
      if (data.actionType && data.actionType !== 'NONE') {
        const type = data.actionType as DekiAction['type'];
        const label = data.actionLabel || data.dropoff || t.dekiDone;
        action = {
          type,
          label,
          pickup: data.pickup || undefined,
          dropoff: data.dropoff || undefined,
          tier: VALID_TIERS.includes(data.tier as VehicleTierId)
            ? (data.tier as VehicleTierId)
            : undefined,
          restaurantId: data.restaurantId || undefined,
          category: VALID_CATEGORIES.includes(data.category as FoodCategory)
            ? (data.category as FoodCategory)
            : undefined,
          query: data.query || undefined,
          mode: data.mode === 'ride' || data.mode === 'express' ? data.mode : undefined,
          partnerRole: VALID_ROLES.includes(data.partnerRole as PartnerRole)
            ? (data.partnerRole as PartnerRole)
            : undefined,
        };
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `da-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          action,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `de-${Date.now()}`,
          sender: 'assistant',
          text: 'Network error connecting to Deki AI Asistent. Please retry.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleActionClick(msgId: string, action: DekiAction) {
    onExecuteAction(action);
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, executed: true } : m)));
    if (window.innerWidth < 640) {
      closePanel();
    }
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label={t.dekiTitle}
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:w-[385px] max-w-[calc(100vw-2rem)] max-h-[min(540px,calc(100vh-7rem))] z-50 rounded-2xl bg-[#0D0D11] border border-[#D4AF37]/35 shadow-2xl shadow-black/80 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#111116] border-b border-[#222028] px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full gold-surface flex items-center justify-center shrink-0">
                  <span className="font-display text-lg font-bold text-[#070709] leading-none">D</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F2EB] truncate">{t.dekiTitle}</h3>
                  <p className="text-[11px] text-[#A8A29E] truncate">
                    {t.dekiSub} · {locLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close Deki AI Asistent"
                className="w-9 h-9 rounded-lg hover:bg-[#1B1B23] flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-start">
              <VoiceToggle
                size="sm"
                onChange={(next) => {
                  setVoiceNotice(null);
                  setSpeakingMsgId(null);
                  void playWelcomeGreeting({ voice: next });
                }}
              />
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            <div className="rounded-xl bg-[#14141A] border border-[#24222A] px-3.5 py-2.5 text-[13px] text-[#E7E3DA] leading-relaxed flex items-start justify-between gap-2">
              <p className="min-w-0">{t.dekiGreeting}</p>
              <button
                type="button"
                onClick={() => toggleSpeakMessage('greeting', t.dekiGreeting)}
                aria-label={speakingMsgId === 'greeting' ? 'Stop' : 'Listen'}
                aria-pressed={speakingMsgId === 'greeting'}
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  speakingMsgId === 'greeting'
                    ? 'bg-[#D4AF37]/25 text-[#F7DC80]'
                    : 'text-[#8A847E] hover:text-[#F5F2EB] hover:bg-[#1F1F28]'
                }`}
              >
                {speakingMsgId === 'greeting' ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {messages.length === 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="text-left text-xs text-[#E6C768] hover:text-[#F5F2EB] bg-[#101014] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 rounded-xl px-3 py-2.5 transition-colors cursor-pointer"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#D4AF37]/16 border border-[#D4AF37]/30 text-[#F5F2EB]'
                      : m.error
                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-200'
                        : 'bg-[#14141A] border border-[#24222A] text-[#E7E3DA]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0">{m.text}</p>
                    {m.sender === 'assistant' && !m.error && (
                      <button
                        type="button"
                        onClick={() => toggleSpeakMessage(m.id, m.text)}
                        aria-label={speakingMsgId === m.id ? 'Stop' : 'Listen'}
                        aria-pressed={speakingMsgId === m.id}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          speakingMsgId === m.id
                            ? 'bg-[#D4AF37]/25 text-[#F7DC80]'
                            : 'text-[#8A847E] hover:text-[#F5F2EB] hover:bg-[#1F1F28]'
                        }`}
                      >
                        {speakingMsgId === m.id ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  {m.action && (
                    <button
                      type="button"
                      onClick={() => handleActionClick(m.id, m.action!)}
                      className={`mt-2.5 w-full inline-flex items-center justify-between gap-2 min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        m.executed
                          ? 'bg-[#14B89A]/18 border border-[#14B89A]/40 text-[#5EEAD4]'
                          : 'gold-surface text-[#070709]'
                      }`}
                    >
                      <span className="truncate">{m.executed ? t.dekiDone : m.action.label}</span>
                      {m.executed ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 text-xs text-[#E6C768]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t.dekiThinking}</span>
              </div>
            )}
          </div>

          {voiceNotice && (
            <p className="text-[11px] text-amber-300 px-4 py-1.5 bg-amber-500/10 border-t border-amber-400/25 leading-snug">
              {voiceNotice}
            </p>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="p-3 border-t border-[#222028] bg-[#0A0A0D] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.dekiPlaceholder}
              maxLength={800}
              className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#121217] border border-[#26242C] focus:border-[#D4AF37]/60 px-3 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={t.send}
              className="w-10 h-10 rounded-xl gold-surface text-[#070709] flex items-center justify-center shrink-0 disabled:opacity-45 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Trigger */}
      <button
        type="button"
        onClick={togglePanel}
        aria-expanded={open}
        aria-label={t.dekiTitle}
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#101014] hover:bg-[#17171D] border border-[#D4AF37]/60 shadow-xl shadow-black/75 transition-transform active:scale-[0.97] cursor-pointer max-w-[calc(100vw-2rem)]"
      >
        <span className="w-7 h-7 rounded-full gold-surface flex items-center justify-center shrink-0">
          {open ? (
            <X className="w-4 h-4 text-[#070709]" />
          ) : (
            <MessageSquare className="w-3.5 h-3.5 text-[#070709]" />
          )}
        </span>
        <span className="text-xs font-semibold text-[#F5F2EB] whitespace-nowrap">
          {t.dekiTitle}
        </span>
      </button>
    </>
  );
}
