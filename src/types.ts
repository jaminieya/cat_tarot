export type Lang = 'ko' | 'en';
export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type Orientation = 'upright' | 'reversed';
export type Rank =
  | 'ace' | 'two' | 'three' | 'four' | 'five' | 'six' | 'seven'
  | 'eight' | 'nine' | 'ten' | 'page' | 'knight' | 'queen' | 'king';
export type Element = 'Fire' | 'Water' | 'Air' | 'Earth';

export interface Card {
  id: string;
  name: string;
  arcana: 'major' | 'minor';
  suit: Suit | null;
  number: number;
  rank: Rank | null;
  element: Element;
  astrology: string | null;
  image: string;
  keywords: Record<Orientation, string[]>;
  meaning: Record<Orientation, string>;
}

export interface DrawnCard {
  card: Card;
  reversed: boolean;
}

export type Localized = Record<Lang, string>;
