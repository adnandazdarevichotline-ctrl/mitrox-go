import { useState } from 'react';
import { Banknote, CreditCard, Minus, Plus, ShoppingBag, Trash2, Wallet, X } from 'lucide-react';
import { NEUTRAL_CITY, formatMoney } from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import { evaluatePromoCode } from '../data/restaurants';
import { WORLDWIDE_TEXT } from '../data/worldwideI18n';
import type { CartItem, CityConfig, LangCode, PaymentMethod } from '../types/app';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: LangCode;
  city: CityConfig | null;
  items: CartItem[];
  deliveryAddress: string;
  onChangeDeliveryAddress: (addr: string) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  payment: PaymentMethod;
  onSelectPayment: (pm: PaymentMethod) => void;
  walletBalance: number;
  onCheckout: (params: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    promoCode?: string;
    tip: number;
    total: number;
  }) => void;
  onBrowseFood: () => void;
  t: TranslationStrings;
}

export function CartDrawer({
  open,
  onClose,
  lang,
  city,
  items,
  deliveryAddress,
  onChangeDeliveryAddress,
  onUpdateQty,
  onRemoveItem,
  payment,
  onSelectPayment,
  walletBalance,
  onCheckout,
  onBrowseFood,
  t,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoErrorKey, setPromoErrorKey] = useState<string | null>(null);
  const [tip, setTip] = useState<number>(2);
  const [walletError, setWalletError] = useState(false);
  const [addressError, setAddressError] = useState(false);

  if (!open) return null;

  const activeCity = city ?? NEUTRAL_CITY;
  const w = WORLDWIDE_TEXT[lang];
  const mult = activeCity.currency === 'CHF' ? 1.35 : 1;
  const scale = (v: number) => Number((v * mult).toFixed(2));

  const subtotal = Number(
    items
      .reduce(
        (sum, ci) =>
          sum +
          (scale(ci.item.price) + ci.extras.reduce((eSum, e) => eSum + scale(e.price), 0)) *
            ci.quantity,
        0
      )
      .toFixed(2)
  );
  const deliveryFee = items.length > 0 ? scale(items[0].deliveryFee) : 0;
  const promoEval = appliedPromo ? evaluatePromoCode(appliedPromo, subtotal, deliveryFee) : null;
  const discount = promoEval?.valid ? promoEval.discount : 0;
  const total = Number(Math.max(0, subtotal + deliveryFee - discount + (items.length ? tip : 0)).toFixed(2));

  function handleApplyPromo() {
    const res = evaluatePromoCode(promoInput, subtotal, deliveryFee);
    if (res.valid) {
      setAppliedPromo(res.normalized);
      setPromoErrorKey(null);
    } else {
      setAppliedPromo('');
      setPromoErrorKey(res.reasonKey || 'promoInvalid');
    }
  }

  function handlePlaceOrder() {
    if (items.length === 0) return;
    if (!deliveryAddress.trim()) {
      setAddressError(true);
      return;
    }
    setAddressError(false);
    if (payment === 'wallet' && walletBalance < total) {
      setWalletError(true);
      return;
    }
    setWalletError(false);
    onCheckout({
      subtotal,
      deliveryFee,
      discount,
      promoCode: promoEval?.valid ? promoEval.normalized : undefined,
      tip,
      total,
    });
    setPromoInput('');
    setAppliedPromo('');
    setPromoErrorKey(null);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.yourCart}
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[100vw] sm:max-w-[420px] h-full bg-[#0D0D11] border-l border-[#24222A] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#222028]">
          <div>
            <h2 className="text-base font-semibold text-[#F5F2EB]">{t.yourCart}</h2>
            {items.length > 0 && (
              <p className="text-xs text-[#A8A29E] mt-0.5">{items[0].restaurantName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 rounded-lg hover:bg-[#181820] flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="w-10 h-10 text-[#57534E] mb-3" />
            <p className="text-sm font-semibold text-[#F5F2EB]">{t.cartEmpty}</p>
            <p className="text-xs text-[#A8A29E] mt-1 max-w-xs">{t.cartEmptySub}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseFood();
              }}
              className="mt-5 min-h-[42px] px-5 rounded-xl border border-[#D4AF37]/45 text-xs font-semibold text-[#E6C768] hover:bg-[#D4AF37]/10 cursor-pointer"
            >
              {t.browseFood}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Items */}
              <div className="divide-y divide-[#1E1D24]">
                {items.map((ci) => {
                  const unit =
                    scale(ci.item.price) +
                    ci.extras.reduce((s, e) => s + scale(e.price), 0);
                  return (
                    <div key={ci.key} className="py-3.5 first:pt-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F5F2EB]">{ci.item.name}</p>
                          {ci.extras.length > 0 && (
                            <p className="text-xs text-[#8A847E] mt-0.5">
                              + {ci.extras.map((e) => e.name).join(', ')}
                            </p>
                          )}
                          {ci.note && (
                            <p className="text-xs text-[#8A847E] italic mt-0.5">“{ci.note}”</p>
                          )}
                        </div>
                        <span className="text-xs font-semibold font-mono-num text-[#E6C768] shrink-0">
                          {formatMoney(unit * ci.quantity, activeCity.currencySymbol)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center rounded-lg bg-[#14141A] border border-[#24222A]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(ci.key, -1)}
                            aria-label="Decrease"
                            className="w-8 h-8 flex items-center justify-center text-[#D6D2C9] hover:text-[#F5F2EB] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-mono-num">
                            {ci.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(ci.key, 1)}
                            aria-label="Increase"
                            className="w-8 h-8 flex items-center justify-center text-[#D6D2C9] hover:text-[#F5F2EB] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(ci.key)}
                          aria-label={t.remove}
                          className="inline-flex items-center gap-1 text-xs text-[#8A847E] hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.remove}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery address */}
              <div className="pt-4 border-t border-[#222028]">
                <label htmlFor="cart-address" className="block text-xs text-[#A8A29E] mb-1.5">
                  {t.deliverTo}
                </label>
                <input
                  id="cart-address"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => {
                    onChangeDeliveryAddress(e.target.value);
                    if (addressError) setAddressError(false);
                  }}
                  placeholder={w.addressPlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#101014] border border-[#26242C] focus:border-[#D4AF37]/60 px-3 text-xs text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
                {addressError && (
                  <p className="text-xs text-amber-300 mt-1.5">{w.addressRequiredHint}</p>
                )}
              </div>

              {/* Promo Code */}
              <div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t.promoPlaceholder}
                    className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#101014] border border-[#26242C] focus:border-[#D4AF37]/60 px-3 text-xs text-[#F5F2EB] placeholder:text-[#78716C] outline-none uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="min-h-[42px] px-4 rounded-xl bg-[#181820] hover:bg-[#22222C] border border-[#2A2832] text-xs font-semibold text-[#F5F2EB] whitespace-nowrap cursor-pointer"
                  >
                    {t.apply}
                  </button>
                </div>
                {appliedPromo && promoEval?.valid && (
                  <p className="text-xs text-[#2DD4BF] mt-1.5">
                    {t.promoApplied}: {appliedPromo}
                  </p>
                )}
                {promoErrorKey && (
                  <p className="text-xs text-amber-300 mt-1.5">
                    {t[promoErrorKey as keyof TranslationStrings]}
                  </p>
                )}
                <p className="text-[11px] text-[#8A847E] mt-1.5 font-mono-num">{t.promoHint}</p>
              </div>

              {/* Courier Tip */}
              <div>
                <p className="text-xs text-[#A8A29E] mb-2">{t.courierTip}</p>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 2, 3, 5].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setTip(amount)}
                      className={`min-h-[38px] rounded-lg text-xs font-mono-num font-medium transition-colors cursor-pointer ${
                        tip === amount
                          ? 'bg-[#D4AF37]/18 border border-[#D4AF37]/55 text-[#E6C768]'
                          : 'bg-[#101014] border border-[#24222A] text-[#D6D2C9] hover:text-[#F5F2EB]'
                      }`}
                    >
                      {amount === 0 ? '0' : `${activeCity.currencySymbol}${amount}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment method */}
              <div>
                <p className="text-xs text-[#A8A29E] mb-2">{t.paymentMethod}</p>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#09090C] border border-[#222028]">
                  {(
                    [
                      { id: 'wallet', label: t.payWallet, icon: Wallet },
                      { id: 'card', label: t.payCard, icon: CreditCard },
                      { id: 'cash', label: t.payCash, icon: Banknote },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.icon;
                    const active = payment === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => {
                          onSelectPayment(pm.id);
                          setWalletError(false);
                        }}
                        className={`inline-flex items-center justify-center gap-1 min-h-[38px] px-1.5 rounded-lg text-[11px] font-medium truncate cursor-pointer ${
                          active ? 'bg-[#191921] text-[#E6C768]' : 'text-[#A8A29E]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
                {walletError && (
                  <p className="text-xs text-amber-300 mt-1.5">{t.insufficientWallet}</p>
                )}
              </div>
            </div>

            {/* Footer Totals & Checkout */}
            <div className="border-t border-[#222028] bg-[#0A0A0D] px-5 py-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#A8A29E]">
                <span>{t.subtotal}</span>
                <span className="font-mono-num text-[#F5F2EB]">
                  {formatMoney(subtotal, activeCity.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-[#A8A29E]">
                <span>{t.delivery}</span>
                <span className="font-mono-num text-[#F5F2EB]">
                  {formatMoney(deliveryFee, activeCity.currencySymbol)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2DD4BF]">
                  <span>{t.discount}</span>
                  <span className="font-mono-num">
                    −{formatMoney(discount, activeCity.currencySymbol)}
                  </span>
                </div>
              )}
              {tip > 0 && (
                <div className="flex justify-between text-[#A8A29E]">
                  <span>{t.tip}</span>
                  <span className="font-mono-num text-[#F5F2EB]">
                    {formatMoney(tip, activeCity.currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2.5 border-t border-[#222028] text-sm font-semibold text-[#F5F2EB]">
                <span>{t.total}</span>
                <span className="font-mono-num text-[#E6C768]">
                  {formatMoney(total, activeCity.currencySymbol)}
                </span>
              </div>
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="mt-3 w-full min-h-[48px] rounded-xl gold-surface text-[#070709] text-sm font-semibold transition-transform active:scale-[0.99] cursor-pointer"
              >
                {t.placeOrder} · {formatMoney(total, activeCity.currencySymbol)}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
