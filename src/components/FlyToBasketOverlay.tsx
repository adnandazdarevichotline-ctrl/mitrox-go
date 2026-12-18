import { useEffect, useRef, useState } from 'react';
import { playBasketChime } from '../utils/speech';
import { GroceryIcon } from './GroceryIcon';

export interface FlyToBasketPayload {
  itemId?: string;
  category?: string;
  label: string;
  quantity?: number;
  fromRect?: { left: number; top: number; width: number; height: number } | null;
  target: 'main' | 'senior';
  delayMs?: number;
  stepIndex?: number;
}

interface ActiveFlight extends FlyToBasketPayload {
  id: string;
}

const EVENT_NAME = 'mitrox:fly-to-basket';

export function launchFlyToBasket(payload: FlyToBasketPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<FlyToBasketPayload>(EVENT_NAME, { detail: payload }));
}

function popBasketTargets(target: 'main' | 'senior'): void {
  const nodes = document.querySelectorAll<HTMLElement>(
    `[data-basket-target="${target}"], [data-basket-total="${target}"]`
  );
  nodes.forEach((node) => {
    node.classList.remove('animate-basket-pop');
    // Force reflow so consecutive landings replay the bounce
    void node.offsetWidth;
    node.classList.add('animate-basket-pop');
    window.setTimeout(() => {
      node.classList.remove('animate-basket-pop');
    }, 420);
  });
}

function pickTargetPoint(target: 'main' | 'senior'): { x: number; y: number } {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-basket-target="${target}"]`)
  );
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let chosen: DOMRect | null = null;
  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const inViewport = r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    if (inViewport) {
      chosen = r;
      break;
    }
    if (!chosen) chosen = r;
  }

  if (chosen) {
    return {
      x: Math.max(24, Math.min(vw - 24, chosen.left + chosen.width / 2)),
      y: Math.max(24, Math.min(vh - 24, chosen.top + chosen.height / 2)),
    };
  }

  return target === 'senior' ? { x: vw - 64, y: vh - 64 } : { x: vw - 64, y: 120 };
}

function FlyingBadge({ flight, onDone }: { flight: ActiveFlight; onDone: (id: string) => void }) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) {
      onDone(flight.id);
      return;
    }

    const delay = flight.delayMs ?? 0;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || typeof el.animate !== 'function') {
      const timer = window.setTimeout(() => {
        playBasketChime(flight.stepIndex ?? 0);
        popBasketTargets(flight.target);
        onDone(flight.id);
      }, delay + 60);
      return () => window.clearTimeout(timer);
    }

    const startX = flight.fromRect
      ? flight.fromRect.left + flight.fromRect.width / 2
      : window.innerWidth / 2;
    const startY = flight.fromRect
      ? flight.fromRect.top + flight.fromRect.height / 2
      : window.innerHeight * 0.45;
    const end = pickTargetPoint(flight.target);

    const dx = end.x - startX;
    const dy = end.y - startY;
    const dist = Math.hypot(dx, dy);
    const arcLift = Math.max(72, Math.min(200, dist * 0.34));
    const ctrlX = (startX + end.x) / 2;
    const ctrlY = Math.min(startY, end.y) - arcLift;

    const steps = 6;
    const keyframes: Keyframe[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * startX + 2 * mt * t * ctrlX + t * t * end.x;
      const y = mt * mt * startY + 2 * mt * t * ctrlY + t * t * end.y;
      const scale =
        t < 0.2 ? 0.72 + t * 2.1 : t < 0.75 ? 1.14 - (t - 0.2) * 0.32 : 0.96 - (t - 0.75) * 2.2;
      const rot = t < 0.5 ? -10 + t * 34 : 7 - (t - 0.5) * 14;
      const opacity = t < 0.1 ? 0.4 + t * 6 : t > 0.85 ? Math.max(0, (1 - t) / 0.15) : 1;
      keyframes.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
        opacity,
      });
    }

    const anim = el.animate(keyframes, {
      duration: 640,
      delay,
      easing: 'cubic-bezier(0.22, 0.85, 0.32, 1)',
      fill: 'forwards',
    });

    let finished = false;
    const complete = () => {
      if (finished) return;
      finished = true;
      playBasketChime(flight.stepIndex ?? 0);
      popBasketTargets(flight.target);
      onDone(flight.id);
    };

    anim.onfinish = complete;
    const safety = window.setTimeout(complete, delay + 900);

    return () => {
      window.clearTimeout(safety);
      anim.cancel();
    };
  }, [flight, onDone]);

  return (
    <div
      ref={elRef}
      className="fixed left-0 top-0 pointer-events-none z-[70] opacity-0 will-change-transform"
      aria-hidden="true"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0F0E14]/95 border-2 border-[#F2CF5E] shadow-2xl shadow-[#D4AF37]/45">
        <GroceryIcon itemId={flight.itemId} category={flight.category} size="sm" />
        <span className="text-xs font-bold text-[#FFF5CC] whitespace-nowrap max-w-[140px] truncate">
          {flight.quantity && flight.quantity > 1 ? `${flight.quantity}× ` : ''}
          {flight.label}
        </span>
      </div>
    </div>
  );
}

export function FlyToBasketOverlay() {
  const [flights, setFlights] = useState<ActiveFlight[]>([]);

  useEffect(() => {
    function handleEvent(e: Event) {
      const detail = (e as CustomEvent<FlyToBasketPayload>).detail;
      if (!detail) return;
      const id = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setFlights((prev) => [...prev.slice(-14), { ...detail, id }]);
    }
    window.addEventListener(EVENT_NAME, handleEvent);
    return () => window.removeEventListener(EVENT_NAME, handleEvent);
  }, []);

  if (flights.length === 0) return null;

  return (
    <div dir="ltr" className="fixed inset-0 pointer-events-none z-[70] overflow-hidden" aria-hidden="true">
      {flights.map((flight) => (
        <FlyingBadge
          key={flight.id}
          flight={flight}
          onDone={(id) => setFlights((prev) => prev.filter((f) => f.id !== id))}
        />
      ))}
    </div>
  );
}
