import {
  Apple,
  Beef,
  Carrot,
  Coffee,
  Croissant,
  CupSoda,
  Droplets,
  Egg,
  Fish,
  Flame,
  GlassWater,
  HeartPulse,
  Milk,
  Pill,
  Pizza,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';
import type { FoodCategory, GroceryCategory } from '../types/app';

interface GroceryIconProps {
  itemId?: string;
  category?: GroceryCategory | FoodCategory | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getIconSpec(itemId?: string, category?: string) {
  const id = (itemId || '').toLowerCase();

  if (id === 'gr-lekovi' || id.includes('lek') || id.includes('med')) {
    return { Icon: Pill, bg: 'bg-rose-500/18 border-rose-400/45', color: 'text-rose-300' };
  }
  if (id === 'gr-vitamin-c' || id === 'gr-flasteri') {
    return { Icon: HeartPulse, bg: 'bg-rose-500/18 border-rose-400/45', color: 'text-rose-300' };
  }
  if (id === 'gr-mleko' || id === 'gr-jogurt' || id === 'gr-ayran') {
    return { Icon: Milk, bg: 'bg-sky-400/15 border-sky-300/40', color: 'text-sky-200' };
  }
  if (id === 'gr-jaja') {
    return { Icon: Egg, bg: 'bg-amber-300/15 border-amber-300/45', color: 'text-amber-200' };
  }
  if (id === 'gr-kafa' || id === 'gr-caj') {
    return { Icon: Coffee, bg: 'bg-amber-600/20 border-amber-400/45', color: 'text-amber-300' };
  }
  if (id === 'gr-voda' || id === 'gr-kisela-voda' || id === 'gr-paket-vode') {
    return { Icon: GlassWater, bg: 'bg-cyan-400/15 border-cyan-300/40', color: 'text-cyan-200' };
  }
  if (id === 'gr-sok-pomorandza' || id === 'gr-sok-jabuka') {
    return { Icon: CupSoda, bg: 'bg-orange-400/18 border-orange-300/45', color: 'text-orange-200' };
  }
  if (id === 'gr-crni-hleb' || id === 'gr-beli-hleb' || id === 'gr-tost') {
    return { Icon: Wheat, bg: 'bg-[#D4AF37]/18 border-[#F2CF5E]/45', color: 'text-[#F7DC80]' };
  }
  if (id === 'gr-somun' || id === 'gr-burek' || id === 'gr-kifle') {
    return { Icon: Croissant, bg: 'bg-[#D4AF37]/18 border-[#F2CF5E]/45', color: 'text-[#F7DC80]' };
  }
  if (id === 'gr-jabuke' || id === 'gr-banane' || id === 'gr-limun') {
    return { Icon: Apple, bg: 'bg-emerald-400/18 border-emerald-300/45', color: 'text-emerald-200' };
  }
  if (
    id === 'gr-paradajz' ||
    id === 'gr-krastavac' ||
    id === 'gr-krompir' ||
    id === 'gr-luk' ||
    id === 'gr-paprika' ||
    id === 'gr-ajvar'
  ) {
    return { Icon: Carrot, bg: 'bg-emerald-400/18 border-emerald-300/45', color: 'text-emerald-200' };
  }
  if (id === 'gr-sapun' || id === 'gr-deterdzent-sudovi' || id === 'gr-ciscenje') {
    return { Icon: Droplets, bg: 'bg-teal-400/15 border-teal-300/40', color: 'text-teal-200' };
  }

  switch (category) {
    case 'produce':
      return { Icon: Apple, bg: 'bg-emerald-400/18 border-emerald-300/45', color: 'text-emerald-200' };
    case 'bakery':
      return { Icon: Croissant, bg: 'bg-[#D4AF37]/18 border-[#F2CF5E]/45', color: 'text-[#F7DC80]' };
    case 'meat':
      return { Icon: Beef, bg: 'bg-red-500/18 border-red-400/40', color: 'text-red-200' };
    case 'dairy':
      return { Icon: Milk, bg: 'bg-sky-400/15 border-sky-300/40', color: 'text-sky-200' };
    case 'drinks':
      return { Icon: CupSoda, bg: 'bg-cyan-400/15 border-cyan-300/40', color: 'text-cyan-200' };
    case 'household':
      return { Icon: Sparkles, bg: 'bg-teal-400/15 border-teal-300/40', color: 'text-teal-200' };
    case 'balkan':
      return { Icon: Flame, bg: 'bg-[#D4AF37]/20 border-[#F2CF5E]/50', color: 'text-[#F7DC80]' };
    case 'pizza':
      return { Icon: Pizza, bg: 'bg-orange-400/18 border-orange-300/45', color: 'text-orange-200' };
    case 'sushi':
      return { Icon: Fish, bg: 'bg-teal-400/18 border-teal-300/45', color: 'text-teal-200' };
    case 'coffee':
      return { Icon: Coffee, bg: 'bg-amber-600/20 border-amber-400/45', color: 'text-amber-300' };
    case 'market':
      return { Icon: ShoppingBag, bg: 'bg-[#14B89A]/18 border-[#2DD4BF]/45', color: 'text-[#5EEAD4]' };
    default:
      return { Icon: UtensilsCrossed, bg: 'bg-[#D4AF37]/18 border-[#D4AF37]/45', color: 'text-[#F3DF99]' };
  }
}

export function GroceryIcon({ itemId, category, size = 'md', className = '' }: GroceryIconProps) {
  const { Icon, bg, color } = getIconSpec(itemId, category);
  const boxClass =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-xl' : 'w-10 h-10 rounded-xl';
  const iconClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center border shrink-0 ${boxClass} ${bg} ${className}`}
    >
      <Icon className={`${iconClass} ${color}`} strokeWidth={2} />
    </span>
  );
}
