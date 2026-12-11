import type { Card, DrawnCard } from './types';

/** Returns a uniformly random integer in [0, maxExclusive). */
export type RandomInt = (maxExclusive: number) => number;

const UINT32_RANGE = 2 ** 32;

/** Unpredictable random integer from the browser's crypto RNG, without modulo bias. */
export function cryptoRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > UINT32_RANGE) {
    throw new RangeError(`maxExclusive must be an integer in 1..2^32, got ${maxExclusive}`);
  }
  // Reject values in the incomplete last block so every result is equally likely.
  const limit = UINT32_RANGE - (UINT32_RANGE % maxExclusive);
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % maxExclusive;
}

/** Reproducible random integers (mulberry32), for tests and replaying a reading. */
export function seededRandomInt(seed: number): RandomInt {
  let a = seed >>> 0;
  return (maxExclusive) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const unit = ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE;
    return Math.floor(unit * maxExclusive);
  };
}

/** Fisher–Yates (Durstenfeld) shuffle. Returns a new array; every order is equally likely. */
export function shuffle<T>(items: readonly T[], randomInt: RandomInt = cryptoRandomInt): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1); // 0..i inclusive — using 0..i-1 would be Sattolo's algorithm
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface ShuffleOptions {
  allowReversed?: boolean;
  randomInt?: RandomInt;
}

/** Shuffles the deck and decides each card's orientation, like turning cards while shuffling. */
export function shuffleDeck(
  cards: readonly Card[],
  { allowReversed = true, randomInt = cryptoRandomInt }: ShuffleOptions = {},
): DrawnCard[] {
  return shuffle(cards, randomInt).map((card) => ({
    card,
    reversed: allowReversed && randomInt(2) === 1,
  }));
}
