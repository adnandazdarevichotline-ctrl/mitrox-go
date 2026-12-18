import type { Restaurant } from '../types/app';

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'sarajevo-gold',
    name: 'Sarajevo Gold Grill',
    category: 'balkan',
    rating: 4.9,
    reviewCount: 640,
    etaRange: '20–30 min',
    deliveryFee: 1.9,
    minOrder: 12,
    image: '/src/assets/images/food_balkan_cevapi_1797576667174.jpg',
    monogram: 'SG',
    accentTone: 'gold',
    taglineKey: 'restTagSarajevo',
    items: [
      {
        id: 'sg-cevapi-10',
        name: 'Sarajevski Ćevapi (10 pcs)',
        description: 'Charcoal-grilled beef ćevapi in warm house-baked somun with diced onions.',
        price: 12.9,
        section: 'Charcoal Grill',
        signature: true,
        extras: [
          { id: 'ex-kajmak', name: 'Creamy Kajmak', price: 1.5 },
          { id: 'ex-ajvar', name: 'Roasted Red Ajvar', price: 1.2 },
          { id: 'ex-extra-5', name: '+5 Extra Ćevapi', price: 4.8 },
          { id: 'ex-chili', name: 'Grilled Hot Pepper', price: 0.9 },
        ],
      },
      {
        id: 'sg-pljeskavica',
        name: 'Gurmanska Pljeskavica',
        description: 'Stuffed charcoal-seared Balkan beef patty with melted kačkavalj cheese and somun.',
        price: 15.5,
        section: 'Charcoal Grill',
        extras: [
          { id: 'ex-kajmak', name: 'Creamy Kajmak', price: 1.5 },
          { id: 'ex-ajvar', name: 'Roasted Red Ajvar', price: 1.2 },
          { id: 'ex-fries', name: 'Crispy Sea-Salt Fries', price: 3.5 },
        ],
      },
      {
        id: 'sg-burek',
        name: 'Burek sa Mesom (350g)',
        description: 'Hand-stretched golden phyllo spiral filled with seasoned minced beef.',
        price: 8.9,
        section: 'Bakery & Sides',
        extras: [{ id: 'ex-jogurt', name: 'Chilled Ayran / Jogurt', price: 2.2 }],
      },
      {
        id: 'sg-shopska',
        name: 'Šopska Salata',
        description: 'Vine tomatoes, crisp cucumber, roasted pepper, and grated aged sirene cheese.',
        price: 7.4,
        section: 'Bakery & Sides',
        extras: [{ id: 'ex-somun', name: 'Warm Somun Bread', price: 1.9 }],
      },
    ],
  },
  {
    id: 'napoli-obsidian',
    name: 'Napoli Obsidian & Smash',
    category: 'pizza',
    rating: 4.8,
    reviewCount: 492,
    etaRange: '18–26 min',
    deliveryFee: 2.4,
    minOrder: 14,
    image: '/src/assets/images/food_pizza_burger_1797576666466.jpg',
    monogram: 'NO',
    accentTone: 'gold',
    taglineKey: 'restTagNapoli',
    items: [
      {
        id: 'no-truffle-pizza',
        name: 'Burrata & Black Truffle Pizza',
        description: '72-hour fermented Neapolitan dough, San Marzano tomato, creamy burrata, fresh truffle.',
        price: 17.9,
        section: 'Wood-Fired Pizza',
        signature: true,
        extras: [
          { id: 'ex-truffle-oil', name: 'White Truffle Drizzle', price: 1.8 },
          { id: 'ex-garlic-dip', name: 'Roasted Garlic Crust Dip', price: 1.4 },
          { id: 'ex-glutenfree', name: 'Extra Burrata', price: 3.5 },
        ],
      },
      {
        id: 'no-margherita',
        name: 'Margherita Classica DOP',
        description: 'San Marzano DOP tomatoes, fior di latte mozzarella, fresh basil, olive oil.',
        price: 12.5,
        section: 'Wood-Fired Pizza',
        extras: [
          { id: 'ex-jalapeno', name: 'Calabrian Chili Oil', price: 1.0 },
          { id: 'ex-olives', name: 'Taggiasca Olives', price: 1.6 },
        ],
      },
      {
        id: 'no-wagyu-smash',
        name: 'Double Wagyu Smash Burger',
        description: 'Two seared wagyu patties, aged cheddar, caramelized onions, house gold sauce on brioche.',
        price: 15.9,
        section: 'Smash Burgers',
        signature: true,
        extras: [
          { id: 'ex-truffle-fries', name: 'Truffle Parmesan Fries', price: 4.9 },
          { id: 'ex-patty', name: 'Extra Wagyu Patty', price: 4.5 },
          { id: 'ex-truffle-mayo', name: 'Truffle Mayo Dip', price: 1.5 },
        ],
      },
    ],
  },
  {
    id: 'kuro-omakase',
    name: 'Kuro Omakase & Roll',
    category: 'sushi',
    rating: 4.9,
    reviewCount: 318,
    etaRange: '25–35 min',
    deliveryFee: 2.9,
    minOrder: 18,
    image: '/src/assets/images/food_sushi_omakase_1797576668918.jpg',
    monogram: 'KO',
    accentTone: 'jade',
    taglineKey: 'restTagKuro',
    items: [
      {
        id: 'ko-gold-box',
        name: 'Kuro Gold Omakase Box (16 pcs)',
        description: 'Aburi salmon nigiri, ruby tuna sashimi, and emerald avocado dragon rolls.',
        price: 28.5,
        section: 'Signature Boxes',
        signature: true,
        extras: [
          { id: 'ex-spicy-mayo', name: 'Yuzu Spicy Mayo', price: 1.2 },
          { id: 'ex-wasabi', name: 'Fresh Grated Wasabi', price: 1.8 },
          { id: 'ex-miso', name: 'Truffle Miso Soup', price: 4.2 },
        ],
      },
      {
        id: 'ko-dragon',
        name: 'Emerald Dragon Roll (8 pcs)',
        description: 'Crispy tempura prawn, avocado wrap, unagi glaze, toasted sesame.',
        price: 14.9,
        section: 'Signature Rolls',
        extras: [{ id: 'ex-ginger', name: 'Extra Pickled Ginger', price: 0.8 }],
      },
      {
        id: 'ko-gyoza',
        name: 'Wagyu & Chive Gyoza (6 pcs)',
        description: 'Pan-seared dumplings served with warm ponzu chili dipping sauce.',
        price: 9.8,
        section: 'Warm Starters',
        extras: [{ id: 'ex-edamame', name: 'Sea-Salt Edamame', price: 4.5 }],
      },
    ],
  },
  {
    id: 'mitrox-market',
    name: "MITROX Market 15'",
    category: 'market',
    rating: 4.8,
    reviewCount: 510,
    etaRange: '12–18 min',
    deliveryFee: 0.9,
    minOrder: 10,
    image: '/src/assets/images/grocery_express_market_1797576666936.jpg',
    monogram: 'MM',
    accentTone: 'jade',
    taglineKey: 'restTagMarket',
    items: [
      {
        id: 'mm-sourdough',
        name: 'Artisan Country Sourdough',
        description: 'Stone-baked daily loaf, crisp caramelized crust, 750g.',
        price: 4.6,
        section: 'Fresh & Bakery',
        extras: [{ id: 'ex-butter', name: 'Salted Normandy Butter', price: 3.4 }],
      },
      {
        id: 'mm-avocado',
        name: 'Ripe Hass Avocados (2 pcs)',
        description: 'Ready-to-eat hand-selected avocados.',
        price: 4.2,
        section: 'Fresh & Bakery',
        extras: [{ id: 'ex-figs', name: 'Fresh Black Figs (4 pcs)', price: 3.9 }],
      },
      {
        id: 'mm-coffee',
        name: 'Traditional Balkan Coffee (500g)',
        description: 'Finely ground dark-roast domestic coffee for džezva brewing.',
        price: 7.9,
        section: 'Pantry & Drinks',
        signature: true,
        extras: [{ id: 'ex-lokum', name: 'Rose Rahat Lokum Box', price: 4.5 }],
      },
      {
        id: 'mm-water',
        name: 'Sparkling Mineral Water (6 × 0.75L)',
        description: 'Chilled glass bottles delivered straight to your door.',
        price: 6.5,
        section: 'Pantry & Drinks',
        extras: [{ id: 'ex-ice', name: 'Crystal Ice Cubes (2kg)', price: 2.5 }],
      },
    ],
  },
  {
    id: 'maison-pistache',
    name: 'Maison Pistache & Espresso',
    category: 'coffee',
    rating: 4.9,
    reviewCount: 405,
    etaRange: '15–22 min',
    deliveryFee: 1.5,
    minOrder: 9,
    image: '/src/assets/images/food_coffee_dessert_1797576669250.jpg',
    monogram: 'MP',
    accentTone: 'gold',
    taglineKey: 'restTagPistache',
    items: [
      {
        id: 'mp-kunafa',
        name: 'Warm Pistachio Kunafa Royal',
        description: 'Crispy golden kataifi threads, melted sweet cheese, crushed Antep pistachios.',
        price: 9.9,
        section: 'Patisserie',
        signature: true,
        extras: [
          { id: 'ex-kaymak-sweet', name: 'Clotted Cream Scoop', price: 1.9 },
          { id: 'ex-pistachio', name: 'Extra Crushed Pistachios', price: 1.5 },
        ],
      },
      {
        id: 'mp-baklava',
        name: 'Gaziantep Baklava Box (8 pcs)',
        description: 'Layered pistachio & honey-syrup baklava in a presentation keepsake box.',
        price: 16.5,
        section: 'Patisserie',
        extras: [],
      },
      {
        id: 'mp-spanish-latte',
        name: 'Iced Spanish Gold Latte',
        description: 'Double-shot specialty espresso over velvety condensed milk and crystal ice.',
        price: 5.4,
        section: 'Specialty Coffee',
        signature: true,
        extras: [
          { id: 'ex-oat', name: 'Barista Oat Milk', price: 0.6 },
          { id: 'ex-shot', name: 'Extra Espresso Shot', price: 1.0 },
        ],
      },
    ],
  },
  {
    id: 'bosphorus-ocak',
    name: 'Bosphorus Ocakbaşı',
    category: 'balkan',
    rating: 4.8,
    reviewCount: 289,
    etaRange: '22–32 min',
    deliveryFee: 1.9,
    minOrder: 15,
    monogram: 'BO',
    accentTone: 'gold',
    taglineKey: 'restTagBosphorus',
    items: [
      {
        id: 'bo-adana',
        name: 'Adana Kebab Signature',
        description: 'Hand-minced spiced lamb skewer over oak charcoal, sumac onion, lavash, grilled tomato.',
        price: 16.4,
        section: 'Oak Charcoal',
        signature: true,
        extras: [
          { id: 'ex-cacik', name: 'Mint Cacık Dip', price: 2.2 },
          { id: 'ex-rice', name: 'Butter Vermicelli Rice', price: 3.0 },
        ],
      },
      {
        id: 'bo-lamb-chops',
        name: 'Pirzola Lamb Chops',
        description: 'Four tender marinated lamb chops seared over open embers with herb bulgur.',
        price: 22.9,
        section: 'Oak Charcoal',
        extras: [{ id: 'ex-ayran', name: 'Salted Fresh Ayran', price: 2.4 }],
      },
      {
        id: 'bo-meze',
        name: 'Cold Meze Trio',
        description: 'Silky hummus, smoky baba ghanoush, ezme salsa, and warm sesame pide.',
        price: 10.5,
        section: 'Meze',
        extras: [{ id: 'ex-pide', name: 'Extra Warm Pide', price: 1.9 }],
      },
    ],
  },
];

export const COURIERS = [
  { name: 'Armin Begić', rating: 4.95, vehicle: 'MITROX E-Bike' },
  { name: 'Lukas Weber', rating: 4.91, vehicle: 'MITROX E-Scooter' },
  { name: 'Can Demir', rating: 4.97, vehicle: 'MITROX E-Bike' },
  { name: 'Piotr Nowak', rating: 4.93, vehicle: 'MITROX Compact EV' },
];

export function evaluatePromoCode(
  code: string,
  subtotal: number,
  deliveryFee: number
): { valid: boolean; discount: number; normalized: string; reasonKey?: string } {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false, discount: 0, normalized: '' };
  if (normalized === 'MITROX10') {
    return { valid: true, discount: Number((subtotal * 0.1).toFixed(2)), normalized };
  }
  if (normalized === 'VIP20') {
    if (subtotal < 25) {
      return { valid: false, discount: 0, normalized, reasonKey: 'promoMin25' };
    }
    return { valid: true, discount: Number((subtotal * 0.2).toFixed(2)), normalized };
  }
  if (normalized === 'WUPPERTAL' || normalized === 'FREESHIP') {
    return { valid: true, discount: deliveryFee, normalized };
  }
  return { valid: false, discount: 0, normalized, reasonKey: 'promoInvalid' };
}
