import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Languages,
  Loader2,
  LocateFixed,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { NEUTRAL_CITY, formatMoney } from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import { UPGRADE_TEXT } from '../data/i18nUpgrade';
import { RESTAURANTS } from '../data/restaurants';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type {
  CartItem,
  ChatMessage,
  CityConfig,
  DishExtra,
  ExpressView,
  FoodCategory,
  FoodOrder,
  LangCode,
  MenuItem,
  OrderStatus,
  Restaurant,
} from '../types/app';
import { MediaImage } from './BrandMark';
import { launchFlyToBasket } from './FlyToBasketOverlay';
import { LiveInterpreter } from './LiveInterpreter';
import { SupermarketHub } from './SupermarketHub';
import { TranslatedChat } from './TranslatedChat';

import {
  type SpeechRecognitionLike,
  getLangMeta,
  getSpeechRecognitionCtor,
  playArcadeClick,
} from '../utils/speech';

interface ExpressModuleProps {
  city: CityConfig | null;
  lang: LangCode;
  expressView: ExpressView;
  onChangeExpressView: (view: ExpressView) => void;
  deliveryAddress: string;
  onChangeDeliveryAddress: (val: string) => void;
  onCommitDeliveryAddress?: (val: string) => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  category: FoodCategory;
  onChangeCategory: (cat: FoodCategory) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  selectedRestaurantId: string | null;
  onSelectRestaurant: (id: string | null) => void;
  cart: CartItem[];
  onAddToCart: (
    restaurant: Restaurant,
    item: MenuItem,
    extras: DishExtra[],
    quantity: number,
    note: string
  ) => void;
  onUpdateCartQty: (key: string, delta: number) => void;
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  activeOrder: FoodOrder | null;
  onAdvanceOrder: () => void;
  onFinishOrder: () => void;
  onAppendOrderMessages: (msgs: ChatMessage[]) => void;
  t: TranslationStrings;
}

const ORDER_STEPS: OrderStatus[] = ['confirmed', 'preparing', 'picked_up', 'arriving'];

export function ExpressModule({
  city,
  lang,
  expressView,
  onChangeExpressView,
  deliveryAddress,
  onChangeDeliveryAddress,
  onCommitDeliveryAddress,
  onRequestGps,
  gpsLoading,
  category,
  onChangeCategory,
  searchQuery,
  onChangeSearchQuery,
  selectedRestaurantId,
  onSelectRestaurant,
  cart,
  onAddToCart,
  onUpdateCartQty,
  cartCount,
  cartSubtotal,
  onOpenCart,
  activeOrder,
  onAdvanceOrder,
  onFinishOrder,
  onAppendOrderMessages,
  t,
}: ExpressModuleProps) {
  const activeCity = city ?? NEUTRAL_CITY;
  const u = UPGRADE_TEXT[lang];
  const w = WORLDWIDE_TEXT[lang];
  const [customizing, setCustomizing] = useState<{
    restaurant: Restaurant;
    item: MenuItem;
  } | null>(null);
  const [chosenExtras, setChosenExtras] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [commTab, setCommTab] = useState<'chat' | 'interpreter'>('chat');
  const [voiceListening, setVoiceListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  function toggleVoiceAddress() {
    playArcadeClick(!voiceListening);
    if (voiceListening) {
      recRef.current?.stop();
      setVoiceListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = getLangMeta(lang).bcp47;
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let finalText = '';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript ?? '';
          combined += piece;
          if (event.results[i].isFinal) finalText += ` ${piece}`;
        }
        onChangeDeliveryAddress(combined.trim());
      };
      rec.onerror = () => setVoiceListening(false);
      rec.onend = () => {
        setVoiceListening(false);
        const cleaned = finalText.trim();
        if (cleaned) {
          onChangeDeliveryAddress(cleaned);
          onCommitDeliveryAddress?.(cleaned);
        }
      };
      recRef.current = rec;
      rec.start();
      setVoiceListening(true);
    } catch {
      setVoiceListening(false);
    }
  }

  const scalePrice = (eurPrice: number) =>
    Number((eurPrice * (activeCity.currency === 'CHF' ? 1.35 : 1)).toFixed(2));

  const categoryLabel = (cat: FoodCategory) => {
    if (cat === 'balkan') return t.catBalkan;
    if (cat === 'pizza') return t.catPizza;
    if (cat === 'sushi') return t.catSushi;
    if (cat === 'market') return t.catMarket;
    if (cat === 'coffee') return t.catCoffee;
    return t.catAll;
  };

  const orderStepLabel = (st: OrderStatus) => {
    if (st === 'confirmed') return t.orderStepConfirmed;
    if (st === 'preparing') return t.orderStepPreparing;
    if (st === 'picked_up') return t.orderStepPickedUp;
    return t.orderStepArriving;
  };

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESTAURANTS.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (!q) return true;
      const tagline = (t[r.taglineKey as keyof TranslationStrings] || '').toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        tagline.includes(q) ||
        categoryLabel(r.category).toLowerCase().includes(q) ||
        r.items.some(
          (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
        )
      );
    });
  }, [category, searchQuery, t]);

  const selectedRestaurant = selectedRestaurantId
    ? RESTAURANTS.find((r) => r.id === selectedRestaurantId) ?? null
    : null;

  function openCustomize(restaurant: Restaurant, item: MenuItem) {
    setCustomizing({ restaurant, item });
    setChosenExtras([]);
    setQty(1);
    setNote('');
  }

  function confirmAdd(fromEl?: HTMLElement | null) {
    if (!customizing) return;
    const extras = customizing.item.extras.filter((ex) => chosenExtras.includes(ex.id));
    launchFlyToBasket({
      itemId: customizing.item.id,
      category: customizing.restaurant.category,
      label: customizing.item.name,
      quantity: qty,
      fromRect: fromEl?.getBoundingClientRect() ?? null,
      target: 'main',
    });
    onAddToCart(customizing.restaurant, customizing.item, extras, qty, note.trim());
    setCustomizing(null);
  }

  // Live Order Tracker view when an active order exists and user isn't browsing a menu or supermarket
  if (activeOrder && !selectedRestaurant && expressView === 'restaurants') {
    const stepIndex = ORDER_STEPS.indexOf(activeOrder.status);
    const isFinal = activeOrder.status === 'arriving';

    return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Progress + Courier Chat */}
        <div className="lg:col-span-7 rounded-2xl bg-[#101014] border border-[#24222A] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#2DD4BF]">{t.liveOrderTitle}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-0.5 leading-tight">
                {orderStepLabel(activeOrder.status)}
              </h2>
              <p className="text-xs text-[#A8A29E] mt-1">
                {activeOrder.restaurantName} · {t.orderNumber} {activeOrder.id}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-[#8A847E]">ETA</p>
              <p className="text-lg font-semibold text-[#E6C768] font-mono-num">
                {Math.max(2, activeOrder.etaMin - stepIndex * 6)} min
              </p>
            </div>
          </div>

          {/* 4-Step Emerald-Turquoise Timeline */}
          <div className="mt-6 pb-6 border-b border-[#222028]">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ORDER_STEPS.map((st, idx) => {
                const done = idx <= stepIndex;
                const current = idx === stepIndex;
                return (
                  <div key={st} className="min-w-0">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        done ? 'bg-[#14B89A]' : 'bg-[#26242C]'
                      }`}
                    />
                    <p
                      className={`text-xs leading-snug mt-2 ${
                        current
                          ? 'text-[#5EEAD4] font-semibold'
                          : done
                            ? 'text-[#E7E3DA]'
                            : 'text-[#78716C]'
                      }`}
                    >
                      {orderStepLabel(st)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {!isFinal ? (
                <button
                  type="button"
                  onClick={onAdvanceOrder}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#14B89A]/15 hover:bg-[#14B89A]/25 border border-[#14B89A]/35 text-[#5EEAD4] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{t.advanceStatus}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFinishOrder}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl gold-surface text-[#070709] text-xs font-semibold transition-transform active:scale-[0.99] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{t.newOrder}</span>
                </button>
              )}
            </div>
          </div>

          {/* Courier details */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#181820] border border-[#14B89A]/40 flex items-center justify-center shrink-0">
                <span className="font-display text-base font-semibold text-[#5EEAD4]">
                  {activeOrder.courierName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F5F2EB] truncate">
                  {activeOrder.courierName}
                </p>
                <p className="text-xs text-[#A8A29E] font-mono-num">
                  <span className="text-[#E6C768]">★ {activeOrder.courierRating.toFixed(2)}</span>
                  <span className="mx-1.5 text-[#57534E]">·</span>
                  <span>{activeOrder.courierVehicle}</span>
                </p>
              </div>
            </div>
            <p className="text-xs text-[#A8A29E] truncate max-w-[160px] text-right">
              {activeOrder.address}
            </p>
          </div>

          {/* Direct Courier Chat / Live Two-Way Voice Interpreter */}
          <div className="space-y-3 pt-2 border-t border-[#222028]">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0A0A0D] border border-[#222028]">
              <button
                type="button"
                onClick={() => setCommTab('chat')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  commTab === 'chat'
                    ? 'bg-[#1A1A23] text-[#F3DF99]'
                    : 'text-[#A8A29E] hover:text-[#F5F2EB]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{u.chatTab}</span>
              </button>
              <button
                type="button"
                onClick={() => setCommTab('interpreter')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  commTab === 'interpreter'
                    ? 'bg-[#102927] text-[#5EEAD4] border border-[#14B89A]/45'
                    : 'text-[#A8A29E] hover:text-[#F5F2EB]'
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{u.liveInterpreterTab}</span>
              </button>
            </div>

            {commTab === 'chat' ? (
              <TranslatedChat
                role="courier"
                personName={activeOrder.courierName}
                statusLabel={orderStepLabel(activeOrder.status)}
                userLang={lang}
                messages={activeOrder.messages}
                onAppendMessages={onAppendOrderMessages}
                t={t}
              />
            ) : (
              <LiveInterpreter lang={lang} variant="compact" context="courier" />
            )}
          </div>
        </div>

        {/* Right: Receipt Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101014] border border-[#24222A] p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-[#F5F2EB]">{t.orderSummary}</h3>
          <p className="text-xs text-[#A8A29E] mt-1">{activeOrder.restaurantName}</p>

          <div className="mt-4 divide-y divide-[#1E1D24] border-y border-[#1E1D24]">
            {activeOrder.items.map((ci) => {
              const unit =
                scalePrice(ci.item.price) +
                ci.extras.reduce((sum, e) => sum + scalePrice(e.price), 0);
              return (
                <div key={ci.key} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-[#F5F2EB] font-medium">
                      <span className="font-mono-num text-[#D4AF37] mr-1.5">{ci.quantity}×</span>
                      {ci.item.name}
                    </p>
                    {ci.extras.length > 0 && (
                      <p className="text-[#8A847E] mt-0.5">
                        + {ci.extras.map((e) => e.name).join(', ')}
                      </p>
                    )}
                    {ci.note && <p className="text-[#8A847E] italic mt-0.5">“{ci.note}”</p>}
                  </div>
                  <span className="font-mono-num text-[#E7E3DA] shrink-0">
                    {formatMoney(unit * ci.quantity, activeOrder.currencySymbol)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 text-xs text-[#A8A29E]">
            <div className="flex justify-between">
              <span>{t.subtotal}</span>
              <span className="font-mono-num text-[#F5F2EB]">
                {formatMoney(activeOrder.subtotal, activeOrder.currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{t.delivery}</span>
              <span className="font-mono-num text-[#F5F2EB]">
                {formatMoney(activeOrder.deliveryFee, activeOrder.currencySymbol)}
              </span>
            </div>
            {activeOrder.discount > 0 && (
              <div className="flex justify-between text-[#2DD4BF]">
                <span>
                  {t.discount} ({activeOrder.promoCode})
                </span>
                <span className="font-mono-num">
                  −{formatMoney(activeOrder.discount, activeOrder.currencySymbol)}
                </span>
              </div>
            )}
            {activeOrder.tip > 0 && (
              <div className="flex justify-between">
                <span>{t.tip}</span>
                <span className="font-mono-num text-[#F5F2EB]">
                  {formatMoney(activeOrder.tip, activeOrder.currencySymbol)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t border-[#222028] text-sm font-semibold text-[#F5F2EB]">
              <span>{t.total}</span>
              <span className="font-mono-num text-[#E6C768]">
                {formatMoney(activeOrder.total, activeOrder.currencySymbol)}
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Restaurant Menu View
  if (selectedRestaurant) {
    const sections = Array.from(new Set(selectedRestaurant.items.map((i) => i.section)));

    return (
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectRestaurant(null)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3 -ml-3 rounded-lg text-sm text-[#D6D2C9] hover:text-[#E6C768] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToRestaurants}</span>
          </button>

          {cartCount > 0 && (
            <button
              type="button"
              data-basket-target="main"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl gold-surface text-[#070709] text-xs font-semibold cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {t.cart} ({cartCount}) · {formatMoney(cartSubtotal, activeCity.currencySymbol)}
              </span>
            </button>
          )}
        </div>

        {/* Venue Header */}
        <div className="rounded-2xl overflow-hidden border border-[#24222A] bg-[#101014] grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[220px]">
            <MediaImage
              src={selectedRestaurant.image}
              alt={selectedRestaurant.name}
              monogram={selectedRestaurant.monogram}
              accentTone={selectedRestaurant.accentTone}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs text-[#A8A29E]">{categoryLabel(selectedRestaurant.category)}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB] mt-1 leading-tight">
              {selectedRestaurant.name}
            </h2>
            <p className="text-sm text-[#A8A29E] mt-2">
              {t[selectedRestaurant.taglineKey as keyof TranslationStrings]}
            </p>
            <p className="text-xs text-[#D6D2C9] mt-4 font-mono-num">
              <span className="text-[#E6C768]">★ {selectedRestaurant.rating.toFixed(1)}</span>
              <span className="text-[#8A847E] ml-1">
                ({selectedRestaurant.reviewCount} {t.reviews})
              </span>
              <span className="mx-2 text-[#57534E]">·</span>
              <span>{selectedRestaurant.etaRange}</span>
              <span className="mx-2 text-[#57534E]">·</span>
              <span>
                {formatMoney(scalePrice(selectedRestaurant.deliveryFee), activeCity.currencySymbol)}{' '}
                {t.delivery}
              </span>
              <span className="mx-2 text-[#57534E]">·</span>
              <span>
                {t.minOrder}{' '}
                {formatMoney(scalePrice(selectedRestaurant.minOrder), activeCity.currencySymbol)}
              </span>
            </p>
          </div>
        </div>

        {/* Menu Sections */}
        <div className="space-y-8">
          {sections.map((section) => (
            <div key={section}>
              <h3 className="text-base font-semibold text-[#F5F2EB] pb-3 border-b border-[#222028]">
                {section}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y divide-[#1D1C23] md:divide-y-0">
                {selectedRestaurant.items
                  .filter((i) => i.section === section)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="py-5 md:border-b md:border-[#1D1C23] flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <h4 className="text-[15px] font-semibold text-[#F5F2EB]">{item.name}</h4>
                          {item.signature && (
                            <span className="text-[11px] font-medium text-[#D4AF37]">
                              {t.signature}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#A8A29E] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                        <p className="text-sm font-semibold text-[#E6C768] font-mono-num mt-2.5">
                          {formatMoney(scalePrice(item.price), activeCity.currencySymbol)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCustomize(selectedRestaurant, item)}
                        className="inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-xl bg-[#16161C] hover:bg-[#D4AF37] border border-[#2A2832] hover:border-[#D4AF37] text-xs font-semibold text-[#F5F2EB] hover:text-[#070709] transition-colors shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.add}</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Customization Modal */}
        {customizing && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.customizeDish}
            onClick={() => setCustomizing(null)}
          >
            <div
              className="w-full max-w-[100vw] sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#101014] border border-[#26242C] p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#A8A29E]">{customizing.restaurant.name}</p>
                  <h3 className="text-lg font-semibold text-[#F5F2EB] mt-0.5">
                    {customizing.item.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomizing(null)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-lg hover:bg-[#1A1A22] flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#A8A29E] mt-2 leading-relaxed">
                {customizing.item.description}
              </p>

              {customizing.item.extras.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-xs font-semibold text-[#F5F2EB] mb-2">{t.extrasLabel}</h4>
                  <div className="divide-y divide-[#1E1D24] border-y border-[#1E1D24]">
                    {customizing.item.extras.map((ex) => {
                      const checked = chosenExtras.includes(ex.id);
                      return (
                        <label
                          key={ex.id}
                          className="flex items-center justify-between gap-3 py-3 cursor-pointer text-xs"
                        >
                          <span className="inline-flex items-center gap-2.5 text-[#E7E3DA]">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setChosenExtras((prev) =>
                                  prev.includes(ex.id)
                                    ? prev.filter((id) => id !== ex.id)
                                    : [...prev, ex.id]
                                )
                              }
                              className="w-4 h-4 accent-[#D4AF37] rounded cursor-pointer"
                            />
                            {ex.name}
                          </span>
                          <span className="font-mono-num text-[#A8A29E]">
                            +{formatMoney(scalePrice(ex.price), activeCity.currencySymbol)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label htmlFor="dish-note" className="block text-xs font-semibold text-[#F5F2EB] mb-1.5">
                  {t.specialNote}
                </label>
                <input
                  id="dish-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={180}
                  placeholder={t.notePlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3 text-xs text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl bg-[#0A0A0D] border border-[#26242C]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-11 flex items-center justify-center text-[#D6D2C9] hover:text-[#F5F2EB] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold font-mono-num">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-11 flex items-center justify-center text-[#D6D2C9] hover:text-[#F5F2EB] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={(e) => confirmAdd(e.currentTarget)}
                  className="flex-1 min-h-[46px] px-4 rounded-xl gold-surface text-[#070709] text-sm font-semibold transition-transform active:scale-[0.99] cursor-pointer"
                >
                  {t.addToCart} ·{' '}
                  {formatMoney(
                    (scalePrice(customizing.item.price) +
                      customizing.item.extras
                        .filter((e) => chosenExtras.includes(e.id))
                        .reduce((s, e) => s + scalePrice(e.price), 0)) *
                      qty,
                    activeCity.currencySymbol
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  // Discovery Hub
  const categories: FoodCategory[] = ['all', 'balkan', 'pizza', 'sushi', 'market', 'coffee'];

  return (
    <section className="space-y-6">
      {/* Sub-switcher: Restaurants vs MITROX Fresh & Supermarket */}
      <div
        role="tablist"
        aria-label="Express catalog"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#101014] border border-[#24222A]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={expressView === 'restaurants'}
          onClick={() => onChangeExpressView('restaurants')}
          className={`min-h-[46px] px-4 py-2 rounded-xl text-sm font-semibold leading-snug transition-colors cursor-pointer ${
            expressView === 'restaurants'
              ? 'bg-[#1D1D25] text-[#F3DF99] border border-[#D4AF37]/40'
              : 'text-[#A8A29E] hover:text-[#F5F2EB]'
          }`}
        >
          {u.expressTabRestaurants}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={expressView === 'supermarket'}
          onClick={() => onChangeExpressView('supermarket')}
          className={`min-h-[46px] px-4 py-2 rounded-xl text-sm font-semibold leading-snug transition-colors cursor-pointer ${
            expressView === 'supermarket'
              ? 'bg-[#102624] text-[#5EEAD4] border border-[#14B89A]/50'
              : 'text-[#A8A29E] hover:text-[#F5F2EB]'
          }`}
        >
          {u.expressTabSupermarket}
        </button>
      </div>

      {/* Delivery address + Search bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className={expressView === 'supermarket' ? 'md:col-span-12 relative flex items-center' : 'md:col-span-5 relative flex items-center'}>
          <MapPin className="w-4 h-4 text-[#14B89A] absolute left-3.5 shrink-0" />
          <input
            type="text"
            value={deliveryAddress}
            onChange={(e) => onChangeDeliveryAddress(e.target.value)}
            onBlur={() => {
              if (deliveryAddress.trim().length >= 3) onCommitDeliveryAddress?.(deliveryAddress.trim());
            }}
            aria-label={t.deliverTo}
            placeholder={w.addressPlaceholder}
            className="w-full min-h-[46px] rounded-xl bg-[#101014] border border-[#24222A] focus:border-[#14B89A]/60 pl-10 pr-20 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
          />
          <button
            type="button"
            onClick={toggleVoiceAddress}
            aria-label={voiceListening ? w.voiceAddressStop : w.voiceAddressStart}
            className={`absolute right-11 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer ${
              voiceListening ? 'bg-[#25D366] text-[#04140B]' : 'text-[#E6C768] hover:bg-[#1A1A22]'
            }`}
          >
            {voiceListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRequestGps}
            disabled={gpsLoading}
            aria-label={w.useGps}
            className="absolute right-2 w-8 h-8 rounded-lg flex items-center justify-center text-[#2DD4BF] hover:bg-[#14302D] disabled:opacity-50 cursor-pointer"
          >
            {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
          </button>
        </div>
        {expressView === 'restaurants' && (
          <div className="md:col-span-7 relative flex items-center">
            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder={t.searchFoodPlaceholder}
              className="w-full min-h-[46px] rounded-xl bg-[#101014] border border-[#24222A] focus:border-[#D4AF37]/60 pl-10 pr-10 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 w-8 h-8 flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {expressView === 'supermarket' ? (
        <SupermarketHub
          city={activeCity}
          lang={lang}
          cart={cart}
          onAddToCart={onAddToCart}
          onUpdateCartQty={onUpdateCartQty}
          onOpenCart={onOpenCart}
          t={t}
        />
      ) : (
        <>
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {categories.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeCategory(cat)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium leading-snug transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#070709] font-semibold'
                  : 'bg-[#101014] text-[#D6D2C9] hover:text-[#F5F2EB] border border-[#24222A] hover:border-[#34313D]'
              }`}
            >
              {categoryLabel(cat)}
            </button>
          );
        })}
      </div>

      {/* Restaurant & Store Grid */}
      {filteredRestaurants.length === 0 ? (
        <div className="rounded-2xl border border-[#24222A] bg-[#101014] py-14 px-6 text-center">
          <p className="text-sm text-[#D6D2C9]">{t.noRestaurantsFound}</p>
          <button
            type="button"
            onClick={() => {
              onChangeCategory('all');
              onChangeSearchQuery('');
            }}
            className="mt-4 inline-flex items-center min-h-[40px] px-4 rounded-xl border border-[#D4AF37]/45 text-xs font-semibold text-[#E6C768] hover:bg-[#D4AF37]/10 cursor-pointer"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((rest) => (
            <button
              key={rest.id}
              type="button"
              onClick={() => onSelectRestaurant(rest.id)}
              className="group text-left rounded-2xl overflow-hidden bg-[#101014] border border-[#24222A] hover:border-[#D4AF37]/40 transition-colors flex flex-col cursor-pointer"
            >
              <div className="w-full aspect-[4/3] overflow-hidden bg-[#14141A]">
                <MediaImage
                  src={rest.image}
                  alt={rest.name}
                  monogram={rest.monogram}
                  accentTone={rest.accentTone}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[16px] font-semibold text-[#F5F2EB] group-hover:text-[#F3DF99] transition-colors leading-snug break-words">
                      {rest.name}
                    </h3>
                    <span className="text-xs font-semibold font-mono-num text-[#E6C768] shrink-0 pt-0.5">
                      ★ {rest.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#A8A29E] mt-1.5 leading-relaxed">
                    {t[rest.taglineKey as keyof TranslationStrings]}
                  </p>
                </div>
                <p className="text-xs text-[#8A847E] font-mono-num mt-3 pt-3 border-t border-[#1D1C23] leading-relaxed">
                  {rest.etaRange} · {formatMoney(scalePrice(rest.deliveryFee), activeCity.currencySymbol)}{' '}
                  {t.delivery} · {t.minOrder}{' '}
                  {formatMoney(scalePrice(rest.minOrder), activeCity.currencySymbol)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
        </>
      )}
    </section>
  );
}
