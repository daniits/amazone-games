import { THEME } from './theme';

/**
 * The six learning games on the Home screen.
 * roundsPerSet: rounds the child plays before the reward screen (one star and a new zoo animal).
 * maxLevel: difficulty goes up by one after every completed set, up to this level.
 */
export const GAMES = [
  {
    id: 'colors',
    title: 'Color Feed',
    skill: 'Colors',
    intro: 'Feed each animal the food of its color!',
    image: 'apple',
    color: THEME.red,
    shade: THEME.redDark,
    roundsPerSet: 5,
    maxLevel: 5,
  },
  {
    id: 'shapes',
    title: 'Shape Puzzle',
    skill: 'Shapes',
    intro: 'Put each shape in its place!',
    image: null, // drawn with ShapeIcon
    color: THEME.blue,
    shade: THEME.blueDark,
    roundsPerSet: 3,
    maxLevel: 4,
  },
  {
    id: 'count',
    title: 'Count It',
    skill: 'Numbers 1-10',
    intro: 'Count them, then tap the number!',
    image: 'strawberry',
    color: THEME.green,
    shade: THEME.greenDark,
    roundsPerSet: 5,
    maxLevel: 4,
  },
  {
    id: 'abc',
    title: 'ABC Tracing',
    skill: 'Letters',
    intro: 'Trace the letter with your finger!',
    image: null, // drawn as text
    color: THEME.purple,
    shade: THEME.purpleDark,
    roundsPerSet: 3,
    maxLevel: 1,
  },
  {
    id: 'memory',
    title: 'Memory Match',
    skill: 'Memory',
    intro: 'Find the matching pairs!',
    image: 'panda',
    color: THEME.orange,
    shade: THEME.orangeDark,
    roundsPerSet: 2,
    maxLevel: 4,
  },
  {
    id: 'find',
    title: 'Find the Animal',
    skill: 'Animals',
    intro: 'Listen, then tap the right animal!',
    image: 'magnifier',
    color: THEME.teal,
    shade: THEME.tealDark,
    roundsPerSet: 6,
    maxLevel: 4,
  },
];

export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
