import en from '../data/tarot_cards.json';
import ko from '../data/tarot_cards.ko.json';
import type { Card, Lang } from './types';

const decks: Record<Lang, Card[]> = {
  en: en.cards as Card[],
  ko: ko.cards as Card[],
};

const byId: Record<Lang, Map<string, Card>> = {
  en: new Map(decks.en.map((c) => [c.id, c])),
  ko: new Map(decks.ko.map((c) => [c.id, c])),
};

/** The 78 cards. Structural fields (suit, rank, element…) are identical in every language. */
export const CARDS: readonly Card[] = decks.en;

/** The same card with its name, keywords and meaning in `lang`. */
export function localizeCard(id: string, lang: Lang): Card {
  const card = byId[lang].get(id);
  if (!card) throw new Error(`Unknown card id: ${id}`);
  return card;
}
