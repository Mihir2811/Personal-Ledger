/* =============================================
   PERSONAL LEDGER — script.js
   ============================================= */

'use strict';

// ─── CONSTANTS ───────────────────────────────
const DB_KEY = 'personal_ledger_v1';

const CATEGORIES = [
  { id: 'food',        label: 'Food & Dining',      color: '#f59e0b', bg: '#fffbeb', icon: 'food' },
  { id: 'groceries',   label: 'Groceries',           color: '#10b981', bg: '#ecfdf5', icon: 'groceries' },
  { id: 'transport',   label: 'Transport',            color: '#3b82f6', bg: '#eff6ff', icon: 'transport' },
  { id: 'health',      label: 'Health & Medical',    color: '#ef4444', bg: '#fef2f2', icon: 'health' },
  { id: 'household',   label: 'Household',            color: '#8b5cf6', bg: '#f5f3ff', icon: 'household' },
  { id: 'clothing',    label: 'Clothing',             color: '#f43f5e', bg: '#fff1f2', icon: 'clothing' },
  { id: 'education',   label: 'Education',            color: '#14b8a6', bg: '#f0fdfa', icon: 'education' },
  { id: 'entertainment',label: 'Entertainment',      color: '#f97316', bg: '#fff7ed', icon: 'entertainment' },
  { id: 'utilities',   label: 'Utilities & Bills',   color: '#6366f1', bg: '#eef2ff', icon: 'utilities' },
  { id: 'personal',    label: 'Personal Care',        color: '#ec4899', bg: '#fdf2f8', icon: 'personal' },
  { id: 'savings',     label: 'Savings & Investment', color: '#0ea5e9', bg: '#f0f9ff', icon: 'savings' },
  { id: 'misc',        label: 'Miscellaneous',        color: '#94a3b8', bg: '#f1f5f9', icon: 'misc' },
];

const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

// ─── AUTO-CATEGORY RULES ──────────────────────
// Order matters: first match wins. Specific phrases before generic words.
const AUTO_CATEGORY_RULES = [
  // ── TRANSPORT ────────────────────────────────
  { cat: 'transport', keys: [
    'opus card', 'bus ticket', 'metro pass', 'train ticket', 'transit pass',
    'travel to', 'uber', 'lyft', 'taxi', 'rickshaw', 'auto ride',
    'bus fare', 'subway fare', 'go train', 'via rail', 'flight', 'airfare',
    'airline', 'airport shuttle', 'car rental', 'gas station', 'petrol',
    'fuel', 'parking', 'toll', 'ferry', 'tram', 'commute',
  ]},
  // ── UTILITIES & BILLS ────────────────────────
  { cat: 'utilities', keys: [
    'rent', 'mobile bill', 'phone bill', 'internet bill', 'hydro bill',
    'electricity bill', 'water bill', 'gas bill', 'rogers', 'bell canada',
    'telus', 'videotron', 'fido', 'koodo', 'freedom mobile',
    'property tax', 'income tax', 'hst', 'gst', 'condo fee', 'strata fee',
    'maintenance fee', 'annual fee', 'service charge', 'lease',
  ]},
  // ── PERSONAL CARE ────────────────────────────
  { cat: 'personal', keys: [
    'shampoo', 'conditioner', 'body wash', 'face wash', 'moisturizer',
    'lotion', 'toothpaste', 'toothbrush', 'floss', 'mouthwash',
    'deodorant', 'antiperspirant', 'perfume', 'cologne', 'makeup',
    'foundation', 'lipstick', 'mascara', 'eyeliner', 'concealer',
    'razor', 'shaving cream', 'hair gel', 'haircut', 'salon', 'spa',
    'manicure', 'pedicure', 'lufa', 'loofah', 'cotton pad', 'sunscreen',
  ]},
  // ── HEALTH & MEDICAL ─────────────────────────
  { cat: 'health', keys: [
    'medicine', 'medication', 'pharmacy', 'paracetamol', 'ibuprofen',
    'aspirin', 'antibiotic', 'doctor', 'clinic', 'hospital', 'dentist',
    'optician', 'physio', 'therapy', 'bandage', 'first aid', 'prescription',
    'gym', 'gym membership', 'fitness', 'yoga', 'pilates', 'creatine',
  ]},
  // ── SAVINGS ──────────────────────────────────
  { cat: 'savings', keys: [
    'sip', 'mutual fund', 'investment', 'stock', 'rrsp', 'tfsa',
    'pension', 'retirement', 'savings deposit', 'fixed deposit',
    'insurance premium', 'life insurance',
  ]},
  // ── EDUCATION ────────────────────────────────
  { cat: 'education', keys: [
    'tuition', 'course fee', 'class fee', 'school fee', 'textbook',
    'stationery', 'notebook', 'udemy', 'coursera', 'skillshare',
    'masterclass', 'certificate', 'exam fee', 'library fee',
  ]},
  // ── ENTERTAINMENT ────────────────────────────
  { cat: 'entertainment', keys: [
    'movie ticket', 'cinema', 'theatre', 'concert ticket', 'event ticket',
    'gaming', 'playstation', 'xbox', 'nintendo', 'steam',
    'beer', 'wine', 'whiskey', 'vodka', 'rum', 'cocktail',
    'bar tab', 'pub', 'nightclub',
  ]},
  // ── HOUSEHOLD ────────────────────────────────
  { cat: 'household', keys: [
    'lease agreement', 'plunger', 'toaster', 'kettle', 'heater',
    'microwave', 'blender', 'mixer', 'iron', 'vacuum', 'mop', 'broom',
    'light bulb', 'extension cord', 'lighter', 'candle', 'battery',
    'washing liquid', 'cleaning liquid', 'detergent', 'bleach', 'windex',
    'toilet paper', 'paper towel', 'garbage bag', 'trash bag',
    'dollarama', 'dollar store', 'ikea', 'home depot', 'rona',
    'canadian tire', 'furniture', 'curtain', 'rug', 'repair',
    'hardware', 'paint', 'hanger', 'hook', 'organizer', 'shelf', 'rack',
  ]},
  // ── CLOTHING ─────────────────────────────────
  { cat: 'clothing', keys: [
    'cloth wash', 'laundry', 'dry clean', 'ironing', 'alteration',
    'shirt', 'pants', 'jeans', 'jacket', 'coat', 'dress', 'skirt',
    'shoes', 'sneakers', 'boots', 'sandals', 'socks', 'underwear',
    'tshirt', 't-shirt', 'hoodie', 'sweater', 'cardigan', 'shorts',
    'leggings', 'suit', 'tie', 'scarf', 'gloves', 'hat', 'cap',
    'zara', 'h&m', 'forever 21', 'old navy', 'uniqlo', 'winners',
  ]},
  // ── FOOD & DINING ────────────────────────────
  // Restaurant/cafe purchases — clearly eaten out or ordered in
  { cat: 'food', keys: [
    // Greek/Mediterranean bakery items (user buys at shops)
    'spinakopita', 'spanakopita', 'tarakopita', 'tiropita', 'kopita',
    // Indian restaurant/tiffin service
    'tiffin', 'biryani', 'curry', 'sabji', 'sabzi', 'dosa', 'idli',
    'samosa', 'vada', 'chaat', 'thali', 'lassi', 'chai',
    // Western fast food / dining
    'mcdonald', 'kfc', 'subway', 'domino', 'pizza hut', 'tim horton',
    'starbucks', 'costa coffee', 'second cup', 'five guys', 'popeye',
    'burger', 'shawarma', 'hot dog', 'taco', 'kebab', 'sushi', 'ramen',
    'pho', 'falafel', 'parotha', 'chicken lunch', 'chicken dinner',
    'restaurant', 'cafe', 'diner', 'eatery', 'takeout', 'food delivery',
    'breakfast', 'brunch', 'dinner', 'lunch meal',
    'hot chocolate', 'milkshake', 'smoothie', 'bubble tea',
    'pastry', 'muffin', 'croissant', 'bagel', 'donut', 'cake', 'waffle',
  ]},
  // ── GROCERIES ────────────────────────────────
  // Store-bought food, ingredients, packaged goods
  { cat: 'groceries', keys: [
    // Stores
    'walmart', 'costco', 'metro', 'iga', 'provigo', 'maxi', 'loblaws',
    'sobeys', 'whole foods', 'no frills', 'food basics', 'grocery',
    'groceries', 'supermarket',
    // Dairy
    'milk', 'egg', 'eggs', 'butter', 'cheese', 'yogurt', 'cream', 'curd',
    'chocolate milk', 'almond milk', 'oat milk',
    // Grains / Bread / Packaged
    'bread', 'flour', 'atta', 'maida', 'rice', 'oats', 'cereal', 'granola',
    'pasta', 'noodle', 'maggi', 'maggie', 'instant noodle',
    'roti', 'paratha', 'pita', 'pita bread', 'tortilla', 'tortila', 'naan',
    'shana paratha', 'gits food', 'pizza', 'biscuit', 'biscuits', 'cookie',
    // Fruits & Vegetables
    'apple', 'banana', 'orange', 'mango', 'grapes', 'strawberry', 'dates',
    'watermelon', 'pineapple', 'lemon', 'lime', 'berries', 'fruit',
    'potato', 'onion', 'tomato', 'garlic', 'ginger', 'carrot', 'spinach',
    'broccoli', 'cauliflower', 'cucumber', 'pepper', 'cabbage', 'lettuce',
    'celery', 'corn', 'peas', 'beans', 'chickpea', 'coleslaw', 'colslaw',
    // Protein
    'chicken', 'meat', 'beef', 'pork', 'lamb', 'fish', 'salmon', 'tuna',
    'shrimp', 'prawn', 'protein powder',
    // Pantry
    'oil', 'salt', 'sugar', 'honey', 'jam', 'peanut butter', 'hummus',
    'ketchup', 'mustard', 'mayo', 'sauce', 'vinegar', 'spice',
    // Beverages
    'juice', 'coffee', 'tea', 'water bottle', 'soda', 'cola',
    // Snacks
    'chips', 'nuts', 'almond', 'cashew', 'walnut', 'raisin', 'popcorn',
    'cracker', 'chocolate', 'candy', 'sweets',
  ]},
];

const AUTO_CATEGORY_WORDS = new Set(AUTO_CATEGORY_RULES.flatMap(rule =>
  rule.keys.flatMap(keyword => keyword.toLowerCase().match(/[a-z]+/g) || [])
));

function detectCategory(name) {
  const lower = name.toLowerCase().trim();
  if (!lower) return null;
  for (const rule of AUTO_CATEGORY_RULES) {
    for (const kw of rule.keys) {
      if (lower.includes(kw)) return rule.cat;
    }
  }
  return null;
}

// SVG icons for categories
function catIcon(iconId) {
  const icons = {
    food:          `<path stroke-linecap="round" stroke-linejoin="round" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>`,
    groceries:     `<path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>`,
    transport:     `<path stroke-linecap="round" stroke-linejoin="round" d="M12 2C8 2 5 5 5 9v7l2 2h10l2-2V9c0-4-3-7-7-7zm-3 14H7v-2h2v2zm8 0h-2v-2h2v2zM5 11h14"/>`,
    health:        `<path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>`,
    household:     `<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1V10"/>`,
    clothing:      `<path stroke-linecap="round" stroke-linejoin="round" d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z"/>`,
    education:     `<path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>`,
    entertainment: `<path stroke-linecap="round" stroke-linejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"/>`,
    utilities:     `<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/>`,
    personal:      `<path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>`,
    savings:       `<path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>`,
    misc:          `<path stroke-linecap="round" stroke-linejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${icons[iconId] || icons.misc}</svg>`;
}

// General SVG icons
const ICONS = {
  plus:     `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit:     `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>`,
  search:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  download: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  upload:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  close:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  ledger:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  chart:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  settings: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
  sun:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon:     `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  system:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  wallet:   `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V8H6a2 2 0 01-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12a2 2 0 002 2h14v-4"/><circle cx="17" cy="12" r="1"/></svg>`,
  trending: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  calendar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  count:    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
  avg:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16l4-4 4 4 4-4"/></svg>`,
};

// ─── DATA LAYER ───────────────────────────────
let DB = { expenses: [], settings: { theme: 'light', currency: 'inr' } };

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) DB = JSON.parse(raw);
  } catch (e) {}
  // Backfill fields that may not exist on data saved before this version
  if (!Array.isArray(DB.expenses)) DB.expenses = [];
  if (!DB.settings) DB.settings = {};
  if (!DB.settings.theme) DB.settings.theme = 'light';
  if (!DB.settings.currency) DB.settings.currency = 'inr';
  return DB;
}
function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (e) {}
}

// ─── STATE ────────────────────────────────────
let currentPage = 'dashboard';
let dashFilter  = 'month';
let expFilter   = 'month';
let dashCustomFrom = '', dashCustomTo = '';
let expCustomFrom  = '', expCustomTo  = '';
let expSearchQ = '';
let expCatFilter = 'all';
let editingId = null;
let activeCharts = {};
let receiptItems = [];
let receiptImageUrl = '';
let receiptCameraStream = null;
let receiptOcrBusy = false;
let tesseractScriptPromise = null;

// ─── INIT ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadDB();
  applyTheme(DB.settings.theme || 'light');
  renderAll();
  bindGlobal();
});

function renderAll() {
  renderDashboard();
  renderExpenses();
  renderSettings();
}

function bindGlobal() {
  // Close modal on overlay click
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });
  // Sales qty/price auto-calc in form
  document.getElementById('modalOverlay').addEventListener('input', e => {
    if (e.target.id === 'fPrice' || e.target.id === 'fQty') updateFormTotal();
  });
}

// ─── NAVIGATION ───────────────────────────────
function showPage(page) {
  if (page !== 'scan2add') stopReceiptCamera();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-item, .s-item').forEach(n => {
    const match = n.dataset.page === page;
    n.classList.toggle('active', match);
  });
  currentPage = page;
  if (page === 'dashboard') renderDashboard();
  if (page === 'expenses') renderExpenses();
  if (page === 'settings') renderSettings();
  window.scrollTo(0, 0);
}

// ─── SCAN2ADD (BETA) ─────────────────────────
async function startReceiptCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setReceiptStatus('This browser cannot access the camera. Choose a receipt picture instead.');
    return;
  }
  try {
    receiptCameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    const video = document.getElementById('receiptCamera');
    video.srcObject = receiptCameraStream;
    video.style.display = 'block';
    document.getElementById('receiptCameraPlaceholder').style.display = 'none';
    document.getElementById('receiptImagePreview').style.display = 'none';
    document.getElementById('receiptStartCamera').style.display = 'none';
    document.getElementById('receiptCapture').style.display = 'inline-flex';
    document.getElementById('receiptStopCamera').style.display = 'inline-flex';
    setReceiptStatus('Camera ready. Keep the receipt flat and make sure the text is in focus.');
  } catch (error) {
    console.error('Unable to open receipt camera:', error);
    setReceiptStatus('Camera could not be opened. Check browser permission or choose a picture instead.');
  }
}

function stopReceiptCamera() {
  if (receiptCameraStream) {
    receiptCameraStream.getTracks().forEach(track => track.stop());
    receiptCameraStream = null;
  }
  const video = document.getElementById('receiptCamera');
  if (video) {
    video.srcObject = null;
    video.style.display = 'none';
  }
  const capture = document.getElementById('receiptCapture');
  const cancel = document.getElementById('receiptStopCamera');
  const start = document.getElementById('receiptStartCamera');
  if (capture) capture.style.display = 'none';
  if (cancel) cancel.style.display = 'none';
  if (start) start.style.display = 'inline-flex';
  const placeholder = document.getElementById('receiptCameraPlaceholder');
  const image = document.getElementById('receiptImagePreview');
  if (placeholder && (!image || image.style.display === 'none')) placeholder.style.display = 'flex';
}

function captureReceipt() {
  const video = document.getElementById('receiptCamera');
  if (!video.videoWidth || !video.videoHeight) {
    setReceiptStatus('The camera is not ready yet. Please wait a moment and try again.');
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  canvas.toBlob(blob => {
    if (!blob) {
      setReceiptStatus('Could not capture the receipt. Please try again.');
      return;
    }
    stopReceiptCamera();
    processReceiptImage(blob);
  }, 'image/jpeg', 0.92);
}

function onReceiptFileSelected(file) {
  if (file) processReceiptImage(file);
  document.getElementById('receiptFile').value = '';
}

async function loadTesseract() {
  if (window.Tesseract) return window.Tesseract;
  if (!tesseractScriptPromise) {
    tesseractScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('OCR library did not initialize'));
      script.onerror = () => {
        tesseractScriptPromise = null;
        reject(new Error('Could not load the OCR library'));
      };
      document.head.appendChild(script);
    });
  }
  return tesseractScriptPromise;
}

async function processReceiptImage(image) {
  if (receiptOcrBusy) return;
  receiptOcrBusy = true;
  stopReceiptCamera();
  if (receiptImageUrl) URL.revokeObjectURL(receiptImageUrl);
  receiptImageUrl = URL.createObjectURL(image);
  const preview = document.getElementById('receiptImagePreview');
  preview.src = receiptImageUrl;
  preview.style.display = 'block';
  document.getElementById('receiptCameraPlaceholder').style.display = 'none';
  document.getElementById('receiptReview').style.display = 'none';
  setReceiptStatus('Loading browser-based text recognition…');
  try {
    const tesseract = await loadTesseract();
    const result = await tesseract.recognize(image, 'eng', {
      tessedit_pageseg_mode: 6,
      preserve_interword_spaces: '1',
      logger: message => {
        if (message.status === 'recognizing text' && Number.isFinite(message.progress)) {
          setReceiptStatus(`Reading receipt… ${Math.round(message.progress * 100)}%`);
        }
      }
    });
    const text = result.data.text || '';
    document.getElementById('receiptOcrText').textContent = text || 'No text was recognized.';
    document.getElementById('receiptOcrOutput').style.display = 'block';
    receiptItems = parseReceiptItems(text);
    if (!receiptItems.length) {
      setReceiptStatus(text.trim()
        ? 'Receipt text was read, but no purchase lines matched. Check the recognized text below; unsupported products can be added manually.'
        : 'No text was recognized. Try a closer, well-lit picture with the receipt filling the frame.');
      return;
    }
    document.getElementById('receiptPurchaseDate').value = extractReceiptDate(text) || datestamp();
    document.getElementById('receiptPurchaseDate').max = datestamp();
    renderReceiptItems();
    document.getElementById('receiptReview').style.display = 'block';
    setReceiptStatus(`${receiptItems.length} possible purchase item${receiptItems.length === 1 ? '' : 's'} found. Review before adding.`);
  } catch (error) {
    console.error('Receipt text recognition failed:', error);
    setReceiptStatus('Could not read this receipt. Check your connection and try again with a clearer image.');
  } finally {
    receiptOcrBusy = false;
  }
}

function setReceiptStatus(message) {
  const status = document.getElementById('receiptStatus');
  if (status) status.textContent = message;
}

function parseReceiptItems(text) {
  const ignoredLine = /^(?:subtotal|sub[\s-]?total|grand[\s-]?total|total|amount\s+due|balance|change(?:\s+due)?|cash(?:\s+back)?|visa|mastercard|debit|credit|payment|tender|tax|gst|hst|pst|discount|coupon|savings|loyalty|receipt|invoice|date|time|transaction|authorization|thank|store|cashier|terminal|card|interac|approved|reference|rounding|items?\s*#?)(?:\b|$)/i;
  const merchantLine = /^(walmart|costco|metro|iga|provigo|maxi|loblaws|sobeys|whole foods|no frills|food basics)(?:\b|$)/i;
  const found = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+/g, ' ').trim();
    const match = line.match(/^(.*?)\s+(?:(?:CA|C|US)\$\s*|[$₹€£]\s*)?((?:[0-9OQILSBZ|]{1,3}(?:[,. ][0-9OQILSBZ|]{3})+|[0-9OQILSBZ|]+)(?:[.,][0-9OQILSBZ|]{1,2})?)\s*(?:[A-Z]{1,3}|[*#])?$/i);
    if (!match) continue;
    let name = match[1].replace(/^[\s*#.-]+|[\s*#.-]+$/g, '').trim();
    if (!name || ignoredLine.test(name) || merchantLine.test(name)) continue;
    name = name.replace(/^\d{5,}\s+/, '');
    let quantity = 1;
    const quantityMatch = name.match(/^(\d{1,3})\s*[xX×]\s*(.+)$/);
    if (quantityMatch) {
      quantity = parseInt(quantityMatch[1], 10);
      name = quantityMatch[2].trim();
    }
    if ((name.match(/[a-z]/gi) || []).length < 2) continue;
    name = correctReceiptName(name);
    const category = detectReceiptCategory(name) || 'misc';
    const lineTotal = parseReceiptAmount(match[2]);
    if (!Number.isFinite(lineTotal) || lineTotal <= 0 || !quantity) continue;
    if (found.some(item => item.name.toLowerCase() === name.toLowerCase() && Math.abs(item.price * item.quantity - lineTotal) < 0.01)) continue;
    found.push({ name, price: Math.round((lineTotal / quantity) * 100) / 100, quantity, category, include: true });
  }
  return found;
}

function normalizeReceiptWord(word) {
  return word.toLowerCase()
    .replace(/[0]/g, 'o')
    .replace(/[15]/g, char => char === '1' ? 'i' : 's')
    .replace(/[3]/g, 'e')
    .replace(/[4]/g, 'a')
    .replace(/[8]/g, 'b')
    .replace(/\|/g, 'i');
}

function correctReceiptName(name) {
  return name.replace(/[a-z0-9]+/gi, original => {
    const word = normalizeReceiptWord(original);
    if (word.length < 4 || !/[a-z]/.test(word)) return original;
    if (AUTO_CATEGORY_WORDS.has(word) && word !== original.toLowerCase()) {
      if (original === original.toUpperCase()) return word.toUpperCase();
      if (original[0] === original[0].toUpperCase()) return word[0].toUpperCase() + word.slice(1);
      return word;
    }
    const matches = new Set();
    AUTO_CATEGORY_WORDS.forEach(candidate => {
      if (candidate.length >= 4 && candidate !== word && receiptWordsClose(word, candidate)) matches.add(candidate);
    });
    if (matches.size !== 1) return original;
    const corrected = [...matches][0];
    if (original === original.toUpperCase()) return corrected.toUpperCase();
    if (original[0] === original[0].toUpperCase()) return corrected[0].toUpperCase() + corrected.slice(1);
    return corrected;
  });
}

function detectReceiptCategory(name) {
  const normalized = normalizeReceiptWord(name);
  const exact = detectCategory(normalized);
  if (exact) return exact;
  const words = normalized.match(/[a-z]+/g) || [];
  for (const rule of AUTO_CATEGORY_RULES) {
    for (const keyword of rule.keys) {
      const keywordWords = keyword.toLowerCase().match(/[a-z]+/g) || [];
      if (!keywordWords.length || keywordWords.some(word => word.length < 4)) continue;
      for (let start = 0; start <= words.length - keywordWords.length; start++) {
        if (keywordWords.every((word, offset) => receiptWordsClose(words[start + offset], word))) return rule.cat;
      }
    }
  }
  return null;
}

function receiptWordsClose(first, second) {
  if (first === second) return true;
  if (Math.abs(first.length - second.length) > 1 || Math.min(first.length, second.length) < 4) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < first.length && j < second.length) {
    if (first[i] === second[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (first.length > second.length) i++;
      else if (second.length > first.length) j++;
      else { i++; j++; }
    }
  }
  if (i < first.length || j < second.length) edits++;
  return edits <= 1;
}

function parseReceiptAmount(rawAmount) {
  let amount = rawAmount
    .replace(/[oOQ]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/[sS]/g, '5')
    .replace(/[bB]/g, '8')
    .replace(/[zZ]/g, '2')
    .replace(/\s/g, '');
  const lastComma = amount.lastIndexOf(',');
  const lastDot = amount.lastIndexOf('.');
  if (lastComma >= 0 && lastDot >= 0) {
    amount = lastComma > lastDot ? amount.replace(/\./g, '').replace(',', '.') : amount.replace(/,/g, '');
  } else if (lastComma >= 0) {
    amount = amount.length - lastComma <= 3 ? amount.replace(',', '.') : amount.replace(/,/g, '');
  } else if ((amount.match(/\./g) || []).length > 1) {
    const decimalPart = amount.slice(lastDot + 1);
    amount = decimalPart.length <= 2 ? amount.slice(0, lastDot).replace(/\./g, '') + '.' + decimalPart : amount.replace(/\./g, '');
  } else if (lastDot >= 0 && amount.length - lastDot - 1 === 3) {
    amount = amount.replace('.', '');
  }
  return Number(amount);
}

function extractReceiptDate(text) {
  const isoMatch = text.match(/\b(20\d{2})[./-](\d{1,2})[./-](\d{1,2})\b/);
  if (isoMatch) {
    const date = formatReceiptDate(+isoMatch[1], +isoMatch[2], +isoMatch[3]);
    if (date) return date;
  }
  const dateMatch = text.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/);
  if (!dateMatch) return '';
  let first = +dateMatch[1];
  let second = +dateMatch[2];
  let year = +dateMatch[3];
  if (year < 100) year += year >= 70 ? 1900 : 2000;
  let day = first;
  let month = second;
  if (first > 12 && second <= 12) {
    day = first;
    month = second;
  } else if (second > 12 && first <= 12) {
    day = second;
    month = first;
  }
  return formatReceiptDate(year, month, day) || '';
}

function formatReceiptDate(year, month, day) {
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function renderReceiptItems() {
  const container = document.getElementById('receiptItems');
  const categories = CATEGORIES.map(category =>
    `<option value="${category.id}">${esc(category.label)}</option>`
  ).join('');
  container.innerHTML = receiptItems.map((item, index) => `
    <article class="receipt-item">
      <label class="receipt-item-select" aria-label="Include ${esc(item.name)}">
        <input type="checkbox" ${item.include ? 'checked' : ''} onchange="updateReceiptItem(${index}, 'include', this.checked)"/>
      </label>
      <div class="receipt-item-fields">
        <label class="receipt-field">
          <span>Item</span>
          <input class="form-control" value="${esc(item.name)}" oninput="updateReceiptItem(${index}, 'name', this.value)"/>
        </label>
        <label class="receipt-field">
          <span>Category</span>
          <select class="form-control" onchange="updateReceiptItem(${index}, 'category', this.value)">${categories}</select>
        </label>
        <label class="receipt-field">
          <span>Unit price (${currencySymbol()})</span>
          <input class="form-control" type="number" min="0" step="0.01" value="${item.price.toFixed(2)}" oninput="updateReceiptItem(${index}, 'price', this.value)"/>
        </label>
        <label class="receipt-field">
          <span>Quantity</span>
          <input class="form-control" type="number" min="1" step="1" value="${item.quantity}" oninput="updateReceiptItem(${index}, 'quantity', this.value)"/>
        </label>
      </div>
    </article>
  `).join('');
  container.querySelectorAll('.receipt-item').forEach((row, index) => {
    row.querySelector('select').value = receiptItems[index].category;
  });
}

function updateReceiptItem(index, field, value) {
  const item = receiptItems[index];
  if (!item) return;
  if (field === 'price') item.price = parseFloat(value);
  else if (field === 'quantity') item.quantity = parseInt(value, 10);
  else item[field] = value;
}

function addReceiptItems() {
  const date = document.getElementById('receiptPurchaseDate').value;
  const selected = receiptItems.filter(item => item.include);
  if (!selected.length) { toast('Select at least one receipt item'); return; }
  if (!date) { toast('Select the purchase date'); return; }
  if (selected.some(item => !item.name.trim() || !Number.isFinite(item.price) || item.price <= 0 || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    toast('Check each selected item name, price, and quantity');
    return;
  }
  DB.expenses.push(...selected.map(item => ({
    id: genId(),
    name: item.name.trim(),
    description: 'Added from receipt scan',
    category: item.category,
    price: item.price,
    quantity: item.quantity,
    date
  })));
  saveDB();
  renderExpenses();
  renderDashboard();
  resetReceiptScan();
  toast(`${selected.length} receipt item${selected.length === 1 ? '' : 's'} added`);
}

function resetReceiptScan() {
  stopReceiptCamera();
  receiptItems = [];
  if (receiptImageUrl) URL.revokeObjectURL(receiptImageUrl);
  receiptImageUrl = '';
  const preview = document.getElementById('receiptImagePreview');
  preview.removeAttribute('src');
  preview.style.display = 'none';
  document.getElementById('receiptOcrOutput').style.display = 'none';
  document.getElementById('receiptOcrText').textContent = '';
  document.getElementById('receiptCameraPlaceholder').style.display = 'flex';
  document.getElementById('receiptReview').style.display = 'none';
  document.getElementById('receiptPurchaseDate').value = '';
  setReceiptStatus('Camera access requires permission and a secure connection (HTTPS or localhost).');
}

// ─── THEME ────────────────────────────────────
function applyTheme(theme) {
  DB.settings.theme = theme;
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  // Update theme selector UI
  document.querySelectorAll('.theme-option[data-theme]').forEach(el => {
    el.classList.toggle('active', el.dataset.theme === theme);
  });
  // Redraw charts
  setTimeout(() => {
    if (currentPage === 'dashboard') renderDashboardCharts();
  }, 50);
}
function setTheme(theme) {
  applyTheme(theme);
  saveDB();
  toast('Theme updated');
}

// ─── CURRENCY ─────────────────────────────────
function currencySymbol() { return DB.settings.currency === 'cad' ? 'C$' : '₹'; }
function currencyLocale() { return DB.settings.currency === 'cad' ? 'en-CA' : 'en-IN'; }
function setCurrency(cur) {
  DB.settings.currency = cur;
  saveDB();
  document.querySelectorAll('.currency-option').forEach(el => {
    el.classList.toggle('active', el.dataset.currency === cur);
  });
  renderAll();
  toast('Currency updated');
}

// ─── DATE FILTER HELPERS ──────────────────────
function getDateRange(filter, customFrom, customTo) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (filter) {
    case 'today':
      return [today, new Date(today.getTime() + 86400000)];
    case 'yesterday': {
      const y = new Date(today); y.setDate(y.getDate() - 1);
      return [y, today];
    }
    case '7days': {
      const d = new Date(today); d.setDate(d.getDate() - 6);
      return [d, new Date(today.getTime() + 86400000)];
    }
    case 'month':
      return [new Date(now.getFullYear(), now.getMonth(), 1), new Date(today.getTime() + 86400000)];
    case 'lastmonth':
      return [new Date(now.getFullYear(), now.getMonth() - 1, 1), new Date(now.getFullYear(), now.getMonth(), 1)];
    case 'quarter': {
      const q = Math.floor(now.getMonth() / 3);
      return [new Date(now.getFullYear(), q * 3, 1), new Date(today.getTime() + 86400000)];
    }
    case 'year':
      return [new Date(now.getFullYear(), 0, 1), new Date(today.getTime() + 86400000)];
    case 'custom':
      if (customFrom && customTo) {
        // Parse as local midnight (not UTC) by appending T00:00:00
        const f = new Date(customFrom + 'T00:00:00');
        const t = new Date(customTo  + 'T00:00:00');
        t.setDate(t.getDate() + 1);   // make end exclusive (include the full "to" day)
        return [f, t];
      }
      return [new Date(2000, 0, 1), new Date()];
    default:
      return [new Date(2000, 0, 1), new Date()];
  }
}

function filterExpensesByDate(expenses, filter, customFrom, customTo) {
  const [from, to] = getDateRange(filter, customFrom, customTo);
  return expenses.filter(e => {
    const d = new Date(e.date + 'T00:00:00');
    return d >= from && d < to;
  });
}

// ─── DASHBOARD ────────────────────────────────
function renderDashboard() {
  renderDashboardSummary();
  renderQuickActions();
  renderDashboardCharts();
  renderTopSpending();
  renderRecentActivity();
}

function renderDashboardSummary() {
  const [from, to] = getDateRange(dashFilter, dashCustomFrom, dashCustomTo);
  const filtered = filterExpensesByDate(DB.expenses, dashFilter, dashCustomFrom, dashCustomTo);
  const total = filtered.reduce((a, e) => a + e.price * e.quantity, 0);
  const count = filtered.length;
  const today = filterExpensesByDate(DB.expenses, 'today').reduce((a, e) => a + e.price * e.quantity, 0);

  // Daily average: total ÷ number of elapsed days in the selected range
  const now = new Date();
  const effectiveTo = new Date(Math.min(to.getTime(), now.getTime()));
  const elapsedDays = Math.max(1, Math.ceil((effectiveTo - from) / 86400000));
  const dailyAvg = total / elapsedDays;

  // Top category
  const catTotals = {};
  filtered.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.price * e.quantity; });
  const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  const topCatLabel = topCat ? (CAT_MAP[topCat[0]]?.label || topCat[0]) : '—';

  const filterLabels = { today: 'Today', yesterday: 'Yesterday', '7days': 'Last 7 days', month: 'This month', lastmonth: 'Last month', quarter: 'This quarter', year: 'This year', custom: 'Custom range', all: 'All time' };

  document.getElementById('dashSummary').innerHTML = `
    <div class="summary-card" style="--card-accent:#2563eb;--card-icon-bg:#eff6ff;--card-icon-color:#2563eb">
      <div class="sc-icon">${ICONS.wallet}</div>
      <div class="sc-label">Total Spent</div>
      <div class="sc-value">${fmtRupee(total)}</div>
      <div class="sc-sub">${filterLabels[dashFilter] || ''}</div>
    </div>
    <div class="summary-card" style="--card-accent:#ef4444;--card-icon-bg:#fef2f2;--card-icon-color:#ef4444">
      <div class="sc-icon">${ICONS.calendar}</div>
      <div class="sc-label">Today</div>
      <div class="sc-value">${fmtRupee(today)}</div>
      <div class="sc-sub">Spent today</div>
    </div>
    <div class="summary-card" style="--card-accent:#8b5cf6;--card-icon-bg:#f5f3ff;--card-icon-color:#8b5cf6">
      <div class="sc-icon">${ICONS.trending}</div>
      <div class="sc-label">Top Category</div>
      <div class="sc-value" style="font-size:var(--text-lg)">${topCatLabel}</div>
      <div class="sc-sub">Most spending</div>
    </div>
    <div class="summary-card" style="--card-accent:#f59e0b;--card-icon-bg:#fffbeb;--card-icon-color:#f59e0b">
      <div class="sc-icon">${ICONS.avg}</div>
      <div class="sc-label">Daily Average</div>
      <div class="sc-value">${fmtRupee(dailyAvg)}</div>
      <div class="sc-sub">${filterLabels[dashFilter] || 'All time'}</div>
    </div>
    <div class="summary-card" style="--card-accent:#10b981;--card-icon-bg:#ecfdf5;--card-icon-color:#10b981">
      <div class="sc-icon">${ICONS.count}</div>
      <div class="sc-label">Total Entries</div>
      <div class="sc-value">${count}</div>
      <div class="sc-sub">Expense records</div>
    </div>
  `;
}

function renderQuickActions() {
  document.getElementById('quickActions').innerHTML = `
    <button class="qa-card" onclick="openAddExpense()">
      <div class="qa-icon" style="background:#eff6ff"><svg style="width:22px;height:22px;color:#2563eb" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>
      <span class="qa-label">Add Expense</span>
    </button>
    <button class="qa-card" onclick="showPage('expenses')">
      <div class="qa-icon" style="background:#ecfdf5"><svg style="width:22px;height:22px;color:#10b981" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
      <span class="qa-label">View All Entries</span>
    </button>
    <button class="qa-card" onclick="downloadLedger()">
      <div class="qa-icon" style="background:#fffbeb"><svg style="width:22px;height:22px;color:#f59e0b" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></div>
      <span class="qa-label">Download Ledger</span>
    </button>
    <button class="qa-card" onclick="showPage('settings')">
      <div class="qa-icon" style="background:#f5f3ff"><svg style="width:22px;height:22px;color:#8b5cf6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg></div>
      <span class="qa-label">Settings</span>
    </button>
  `;
}

function renderDashboardCharts() {
  const filtered = filterExpensesByDate(DB.expenses, dashFilter, dashCustomFrom, dashCustomTo);

  // 1. Spending over time (line chart)
  destroyChart('chartTimeline');
  const timeData = buildTimelineData(filtered, dashFilter, dashCustomFrom, dashCustomTo);
  const ctx1 = document.getElementById('chartTimeline');
  if (ctx1) {
    activeCharts['chartTimeline'] = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: timeData.labels,
        datasets: [{
          label: 'Spending',
          data: timeData.values,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.08)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#2563eb',
        }]
      },
      options: chartOpts({ yPrefix: currencySymbol(), yCallback: v => currencySymbol() + fmtNum(v) })
    });
  }

  // 2. Category breakdown (doughnut)
  destroyChart('chartCategory');
  const catData = buildCategoryData(filtered);  // filtered already uses dashFilter via renderDashboardCharts
  const ctx2 = document.getElementById('chartCategory');
  if (ctx2) {
    activeCharts['chartCategory'] = new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: catData.labels,
        datasets: [{ data: catData.values, backgroundColor: catData.colors, borderWidth: 2, borderColor: getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#fff' }]
      },
      options: {
        responsive: true,
        cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { font: { size: 13, family: 'DM Sans' }, padding: 12, usePointStyle: true, pointStyleWidth: 8 } } }
      }
    });
  }

  // 3. Category bar chart
  destroyChart('chartCategoryBar');
  const ctx3 = document.getElementById('chartCategoryBar');
  if (ctx3 && catData.labels.length) {
    activeCharts['chartCategoryBar'] = new Chart(ctx3, {
      type: 'bar',
      data: {
        labels: catData.labels,
        datasets: [{ label: 'Amount', data: catData.values, backgroundColor: catData.colors, borderRadius: 6, borderSkipped: false }]
      },
      options: chartOpts({ yCallback: v => currencySymbol() + fmtNum(v), horizontal: false, showLegend: false })
    });
  }

  // 4. Category spend breakdown list
  renderCategoryBreakdown(filtered, catData);
}

function buildTimelineData(expenses, filter, customFrom, customTo) {
  if (!expenses.length) return { labels: [], values: [] };

  const [from, to] = getDateRange(filter, customFrom, customTo);
  const diffDays = Math.ceil((to - from) / 86400000);
  const useMonths = diffDays > 90;

  if (useMonths) {
    // group by month
    const map = {};
    expenses.forEach(e => {
      const d = new Date(e.date + 'T00:00:00');
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map[key] = (map[key] || 0) + e.price * e.quantity;
    });
    const sorted = Object.keys(map).sort();
    return {
      labels: sorted.map(k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }); }),
      values: sorted.map(k => map[k])
    };
  }

  // group by day — use local date components to avoid UTC-offset shift
  const map = {};
  for (let i = 0; i < diffDays; i++) {
    const d = new Date(from.getTime() + i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    map[key] = 0;
  }
  expenses.forEach(e => { if (map[e.date] !== undefined) map[e.date] += e.price * e.quantity; });
  const sorted = Object.keys(map).sort();
  return {
    labels: sorted.map(k => { const d = new Date(k + 'T00:00:00'); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }),
    values: sorted.map(k => map[k])
  };
}

function buildCategoryData(expenses) {
  const map = {};
  expenses.forEach(e => { map[e.category] = (map[e.category] || 0) + e.price * e.quantity; });
  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
  return {
    labels: sorted.map(([id]) => CAT_MAP[id]?.label || id),
    values: sorted.map(([, v]) => v),
    colors: sorted.map(([id]) => CAT_MAP[id]?.color || '#94a3b8'),
    ids: sorted.map(([id]) => id)
  };
}

function renderCategoryBreakdown(expenses, catData) {
  const container = document.getElementById('catBreakdown');
  if (!container) return;
  const total = catData.values.reduce((a, v) => a + v, 0);
  if (!catData.labels.length) {
    container.innerHTML = '<p style="color:var(--text3);font-size:var(--text-sm)">No data for this period</p>';
    return;
  }
  container.innerHTML = catData.labels.map((label, i) => {
    const pct = total ? Math.round(catData.values[i] / total * 100) : 0;
    return `
      <div class="breakdown-item">
        <div style="width:10px;height:10px;border-radius:3px;background:${catData.colors[i]};flex-shrink:0"></div>
        <div class="breakdown-bar-wrap">
          <div class="breakdown-label">
            <span>${label}</span>
            <span style="color:var(--text2)">${fmtRupee(catData.values[i])}</span>
          </div>
          <div class="breakdown-bar"><div class="breakdown-bar-fill" style="width:${pct}%;background:${catData.colors[i]}"></div></div>
        </div>
        <div class="breakdown-pct">${pct}%</div>
      </div>
    `;
  }).join('');
}

function renderTopSpending() {
  const filtered = filterExpensesByDate(DB.expenses, dashFilter, dashCustomFrom, dashCustomTo);
  const sorted = [...filtered].sort((a, b) => (b.price * b.quantity) - (a.price * a.quantity)).slice(0, 5);
  const container = document.getElementById('topSpending');
  if (!container) return;
  if (!sorted.length) {
    container.innerHTML = '<p style="color:var(--text3);font-size:var(--text-sm)">No entries yet</p>';
    return;
  }
  container.innerHTML = sorted.map((e, i) => {
    const cat = CAT_MAP[e.category] || CAT_MAP.misc;
    return `
      <div class="ts-item">
        <div class="ts-rank">${i + 1}</div>
        <div style="flex:1;min-width:0">
          <div class="ts-name">${esc(e.name)}</div>
          <div class="ts-cat" style="color:${cat.color}">${cat.label}</div>
        </div>
        <div class="ts-amt">${fmtRupee(e.price * e.quantity)}</div>
      </div>
    `;
  }).join('');
}

function renderRecentActivity() {
  const sorted = [...DB.expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const container = document.getElementById('recentActivity');
  if (!container) return;
  if (!sorted.length) {
    container.innerHTML = '<p style="color:var(--text3);font-size:var(--text-sm)">No entries yet. Add your first expense.</p>';
    return;
  }
  container.innerHTML = sorted.map(e => {
    const cat = CAT_MAP[e.category] || CAT_MAP.misc;
    return `
      <div class="expense-item" style="padding:12px 16px">
        <div class="ei-cat-dot" style="background:${cat.bg};color:${cat.color};width:38px;height:38px">${catIcon(cat.icon)}</div>
        <div class="ei-body">
          <div class="ei-top">
            <span class="ei-name">${esc(e.name)}</span>
            <span class="ei-amount">${fmtRupee(e.price * e.quantity)}</span>
          </div>
          <div class="ei-meta">
            <span class="ei-cat-badge" style="background:${cat.bg};color:${cat.color}">${cat.label}</span>
            <span class="ei-qty" style="color:var(--text3)">${fmtDateShort(e.date)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function destroyChart(id) {
  if (activeCharts[id]) { try { activeCharts[id].destroy(); } catch (e) {} delete activeCharts[id]; }
}

function chartOpts({ yCallback, showLegend = false, horizontal = false }) {
  const isDark = document.documentElement.hasAttribute('data-theme');
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const tickColor = isDark ? '#64748b' : '#94a3b8';
  const opts = {
    responsive: true,
    plugins: {
      legend: { display: showLegend, labels: { font: { size: 12, family: 'DM Sans' } } },
      tooltip: { callbacks: { label: ctx => (yCallback ? yCallback(ctx.parsed.y ?? ctx.parsed) : ctx.parsed.y) } }
    },
    scales: {
      x: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11, family: 'DM Sans' } } },
      y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11, family: 'DM Sans' }, callback: yCallback || (v => v) } }
    }
  };
  if (horizontal) opts.indexAxis = 'y';  // Enables horizontal bar charts
  return opts;
}

// Dashboard filter
function setDashFilter(f) {
  dashFilter = f;
  document.querySelectorAll('#dashFilters .filter-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === f));
  const cdr = document.getElementById('dashCustomDate');
  if (cdr) cdr.style.display = f === 'custom' ? 'flex' : 'none';
  if (f !== 'custom') {
    renderDashboard();
  }
}
function applyDashCustomDate() {
  dashCustomFrom = document.getElementById('dashFrom').value;
  dashCustomTo   = document.getElementById('dashTo').value;
  if (dashCustomFrom && dashCustomTo) renderDashboard();
}

// ─── EXPENSES PAGE ────────────────────────────
function renderExpenses() {
  let items = [...DB.expenses];
  // Filter by date
  items = filterExpensesByDate(items, expFilter, expCustomFrom, expCustomTo);
  // Filter by category
  if (expCatFilter !== 'all') items = items.filter(e => e.category === expCatFilter);
  // Filter by search
  if (expSearchQ) {
    const q = expSearchQ.toLowerCase();
    items = items.filter(e => e.name.toLowerCase().includes(q) || (e.description || '').toLowerCase().includes(q));
  }
  // Sort by date desc
  items.sort((a, b) => new Date(b.date) - new Date(a.date));

  const container = document.getElementById('expenseList');
  if (!items.length) {
    container.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        <h3>No expenses found</h3>
        <p>${expSearchQ || expCatFilter !== 'all' ? 'Try clearing your filters.' : 'Tap "Add Expense" to record your first entry.'}</p>
      </div>`;
    return;
  }

  // Group by date
  const groups = {};
  items.forEach(e => { (groups[e.date] = groups[e.date] || []).push(e); });
  const sortedDates = Object.keys(groups).sort((a, b) => new Date(b) - new Date(a));

  container.innerHTML = sortedDates.map(date => {
    const dayItems = groups[date];
    const dayTotal = dayItems.reduce((a, e) => a + e.price * e.quantity, 0);
    return `
      <div class="ledger-date-divider">
        <div class="ldd-line"></div>
        <div class="ldd-date">${fmtDateFull(date)}</div>
        <div class="ldd-line"></div>
        <div class="ldd-total">${fmtRupee(dayTotal)}</div>
      </div>
      ${dayItems.map(e => renderExpenseItem(e)).join('')}
    `;
  }).join('');
}

function renderExpenseItem(e) {
  const cat = CAT_MAP[e.category] || CAT_MAP.misc;
  return `
    <div class="expense-item" id="ei-${e.id}">
      <div class="ei-cat-dot" style="background:${cat.bg};color:${cat.color}">${catIcon(cat.icon)}</div>
      <div class="ei-body">
        <div class="ei-top">
          <span class="ei-name">${esc(e.name)}</span>
          <span class="ei-amount">${fmtRupee(e.price * e.quantity)}</span>
        </div>
        <div class="ei-meta">
          <span class="ei-cat-badge" style="background:${cat.bg};color:${cat.color}">${cat.label}</span>
          ${e.quantity > 1 ? `<span class="ei-qty">${e.quantity} × ${fmtRupee(e.price)}</span>` : ''}
        </div>
        ${e.description ? `<div class="ei-desc">${esc(e.description)}</div>` : ''}
        <div class="ei-actions">
          <button class="btn btn-ghost btn-sm" onclick="openEditExpense('${e.id}')" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" style="width:16px;height:16px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Edit
          </button>
          <button class="btn btn-ghost btn-sm" style="color:var(--red)" onclick="confirmDelete('${e.id}')" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" style="width:16px;height:16px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  `;
}

// Expense filter
function setExpFilter(f) {
  expFilter = f;
  document.querySelectorAll('#expFilters .filter-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === f));
  const cdr = document.getElementById('expCustomDate');
  if (cdr) cdr.style.display = f === 'custom' ? 'flex' : 'none';
  if (f !== 'custom') renderExpenses();
}
function applyExpCustomDate() {
  expCustomFrom = document.getElementById('expFrom').value;
  expCustomTo   = document.getElementById('expTo').value;
  if (expCustomFrom && expCustomTo) renderExpenses();
}
function setExpCat(cat) {
  expCatFilter = cat;
  document.querySelectorAll('#expCatChips .cat-chip-btn').forEach(c => c.classList.toggle('active', c.dataset.cat === cat));
  renderExpenses();
}
function onExpSearch(q) {
  expSearchQ = q;
  renderExpenses();
}

// ─── ADD / EDIT EXPENSE MODAL ─────────────────
function openAddExpense() {
  editingId = null;
  const today = datestamp();
  showExpenseModal({ name: '', description: '', category: 'misc', price: '', quantity: 1, date: today });
}

function openEditExpense(id) {
  editingId = id;
  const e = DB.expenses.find(x => x.id === id);
  if (!e) return;
  showExpenseModal(e);
}

function showExpenseModal(e) {
  const catOptions = CATEGORIES.map(c =>
    `<option value="${c.id}" ${e.category === c.id ? 'selected' : ''}>${c.label}</option>`
  ).join('');
  const html = `
    <div class="modal-header">
      <h2>${editingId ? 'Edit Expense' : 'Add Expense'}</h2>
      <button class="modal-close" onclick="closeModal()">${ICONS.close}</button>
    </div>
    <div class="form-group">
      <label class="form-label">Item Name <span>*</span></label>
      <input id="fName" class="form-control" type="text" placeholder="e.g. Milk, Bus ticket, Medicine" value="${esc(e.name)}" autocomplete="off"/>
    </div>
    <div class="form-group">
      <label class="form-label">Description</label>
      <textarea id="fDesc" class="form-control" placeholder="Optional note or detail">${esc(e.description || '')}</textarea>
    </div>
    <div class="form-group">
      <label class="form-label">Category
        <span id="autoCatBadge" class="auto-cat-badge" style="display:none">✦ Auto-detected</span>
      </label>
      <select id="fCat" class="form-control">${catOptions}</select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Price (${currencySymbol()}) <span>*</span></label>
        <input id="fPrice" class="form-control" type="number" min="0" step="0.01" placeholder="0.00" value="${e.price || ''}"/>
      </div>
      <div class="form-group">
        <label class="form-label">Quantity <span>*</span></label>
        <input id="fQty" class="form-control" type="number" min="1" step="1" value="${e.quantity || 1}"/>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Total</label>
      <div id="fTotal" style="font-size:var(--text-2xl);font-weight:700;color:var(--accent);padding:8px 0">${fmtRupee((e.price||0)*(e.quantity||1))}</div>
    </div>
    <div class="form-group">
      <label class="form-label">Date of Purchase <span>*</span></label>
      <input id="fDate" class="form-control" type="date" value="${e.date || datestamp()}" max="${datestamp()}"/>
    </div>
    <div style="display:flex;gap:10px;margin-top:4px">
      <button class="btn btn-secondary btn-block" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary btn-block" onclick="saveExpense()">
        ${ICONS.count} ${editingId ? 'Save Changes' : 'Add Expense'}
      </button>
    </div>
  `;
  openModal(html);
  updateFormTotal();

  // ── Auto-category detection (new expenses only) ──────────
  if (!editingId) {
    let userChangedCat = false;
    const fCat  = document.getElementById('fCat');
    const fName = document.getElementById('fName');
    const badge = document.getElementById('autoCatBadge');

    // If user manually picks a category, lock it and hide badge
    fCat.addEventListener('change', () => {
      userChangedCat = true;
      if (badge) badge.style.display = 'none';
    });

    // Detect on every keystroke in name field
    fName.addEventListener('input', () => {
      if (userChangedCat) return;
      const detected = detectCategory(fName.value);
      if (detected) {
        fCat.value = detected;
        if (badge) badge.style.display = 'inline-flex';
      } else {
        if (badge) badge.style.display = 'none';
      }
    });
  }
}

function updateFormTotal() {
  const p = parseFloat(document.getElementById('fPrice')?.value) || 0;
  const q = parseInt(document.getElementById('fQty')?.value) || 1;
  const el = document.getElementById('fTotal');
  if (el) el.textContent = fmtRupee(p * q);
}

function saveExpense() {
  const name = document.getElementById('fName').value.trim();
  const description = document.getElementById('fDesc').value.trim();
  const category = document.getElementById('fCat').value;
  const price = parseFloat(document.getElementById('fPrice').value);
  const quantity = parseInt(document.getElementById('fQty').value) || 1;
  const date = document.getElementById('fDate').value;

  if (!name) { toast('Enter an item name'); return; }
  if (!price || price <= 0) { toast('Enter a valid price'); return; }
  if (!date) { toast('Select a date'); return; }

  if (editingId) {
    const idx = DB.expenses.findIndex(x => x.id === editingId);
    if (idx >= 0) DB.expenses[idx] = { ...DB.expenses[idx], name, description, category, price, quantity, date };
    toast('Expense updated');
  } else {
    DB.expenses.push({ id: genId(), name, description, category, price, quantity, date });
    toast('Expense added');
  }
  saveDB();
  closeModal();
  renderExpenses();
  if (currentPage === 'dashboard') renderDashboard();
}

// ─── DELETE ───────────────────────────────────
function confirmDelete(id) {
  const e = DB.expenses.find(x => x.id === id);
  if (!e) return;
  const html = `
    <div class="confirm-dialog">
      <h3>Delete Entry?</h3>
      <p>Remove <strong>${esc(e.name)}</strong> from your ledger? This cannot be undone.</p>
      <div class="confirm-btns">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-danger" onclick="deleteExpense('${id}')">Delete</button>
      </div>
    </div>
  `;
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalOverlay').style.display = 'flex';
  document.getElementById('modalContent').style.cssText = 'background:none;padding:0;display:flex;justify-content:center;align-items:center;width:100%;max-height:100vh;';
}

function deleteExpense(id) {
  DB.expenses = DB.expenses.filter(e => e.id !== id);
  saveDB();
  closeModal();
  renderExpenses();
  if (currentPage === 'dashboard') renderDashboard();
  toast('Entry deleted');
}

// ─── MODAL ────────────────────────────────────
function openModal(html) {
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');
  content.style.cssText = '';
  content.innerHTML = html;
  overlay.style.display = 'flex';
}
function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.getElementById('modalContent').innerHTML = '';
}

// ─── SETTINGS ────────────────────────────────
function renderSettings() {
  const t = DB.settings.theme || 'light';
  document.querySelectorAll('.theme-option[data-theme]').forEach(el => {
    el.classList.toggle('active', el.dataset.theme === t);
  });
  const c = DB.settings.currency || 'inr';
  document.querySelectorAll('.currency-option').forEach(el => {
    el.classList.toggle('active', el.dataset.currency === c);
  });
}

// ─── BACKUP / RESTORE ─────────────────────────
function downloadBackup() {
  const json = JSON.stringify(DB, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  triggerDownload(blob, `personal-ledger-backup-${datestamp()}.json`);
  toast('Backup downloaded');
}

function importBackup() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!data.expenses) throw new Error('Invalid format');
        DB = data;
        saveDB();
        applyTheme(DB.settings?.theme || 'light');
        renderAll();
        toast('Backup imported — ' + DB.expenses.length + ' entries loaded');
      } catch (err) {
        toast('Invalid backup file');
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

function downloadLedger() {
  const sorted = [...DB.expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (!sorted.length) { toast('No entries to export'); return; }

  const total = sorted.reduce((a, e) => a + e.price * e.quantity, 0);
  const lines = [
    'PERSONAL LEDGER',
    '═'.repeat(60),
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    `Total Entries: ${sorted.length}`,
    `Total Amount: ${fmtRupee(total)}`,
    '═'.repeat(60),
    '',
  ];

  // Group by month
  const byMonth = {};
  sorted.forEach(e => {
    const d = new Date(e.date + 'T00:00:00');
    const key = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    (byMonth[key] = byMonth[key] || []).push(e);
  });

  Object.entries(byMonth).forEach(([month, items]) => {
    const monthTotal = items.reduce((a, e) => a + e.price * e.quantity, 0);
    lines.push(`── ${month.toUpperCase()} ── Total: ${fmtRupee(monthTotal)}`);
    lines.push('─'.repeat(60));
    items.forEach(e => {
      const cat = CAT_MAP[e.category]?.label || e.category;
      lines.push(`  ${fmtDateFull(e.date).padEnd(20)} ${e.name.slice(0, 25).padEnd(26)} ${fmtRupee(e.price * e.quantity).padStart(10)}`);
      if (e.quantity > 1) lines.push(`  ${''.padEnd(20)} Qty: ${e.quantity} × ${fmtRupee(e.price)}`);
      lines.push(`  ${''.padEnd(20)} Category: ${cat}${e.description ? ' | ' + e.description.slice(0, 40) : ''}`);
    });
    lines.push('');
  });

  lines.push('═'.repeat(60));
  lines.push(`GRAND TOTAL: ${fmtRupee(total)}`);
  lines.push('═'.repeat(60));
  lines.push('Personal Ledger — Your private expense record');

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  triggerDownload(blob, `personal-ledger-${datestamp()}.txt`);
  toast('Ledger downloaded');
}

// ─── EXCEL EXPORT ─────────────────────────────
function exportExcel() {
  if (typeof XLSX === 'undefined') { toast('Excel library failed to load — check your connection'); return; }
  const sorted = [...DB.expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (!sorted.length) { toast('No entries to export'); return; }

  const sym = currencySymbol();
  const ACCENT = 'FF2563EB';
  const HEADER_TEXT = 'FFFFFFFF';
  const BAND = 'FFF1F5F9';
  const BORDER_COLOR = 'FFCBD5E1';

  const thinBorder = {
    top: { style: 'thin', color: { rgb: BORDER_COLOR } },
    bottom: { style: 'thin', color: { rgb: BORDER_COLOR } },
    left: { style: 'thin', color: { rgb: BORDER_COLOR } },
    right: { style: 'thin', color: { rgb: BORDER_COLOR } },
  };
  const headerStyle = {
    font: { bold: true, color: { rgb: HEADER_TEXT }, sz: 12 },
    fill: { fgColor: { rgb: ACCENT } },
    alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    border: thinBorder,
  };
  const moneyFmt = '#,##0.00';
  const cellStyle = (align, bandRow) => ({
    alignment: { horizontal: align, vertical: 'center' },
    border: thinBorder,
    fill: bandRow ? { fgColor: { rgb: BAND } } : undefined,
  });
  const totalRowStyle = (align) => ({
    font: { bold: true },
    alignment: { horizontal: align, vertical: 'center' },
    border: thinBorder,
    fill: { fgColor: { rgb: 'FFE2E8F0' } },
  });

  // ---- Sheet 1: Expenses ----
  const headers = ['Date', 'Category', 'Item', 'Description', `Price (${sym})`, 'Qty', `Total (${sym})`];
  const rows = sorted.map(e => [
    e.date,
    CAT_MAP[e.category]?.label || e.category,
    e.name,
    e.description || '',
    e.price,
    e.quantity,
    +(e.price * e.quantity).toFixed(2),
  ]);
  const grandTotal = sorted.reduce((a, e) => a + e.price * e.quantity, 0);

  const aoa = [headers, ...rows, ['', '', '', '', '', 'GRAND TOTAL', +grandTotal.toFixed(2)]];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  ws['!cols'] = [
    { wch: 12 }, { wch: 18 }, { wch: 26 }, { wch: 32 }, { wch: 13 }, { wch: 8 }, { wch: 14 },
  ];
  ws['!rows'] = [{ hpt: 22 }];
  const lastDataRow = rows.length + 1; // 1-indexed, header is row 1
  ws['!autofilter'] = { ref: `A1:G${lastDataRow}` };
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };

  const totalRow = lastDataRow + 1;
  for (let r = 1; r <= totalRow; r++) {
    const isHeader = r === 1;
    const isTotal = r === totalRow;
    const band = !isHeader && !isTotal && (r % 2 === 0);
    ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((col, idx) => {
      const addr = col + r;
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      if (isHeader) {
        ws[addr].s = headerStyle;
      } else if (isTotal) {
        ws[addr].s = totalRowStyle(idx >= 4 ? 'right' : 'left');
        if (col === 'G') ws[addr].z = moneyFmt;
      } else {
        const align = (idx === 4 || idx === 5 || idx === 6) ? 'right' : 'left';
        ws[addr].s = cellStyle(align, band);
        if (col === 'E' || col === 'G') ws[addr].z = moneyFmt;
      }
    });
  }

  // ---- Sheet 2: Summary by category ----
  const catTotals = {};
  sorted.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.price * e.quantity; });
  const catRows = Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([id, amt]) => [
      CAT_MAP[id]?.label || id,
      +amt.toFixed(2),
      amt / grandTotal,
    ]);

  const summaryAoa = [
    [`Personal Ledger — Summary`],
    [`Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`],
    [],
    ['Category', `Total (${sym})`, 'Share'],
    ...catRows,
    ['', '', ''],
    ['Total Entries', sorted.length, ''],
    ['Grand Total', +grandTotal.toFixed(2), ''],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(summaryAoa);
  ws2['!cols'] = [{ wch: 22 }, { wch: 16 }, { wch: 12 }];
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } }];

  ws2['A1'].s = { font: { bold: true, sz: 14, color: { rgb: ACCENT } } };
  ws2['A2'].s = { font: { italic: true, sz: 10, color: { rgb: 'FF64748B' } } };

  const catHeaderRow = 4;
  ['A', 'B', 'C'].forEach(col => { ws2[col + catHeaderRow].s = headerStyle; });

  catRows.forEach((_, i) => {
    const r = catHeaderRow + 1 + i;
    const band = i % 2 === 0;
    ws2['A' + r].s = cellStyle('left', band);
    ws2['B' + r].s = cellStyle('right', band);
    ws2['B' + r].z = moneyFmt;
    ws2['C' + r].s = cellStyle('right', band);
    ws2['C' + r].z = '0.0%';
  });

  const entriesRow = catHeaderRow + catRows.length + 2;
  const totalLabelRow = entriesRow + 1;
  ['A', 'B'].forEach(col => {
    ws2[col + entriesRow].s = totalRowStyle(col === 'B' ? 'right' : 'left');
    ws2[col + totalLabelRow].s = totalRowStyle(col === 'B' ? 'right' : 'left');
  });
  ws2['B' + totalLabelRow].z = moneyFmt;

  // ---- Build & download workbook ----
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Expenses');
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary');
  XLSX.writeFile(wb, `personal-ledger-${datestamp()}.xlsx`);
  toast('Excel file downloaded');
}

function clearAllData() {
  const html = `
    <div class="confirm-dialog">
      <h3>Clear All Data?</h3>
      <p>This will permanently delete all your expense entries. Download a backup first if needed.</p>
      <div class="confirm-btns">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-danger" onclick="doClrData()">Delete Everything</button>
      </div>
    </div>
  `;
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalOverlay').style.display = 'flex';
  document.getElementById('modalContent').style.cssText = 'background:none;padding:0;display:flex;justify-content:center;align-items:center;width:100%;max-height:100vh;';
}
function doClrData() {
  DB.expenses = [];
  saveDB();
  closeModal();
  renderAll();
  toast('All data cleared');
}

// ─── UTILS ────────────────────────────────────
function genId() { return 'e' + Date.now() + Math.random().toString(36).slice(2, 7); }
function esc(s) { return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function fmtNum(n) { return (Math.round(n * 100) / 100).toLocaleString(currencyLocale()); }
function fmtRupee(n) { return currencySymbol() + (Math.round(n * 100) / 100).toLocaleString(currencyLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDateShort(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
function fmtDateFull(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function datestamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;   // local YYYY-MM-DD, not UTC
}
function triggerDownload(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);  // Required for Firefox to trigger download
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// Toast
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
