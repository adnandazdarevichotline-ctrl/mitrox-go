import { Globe, LocateFixed } from 'lucide-react';
import {
  CITIES,
  GERMANY_BORDER_LATLNG,
  GERMANY_HIGHWAYS,
  NEUTRAL_CITY,
  formatDuration,
  formatMoney,
  projectGermanyLatLng,
} from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import { WORLD_CONTINENT_PATHS, projectWorldLatLng } from '../data/worldwide';
import type { CityConfig, CityId, Landmark, RideStatus } from '../types/app';

interface RouteMapCardProps {
  city: CityConfig | null;
  pickupLabel: string;
  dropoffLabel: string;
  pickupCoords: { x: number; y: number };
  dropoffCoords: { x: number; y: number };
  fromLatLng?: { lat: number; lng: number };
  toLatLng?: { lat: number; lng: number };
  isIntercity?: boolean;
  ready?: boolean;
  mapMode?: 'neutral' | 'local' | 'germany' | 'world';
  gpsCoords?: { lat: number; lng: number } | null;
  distanceKm: number;
  durationMin: number;
  fare: number;
  activeTarget: 'pickup' | 'dropoff';
  onChangeTarget: (target: 'pickup' | 'dropoff') => void;
  onSelectLandmark?: (landmark: Landmark) => void;
  onSelectIntercityCity?: (cityName: string, cityId: CityId) => void;
  intercityLabel?: string;
  intercityHint?: string;
  readyTitle?: string;
  readySub?: string;
  worldLabel?: string;
  localLabel?: string;
  gpsLabel?: string;
  liveStatus?: RideStatus;
  t: TranslationStrings;
}

function getProgress(status?: RideStatus): number {
  if (status === 'assigned') return 0.08;
  if (status === 'arriving') return 0.24;
  if (status === 'ontrip') return 0.64;
  if (status === 'completed') return 0.99;
  return 0;
}

function quadPoint(
  p0: { x: number; y: number },
  pc: { x: number; y: number },
  p1: { x: number; y: number },
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * pc.x + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * pc.y + t * t * p1.y,
  };
}

export function RouteMapCard({
  city,
  pickupLabel,
  dropoffLabel,
  pickupCoords,
  dropoffCoords,
  fromLatLng,
  toLatLng,
  isIntercity = false,
  ready = true,
  mapMode,
  gpsCoords,
  distanceKm,
  durationMin,
  fare,
  activeTarget,
  onChangeTarget,
  onSelectLandmark,
  onSelectIntercityCity,
  intercityLabel,
  intercityHint,
  readyTitle,
  readySub,
  worldLabel,
  localLabel,
  gpsLabel,
  liveStatus,
  t,
}: RouteMapCardProps) {
  const activeCity = city ?? NEUTRAL_CITY;
  const resolvedMode: 'neutral' | 'local' | 'germany' | 'world' = !ready
    ? 'neutral'
    : mapMode
      ? mapMode
      : isIntercity && fromLatLng && toLatLng
        ? 'germany'
        : 'local';

  const showNeutral = resolvedMode === 'neutral';
  const showWorld = resolvedMode === 'world' && Boolean(fromLatLng && toLatLng);
  const showGermany = resolvedMode === 'germany' && Boolean(fromLatLng && toLatLng);

  const extendedBounds =
    showGermany &&
    Boolean(
      (fromLatLng && (fromLatLng.lng > 15.1 || fromLatLng.lat < 47.45)) ||
        (toLatLng && (toLatLng.lng > 15.1 || toLatLng.lat < 47.45))
    );

  const pStart = showWorld && fromLatLng
    ? projectWorldLatLng(fromLatLng.lat, fromLatLng.lng)
    : showGermany && fromLatLng
      ? projectGermanyLatLng(fromLatLng.lat, fromLatLng.lng, extendedBounds)
      : pickupCoords;

  const pEnd = showWorld && toLatLng
    ? projectWorldLatLng(toLatLng.lat, toLatLng.lng)
    : showGermany && toLatLng
      ? projectGermanyLatLng(toLatLng.lat, toLatLng.lng, extendedBounds)
      : dropoffCoords;

  const midX = (pStart.x + pEnd.x) / 2;
  const midY = (pStart.y + pEnd.y) / 2;
  const dx = pEnd.x - pStart.x;
  const dy = pEnd.y - pStart.y;
  const distPx = Math.hypot(dx, dy) || 1;
  const lift = Math.min(showWorld ? 125 : showGermany ? 110 : 95, Math.max(32, distPx * 0.22));
  const control = {
    x: Math.max(80, Math.min(920, midX - (dy / distPx) * lift * (showGermany || showWorld ? 0.55 : 0.45))),
    y: Math.max(48, Math.min(500, midY - lift)),
  };

  const curveD = `M ${pStart.x} ${pStart.y} Q ${control.x} ${control.y} ${pEnd.x} ${pEnd.y}`;
  const isLive = Boolean(liveStatus);
  const progress = getProgress(liveStatus);
  const vehiclePos = quadPoint(pStart, control, pEnd, progress);

  const germanyBorderPath = showGermany
    ? `${GERMANY_BORDER_LATLNG.map(([lat, lng], idx) => {
        const pt = projectGermanyLatLng(lat, lng, extendedBounds);
        return `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`;
      }).join(' ')} Z`
    : '';

  const germanHubs = showGermany ? CITIES.filter((c) => c.country === 'DE') : [];
  const gpsWorldPt = gpsCoords ? projectWorldLatLng(gpsCoords.lat, gpsCoords.lng) : null;

  const statusText =
    liveStatus === 'assigned'
      ? t.rideStepAssigned
      : liveStatus === 'arriving'
        ? t.rideStepArriving
        : liveStatus === 'ontrip'
          ? t.rideStepOnTrip
          : liveStatus === 'completed'
            ? t.rideStepCompleted
            : '';

  const hasHubWater = Boolean(activeCity.waterPath && activeCity.label);
  const currencySymbol = activeCity.currencySymbol || '€';

  return (
    <div
      dir="ltr"
      className="relative flex flex-col justify-between rounded-2xl bg-[#0D0D11]/95 border border-[#2A2630] overflow-hidden min-h-[360px] sm:min-h-[430px] lg:h-full"
    >
      {/* Top map bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-5 pt-4 pb-2">
        <div className="min-w-0">
          {showNeutral ? (
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#D6D2C9] truncate">
              {gpsWorldPt ? (
                <>
                  <LocateFixed className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" aria-hidden="true" />
                  <span className="text-[#5EEAD4]">{gpsLabel || 'Live GPS'}</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>{worldLabel || 'Global GPS'}</span>
                </>
              )}
            </p>
          ) : showWorld ? (
            <p className="text-xs font-semibold text-[#E6C768] truncate">
              {worldLabel || 'Global Route'} ·{' '}
              <span className="text-[#D6D2C9] font-normal">
                {pickupLabel.slice(0, 18)} → {dropoffLabel.slice(0, 18)}
              </span>
            </p>
          ) : showGermany ? (
            <p className="text-xs font-semibold text-[#E6C768] truncate">
              {intercityLabel || worldLabel || 'Intercity'} ·{' '}
              <span className="text-[#D6D2C9] font-normal">
                {pickupLabel.slice(0, 18)} → {dropoffLabel.slice(0, 18)}
              </span>
            </p>
          ) : hasHubWater ? (
            <p className="text-xs text-[#A8A29E] truncate">
              {activeCity.label} · {activeCity.waterLabel}
              {activeCity.secondaryLineLabel ? ` · ${activeCity.secondaryLineLabel}` : ''}
            </p>
          ) : (
            <p className="text-xs text-[#D6D2C9] truncate">
              <span className="text-[#E6C768] font-medium">{localLabel || 'Local Route'}</span>
              {pickupLabel ? ` · ${pickupLabel.slice(0, 20)}` : ''}
              {dropoffLabel ? ` → ${dropoffLabel.slice(0, 20)}` : ''}
            </p>
          )}
        </div>

        {isLive ? (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#2DD4BF] whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
            {statusText}
          </span>
        ) : !showNeutral && (hasHubWater || showGermany) ? (
          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#14141A] border border-[#26242C] shrink-0">
            <button
              type="button"
              onClick={() => onChangeTarget('pickup')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTarget === 'pickup'
                  ? 'bg-[#14B89A]/18 text-[#5EEAD4]'
                  : 'text-[#A8A29E] hover:text-[#F5F2EB]'
              }`}
            >
              {t.pickupLabel}
            </button>
            <button
              type="button"
              onClick={() => onChangeTarget('dropoff')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTarget === 'dropoff'
                  ? 'bg-[#D4AF37]/20 text-[#E6C768]'
                  : 'text-[#A8A29E] hover:text-[#F5F2EB]'
              }`}
            >
              {t.dropoffLabel}
            </button>
          </div>
        ) : null}
      </div>

      {/* Architectural SVG Cartography */}
      <div className="relative flex-1 w-full min-h-[240px]">
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio={showGermany || showWorld || showNeutral ? 'xMidYMid meet' : 'xMidYMid slice'}
          className="absolute inset-0 w-full h-full select-none bg-[#0B0B0F]"
          role="img"
          aria-label={
            showNeutral
              ? readyTitle || 'Worldwide live GPS map'
              : `Route from ${pickupLabel} to ${dropoffLabel}`
          }
        >
          <defs>
            <pattern id="obsGrid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#19181F" strokeWidth="1" />
            </pattern>
            <radialGradient id="mapGlow" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.11" />
              <stop offset="60%" stopColor="#14B89A" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#070709" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="routeStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="55%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#F3DF99" />
            </linearGradient>
            <filter id="softGoldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="1000" height="560" fill="#0B0B0F" />
          <rect width="1000" height="560" fill="url(#obsGrid)" />
          <rect width="1000" height="560" fill="url(#mapGlow)" />

          {(showNeutral || showWorld) ? (
            <>
              {/* Subtle latitude / longitude arcs */}
              {[140, 280, 420].map((y) => (
                <line
                  key={`lat-${y}`}
                  x1="30"
                  y1={y}
                  x2="970"
                  y2={y}
                  stroke="#201E28"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              ))}
              {[250, 500, 750].map((x) => (
                <line
                  key={`lng-${x}`}
                  x1={x}
                  y1="40"
                  x2={x}
                  y2="520"
                  stroke="#201E28"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              ))}

              {/* World continent silhouettes */}
              {WORLD_CONTINENT_PATHS.map((d, idx) => (
                <path
                  key={`cont-${idx}`}
                  d={d}
                  fill="#14151E"
                  stroke="#D4AF37"
                  strokeOpacity={showWorld ? '0.42' : '0.3'}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              ))}

              {/* Live GPS pulsing dot on neutral world map */}
              {showNeutral && gpsWorldPt && (
                <g transform={`translate(${gpsWorldPt.x}, ${gpsWorldPt.y})`}>
                  <circle r="24" fill="#14B89A" fillOpacity="0.14" />
                  <circle r="13" fill="#2DD4BF" fillOpacity="0.28" />
                  <circle r="6.5" fill="#2DD4BF" stroke="#070709" strokeWidth="2.4" />
                </g>
              )}
            </>
          ) : showGermany ? (
            <>
              {/* Germany silhouette */}
              <path
                d={germanyBorderPath}
                fill="#12131C"
                stroke="#D4AF37"
                strokeOpacity="0.48"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              {/* Autobahn network */}
              {GERMANY_HIGHWAYS.map((hw) => {
                const d = hw.points
                  .map(([lat, lng], idx) => {
                    const pt = projectGermanyLatLng(lat, lng, extendedBounds);
                    return `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`;
                  })
                  .join(' ');
                return (
                  <path
                    key={hw.code}
                    d={d}
                    fill="none"
                    stroke="#242736"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {/* Clickable hub cities */}
              {germanHubs.map((hub) => {
                const anchor = hub.landmarks[0];
                const pt = projectGermanyLatLng(anchor.lat, anchor.lng, extendedBounds);
                const nearStart = Math.hypot(pt.x - pStart.x, pt.y - pStart.y) < 18;
                const nearEnd = Math.hypot(pt.x - pEnd.x, pt.y - pEnd.y) < 18;
                if (nearStart || nearEnd) return null;
                return (
                  <g
                    key={hub.id}
                    className={onSelectIntercityCity && !isLive ? 'cursor-pointer group' : ''}
                    onClick={() => {
                      if (!isLive && onSelectIntercityCity) onSelectIntercityCity(hub.name, hub.id);
                    }}
                  >
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.8"
                      fill="#181922"
                      stroke="#78716C"
                      strokeWidth="1.4"
                      className="transition-colors group-hover:stroke-[#F2CF5E] group-hover:fill-[#F2CF5E]"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 9}
                      textAnchor="middle"
                      fill="#9C958D"
                      fontSize="10.5"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      className="pointer-events-none select-none"
                    >
                      {hub.name}
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            <>
              {/* Urban arterial roads */}
              {activeCity.arteryPaths.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke="#1F1D26" strokeWidth="2.4" />
              ))}

              {/* City river / waterway when available */}
              {activeCity.waterPath && (
                <>
                  <path
                    d={activeCity.waterPath}
                    fill="none"
                    stroke="#103634"
                    strokeWidth="20"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                  <path
                    d={activeCity.waterPath}
                    fill="none"
                    stroke="#14B89A"
                    strokeWidth="1.2"
                    strokeOpacity="0.35"
                  />
                </>
              )}

              {activeCity.secondaryLinePath && (
                <path
                  d={activeCity.secondaryLinePath}
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="1.4"
                  strokeDasharray="6 8"
                  strokeOpacity="0.4"
                />
              )}

              {/* Clickable city landmarks */}
              {activeCity.landmarks.map((lm) => {
                const isPickup = lm.x === pStart.x && lm.y === pStart.y;
                const isDropoff = lm.x === pEnd.x && lm.y === pEnd.y;
                if (isPickup || isDropoff) return null;
                return (
                  <g
                    key={lm.id}
                    className={onSelectLandmark && !isLive ? 'cursor-pointer group' : ''}
                    onClick={() => {
                      if (!isLive && onSelectLandmark) onSelectLandmark(lm);
                    }}
                  >
                    <circle cx={lm.x} cy={lm.y} r="18" fill="transparent" />
                    <circle
                      cx={lm.x}
                      cy={lm.y}
                      r="4.5"
                      fill="#181820"
                      stroke="#5C564F"
                      strokeWidth="1.4"
                      className="transition-colors group-hover:stroke-[#D4AF37]"
                    />
                    <text
                      x={lm.x}
                      y={lm.y - 12}
                      textAnchor="middle"
                      fill="#9C958D"
                      fontSize="12"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      className="pointer-events-none select-none"
                    >
                      {lm.name.split(' / ')[0].slice(0, 22)}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {/* Active Route Arc & Markers */}
          {!showNeutral && (
            <>
              <path
                d={curveD}
                fill="none"
                stroke="#D4AF37"
                strokeWidth="7"
                strokeOpacity="0.18"
                filter="url(#softGoldGlow)"
              />
              <path
                d={curveD}
                fill="none"
                stroke="url(#routeStroke)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d={curveD}
                fill="none"
                stroke="#FFF8E1"
                strokeWidth="1.7"
                strokeDasharray="6 12"
                strokeLinecap="round"
                strokeOpacity="0.7"
                className="animate-route-dash"
              />

              {/* Pickup marker */}
              <g>
                <circle cx={pStart.x} cy={pStart.y} r="15" fill="#14B89A" fillOpacity="0.2" />
                <circle
                  cx={pStart.x}
                  cy={pStart.y}
                  r="7"
                  fill="#070709"
                  stroke="#2DD4BF"
                  strokeWidth="3"
                />
                <rect
                  x={Math.max(16, Math.min(820, pStart.x - 82))}
                  y={pStart.y > 490 ? pStart.y - 44 : pStart.y + 16}
                  width="164"
                  height="26"
                  rx="6"
                  fill="#09090D"
                  fillOpacity="0.94"
                  stroke="#14B89A"
                  strokeOpacity="0.55"
                  strokeWidth="1.1"
                />
                <text
                  x={Math.max(98, Math.min(902, pStart.x))}
                  y={pStart.y > 490 ? pStart.y - 27 : pStart.y + 33}
                  textAnchor="middle"
                  fill="#E7FBF7"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {pickupLabel.slice(0, 22)}
                </text>
              </g>

              {/* Drop-off marker */}
              <g>
                <circle cx={pEnd.x} cy={pEnd.y} r="15" fill="#D4AF37" fillOpacity="0.22" />
                <circle
                  cx={pEnd.x}
                  cy={pEnd.y}
                  r="7"
                  fill="#D4AF37"
                  stroke="#070709"
                  strokeWidth="2.5"
                />
                <rect
                  x={Math.max(16, Math.min(820, pEnd.x - 82))}
                  y={pEnd.y < 76 ? pEnd.y + 16 : pEnd.y - 44}
                  width="164"
                  height="26"
                  rx="6"
                  fill="#09090D"
                  fillOpacity="0.94"
                  stroke="#D4AF37"
                  strokeOpacity="0.65"
                  strokeWidth="1.1"
                />
                <text
                  x={Math.max(98, Math.min(902, pEnd.x))}
                  y={pEnd.y < 76 ? pEnd.y + 33 : pEnd.y - 27}
                  textAnchor="middle"
                  fill="#F8E7AC"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {dropoffLabel.slice(0, 22)}
                </text>
              </g>

              {/* Live moving vehicle indicator */}
              {isLive && (
                <g
                  transform={`translate(${vehiclePos.x}, ${vehiclePos.y})`}
                  className="transition-transform duration-700 ease-out"
                >
                  <circle r="14" fill="#2DD4BF" fillOpacity="0.24" />
                  <circle r="8" fill="#F5F2EB" stroke="#070709" strokeWidth="2.5" />
                  <circle r="3" fill="#070709" />
                </g>
              )}
            </>
          )}
        </svg>

        {/* Subtle centered prompt when neutral */}
        {showNeutral && (
          <div className="pointer-events-none absolute inset-0 flex items-end sm:items-center justify-center p-4 pb-5">
            <div className="max-w-sm text-center rounded-2xl bg-[#0B0B10]/82 border border-[#D4AF37]/25 backdrop-blur-md px-5 py-3.5 shadow-xl">
              <p className="text-sm font-semibold text-[#F5F2EB]">
                {readyTitle || 'Worldwide Live GPS ready'}
              </p>
              <p className="text-xs text-[#B8B1A6] mt-1 leading-relaxed">
                {readySub || 'Enter or speak your pickup and destination anywhere in the world.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom unboxed metrics strip */}
      <div className="relative z-10 border-t border-[#222028] bg-[#0B0B0F]/95 px-4 sm:px-6 py-4">
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          <div>
            <p className="text-xs text-[#8A847E]">{t.distance}</p>
            <p className="text-lg sm:text-xl font-semibold text-[#F5F2EB] font-mono-num mt-0.5">
              {showNeutral
                ? '—'
                : `${distanceKm >= 100 ? Math.round(distanceKm) : distanceKm.toFixed(1)} km`}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8A847E]">{t.duration}</p>
            <p className="text-lg sm:text-xl font-semibold text-[#F5F2EB] font-mono-num mt-0.5">
              {showNeutral ? '—' : formatDuration(durationMin)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#8A847E]">{t.estimatedFare}</p>
            <p className="text-lg sm:text-xl font-semibold text-[#E6C768] font-mono-num mt-0.5">
              {showNeutral ? '—' : formatMoney(fare, currencySymbol)}
            </p>
          </div>
        </div>
        {!isLive && !showNeutral && (hasHubWater || showGermany) && (
          <p className="text-[11px] text-[#8A847E] mt-2.5 truncate">
            {showGermany ? intercityHint || t.clickMapHint : t.clickMapHint}
          </p>
        )}
      </div>
    </div>
  );
}
