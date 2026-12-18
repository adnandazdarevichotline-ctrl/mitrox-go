export type LangCode = 'DE' | 'BHS' | 'IT' | 'GR' | 'TR' | 'RU' | 'PL' | 'RO' | 'AR' | 'EN';

export type CityId =
  | 'wuppertal'
  | 'duesseldorf'
  | 'koeln'
  | 'dortmund'
  | 'essen'
  | 'frankfurt'
  | 'muenchen'
  | 'stuttgart'
  | 'berlin'
  | 'hamburg'
  | 'hannover'
  | 'leipzig'
  | 'bremen'
  | 'nuernberg'
  | 'dresden'
  | 'wien'
  | 'zuerich';

export type AppMode = 'ride' | 'express';

export type AppView = 'home' | 'ride' | 'express' | 'interpreter' | 'senior';

export type ExpressView = 'restaurants' | 'supermarket';

export type VehicleTierId = 'go' | 'comfort' | 'xl' | 'vip';

export type PaymentMethod = 'wallet' | 'card' | 'cash';

export type RideStatus = 'assigned' | 'arriving' | 'ontrip' | 'completed';

export type OrderStatus = 'confirmed' | 'preparing' | 'picked_up' | 'arriving';

export type FoodCategory = 'all' | 'balkan' | 'pizza' | 'sushi' | 'market' | 'coffee';

export type GroceryCategory =
  | 'all'
  | 'produce'
  | 'bakery'
  | 'meat'
  | 'dairy'
  | 'drinks'
  | 'household';

export type PartnerRole = 'driver' | 'fleet' | 'restaurant';

export interface Landmark {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
}

export interface CityConfig {
  id: CityId;
  name: string;
  label: string;
  state: string;
  plzPrefix: string;
  country: 'DE' | 'AT' | 'CH' | 'GLOBAL';
  currency: 'EUR' | 'CHF';
  currencySymbol: '€' | 'CHF ';
  rateMultiplier: number;
  platePrefix: string;
  waterLabel: string;
  waterPath: string;
  arteryPaths: string[];
  secondaryLinePath?: string;
  secondaryLineLabel?: string;
  defaultPickupId: string;
  defaultDropoffId: string;
  stationLandmarkId: string;
  landmarks: Landmark[];
}

export interface VehicleTier {
  id: VehicleTierId;
  name: string;
  seats: number;
  baseFare: number;
  perKm: number;
  perMin: number;
  minFare: number;
  etaOffset: number;
  sampleModel: string;
  driverName: string;
  driverRating: number;
  driverTrips: number;
  plateSuffix: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'partner';
  originalText: string;
  translatedText: string;
  fromLang: LangCode;
  toLang: LangCode;
  timestamp: string;
}

export interface RideBooking {
  id: string;
  cityId: CityId | null;
  cityLabel: string;
  pickup: string;
  dropoff: string;
  pickupCoords: { x: number; y: number };
  dropoffCoords: { x: number; y: number };
  pickupLatLng?: { lat: number; lng: number };
  dropoffLatLng?: { lat: number; lng: number };
  isIntercity?: boolean;
  mapMode?: 'local' | 'germany' | 'world';
  distanceKm: number;
  durationMin: number;
  tierId: VehicleTierId;
  tierName: string;
  fare: number;
  currencySymbol: string;
  payment: PaymentMethod;
  status: RideStatus;
  driverName: string;
  driverRating: number;
  vehicleModel: string;
  plate: string;
  etaMin: number;
  createdAt: string;
  rating?: number;
  prioritySenior?: boolean;
  messages: ChatMessage[];
}

export interface DishExtra {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  section: string;
  extras: DishExtra[];
  signature?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  category: Exclude<FoodCategory, 'all'>;
  rating: number;
  reviewCount: number;
  etaRange: string;
  deliveryFee: number;
  minOrder: number;
  image?: string;
  monogram: string;
  accentTone: 'gold' | 'jade';
  taglineKey: string;
  items: MenuItem[];
}

export interface GroceryItem {
  id: string;
  category: Exclude<GroceryCategory, 'all'>;
  nameBhs: string;
  nameDe: string;
  nameEn: string;
  unit: string;
  priceEur: number;
  origin?: string;
  keywords: string[];
  balkanSpecialty?: boolean;
}

export interface MatchedGroceryLine {
  item: GroceryItem;
  quantity: number;
  lineTotal: number;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface MedicationReminder {
  id: string;
  time: string;
  name: string;
  defaultKey?: 'morning' | 'evening';
  enabled: boolean;
  takenDate: string | null;
  takenAt: string | null;
}

export interface CartItem {
  key: string;
  restaurantId: string;
  restaurantName: string;
  deliveryFee: number;
  item: MenuItem;
  extras: DishExtra[];
  quantity: number;
  note: string;
}

export interface FoodOrder {
  id: string;
  cityId: CityId | null;
  restaurantId: string;
  restaurantName: string;
  address: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  promoCode?: string;
  tip: number;
  total: number;
  currencySymbol: string;
  payment: PaymentMethod;
  status: OrderStatus;
  etaMin: number;
  courierName: string;
  courierRating: number;
  courierVehicle: string;
  createdAt: string;
  prioritySenior?: boolean;
  messages: ChatMessage[];
}

export interface PartnerApplication {
  id: string;
  role: PartnerRole;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  cityId: CityId | null;
  detail: string;
  submittedAt: string;
  status: 'Under Review' | 'Approved (Local Preview)';
}

export interface PartnerSession {
  email: string;
  name: string;
  role: PartnerRole;
  cityId: CityId | null;
  online: boolean;
}

export interface DekiSource {
  title: string;
  url: string;
}

export interface DekiAction {
  type:
    | 'SET_RIDE_ROUTE'
    | 'BOOK_RIDE'
    | 'OPEN_RESTAURANT'
    | 'FILTER_FOOD'
    | 'SWITCH_MODE'
    | 'OPEN_PARTNER'
    | 'OPEN_INTERPRETER'
    | 'ADD_REMINDER'
    | 'OPEN_REMINDERS';
  label: string;
  pickup?: string;
  dropoff?: string;
  tier?: VehicleTierId;
  restaurantId?: string;
  category?: FoodCategory;
  query?: string;
  mode?: AppMode;
  partnerRole?: PartnerRole;
  reminderTime?: string;
  reminderName?: string;
}

export interface DekiMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  action?: DekiAction;
  sources?: DekiSource[];
  googleSearchQuery?: string;
  executed?: boolean;
  error?: boolean;
}
