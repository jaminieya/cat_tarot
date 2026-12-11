import { describe, expect, it } from 'vitest';
import { CARDS } from './data';
import { cryptoRandomInt, seededRandomInt, shuffle, shuffleDeck } from './deck';
import { summarize } from './reading';
import type { DrawnCard } from './types';

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const result = shuffle(CARDS);
    expect(result).toHaveLength(78);
    expect(new Set(result.map((c) => c.id)).size).toBe(78);
  });

  it('does not modify the input', () => {
    const input = [1, 2, 3, 4];
    shuffle(input);
    expect(input).toEqual([1, 2, 3, 4]);
  });

  it('is reproducible with the same seed', () => {
    expect(shuffle(CARDS, seededRandomInt(42))).toEqual(shuffle(CARDS, seededRandomInt(42)));
  });

  it('produces every order of three items about equally often', () => {
    const rng = seededRandomInt(7);
    const counts = new Map<string, number>();
    const runs = 60_000;
    for (let i = 0; i < runs; i++) {
      const key = shuffle(['a', 'b', 'c'], rng).join('');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    for (const count of counts.values()) {
      expect(Math.abs(count - runs / 6)).toBeLessThan(runs / 6 * 0.05);
    }
  });
});

describe('cryptoRandomInt', () => {
  it('stays in range and covers every value', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = cryptoRandomInt(5);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(5);
      seen.add(v);
    }
    expect(seen.size).toBe(5);
  });

  it('rejects invalid bounds', () => {
    expect(() => cryptoRandomInt(0)).toThrow(RangeError);
    expect(() => cryptoRandomInt(1.5)).toThrow(RangeError);
  });
});

describe('shuffleDeck', () => {
  it('never reverses cards when reversals are off', () => {
    expect(shuffleDeck(CARDS, { allowReversed: false }).some((d) => d.reversed)).toBe(false);
  });

  it('reverses roughly half the cards when on', () => {
    const reversed = shuffleDeck(CARDS, { randomInt: seededRandomInt(1) }).filter((d) => d.reversed).length;
    expect(reversed).toBeGreaterThan(20);
    expect(reversed).toBeLessThan(58);
  });
});

describe('summarize', () => {
  const draw = (ids: string[], reversed = false): DrawnCard[] =>
    ids.map((id) => ({ card: CARDS.find((c) => c.id === id)!, reversed }));

  it('says nothing for fewer than three cards', () => {
    expect(summarize(draw(['major_00']))).toEqual([]);
  });

  it('spots many Major Arcana and all-upright cards', () => {
    expect(summarize(draw(['major_00', 'major_01', 'cups_02']))).toEqual([
      { kind: 'majorHeavy' },
      { kind: 'allUpright' },
    ]);
  });

  it('spots a dominant suit, court cards and many reversals', () => {
    expect(summarize(draw(['cups_11', 'cups_13', 'swords_03'], true))).toEqual([
      { kind: 'suitDominant', suit: 'cups' },
      { kind: 'courtHeavy' },
      { kind: 'reversedHeavy' },
    ]);
  });

  it('does not call a tie a dominant suit', () => {
    const kinds = summarize(draw(['cups_02', 'cups_03', 'swords_02', 'swords_03'])).map((i) => i.kind);
    expect(kinds).not.toContain('suitDominant');
  });
});
