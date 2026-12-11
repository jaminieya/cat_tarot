import type { Insight } from './reading';
import type { Element, Lang, Rank, Suit } from './types';

const ko = {
  title: '별빛 타로',
  subtitle: '마음을 가라앉히고, 묻고 싶은 것을 떠올려 보세요.',
  questionLabel: '질문',
  questionPlaceholder: '예: 이번 달 나의 연애운은? (비워 둬도 괜찮아요)',
  spreadLabel: '배열 고르기',
  cardsCount: '{n}장',
  reversedToggle: '역방향 카드 포함',
  start: '카드 섞기',
  shuffling: '카드를 섞고 있어요…',
  pick: '「{pos}」 자리에 놓을 카드를 골라 주세요 ({k}/{n})',
  revealing: '카드를 펼치는 중…',
  done: '카드를 누르면 해당 해석으로 이동해요',
  readingTitle: '리딩 결과',
  yourQuestion: '나의 질문',
  overall: '전체 흐름',
  again: '다시 보기',
  langToggle: 'EN',
  upright: '정방향',
  reversed: '역방향',
  footer: '타로는 재미와 자기 성찰을 위한 도구예요.',
};

const en: typeof ko = {
  title: 'Starlight Tarot',
  subtitle: 'Take a breath, and hold your question in mind.',
  questionLabel: 'Question',
  questionPlaceholder: 'e.g. What should I know about love this month? (optional)',
  spreadLabel: 'Choose a spread',
  cardsCount: '{n} cards',
  reversedToggle: 'Include reversed cards',
  start: 'Shuffle the deck',
  shuffling: 'Shuffling the cards…',
  pick: 'Choose a card for “{pos}” ({k}/{n})',
  revealing: 'Revealing your cards…',
  done: 'Tap a card to jump to its meaning',
  readingTitle: 'Your Reading',
  yourQuestion: 'Your question',
  overall: 'Overall',
  again: 'Read again',
  langToggle: '한국어',
  upright: 'Upright',
  reversed: 'Reversed',
  footer: 'Tarot is a tool for fun and self-reflection.',
};

export type UiKey = keyof typeof ko;
const UI: Record<Lang, typeof ko> = { ko, en };

export function t(lang: Lang, key: UiKey, params: Record<string, string | number> = {}): string {
  return UI[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));
}

interface Labels {
  arcana: Record<'major' | 'minor', string>;
  suit: Record<Suit, string>;
  element: Record<Element, string>;
  suitTheme: Record<Suit, string>;
}

export const LABELS: Record<Lang, Labels> = {
  ko: {
    arcana: { major: '메이저 아르카나', minor: '마이너 아르카나' },
    suit: { wands: '완드', cups: '컵', swords: '소드', pentacles: '펜타클' },
    element: { Fire: '불', Water: '물', Air: '공기', Earth: '흙' },
    suitTheme: { wands: '열정 · 일 · 행동', cups: '감정 · 관계 · 사랑', swords: '생각 · 소통 · 갈등', pentacles: '돈 · 일상 · 현실' },
  },
  en: {
    arcana: { major: 'Major Arcana', minor: 'Minor Arcana' },
    suit: { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
    element: { Fire: 'Fire', Water: 'Water', Air: 'Air', Earth: 'Earth' },
    suitTheme: { wands: 'passion, work and action', cups: 'emotions, relationships and love', swords: 'thoughts, communication and conflict', pentacles: 'money, daily life and practical matters' },
  },
};

/** Short corner index for minor cards; the same in both languages. */
export const RANK_SHORT: Record<Rank, string> = {
  ace: 'A', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7',
  eight: '8', nine: '9', ten: '10', page: 'P', knight: 'Kn', queen: 'Q', king: 'K',
};

export function insightText(insight: Insight, lang: Lang): string {
  const ko = lang === 'ko';
  switch (insight.kind) {
    case 'majorHeavy':
      return ko
        ? '메이저 아르카나가 많이 나왔어요. 개인의 선택을 넘어선 큰 흐름, 혹은 인생의 전환점에 서 있을 수 있어요.'
        : 'Many Major Arcana appeared. You may be at a turning point, moved by forces bigger than day-to-day choices.';
    case 'suitDominant': {
      const suit = LABELS[lang].suit[insight.suit];
      const theme = LABELS[lang].suitTheme[insight.suit];
      return ko
        ? `${suit} 카드가 두드러져요. 이번 질문의 핵심 주제는 '${theme}' 쪽이에요.`
        : `${suit} stand out. The heart of this question is ${theme}.`;
    }
    case 'courtHeavy':
      return ko
        ? '코트 카드(페이지 · 나이트 · 퀸 · 킹)가 여러 장 나왔어요. 주변 사람들이 이번 일에 중요한 역할을 할 수 있어요.'
        : 'Several court cards appeared. Other people may play an important role in this.';
    case 'reversedHeavy':
      return ko
        ? '역방향 카드가 많아요. 에너지가 막혀 있거나, 겉보다 마음속에서 일이 진행되고 있을 수 있어요.'
        : 'Many cards are reversed. Energy may be blocked, or things are unfolding inwardly rather than outwardly.';
    case 'allUpright':
      return ko
        ? '모든 카드가 정방향이에요. 흐름이 막힘없이 드러나고 있어요.'
        : 'Every card is upright. The energy is flowing openly.';
  }
}
