// GLOAMWATER data: the lake, its twelve species, and the pier shop.
// Every name, colour and price here is original to this game.

export const VIEW = { w: 1280, h: 720, surface: 302, pierX: 352, deckY: 292 };
export const DAY_SECONDS = 300;

// pattern: stripes | spots | plain | glow | koi      shape: round | long | eel | deep
export const SPECIES = [
  { id: 'minnow',   name: 'Ember Minnow',     rarity: 1, shape: 'round', pattern: 'plain',   body: '#f59a4e', belly: '#ffe3b3', fin: '#d96f2e', mark: '#b34d1d', size: [0.7, 1.1], kg: [0.1, 0.4],  value: 6,   strength: 0.35, depth: 0.25, blurb: 'Warm as a coal, quick as a spark.' },
  { id: 'perch',    name: 'Reed Perch',       rarity: 1, shape: 'deep',  pattern: 'stripes', body: '#7fae56', belly: '#e8f0c0', fin: '#e07840', mark: '#3d5c2a', size: [0.9, 1.4], kg: [0.3, 0.9],  value: 11,  strength: 0.5,  depth: 0.4,  blurb: 'Striped like the reeds it hides in.' },
  { id: 'tetra',    name: 'Moonfin Tetra',    rarity: 2, shape: 'round', pattern: 'glow',    body: '#7fd4e8', belly: '#eafcff', fin: '#bfefff', mark: '#2a7fa8', size: [0.7, 1.0], kg: [0.1, 0.3],  value: 18,  strength: 0.45, depth: 0.35, blurb: 'Its fins hold a little moonlight.' },
  { id: 'carp',     name: 'Copper Carp',      rarity: 2, shape: 'deep',  pattern: 'spots',   body: '#c47b3a', belly: '#f2d5a0', fin: '#8f5222', mark: '#6e3c14', size: [1.2, 1.9], kg: [1.2, 3.4],  value: 26,  strength: 0.85, depth: 0.65, blurb: 'Old, patient, and heavier than it looks.' },
  { id: 'trout',    name: 'Sunset Trout',     rarity: 2, shape: 'long',  pattern: 'spots',   body: '#e88ca0', belly: '#ffe8d8', fin: '#c95f7d', mark: '#7d2c46', size: [1.0, 1.6], kg: [0.6, 1.8],  value: 30,  strength: 0.8,  depth: 0.3,  blurb: 'Pink as the last light on the water.' },
  { id: 'catfish',  name: 'Velvet Catfish',   rarity: 3, shape: 'long',  pattern: 'plain',   body: '#5a5f8f', belly: '#c9cbe8', fin: '#3c4066', mark: '#2c2f4d', size: [1.3, 2.1], kg: [1.8, 4.6],  value: 44,  strength: 1.05, depth: 0.85, blurb: 'Whiskers first, opinions later.' },
  { id: 'pike',     name: 'Glass Pike',       rarity: 3, shape: 'long',  pattern: 'stripes', body: '#9fd8c9', belly: '#f2fff8', fin: '#5da894', mark: '#2f6b58', size: [1.3, 2.0], kg: [1.0, 2.8],  value: 52,  strength: 1.1,  depth: 0.45, blurb: 'You see it a heartbeat before it moves.' },
  { id: 'koi',      name: 'Lantern Koi',      rarity: 4, shape: 'deep',  pattern: 'koi',     body: '#f6f0e2', belly: '#ffffff', fin: '#f0b35e', mark: '#e06428', size: [1.2, 1.8], kg: [1.4, 3.6],  value: 95,  strength: 1.0,  depth: 0.4,  blurb: 'It circles the pier lanterns like it lit them.' },
  { id: 'eel',      name: 'Indigo Eel',       rarity: 3, shape: 'eel',   pattern: 'glow',    body: '#4a4a9e', belly: '#9a9ae0', fin: '#2e2e6e', mark: '#8fe8ff', size: [1.4, 2.2], kg: [0.8, 2.2],  value: 58,  strength: 1.15, depth: 0.8,  blurb: 'A ribbon of deep water, briefly solid.' },
  { id: 'sturgeon', name: 'Pearl Sturgeon',   rarity: 4, shape: 'long',  pattern: 'spots',   body: '#b8c4cc', belly: '#f4f8fa', fin: '#7d8f99', mark: '#e8f2f8', size: [1.7, 2.6], kg: [4.0, 9.5],  value: 140, strength: 1.45, depth: 0.75, blurb: 'Armoured in river pearls.' },
  { id: 'lantern',  name: 'Gloam Lanternfish', rarity: 5, shape: 'round', pattern: 'glow',   body: '#2e4a6e', belly: '#7fa8cc', fin: '#1d324d', mark: '#ffd76e', size: [0.9, 1.3], kg: [0.4, 1.0],  value: 190, strength: 0.9,  depth: 0.6,  blurb: 'Only rises when the pier lamps come on.' },
  { id: 'king',     name: 'Old King Salmon',  rarity: 5, shape: 'long',  pattern: 'stripes', body: '#c94f4f', belly: '#f6d9c0', fin: '#8f2f2f', mark: '#5c1d1d', size: [1.9, 2.9], kg: [5.5, 12.0], value: 260, strength: 1.8,  depth: 0.5,  blurb: 'The lake keeps one king. Today, maybe you.' },
];

export const BAITS = [
  { name: 'Garden Worm',  price: 0,   rareBoost: 0,    biteSpeed: 1.0,  note: 'Honest bait. Common fish approve.' },
  { name: 'Glow Shrimp',  price: 60,  rareBoost: 0.7,  biteSpeed: 1.35, note: 'Rarer fish notice it sooner.' },
  { name: 'Moon Moth',    price: 170, rareBoost: 1.6,  biteSpeed: 1.6,  note: 'Legends rise for a moon moth.' },
];

export const RODS = [
  { name: 'Bamboo Rod',     price: 0,   tensionCap: 100, reelPower: 1.0,  note: 'Bends like it means it.' },
  { name: 'Carbon Rod',     price: 120, tensionCap: 125, reelPower: 1.25, note: 'More line strength, faster reel.' },
  { name: 'Lanternwood Rod', price: 320, tensionCap: 155, reelPower: 1.55, note: 'Carved for kings and lanternfish.' },
];

export const LANTERN_PRICE = 90;

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
export function rarityStars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
