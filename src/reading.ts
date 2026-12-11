import type { DrawnCard, Suit } from './types';

/** An overall pattern across the drawn cards, beyond each card's own meaning. */
export type Insight =
  | { kind: 'majorHeavy' }
  | { kind: 'suitDominant'; suit: Suit }
  | { kind: 'reversedHeavy' }
  | { kind: 'allUpright' }
  | { kind: 'courtHeavy' };

const SUITS: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];
const COURTS = new Set(['page', 'knight', 'queen', 'king']);

/** Reads patterns in a spread of three or more cards. */
export function summarize(drawn: readonly DrawnCard[]): Insight[] {
  const n = drawn.length;
  if (n < 3) return [];
  const insights: Insight[] = [];

  const majors = drawn.filter((d) => d.card.arcana === 'major').length;
  if (majors / n >= 0.5) insights.push({ kind: 'majorHeavy' });

  const counts = SUITS.map((suit) => ({ suit, count: drawn.filter((d) => d.card.suit === suit).length }));
  counts.sort((a, b) => b.count - a.count);
  const [top, second] = counts;
  if (top.count >= Math.max(2, Math.ceil(n * 0.3)) && top.count > second.count) {
    insights.push({ kind: 'suitDominant', suit: top.suit });
  }

  const courts = drawn.filter((d) => d.card.rank !== null && COURTS.has(d.card.rank)).length;
  if (courts >= 2) insights.push({ kind: 'courtHeavy' });

  const reversed = drawn.filter((d) => d.reversed).length;
  if (reversed / n > 0.5) insights.push({ kind: 'reversedHeavy' });
  else if (reversed === 0) insights.push({ kind: 'allUpright' });

  return insights;
}
