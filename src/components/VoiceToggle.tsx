import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  type DekiVoiceId,
  getSelectedVoice,
  setSelectedVoice,
  subscribeVoiceChange,
} from '../utils/speech';

export function useDekiVoice(): [DekiVoiceId, (voice: DekiVoiceId) => void] {
  const [voice, setVoiceState] = useState<DekiVoiceId>(getSelectedVoice);

  useEffect(() => subscribeVoiceChange(setVoiceState), []);

  function updateVoice(next: DekiVoiceId) {
    setSelectedVoice(next);
  }

  return [voice, updateVoice];
}

interface VoiceToggleProps {
  size?: 'sm' | 'md';
  onChange?: (voice: DekiVoiceId) => void;
  className?: string;
}

const OPTIONS: { id: DekiVoiceId; label: string }[] = [
  { id: 'mark', label: 'Mark' },
  { id: 'ivana', label: 'Ivana' },
];

export function VoiceToggle({ size = 'sm', onChange, className = '' }: VoiceToggleProps) {
  const [voice, setVoice] = useDekiVoice();
  const isMd = size === 'md';

  function handleSelect(next: DekiVoiceId) {
    setVoice(next);
    onChange?.(next);
  }

  return (
    <div
      role="group"
      aria-label="Voice"
      dir="ltr"
      className={`inline-flex items-center rounded-xl bg-[#09090D]/95 border border-[#D4AF37]/40 p-0.5 shrink-0 ${className}`}
    >
      <Volume2
        aria-hidden="true"
        className={`text-[#D4AF37] shrink-0 ${isMd ? 'w-4 h-4 mx-2' : 'w-3.5 h-3.5 mx-1.5'}`}
      />
      {OPTIONS.map((opt) => {
        const active = voice === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => handleSelect(opt.id)}
            className={`rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isMd ? 'min-h-[38px] px-4 text-sm sm:text-base' : 'min-h-[28px] px-2.5 text-[11px]'
            } ${
              active
                ? 'gold-surface text-[#070709] shadow-sm'
                : 'text-[#C9C2B4] hover:text-[#F5F2EB]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
