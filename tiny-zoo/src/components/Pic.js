import React from 'react';
import { Image } from 'react-native';
import { IMAGES } from '../constants/images';

/** One of the bundled pictures (see constants/images.js), drawn as a square of `size` points. */
export default function Pic({ name, size, style, silhouette = false }) {
  const source = IMAGES[name];
  if (!source) return null;
  return (
    <Image
      source={source}
      resizeMode="contain"
      fadeDuration={0}
      style={[{ width: size, height: size }, silhouette ? { tintColor: 'rgba(46, 36, 89, 0.35)' } : null, style]}
      accessibilityIgnoresInvertColors
    />
  );
}
