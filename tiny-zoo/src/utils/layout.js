import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// The game is designed for a landscape screen of about 800 x 440 points (a phone held sideways)
// and scales up to a Fire HD 10 (1280 x 800 points). `s` multiplies every size.
const BASE_W = 800;
const BASE_H = 440;

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = width - insets.left - insets.right;
  const h = height - insets.top - insets.bottom;
  const s = Math.max(0.6, Math.min(2, Math.min(w / BASE_W, h / BASE_H)));
  return { width, height, w, h, s, insets };
}
