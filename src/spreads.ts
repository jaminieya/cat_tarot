import type { Localized } from './types';

export interface SpreadPosition {
  /** Center, in card widths from the layout origin. */
  x: number;
  /** Center, in card heights from the layout origin. */
  y: number;
  /** Degrees; 90 lays the card sideways (Celtic Cross "crossing" card). */
  rotate?: number;
  label: Localized;
  hint: Localized;
}

export interface Spread {
  id: string;
  name: Localized;
  description: Localized;
  positions: SpreadPosition[];
}

export const SPREADS: Spread[] = [
  {
    id: 'one',
    name: { ko: '한 장 리딩', en: 'One Card' },
    description: { ko: '오늘의 메시지나 간단한 질문에', en: 'A message for today or a simple question' },
    positions: [
      { x: 0, y: 0, label: { ko: '메시지', en: 'Message' }, hint: { ko: '지금 당신에게 필요한 메시지', en: 'What you need to hear right now' } },
    ],
  },
  {
    id: 'three',
    name: { ko: '세 장 리딩', en: 'Three Cards' },
    description: { ko: '과거 · 현재 · 미래의 흐름', en: 'Past, present and future' },
    positions: [
      { x: -1.2, y: 0, label: { ko: '과거', en: 'Past' }, hint: { ko: '지금 상황에 영향을 준 과거', en: 'What shaped the situation' } },
      { x: 0, y: 0, label: { ko: '현재', en: 'Present' }, hint: { ko: '지금 놓여 있는 상황', en: 'Where you stand now' } },
      { x: 1.2, y: 0, label: { ko: '미래', en: 'Future' }, hint: { ko: '이대로 간다면 펼쳐질 흐름', en: 'Where things are heading' } },
    ],
  },
  {
    id: 'celtic',
    name: { ko: '켈틱 크로스', en: 'Celtic Cross' },
    description: { ko: '10장으로 보는 깊고 자세한 리딩', en: 'A deep, detailed ten-card reading' },
    positions: [
      { x: 0, y: 0, label: { ko: '현재', en: 'Present' }, hint: { ko: '지금 상황의 핵심', en: 'The heart of the matter' } },
      { x: 0, y: 0, rotate: 90, label: { ko: '장애물', en: 'Challenge' }, hint: { ko: '앞을 가로막는 것', en: 'What crosses your path' } },
      { x: -1.55, y: 0, label: { ko: '과거', en: 'Past' }, hint: { ko: '지금에 이르게 한 일들', en: 'What led here' } },
      { x: 1.55, y: 0, label: { ko: '가까운 미래', en: 'Near Future' }, hint: { ko: '곧 다가올 일', en: 'What is coming soon' } },
      { x: 0, y: -1.08, label: { ko: '의식', en: 'Conscious' }, hint: { ko: '바라는 것, 목표', en: 'Your goals and what you see' } },
      { x: 0, y: 1.08, label: { ko: '무의식', en: 'Subconscious' }, hint: { ko: '마음 깊은 곳의 동기', en: 'Hidden feelings and motives' } },
      { x: 3.3, y: 1.62, label: { ko: '나의 태도', en: 'Your Approach' }, hint: { ko: '내가 이 일을 대하는 방식', en: 'How you are handling this' } },
      { x: 3.3, y: 0.54, label: { ko: '주변 환경', en: 'Surroundings' }, hint: { ko: '다른 사람과 환경의 영향', en: 'People and circumstances around you' } },
      { x: 3.3, y: -0.54, label: { ko: '희망과 두려움', en: 'Hopes & Fears' }, hint: { ko: '바라면서도 두려워하는 것', en: 'What you hope for, or fear' } },
      { x: 3.3, y: -1.62, label: { ko: '결과', en: 'Outcome' }, hint: { ko: '지금 흐름대로 간다면', en: 'Where this is heading' } },
    ],
  },
];
