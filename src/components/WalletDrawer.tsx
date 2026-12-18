import { useState } from 'react';
import { Plus, Wallet, X } from 'lucide-react';
import { formatMoney } from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import type { CityConfig, FoodOrder, RideBooking } from '../types/app';

interface WalletDrawerProps {
  open: boolean;
  onClose: () => void;
  city: CityConfig | null;
  balance: number;
  onTopUp: (amount: number) => void;
  rideHistory: RideBooking[];
  orderHistory: FoodOrder[];
  t: TranslationStrings;
}

export function WalletDrawer({
  open,
  onClose,
  city,
  balance,
  onTopUp,
  rideHistory,
  orderHistory,
  t,
}: WalletDrawerProps) {
  const [tab, setTab] = useState<'rides' | 'orders'>('rides');

  if (!open) return null;

  const currencySymbol = city?.currencySymbol ?? '€';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.walletTitle}
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[100vw] sm:max-w-[400px] h-full bg-[#0D0D11] border-l border-[#24222A] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#222028]">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#D4AF37]" />
            <h2 className="text-sm font-semibold text-[#F5F2EB]">{t.walletTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet"
            className="w-10 h-10 rounded-lg hover:bg-[#181820] flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 border-b border-[#222028] bg-[#101014]">
          <p className="text-xs text-[#A8A29E]">{t.walletBalance}</p>
          <p className="font-display text-4xl font-semibold gold-gradient-text font-mono-num mt-1">
            {formatMoney(balance, currencySymbol)}
          </p>
          <div className="grid grid-cols-3 gap-2 mt-4">
            {[25, 50, 100].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => onTopUp(amt)}
                className="inline-flex items-center justify-center gap-1 min-h-[38px] rounded-lg bg-[#16161C] hover:bg-[#D4AF37]/15 border border-[#2A2832] hover:border-[#D4AF37]/50 text-xs font-mono-num font-medium text-[#E6C768] transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                {currencySymbol}
                {amt}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#09090C] border border-[#222028]">
            <button
              type="button"
              onClick={() => setTab('rides')}
              className={`min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'rides' ? 'bg-[#191921] text-[#E6C768]' : 'text-[#A8A29E]'
              }`}
            >
              {t.rideHistory} ({rideHistory.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'orders' ? 'bg-[#191921] text-[#E6C768]' : 'text-[#A8A29E]'
              }`}
            >
              {t.orderHistory} ({orderHistory.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === 'rides' ? (
            rideHistory.length === 0 ? (
              <p className="text-xs text-[#8A847E] text-center py-10">{t.noRidesYet}</p>
            ) : (
              <div className="divide-y divide-[#1E1D24]">
                {rideHistory.map((r) => (
                  <div key={r.id} className="py-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#F5F2EB]">{r.tierName}</span>
                      <span className="font-mono-num text-[#E6C768] font-semibold">
                        {formatMoney(r.fare, r.currencySymbol)}
                      </span>
                    </div>
                    <p className="text-[#A8A29E] truncate mt-1">
                      {r.pickup} → {r.dropoff}
                    </p>
                    <p className="text-[#8A847E] font-mono-num mt-1">
                      {r.createdAt} · {r.distanceKm.toFixed(1)} km
                      {r.rating ? ` · ★ ${r.rating}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )
          ) : orderHistory.length === 0 ? (
            <p className="text-xs text-[#8A847E] text-center py-10">{t.noOrdersYet}</p>
          ) : (
            <div className="divide-y divide-[#1E1D24]">
              {orderHistory.map((o) => (
                <div key={o.id} className="py-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F5F2EB]">{o.restaurantName}</span>
                    <span className="font-mono-num text-[#E6C768] font-semibold">
                      {formatMoney(o.total, o.currencySymbol)}
                    </span>
                  </div>
                  <p className="text-[#A8A29E] truncate mt-1">
                    {o.items.map((i) => `${i.quantity}× ${i.item.name}`).join(', ')}
                  </p>
                  <p className="text-[#8A847E] font-mono-num mt-1">
                    {o.id} · {o.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
