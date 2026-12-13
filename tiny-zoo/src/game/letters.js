// Stroke data for tracing the 26 capital letters.
//
// Each letter is drawn in a 100 x 100 box (x to the right, y down). A letter is a list of
// strokes in the order a child is taught to write them; each stroke is a list of segments:
//   L(x1, y1, x2, y2)                         a straight line
//   A(cx, cy, rx, ry, startDeg, endDeg)       an arc of an ellipse; 0 deg points right,
//                                             90 deg points down, and the arc runs from
//                                             startDeg to endDeg (either direction)
// buildLetter() turns the segments into evenly spaced points that the tracing screen uses
// both to draw the guide and as checkpoints the finger has to pass.

const L = (x1, y1, x2, y2) => ({ type: 'line', x1, y1, x2, y2 });
const A = (cx, cy, rx, ry, startDeg, endDeg) => ({ type: 'arc', cx, cy, rx, ry, startDeg, endDeg });

const O_RING = A(50, 50, 34, 40, -90, -450);
const P_BOWL = [L(25, 10, 55, 10), A(55, 30, 20, 20, -90, 90), L(55, 50, 25, 50)];

export const LETTER_STROKES = {
  A: [[L(50, 10, 18, 90)], [L(50, 10, 82, 90)], [L(31, 60, 69, 60)]],
  B: [[L(25, 10, 25, 90)], [L(25, 10, 56, 10), A(56, 29, 19, 19, -90, 90), L(56, 48, 25, 48)], [L(25, 48, 60, 48), A(60, 69, 21, 21, -90, 90), L(60, 90, 25, 90)]],
  C: [[A(55, 50, 35, 40, -40, -320)]],
  D: [[L(25, 10, 25, 90)], [L(25, 10, 42, 10), A(42, 50, 36, 40, -90, 90), L(42, 90, 25, 90)]],
  E: [[L(28, 10, 28, 90)], [L(28, 10, 75, 10)], [L(28, 50, 68, 50)], [L(28, 90, 75, 90)]],
  F: [[L(28, 10, 28, 90)], [L(28, 10, 75, 10)], [L(28, 50, 68, 50)]],
  G: [[A(53, 50, 36, 40, -40, -360), L(89, 50, 60, 50)]],
  H: [[L(25, 10, 25, 90)], [L(75, 10, 75, 90)], [L(25, 50, 75, 50)]],
  I: [[L(50, 10, 50, 90)], [L(30, 10, 70, 10)], [L(30, 90, 70, 90)]],
  J: [[L(65, 10, 65, 66), A(45, 66, 20, 24, 0, 180)]],
  K: [[L(28, 10, 28, 90)], [L(75, 10, 28, 56)], [L(44, 42, 76, 90)]],
  L: [[L(30, 10, 30, 90), L(30, 90, 75, 90)]],
  M: [[L(18, 90, 18, 10), L(18, 10, 50, 62), L(50, 62, 82, 10), L(82, 10, 82, 90)]],
  N: [[L(22, 90, 22, 10), L(22, 10, 78, 90), L(78, 90, 78, 10)]],
  O: [[O_RING]],
  P: [[L(25, 10, 25, 90)], P_BOWL],
  Q: [[O_RING], [L(58, 66, 84, 94)]],
  R: [[L(25, 10, 25, 90)], P_BOWL, [L(46, 50, 76, 90)]],
  S: [[A(50, 30, 23, 20, -25, -270), A(50, 70, 25, 20, -90, 155)]],
  T: [[L(20, 10, 80, 10)], [L(50, 10, 50, 90)]],
  U: [[L(25, 10, 25, 60), A(50, 60, 25, 30, 180, 0), L(75, 60, 75, 10)]],
  V: [[L(20, 10, 50, 90), L(50, 90, 80, 10)]],
  W: [[L(12, 10, 30, 90), L(30, 90, 50, 36), L(50, 36, 70, 90), L(70, 90, 88, 10)]],
  X: [[L(22, 10, 78, 90)], [L(78, 10, 22, 90)]],
  Y: [[L(22, 10, 50, 50)], [L(78, 10, 50, 50)], [L(50, 50, 50, 90)]],
  Z: [[L(22, 10, 78, 10), L(78, 10, 22, 90), L(22, 90, 78, 90)]],
};

/** The picture word for each letter ("A is for Apple"). `image: null` is drawn by the screen. */
export const LETTER_WORDS = {
  A: { word: 'Apple', image: 'apple' },
  B: { word: 'Bear', image: 'bear' },
  C: { word: 'Cat', image: 'cat' },
  D: { word: 'Dog', image: 'dog' },
  E: { word: 'Elephant', image: 'elephant' },
  F: { word: 'Fish', image: 'fish' },
  G: { word: 'Giraffe', image: 'giraffe' },
  H: { word: 'Horse', image: 'horse' },
  I: { word: 'Ice cream', image: 'icecream' },
  J: { word: 'Jellyfish', image: 'jellyfish' },
  K: { word: 'Koala', image: 'koala' },
  L: { word: 'Lion', image: 'lion' },
  M: { word: 'Monkey', image: 'monkey' },
  N: { word: 'Nest', image: 'nest' },
  O: { word: 'Owl', image: 'owl' },
  P: { word: 'Pig', image: 'pig' },
  Q: { word: 'Queen', image: 'queen' },
  R: { word: 'Rabbit', image: 'rabbit' },
  S: { word: 'Snake', image: 'snake' },
  T: { word: 'Tiger', image: 'tiger' },
  U: { word: 'Umbrella', image: 'umbrella' },
  V: { word: 'Violin', image: 'violin' },
  W: { word: 'Whale', image: 'whale' },
  X: { word: 'Xylophone', image: null },
  Y: { word: 'Yo-yo', image: 'yoyo' },
  Z: { word: 'Zebra', image: 'zebra' },
};

export const ALPHABET = Object.keys(LETTER_STROKES);

function segmentLength(seg) {
  if (seg.type === 'line') return Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
  // Ramanujan's approximation of the ellipse perimeter, scaled to the arc's sweep.
  const { rx, ry } = seg;
  const h = ((rx - ry) * (rx - ry)) / ((rx + ry) * (rx + ry));
  const perimeter = Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
  return (perimeter * Math.abs(seg.endDeg - seg.startDeg)) / 360;
}

function pointOn(seg, t) {
  if (seg.type === 'line') return { x: seg.x1 + (seg.x2 - seg.x1) * t, y: seg.y1 + (seg.y2 - seg.y1) * t };
  const deg = seg.startDeg + (seg.endDeg - seg.startDeg) * t;
  const rad = (deg * Math.PI) / 180;
  return { x: seg.cx + seg.rx * Math.cos(rad), y: seg.cy + seg.ry * Math.sin(rad) };
}

/** Evenly spaced points (about `spacing` units apart) along one stroke, first and last included. */
export function sampleStroke(segments, spacing = 5) {
  const points = [];
  segments.forEach((seg, index) => {
    const steps = Math.max(1, Math.round(segmentLength(seg) / spacing));
    for (let i = index === 0 ? 0 : 1; i <= steps; i += 1) points.push(pointOn(seg, i / steps));
  });
  return points;
}

/** { letter, strokes: [[{x, y}, ...], ...] } ready for drawing and tracing. */
export function buildLetter(letter, spacing = 5) {
  const strokes = (LETTER_STROKES[letter] || []).map((segments) => sampleStroke(segments, spacing));
  return { letter, strokes };
}

/** SVG path ("M x y L x y ...") through a list of points. */
export function pointsToPath(points) {
  if (!points.length) return '';
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

/**
 * Advances tracing progress for one stroke.
 * `points` are the stroke's checkpoints, `next` is the index of the first checkpoint not yet
 * reached. The finger at (x, y) reaches a checkpoint when it is within `radius`; it may skip
 * ahead by up to `lookahead` checkpoints so a quick finger is not punished. Returns the new
 * `next` index (equal to points.length when the stroke is done).
 */
export function advanceTrace(points, next, x, y, radius = 13, lookahead = 4) {
  let reached = next;
  const last = Math.min(points.length - 1, next + lookahead);
  for (let i = next; i <= last; i += 1) {
    if (Math.hypot(points[i].x - x, points[i].y - y) <= radius) reached = i + 1;
  }
  return reached;
}
