// Small helpers for picking random content. The games do not need fixed seeds: every round
// is new, and any round can be solved.

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** `count` different items from `list` (fewer if the list is shorter). */
export function sample(list, count) {
  return shuffle(list).slice(0, count);
}

/** Picks an item, avoiding `avoid` when another choice exists (no same item twice in a row). */
export function pickNot(list, avoid) {
  const others = list.filter((item) => item !== avoid);
  return pick(others.length ? others : list);
}
