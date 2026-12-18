import { useState } from 'react';
import type { VehicleTierId } from '../types/app';

export const OFFICIAL_APP_ICON = '/assets/aistudio/MITROX_GO__2__b3a52df9.jpg';

export function MitroxEmblem({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[22%] bg-[#08121B] ring-1 ring-[#D4AF37]/60 shadow-sm shadow-black/60 shrink-0 ${className}`}
    >
      <img
        src={OFFICIAL_APP_ICON}
        alt="MITROX GO"
        width={64}
        height={64}
        decoding="async"
        className="w-full h-full object-cover scale-[1.13]"
      />
    </span>
  );
}

export function VehicleSilhouette({
  tier,
  active,
}: {
  tier: VehicleTierId;
  active: boolean;
}) {
  const stroke = active ? '#E6C768' : '#9C968F';
  const accent = tier === 'vip' ? '#D4AF37' : active ? '#2DD4BF' : '#57534E';

  if (tier === 'xl') {
    return (
      <svg viewBox="0 0 84 32" fill="none" className="w-16 h-6 shrink-0" aria-hidden="true">
        <path
          d="M9 22H6.5C5.7 22 5 21.3 5 20.5V16.5C5 15.6 5.5 14.8 6.3 14.4L14 11L23 6.5H68C71.5 6.5 74.5 9.1 75 12.6L76.2 19.5C76.4 20.8 75.4 22 74 22H71"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M25 22H59" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M20 11.5H69" stroke={accent} strokeWidth="1.1" strokeOpacity="0.8" />
        <circle cx="17" cy="22.5" r="4.5" stroke={stroke} strokeWidth="1.5" />
        <circle cx="65" cy="22.5" r="4.5" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  if (tier === 'go') {
    return (
      <svg viewBox="0 0 84 32" fill="none" className="w-16 h-6 shrink-0" aria-hidden="true">
        <path
          d="M12 22H9C7.9 22 7 21.1 7 20V17.4C7 16.3 7.7 15.3 8.8 14.9L19 11.5L29 7.2H52C57.5 7.2 62.2 10 65.5 14L72 15.8C73.2 16.1 74 17.2 74 18.4V20C74 21.1 73.1 22 72 22H69"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M27 22H57" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M24 12.2H58" stroke={accent} strokeWidth="1.1" strokeOpacity="0.8" />
        <circle cx="19.5" cy="22.5" r="4.3" stroke={stroke} strokeWidth="1.5" />
        <circle cx="63" cy="22.5" r="4.3" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  if (tier === 'vip') {
    return (
      <svg viewBox="0 0 84 32" fill="none" className="w-16 h-6 shrink-0" aria-hidden="true">
        <path
          d="M10 22H6.5C5.7 22 5 21.3 5 20.5V18.2C5 16.8 6 15.6 7.4 15.3L22 12.2L33.5 7.4H54.5C60.2 7.4 64.8 10.6 68 14.2L75.8 15.8C77.1 16.1 78 17.2 78 18.5V20.5C78 21.3 77.3 22 76.5 22H73"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M26 22H61" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M26 12.6H62" stroke="#E6C768" strokeWidth="1.3" />
        <circle cx="18" cy="22.5" r="4.4" stroke="#E6C768" strokeWidth="1.5" />
        <circle cx="67" cy="22.5" r="4.4" stroke="#E6C768" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 84 32" fill="none" className="w-16 h-6 shrink-0" aria-hidden="true">
      <path
        d="M11 22H8C7 22 6.2 21.2 6.2 20.2V17.9C6.2 16.7 7.1 15.6 8.3 15.3L20.5 12L31 7.4H53.5C59 7.4 63.5 10.5 66.5 14L74 15.7C75.2 16 76 17 76 18.2V20.2C76 21.2 75.2 22 74.2 22H71"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M26 22H59" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M25 12.5H60" stroke={accent} strokeWidth="1.1" strokeOpacity="0.8" />
      <circle cx="18.5" cy="22.5" r="4.3" stroke={stroke} strokeWidth="1.5" />
      <circle cx="65" cy="22.5" r="4.3" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}

export function MediaImage({
  src,
  alt,
  className = '',
  monogram = 'MG',
  accentTone = 'gold',
}: {
  src?: string;
  alt: string;
  className?: string;
  monogram?: string;
  accentTone?: 'gold' | 'jade';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#121217] ${className}`}
        aria-label={alt}
      >
        <div
          className={`absolute inset-0 opacity-80 ${
            accentTone === 'jade'
              ? 'bg-[radial-gradient(circle_at_30%_25%,rgba(20,184,154,0.2),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(212,175,55,0.14),transparent_55%)]'
              : 'bg-[radial-gradient(circle_at_30%_25%,rgba(212,175,55,0.22),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(20,184,154,0.1),transparent_55%)]'
          }`}
        />
        <div className="relative flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full border border-[#D4AF37]/35 flex items-center justify-center bg-[#09090C]/80">
            <span className="font-display text-2xl font-semibold tracking-wider gold-gradient-text">
              {monogram}
            </span>
          </div>
          <span className="text-xs text-[#A8A29E] tracking-wide px-4 text-center line-clamp-1">
            {alt}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
