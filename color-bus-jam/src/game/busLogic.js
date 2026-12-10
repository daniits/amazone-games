import { BUS_CAPACITY } from '../constants/gameConfig';

/** Seats on a bus (normal buses have BUS_CAPACITY, Big Buses more). */
export const capacityOf = (bus) => (bus && bus.capacity) || BUS_CAPACITY;

/**
 * Picks the active bus a passenger of `color` should board.
 * Prefers the matching bus that is closest to full, so buses leave as early as possible.
 * Returns the slot index, or -1 if no matching bus has a free seat.
 */
export function findBusSlotFor(buses, color) {
  let best = -1;
  for (let i = 0; i < buses.length; i += 1) {
    const bus = buses[i];
    if (bus && bus.color === color && bus.passengers.length < capacityOf(bus)) {
      if (best === -1 || capacityOf(bus) - bus.passengers.length < capacityOf(buses[best]) - buses[best].passengers.length) best = i;
    }
  }
  return best;
}

/**
 * Resolves everything that happens automatically after a passenger is placed:
 *   1. full buses drive away,
 *   2. the next buses from the queue pull into empty slots,
 *   3. waiting passengers in the holding dock board any matching bus,
 * repeated until nothing changes.
 *
 * Queue entries are { color, capacity }.
 * `s` is a mutable draft state. When `steps` is an array, an animation step (with a snapshot of
 * the state after that step) is pushed for each phase, using `snapshot(s)`.
 * When `steps` is null the function runs silently (used by the level generator's solver).
 */
export function settleBuses(s, steps, snapshot) {
  let changed = true;
  while (changed) {
    changed = false;

    const departed = [];
    for (let i = 0; i < s.buses.length; i += 1) {
      const bus = s.buses[i];
      if (bus && bus.passengers.length >= capacityOf(bus)) {
        s.buses[i] = null;
        s.busesDone += 1;
        departed.push(i);
      }
    }
    if (departed.length && steps) steps.push({ type: 'depart', slots: departed, state: snapshot(s) });

    const arrived = [];
    for (let i = 0; i < s.buses.length; i += 1) {
      if (!s.buses[i] && s.queue.length) {
        const next = s.queue.shift();
        s.buses[i] = { id: `bus${s.nextBusId}`, color: next.color, capacity: next.capacity, passengers: [] };
        s.nextBusId += 1;
        arrived.push(i);
      }
    }
    if (arrived.length && steps) steps.push({ type: 'arrive', slots: arrived, state: snapshot(s) });

    const moves = [];
    for (let d = 0; d < s.dock.length; d += 1) {
      const p = s.dock[d];
      if (!p) continue;
      const slot = findBusSlotFor(s.buses, p.color);
      if (slot !== -1) {
        const seat = s.buses[slot].passengers.length;
        s.buses[slot].passengers.push(p);
        s.dock[d] = null;
        moves.push({ passenger: p, from: { kind: 'dock', index: d }, to: { kind: 'bus', slot, seat, capacity: capacityOf(s.buses[slot]) } });
      }
    }
    if (moves.length) {
      if (steps) steps.push({ type: 'moves', moves, state: snapshot(s) });
      changed = true;
    }
  }
}
