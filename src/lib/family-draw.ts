// Family Game Room: Draw & Guess (one person draws a secret word, everyone else picks the answer). Pure logic.
import {shuffle} from './family-match.ts'

/** Easy things for young kids to draw and recognize. The picture helps pre-readers pick an answer. */
export const drawWords: {word: string; emoji: string}[] = [
  ['cat', '🐱'], ['dog', '🐶'], ['fish', '🐟'], ['sun', '☀️'], ['moon', '🌙'], ['star', '⭐'], ['tree', '🌳'], ['flower', '🌸'],
  ['house', '🏠'], ['car', '🚗'], ['boat', '⛵'], ['ball', '⚽'], ['apple', '🍎'], ['banana', '🍌'], ['cake', '🎂'], ['ice cream', '🍦'],
  ['snake', '🐍'], ['bird', '🐦'], ['duck', '🦆'], ['snowman', '⛄'], ['heart', '❤️'], ['rainbow', '🌈'], ['rocket', '🚀'], ['hat', '🎩'],
  ['butterfly', '🦋'], ['spider', '🕷️'], ['egg', '🥚'], ['cloud', '☁️'], ['umbrella', '☂️'], ['pizza', '🍕'], ['turtle', '🐢'], ['balloon', '🎈'],
].map(([word, emoji]) => ({word, emoji}))
export const emojiFor = (word: string) => drawWords.find(w => w.word === word)?.emoji ?? '❓'

export const DRAW_MS = 60_000
export const REVEAL_MS = 6_000

/** Two answer choices for every player in the game (at least 4, at most 12), always including the right one. */
export const choiceCount = (players: number) => Math.min(12, Math.max(4, players * 2))
export function makeChoices(word: string, players: number, rng = Math.random) {
  const others = shuffle(drawWords.map(w => w.word).filter(w => w !== word), rng).slice(0, choiceCount(players) - 1)
  return shuffle([word, ...others], rng)
}
export function pickWord(previous: string[], rng = Math.random) {
  const fresh = drawWords.filter(w => !previous.includes(w.word))
  const pool = fresh.length ? fresh : drawWords
  return pool[Math.floor(rng() * pool.length)].word
}

export type DrawState = {
  phase: 'drawing' | 'reveal'
  round: number
  drawer: string
  word: string
  choices: string[]
  used: string[]
  at: number // when this phase started
}
export type DrawGuess = {choice: string; at: number}
/** A stroke: color, width and points [x0,y0,x1,y1,…] on a 1000 × 750 canvas. A {clear:true} entry wipes the picture. */
export type Stroke = {c: string; w: number; p: number[]; clear?: boolean}

export function newDrawRound(roster: string[], drawer: string, round: number, used: string[], now: number, rng = Math.random): DrawState {
  const word = pickWord(used, rng)
  return {phase: 'drawing', round, drawer, word, choices: makeChoices(word, roster.length, rng), used: [...used, word].slice(-20), at: now}
}
export function nextDrawer(roster: string[], current: string, online: Set<string>) {
  const start = roster.indexOf(current)
  for (let k = 1; k <= roster.length; k++) {const id = roster[(start + k) % roster.length]; if (online.has(id)) return id}
  return current
}
/** The round ends when time is up or every guesser still here has used their one guess. */
export function roundOver(s: DrawState, guesses: Record<string, DrawGuess>, roster: string[], online: Set<string>, now: number) {
  if (s.phase !== 'drawing') return false
  if (now - s.at >= DRAW_MS) return true
  const guessers = roster.filter(id => id !== s.drawer && online.has(id))
  return guessers.length > 0 && guessers.every(id => guesses[id])
}
/** Points: +1 for each right guess; the drawer gets +1 if anyone got it. */
export function drawPoints(s: DrawState, guesses: Record<string, DrawGuess>) {
  const right = Object.entries(guesses).filter(([id, g]) => id !== s.drawer && g.choice === s.word).map(([id]) => id)
  const points: Record<string, number> = {}
  for (const id of right) points[id] = 1
  if (right.length) points[s.drawer] = 1
  return {right, points}
}
