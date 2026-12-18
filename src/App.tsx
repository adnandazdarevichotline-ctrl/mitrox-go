import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Car,
  ChevronRight,
  Languages,
  ShoppingBag,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { DekiAssistant } from './components/DekiAssistant';
import { ExpressModule } from './components/ExpressModule';
import { FlyToBasketOverlay } from './components/FlyToBasketOverlay';
import { Header } from './components/Header';
import { HomeHub } from './components/HomeHub';
import { LiveInterpreter } from './components/LiveInterpreter';
import { addMedicationReminderFromDeki } from './components/MedicationReminderCard';
import { PartnerModal } from './components/PartnerModal';
import { RideModule } from './components/RideModule';
import { SeniorMode } from './components/SeniorMode';
import { WalletDrawer } from './components/WalletDrawer';
import {
  NEUTRAL_CITY,
  VEHICLE_TIERS,
  computeTierFare,
  computeWorldwideRouteEstimate,
  detectHubCityId,
  formatMoney,
  getCityById,
} from './data/cities';
import { GROCERY_STORE_RESTAURANT, groceryItemToMenuItem } from './data/grocery';
import { TRANSLATIONS } from './data/i18n';
import { UPGRADE_TEXT } from './data/i18nUpgrade';
import { COURIERS } from './data/restaurants';
import { extractCityName, reverseGeocodeWorldwide } from './data/worldwide';
import { WORLDWIDE_TEXT } from './data/worldwideI18n';
import { getLangMeta, isValidLang } from './utils/speech';
import type {
  AppMode,
  AppView,
  CartItem,
  ChatMessage,
  CityId,
  DekiAction,
  DishExtra,
  EmergencyContact,
  ExpressView,
  FoodCategory,
  FoodOrder,
  LangCode,
  MatchedGroceryLine,
  MenuItem,
  OrderStatus,
  PartnerApplication,
  PartnerRole,
  PartnerSession,
  PaymentMethod,
  Restaurant,
  RideBooking,
  RideStatus,
  VehicleTierId,
} from './types/app';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const RIDE_ORDER: RideStatus[] = ['assigned', 'arriving', 'ontrip', 'completed'];
const ORDER_FLOW: OrderStatus[] = ['confirmed', 'preparing', 'picked_up', 'arriving'];

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => {
    const saved = readStorage<unknown>('mx_lang', 'DE');
    return isValidLang(saved) ? saved : 'DE';
  });
  const [view, setView] = useState<AppView>('home');
  const [expressView, setExpressView] = useState<ExpressView>('restaurants');

  // 100% neutral worldwide start — zero pre-filled city, street, or country
  const [savedAddress, setSavedAddress] = useState<string>(() =>
    readStorage<string>('mx_user_address_v2', '')
  );
  const [cityId, setCityId] = useState<CityId | null>(() =>
    readStorage<CityId | null>('mx_city_id_v2', null)
  );
  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(() =>
    readStorage<{ lat: number; lng: number } | null>('mx_user_gps_v2', null)
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>(() =>
    readStorage<EmergencyContact>('mx_emergency_contact', {
      name: '',
      phone: '',
      relation: 'Family',
    })
  );

  const seniorMode = view === 'senior';
  const mode: AppMode = view === 'express' ? 'express' : 'ride';

  const city = useMemo(() => (cityId ? getCityById(cityId) : null), [cityId]);
  const pricingCity = city ?? NEUTRAL_CITY;
  const t = TRANSLATIONS[lang];
  const w = WORLDWIDE_TEXT[lang];

  const [pickup, setPickup] = useState<string>(() => savedAddress);
  const [dropoff, setDropoff] = useState<string>('');
  const [selectedTier, setSelectedTier] = useState<VehicleTierId>('comfort');
  const [payment, setPayment] = useState<PaymentMethod>('wallet');

  const [walletBalance, setWalletBalance] = useState<number>(() =>
    readStorage<number>('mx_wallet', 185)
  );
  const [activeRide, setActiveRide] = useState<RideBooking | null>(() =>
    readStorage<RideBooking | null>('mx_active_ride_v2', null)
  );
  const [rideHistory, setRideHistory] = useState<RideBooking[]>(() =>
    readStorage<RideBooking[]>('mx_ride_history', [])
  );

  // Express state
  const [deliveryAddress, setDeliveryAddress] = useState<string>(() => savedAddress);
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('all');
  const [foodSearch, setFoodSearch] = useState('');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>('mx_cart', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [activeOrder, setActiveOrder] = useState<FoodOrder | null>(() =>
    readStorage<FoodOrder | null>('mx_active_order_v2', null)
  );
  const [orderHistory, setOrderHistory] = useState<FoodOrder[]>(() =>
    readStorage<FoodOrder[]>('mx_order_history', [])
  );

  // Partner & Wallet UI state
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [partnerInitialRole, setPartnerInitialRole] = useState<PartnerRole>('driver');
  const [partnerApps, setPartnerApps] = useState<PartnerApplication[]>(() =>
    readStorage<PartnerApplication[]>('mx_partner_apps', [])
  );
  const [partnerSession, setPartnerSession] = useState<PartnerSession | null>(() =>
    readStorage<PartnerSession | null>('mx_partner_session', null)
  );
  const [walletOpen, setWalletOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    window.localStorage.setItem('mx_lang', JSON.stringify(lang));
    const meta = getLangMeta(lang);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
  }, [lang]);

  useEffect(() => {
    window.localStorage.setItem('mx_user_address_v2', JSON.stringify(savedAddress));
  }, [savedAddress]);

  useEffect(() => {
    window.localStorage.setItem('mx_city_id_v2', JSON.stringify(cityId));
  }, [cityId]);

  useEffect(() => {
    window.localStorage.setItem('mx_user_gps_v2', JSON.stringify(userGps));
  }, [userGps]);

  useEffect(() => {
    window.localStorage.setItem('mx_emergency_contact', JSON.stringify(emergencyContact));
  }, [emergencyContact]);

  useEffect(() => {
    window.localStorage.setItem('mx_wallet', JSON.stringify(walletBalance));
  }, [walletBalance]);

  useEffect(() => {
    window.localStorage.setItem('mx_active_ride_v2', JSON.stringify(activeRide));
  }, [activeRide]);

  useEffect(() => {
    window.localStorage.setItem('mx_ride_history', JSON.stringify(rideHistory));
  }, [rideHistory]);

  useEffect(() => {
    window.localStorage.setItem('mx_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem('mx_active_order_v2', JSON.stringify(activeOrder));
  }, [activeOrder]);

  useEffect(() => {
    window.localStorage.setItem('mx_order_history', JSON.stringify(orderHistory));
  }, [orderHistory]);

  useEffect(() => {
    window.localStorage.setItem('mx_partner_apps', JSON.stringify(partnerApps));
  }, [partnerApps]);

  useEffect(() => {
    window.localStorage.setItem('mx_partner_session', JSON.stringify(partnerSession));
  }, [partnerSession]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }

  function handleSaveAddress(
    addr: string,
    coords?: { lat: number; lng: number } | null
  ) {
    const cleaned = addr.trim();
    if (!cleaned) return;
    setSavedAddress(cleaned);
    const detected = detectHubCityId(cleaned);
    setCityId(detected);
    setPickup(cleaned);
    setDeliveryAddress(cleaned);
    if (coords !== undefined) {
      setUserGps(coords);
    }
    setGpsError(null);
    showToast(`${w.locationSavedToast}: ${cleaned}`);
  }

  function handleCommitFirstAddress(addr: string) {
    const cleaned = addr.trim();
    if (!savedAddress && cleaned.length >= 3) {
      handleSaveAddress(cleaned);
    }
  }

  function handleClearAddress() {
    setSavedAddress('');
    setCityId(null);
    setUserGps(null);
    setPickup('');
    setDeliveryAddress('');
    setGpsError(null);
  }

  function handleRequestGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(w.gpsUnsupported);
      showToast(w.gpsUnsupported);
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserGps(coords);
        void reverseGeocodeWorldwide(coords.lat, coords.lng)
          .then((resolved) => {
            const label = resolved || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
            handleSaveAddress(label, coords);
          })
          .finally(() => {
            setGpsLoading(false);
          });
      },
      () => {
        setGpsError(w.gpsDenied);
        showToast(w.gpsDenied);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 }
    );
  }

  function handleSelectNightlifeVenue(venueLabel: string) {
    const nextPickup = activeRide?.dropoff || savedAddress || pickup;
    setActiveRide(null);
    setPickup(nextPickup);
    setDropoff(venueLabel);
    setView('ride');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`${w.nightlifeUpdatedToast}: ${venueLabel}`);
  }

  // Ride actions
  function bookRide(override?: {
    pickup?: string;
    dropoff?: string;
    tier?: VehicleTierId;
    prioritySenior?: boolean;
    keepMode?: boolean;
    pickupLatLng?: { lat: number; lng: number };
    dropoffLatLng?: { lat: number; lng: number };
  }): RideBooking {
    const pText = (override?.pickup ?? pickup).trim();
    const dText = (override?.dropoff ?? dropoff).trim();
    const tierId = override?.tier ?? selectedTier;
    const tier = VEHICLE_TIERS.find((v) => v.id === tierId) ?? VEHICLE_TIERS[0];

    const est = computeWorldwideRouteEstimate(city, pText, dText, {
      pickupLatLng: override?.pickupLatLng,
      dropoffLatLng: override?.dropoffLatLng,
      anchorLatLng: userGps,
    });
    const fare = computeTierFare(pricingCity, tier, est.distanceKm, est.durationMin);

    if (!savedAddress && pText) {
      handleSaveAddress(pText, override?.pickupLatLng);
    }

    if (payment === 'wallet' && walletBalance >= fare) {
      setWalletBalance((b) => Number((b - fare).toFixed(2)));
    }

    const activeHubId =
      est.from.resolvedCityId ?? cityId ?? detectHubCityId(pText) ?? null;
    const activeHub = activeHubId ? getCityById(activeHubId) : pricingCity;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const booking: RideBooking = {
      id: `#MXR-${Math.floor(1000 + Math.random() * 9000)}`,
      cityId: activeHubId,
      cityLabel: extractCityName(est.from.label) || city?.label || '',
      pickup: est.from.label,
      dropoff: est.to.label,
      pickupCoords: { x: est.from.x, y: est.from.y },
      dropoffCoords: { x: est.to.x, y: est.to.y },
      pickupLatLng: { lat: est.from.lat, lng: est.from.lng },
      dropoffLatLng: { lat: est.to.lat, lng: est.to.lng },
      isIntercity: est.isIntercity,
      mapMode: est.mapMode === 'neutral' ? 'local' : est.mapMode,
      distanceKm: est.distanceKm,
      durationMin: est.durationMin,
      tierId: tier.id,
      tierName: tier.name,
      fare,
      currencySymbol: pricingCity.currencySymbol,
      payment: payment === 'wallet' && walletBalance < fare ? 'card' : payment,
      status: 'assigned',
      driverName: tier.driverName,
      driverRating: tier.driverRating,
      vehicleModel: tier.sampleModel,
      plate: `${activeHub.platePrefix} · ${tier.plateSuffix}`,
      etaMin: override?.prioritySenior ? 3 : 3 + tier.etaOffset,
      createdAt: `${new Date().toLocaleDateString()} ${now}`,
      prioritySenior: override?.prioritySenior,
      messages: [
        {
          id: `init-${Date.now()}`,
          sender: 'partner',
          originalText: `Hallo! Ich bin auf dem Weg zu ${est.from.label}.`,
          translatedText: UPGRADE_TEXT[lang].driverGreeting.replace(
            '{place}',
            est.from.label
          ),
          fromLang: 'DE',
          toLang: lang,
          timestamp: now,
        },
      ],
    };

    setPickup(est.from.label);
    setDropoff(est.to.label);
    setSelectedTier(tierId);
    setActiveRide(booking);
    if (!override?.keepMode) setView('ride');
    return booking;
  }

  function advanceRide() {
    setActiveRide((curr) => {
      if (!curr) return null;
      const idx = RIDE_ORDER.indexOf(curr.status);
      if (idx >= RIDE_ORDER.length - 1) return curr;
      return { ...curr, status: RIDE_ORDER[idx + 1] };
    });
  }

  function cancelRide() {
    if (activeRide && activeRide.payment === 'wallet') {
      setWalletBalance((b) => Number((b + activeRide.fare).toFixed(2)));
    }
    setActiveRide(null);
  }

  function finishRide(rating?: number) {
    if (!activeRide) return;
    setRideHistory((prev) => [{ ...activeRide, rating }, ...prev].slice(0, 20));
    setActiveRide(null);
    showToast(t.thankYouRating);
  }

  function appendRideMessages(msgs: ChatMessage[]) {
    setActiveRide((curr) =>
      curr ? { ...curr, messages: [...curr.messages, ...msgs] } : null
    );
  }

  // Cart & Express actions
  const mult = pricingCity.currency === 'CHF' ? 1.35 : 1;
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = Number(
    cart
      .reduce(
        (s, ci) =>
          s +
          (Number((ci.item.price * mult).toFixed(2)) +
            ci.extras.reduce((es, e) => es + Number((e.price * mult).toFixed(2)), 0)) *
            ci.quantity,
        0
      )
      .toFixed(2)
  );

  function handleAddToCart(
    restaurant: Restaurant,
    item: MenuItem,
    extras: DishExtra[],
    quantity: number,
    note: string
  ) {
    const extraKey = extras
      .map((e) => e.id)
      .sort()
      .join(',');
    const key = `${restaurant.id}::${item.id}::${extraKey}::${note}`;

    setCart((prev) => {
      const differentRestaurant =
        prev.length > 0 && prev[0].restaurantId !== restaurant.id;
      const base = differentRestaurant ? [] : prev;
      if (differentRestaurant) {
        showToast(`${t.replaceCartNotice} ${restaurant.name}`);
      } else {
        showToast(`${quantity}× ${item.name} · ${t.cart}`);
      }
      const existing = base.find((c) => c.key === key);
      if (existing) {
        return base.map((c) =>
          c.key === key ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [
        ...base,
        {
          key,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          deliveryFee: restaurant.deliveryFee,
          item,
          extras,
          quantity,
          note,
        },
      ];
    });
  }

  function handleUpdateCartQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  function handleCheckout(params: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    promoCode?: string;
    tip: number;
    total: number;
  }) {
    if (cart.length === 0) return;
    const addr = deliveryAddress.trim();
    if (!addr) return;
    if (!savedAddress) {
      handleSaveAddress(addr);
    }
    if (payment === 'wallet' && walletBalance >= params.total) {
      setWalletBalance((b) => Number((b - params.total).toFixed(2)));
    }
    const courier = COURIERS[Math.floor(Math.random() * COURIERS.length)];
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const order: FoodOrder = {
      id: `#MXE-${Math.floor(1000 + Math.random() * 9000)}`,
      cityId: city?.id ?? null,
      restaurantId: cart[0].restaurantId,
      restaurantName: cart[0].restaurantName,
      address: addr,
      items: cart,
      subtotal: params.subtotal,
      deliveryFee: params.deliveryFee,
      discount: params.discount,
      promoCode: params.promoCode,
      tip: params.tip,
      total: params.total,
      currencySymbol: pricingCity.currencySymbol,
      payment: payment === 'wallet' && walletBalance < params.total ? 'card' : payment,
      status: 'confirmed',
      etaMin: 24,
      courierName: courier.name,
      courierRating: courier.rating,
      courierVehicle: courier.vehicle,
      createdAt: `${new Date().toLocaleDateString()} ${now}`,
      messages: [
        {
          id: `oinit-${Date.now()}`,
          sender: 'partner',
          originalText: `Hallo! Deine Bestellung bei ${cart[0].restaurantName} wurde bestätigt.`,
          translatedText: UPGRADE_TEXT[lang].courierGreeting.replace(
            '{place}',
            cart[0].restaurantName
          ),
          fromLang: 'DE',
          toLang: lang,
          timestamp: now,
        },
      ],
    };

    setActiveOrder(order);
    setCart([]);
    setCartOpen(false);
    setSelectedRestaurantId(null);
    setExpressView('restaurants');
    setView('express');
  }

  function handleConfirmSeniorGroceryOrder(
    lines: MatchedGroceryLine[],
    address: string
  ): FoodOrder {
    const subtotal = Number(lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
    const courier = COURIERS[Math.floor(Math.random() * COURIERS.length)];
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const items: CartItem[] = lines.map((l) => ({
      key: `${GROCERY_STORE_RESTAURANT.id}::${l.item.id}::senior`,
      restaurantId: GROCERY_STORE_RESTAURANT.id,
      restaurantName: GROCERY_STORE_RESTAURANT.name,
      deliveryFee: 0,
      item: groceryItemToMenuItem(l.item, lang),
      extras: [],
      quantity: l.quantity,
      note: 'Senior priority delivery',
    }));

    const order: FoodOrder = {
      id: `#MXS-${Math.floor(1000 + Math.random() * 9000)}`,
      cityId: city?.id ?? null,
      restaurantId: GROCERY_STORE_RESTAURANT.id,
      restaurantName: GROCERY_STORE_RESTAURANT.name,
      address: address.trim(),
      items,
      subtotal,
      deliveryFee: 0,
      discount: 0,
      tip: 0,
      total: subtotal,
      currencySymbol: '€',
      payment: 'cash',
      status: 'confirmed',
      etaMin: 20,
      courierName: courier.name,
      courierRating: courier.rating,
      courierVehicle: courier.vehicle,
      createdAt: `${new Date().toLocaleDateString()} ${now}`,
      prioritySenior: true,
      messages: [],
    };
    setActiveOrder(order);
    return order;
  }

  function advanceOrder() {
    setActiveOrder((curr) => {
      if (!curr) return null;
      const idx = ORDER_FLOW.indexOf(curr.status);
      if (idx >= ORDER_FLOW.length - 1) return curr;
      return { ...curr, status: ORDER_FLOW[idx + 1] };
    });
  }

  function finishOrder() {
    if (!activeOrder) return;
    setOrderHistory((prev) => [activeOrder, ...prev].slice(0, 20));
    setActiveOrder(null);
  }

  function appendOrderMessages(msgs: ChatMessage[]) {
    setActiveOrder((curr) =>
      curr ? { ...curr, messages: [...curr.messages, ...msgs] } : null
    );
  }

  // Deki AI executable action handler
  function handleDekiAction(action: DekiAction) {
    if (action.type === 'SET_RIDE_ROUTE') {
      if (action.pickup) setPickup(action.pickup);
      if (action.dropoff) setDropoff(action.dropoff);
      if (action.tier) setSelectedTier(action.tier);
      setActiveRide(null);
      setView('ride');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.type === 'BOOK_RIDE') {
      bookRide({
        pickup: action.pickup,
        dropoff: action.dropoff,
        tier: action.tier,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.type === 'OPEN_RESTAURANT' && action.restaurantId) {
      setSelectedRestaurantId(action.restaurantId);
      setExpressView('restaurants');
      setView('express');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.type === 'FILTER_FOOD') {
      if (action.category === 'market') {
        setExpressView('supermarket');
      } else {
        setExpressView('restaurants');
        if (action.category) setFoodCategory(action.category);
        setFoodSearch(action.query || '');
      }
      setSelectedRestaurantId(null);
      setView('express');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (action.type === 'SWITCH_MODE' && action.mode) {
      setView(action.mode);
      return;
    }
    if (action.type === 'OPEN_INTERPRETER') {
      openView('interpreter');
      return;
    }
    if (action.type === 'ADD_REMINDER') {
      if (action.reminderTime && action.reminderName) {
        addMedicationReminderFromDeki(action.reminderTime, action.reminderName);
      }
      openView('senior');
      return;
    }
    if (action.type === 'OPEN_REMINDERS') {
      openView('senior');
      return;
    }
    if (action.type === 'OPEN_PARTNER') {
      setPartnerInitialRole(action.partnerRole || 'driver');
      setPartnerOpen(true);
    }
  }

  function openView(next: AppView) {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div
      className={`min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col ${
        seniorMode
          ? 'bg-[#050507] text-white'
          : view === 'home'
            ? 'bg-[#070709] text-[#F5F2EB] home-ambient-bg'
            : 'bg-[#070709] text-[#F5F2EB]'
      }`}
    >
      <Header
        city={city}
        savedAddress={savedAddress}
        onApplyAddress={(addr) => handleSaveAddress(addr)}
        onClearAddress={handleClearAddress}
        onRequestGps={handleRequestGps}
        gpsLoading={gpsLoading}
        lang={lang}
        onSelectLang={setLang}
        view={view}
        seniorMode={seniorMode}
        onToggleSeniorMode={() => openView(seniorMode ? 'home' : 'senior')}
        partnerSession={partnerSession}
        onOpenPartner={() => setPartnerOpen(true)}
        onGoHome={() => {
          setSelectedRestaurantId(null);
          openView('home');
        }}
        t={t}
      />

      {seniorMode ? (
        <main className="flex-1 w-full max-w-[100vw]">
          <SeniorMode
            city={city}
            appLang={lang}
            onSelectLang={setLang}
            deliveryAddress={deliveryAddress}
            onUpdateAddress={(addr) => handleSaveAddress(addr)}
            onRequestGps={handleRequestGps}
            gpsLoading={gpsLoading}
            emergencyContact={emergencyContact}
            onSaveEmergencyContact={setEmergencyContact}
            activeOrder={activeOrder}
            onAdvanceOrder={advanceOrder}
            onFinishOrder={finishOrder}
            onConfirmGroceryOrder={handleConfirmSeniorGroceryOrder}
            activeRide={activeRide}
            onBookMedicalRide={(destination, pickupAddr) =>
              bookRide({
                pickup: pickupAddr,
                dropoff: destination,
                tier: 'comfort',
                prioritySenior: true,
                keepMode: true,
              })
            }
            onAdvanceRide={advanceRide}
            onCancelRide={cancelRide}
            onFinishRide={finishRide}
          />
        </main>
      ) : (
        <>
          <main className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-24">
            {view === 'home' ? (
              <HomeHub
                lang={lang}
                savedAddress={savedAddress}
                onSaveAddress={(addr) => handleSaveAddress(addr)}
                onClearAddress={handleClearAddress}
                onRequestGps={handleRequestGps}
                gpsLoading={gpsLoading}
                gpsError={gpsError}
                activeRide={activeRide}
                activeOrder={activeOrder}
                cartCount={cartCount}
                onOpenRide={() => openView('ride')}
                onOpenExpress={(tab) => {
                  setExpressView(tab ?? 'restaurants');
                  setSelectedRestaurantId(null);
                  openView('express');
                }}
                onOpenInterpreter={() => openView('interpreter')}
                onOpenSenior={() => openView('senior')}
              />
            ) : (
              <>
                {/* Compact Sub-View Navigation & Utility Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRestaurantId(null);
                        openView('home');
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-[#101014] hover:bg-[#17171D] border border-[#24222A] text-xs font-semibold text-[#E7E3DA] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-[#E6C768]" />
                      <span>{w.backToHome}</span>
                    </button>

                    <div
                      role="tablist"
                      aria-label="MITROX GO"
                      className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#101014] border border-[#24222A] flex-1 min-w-0 sm:max-w-[460px]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={view === 'ride'}
                        onClick={() => setView('ride')}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors min-w-0 cursor-pointer ${
                          view === 'ride'
                            ? 'gold-surface text-[#070709]'
                            : 'text-[#D6D2C9] hover:text-[#F5F2EB] hover:bg-[#17171D]'
                        }`}
                      >
                        <Car className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">RIDE</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={view === 'express'}
                        onClick={() => setView('express')}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors min-w-0 cursor-pointer ${
                          view === 'express'
                            ? 'gold-surface text-[#070709]'
                            : 'text-[#D6D2C9] hover:text-[#F5F2EB] hover:bg-[#17171D]'
                        }`}
                      >
                        <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">EXPRESS</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={view === 'interpreter'}
                        onClick={() => setView('interpreter')}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors min-w-0 cursor-pointer ${
                          view === 'interpreter'
                            ? 'bg-[#2DD4BF] text-[#041210]'
                            : 'text-[#D6D2C9] hover:text-[#F5F2EB] hover:bg-[#17171D]'
                        }`}
                      >
                        <Languages className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">LIVE</span>
                      </button>
                    </div>
                  </div>

                  {/* Wallet & Cart quick controls */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setWalletOpen(true)}
                      className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-xl bg-[#101014] hover:bg-[#17171D] border border-[#24222A] text-xs font-medium text-[#E7E3DA] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Wallet className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{t.vipWallet}</span>
                      <span className="font-mono-num text-[#E6C768] font-semibold">
                        {formatMoney(walletBalance, pricingCity.currencySymbol)}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-basket-target="main"
                      onClick={() => setCartOpen(true)}
                      className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        cartCount > 0
                          ? 'bg-[#14B89A]/16 border border-[#14B89A]/45 text-[#5EEAD4]'
                          : 'bg-[#101014] hover:bg-[#17171D] border border-[#24222A] text-[#D6D2C9]'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{t.cart}</span>
                      <span data-basket-total="main" className="font-mono-num">
                        {cartCount > 0
                          ? `${cartCount} · ${formatMoney(cartSubtotal, pricingCity.currencySymbol)}`
                          : '0'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Cross-mode active tracker jump bars */}
                {view !== 'ride' && activeRide && (
                  <button
                    type="button"
                    onClick={() => setView('ride')}
                    className="w-full mb-5 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0F1B1A] border border-[#14B89A]/40 text-left text-xs cursor-pointer hover:bg-[#132321] transition-colors"
                  >
                    <span className="text-[#E7FBF7] leading-snug break-words">
                      <strong className="text-[#2DD4BF] font-semibold">
                        {t.activeRideBanner}
                      </strong>{' '}
                      · {activeRide.tierName} → {activeRide.dropoff}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2DD4BF] font-semibold shrink-0">
                      {t.viewLive}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                )}

                {((view !== 'express' && activeOrder) ||
                  (view === 'express' && activeOrder && expressView === 'supermarket')) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRestaurantId(null);
                      setExpressView('restaurants');
                      setView('express');
                    }}
                    className="w-full mb-5 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0F1B1A] border border-[#14B89A]/40 text-left text-xs cursor-pointer hover:bg-[#132321] transition-colors"
                  >
                    <span className="text-[#E7FBF7] leading-snug break-words">
                      <strong className="text-[#2DD4BF] font-semibold">
                        {t.activeOrderBanner}
                      </strong>{' '}
                      · {activeOrder.restaurantName} ({activeOrder.id})
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2DD4BF] font-semibold shrink-0">
                      {t.viewLive}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                )}

                {/* Active Module */}
                {view === 'ride' && (
                  <RideModule
                    city={city}
                    lang={lang}
                    pickup={pickup}
                    dropoff={dropoff}
                    savedAddress={savedAddress}
                    userGps={userGps}
                    onRequestGps={handleRequestGps}
                    gpsLoading={gpsLoading}
                    gpsError={gpsError}
                    onChangePickup={setPickup}
                    onCommitPickup={handleCommitFirstAddress}
                    onChangeDropoff={setDropoff}
                    onSelectNightlifeVenue={handleSelectNightlifeVenue}
                    selectedTier={selectedTier}
                    onSelectTier={setSelectedTier}
                    payment={payment}
                    onSelectPayment={setPayment}
                    walletBalance={walletBalance}
                    activeRide={activeRide}
                    onBookRide={(coords) => {
                      bookRide(coords);
                    }}
                    onAdvanceRide={advanceRide}
                    onCancelRide={cancelRide}
                    onFinishRide={finishRide}
                    onAppendRideMessages={appendRideMessages}
                    onNotify={showToast}
                    t={t}
                  />
                )}

                {view === 'express' && (
                  <ExpressModule
                    city={city}
                    lang={lang}
                    expressView={expressView}
                    onChangeExpressView={setExpressView}
                    deliveryAddress={deliveryAddress}
                    onChangeDeliveryAddress={setDeliveryAddress}
                    onCommitDeliveryAddress={handleCommitFirstAddress}
                    onRequestGps={handleRequestGps}
                    gpsLoading={gpsLoading}
                    category={foodCategory}
                    onChangeCategory={(cat) => {
                      if (cat === 'market') {
                        setExpressView('supermarket');
                      } else {
                        setFoodCategory(cat);
                      }
                    }}
                    searchQuery={foodSearch}
                    onChangeSearchQuery={setFoodSearch}
                    selectedRestaurantId={selectedRestaurantId}
                    onSelectRestaurant={setSelectedRestaurantId}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onUpdateCartQty={handleUpdateCartQty}
                    cartCount={cartCount}
                    cartSubtotal={cartSubtotal}
                    onOpenCart={() => setCartOpen(true)}
                    activeOrder={activeOrder}
                    onAdvanceOrder={advanceOrder}
                    onFinishOrder={finishOrder}
                    onAppendOrderMessages={appendOrderMessages}
                    t={t}
                  />
                )}

                {view === 'interpreter' && (
                  <div className="max-w-4xl mx-auto space-y-5">
                    <div className="space-y-1.5">
                      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB] leading-tight">
                        {w.interpreterPageTitle}
                      </h1>
                      <p className="text-sm sm:text-base text-[#B8B2A8] leading-relaxed">
                        {w.interpreterPageSub}
                      </p>
                    </div>
                    <LiveInterpreter lang={lang} variant="page" context="driver" />
                  </div>
                )}
              </>
            )}
          </main>

          {/* Quiet Editorial Footer */}
          <footer className="border-t border-[#1D1C23] bg-[#070709]/90 w-full max-w-[100vw]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 sm:pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8A847E]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-relaxed">
                <span className="font-semibold text-[#D6D2C9]">MITROX GO</span>
                <span aria-hidden="true">·</span>
                <span>{w.worldwideBadge}</span>
                <span aria-hidden="true">·</span>
                <span>{t.demoDisclaimer}</span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPartnerInitialRole('driver');
                    setPartnerOpen(true);
                  }}
                  className="text-[#E6C768] hover:underline font-medium cursor-pointer"
                >
                  {t.becomePartnerCta}
                </button>
                <a
                  href="https://mitrox-portal.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5F2EB] transition-colors"
                >
                  {t.portalLink}
                </a>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-24 xl:top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#14141A] border border-[#D4AF37]/45 text-xs font-medium text-[#F5F2EB] shadow-xl shadow-black/70 max-w-[calc(100vw-2rem)] text-center leading-snug"
        >
          {toast}
        </div>
      )}

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        city={city}
        items={cart}
        deliveryAddress={deliveryAddress}
        onChangeDeliveryAddress={setDeliveryAddress}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={(key) => setCart((prev) => prev.filter((c) => c.key !== key))}
        payment={payment}
        onSelectPayment={setPayment}
        walletBalance={walletBalance}
        onCheckout={handleCheckout}
        onBrowseFood={() => {
          setView('express');
          setSelectedRestaurantId(null);
        }}
        t={t}
      />

      <WalletDrawer
        open={walletOpen}
        onClose={() => setWalletOpen(false)}
        city={city}
        balance={walletBalance}
        onTopUp={(amt) => setWalletBalance((b) => Number((b + amt).toFixed(2)))}
        rideHistory={rideHistory}
        orderHistory={orderHistory}
        t={t}
      />

      <PartnerModal
        open={partnerOpen}
        initialRole={partnerInitialRole}
        onClose={() => setPartnerOpen(false)}
        defaultCityId={cityId}
        applications={partnerApps}
        onSubmitApplication={(app) => setPartnerApps((prev) => [app, ...prev])}
        session={partnerSession}
        onSignIn={(sess) => setPartnerSession(sess)}
        onToggleOnline={() =>
          setPartnerSession((s) => (s ? { ...s, online: !s.online } : null))
        }
        onSignOut={() => setPartnerSession(null)}
        t={t}
      />

      {!seniorMode && cartCount > 0 && view === 'express' && (
        <button
          type="button"
          dir="ltr"
          data-basket-target="main"
          onClick={() => setCartOpen(true)}
          aria-label={`${t.cart}: ${cartCount}`}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 min-h-[48px] px-4 rounded-2xl bg-[#0F1E1C]/95 border border-[#2DD4BF]/70 shadow-2xl shadow-black/80 text-xs font-semibold text-[#E7FBF7] cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-[#2DD4BF]" />
          <span data-basket-total="main" className="font-mono-num">
            {cartCount} · {formatMoney(cartSubtotal, pricingCity.currencySymbol)}
          </span>
        </button>
      )}

      {!seniorMode && (
        <DekiAssistant
          city={city}
          savedAddress={savedAddress}
          lang={lang}
          mode={mode}
          pickup={pickup}
          dropoff={dropoff}
          onExecuteAction={handleDekiAction}
          t={t}
        />
      )}

      <FlyToBasketOverlay />
    </div>
  );
}
