// Everything the games teach: animals, foods and their colors, counting objects and shapes.

/**
 * The zoo, in the order the animals join it. The first STARTER_ANIMALS are there from the start;
 * every completed set of rounds (in any game) brings the next one.
 * `says` is what the voice reads when the animal is tapped in My Zoo.
 */
export const ANIMALS = [
  { id: 'lion', name: 'Lion', says: 'The lion says roar!' },
  { id: 'elephant', name: 'Elephant', says: 'The elephant has a long trunk!' },
  { id: 'monkey', name: 'Monkey', says: 'The monkey says ooh ooh ah ah!' },
  { id: 'giraffe', name: 'Giraffe', says: 'The giraffe has a very long neck!' },
  { id: 'zebra', name: 'Zebra', says: 'The zebra has black and white stripes!' },
  { id: 'panda', name: 'Panda', says: 'The panda loves to eat bamboo!' },
  { id: 'tiger', name: 'Tiger', says: 'The tiger has orange stripes!' },
  { id: 'cow', name: 'Cow', says: 'The cow says moo!' },
  { id: 'pig', name: 'Pig', says: 'The pig says oink oink!' },
  { id: 'duck', name: 'Duck', says: 'The duck says quack quack!' },
  { id: 'rabbit', name: 'Rabbit', says: 'The rabbit hops and hops!' },
  { id: 'penguin', name: 'Penguin', says: 'The penguin waddles on the ice!' },
  { id: 'koala', name: 'Koala', says: 'The koala sleeps in a tree!' },
  { id: 'frog', name: 'Frog', says: 'The frog says ribbit!' },
  { id: 'sheep', name: 'Sheep', says: 'The sheep says baa!' },
  { id: 'bear', name: 'Bear', says: 'The bear says grr!' },
  { id: 'horse', name: 'Horse', says: 'The horse says neigh!' },
  { id: 'owl', name: 'Owl', says: 'The owl says hoo hoo!' },
  { id: 'hippo', name: 'Hippo', says: 'The hippo loves the water!' },
  { id: 'fox', name: 'Fox', says: 'The fox has a fluffy tail!' },
  { id: 'chicken', name: 'Chicken', says: 'The chicken says cluck cluck!' },
  { id: 'turtle', name: 'Turtle', says: 'The turtle is slow and steady!' },
  { id: 'dolphin', name: 'Dolphin', says: 'The dolphin jumps in the sea!' },
  { id: 'kangaroo', name: 'Kangaroo', says: 'The kangaroo jumps very high!' },
  { id: 'cat', name: 'Cat', says: 'The cat says meow!' },
  { id: 'dog', name: 'Dog', says: 'The dog says woof woof!' },
  { id: 'parrot', name: 'Parrot', says: 'The parrot can talk!' },
  { id: 'crocodile', name: 'Crocodile', says: 'The crocodile has big teeth!' },
  { id: 'whale', name: 'Whale', says: 'The whale is very big!' },
  { id: 'octopus', name: 'Octopus', says: 'The octopus has eight arms!' },
  { id: 'peacock', name: 'Peacock', says: 'The peacock has pretty feathers!' },
  { id: 'butterfly', name: 'Butterfly', says: 'The butterfly can fly!' },
  { id: 'bee', name: 'Bee', says: 'The bee says buzz!' },
  { id: 'snail', name: 'Snail', says: 'The snail carries its house!' },
  { id: 'camel', name: 'Camel', says: 'The camel lives in the desert!' },
  { id: 'hedgehog', name: 'Hedgehog', says: 'The hedgehog is spiky!' },
  { id: 'mouse', name: 'Mouse', says: 'The mouse says squeak!' },
  { id: 'ladybug', name: 'Ladybug', says: 'The ladybug has spots!' },
  { id: 'snake', name: 'Snake', says: 'The snake says hiss!' },
  { id: 'jellyfish', name: 'Jellyfish', says: 'The jellyfish floats in the sea!' },
];

export const STARTER_ANIMALS = 3;

export const ANIMAL_BY_ID = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));

/** Colors taught in Color Feed. Each has foods of that color. */
export const COLORS = {
  red: { name: 'red', main: '#FF5A5F', dark: '#C9343B', light: '#FFD0D2' },
  yellow: { name: 'yellow', main: '#FFD23F', dark: '#D9A400', light: '#FFF1B8' },
  green: { name: 'green', main: '#4CD964', dark: '#23A33F', light: '#C8F4D1' },
  orange: { name: 'orange', main: '#FF9F1C', dark: '#D97A00', light: '#FFDDB0' },
  purple: { name: 'purple', main: '#A66CFF', dark: '#7440D6', light: '#E3D2FF' },
  blue: { name: 'blue', main: '#3D9BFF', dark: '#1D64C9', light: '#C6E1FF' },
};

/** Order in which colors are added as Color Feed gets harder. */
export const COLOR_ORDER = ['red', 'yellow', 'green', 'orange', 'purple', 'blue'];

export const FOODS = [
  { id: 'apple', name: 'apple', plural: 'apples', color: 'red' },
  { id: 'strawberry', name: 'strawberry', plural: 'strawberries', color: 'red' },
  { id: 'cherries', name: 'cherries', plural: 'cherries', color: 'red' },
  { id: 'tomato', name: 'tomato', plural: 'tomatoes', color: 'red' },
  { id: 'banana', name: 'banana', plural: 'bananas', color: 'yellow' },
  { id: 'lemon', name: 'lemon', plural: 'lemons', color: 'yellow' },
  { id: 'corn', name: 'corn', plural: 'corn cobs', color: 'yellow' },
  { id: 'greenapple', name: 'apple', plural: 'apples', color: 'green' },
  { id: 'broccoli', name: 'broccoli', plural: 'broccoli', color: 'green' },
  { id: 'cucumber', name: 'cucumber', plural: 'cucumbers', color: 'green' },
  { id: 'kiwi', name: 'kiwi', plural: 'kiwis', color: 'green' },
  { id: 'orange', name: 'orange', plural: 'oranges', color: 'orange' },
  { id: 'carrot', name: 'carrot', plural: 'carrots', color: 'orange' },
  { id: 'grapes', name: 'grapes', plural: 'grapes', color: 'purple' },
  { id: 'eggplant', name: 'eggplant', plural: 'eggplants', color: 'purple' },
  { id: 'blueberries', name: 'blueberries', plural: 'blueberries', color: 'blue' },
];

/** Things to count. The plural is read in "How many ___?". */
export const COUNTABLES = [
  { id: 'apple', name: 'apple', plural: 'apples' },
  { id: 'banana', name: 'banana', plural: 'bananas' },
  { id: 'strawberry', name: 'strawberry', plural: 'strawberries' },
  { id: 'carrot', name: 'carrot', plural: 'carrots' },
  { id: 'orange', name: 'orange', plural: 'oranges' },
  { id: 'duck', name: 'duck', plural: 'ducks' },
  { id: 'fish', name: 'fish', plural: 'fish' },
  { id: 'bee', name: 'bee', plural: 'bees' },
  { id: 'ladybug', name: 'ladybug', plural: 'ladybugs' },
  { id: 'butterfly', name: 'butterfly', plural: 'butterflies' },
  { id: 'chicken', name: 'chicken', plural: 'chickens' },
  { id: 'snail', name: 'snail', plural: 'snails' },
];

export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Shapes for Shape Puzzle. Paths are drawn by components/ShapeIcon.js. */
export const SHAPES = [
  { id: 'circle', name: 'circle', color: '#FF5A5F' },
  { id: 'square', name: 'square', color: '#3D9BFF' },
  { id: 'triangle', name: 'triangle', color: '#4CD964' },
  { id: 'star', name: 'star', color: '#FFD23F' },
  { id: 'heart', name: 'heart', color: '#FF6FB5' },
  { id: 'rectangle', name: 'rectangle', color: '#FF9F1C' },
  { id: 'oval', name: 'oval', color: '#A66CFF' },
  { id: 'diamond', name: 'diamond', color: '#2ED3C6' },
];

/** Cheerful phrases the voice picks from. */
export const PRAISE = ['Great job!', 'Well done!', 'Super!', 'Yay!', 'You did it!', 'Awesome!', 'Good job!'];
export const TRY_AGAIN = ['Try again!', 'Oops, try again!', 'Almost! Try again!'];
