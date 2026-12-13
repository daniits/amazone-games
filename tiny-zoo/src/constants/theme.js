// Soft, bright colors for small children: a sunny sky, green hills, cream cards and a dark
// "ink" outline that keeps every shape easy to see.
export const THEME = {
  skyTop: '#7FD3FF',
  skyBottom: '#D6F3FF',
  hill: '#8EDB6A',
  hillDark: '#5FBF45',
  sun: '#FFD93D',

  ink: '#2E2459',
  inkSoft: 'rgba(46, 36, 89, 0.45)',
  cream: '#FFF8E7',
  creamDark: '#F1DFB6',
  card: '#FFFFFF',

  text: '#FFFFFF',
  textInk: '#2E2459',
  textDim: '#7A6FA3',

  yellow: '#FFD23F',
  yellowDark: '#E0A800',
  orange: '#FF9F1C',
  orangeDark: '#D97A00',
  pink: '#FF6FB5',
  pinkDark: '#D94590',
  red: '#FF5A5F',
  redDark: '#C9343B',
  green: '#4CD964',
  greenDark: '#27A844',
  blue: '#3D9BFF',
  blueDark: '#1D64C9',
  purple: '#A66CFF',
  purpleDark: '#7440D6',
  teal: '#2ED3C6',
  tealDark: '#13A39A',

  overlay: 'rgba(46, 36, 89, 0.55)',
};

// Fredoka is a rounded, friendly font (SIL OFL), bundled in assets/fonts and loaded offline.
export const FONT = {
  bold: 'Fredoka-Bold',
  semi: 'Fredoka-SemiBold',
};

/** Cartoon "3D" text shadow in ink color (React Native has no text stroke). */
export function inkShadow(size) {
  return {
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: Math.max(2, size * 0.09) },
    textShadowRadius: 0,
  };
}
