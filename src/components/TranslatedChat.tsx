import { useState } from 'react';
import { ArrowLeftRight, Languages, Loader2, RefreshCw, Send } from 'lucide-react';
import type { TranslationStrings } from '../data/i18n';
import type { ChatMessage, LangCode } from '../types/app';

interface TranslatedChatProps {
  role: 'driver' | 'courier';
  personName: string;
  statusLabel: string;
  userLang: LangCode;
  messages: ChatMessage[];
  onAppendMessages: (msgs: ChatMessage[]) => void;
  t: TranslationStrings;
}

const PARTNER_LANG_OPTIONS: LangCode[] = ['DE', 'BHS', 'IT', 'GR', 'TR', 'RU', 'PL', 'RO', 'AR', 'EN'];

export function TranslatedChat({
  role,
  personName,
  statusLabel,
  userLang,
  messages,
  onAppendMessages,
  t,
}: TranslatedChatProps) {
  const [partnerLang, setPartnerLang] = useState<LangCode>(userLang === 'DE' ? 'BHS' : 'DE');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);

  const effectivePartnerLang: LangCode =
    partnerLang === userLang ? (userLang === 'DE' ? 'BHS' : 'DE') : partnerLang;

  const quickPhrases =
    role === 'driver'
      ? [t.quickPhrase1, t.quickPhrase2, t.quickPhrase3]
      : [t.courierPhrase1, t.courierPhrase2, t.courierPhrase3];

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || sending) return;

    setSending(true);
    setErrorMsg(null);
    setLastFailedText(null);
    setDraft('');

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          fromLang: userLang,
          toLang: effectivePartnerLang,
          role,
          personName,
          status: statusLabel,
          generateReply: true,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        translatedText?: string;
        replyOriginal?: string;
        replyTranslated?: string;
        error?: string;
      };

      if (!res.ok || !data.translatedText) {
        setErrorMsg(data.error || 'Translation request failed.');
        setLastFailedText(text);
        setDraft(text);
        return;
      }

      const outgoing: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        originalText: text,
        translatedText: data.translatedText,
        fromLang: userLang,
        toLang: effectivePartnerLang,
        timestamp: time,
      };

      const batch: ChatMessage[] = [outgoing];
      if (data.replyOriginal) {
        batch.push({
          id: `p-${Date.now() + 1}`,
          sender: 'partner',
          originalText: data.replyOriginal,
          translatedText: data.replyTranslated || data.replyOriginal,
          fromLang: effectivePartnerLang,
          toLang: userLang,
          timestamp: time,
        });
      }

      onAppendMessages(batch);
    } catch {
      setErrorMsg('Network error reaching the AI translator. Please retry.');
      setLastFailedText(text);
      setDraft(text);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="pt-5 border-t border-[#222028]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Languages className="w-4 h-4 text-[#2DD4BF] shrink-0" />
          <h4 className="text-sm font-semibold text-[#F5F2EB] truncate">
            {role === 'driver' ? t.driverChatTitle : t.courierChatTitle}
          </h4>
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-[#A8A29E] shrink-0">
          <span className="font-mono-num text-[#F5F2EB]">{userLang}</span>
          <ArrowLeftRight className="w-3 h-3 text-[#2DD4BF]" />
          <select
            value={effectivePartnerLang}
            onChange={(e) => setPartnerLang(e.target.value as LangCode)}
            aria-label={t.aiTranslatorLabel}
            className="bg-[#14141A] border border-[#2A2832] rounded-md px-1.5 py-1 text-xs font-mono-num text-[#2DD4BF] cursor-pointer"
          >
            {PARTNER_LANG_OPTIONS.filter((c) => c !== userLang).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Messages feed */}
      <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 mb-3">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  isUser
                    ? 'bg-[#D4AF37]/14 text-[#F5F2EB] border border-[#D4AF37]/30'
                    : 'bg-[#14141A] text-[#F5F2EB] border border-[#24222A]'
                }`}
              >
                <p>{msg.originalText}</p>
                {msg.translatedText && msg.translatedText !== msg.originalText && (
                  <p className="mt-1.5 pt-1.5 border-t border-white/10 text-xs text-[#5EEAD4]">
                    <span className="font-mono-num text-[10px] text-[#8A847E] mr-1.5">
                      {msg.toLang}
                    </span>
                    {msg.translatedText}
                  </p>
                )}
              </div>
              <span className="text-[11px] text-[#8A847E] mt-1 font-mono-num">
                {isUser ? msg.fromLang : `${personName.split(' ')[0]} · ${msg.fromLang}`} · {msg.timestamp}
              </span>
            </div>
          );
        })}

        {sending && (
          <div className="inline-flex items-center gap-2 text-xs text-[#2DD4BF] py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.translating}</span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-center justify-between gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 mb-3">
          <span>{errorMsg}</span>
          {lastFailedText && (
            <button
              type="button"
              onClick={() => sendMessage(lastFailedText)}
              className="inline-flex items-center gap-1 font-medium text-amber-200 hover:underline shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              {t.retry}
            </button>
          )}
        </div>
      )}

      {/* Quick phrase buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {quickPhrases.map((phrase) => (
          <button
            key={phrase}
            type="button"
            disabled={sending}
            onClick={() => sendMessage(phrase)}
            className="text-xs text-[#D6D2C9] hover:text-[#F5F2EB] bg-[#14141A] hover:bg-[#1B1B23] border border-[#26242C] rounded-lg px-2.5 py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
          >
            {phrase}
          </button>
        ))}
      </div>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(draft);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.chatPlaceholder}
          maxLength={600}
          className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-[#101014] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label={t.send}
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-4 rounded-xl gold-surface text-[#070709] font-semibold text-sm transition-transform active:scale-[0.98] disabled:opacity-45 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
