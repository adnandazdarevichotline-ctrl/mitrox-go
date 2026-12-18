import { useMemo, useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { formatMoney } from '../data/cities';
import {
  GROCERY_CATEGORIES,
  GROCERY_ITEMS,
  GROCERY_STORE_ID,
  GROCERY_STORE_RESTAURANT,
  getGroceryLabel,
  getGrocerySecondaryLabel,
  groceryItemToMenuItem,
  normalizeGroceryText,
} from '../data/grocery';
import { UPGRADE_TEXT } from '../data/i18nUpgrade';
import type { TranslationStrings } from '../data/i18n';
import type {
  CartItem,
  CityConfig,
  DishExtra,
  GroceryCategory,
  GroceryItem,
  LangCode,
  MenuItem,
  Restaurant,
} from '../types/app';
import { MediaImage } from './BrandMark';
import { launchFlyToBasket } from './FlyToBasketOverlay';
import { GroceryIcon } from './GroceryIcon';

interface SupermarketHubProps {
  city: CityConfig;
  lang: LangCode;
  cart: CartItem[];
  onAddToCart: (
    restaurant: Restaurant,
    item: MenuItem,
    extras: DishExtra[],
    quantity: number,
    note: string
  ) => void;
  onUpdateCartQty: (key: string, delta: number) => void;
  onOpenCart: () => void;
  t: TranslationStrings;
}

export function SupermarketHub({
  city,
  lang,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
  t,
}: SupermarketHubProps) {
  const [category, setCategory] = useState<GroceryCategory>('all');
  const [query, setQuery] = useState('');
  const u = UPGRADE_TEXT[lang];

  const mult = city.currency === 'CHF' ? 1.35 : 1;
  const scale = (eur: number) => Number((eur * mult).toFixed(2));

  const cartQtyById = useMemo(() => {
    const map = new Map<string, { key: string; qty: number }>();
    for (const ci of cart) {
      if (ci.restaurantId === GROCERY_STORE_ID) {
        const prev = map.get(ci.item.id);
        map.set(ci.item.id, { key: ci.key, qty: (prev?.qty ?? 0) + ci.quantity });
      }
    }
    return map;
  }, [cart]);

  const supermarketTotalCount = useMemo(() => {
    let count = 0;
    for (const v of cartQtyById.values()) count += v.qty;
    return count;
  }, [cartQtyById]);

  const filteredItems = useMemo(() => {
    const q = normalizeGroceryText(query.trim());
    return GROCERY_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        normalizeGroceryText(getGroceryLabel(item, lang)).includes(q) ||
        normalizeGroceryText(item.nameBhs).includes(q) ||
        normalizeGroceryText(item.nameDe).includes(q) ||
        normalizeGroceryText(item.nameEn).includes(q) ||
        item.keywords.some((kw) => normalizeGroceryText(kw).includes(q))
      );
    });
  }, [category, query, lang]);

  const categories: GroceryCategory[] = ['all', ...GROCERY_CATEGORIES];

  function handleQuickAdd(item: GroceryItem, fromEl?: HTMLElement | null) {
    launchFlyToBasket({
      itemId: item.id,
      category: item.category,
      label: getGroceryLabel(item, lang),
      quantity: 1,
      fromRect: fromEl?.getBoundingClientRect() ?? null,
      target: 'main',
    });
    onAddToCart(GROCERY_STORE_RESTAURANT, groceryItemToMenuItem(item, lang), [], 1, '');
  }

  return (
    <div className="space-y-6">
      {/* Editorial Header Banner */}
      <div className="rounded-2xl overflow-hidden border border-[#24222A] bg-[#101014] grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 aspect-[16/9] md:aspect-auto md:min-h-[190px]">
          <MediaImage
            src={GROCERY_STORE_RESTAURANT.image}
            alt={u.supermarketTitle}
            monogram="MF"
            accentTone="jade"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#2DD4BF]">{u.nationwideBadge}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-1 leading-tight">
            {u.supermarketTitle}
          </h2>
          <p className="text-sm text-[#A8A29E] mt-2 leading-relaxed">{u.supermarketSub}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <p className="text-xs text-[#D6D2C9] font-mono-num leading-relaxed">
              {u.supermarketDeliveryMeta} · {GROCERY_ITEMS.length} {u.itemsCount}
            </p>
            {supermarketTotalCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl gold-surface text-[#070709] text-xs font-semibold cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {u.supermarketViewCart} ({supermarketTotalCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={u.supermarketSearchPlaceholder}
          className="w-full min-h-[46px] rounded-xl bg-[#101014] border border-[#24222A] focus:border-[#14B89A]/60 pl-10 pr-10 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 w-8 h-8 flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 6 Grocery Category Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={u.supermarketTitle}>
        {categories.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-left leading-snug transition-colors cursor-pointer ${
                active
                  ? 'bg-[#14B89A] text-[#05100F] font-semibold'
                  : 'bg-[#101014] text-[#D6D2C9] hover:text-[#F5F2EB] border border-[#24222A] hover:border-[#34313D]'
              }`}
            >
              {u.groceryCats[cat]}
            </button>
          );
        })}
      </div>

      {/* Product Grid — untruncated mobile typography */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#24222A] bg-[#101014] py-12 px-5 text-center">
          <p className="text-sm text-[#D6D2C9]">{u.supermarketEmpty}</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="mt-4 inline-flex items-center min-h-[40px] px-4 rounded-xl border border-[#D4AF37]/45 text-xs font-semibold text-[#E6C768] cursor-pointer"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const inCart = cartQtyById.get(item.id);
            const price = scale(item.priceEur);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#101014] border border-[#24222A] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <GroceryIcon itemId={item.id} category={item.category} size="md" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[11px] text-[#8A847E] leading-snug">
                        {u.groceryCats[item.category]}
                        {item.balkanSpecialty ? ` · ${u.supermarketBalkanTag}` : ''}
                      </p>
                      <span className="text-[11px] font-mono-num text-[#A8A29E] whitespace-nowrap shrink-0">
                        {item.unit}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#F5F2EB] mt-1 leading-snug break-words">
                      {getGroceryLabel(item, lang)}
                    </h3>
                    <p className="text-xs text-[#A8A29E] mt-0.5 leading-snug break-words">
                      {getGrocerySecondaryLabel(item, lang)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#1D1C23]">
                  <span className="text-base font-semibold text-[#E6C768] font-mono-num">
                    {formatMoney(price, city.currencySymbol)}
                  </span>

                  {inCart ? (
                    <div className="inline-flex items-center rounded-xl bg-[#0A0A0D] border border-[#14B89A]/50">
                      <button
                        type="button"
                        onClick={() => onUpdateCartQty(inCart.key, -1)}
                        aria-label={`Remove one ${getGroceryLabel(item, lang)}`}
                        className="w-10 h-10 flex items-center justify-center text-[#F5F2EB] hover:text-[#2DD4BF] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold font-mono-num text-[#2DD4BF]">
                        {inCart.qty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          launchFlyToBasket({
                            itemId: item.id,
                            category: item.category,
                            label: getGroceryLabel(item, lang),
                            quantity: 1,
                            fromRect: e.currentTarget.getBoundingClientRect(),
                            target: 'main',
                          });
                          onUpdateCartQty(inCart.key, 1);
                        }}
                        aria-label={`Add one ${getGroceryLabel(item, lang)}`}
                        className="w-10 h-10 flex items-center justify-center text-[#F5F2EB] hover:text-[#2DD4BF] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(item, e.currentTarget)}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#16161C] hover:bg-[#D4AF37] border border-[#2A2832] hover:border-[#D4AF37] text-xs font-semibold text-[#F5F2EB] hover:text-[#070709] transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.add}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
