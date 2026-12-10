import { LEVELS_PER_CITY } from './gameConfig';

// Chapters: a new city every LEVELS_PER_CITY levels. After the last one the list repeats as
// "Sunny Town II", "Big City II", and so on, so the journey never ends.
export const CITIES = [
  { name: 'Sunny Town', icon: '🏡', skyline: ['🏠', '🌳', '🏡', '🌳', '🏠', '🌻', '🏡'], color: '#FF9F1C' },
  { name: 'Big City', icon: '🏙️', skyline: ['🏢', '🏬', '🏙️', '🏢', '🏦', '🏬', '🏢'], color: '#3D8BFF' },
  { name: 'Beach Bay', icon: '🏖️', skyline: ['🌴', '⛱️', '🌴', '🏖️', '🌴', '⛵', '🌴'], color: '#2ED3E6' },
  { name: 'Mountain Village', icon: '⛰️', skyline: ['🌲', '⛰️', '🌲', '🏔️', '🌲', '⛰️', '🌲'], color: '#4CAF3A' },
  { name: 'Candy Land', icon: '🍭', skyline: ['🍭', '🧁', '🍬', '🍭', '🍩', '🍬', '🍭'], color: '#FF6FB5' },
  { name: 'Space Port', icon: '🚀', skyline: ['🚀', '🪐', '🛸', '🌙', '🚀', '⭐', '🛰️'], color: '#A66CFF' },
];

const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];

/** City (chapter) for a level: { number, name, icon, skyline, color, firstLevel, lastLevel }. */
export function cityForLevel(level) {
  const index = Math.floor((Math.max(1, level) - 1) / LEVELS_PER_CITY);
  const base = CITIES[index % CITIES.length];
  const round = Math.floor(index / CITIES.length);
  const suffix = round < ROMAN.length ? ROMAN[round] : ` ${round + 1}`;
  return {
    ...base,
    number: index + 1,
    name: `${base.name}${suffix}`,
    firstLevel: index * LEVELS_PER_CITY + 1,
    lastLevel: (index + 1) * LEVELS_PER_CITY,
  };
}
