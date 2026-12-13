import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { THEME } from '../constants/theme';

function starPath(cx, cy, outer, inner, points = 5) {
  const parts = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    parts.push(`${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `${parts.join(' ')} Z`;
}

const STAR = starPath(50, 54, 46, 19);
const HEART = 'M50 90 C 22 70, 4 52, 8 31 C 12 12, 38 8, 50 28 C 62 8, 88 12, 92 31 C 96 52, 78 70, 50 90 Z';
const TRIANGLE = 'M50 8 L93 88 L7 88 Z';
const DIAMOND = 'M50 4 L90 50 L50 96 L10 50 Z';

// Where the shine sits inside each shape (center of a small ellipse).
const SHINE = {
  circle: [34, 30],
  square: [30, 26],
  triangle: [50, 52],
  star: [50, 46],
  heart: [28, 28],
  rectangle: [24, 38],
  oval: [30, 38],
  diamond: [50, 30],
};

/**
 * One shape in a 100 x 100 box.
 * `hole`: drawn as an empty slot (dim fill, dashed outline) for the Shape Puzzle board.
 */
export default function ShapeIcon({ shape, size, color = THEME.blue, hole = false }) {
  const props = hole
    ? { fill: 'rgba(46, 36, 89, 0.16)', stroke: THEME.inkSoft, strokeWidth: 4, strokeDasharray: '8 6', strokeLinejoin: 'round' }
    : { fill: color, stroke: THEME.ink, strokeWidth: 5, strokeLinejoin: 'round' };

  let body;
  switch (shape) {
    case 'circle':
      body = <Circle cx={50} cy={50} r={42} {...props} />;
      break;
    case 'square':
      body = <Rect x={10} y={10} width={80} height={80} rx={8} {...props} />;
      break;
    case 'triangle':
      body = <Path d={TRIANGLE} {...props} />;
      break;
    case 'star':
      body = <Path d={STAR} {...props} />;
      break;
    case 'heart':
      body = <Path d={HEART} {...props} />;
      break;
    case 'rectangle':
      body = <Rect x={4} y={24} width={92} height={52} rx={7} {...props} />;
      break;
    case 'oval':
      body = <Ellipse cx={50} cy={50} rx={45} ry={30} {...props} />;
      break;
    case 'diamond':
      body = <Path d={DIAMOND} {...props} />;
      break;
    default:
      body = null;
  }

  return (
    <Svg width={size} height={size} viewBox="-4 -4 108 108">
      {body}
      {!hole && SHINE[shape] ? (
        // A soft shine so the pieces look like chunky toys.
        <Ellipse cx={SHINE[shape][0]} cy={SHINE[shape][1]} rx={10} ry={6} fill="rgba(255,255,255,0.45)" />
      ) : null}
    </Svg>
  );
}
