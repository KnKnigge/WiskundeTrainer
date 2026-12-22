/**
 * "Bags" for an even spread: all items come by once, in random order, before
 * the bag is filled again. One set of bags per random generator (every
 * practice session has its own), so sessions do not influence each other.
 */
import type { Rng } from './random';

const bags = new WeakMap<Rng, Map<string, unknown[]>>();

export function draw<T>(rng: Rng, key: string, items: readonly T[]): T {
  let perRng = bags.get(rng);
  if (!perRng) bags.set(rng, (perRng = new Map()));
  let bag = perRng.get(key) as T[] | undefined;
  if (!bag || bag.length === 0) {
    bag = [...items];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    perRng.set(key, bag);
  }
  return bag.pop() as T;
}
