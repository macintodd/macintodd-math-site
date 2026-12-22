// Family Game Room: Memory Match (turn cards over, find pairs). Pure logic, tested by scripts/test-family-game-room.mjs.

// ---------- Card sets ----------
/** One side of a card. emoji: a picture; anim: how it moves; shape/color: a drawn shape; text: a letter or number; dots: a dot count. */
export type Face = {emoji?: string; anim?: string; shape?: string; color?: string; text?: string; dots?: number; label: string}
export type CardSet = {id: string; name: string; icon: string; pairs: [Face, Face][]}

const same = (f: Face): [Face, Face] => [f, f]
const animals = ['🐶 dog', '🐱 cat', '🐮 cow', '🐷 pig', '🐸 frog', '🐵 monkey', '🦁 lion', '🐯 tiger', '🐻 bear', '🐼 panda', '🐰 bunny', '🦊 fox',
  '🐘 elephant', '🦒 giraffe', '🦓 zebra', '🐧 penguin', '🐢 turtle', '🐙 octopus', '🦋 butterfly', '🐝 bee', '🐞 ladybug', '🦉 owl', '🐴 horse', '🐳 whale']
  .map(s => {const [emoji, label] = s.split(' '); return same({emoji, label})})
// Funny moving pictures: each picture has its own little dance (animations are in game-room.css).
const moving: [Face, Face][] = [
  ['🌍', 'spin', 'spinning globe'], ['🦆', 'dance', 'dancing duck'], ['🦛', 'jog', 'jogging hippo'], ['🐸', 'hop', 'hopping frog'],
  ['🐙', 'sway', 'waving octopus'], ['🐝', 'buzz', 'buzzing bee'], ['⭐', 'twinkle', 'twinkling star'], ['🎈', 'float', 'floating balloon'],
  ['🐟', 'swim', 'swimming fish'], ['🦀', 'scuttle', 'walking crab'], ['🐧', 'waddle', 'waddling penguin'], ['❤️', 'beat', 'beating heart'],
].map(([emoji, anim, label]) => same({emoji, anim, label}))
  .concat([
    ['triangles', 'interlocking triangles'], ['circle', 'growing circle'], ['rects', 'flickering rectangles'],
    ['square', 'spinning square'], ['rings', 'rippling rings'], ['pinwheel', 'pinwheel'],
  ].map(([shape, label]) => same({shape, anim: shape, label})))
const colors: [string, string][] = [['red', '#d7263d'], ['blue', '#2f6fc0'], ['yellow', '#f6c400'], ['green', '#2f9a3a'], ['purple', '#7a3fb0'], ['orange', '#f08a1c']]
const shapes = colors.flatMap(([name, hex]) => ['circle', 'square', 'triangle'].map(shape => same({shape: `flat-${shape}`, color: hex, label: `${name} ${shape}`})))
const numbers: [Face, Face][] = Array.from({length: 10}, (_, i) => [{text: String(i + 1), label: `number ${i + 1}`}, {dots: i + 1, label: `${i + 1} dots`}])
const letters: [Face, Face][] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L => [{text: L, label: `big ${L}`}, {text: L.toLowerCase(), label: `little ${L.toLowerCase()}`}])

export const cardSets: CardSet[] = [
  {id: 'animals', name: 'Animals', icon: '🐶', pairs: animals},
  {id: 'moving', name: 'Silly moving pictures', icon: '🦆', pairs: moving},
  {id: 'shapes', name: 'Colors & shapes', icon: '🔺', pairs: shapes},
  {id: 'numbers', name: 'Numbers & dots', icon: '🔢', pairs: numbers},
  {id: 'letters', name: 'Big & little letters', icon: '🔤', pairs: letters},
]
export const setById = (id: string) => cardSets.find(s => s.id === id) ?? cardSets[0]

// ---------- Board sizes ----------
export type BoardSize = {id: string; cols: number; rows: number; pairs: number}
export const boardSizes: BoardSize[] = [
  {id: '3x4', cols: 4, rows: 3, pairs: 6},
  {id: '4x4', cols: 4, rows: 4, pairs: 8},
  {id: '4x5', cols: 5, rows: 4, pairs: 10},
  {id: '6x6', cols: 6, rows: 6, pairs: 18},
]
export const sizeById = (id: string) => boardSizes.find(s => s.id === id) ?? boardSizes[1]
/** Bigger boards for more players: 1–2 → 4×4, 3 → 4×5, 4 or more → 6×6. */
export const defaultSize = (playerCount: number) => (playerCount >= 4 ? '6x6' : playerCount === 3 ? '4x5' : '4x4')
export const sizeFits = (set: CardSet, size: BoardSize) => set.pairs.length >= size.pairs

// ---------- Card backs (chosen on each device) ----------
export const cardBacks = [
  {id: 'stars', name: 'Stars', emoji: '⭐', bg: 'linear-gradient(135deg,#2b4fc7,#13908f)'},
  {id: 'princess', name: 'Princesses', emoji: '👑', bg: 'linear-gradient(135deg,#f39cc4,#b05aa8)'},
  {id: 'trucks', name: 'Monster trucks', emoji: '🛻', bg: 'repeating-linear-gradient(45deg,#f08a1c 0 14px,#2b2b2b 14px 28px)'},
  {id: 'cars', name: 'Race cars', emoji: '🏎️', bg: 'conic-gradient(#fff 25%,#222 0 50%,#fff 0 75%,#222 0) 0 0/28px 28px'},
  {id: 'unicorns', name: 'Unicorns', emoji: '🦄', bg: 'linear-gradient(135deg,#ffd1e8,#c9b6ff,#b6f0ff,#d4ffc9)'},
  {id: 'dinos', name: 'Dinosaurs', emoji: '🦕', bg: 'linear-gradient(135deg,#7cb518,#1f8a4c)'},
]

// ---------- Dealing ----------
/** A card is "pair:side", e.g. "3:0" and "3:1" are a matching pair. */
export function deal(setId: string, sizeId: string, rng = Math.random): string[] {
  const set = setById(setId), size = sizeById(sizeId)
  const pick = shuffle(set.pairs.map((_, i) => i), rng).slice(0, size.pairs)
  return shuffle(pick.flatMap(i => [`${i}:0`, `${i}:1`]), rng)
}
export function shuffle<T>(list: T[], rng = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]}
  return a
}
export const pairOf = (card: string) => card.split(':')[0]
export const faceOf = (setId: string, card: string): Face => {const [p, s] = card.split(':').map(Number); return setById(setId).pairs[p][s]}

// ---------- Playing ----------
export type MatchState = {
  phase: 'setup' | 'playing' | 'done'
  set: string
  size: string
  deck: string[]
  up: number[] // positions turned over this turn (0, 1 or 2)
  matched: Record<string, string> // position → player id who found it
  turn: string
  tries: number
  at: number
}
export const firstMatchState = (roster: string[], now: number): MatchState =>
  ({phase: 'setup', set: 'animals', size: defaultSize(roster.length), deck: [], up: [], matched: {}, turn: roster[0], tries: 0, at: now})
export const startMatch = (s: MatchState, rng = Math.random, now = Date.now()): MatchState =>
  ({...s, phase: 'playing', deck: deal(s.set, s.size, rng), up: [], matched: {}, tries: 0, at: now})

export type FlipResult = {state: MatchState; outcome: 'first' | 'match' | 'miss'}
/** Turn over a card. Returns null if it can't be turned (not your turn, already up or matched, two already up). */
export function flip(s: MatchState, pos: number, me: string, now = Date.now()): FlipResult | null {
  if (s.phase !== 'playing' || s.turn !== me || s.up.length >= 2 || s.up.includes(pos) || s.matched[pos] || pos < 0 || pos >= s.deck.length) return null
  const up = [...s.up, pos]
  if (up.length === 1) return {state: {...s, up, at: now}, outcome: 'first'}
  const [a, b] = up, tries = s.tries + 1
  if (pairOf(s.deck[a]) === pairOf(s.deck[b])) {
    const matched = {...s.matched, [a]: me, [b]: me}
    const done = Object.keys(matched).length === s.deck.length
    return {state: {...s, up: [], matched, tries, phase: done ? 'done' : 'playing', at: now}, outcome: 'match'}
  }
  return {state: {...s, up, tries, at: now}, outcome: 'miss'}
}
/** After a miss: turn the two cards back and pass to the next player who is still here. */
export function passTurn(s: MatchState, roster: string[], online: Set<string>, now = Date.now()): MatchState {
  const start = roster.indexOf(s.turn)
  let next = s.turn
  for (let k = 1; k <= roster.length; k++) {const id = roster[(start + k) % roster.length]; if (online.has(id)) {next = id; break}}
  return {...s, up: [], turn: next, at: now}
}
export const pairsFound = (s: MatchState, player: string) => Object.values(s.matched).filter(p => p === player).length / 2
export const MISS_SHOW_MS = 1400
