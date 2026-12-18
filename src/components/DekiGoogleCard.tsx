import { ExternalLink, Globe, Search } from 'lucide-react';
import type { DekiSource, LangCode } from '../types/app';

const OPEN_ON_GOOGLE_LABEL: Record<LangCode, string> = {
  DE: 'Auf Google öffnen',
  BHS: 'Otvori na Google-u',
  IT: 'Apri su Google',
  GR: 'Άνοιγμα στο Google',
  TR: 'Google’da aç',
  RU: 'Открыть в Google',
  PL: 'Otwórz w Google',
  RO: 'Deschide pe Google',
  AR: 'افتح في Google',
  EN: 'Open on Google',
};

const SOURCES_LABEL: Record<LangCode, string> = {
  DE: 'Quellen',
  BHS: 'Izvori',
  IT: 'Fonti',
  GR: 'Πηγές',
  TR: 'Kaynaklar',
  RU: 'Источники',
  PL: 'Źródła',
  RO: 'Surse',
  AR: 'المصادر',
  EN: 'Sources',
};

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getDisplayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface DekiGoogleCardProps {
  query?: string;
  sources?: DekiSource[];
  lang: LangCode;
  large?: boolean;
}

export function DekiGoogleCard({ query, sources, lang, large = false }: DekiGoogleCardProps) {
  const cleanQuery = (query || '').trim();
  const safeSources = (sources ?? []).filter((s) => s.url && isSafeHttpUrl(s.url)).slice(0, 3);

  if (!cleanQuery && safeSources.length === 0) return null;

  const googleUrl = cleanQuery
    ? `https://www.google.com/search?q=${encodeURIComponent(cleanQuery)}`
    : '';

  return (
    <div
      className={`mt-2.5 rounded-xl bg-[#0B0F12]/95 border border-[#2DD4BF]/35 space-y-2 ${
        large ? 'p-3.5' : 'p-2.5'
      }`}
    >
      {safeSources.length > 0 && (
        <div className="space-y-1">
          <p
            className={`font-semibold text-[#5EEAD4] flex items-center gap-1.5 ${
              large ? 'text-sm' : 'text-[10px] uppercase tracking-wider'
            }`}
          >
            <Globe className={large ? 'w-4 h-4 shrink-0' : 'w-3 h-3 shrink-0'} />
            <span>{SOURCES_LABEL[lang]}</span>
          </p>
          <div className="flex flex-col gap-1">
            {safeSources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-between gap-2 rounded-lg bg-[#10181C] hover:bg-[#162329] border border-[#2DD4BF]/20 text-[#E7FBF7] transition-colors ${
                  large ? 'px-3 py-2 text-sm sm:text-base' : 'px-2.5 py-1.5 text-[11px]'
                }`}
              >
                <span className="truncate">{src.title?.trim() || getDisplayHost(src.url)}</span>
                <ExternalLink className="w-3 h-3 shrink-0 text-[#5EEAD4]" />
              </a>
            ))}
          </div>
        </div>
      )}

      {cleanQuery && (
        <a
          href={googleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full inline-flex items-center justify-between gap-2.5 rounded-lg bg-[#102624] hover:bg-[#153431] border border-[#2DD4BF]/50 text-[#E7FBF7] transition-colors ${
            large ? 'min-h-[52px] px-4 py-2.5' : 'min-h-[38px] px-3 py-2'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Search className={large ? 'w-5 h-5 text-[#5EEAD4] shrink-0' : 'w-3.5 h-3.5 text-[#5EEAD4] shrink-0'} />
            <span className="min-w-0 text-left">
              <span className={`block font-semibold text-[#CCFBF1] leading-tight ${large ? 'text-base' : 'text-xs'}`}>
                {OPEN_ON_GOOGLE_LABEL[lang]}
              </span>
              <span className={`block text-[#9AC9C1] truncate ${large ? 'text-sm mt-0.5' : 'text-[10px]'}`}>
                {cleanQuery}
              </span>
            </span>
          </span>
          <ExternalLink className={large ? 'w-5 h-5 text-[#5EEAD4] shrink-0' : 'w-3.5 h-3.5 text-[#5EEAD4] shrink-0'} />
        </a>
      )}
    </div>
  );
}
