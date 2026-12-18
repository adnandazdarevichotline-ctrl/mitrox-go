import type { CityId, LangCode } from '../types/app';
import type { NightlifeCategory } from './worldwideI18n';

export interface WorldCityEntry {
  name: string;
  aliases: string[];
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  hubId?: CityId;
  featuredGlobal?: boolean;
  featuredEurope?: boolean;
}

export const WORLD_CITIES: WorldCityEntry[] = [
  // Middle East & Africa
  { name: 'Dubai', aliases: ['dubai', 'dxb', 'دبي'], country: 'UAE', countryCode: 'AE', lat: 25.2048, lng: 55.2708, featuredGlobal: true },
  { name: 'Abu Dhabi', aliases: ['abu dhabi', 'auh', 'أبوظبي', 'ابوظبي'], country: 'UAE', countryCode: 'AE', lat: 24.4539, lng: 54.3773 },
  { name: 'Doha', aliases: ['doha', 'doh', 'الدوحة'], country: 'Qatar', countryCode: 'QA', lat: 25.2854, lng: 51.531 },
  { name: 'Riyadh', aliases: ['riyadh', 'ruh', 'الرياض'], country: 'Saudi Arabia', countryCode: 'SA', lat: 24.7136, lng: 46.6753 },
  { name: 'Cairo', aliases: ['cairo', 'kairo', 'cai', 'القاهرة'], country: 'Egypt', countryCode: 'EG', lat: 30.0444, lng: 31.2357 },
  { name: 'Casablanca', aliases: ['casablanca', 'الدار البيضاء'], country: 'Morocco', countryCode: 'MA', lat: 33.5731, lng: -7.5898 },
  { name: 'Johannesburg', aliases: ['johannesburg'], country: 'South Africa', countryCode: 'ZA', lat: -26.2041, lng: 28.0473 },
  { name: 'Cape Town', aliases: ['cape town', 'kapstadt'], country: 'South Africa', countryCode: 'ZA', lat: -33.9249, lng: 18.4241 },

  // Americas
  { name: 'New York', aliases: ['new york', 'nyc', 'manhattan', 'jfk', 'нью йорк', 'نيويورك'], country: 'USA', countryCode: 'US', lat: 40.7128, lng: -74.006, featuredGlobal: true },
  { name: 'Los Angeles', aliases: ['los angeles', 'lax', 'la'], country: 'USA', countryCode: 'US', lat: 34.0522, lng: -118.2437 },
  { name: 'Miami', aliases: ['miami', 'mia'], country: 'USA', countryCode: 'US', lat: 25.7617, lng: -80.1918, featuredGlobal: true },
  { name: 'Chicago', aliases: ['chicago', 'ord'], country: 'USA', countryCode: 'US', lat: 41.8781, lng: -87.6298 },
  { name: 'San Francisco', aliases: ['san francisco', 'sfo'], country: 'USA', countryCode: 'US', lat: 37.7749, lng: -122.4194 },
  { name: 'Las Vegas', aliases: ['las vegas'], country: 'USA', countryCode: 'US', lat: 36.1699, lng: -115.1398 },
  { name: 'Toronto', aliases: ['toronto', 'yyz'], country: 'Canada', countryCode: 'CA', lat: 43.6532, lng: -79.3832 },
  { name: 'Vancouver', aliases: ['vancouver', 'yvr'], country: 'Canada', countryCode: 'CA', lat: 49.2827, lng: -123.1207 },
  { name: 'Mexico City', aliases: ['mexico city', 'cdmx', 'mexiko stadt'], country: 'Mexico', countryCode: 'MX', lat: 19.4326, lng: -99.1332 },
  { name: 'São Paulo', aliases: ['sao paulo'], country: 'Brazil', countryCode: 'BR', lat: -23.5505, lng: -46.6333 },
  { name: 'Rio de Janeiro', aliases: ['rio de janeiro'], country: 'Brazil', countryCode: 'BR', lat: -22.9068, lng: -43.1729 },
  { name: 'Buenos Aires', aliases: ['buenos aires'], country: 'Argentina', countryCode: 'AR', lat: -34.6037, lng: -58.3816 },

  // Asia & Oceania
  { name: 'Tokyo', aliases: ['tokyo', 'tokio', 'hnd', 'nrt', 'токио', 'طوكيو'], country: 'Japan', countryCode: 'JP', lat: 35.6762, lng: 139.6503, featuredGlobal: true },
  { name: 'Osaka', aliases: ['osaka'], country: 'Japan', countryCode: 'JP', lat: 34.6937, lng: 135.5023 },
  { name: 'Seoul', aliases: ['seoul', 'icn'], country: 'South Korea', countryCode: 'KR', lat: 37.5665, lng: 126.978 },
  { name: 'Singapore', aliases: ['singapore', 'singapur', 'sin'], country: 'Singapore', countryCode: 'SG', lat: 1.3521, lng: 103.8198, featuredGlobal: true },
  { name: 'Bangkok', aliases: ['bangkok', 'bkk'], country: 'Thailand', countryCode: 'TH', lat: 13.7563, lng: 100.5018 },
  { name: 'Hong Kong', aliases: ['hong kong', 'hkg'], country: 'China', countryCode: 'HK', lat: 22.3193, lng: 114.1694 },
  { name: 'Kuala Lumpur', aliases: ['kuala lumpur', 'kul'], country: 'Malaysia', countryCode: 'MY', lat: 3.139, lng: 101.6869 },
  { name: 'Sydney', aliases: ['sydney', 'syd'], country: 'Australia', countryCode: 'AU', lat: -33.8688, lng: 151.2093, featuredGlobal: true },
  { name: 'Melbourne', aliases: ['melbourne', 'mel'], country: 'Australia', countryCode: 'AU', lat: -37.8136, lng: 144.9631 },
  { name: 'Auckland', aliases: ['auckland'], country: 'New Zealand', countryCode: 'NZ', lat: -36.8509, lng: 174.7645 },
  { name: 'Mumbai', aliases: ['mumbai', 'bombay'], country: 'India', countryCode: 'IN', lat: 19.076, lng: 72.8777 },
  { name: 'New Delhi', aliases: ['new delhi', 'delhi'], country: 'India', countryCode: 'IN', lat: 28.6139, lng: 77.209 },

  // Europe & Balkans & Turkey
  { name: 'London', aliases: ['london', 'londra', 'londres', 'londyn', 'lhr', 'λονδινο', 'лондон', 'لندن'], country: 'UK', countryCode: 'GB', lat: 51.5074, lng: -0.1278, featuredGlobal: true },
  { name: 'Paris', aliases: ['paris', 'parigi', 'pariz', 'paryz', 'cdg', 'παρισι', 'париж', 'باريس'], country: 'France', countryCode: 'FR', lat: 48.8566, lng: 2.3522, featuredGlobal: true },
  { name: 'Rome', aliases: ['rome', 'roma', 'rom', 'rim', 'rzym', 'fco', 'ρωμη', 'рим', 'روما'], country: 'Italy', countryCode: 'IT', lat: 41.9028, lng: 12.4964, featuredEurope: true },
  { name: 'Milan', aliases: ['milan', 'milano', 'mailand', 'mediolan', 'mxp'], country: 'Italy', countryCode: 'IT', lat: 45.4642, lng: 9.19 },
  { name: 'Naples', aliases: ['naples', 'napoli', 'neapel', 'napulj'], country: 'Italy', countryCode: 'IT', lat: 40.8518, lng: 14.2681 },
  { name: 'Venice', aliases: ['venice', 'venezia', 'venedig', 'venecija'], country: 'Italy', countryCode: 'IT', lat: 45.4408, lng: 12.3155 },
  { name: 'Florence', aliases: ['florence', 'firenze', 'florenz'], country: 'Italy', countryCode: 'IT', lat: 43.7696, lng: 11.2558 },
  { name: 'Barcelona', aliases: ['barcelona', 'bcn'], country: 'Spain', countryCode: 'ES', lat: 41.3874, lng: 2.1686, featuredEurope: true },
  { name: 'Madrid', aliases: ['madrid', 'mad'], country: 'Spain', countryCode: 'ES', lat: 40.4168, lng: -3.7038 },
  { name: 'Lisbon', aliases: ['lisbon', 'lisboa', 'lissabon'], country: 'Portugal', countryCode: 'PT', lat: 38.7223, lng: -9.1393 },
  { name: 'Amsterdam', aliases: ['amsterdam', 'ams'], country: 'Netherlands', countryCode: 'NL', lat: 52.3676, lng: 4.9041, featuredEurope: true },
  { name: 'Brussels', aliases: ['brussels', 'bruxelles', 'brussel', 'bruessel', 'brisel'], country: 'Belgium', countryCode: 'BE', lat: 50.8503, lng: 4.3517 },
  { name: 'Istanbul', aliases: ['istanbul', 'ist', 'istanbula', 'κωνσταντινουπολη', 'стамбул', 'اسطنبول', 'إسطنبول'], country: 'Turkey', countryCode: 'TR', lat: 41.0082, lng: 28.9784, featuredGlobal: true },
  { name: 'Ankara', aliases: ['ankara'], country: 'Turkey', countryCode: 'TR', lat: 39.9334, lng: 32.8597 },
  { name: 'Izmir', aliases: ['izmir'], country: 'Turkey', countryCode: 'TR', lat: 38.4237, lng: 27.1428 },
  { name: 'Antalya', aliases: ['antalya'], country: 'Turkey', countryCode: 'TR', lat: 36.8969, lng: 30.7133 },
  { name: 'Athens', aliases: ['athens', 'athen', 'atina', 'atene', 'ateny', 'ath', 'αθηνα', 'αθηναι', 'афины', 'أثينا'], country: 'Greece', countryCode: 'GR', lat: 37.9838, lng: 23.7275, featuredEurope: true },
  { name: 'Thessaloniki', aliases: ['thessaloniki', 'solun', 'θεσσαλονικη'], country: 'Greece', countryCode: 'GR', lat: 40.6401, lng: 22.9444 },
  { name: 'Belgrade', aliases: ['belgrade', 'beograd', 'beograda', 'belgrad', 'beg', 'београд', 'белград', 'بلغراد'], country: 'Serbia', countryCode: 'RS', lat: 44.7866, lng: 20.4489, featuredEurope: true },
  { name: 'Novi Sad', aliases: ['novi sad'], country: 'Serbia', countryCode: 'RS', lat: 45.2671, lng: 19.8335 },
  { name: 'Sarajevo', aliases: ['sarajevo', 'sarajeva', 'sjj', 'сарајево', 'сараево'], country: 'Bosnia & Herzegovina', countryCode: 'BA', lat: 43.8563, lng: 18.4131, featuredEurope: true },
  { name: 'Banja Luka', aliases: ['banja luka'], country: 'Bosnia & Herzegovina', countryCode: 'BA', lat: 44.7722, lng: 17.191 },
  { name: 'Zagreb', aliases: ['zagreb', 'zagreba', 'agram', 'zag'], country: 'Croatia', countryCode: 'HR', lat: 45.815, lng: 15.9819, featuredEurope: true },
  { name: 'Split', aliases: ['split', 'spu'], country: 'Croatia', countryCode: 'HR', lat: 43.5081, lng: 16.4402 },
  { name: 'Dubrovnik', aliases: ['dubrovnik'], country: 'Croatia', countryCode: 'HR', lat: 42.6507, lng: 18.0944 },
  { name: 'Ljubljana', aliases: ['ljubljana', 'laibach'], country: 'Slovenia', countryCode: 'SI', lat: 46.0569, lng: 14.5058 },
  { name: 'Podgorica', aliases: ['podgorica'], country: 'Montenegro', countryCode: 'ME', lat: 42.4304, lng: 19.2594 },
  { name: 'Budva', aliases: ['budva'], country: 'Montenegro', countryCode: 'ME', lat: 42.2911, lng: 18.8403 },
  { name: 'Skopje', aliases: ['skopje', 'skoplje'], country: 'North Macedonia', countryCode: 'MK', lat: 41.9981, lng: 21.4254 },
  { name: 'Pristina', aliases: ['pristina', 'prishtina', 'pristini'], country: 'Kosovo', countryCode: 'XK', lat: 42.6629, lng: 21.1655 },
  { name: 'Tirana', aliases: ['tirana', 'tirane'], country: 'Albania', countryCode: 'AL', lat: 41.3275, lng: 19.8187 },
  { name: 'Bucharest', aliases: ['bucharest', 'bucuresti', 'bukarest', 'bukureszt', 'bukurest', 'otp'], country: 'Romania', countryCode: 'RO', lat: 44.4268, lng: 26.1025 },
  { name: 'Sofia', aliases: ['sofia', 'sofija', 'sof'], country: 'Bulgaria', countryCode: 'BG', lat: 42.6977, lng: 23.3219 },
  { name: 'Budapest', aliases: ['budapest', 'budimpesta', 'bud'], country: 'Hungary', countryCode: 'HU', lat: 47.4979, lng: 19.0402 },
  { name: 'Prague', aliases: ['prague', 'praha', 'prag', 'praga', 'prg'], country: 'Czechia', countryCode: 'CZ', lat: 50.0755, lng: 14.4378 },
  { name: 'Warsaw', aliases: ['warsaw', 'warszawa', 'warschau', 'varsava', 'waw', 'варшава'], country: 'Poland', countryCode: 'PL', lat: 52.2297, lng: 21.0122 },
  { name: 'Krakow', aliases: ['krakow', 'krakau', 'cracow'], country: 'Poland', countryCode: 'PL', lat: 50.0647, lng: 19.945 },
  { name: 'Stockholm', aliases: ['stockholm', 'stokholm'], country: 'Sweden', countryCode: 'SE', lat: 59.3293, lng: 18.0686 },
  { name: 'Oslo', aliases: ['oslo'], country: 'Norway', countryCode: 'NO', lat: 59.9139, lng: 10.7522 },
  { name: 'Copenhagen', aliases: ['copenhagen', 'kobenhavn', 'kopenhagen'], country: 'Denmark', countryCode: 'DK', lat: 55.6761, lng: 12.5683 },
  { name: 'Helsinki', aliases: ['helsinki'], country: 'Finland', countryCode: 'FI', lat: 60.1699, lng: 24.9384 },
  { name: 'Moscow', aliases: ['moscow', 'moskau', 'moskva', 'moskwa', 'москва', 'موسكو'], country: 'Russia', countryCode: 'RU', lat: 55.7558, lng: 37.6173 },
  { name: 'Saint Petersburg', aliases: ['saint petersburg', 'st petersburg', 'санкт петербург'], country: 'Russia', countryCode: 'RU', lat: 59.9311, lng: 30.3609 },
  { name: 'Kyiv', aliases: ['kyiv', 'kiev', 'kiew', 'kijev'], country: 'Ukraine', countryCode: 'UA', lat: 50.4501, lng: 30.5234 },
  { name: 'Geneva', aliases: ['geneva', 'geneve', 'genf', 'zeneva'], country: 'Switzerland', countryCode: 'CH', lat: 46.2044, lng: 6.1432 },
  { name: 'Salzburg', aliases: ['salzburg'], country: 'Austria', countryCode: 'AT', lat: 47.8095, lng: 13.055 },
  { name: 'Graz', aliases: ['graz', 'grac'], country: 'Austria', countryCode: 'AT', lat: 47.0707, lng: 15.4395 },

  // DACH Hub cross-references (so multilingual names like "Beč", "Minhen", "Cirih" resolve accurately)
  { name: 'Vienna', aliases: ['vienna', 'wien', 'bec', 'wieden', 'viena', 'vie', 'βιεννη', 'вена', 'فيينا'], country: 'Austria', countryCode: 'AT', lat: 48.2082, lng: 16.3738, hubId: 'wien', featuredEurope: true },
  { name: 'Zurich', aliases: ['zurich', 'zurich', 'zuerich', 'cirih', 'zurych', 'zrh', 'цюрих', 'زيورخ'], country: 'Switzerland', countryCode: 'CH', lat: 47.3769, lng: 8.5417, hubId: 'zuerich', featuredEurope: true },
  { name: 'Berlin', aliases: ['berlin', 'berlino', 'ber', 'βερολινο', 'берлин', 'برلين'], country: 'Germany', countryCode: 'DE', lat: 52.52, lng: 13.405, hubId: 'berlin', featuredEurope: true },
  { name: 'Munich', aliases: ['munich', 'muenchen', 'munchen', 'minhen', 'monaco di baviera', 'monachium', 'muc', 'μοναχο', 'мюнхен', 'ميونخ'], country: 'Germany', countryCode: 'DE', lat: 48.1351, lng: 11.582, hubId: 'muenchen', featuredEurope: true },
  { name: 'Frankfurt', aliases: ['frankfurt', 'fra', 'франкфурт', 'فرانكفورت'], country: 'Germany', countryCode: 'DE', lat: 50.1109, lng: 8.6821, hubId: 'frankfurt' },
  { name: 'Hamburg', aliases: ['hamburg', 'ham', 'гамбург'], country: 'Germany', countryCode: 'DE', lat: 53.5511, lng: 9.9937, hubId: 'hamburg' },
  { name: 'Cologne', aliases: ['cologne', 'koeln', 'koln', 'keln', 'colonia', 'cgn'], country: 'Germany', countryCode: 'DE', lat: 50.9375, lng: 6.9603, hubId: 'koeln' },
  { name: 'Düsseldorf', aliases: ['dusseldorf', 'duesseldorf', 'dizeldorf', 'dus'], country: 'Germany', countryCode: 'DE', lat: 51.2277, lng: 6.7735, hubId: 'duesseldorf' },
  { name: 'Stuttgart', aliases: ['stuttgart', 'stutgart', 'str'], country: 'Germany', countryCode: 'DE', lat: 48.7758, lng: 9.1829, hubId: 'stuttgart' },
];

export function normalizeWorldQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/đ/g, 'd')
    .replace(/ı/g, 'i')
    .replace(/ł/g, 'l')
    .replace(/ς/g, 'σ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findWorldCity(query: string): WorldCityEntry | null {
  const norm = normalizeWorldQuery(query);
  if (!norm || norm.length < 2) return null;
  const padded = ` ${norm} `;

  let best: WorldCityEntry | null = null;
  let bestScore = 0;

  for (const entry of WORLD_CITIES) {
    for (const alias of entry.aliases) {
      const na = normalizeWorldQuery(alias);
      if (!na) continue;
      if (norm === na) {
        return entry;
      }
      if (na.length >= 4 && padded.includes(` ${na} `) && na.length > bestScore) {
        best = entry;
        bestScore = na.length;
      }
    }
  }
  return best;
}

export function parseLatLng(raw: string): { lat: number; lng: number } | null {
  const m = raw.trim().match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    return { lat, lng };
  }
  return null;
}

export function extractCityName(address: string): string {
  const trimmed = address.trim();
  if (!trimmed) return '';
  const hit = findWorldCity(trimmed);
  if (hit) return hit.name;
  if (parseLatLng(trimmed)) return '';
  const parts = trimmed
    .split(',')
    .map((p) => p.trim().replace(/^\d{4,6}\s+/, '').trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const candidate = parts[parts.length - 1];
    if (candidate.length <= 28 && !/^\d+$/.test(candidate)) {
      return candidate;
    }
  }
  return parts[0]?.slice(0, 28) ?? '';
}

export function isInsideDachBounds(lat: number, lng: number): boolean {
  return lat >= 45.8 && lat <= 55.2 && lng >= 5.5 && lng <= 17.2;
}

export function projectWorldLatLng(
  lat: number,
  lng: number,
  width = 1000,
  height = 560
): { x: number; y: number } {
  const clampedLat = Math.max(-62, Math.min(78, lat));
  const clampedLng = Math.max(-180, Math.min(180, lng));
  const x = ((clampedLng + 180) / 360) * (width - 60) + 30;
  const y = ((78 - clampedLat) / (78 - -62)) * (height - 80) + 40;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

/**
 * Clean stylized continent silhouettes in (1000 x 560) equirectangular projection (lat 78..-62, lng -180..180).
 */
export const WORLD_CONTINENT_PATHS: string[] = [
  // North America
  'M 95 95 L 155 78 L 235 88 L 305 110 L 335 138 L 315 168 L 292 200 L 270 228 L 252 252 L 236 270 L 222 258 L 208 232 L 185 205 L 165 170 L 130 140 L 95 118 Z',
  // Greenland
  'M 365 56 L 420 50 L 442 78 L 415 110 L 378 102 Z',
  // South America
  'M 275 282 L 315 278 L 352 308 L 378 345 L 364 398 L 335 446 L 312 486 L 298 474 L 296 420 L 278 365 L 265 320 Z',
  // Europe
  'M 455 156 L 478 128 L 515 104 L 560 96 L 602 108 L 608 148 L 580 170 L 552 178 L 530 172 L 502 184 L 470 180 Z',
  // Africa
  'M 462 198 L 515 190 L 562 205 L 598 242 L 622 272 L 606 320 L 584 374 L 555 418 L 528 412 L 510 356 L 488 308 L 456 268 L 448 228 Z',
  // Asia
  'M 602 104 L 680 86 L 778 88 L 860 112 L 892 146 L 868 188 L 835 218 L 802 246 L 764 268 L 732 254 L 702 280 L 672 250 L 642 238 L 610 218 L 585 186 Z',
  // Japan / Southeast Asia islands
  'M 862 194 L 878 184 L 882 208 L 868 218 Z',
  'M 758 292 L 798 296 L 826 308 L 804 316 L 760 306 Z',
  // Australia
  'M 800 358 L 856 348 L 896 374 L 894 416 L 856 432 L 814 420 L 794 392 Z',
];

/**
 * Parses a WhatsApp-style spoken ride command into optional pickup & dropoff.
 */
export function parseVoiceRideCommand(raw: string): { pickup?: string; dropoff?: string } {
  const text = raw.trim().replace(/[?.!]+$/g, '').trim();
  if (!text) return {};

  // Two-point pattern: "from X to Y", "von X nach Y", "od X do Y", "da X a Y", "από X σε Y", "от X до Y", "z X do Y", "de la X la Y", "من X إلى Y"
  const pairRegex =
    /^(?:od|von|from|da|από|от|z|de la|من)\s+(.+?)\s+(?:do|nach|zum|zur|to|a|al|alla|σε|στο|στη|до|na|la|إلى|الى)\s+(.+)$/i;
  const pair = text.match(pairRegex);
  if (pair && pair[1].trim() && pair[2].trim()) {
    return {
      pickup: pair[1].trim(),
      dropoff: pair[2].trim(),
    };
  }

  // Turkish "X'den Y'ye" / "X den Y ye"
  const trPair = text.match(/^(.+?)(?:'?[dt][ae]n)\s+(.+?)(?:'?y?[ae])$/i);
  if (trPair && trPair[1].trim().length >= 3 && trPair[2].trim().length >= 3) {
    return {
      pickup: trPair[1].trim(),
      dropoff: trPair[2].trim(),
    };
  }

  // Single destination stripping common lead-in verbs across 10 languages
  const leadIn =
    /^(?:(?:please|bitte|molim te|molim|per favore|παρακαλώ|lütfen|пожалуйста|proszę|te rog|من فضلك)\s+)?(?:(?:odvezi me|vozi me|želim vožnju|treba mi prevoz|treba mi taksi|taksi|prevoz|ide mi se|idemo|fahr mich|ich möchte|ich brauche ein taxi|taxi|fahrt|bring mich|take me|drive me|ride|book a ride|go|portami|portaci|voglio andare|πήγαινέ με|θέλω ταξί|beni götür|taksi|отвези меня|поехали|хочу поехать|zawieź mnie|jedźmy|du-mă|vreau să merg|خذني|أريد رحلة|وصلني)\s+)?(?:(?:do|u|na|ka|prema|nach|zum|zur|in den|in die|ins|to the|to|in|al|alla|allo|a|στο|στη|στον|σε|в|к|на|la|إلى|الى|لـ)\s+)?/i;
  const cleaned = text.replace(leadIn, '').trim();
  return cleaned ? { dropoff: cleaned } : {};
}

export interface NightlifeSpot {
  id: string;
  name: string;
  category: NightlifeCategory;
  district: string;
  openUntil: string;
  vibe: string;
}

const CURATED_NIGHTLIFE: Record<string, Omit<NightlifeSpot, 'id'>[]> = {
  dubai: [
    { name: 'CÉ LA VI SkyBar', category: 'lounge', district: 'Downtown', openUntil: '03:00', vibe: 'Rooftop skyline · DJ' },
    { name: 'Soho Garden Meydan', category: 'club', district: 'Meydan', openUntil: '04:00', vibe: 'House & electronic' },
    { name: 'Galaxy Bar', category: 'bar', district: 'DIFC', openUntil: '03:00', vibe: 'Craft cocktails' },
    { name: 'Q’s Bar and Lounge', category: 'live', district: 'Al Jaddaf', openUntil: '01:30', vibe: 'Live soul & jazz' },
  ],
  berlin: [
    { name: 'Watergate', category: 'club', district: 'Kreuzberg', openUntil: '06:00', vibe: 'Spree terrace · House' },
    { name: 'Monkey Bar', category: 'lounge', district: 'Charlottenburg', openUntil: '02:00', vibe: 'Panoramic cocktails' },
    { name: 'Green Door Bar', category: 'bar', district: 'Schöneberg', openUntil: '03:00', vibe: 'Classic cocktail lounge' },
    { name: 'A-Trane Jazz Club', category: 'live', district: 'Charlottenburg', openUntil: '01:00', vibe: 'Intimate live jazz' },
  ],
  munich: [
    { name: 'P1 Club', category: 'club', district: 'Prinzregentenstr.', openUntil: '05:00', vibe: 'Iconic dancefloor' },
    { name: 'Blue Spa Bar & Lounge', category: 'lounge', district: 'Altstadt', openUntil: '01:30', vibe: 'Rooftop elegance' },
    { name: 'Schumann’s Bar', category: 'bar', district: 'Hofgarten', openUntil: '03:00', vibe: 'Timeless cocktails' },
    { name: 'Jazzclub Unterfahrt', category: 'live', district: 'Haidhausen', openUntil: '01:00', vibe: 'Nightly live bands' },
  ],
  frankfurt: [
    { name: 'Gibson Club', category: 'club', district: 'Zeil', openUntil: '05:00', vibe: 'Club & live stage' },
    { name: 'NFT Skybar', category: 'lounge', district: 'Europaviertel', openUntil: '02:00', vibe: 'Skyline panorama' },
    { name: 'Jimmy’s Bar', category: 'bar', district: 'Westend', openUntil: '03:00', vibe: 'Piano & cocktails' },
    { name: 'Jazzkeller Frankfurt', category: 'live', district: 'Innenstadt', openUntil: '02:00', vibe: 'Historic live jazz' },
  ],
  cologne: [
    { name: 'Bootshaus', category: 'club', district: 'Deutz', openUntil: '06:00', vibe: 'Electronic & bass' },
    { name: '25hours Monkey Bar', category: 'lounge', district: 'Friesenviertel', openUntil: '02:00', vibe: 'Cathedral skyline' },
    { name: 'Shepheard Bar', category: 'bar', district: 'Rathenauviertel', openUntil: '03:00', vibe: 'Signature drinks' },
    { name: 'Papa Joe’s Jazzlokal', category: 'live', district: 'Altstadt', openUntil: '01:30', vibe: 'Daily live jazz' },
  ],
  'düsseldorf': [
    { name: 'Nachtresidenz', category: 'club', district: 'Stadtmitte', openUntil: '05:00', vibe: 'Grand hall & DJs' },
    { name: 'The View Skylounge', category: 'lounge', district: 'MedienHafen', openUntil: '02:00', vibe: 'Rhine panorama' },
    { name: 'Ellington Bar', category: 'bar', district: 'Stadtmitte', openUntil: '03:00', vibe: 'Artisan cocktails' },
    { name: 'Dr. Jazz Club', category: 'live', district: 'Derendorf', openUntil: '01:30', vibe: 'Acoustic & jazz' },
  ],
  hamburg: [
    { name: 'Moondoo', category: 'club', district: 'Reeperbahn', openUntil: '05:00', vibe: 'Indie & house' },
    { name: 'Clouds Heaven’s Nest', category: 'lounge', district: 'St. Pauli', openUntil: '02:00', vibe: 'Harbor rooftop' },
    { name: 'Le Lion Bar de Paris', category: 'bar', district: 'Altstadt', openUntil: '02:00', vibe: 'Classic cocktails' },
    { name: 'Birdland Jazz Club', category: 'live', district: 'Eimsbüttel', openUntil: '01:00', vibe: 'Live jazz sessions' },
  ],
  wuppertal: [
    { name: 'U-Club Wuppertal', category: 'club', district: 'Barmen', openUntil: '05:00', vibe: 'DJs & late nights' },
    { name: 'Bar Celona Lounge', category: 'lounge', district: 'Elberfeld', openUntil: '01:30', vibe: 'Warm drinks & tapas' },
    { name: 'Beatz & Kekse Bar', category: 'bar', district: 'Luisenviertel', openUntil: '02:30', vibe: 'Cocktails & beats' },
    { name: 'Live Club Barmen', category: 'live', district: 'Barmen', openUntil: '02:00', vibe: 'Concerts & live sets' },
  ],
  vienna: [
    { name: 'Volksgarten Clubdisco', category: 'club', district: 'Innere Stadt', openUntil: '05:00', vibe: 'Garden & dancefloor' },
    { name: 'Das LOFT Lounge', category: 'lounge', district: 'Leopoldstadt', openUntil: '02:00', vibe: '18th-floor view' },
    { name: 'Kleinod Cocktailbar', category: 'bar', district: 'Innere Stadt', openUntil: '03:00', vibe: 'Refined cocktails' },
    { name: 'Porgy & Bess', category: 'live', district: 'Innere Stadt', openUntil: '01:30', vibe: 'Live jazz & music' },
  ],
  zurich: [
    { name: 'Kaufleuten Club', category: 'club', district: 'Kreis 1', openUntil: '05:00', vibe: 'Classic Zurich nightlife' },
    { name: 'Clouds Bar Prime Tower', category: 'lounge', district: 'Zürich-West', openUntil: '02:00', vibe: '35th-floor skyline' },
    { name: 'Widder Bar', category: 'bar', district: 'Altstadt', openUntil: '02:00', vibe: 'Spirits & cocktails' },
    { name: 'Moods Jazz Club', category: 'live', district: 'Zürich-West', openUntil: '01:30', vibe: 'Live jazz & soul' },
  ],
  belgrade: [
    { name: 'Splav Leto', category: 'club', district: 'Sava Quay', openUntil: '05:00', vibe: 'Riverfront DJs' },
    { name: 'SkyLounge Belgrade', category: 'lounge', district: 'Slavija', openUntil: '02:00', vibe: 'Rooftop cocktails' },
    { name: 'Kultura Bar', category: 'bar', district: 'Vračar', openUntil: '02:30', vibe: 'Signature mixology' },
    { name: 'BitefArtCafe', category: 'live', district: 'Palilula', openUntil: '02:00', vibe: 'Live Balkan & funk' },
  ],
  sarajevo: [
    { name: 'Silver & Smoke', category: 'club', district: 'Centar', openUntil: '04:00', vibe: 'Deep house & techno' },
    { name: 'Hecco Deluxe Lounge', category: 'lounge', district: 'Ferhadija', openUntil: '01:00', vibe: 'City panorama' },
    { name: 'Blind Tiger Bar', category: 'bar', district: 'Dalmatinska', openUntil: '02:00', vibe: 'Cocktails & bites' },
    { name: 'Jazzbina Sarajevo', category: 'live', district: 'Maršala Tita', openUntil: '02:00', vibe: 'Live jazz & rock' },
  ],
  zagreb: [
    { name: 'Mint Club & More', category: 'club', district: 'Trešnjevka', openUntil: '04:30', vibe: 'Cabaret & DJs' },
    { name: 'Rooftop Lateral', category: 'lounge', district: 'Vukovarska', openUntil: '01:30', vibe: '26th-floor lounge' },
    { name: 'Swanky Monkey Garden', category: 'bar', district: 'Ilica', openUntil: '02:00', vibe: 'Courtyard cocktails' },
    { name: 'Sax! Club', category: 'live', district: 'Palmotićeva', openUntil: '02:30', vibe: 'Live bands' },
  ],
  istanbul: [
    { name: 'Oligark Istanbul', category: 'club', district: 'Kuruçeşme', openUntil: '04:00', vibe: 'Bosphorus clubbing' },
    { name: 'Mikla Rooftop Bar', category: 'lounge', district: 'Beyoğlu', openUntil: '02:00', vibe: 'Golden Horn view' },
    { name: 'Alexandra Cocktail Bar', category: 'bar', district: 'Arnavutköy', openUntil: '02:30', vibe: 'Waterfront drinks' },
    { name: 'Nardis Jazz Club', category: 'live', district: 'Galata', openUntil: '01:00', vibe: 'Live jazz nightly' },
  ],
  athens: [
    { name: 'Lohan Nightclub', category: 'club', district: 'Gazi', openUntil: '06:00', vibe: 'Mainstream & house' },
    { name: 'A for Athens Rooftop', category: 'lounge', district: 'Monastiraki', openUntil: '03:00', vibe: 'Acropolis panorama' },
    { name: 'The Clumsies', category: 'bar', district: 'Syntagma', openUntil: '03:00', vibe: 'World-class cocktails' },
    { name: 'Half Note Jazz Club', category: 'live', district: 'Mets', openUntil: '02:00', vibe: 'Live music stage' },
  ],
  london: [
    { name: 'Fabric London', category: 'club', district: 'Farringdon', openUntil: '06:00', vibe: 'Electronic rooms' },
    { name: 'Sky Garden Bar', category: 'lounge', district: 'City', openUntil: '01:00', vibe: 'Skyline garden' },
    { name: 'Connaught Bar', category: 'bar', district: 'Mayfair', openUntil: '01:00', vibe: 'Luxury cocktails' },
    { name: 'Ronnie Scott’s', category: 'live', district: 'Soho', openUntil: '03:00', vibe: 'Iconic live jazz' },
  ],
  paris: [
    { name: 'Rex Club', category: 'club', district: 'Grands Boulevards', openUntil: '07:00', vibe: 'House & techno' },
    { name: 'Le Perchoir Marais', category: 'lounge', district: 'Marais', openUntil: '02:00', vibe: 'Rooftop sunset bar' },
    { name: 'Little Red Door', category: 'bar', district: '3e Arr.', openUntil: '02:00', vibe: 'Craft cocktails' },
    { name: 'Le Duc des Lombards', category: 'live', district: 'Châtelet', openUntil: '03:00', vibe: 'Live jazz club' },
  ],
  rome: [
    { name: 'Shari Vari Club', category: 'club', district: 'Pantheon', openUntil: '04:00', vibe: 'Multi-room DJs' },
    { name: 'Hey Güey Rooftop', category: 'lounge', district: 'Trastevere', openUntil: '01:30', vibe: 'Terrace & drinks' },
    { name: 'Drink Kong', category: 'bar', district: 'Monti', openUntil: '02:00', vibe: 'Modern cocktail bar' },
    { name: 'Alexanderplatz Jazz', category: 'live', district: 'Prati', openUntil: '01:30', vibe: 'Historic live jazz' },
  ],
  milan: [
    { name: 'Justme Milano', category: 'club', district: 'Parco Sempione', openUntil: '05:00', vibe: 'Garden club & DJs' },
    { name: 'Ceresio 7 Rooftop', category: 'lounge', district: 'Monumentale', openUntil: '01:30', vibe: 'Poolside skyline' },
    { name: 'Camparino in Galleria', category: 'bar', district: 'Duomo', openUntil: '01:00', vibe: 'Classic aperitivo' },
    { name: 'Blue Note Milano', category: 'live', district: 'Isola', openUntil: '01:00', vibe: 'Live jazz stage' },
  ],
  'new york': [
    { name: 'Marquee New York', category: 'club', district: 'Chelsea', openUntil: '04:00', vibe: 'DJ nights' },
    { name: 'Overstory Rooftop', category: 'lounge', district: 'FiDi', openUntil: '01:00', vibe: '64th-floor terrace' },
    { name: 'Dante West Village', category: 'bar', district: 'West Village', openUntil: '01:00', vibe: 'Craft cocktails' },
    { name: 'Blue Note NYC', category: 'live', district: 'Greenwich Village', openUntil: '02:00', vibe: 'Live jazz sets' },
  ],
  barcelona: [
    { name: 'Opium Barcelona', category: 'club', district: 'Barceloneta', openUntil: '06:00', vibe: 'Beachfront club' },
    { name: 'Eclipse W Rooftop', category: 'lounge', district: 'Barceloneta', openUntil: '03:00', vibe: 'Mediterranean view' },
    { name: 'Paradiso Bar', category: 'bar', district: 'El Born', openUntil: '03:00', vibe: 'Creative cocktails' },
    { name: 'Jamboree Jazz Club', category: 'live', district: 'Plaça Reial', openUntil: '05:00', vibe: 'Live jazz & soul' },
  ],
  amsterdam: [
    { name: 'Escape Club', category: 'club', district: 'Rembrandtplein', openUntil: '05:00', vibe: 'Mainstage DJs' },
    { name: 'Madam Skybar', category: 'lounge', district: 'Noord', openUntil: '03:00', vibe: '360° city view' },
    { name: 'Door 74', category: 'bar', district: 'Centrum', openUntil: '03:00', vibe: 'Speakeasy cocktails' },
    { name: 'Bimhuis', category: 'live', district: 'Piet Heinkade', openUntil: '01:00', vibe: 'Live jazz & impro' },
  ],
};

const GENERIC_VIBES: Record<LangCode, Record<NightlifeCategory, string>> = {
  DE: { club: 'DJ & Tanzfläche', lounge: 'Rooftop & Drinks', bar: 'Signature-Cocktails', live: 'Live-Band & Akustik' },
  BHS: { club: 'DJ i plesni podijum', lounge: 'Pogled i piće', bar: 'Kokteli i atmosfera', live: 'Živa muzika i bend' },
  IT: { club: 'DJ e pista', lounge: 'Terrazza e drink', bar: 'Cocktail d’autore', live: 'Band dal vivo' },
  GR: { club: 'DJ & μουσική', lounge: 'Θέα & ποτά', bar: 'Κοκτέιλ', live: 'Ζωντανή μπάντα' },
  TR: { club: 'DJ ve dans', lounge: 'Manzara ve içecek', bar: 'Özel kokteyller', live: 'Canlı performans' },
  RU: { club: 'DJ и танцпол', lounge: 'Вид и коктейли', bar: 'Авторские напитки', live: 'Живая группа' },
  PL: { club: 'DJ i parkiet', lounge: 'Taras i drinki', bar: 'Autorskie koktajle', live: 'Zespół na żywo' },
  RO: { club: 'DJ și dans', lounge: 'Terasă și băuturi', bar: 'Cocktailuri', live: 'Trupă live' },
  AR: { club: 'دي جي وأجواء ليلية', lounge: 'إطلالة ومشروبات', bar: 'كوكتيلات مميزة', live: 'عزف حي' },
  EN: { club: 'DJs & late beats', lounge: 'Skyline & drinks', bar: 'Craft cocktails', live: 'Live bands & acoustics' },
};

export function getNightlifeSpots(cityName: string, lang: LangCode): NightlifeSpot[] {
  const cleanCity = cityName.trim();
  const key = normalizeWorldQuery(cleanCity);
  const matched =
    CURATED_NIGHTLIFE[cleanCity.toLowerCase()] ??
    CURATED_NIGHTLIFE[key] ??
    Object.entries(CURATED_NIGHTLIFE).find(([k]) => normalizeWorldQuery(k) === key)?.[1];

  if (matched) {
    return matched.map((item, idx) => ({ ...item, id: `nl-${key}-${idx}` }));
  }

  const label = cleanCity || 'City Center';
  const vibes = GENERIC_VIBES[lang];
  return [
    { id: `nl-gen-0`, name: `${label} Sky Lounge`, category: 'lounge', district: label, openUntil: '02:00', vibe: vibes.lounge },
    { id: `nl-gen-1`, name: `Club Aura ${label}`, category: 'club', district: label, openUntil: '05:00', vibe: vibes.club },
    { id: `nl-gen-2`, name: `Velvet Cocktail Bar`, category: 'bar', district: label, openUntil: '03:00', vibe: vibes.bar },
    { id: `nl-gen-3`, name: `${label} Live Stage`, category: 'live', district: label, openUntil: '01:30', vibe: vibes.live },
  ];
}

export const SEE_AND_ENJOY_URL = 'https://mitrox-portal.vercel.app';

export interface GeocodeHit {
  label: string;
  cityName: string;
  country: string;
  lat: number;
  lng: number;
}

export async function geocodeWorldwide(query: string): Promise<GeocodeHit[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: GeocodeHit[] };
    return Array.isArray(data.results) ? data.results : [];
  } catch {
    return [];
  }
}

export async function reverseGeocodeWorldwide(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(`/api/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { label?: string | null };
    return typeof data.label === 'string' && data.label.trim() ? data.label.trim() : null;
  } catch {
    return null;
  }
}
