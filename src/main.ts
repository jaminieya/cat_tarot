import { gsap } from 'gsap';
import './style.css';
import { CARD_H, CARD_W, KIND_COLORS, createCardElement, renderFront } from './cardView';
import { CARDS, localizeCard } from './data';
import { shuffleDeck } from './deck';
import { LABELS, insightText, t, type UiKey } from './i18n';
import { summarize } from './reading';
import { SPREADS, type Spread } from './spreads';
import { startStarfield } from './starfield';
import type { DrawnCard, Lang } from './types';

type Phase = 'intro' | 'shuffling' | 'picking' | 'revealing' | 'done';

interface Pose {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const introEl = $('#intro');
const tableEl = $('#table');
const readingEl = $('#reading');
const stage = $('#stage');
const statusEl = $('#status');
const langBtn = $<HTMLButtonElement>('#lang-btn');
const form = $<HTMLFormElement>('#intro-form');
const questionInput = $<HTMLInputElement>('#question');
const reversedInput = $<HTMLInputElement>('#allow-reversed');
const spreadOptions = $('#spread-options');

const LANG_KEY = 'tarot.lang';

function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'ko' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  return navigator.language.startsWith('ko') ? 'ko' : 'en';
}

const state = {
  lang: loadLang(),
  spread: SPREADS[1] as Spread,
  question: '',
  deck: [] as DrawnCard[],
  picked: [] as number[], // deck indices, in the order they were picked
  phase: 'intro' as Phase,
};

let cardEls: HTMLDivElement[] = [];
let slotEls: HTMLDivElement[] = [];

if (matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(3);

// ---------- layout ----------

function stageSize() {
  return { w: stage.clientWidth, h: stage.clientHeight };
}

/** The 78 cards in an arc along the bottom of the stage. `top` is where the free space above it ends. */
function fanLayout(): { poses: Pose[]; top: number } {
  const { w, h } = stageSize();
  const n = cardEls.length;
  const scale = Math.max(0.36, Math.min(0.62, (h * 0.28) / CARD_H, w / 1400 + 0.2));
  const cw = CARD_W * scale;
  const ch = CARD_H * scale;
  const half = (25 * Math.PI) / 180;
  const chord = Math.min(w - cw - 24, 1100);
  const radius = chord / (2 * Math.sin(half));
  const sag = radius * (1 - Math.cos(half));
  const baseY = h - ch / 2 - 14 - sag;

  const poses = cardEls.map((_, i) => {
    const a = -half + (2 * half * i) / (n - 1);
    return {
      x: w / 2 + radius * Math.sin(a),
      y: baseY + radius * (1 - Math.cos(a)),
      rotation: (a * 180) / Math.PI,
      scale,
    };
  });
  return { poses, top: baseY - ch * 0.72 };
}

/** Fits the spread's positions into `area`, as large as possible. */
function slotLayout(area: Area, spread: Spread): Pose[] {
  const boxes = spread.positions.map((p) => {
    const sideways = Math.abs((p.rotate ?? 0) % 180) === 90;
    return {
      cx: p.x * CARD_W,
      cy: p.y * CARD_H,
      hw: (sideways ? CARD_H : CARD_W) / 2,
      hh: (sideways ? CARD_W : CARD_H) / 2,
    };
  });
  const minX = Math.min(...boxes.map((b) => b.cx - b.hw));
  const maxX = Math.max(...boxes.map((b) => b.cx + b.hw));
  const minY = Math.min(...boxes.map((b) => b.cy - b.hh));
  const maxY = Math.max(...boxes.map((b) => b.cy + b.hh));
  const scale = Math.min((area.w * 0.92) / (maxX - minX), (area.h * 0.9) / (maxY - minY), 1.15);
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  return boxes.map((b, i) => ({
    x: area.x + area.w / 2 + (b.cx - midX) * scale,
    y: area.y + area.h / 2 + (b.cy - midY) * scale,
    rotation: spread.positions[i].rotate ?? 0,
    scale,
  }));
}

function pickingSlots(fanTop: number): Pose[] {
  const { w } = stageSize();
  return slotLayout({ x: 0, y: 8, w, h: Math.max(fanTop - 8, 120) }, state.spread);
}

function finalSlots(): Pose[] {
  const { w, h } = stageSize();
  return slotLayout({ x: 0, y: 0, w, h }, state.spread);
}

const poseVars = (poses: Pose[]) => ({
  x: (i: number) => poses[i].x,
  y: (i: number) => poses[i].y,
  rotation: (i: number) => poses[i].rotation,
  scale: (i: number) => poses[i].scale,
});

function relayout() {
  if (state.phase === 'picking') {
    const fan = fanLayout();
    const slots = pickingSlots(fan.top);
    cardEls.forEach((el, i) => {
      const k = state.picked.indexOf(i);
      gsap.set(el, k === -1 ? fan.poses[i] : slots[k]);
    });
    gsap.set(slotEls, poseVars(slots));
  } else if (state.phase === 'done') {
    const slots = finalSlots();
    gsap.set(state.picked.map((i) => cardEls[i]), poseVars(slots));
    gsap.set(slotEls, poseVars(slots));
  }
}

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(relayout, 120);
});

// ---------- text ----------

function setStatus() {
  const lang = state.lang;
  const n = state.spread.positions.length;
  const k = state.picked.length;
  const messages: Partial<Record<Phase, string>> = {
    shuffling: t(lang, 'shuffling'),
    picking: k < n ? t(lang, 'pick', { pos: state.spread.positions[k]?.label[lang], k: k + 1, n }) : '',
    revealing: t(lang, 'revealing'),
    done: t(lang, 'done'),
  };
  statusEl.textContent = messages[state.phase] ?? '';
}

function renderSpreadOptions() {
  spreadOptions.replaceChildren(
    ...SPREADS.map((spread) => {
      const option = document.createElement('label');
      option.className = 'spread-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'spread';
      input.value = spread.id;
      input.checked = spread.id === state.spread.id;
      option.append(
        input,
        el('span', 'spread-name', spread.name[state.lang]),
        el('span', 'spread-count', t(state.lang, 'cardsCount', { n: spread.positions.length })),
        el('span', 'spread-desc', spread.description[state.lang]),
      );
      return option;
    }),
  );
}

spreadOptions.addEventListener('change', (e) => {
  const id = (e.target as HTMLInputElement).value;
  state.spread = SPREADS.find((s) => s.id === id) ?? state.spread;
});

function renderSlotLabels() {
  slotEls.forEach((slot, k) => {
    slot.querySelector('.slot-label')!.textContent = state.spread.positions[k].label[state.lang];
  });
}

function applyLang() {
  const lang = state.lang;
  document.documentElement.lang = lang;
  document.title = t(lang, 'title');
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
    node.textContent = t(lang, node.dataset.i18n as UiKey);
  });
  document.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]').forEach((node) => {
    node.placeholder = t(lang, node.dataset.i18nPlaceholder as UiKey);
  });
  langBtn.textContent = t(lang, 'langToggle');
  renderSpreadOptions();
  renderSlotLabels();
  state.picked.forEach((i) => renderFront(cardEls[i], state.deck[i], lang));
  setStatus();
  if (state.phase === 'done') renderReading();
}

langBtn.addEventListener('click', () => {
  state.lang = state.lang === 'ko' ? 'en' : 'ko';
  try {
    localStorage.setItem(LANG_KEY, state.lang);
  } catch {
    /* storage unavailable */
  }
  applyLang();
});

function el(tag: string, className: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ---------- flow ----------

function buildStage() {
  stage.replaceChildren();
  stage.style.setProperty('--glow', '0');
  slotEls = state.spread.positions.map((position, k) => {
    const slot = el('div', position.rotate ? 'slot is-sideways' : 'slot') as HTMLDivElement;
    slot.append(el('span', 'slot-num', String(k + 1)), el('span', 'slot-label'));
    return slot;
  });
  cardEls = state.deck.map((_, i) => createCardElement(i));
  stage.append(...slotEls, ...cardEls);
  gsap.set([...slotEls, ...cardEls], { xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });
  gsap.set(slotEls, { opacity: 0 });
  renderSlotLabels();
}

async function startReading() {
  state.phase = 'shuffling';
  state.question = questionInput.value.trim();
  state.deck = shuffleDeck(CARDS, { allowReversed: reversedInput.checked });
  state.picked = [];

  await gsap.to(introEl, { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in' });
  introEl.hidden = true;
  readingEl.hidden = true;
  tableEl.hidden = false;
  buildStage();
  setStatus();
  await playShuffle();

  state.phase = 'picking';
  setStatus();
  stage.classList.add('is-picking');
  cardEls.forEach((c) => (c.tabIndex = 0));
}

function playShuffle(): gsap.core.Timeline {
  const { w, h } = stageSize();
  const cx = w / 2;
  const cy = h * 0.42;
  const scale = Math.min(0.8, (h * 0.42) / CARD_H);
  const spread = CARD_W * scale * 0.62;
  const left = cardEls.filter((_, i) => i % 2 === 0);
  const right = cardEls.filter((_, i) => i % 2 === 1);
  const jitter = (amount: number) => () => gsap.utils.random(-amount, amount);

  cardEls.forEach((c, i) => (c.style.zIndex = String(i)));
  gsap.set(cardEls, { x: cx, y: (i: number) => cy - i * 0.3 - 60, rotation: jitter(3), scale, opacity: 0 });

  const tl = gsap.timeline();
  tl.to(cardEls, { opacity: 1, y: (i: number) => cy - i * 0.3, duration: 0.5, stagger: 0.004, ease: 'power2.out' });

  // Riffle: split into two halves, then fall back together in random order.
  for (let round = 0; round < 3; round++) {
    tl.to(left, { x: cx - spread, rotation: -7, duration: 0.3, ease: 'power2.out', stagger: 0.0015 }, '+=0.1')
      .to(right, { x: cx + spread, rotation: 7, duration: 0.3, ease: 'power2.out', stagger: 0.0015 }, '<')
      .to(cardEls, {
        x: () => cx + gsap.utils.random(-2, 2),
        rotation: jitter(2.5),
        duration: 0.28,
        ease: 'power2.in',
        stagger: { each: 0.003, from: 'random' },
      });
  }

  tl.to(stage, { '--glow': 1, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' });

  const fan = fanLayout();
  tl.to(cardEls, { ...poseVars(fan.poses), duration: 0.8, ease: 'power3.out', stagger: 0.008 });
  tl.to(slotEls, { ...poseVars(pickingSlots(fan.top)), duration: 0 }, '<');
  tl.to(slotEls, { opacity: 1, duration: 0.4, stagger: 0.06 }, '-=0.3');
  return tl;
}

function pickCard(index: number) {
  const n = state.spread.positions.length;
  if (state.picked.includes(index) || state.picked.length >= n) return;

  const k = state.picked.length;
  state.picked.push(index);
  const cardEl = cardEls[index];
  cardEl.classList.add('is-picked');
  cardEl.tabIndex = -1;
  cardEl.style.zIndex = String(200 + k);
  renderFront(cardEl, state.deck[index], state.lang);

  const slot = pickingSlots(fanLayout().top)[k];
  gsap.to(cardEl, { ...slot, duration: 0.75, ease: 'power3.inOut' });
  gsap.to(slotEls[k], { opacity: 0.25, duration: 0.5, delay: 0.5 });

  setStatus();
  if (state.picked.length === n) {
    state.phase = 'revealing';
    stage.classList.remove('is-picking');
    cardEls.forEach((c) => (c.tabIndex = -1));
    gsap.delayedCall(0.9, reveal);
  }
}

function sparkle(cx: number, cy: number, color: string) {
  for (let i = 0; i < 22; i++) {
    const spark = el('span', 'spark');
    spark.style.background = i % 3 === 0 ? '#ffe9a8' : color;
    stage.append(spark);
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    gsap.fromTo(
      spark,
      { x: cx, y: cy, xPercent: -50, yPercent: -50, scale: 1.4, opacity: 1 },
      {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        scale: 0,
        opacity: 0,
        duration: 0.7 + Math.random() * 0.6,
        ease: 'power2.out',
        onComplete: () => spark.remove(),
      },
    );
  }
}

async function reveal() {
  setStatus();
  const { h } = stageSize();
  const picked = state.picked.map((i) => cardEls[i]);
  const rest = cardEls.filter((_, i) => !state.picked.includes(i));
  const slots = finalSlots();

  const tl = gsap.timeline();
  tl.to(rest, { y: `+=${h * 0.6}`, opacity: 0, duration: 0.6, ease: 'power2.in', stagger: { each: 0.004, from: 'center' } });
  tl.to(picked, { ...poseVars(slots), duration: 0.8, ease: 'power3.inOut' }, '-=0.25');
  tl.to(slotEls, { ...poseVars(slots), duration: 0.8, ease: 'power3.inOut' }, '<');

  picked.forEach((cardEl, k) => {
    const inner = cardEl.querySelector('.card-inner')!;
    const color = KIND_COLORS[state.deck[state.picked[k]].card.suit ?? 'major'];
    tl.to(cardEl, { scale: slots[k].scale * 1.1, duration: 0.3, ease: 'power2.out' }, k === 0 ? '+=0.35' : '+=0.15')
      .to(inner, { rotationY: 180, duration: 0.85, ease: 'back.out(1.5)' }, '<0.1')
      .call(
        () => {
          cardEl.classList.add('is-revealed');
          sparkle(gsap.getProperty(cardEl, 'x') as number, gsap.getProperty(cardEl, 'y') as number, color);
        },
        undefined,
        '<0.3',
      )
      .to(cardEl, { scale: slots[k].scale, duration: 0.4, ease: 'power2.inOut' }, '-=0.25');
  });

  await tl;
  rest.forEach((c) => (c.hidden = true));
  picked.forEach((cardEl, k) => {
    const badge = cardEl.querySelector<HTMLElement>('.badge-num')!;
    badge.textContent = String(k + 1);
    badge.hidden = false;
    cardEl.tabIndex = 0;
  });
  gsap.from(picked.map((c) => c.querySelector('.badge-num')), { scale: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(2)' });

  state.phase = 'done';
  setStatus();
  renderReading();
  readingEl.hidden = false;
  gsap.from(readingEl.children, { opacity: 0, y: 24, duration: 0.6, stagger: 0.08, ease: 'power2.out' });
}

function renderReading() {
  const lang = state.lang;
  const drawn = state.picked.map((i) => state.deck[i]);
  const nodes: HTMLElement[] = [el('h2', 'reading-title', t(lang, 'readingTitle'))];

  if (state.question) {
    const q = el('div', 'question');
    q.append(el('span', 'question-label', t(lang, 'yourQuestion')), el('p', 'question-text', `“${state.question}”`));
    nodes.push(q);
  }

  const insights = summarize(drawn);
  if (insights.length) {
    const box = el('div', 'insights');
    const list = el('ul', 'insight-list');
    list.append(...insights.map((insight) => el('li', '', insightText(insight, lang))));
    box.append(el('h3', 'insights-title', t(lang, 'overall')), list);
    nodes.push(box);
  }

  const entries = el('ol', 'entries');
  drawn.forEach((d, k) => {
    const card = localizeCard(d.card.id, lang);
    const orientation = d.reversed ? 'reversed' : 'upright';
    const position = state.spread.positions[k];

    const entry = el('li', 'entry');
    entry.dataset.pos = String(k);
    entry.style.setProperty('--kind', KIND_COLORS[d.card.suit ?? 'major']);

    const head = el('div', 'entry-head');
    const pos = el('div', 'entry-pos');
    pos.append(el('span', 'pos-label', position.label[lang]), el('span', 'pos-hint', position.hint[lang]));
    head.append(el('span', 'entry-num', String(k + 1)), pos);

    const title = el('div', 'entry-card');
    title.append(
      el('strong', 'card-name', card.name),
      el('span', `orientation is-${orientation}`, t(lang, orientation)),
      el('span', 'card-meta', d.card.suit ? LABELS[lang].suit[d.card.suit] : LABELS[lang].arcana.major),
    );

    const chips = el('div', 'chips');
    chips.append(...card.keywords[orientation].map((kw) => el('span', 'chip', kw)));

    entry.append(head, title, chips, el('p', 'meaning', card.meaning[orientation]));
    entry.addEventListener('mouseenter', () => cardEls[state.picked[k]]?.classList.add('is-highlight'));
    entry.addEventListener('mouseleave', () => cardEls[state.picked[k]]?.classList.remove('is-highlight'));
    entries.append(entry);
  });
  nodes.push(entries);

  const again = el('button', 'primary-btn again-btn', t(lang, 'again')) as HTMLButtonElement;
  again.type = 'button';
  again.addEventListener('click', resetToIntro);
  nodes.push(again);

  readingEl.replaceChildren(...nodes);
}

function focusEntry(index: number) {
  const k = state.picked.indexOf(index);
  const entry = readingEl.querySelector<HTMLElement>(`[data-pos="${k}"]`);
  if (!entry) return;
  entry.scrollIntoView({ behavior: 'smooth', block: 'center' });
  gsap.fromTo(entry, { boxShadow: '0 0 0 2px rgba(230,198,117,1), 0 0 32px rgba(230,198,117,.6)' }, { boxShadow: '0 0 0 0px rgba(230,198,117,0), 0 0 0px rgba(230,198,117,0)', duration: 1.6, delay: 0.3 });
}

async function resetToIntro() {
  state.phase = 'intro';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  await gsap.to([tableEl, readingEl], { opacity: 0, duration: 0.4 });
  tableEl.hidden = true;
  readingEl.hidden = true;
  gsap.set([tableEl, readingEl], { opacity: 1 });
  stage.replaceChildren();
  cardEls = [];
  slotEls = [];
  state.picked = [];
  introEl.hidden = false;
  gsap.fromTo(introEl, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
}

// ---------- input ----------

function cardFromEvent(e: Event): number | null {
  const cardEl = (e.target as HTMLElement).closest<HTMLElement>('.card');
  return cardEl ? Number(cardEl.dataset.index) : null;
}

function activate(index: number) {
  if (state.phase === 'picking') pickCard(index);
  else if (state.phase === 'done') focusEntry(index);
}

stage.addEventListener('click', (e) => {
  const index = cardFromEvent(e);
  if (index !== null) activate(index);
});

stage.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const index = cardFromEvent(e);
  if (index === null) return;
  e.preventDefault();
  activate(index);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.phase === 'intro') void startReading();
});

startStarfield($<HTMLCanvasElement>('#stars'));
applyLang();
gsap.from(introEl.children, { opacity: 0, y: 16, duration: 0.7, stagger: 0.08, ease: 'power2.out' });
