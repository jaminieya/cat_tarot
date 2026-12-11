import { localizeCard } from './data';
import { LABELS, RANK_SHORT } from './i18n';
import type { DrawnCard, Lang, Suit } from './types';

/** Base card size in px; every on-screen size is this times a GSAP scale. */
export const CARD_W = 120;
export const CARD_H = 200;

type Kind = Suit | 'major';

export const KIND_COLORS: Record<Kind, string> = {
  major: '#7b3fb0',
  wands: '#d4612a',
  cups: '#2f6fb8',
  swords: '#56657f',
  pentacles: '#4f8a3a',
};

const svg = (body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const ICONS: Record<Kind, string> = {
  major: svg('<path d="M32 6 L36 28 L58 32 L36 36 L32 58 L28 36 L6 32 L28 28 Z" fill="currentColor" fill-opacity=".18"/><circle cx="32" cy="32" r="8"/><path d="M14 14l5 5M50 14l-5 5M14 50l5-5M50 50l-5-5"/>'),
  wands: svg('<path d="M24 56 L40 8"/><path d="M36 20c5-3 8-2 10 0c-3 3-6 3-10 0z" fill="currentColor"/><path d="M30 36c-5-2-8-1-10 1c3 2 6 2 10-1z" fill="currentColor"/><path d="M33 27c4 1 6 3 7 6"/>'),
  cups: svg('<path d="M18 12h28v8a14 14 0 0 1-28 0z" fill="currentColor" fill-opacity=".15"/><path d="M32 34v14"/><path d="M22 54h20"/><path d="M26 48h12"/>'),
  swords: svg('<path d="M32 4l4 8v32h-8V12z" fill="currentColor" fill-opacity=".15"/><path d="M20 44h24"/><path d="M32 46v10"/><circle cx="32" cy="59" r="2"/>'),
  pentacles: svg('<circle cx="32" cy="32" r="22" fill="currentColor" fill-opacity=".1"/><path d="M32 13 L43.2 47.4 L13.9 26.1 H50.1 L20.8 47.4 Z"/>'),
};

const BACK_ART = svg(
  '<circle cx="32" cy="32" r="24" stroke-width="1.2"/><circle cx="32" cy="32" r="17" stroke-width="1"/>' +
  '<path d="M32 10 L35 29 L54 32 L35 35 L32 54 L29 35 L10 32 L29 29 Z" fill="currentColor" fill-opacity=".35" stroke-width="1.4"/>' +
  '<path d="M32 2v4M32 58v4M2 32h4M58 32h4" stroke-width="1.2"/>',
);

function roman(n: number): string {
  if (n === 0) return '0';
  const table: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [value, numeral] of table) {
    while (n >= value) {
      out += numeral;
      n -= value;
    }
  }
  return out;
}

export function createCardElement(index: number): HTMLDivElement {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.index = String(index);
  card.tabIndex = -1;
  card.setAttribute('role', 'button');
  card.innerHTML = `
    <div class="card-hover"><div class="card-inner">
      <div class="face back">${BACK_ART}</div>
      <div class="face front"></div>
    </div></div>
    <span class="badge-num" hidden></span>`;
  return card;
}

/** Fills in the card's face. Done only once the card is picked, so the face isn't decided visually before then. */
export function renderFront(cardEl: HTMLElement, drawn: DrawnCard, lang: Lang): void {
  const { card, reversed } = drawn;
  const text = localizeCard(card.id, lang);
  const kind: Kind = card.suit ?? 'major';
  cardEl.style.setProperty('--kind', KIND_COLORS[kind]);

  const front = cardEl.querySelector<HTMLElement>('.front')!;
  front.innerHTML = `
    <div class="front-content${reversed ? ' is-reversed' : ''}">
      <div class="corner"></div>
      <div class="art">${ICONS[kind]}</div>
      <div class="name"></div>
      <div class="sub"></div>
    </div>`;
  front.querySelector('.corner')!.textContent = card.rank ? RANK_SHORT[card.rank] : roman(card.number);
  front.querySelector('.name')!.textContent = text.name;
  front.querySelector('.sub')!.textContent =
    card.arcana === 'major' ? LABELS[lang].arcana.major : LABELS[lang].element[card.element];
}
