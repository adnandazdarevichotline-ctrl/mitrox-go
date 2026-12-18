import type {
  GroceryCategory,
  GroceryItem,
  LangCode,
  MatchedGroceryLine,
  MenuItem,
  Restaurant,
} from '../types/app';

export const GROCERY_STORE_ID = 'mitrox-fresh-supermarket';

export const GROCERY_STORE_RESTAURANT: Restaurant = {
  id: GROCERY_STORE_ID,
  name: 'MITROX Fresh & Supermarket',
  category: 'market',
  rating: 4.9,
  reviewCount: 920,
  etaRange: '15–25 min',
  deliveryFee: 1.49,
  minOrder: 10,
  image: '/src/assets/images/grocery_express_market_1797576666936.jpg',
  monogram: 'MF',
  accentTone: 'jade',
  taglineKey: 'restTagMarket',
  items: [],
};

export const GROCERY_CATEGORIES: Exclude<GroceryCategory, 'all'>[] = [
  'produce',
  'bakery',
  'meat',
  'dairy',
  'drinks',
  'household',
];

export const GROCERY_ITEMS: GroceryItem[] = [
  // 1. Sveže voće i povrće
  {
    id: 'gr-jabuke',
    category: 'produce',
    nameBhs: 'Crvene jabuke',
    nameDe: 'Rote Äpfel',
    nameEn: 'Red Apples',
    unit: '1 kg',
    priceEur: 2.2,
    keywords: ['jabuk', 'jabuka', 'jabuke', 'apfel', 'apfeln', 'aepfel', 'apple', 'apples', 'elma', 'jablk', 'mere'],
  },
  {
    id: 'gr-banane',
    category: 'produce',
    nameBhs: 'Banane',
    nameDe: 'Bananen',
    nameEn: 'Bananas',
    unit: '1 kg',
    priceEur: 1.65,
    keywords: ['banan', 'banana', 'banane', 'bananen', 'muz'],
  },
  {
    id: 'gr-paradajz',
    category: 'produce',
    nameBhs: 'Paradajz domaći',
    nameDe: 'Strauchtomaten',
    nameEn: 'Vine Tomatoes',
    unit: '1 kg',
    priceEur: 2.9,
    keywords: ['paradajz', 'rajcic', 'tomat', 'tomate', 'tomaten', 'tomato', 'domates', 'pomidor', 'rosii'],
  },
  {
    id: 'gr-krastavac',
    category: 'produce',
    nameBhs: 'Sveži krastavac',
    nameDe: 'Salatgurke',
    nameEn: 'Fresh Cucumber',
    unit: '1 kom',
    priceEur: 0.95,
    keywords: ['krastav', 'gurke', 'gurken', 'cucumber', 'salatalik', 'ogorek', 'castravet'],
  },
  {
    id: 'gr-krompir',
    category: 'produce',
    nameBhs: 'Krompir beli',
    nameDe: 'Kartoffeln',
    nameEn: 'White Potatoes',
    unit: '2 kg',
    priceEur: 2.6,
    keywords: ['krompir', 'krumpir', 'kartoffel', 'kartoffeln', 'potato', 'patates', 'ziemniak', 'cartof'],
  },
  {
    id: 'gr-luk',
    category: 'produce',
    nameBhs: 'Crni luk',
    nameDe: 'Speisezwiebeln',
    nameEn: 'Yellow Onions',
    unit: '1 kg',
    priceEur: 1.4,
    keywords: ['crni luk', 'luk', 'zwiebel', 'zwiebeln', 'onion', 'sogan', 'cebula', 'ceapa'],
  },
  {
    id: 'gr-paprika',
    category: 'produce',
    nameBhs: 'Paprika babura',
    nameDe: 'Paprika Mix',
    nameEn: 'Bell Peppers',
    unit: '1 kg',
    priceEur: 3.4,
    balkanSpecialty: true,
    keywords: ['paprik', 'babur', 'pepper', 'biber', 'ardei'],
  },
  {
    id: 'gr-limun',
    category: 'produce',
    nameBhs: 'Limun sveži',
    nameDe: 'Zitronen',
    nameEn: 'Fresh Lemons',
    unit: '500 g',
    priceEur: 1.5,
    keywords: ['limun', 'zitron', 'lemon', 'limon', 'cytryn', 'lamai'],
  },
  {
    id: 'gr-ajvar',
    category: 'produce',
    nameBhs: 'Domaći ajvar blagi',
    nameDe: 'Hausgemachter Ajvar',
    nameEn: 'Roasted Red Ajvar',
    unit: '550 g',
    priceEur: 3.9,
    balkanSpecialty: true,
    keywords: ['ajvar', 'pindjur', 'ljutenic'],
  },

  // 2. Pekara i peciva
  {
    id: 'gr-crni-hleb',
    category: 'bakery',
    nameBhs: 'Crni hleb domaći',
    nameDe: 'Vollkorn- / Schwarzbrot',
    nameEn: 'Dark Country Bread',
    unit: '500 g',
    priceEur: 2.1,
    keywords: ['crni hleb', 'crni kruh', 'crnog hleb', 'crnog kruh', 'vollkornbrot', 'schwarzbrot', 'dunkles brot', 'roggenbrot', 'dark bread', 'brown bread', 'chleb razowy', 'paine neagra'],
  },
  {
    id: 'gr-beli-hleb',
    category: 'bakery',
    nameBhs: 'Beli hleb sveži',
    nameDe: 'Weißbrot frisch',
    nameEn: 'Fresh White Loaf',
    unit: '500 g',
    priceEur: 1.7,
    keywords: ['beli hleb', 'bijeli hleb', 'bijeli kruh', 'hleb', 'kruh', 'hleba', 'kruha', 'vekna', 'weissbrot', 'brot', 'bread', 'ekmek', 'chleb', 'paine'],
  },
  {
    id: 'gr-somun',
    category: 'bakery',
    nameBhs: 'Somun / Lepinja topla',
    nameDe: 'Warmes Fladenbrot (Somun)',
    nameEn: 'Warm Balkan Somun',
    unit: '1 kom',
    priceEur: 0.9,
    balkanSpecialty: true,
    keywords: ['somun', 'lepinj', 'fladenbrot', 'pitice'],
  },
  {
    id: 'gr-burek',
    category: 'bakery',
    nameBhs: 'Burek sa mesom',
    nameDe: 'Börek mit Rindfleisch',
    nameEn: 'Meat Burek',
    unit: '300 g',
    priceEur: 3.8,
    balkanSpecialty: true,
    keywords: ['burek', 'borek', 'pita sa mesom', 'pita'],
  },
  {
    id: 'gr-kifle',
    category: 'bakery',
    nameBhs: 'Kifle / Pecivo sveže',
    nameDe: 'Frische Brötchen',
    nameEn: 'Fresh Bread Rolls',
    unit: '4 kom',
    priceEur: 2.0,
    keywords: ['kifl', 'peciv', 'broetchen', 'brotchen', 'semmel', 'rolls', 'bulki'],
  },
  {
    id: 'gr-tost',
    category: 'bakery',
    nameBhs: 'Integralni tost',
    nameDe: 'Vollkorntoast',
    nameEn: 'Wholegrain Toast',
    unit: '500 g',
    priceEur: 1.85,
    keywords: ['tost', 'toast', 'integralni'],
  },

  // 3. Meso i suhomesnato
  {
    id: 'gr-cevapi',
    category: 'meat',
    nameBhs: 'Ćevapi sveži juneći',
    nameDe: 'Frische Cevapcici (Rind)',
    nameEn: 'Fresh Beef Ćevapi',
    unit: '500 g',
    priceEur: 6.5,
    balkanSpecialty: true,
    keywords: ['cevap', 'cevapi', 'cevapcici'],
  },
  {
    id: 'gr-piletina',
    category: 'meat',
    nameBhs: 'Pileći file sveži',
    nameDe: 'Hähnchenbrustfilet',
    nameEn: 'Chicken Breast Fillet',
    unit: '500 g',
    priceEur: 5.4,
    keywords: ['piletin', 'pileci', 'pilece', 'piletina', 'file', 'hahnchen', 'haehnchen', 'huhn', 'chicken', 'tavuk', 'kurczak', 'pui'],
  },
  {
    id: 'gr-mleveno',
    category: 'meat',
    nameBhs: 'Mleveno juneće meso',
    nameDe: 'Rinderhackfleisch',
    nameEn: 'Minced Beef',
    unit: '500 g',
    priceEur: 5.9,
    keywords: ['mleven', 'mljeven', 'junec', 'hackfleisch', 'rinderhack', 'minced beef', 'kiyma'],
  },
  {
    id: 'gr-sudzuk',
    category: 'meat',
    nameBhs: 'Goveđi suđuk',
    nameDe: 'Rinder-Sucuk (Suđuk)',
    nameEn: 'Beef Sudžuk Sausage',
    unit: '250 g',
    priceEur: 4.9,
    balkanSpecialty: true,
    keywords: ['sudzuk', 'suduk', 'sucuk'],
  },
  {
    id: 'gr-suvo-meso',
    category: 'meat',
    nameBhs: 'Suvo meso / Pršuta',
    nameDe: 'Geräuchertes Rindfleisch',
    nameEn: 'Smoked Beef / Prosciutto',
    unit: '200 g',
    priceEur: 5.8,
    balkanSpecialty: true,
    keywords: ['suvo meso', 'suho meso', 'prsut', 'prshuta', 'pastirma', 'schinken', 'bresaola'],
  },
  {
    id: 'gr-cajna',
    category: 'meat',
    nameBhs: 'Čajna kobasica',
    nameDe: 'Cajna Salami',
    nameEn: 'Čajna Dry Salami',
    unit: '200 g',
    priceEur: 3.6,
    balkanSpecialty: true,
    keywords: ['cajn', 'kobasic', 'salam', 'wurst'],
  },

  // 4. Mlečni proizvodi
  {
    id: 'gr-mleko',
    category: 'dairy',
    nameBhs: 'Sveže mleko 3.5%',
    nameDe: 'Frische Vollmilch 3,5%',
    nameEn: 'Fresh Whole Milk 3.5%',
    unit: '1 L',
    priceEur: 1.25,
    keywords: ['mlek', 'mlijek', 'milch', 'vollmilch', 'milk', 'sut', 'mleko', 'lapte'],
  },
  {
    id: 'gr-jogurt',
    category: 'dairy',
    nameBhs: 'Jogurt tečni 2.8%',
    nameDe: 'Trinkjoghurt 2,8%',
    nameEn: 'Drinking Yogurt',
    unit: '1 L',
    priceEur: 1.65,
    balkanSpecialty: true,
    keywords: ['jogurt', 'joghurt', 'yogurt', 'yogourt', 'iaurt'],
  },
  {
    id: 'gr-pavlaka',
    category: 'dairy',
    nameBhs: 'Kisela pavlaka',
    nameDe: 'Saure Sahne / Schmand',
    nameEn: 'Sour Cream',
    unit: '400 g',
    priceEur: 1.45,
    keywords: ['pavlak', 'vrhnj', 'schmand', 'sahne', 'sour cream', 'smietana', 'smantana'],
  },
  {
    id: 'gr-kajmak',
    category: 'dairy',
    nameBhs: 'Domaći kajmak',
    nameDe: 'Balkan Kaymak',
    nameEn: 'Creamy Balkan Kajmak',
    unit: '250 g',
    priceEur: 3.9,
    balkanSpecialty: true,
    keywords: ['kajmak', 'kaymak'],
  },
  {
    id: 'gr-sir',
    category: 'dairy',
    nameBhs: 'Beli sir u kriški',
    nameDe: 'Weißkäse / Hirtenkäse',
    nameEn: 'White Cheese / Feta',
    unit: '400 g',
    priceEur: 4.2,
    balkanSpecialty: true,
    keywords: ['beli sir', 'bijeli sir', 'sir', 'sira', 'feta', 'kase', 'kaese', 'cheese', 'peynir', 'ser', 'branza'],
  },
  {
    id: 'gr-maslac',
    category: 'dairy',
    nameBhs: 'Maslac / Puter',
    nameDe: 'Deutsche Markenbutter',
    nameEn: 'Fresh Butter',
    unit: '250 g',
    priceEur: 2.45,
    keywords: ['maslac', 'puter', 'butter', 'tereyagi', 'maslo', 'unt'],
  },
  {
    id: 'gr-jaja',
    category: 'dairy',
    nameBhs: 'Jaja domaća (M)',
    nameDe: 'Freilandeier (10 Stk.)',
    nameEn: 'Free-Range Eggs (10 pcs)',
    unit: '10 kom',
    priceEur: 2.8,
    keywords: ['jaj', 'jaja', 'jaje', 'eier', 'ei', 'egg', 'eggs', 'yumurta', 'oua'],
  },

  // 5. Pića i voda
  {
    id: 'gr-kisela-voda',
    category: 'drinks',
    nameBhs: 'Mineralna kisela voda',
    nameDe: 'Mineralwasser Classic',
    nameEn: 'Sparkling Mineral Water',
    unit: '1.5 L',
    priceEur: 0.95,
    balkanSpecialty: true,
    keywords: ['kisela', 'kisele', 'kiseljak', 'mineraln', 'sprudel', 'sparkling', 'gaziran', 'knjaz'],
  },
  {
    id: 'gr-paket-vode',
    category: 'drinks',
    nameBhs: 'Paket vode (6 × 1.5 L)',
    nameDe: 'Wasser-Sixpack (6 × 1,5 L)',
    nameEn: 'Water Six-Pack (6 × 1.5 L)',
    unit: '6 × 1.5 L',
    priceEur: 4.2,
    keywords: ['paket vod', 'paketa vod', 'pakete vod', 'karton vod', 'sixpack', 'kasten wasser', 'water pack'],
  },
  {
    id: 'gr-voda',
    category: 'drinks',
    nameBhs: 'Izvorska voda negazirana',
    nameDe: 'Stilles Wasser',
    nameEn: 'Still Spring Water',
    unit: '1.5 L',
    priceEur: 0.75,
    keywords: ['voda', 'vode', 'vodu', 'wasser', 'water', 'stilles', 'woda', 'apa'],
  },
  {
    id: 'gr-sok-pomorandza',
    category: 'drinks',
    nameBhs: 'Sok od pomorandže 100%',
    nameDe: 'Orangensaft 100%',
    nameEn: '100% Orange Juice',
    unit: '1 L',
    priceEur: 2.1,
    keywords: ['pomorandz', 'narandz', 'orangensaft', 'orange juice', 'sok od nar', 'sok od pom', 'portakal'],
  },
  {
    id: 'gr-sok-jabuka',
    category: 'drinks',
    nameBhs: 'Sok od jabuke',
    nameDe: 'Apfelsaft',
    nameEn: 'Apple Juice',
    unit: '1 L',
    priceEur: 1.65,
    keywords: ['sok od jabuk', 'apfelsaft', 'apple juice', 'sok', 'saft', 'juice'],
  },
  {
    id: 'gr-kafa',
    category: 'drinks',
    nameBhs: 'Domaća kafa mlevena',
    nameDe: 'Balkan Kaffee gemahlen',
    nameEn: 'Traditional Ground Coffee',
    unit: '500 g',
    priceEur: 6.9,
    balkanSpecialty: true,
    keywords: ['kaf', 'kava', 'kave', 'kaffee', 'coffee', 'kahve', 'kawa', 'cafea', 'dzezv'],
  },
  {
    id: 'gr-caj',
    category: 'drinks',
    nameBhs: 'Čaj kamilica / nana',
    nameDe: 'Kamillen- / Pfefferminztee',
    nameEn: 'Chamomile / Mint Tea',
    unit: '20 kom',
    priceEur: 1.9,
    keywords: ['caj', 'kamilic', 'nana', 'tee', 'tea', 'cay', 'herbata', 'ceai'],
  },
  {
    id: 'gr-ayran',
    category: 'drinks',
    nameBhs: 'Ayran sveži',
    nameDe: 'Frischer Ayran',
    nameEn: 'Chilled Ayran',
    unit: '250 ml',
    priceEur: 1.1,
    balkanSpecialty: true,
    keywords: ['ayran', 'ajran'],
  },

  // 6. Kućna hemija
  {
    id: 'gr-toalet-papir',
    category: 'household',
    nameBhs: 'Toalet papir 3-slojni',
    nameDe: 'Toilettenpapier 3-lagig',
    nameEn: 'Toilet Paper (10 rolls)',
    unit: '10 rolni',
    priceEur: 3.95,
    keywords: ['toalet', 'wc papir', 'toilettenpapier', 'klopapier', 'toilet paper', 'papier toalet'],
  },
  {
    id: 'gr-deterdzent-sudovi',
    category: 'household',
    nameBhs: 'Deterdžent za sudove',
    nameDe: 'Spülmittel',
    nameEn: 'Dishwashing Liquid',
    unit: '500 ml',
    priceEur: 1.85,
    keywords: ['sudov', 'detergent za sud', 'deterdzent za sud', 'spulmittel', 'spuelmittel', 'dish', 'fairy', 'pril'],
  },
  {
    id: 'gr-prasak',
    category: 'household',
    nameBhs: 'Prašak za veš',
    nameDe: 'Waschmittel (20 WL)',
    nameEn: 'Laundry Detergent',
    unit: '20 pranja',
    priceEur: 6.5,
    keywords: ['prasak', 'ves', 'waschmittel', 'waschpulver', 'laundry', 'ariel', 'persil', 'deterdzent'],
  },
  {
    id: 'gr-sapun',
    category: 'household',
    nameBhs: 'Tečni sapun',
    nameDe: 'Flüssigseife',
    nameEn: 'Liquid Hand Soap',
    unit: '300 ml',
    priceEur: 1.6,
    keywords: ['sapun', 'seife', 'soap', 'sabun', 'mydlo'],
  },
  {
    id: 'gr-ubrusi',
    category: 'household',
    nameBhs: 'Kuhinjski ubrusi',
    nameDe: 'Küchenrollen (4 Stk.)',
    nameEn: 'Kitchen Paper Towels',
    unit: '4 rolne',
    priceEur: 2.75,
    keywords: ['ubrus', 'kuchenrolle', 'kuechenrolle', 'zewa', 'paper towel'],
  },
  {
    id: 'gr-ciscenje',
    category: 'household',
    nameBhs: 'Sredstvo za čišćenje',
    nameDe: 'Allzweckreiniger',
    nameEn: 'All-Purpose Cleaner',
    unit: '1 L',
    priceEur: 2.9,
    keywords: ['ciscenj', 'reiniger', 'cleaner', 'ajax', 'pod'],
  },
  {
    id: 'gr-kese',
    category: 'household',
    nameBhs: 'Kese za smeće 35 L',
    nameDe: 'Müllbeutel 35 L',
    nameEn: 'Trash Bags 35 L',
    unit: '30 kom',
    priceEur: 1.55,
    keywords: ['kese', 'kesa', 'smec', 'mullbeutel', 'muellbeutel', 'trash bag'],
  },
  {
    id: 'gr-lekovi',
    category: 'household',
    nameBhs: 'Lekovi bez recepta / Apoteka',
    nameDe: 'Apotheken-Basisset (rezeptfrei)',
    nameEn: 'Medicine / Pharmacy Essentials',
    unit: '1 pak',
    priceEur: 6.9,
    keywords: [
      'lekovi', 'lekove', 'lekov', 'lek', 'lijek', 'lijekovi', 'tablete', 'tabletten',
      'medikament', 'medikamente', 'arznei', 'schmerzmittel', 'apotheke', 'apotek',
      'medicine', 'medicines', 'pharmacy', 'painkiller', 'medicina', 'medicine', 'farmacia',
      'φαρμακα', 'φαρμακο', 'φαρμακειο', 'ilac', 'ilaclar', 'eczane',
      'lekarstva', 'lekarstvo', 'tabletki', 'apteka', 'leki', 'medicamente', 'farmacie',
      'ادوية', 'ادويه', 'دواء', 'صيدلية', 'حبوب',
    ],
  },
  {
    id: 'gr-vitamin-c',
    category: 'household',
    nameBhs: 'Vitamin C + Cink',
    nameDe: 'Vitamin C + Zink',
    nameEn: 'Vitamin C + Zinc',
    unit: '20 kom',
    priceEur: 3.4,
    keywords: ['vitamin', 'vitamini', 'vitamine', 'cink', 'zink', 'zinc', 'βιταμιν', 'فيتامين'],
  },
  {
    id: 'gr-flasteri',
    category: 'household',
    nameBhs: 'Flasteri / Prva pomoć',
    nameDe: 'Pflaster-Set / Erste Hilfe',
    nameEn: 'Bandages / First Aid',
    unit: '20 kom',
    priceEur: 2.9,
    keywords: ['flaster', 'pflaster', 'zavoj', 'bandage', 'bandages', 'plaster', 'πλαστρ', 'plastyr', 'ضماد', 'ضمادات'],
  },
];

const MULTI_LABELS: Record<string, Partial<Record<LangCode, string>>> = {
  'gr-jabuke': { IT: 'Mele rosse', GR: 'Κόκκινα μήλα', TR: 'Kırmızı elma', RU: 'Красные яблоки', PL: 'Czerwone jabłka', RO: 'Mere roșii', AR: 'تفاح أحمر' },
  'gr-banane': { IT: 'Banane', GR: 'Μπανάνες', TR: 'Muz', RU: 'Бананы', PL: 'Banany', RO: 'Banane', AR: 'موز' },
  'gr-paradajz': { IT: 'Pomodori', GR: 'Ντομάτες', TR: 'Domates', RU: 'Помидоры', PL: 'Pomidory', RO: 'Roșii', AR: 'طماطم' },
  'gr-krastavac': { IT: 'Cetriolo fresco', GR: 'Αγγούρι', TR: 'Salatalık', RU: 'Свежий огурец', PL: 'Ogórek świeży', RO: 'Castravete', AR: 'خيار طازج' },
  'gr-krompir': { IT: 'Patate', GR: 'Πατάτες', TR: 'Patates', RU: 'Картофель', PL: 'Ziemniaki', RO: 'Cartofi', AR: 'بطاطس' },
  'gr-luk': { IT: 'Cipolle', GR: 'Κρεμμύδια', TR: 'Soğan', RU: 'Лук репчатый', PL: 'Cebula', RO: 'Ceapă', AR: 'بصل' },
  'gr-limun': { IT: 'Limoni', GR: 'Λεμόνια', TR: 'Limon', RU: 'Лимоны', PL: 'Cytryny', RO: 'Lămâi', AR: 'ليمون' },
  'gr-crni-hleb': { IT: 'Pane integrale', GR: 'Μαύρο ψωμί', TR: 'Tam buğday ekmeği', RU: 'Чёрный хлеб', PL: 'Chleb razowy', RO: 'Pâine neagră', AR: 'خبز أسمر' },
  'gr-beli-hleb': { IT: 'Pane bianco fresco', GR: 'Φρέσκο ψωμί', TR: 'Taze beyaz ekmek', RU: 'Свежий белый хлеб', PL: 'Świeży chleb', RO: 'Pâine albă', AR: 'خبز أبيض طازج' },
  'gr-cevapi': { IT: 'Ćevapi di manzo', GR: 'Τσεβάπι μοσχαρίσιο', TR: 'Dana Ćevapi', RU: 'Чевапи (говядина)', PL: 'Ćevapi wołowe', RO: 'Ćevapi de vită', AR: 'كفتة تشيفابي بقري' },
  'gr-piletina': { IT: 'Petto di pollo', GR: 'Φιλέτο κοτόπουλο', TR: 'Tavuk göğsü', RU: 'Куриное филе', PL: 'Filet z kurczaka', RO: 'Piept de pui', AR: 'صدور دجاج' },
  'gr-mleveno': { IT: 'Carne macinata', GR: 'Κιμάς / Κρέας', TR: 'Dana kıyma', RU: 'Фарш / Мясо', PL: 'Mięso mielone', RO: 'Carne tocată', AR: 'لحم مفروم' },
  'gr-mleko': { IT: 'Latte fresco 3,5%', GR: 'Φρέσκο γάλα 3,5%', TR: 'Taze süt %3,5', RU: 'Свежее молоко 3,5%', PL: 'Świeże mleko 3,5%', RO: 'Lapte proaspăt 3,5%', AR: 'حليب طازج 3.5%' },
  'gr-jogurt': { IT: 'Yogurt da bere', GR: 'Γιαούρτι', TR: 'Yoğurt', RU: 'Йогурт питьевой', PL: 'Jogurt naturalny', RO: 'Iaurt', AR: 'زبادي' },
  'gr-sir': { IT: 'Formaggio bianco', GR: 'Λευκό τυρί / Φέτα', TR: 'Beyaz peynir', RU: 'Белый сыр / Фета', PL: 'Ser biały / Feta', RO: 'Brânză albă', AR: 'جبن أبيض' },
  'gr-maslac': { IT: 'Burro fresco', GR: 'Βούτυρο', TR: 'Tereyağı', RU: 'Сливочное масло', PL: 'Masło świeże', RO: 'Unt', AR: 'زبدة' },
  'gr-jaja': { IT: 'Uova fresche (10)', GR: 'Αυγά (10 τεμ.)', TR: 'Yumurta (10 adet)', RU: 'Яйца (10 шт.)', PL: 'Jajka (10 szt.)', RO: 'Ouă (10 buc.)', AR: 'بيض (10 حبات)' },
  'gr-kisela-voda': { IT: 'Acqua frizzante', GR: 'Ανθρακούχο νερό', TR: 'Maden suyu', RU: 'Газированная вода', PL: 'Woda gazowana', RO: 'Apă minerală', AR: 'مياه فوارة' },
  'gr-voda': { IT: 'Acqua naturale', GR: 'Νερό εμφιαλωμένο', TR: 'İçme suyu', RU: 'Вода без газа', PL: 'Woda niegazowana', RO: 'Apă plată', AR: 'ماء شرب' },
  'gr-kafa': { IT: 'Caffè macinato', GR: 'Καφές αλεσμένος', TR: 'Türk / Balkan kahvesi', RU: 'Молотый кофе', PL: 'Kawa mielona', RO: 'Cafea măcinată', AR: 'قهوة مطحونة' },
  'gr-caj': { IT: 'Tè camomilla / menta', GR: 'Τσάι χαμομήλι / μέντα', TR: 'Papatya / nane çayı', RU: 'Чай ромашка / мята', PL: 'Herbata ziołowa', RO: 'Ceai mușețel / mentă', AR: 'شاي بابونج / نعناع' },
  'gr-sapun': { IT: 'Sapone liquido', GR: 'Υγρό σαπούνι', TR: 'Sıvı sabun', RU: 'Жидкое мыло', PL: 'Mydło w płynie', RO: 'Săpun lichid', AR: 'صابون سائل' },
  'gr-toalet-papir': { IT: 'Carta igienica (10)', GR: 'Χαρτί υγείας', TR: 'Tuvalet kağıdı', RU: 'Туалетная бумага', PL: 'Papier toaletowy', RO: 'Hârtie igienică', AR: 'ورق تواليت' },
  'gr-lekovi': { IT: 'Medicine / Farmacia', GR: 'Φάρμακα (χωρίς συνταγή)', TR: 'İlaç / Eczane paketi', RU: 'Лекарства (без рецепта)', PL: 'Leki / Apteka', RO: 'Medicamente / Farmacie', AR: 'أدوية / صيدلية' },
  'gr-vitamin-c': { IT: 'Vitamina C + Zinco', GR: 'Βιταμίνη C + Ψευδάργυρος', TR: 'C Vitamini + Çinko', RU: 'Витамин C + Цинк', PL: 'Witamina C + Cynk', RO: 'Vitamina C + Zinc', AR: 'فيتامين سي + زنك' },
  'gr-flasteri': { IT: 'Cerotti / Primo soccorso', GR: 'Τραυμαπλάστ', TR: 'Yara bandı', RU: 'Пластыри', PL: 'Plastry', RO: 'Plasturi', AR: 'ضمادات جروح' },
};

const EXTRA_KEYWORDS_BY_ID: Record<string, string[]> = {
  'gr-jabuke': ['mela', 'mele', 'μηλο', 'μηλα', 'yablok', 'yabloki', 'yabloko', 'yabloka', 'jablka', 'jablek', 'mar', 'تفاح'],
  'gr-banane': ['μπανανα', 'μπανανες', 'banany', 'موز'],
  'gr-paradajz': ['pomodoro', 'pomodori', 'ντοματα', 'ντοματες', 'pomidory', 'tomaty', 'rosie', 'طماطم', 'بندورة'],
  'gr-krastavac': ['cetriolo', 'cetrioli', 'αγγουρι', 'αγγουρια', 'ogurec', 'ogurcy', 'ogorki', 'خيار'],
  'gr-krompir': ['patata', 'patate', 'πατατα', 'πατατες', 'kartofel', 'kartoska', 'ziemniaki', 'cartofi', 'بطاطس', 'بطاطا'],
  'gr-luk': ['cipolla', 'cipolle', 'κρεμμυδι', 'κρεμμυδια', 'بصل'],
  'gr-limun': ['limone', 'limoni', 'λεμονι', 'λεμονια', 'limony', 'ليمون'],
  'gr-crni-hleb': ['pane integrale', 'pane nero', 'pane scuro', 'μαυρο ψωμι', 'ολικης ψωμι', 'tam bugday', 'cernyi hleb', 'cernogo hleba', 'temnyi hleb', 'chleb ciemny', 'ciemny chleb', 'خبز اسمر', 'خبز بني'],
  'gr-beli-hleb': ['pane', 'pane bianco', 'ψωμι', 'ψωμια', 'belyi hleb', 'paine alba', 'خبز', 'عيش'],
  'gr-piletina': ['pollo', 'κοτοπουλο', 'kurica', 'kurinoe', 'kurinaya', 'filet', 'دجاج', 'فراخ'],
  'gr-mleveno': ['meso', 'mesa', 'fleisch', 'meat', 'carne', 'κρεας', 'κιμας', 'et', 'myaso', 'myasa', 'fars', 'mieso', 'لحم', 'لحمة'],
  'gr-mleko': ['latte', 'γαλα', 'γαλατα', 'moloko', 'moloka', 'mleka', 'حليب', 'لبن'],
  'gr-jogurt': ['yogurt', 'γιαουρτι', 'iogurt', 'yogurt', 'زبادي', 'لبن زبادي', 'روب'],
  'gr-sir': ['formaggio', 'τυρι', 'τυρια', 'syr', 'syra', 'branza', 'جبن', 'جبنة'],
  'gr-maslac': ['burro', 'βουτυρο', 'slivocnoe maslo', 'زبدة', 'زبد'],
  'gr-jaja': ['uova', 'uovo', 'αυγα', 'αυγο', 'yaica', 'yaico', 'yaic', 'jajka', 'jajek', 'بيض', 'بيضة'],
  'gr-kisela-voda': ['acqua frizzante', 'ανθρακουχο νερο', 'gazirovannaya voda', 'woda gazowana', 'apa minerala', 'مياه فوارة'],
  'gr-voda': ['acqua', 'νερο', 'νερα', 'su', 'vody', 'مياه', 'ماء', 'موية'],
  'gr-sok-pomorandza': ['succo', 'χυμος πορτοκαλι', 'apelsinovyi sok', 'عصير برتقال'],
  'gr-kafa': ['caffe', 'καφες', 'καφε', 'kofe', 'قهوة', 'بن'],
  'gr-caj': ['te', 'camomilla', 'τσαι', 'cai', 'cayu', 'شاي'],
  'gr-toalet-papir': ['carta igienica', 'χαρτι υγειας', 'tuvalet kagidi', 'tualetnaya bumaga', 'hartie igienica', 'ورق تواليت', 'مناديل'],
  'gr-sapun': ['sapone', 'σαπουνι', 'mylo', 'sapun', 'صابون'],
};

export function getGroceryLabel(item: GroceryItem, lang: LangCode): string {
  if (lang === 'BHS') return item.nameBhs;
  if (lang === 'DE') return item.nameDe;
  if (lang === 'EN') return item.nameEn;
  return MULTI_LABELS[item.id]?.[lang] ?? item.nameEn;
}

export function getGrocerySecondaryLabel(item: GroceryItem, lang: LangCode): string {
  if (lang === 'BHS') return item.nameDe;
  if (lang === 'DE') return item.nameBhs;
  return item.nameDe;
}

export function groceryItemToMenuItem(item: GroceryItem, lang: LangCode): MenuItem {
  return {
    id: item.id,
    name: `${getGroceryLabel(item, lang)} (${item.unit})`,
    description: `${getGrocerySecondaryLabel(item, lang)} · ${item.unit}`,
    price: item.priceEur,
    section: item.category,
    extras: [],
  };
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ё: 'e', ж: 'z', з: 'z',
  и: 'i', й: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c',
  ч: 'c', џ: 'dz', ш: 's', щ: 'sc', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function normalizeGroceryText(input: string): string {
  const lower = input.toLowerCase();
  let translit = '';
  for (const ch of lower) {
    translit += CYRILLIC_TO_LATIN[ch] ?? ARABIC_DIGITS[ch] ?? ch;
  }
  return translit
    .replace(/،/g, ',')
    .replace(/؛/g, ';')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/ς/g, 'σ')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/đ/g, 'dj')
    .replace(/dž/g, 'dz')
    .replace(/ł/g, 'l')
    .replace(/ş/g, 's')
    .replace(/ș/g, 's')
    .replace(/ţ/g, 't')
    .replace(/ț/g, 't')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const WORD_NUMBERS: Record<string, number> = {
  pola: 1,
  jedan: 1, jedna: 1, jedno: 1, jednu: 1,
  ein: 1, eine: 1, einen: 1, eins: 1, one: 1,
  uno: 1, una: 1, ενα: 1, ενασ: 1, μια: 1,
  bir: 1, odin: 1, odna: 1, odno: 1, jeden: 1, un: 1, واحد: 1, واحده: 1,
  dva: 2, dve: 2, dvije: 2, dvoje: 2, zwei: 2, two: 2,
  due: 2, δυο: 2, iki: 2, dwa: 2, dwie: 2, doi: 2, doua: 2, اثنين: 2, اثنان: 2,
  tri: 3, drei: 3, three: 3, tre: 3, τρια: 3, τρεισ: 3, uc: 3, trzy: 3, trei: 3, ثلاثه: 3, ثلاث: 3,
  cetiri: 4, vier: 4, four: 4, quattro: 4, τεσσερα: 4, dort: 4, cetyre: 4, cztery: 4, patru: 4, اربعه: 4,
  pet: 5, funf: 5, five: 5, cinque: 5, πεντε: 5, bes: 5, pyat: 5, piec: 5, cinci: 5, خمسه: 5,
  sest: 6, sechs: 6, six: 6, sei: 6, εξι: 6, alti: 6, szesc: 6, sase: 6, سته: 6,
  sedam: 7, sieben: 7, seven: 7, sette: 7, επτα: 7, yedi: 7, sem: 7, siedem: 7, sapte: 7, سبعه: 7,
  osam: 8, acht: 8, eight: 8, otto: 8, οκτω: 8, sekiz: 8, vosem: 8, osiem: 8, opt: 8, ثمانيه: 8,
  devet: 9, neun: 9, nine: 9, nove: 9, εννεα: 9, dokuz: 9, devyat: 9, dziewiec: 9, noua: 9, تسعه: 9,
  deset: 10, zehn: 10, ten: 10, dieci: 10, δεκα: 10, on: 10, desyat: 10, dziesiec: 10, zece: 10, عشره: 10,
};

type UnitKind = 'g' | 'kg' | 'ml' | 'l' | 'kom' | 'roll' | 'pack' | '';

interface ParsedQuantity {
  rawNum: number | null;
  unitKind: UnitKind;
  cleaned: string;
}

const PACK_UNITS = new Set([
  'x', '×', 'paket', 'paketa', 'pakete', 'pakovanje', 'pakovanja',
  'kutija', 'kutije', 'kutiju', 'karton', 'kartona',
  'flasa', 'flase', 'flasu', 'boca', 'boce', 'bocu',
  'vekna', 'vekne', 'veknu', 'pack', 'packung', 'packungen',
  'dose', 'dosen', 'becher', 'tegla', 'tegle', 'teglu',
  'kesa', 'kese', 'kesu', 'kesica', 'kesice', 'kasten', 'sixpack',
  'mreza', 'mrezica', 'mrezice', 'veza', 'veze',
  'pacco', 'pacchi', 'bottiglia', 'bottiglie', 'scatola',
  'πακετο', 'πακετα', 'μπουκαλι', 'μπουκαλια',
  'paczka', 'butelka', 'butelki', 'pachet', 'sticla', 'upakovka', 'pacak', 'علبه', 'عبوه',
]);

function classifyUnit(raw: string | undefined): UnitKind {
  if (!raw) return '';
  const u = raw.toLowerCase();
  if (['g', 'gr', 'gram', 'grama', 'gramm', 'grammi', 'γραμ', 'γραμμαρια', 'جرام', 'غرام'].includes(u)) return 'g';
  if (['kg', 'kila', 'kilu', 'kilo', 'kile', 'kilogram', 'kilograma', 'kilogramm', 'chilo', 'chili', 'κιλο', 'κιλα', 'كيلو'].includes(u)) return 'kg';
  if (['ml', 'milliliter', 'مل'].includes(u)) return 'ml';
  if (['l', 'litara', 'litra', 'litar', 'litru', 'litri', 'litro', 'litre', 'litr', 'litry', 'litrov', 'liter', 'liters', 'λιτρο', 'λιτρα', 'لتر', 'لترات'].includes(u)) return 'l';
  if (['komada', 'komad', 'kom', 'stk', 'stuck', 'stueck', 'pcs', 'piece', 'pieces', 'pezzi', 'adet', 'st', 'stuk', 'sztuk', 'bucati', 'τεμαχια', 'حبه', 'حبات'].includes(u)) return 'kom';
  if (['rolna', 'rolne', 'rolni', 'rolle', 'rollen', 'roll', 'rolls'].includes(u)) return 'roll';
  if (PACK_UNITS.has(u)) return 'pack';
  return '';
}

const UNIT_PATTERN =
  'x|×|kilograma|kilogramm|kilogram|kila|kilu|kilo|kile|chili|chilo|kg|gramm|grammi|grama|gram|gr|g|milliliter|ml|litara|liters|liter|litra|litar|litru|litri|litro|litre|litry|litrov|litr|l|komada|komad|kom|stueck|stuck|stk|pcs|pezzi|adet|stuk|sztuk|bucati|st|pakovanja|pakovanje|paketa|pakete|paket|packungen|packung|pack|pacco|pacchi|paczka|pachet|kutija|kutije|kutiju|kartona|karton|flasa|flase|flasu|boca|boce|bocu|vekna|vekne|veknu|dosen|dose|becher|tegle|teglu|tegla|kesica|kesice|kese|kesu|kesa|kasten|sixpack|rollen|rolle|rolni|rolne|rolna|rolls|roll|γραμμαρια|γραμ|κιλα|κιλο|λιτρα|λιτρο|τεμαχια|πακετα|πακετο|μπουκαλια|μπουκαλι|لترات|لتر|كيلو|جرام|غرام|مل|حبات|حبه|علبه|عبوه';

const NUM_QTY_RE = new RegExp(`(?:^|\\s)(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})?(?=\\s|$)`, 'iu');

function extractQuantity(clause: string): ParsedQuantity {
  if (/(?:^|\s)pola\s+(?:kile|kila|kilu|kilograma|kg)(?=\s|$)/iu.test(clause)) {
    return {
      rawNum: 0.5,
      unitKind: 'kg',
      cleaned: clause.replace(/(?:^|\s)pola\s+(?:kile|kila|kilu|kilograma|kg)(?=\s|$)/iu, ' ').trim(),
    };
  }
  const numMatch = clause.match(NUM_QTY_RE);
  if (numMatch) {
    const rawNum = Number(numMatch[1].replace(',', '.'));
    if (Number.isFinite(rawNum) && rawNum > 0) {
      return {
        rawNum,
        unitKind: classifyUnit(numMatch[2]),
        cleaned: clause.replace(numMatch[0], ' ').trim(),
      };
    }
  }
  const tokens = clause.split(/\s+/);
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok in WORD_NUMBERS) {
      const nextUnit = classifyUnit(tokens[i + 1]);
      return { rawNum: WORD_NUMBERS[tok], unitKind: nextUnit, cleaned: clause };
    }
  }
  return { rawNum: null, unitKind: '', cleaned: clause };
}

function clampQty(n: number): number {
  return Math.min(20, Math.max(1, Math.round(n)));
}

function computePackQuantity(parsed: ParsedQuantity, item: GroceryItem): number {
  if (parsed.rawNum === null) return 1;
  const { rawNum, unitKind } = parsed;

  if (unitKind === 'pack') {
    return clampQty(rawNum);
  }

  const unitLower = item.unit.toLowerCase();

  const multiMatch = unitLower.match(/(\d+)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*(l|ml|kg|g)\b/);
  let itemGrams: number | null = null;
  let itemMl: number | null = null;
  let itemPieces: number | null = null;

  if (multiMatch) {
    const count = Number(multiMatch[1]);
    const each = Number(multiMatch[2].replace(',', '.'));
    const u = multiMatch[3];
    if (u === 'l') itemMl = count * each * 1000;
    else if (u === 'ml') itemMl = count * each;
    else if (u === 'kg') itemGrams = count * each * 1000;
    else if (u === 'g') itemGrams = count * each;
  } else {
    const singleMatch = unitLower.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|kom|rolni|rolne|rolna|pranja|pak)\b/);
    if (singleMatch) {
      const val = Number(singleMatch[1].replace(',', '.'));
      const u = singleMatch[2];
      if (u === 'kg') itemGrams = val * 1000;
      else if (u === 'g') itemGrams = val;
      else if (u === 'l') itemMl = val * 1000;
      else if (u === 'ml') itemMl = val;
      else itemPieces = val;
    }
  }

  if ((unitKind === 'g' || unitKind === 'kg') && itemGrams && itemGrams > 0) {
    const reqGrams = unitKind === 'kg' ? rawNum * 1000 : rawNum;
    return clampQty(reqGrams / itemGrams);
  }
  if ((unitKind === 'ml' || unitKind === 'l') && itemMl && itemMl > 0) {
    const reqMl = unitKind === 'l' ? rawNum * 1000 : rawNum;
    return clampQty(reqMl / itemMl);
  }
  if (
    (unitKind === 'kom' || unitKind === 'roll' || unitKind === '') &&
    itemPieces &&
    itemPieces >= 4
  ) {
    if (rawNum >= itemPieces || (rawNum >= 5 && itemPieces >= 6)) {
      return clampQty(rawNum / itemPieces);
    }
  }

  return clampQty(rawNum);
}

function findBestGroceryMatch(clause: string): { item: GroceryItem; score: number } | null {
  const norm = normalizeGroceryText(clause);
  if (!norm || norm.length < 2) return null;

  const words = norm.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  let bestItem: GroceryItem | null = null;
  let bestScore = 0;

  for (const item of GROCERY_ITEMS) {
    let score = 0;
    const allKeywords = EXTRA_KEYWORDS_BY_ID[item.id]
      ? [...item.keywords, ...EXTRA_KEYWORDS_BY_ID[item.id]]
      : item.keywords;

    for (const rawKw of allKeywords) {
      const kw = normalizeGroceryText(rawKw);
      if (!kw) continue;
      if (kw.includes(' ')) {
        if (norm.includes(kw)) {
          score = Math.max(score, 100 + kw.length);
        }
      } else {
        for (const w of words) {
          if (w === kw) {
            score = Math.max(score, 80 + kw.length);
          } else if (kw.length >= 3 && w.startsWith(kw)) {
            score = Math.max(score, 60 + kw.length);
          } else if (w.length >= 4 && kw.startsWith(w)) {
            score = Math.max(score, 45 + w.length);
          }
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestItem && bestScore >= 45 ? { item: bestItem, score: bestScore } : null;
}

const FILLER_PREFIX =
  /^(molim te|molim|treba mi|trebam|donesi mi|donesti|posalji|naruci|naruciti|hocu|zelim|uzmi mi|kupiti|kupi mi|daj mi|bitte|ich brauche|ich mochte|ich moechte|bring mir|bestell mir|please|i need|get me|vorrei|per favore|mi serve|θελω|παρακαλω|lutfen|istiyorum|pozaluista|mne nuzno|hocu|prosze|potrzebuje|va rog|am nevoie de|اريد|من فضلك|deki|zdravo|cao|hallo)\s+/giu;

export function parseSeniorGroceryOrder(rawText: string): {
  matched: MatchedGroceryLine[];
  unmatched: string[];
  subtotal: number;
  total: number;
} {
  const trimmed = rawText.trim();
  if (!trimmed) return { matched: [], unmatched: [], subtotal: 0, total: 0 };

  const normalized = normalizeGroceryText(trimmed)
    .replace(/[;+\n]+/g, ',')
    // Arabic attached "و" ("and"), avoiding "واحد" (one)
    .replace(/(?:^|\s)و(?!احد)(?=[\u0600-\u06FF]{2,})/gu, ', ')
    // Multilingual standalone conjunctions
    .replace(/(?:^|\s)(?:and|und|plus|i|pa|jos|e|ed|ve|si|oraz|και|و)(?=\s|$)/gu, ',');

  const rawClauses = normalized
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const byId = new Map<string, MatchedGroceryLine>();
  const unmatched: string[] = [];

  for (let clause of rawClauses) {
    let prev = '';
    while (prev !== clause) {
      prev = clause;
      clause = clause.replace(FILLER_PREFIX, '').trim();
    }
    if (!clause || clause.length < 2) continue;

    const parsed = extractQuantity(clause);
    const cleanedHit = findBestGroceryMatch(parsed.cleaned);
    const fullHit = findBestGroceryMatch(clause);
    const bestHit =
      fullHit && (!cleanedHit || fullHit.score > cleanedHit.score) ? fullHit : cleanedHit;
    const match = bestHit?.item ?? null;
    if (match) {
      const qty = computePackQuantity(parsed, match);
      const existing = byId.get(match.id);
      const nextQty = existing ? existing.quantity + qty : qty;
      byId.set(match.id, {
        item: match,
        quantity: nextQty,
        lineTotal: Number((match.priceEur * nextQty).toFixed(2)),
      });
    } else if (clause.replace(/[^\p{L}]/gu, '').length >= 3) {
      unmatched.push(clause);
    }
  }

  const matched = Array.from(byId.values());
  const subtotal = Number(matched.reduce((s, m) => s + m.lineTotal, 0).toFixed(2));
  return { matched, unmatched, subtotal, total: subtotal };
}
