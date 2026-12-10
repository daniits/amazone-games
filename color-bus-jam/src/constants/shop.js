// Cosmetic items bought with coins in the Shop. Prices are in coins; the first item of each list is free.
// A skin only decorates a bus: the body keeps the passenger color, so the puzzle reads the same.
// `preview` is the bus color used on the skin's Shop card.

export const SKINS = [
  { id: 'classic', name: 'Classic Bus', icon: '🚌', price: 0, preview: 'red' },
  { id: 'police', name: 'Police Bus', icon: '🚓', price: 100, preview: 'blue' },
  { id: 'fire', name: 'Fire Truck', icon: '🚒', price: 100, preview: 'red' },
  { id: 'icecream', name: 'Ice Cream Van', icon: '🍦', price: 100, preview: 'pink' },
  { id: 'safari', name: 'Safari Jeep', icon: '🦒', price: 200, preview: 'yellow' },
  { id: 'school', name: 'School Bus', icon: '🏫', price: 250, preview: 'orange' },
  { id: 'rainbow', name: 'Rainbow Bus', icon: '🌈', price: 300, preview: 'cyan' },
  { id: 'taxi', name: 'Taxi Bus', icon: '🚕', price: 350, preview: 'yellow' },
  { id: 'candy', name: 'Candy Bus', icon: '🍭', price: 400, preview: 'pink' },
  { id: 'double', name: 'Double-Decker', icon: '🚍', price: 500, preview: 'red' },
  { id: 'rocket', name: 'Rocket Bus', icon: '🚀', price: 600, preview: 'purple' },
  { id: 'party', name: 'Party Bus', icon: '🪩', price: 750, preview: 'purple' },
  { id: 'royal', name: 'Royal Gold', icon: '👑', price: 1000, preview: 'green' },
];

// Coin packs bought with real money (Amazon In-App Purchasing, consumable items). Prices here are
// only labels for mock mode; the store's own localized price replaces them once loaded.
export const COIN_PACKS = [
  { id: 'coins_s', sku: 'com.colorbusjam.trafficescape.coins500', coins: 500, price: '$0.99', icon: '💰', name: 'Coin Pile' },
  { id: 'coins_m', sku: 'com.colorbusjam.trafficescape.coins1200', coins: 1200, price: '$1.99', icon: '👛', name: 'Coin Bag', bonus: '+20%' },
  { id: 'coins_l', sku: 'com.colorbusjam.trafficescape.coins3500', coins: 3500, price: '$4.99', icon: '🧰', name: 'Chest', bonus: '+40%', tag: 'BEST ⭐' },
  { id: 'coins_xl', sku: 'com.colorbusjam.trafficescape.coins8000', coins: 8000, price: '$9.99', icon: '🏆', name: 'Treasure', bonus: '+60%' },
];

// Optional "watch an ad for coins" in the Shop.
export const FREE_COINS_AD_REWARD = 30;
export const FREE_COINS_ADS_PER_DAY = 5;

export const THEMES = [
  {
    id: 'day',
    name: 'Sunny Day',
    icon: '☀️',
    price: 0,
    sky: ['#3DB8FF', '#B8EEFF'],
    hills: ['#4CAF3A', '#7ED957'],
    celestial: 'sun',
    weather: 'clouds',
    statusBar: 'dark',
  },
  {
    id: 'night',
    name: 'Starry Night',
    icon: '🌙',
    price: 300,
    sky: ['#1E1858', '#5A47B8'],
    hills: ['#2D5A3A', '#3E7A4C'],
    celestial: 'moon',
    weather: 'stars',
    statusBar: 'light',
  },
  {
    id: 'snow',
    name: 'Snow Day',
    icon: '❄️',
    price: 400,
    sky: ['#7FBDEB', '#E8F7FF'],
    hills: ['#D6ECFF', '#FFFFFF'],
    celestial: 'sun',
    weather: 'snow',
    statusBar: 'dark',
  },
  {
    id: 'desert',
    name: 'Desert',
    icon: '🌵',
    price: 500,
    sky: ['#FF9A5C', '#FFE3A8'],
    hills: ['#DFA24E', '#F2C879'],
    celestial: 'sun',
    weather: 'cactus',
    statusBar: 'dark',
  },
];

export const SKIN_IDS = SKINS.map((s) => s.id);
export const THEME_IDS = THEMES.map((t) => t.id);

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
