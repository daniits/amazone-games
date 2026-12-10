// Bright, cartoon look for kids: sky + grass backgrounds, cream panels, thick dark "ink" outlines.
export const THEME = {
  // sky & scenery
  skyTop: '#3DB8FF',
  skyBottom: '#B8EEFF',
  grass: '#7ED957',
  grassDark: '#4CAF3A',
  road: '#6E7697',
  roadDark: '#5A6180',
  roadLine: '#FFFFFF',
  sun: '#FFD93D',

  // cartoon outline + panels
  ink: '#2E2459',
  inkSoft: 'rgba(46, 36, 89, 0.55)',
  cream: '#FFF7E3',
  creamDark: '#F1DFB6',
  slot: '#F6E7C1',
  board: '#FFF3D6',
  tileBlocked: '#EADBB8',

  // text
  text: '#FFFFFF',
  textInk: '#2E2459',
  textDim: '#7A6FA3',

  // accents
  accent: '#FFD23F',
  accentDark: '#E0A800',
  orange: '#FF9F1C',
  orangeDark: '#D97A00',
  pink: '#FF6FB5',
  pinkDark: '#D94590',
  danger: '#FF4D5E',
  dangerDark: '#C92A3B',
  success: '#4CD964',
  successDark: '#27A844',
  info: '#3D8BFF',
  infoDark: '#1F5DC4',
  purple: '#A66CFF',
  purpleDark: '#7440D6',
  vip: '#FFB800',
  coin: '#FFB800',
  overlay: 'rgba(46, 36, 89, 0.55)',

  // legacy names still used by a few components
  bg: '#3DB8FF',
  bgDeep: '#2E2459',
  panel: '#FFF7E3',
  panelLight: '#8E7CC3',
  panelBorder: '#2E2459',
};

// Fredoka is a rounded, friendly font (SIL OFL), bundled in assets/fonts and loaded offline.
export const FONT = {
  bold: 'Fredoka-Bold',
  semi: 'Fredoka-SemiBold',
};

export const PASSENGER_COLORS = {
  red: { main: '#FF5A5F', dark: '#C9343B', light: '#FFC2C4', label: 'Red' },
  blue: { main: '#3D9BFF', dark: '#1D64C9', light: '#BBDCFF', label: 'Blue' },
  green: { main: '#4CD964', dark: '#23A33F', light: '#BDF2C7', label: 'Green' },
  yellow: { main: '#FFD23F', dark: '#D9A400', light: '#FFF0B0', label: 'Yellow' },
  purple: { main: '#A66CFF', dark: '#7440D6', light: '#E0CCFF', label: 'Purple' },
  orange: { main: '#FF9F1C', dark: '#D97A00', light: '#FFD9A6', label: 'Orange' },
  pink: { main: '#FF6FB5', dark: '#D94590', light: '#FFC9E3', label: 'Pink' },
  cyan: { main: '#2ED3E6', dark: '#13A2B3', light: '#B5F2F9', label: 'Cyan' },
};

// Order in which colors are introduced as levels progress.
export const COLOR_ORDER = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];

export const HIDDEN_COLOR = { main: '#A9A3C4', dark: '#6F6894', light: '#DAD6EA', label: 'Mystery' };

export function getColor(name) {
  return PASSENGER_COLORS[name] || HIDDEN_COLOR;
}

/** Cartoon "3D" text shadow in ink color (React Native has no text stroke). */
export function inkShadow(size) {
  return {
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: Math.max(2, size * 0.09) },
    textShadowRadius: 0,
  };
}
