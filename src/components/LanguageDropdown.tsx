import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import type { LangCode } from '../types/app';
import { LANGUAGE_META, getLangMeta } from '../utils/speech';

interface LanguageDropdownProps {
  lang: LangCode;
  onSelectLang: (code: LangCode) => void;
  variant?: 'header' | 'senior';
  ariaLabel?: string;
}

export function LanguageDropdown({
  lang,
  onSelectLang,
  variant = 'header',
  ariaLabel = 'Language',
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = getLangMeta(lang);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (variant === 'senior') {
    return (
      <div ref={rootRef} className="relative w-full" dir="ltr">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          className="w-full min-h-[64px] px-4 sm:px-5 py-3 rounded-2xl bg-[#131218] hover:bg-[#1A1822] border-2 border-[#F2CF5E] shadow-lg shadow-[#D4AF37]/15 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F2CF5E]/15 border border-[#F2CF5E]/50 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-[#F2CF5E]" />
            </span>
            <span className="text-lg sm:text-xl font-bold text-white leading-snug break-words">
              {current.label}
            </span>
          </span>
          <ChevronDown
            className={`w-6 h-6 text-[#F2CF5E] shrink-0 transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label={ariaLabel}
            className="absolute left-0 right-0 mt-2 max-h-[62vh] overflow-y-auto rounded-2xl bg-[#0F0E14] border-2 border-[#F2CF5E] shadow-2xl shadow-black/90 py-1.5 z-50"
          >
            {LANGUAGE_META.map((item) => {
              const selected = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectLang(item.code);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[54px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#F2CF5E]/18 text-[#F7DC80]'
                      : 'text-white hover:bg-[#1C1B24]'
                  }`}
                >
                  <span className="text-base sm:text-lg font-semibold leading-snug break-words">
                    {item.name}
                  </span>
                  <span className="inline-flex items-center gap-2 shrink-0">
                    <span className="text-xs sm:text-sm font-mono-num px-2 py-0.5 rounded-md bg-[#1D1C24] border border-[#D4AF37]/35 text-[#F2CF5E]">
                      {item.code}
                    </span>
                    {selected && <Check className="w-5 h-5 text-[#F2CF5E]" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative" dir="ltr">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[40px] px-2 sm:px-3 rounded-lg bg-[#14131A] hover:bg-[#1C1A24] border-2 border-[#D4AF37]/70 hover:border-[#F2CF5E] text-xs font-semibold text-[#F7DC80] shadow-sm shadow-[#D4AF37]/15 transition-colors whitespace-nowrap cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-[#F2CF5E] shrink-0 hidden sm:block" />
        <span className="md:hidden">{current.code}</span>
        <span className="hidden md:inline">
          {current.shortName} ({current.code})
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#F2CF5E] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="fixed sm:absolute right-2 sm:right-0 top-[56px] sm:top-auto sm:mt-2 w-[min(300px,calc(100vw-1rem))] max-h-[72vh] overflow-y-auto rounded-2xl bg-[#0F0E14] border-2 border-[#D4AF37]/80 shadow-2xl shadow-black/90 py-1.5 z-50"
        >
          {LANGUAGE_META.map((item) => {
            const selected = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onSelectLang(item.code);
                  setOpen(false);
                }}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#D4AF37]/18 text-[#F7DC80] font-semibold'
                    : 'text-[#F5F2EB] hover:bg-[#1A1922]'
                }`}
              >
                <span className="leading-snug break-words">{item.name}</span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-mono-num text-[#D4AF37]">({item.code})</span>
                  {selected && <Check className="w-3.5 h-3.5 text-[#F2CF5E]" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
