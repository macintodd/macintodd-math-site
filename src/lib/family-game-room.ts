// Family Game Room: pure logic (no React, no network) so it can be tested with node.
// Who can play, who is online, the 1-minute waiting room, and the I Spy zoo game.

// ---------- The family ----------
export type Player = {id: string; name: string; color: string; emoji?: string; guest?: boolean}
export const players: Player[] = [
  {id: 'wyatt', name: 'Wyatt', color: '#2b6cd8'},
  {id: 'emy', name: 'Emy', color: '#d6458f'},
  {id: 'lewis', name: 'Lewis', color: '#1f8a4c'},
  {id: 'allie', name: 'Allie', color: '#7a3fb0'},
  {id: 'great-grandma', name: 'Great Grandma', color: '#c2410c'},
  {id: 'great-grandpa', name: 'Great Grandpa', color: '#8a5a2b'},
  {id: 'aunt-josie', name: 'Aunt Josie', color: '#13908f'},
  {id: 'uncle-shawn', name: 'Uncle Shawn', color: '#2b4fc7'},
  {id: 'mom-chelse', name: 'Mom Chelse', color: '#d1373b'},
  {id: 'dad-tim', name: 'Dad Tim', color: '#5f6b76'},
  {id: 'mom-megan', name: 'Mom Megan', color: '#b8327a'},
  {id: 'dad-alex', name: 'Dad Alex', color: '#3f6212'},
  {id: 'aunt-mary-ann', name: 'Aunt Mary Ann', color: '#9a6b00'},
]
// ---------- Guests ----------
// Anyone can play as a guest. A guest gets a color and a kind of weather ("Purple Lightning").
// Everything is packed into the id (guest-<color>-<weather>-<random>), so every device can show the name without a lookup.
export const guestColors: [string, string][] = [
  ['Red', '#d1373b'], ['Orange', '#e07b1c'], ['Gold', '#b8860b'], ['Green', '#1f8a4c'], ['Teal', '#13908f'], ['Sky', '#2f8fd8'],
  ['Blue', '#2b4fc7'], ['Purple', '#7a3fb0'], ['Pink', '#d6458f'], ['Silver', '#6b7785'], ['Lime', '#5f9e12'], ['Coral', '#e5604d'],
]
export const guestWeather: [string, string][] = [
  ['Thunder', '🌩️'], ['Lightning', '⚡'], ['Rain', '🌧️'], ['Cloud', '☁️'], ['Snow', '❄️'], ['Rainbow', '🌈'], ['Tornado', '🌪️'], ['Hail', '🧊'],
  ['Fog', '🌫️'], ['Sunshine', '☀️'], ['Breeze', '🍃'], ['Frost', '🥶'], ['Storm', '⛈️'], ['Drizzle', '🌦️'], ['Blizzard', '🌨️'], ['Comet', '☄️'],
]
export function newGuestId(taken: string[] = [], rng = Math.random) {
  const used = new Set(taken.map(id => guestFromId(id)?.name).filter(Boolean))
  for (let k = 0; k < 40; k++) {
    const c = Math.floor(rng() * guestColors.length), w = Math.floor(rng() * guestWeather.length)
    const id = `guest-${c}-${w}-${rng().toString(36).slice(2, 6)}`
    if (!used.has(guestFromId(id)!.name)) return id
  }
  return `guest-0-0-${rng().toString(36).slice(2, 6)}`
}
export function guestFromId(id: string | null | undefined): Player | null {
  const m = /^guest-(\d+)-(\d+)-[a-z0-9]+$/.exec(id ?? '')
  if (!m) return null
  const color = guestColors[Number(m[1])], weather = guestWeather[Number(m[2])]
  if (!color || !weather) return null
  return {id: id!, name: `${color[0]} ${weather[0]}`, color: color[1], emoji: weather[1], guest: true}
}
export const playerById = (id: string | null | undefined) => players.find(p => p.id === id) ?? guestFromId(id)
export const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(-2).toUpperCase()
/** The short name shown on small score chips ("Wyatt", "Shawn", "Lightning"). */
export const shortName = (p: Player) => p.name.split(' ').slice(-1)[0]

// ---------- Who is online ----------
/** Each open game sends a heartbeat every 10 seconds. Missing for 30 seconds = offline. */
export const HEARTBEAT_MS = 10_000
export const ONLINE_MS = 30_000
export type Where = 'lobby' | 'waiting' | 'playing'
export type Presence = {at: number; where: Where; game?: string | null; since?: number | null; room?: string | null}
export type PresenceMap = Record<string, Presence | null | undefined>

/** Family members first (in list order), then guests. */
export function onlinePlayers(map: PresenceMap, now: number) {
  const guests = Object.keys(map).filter(id => guestFromId(id)).sort().map(id => guestFromId(id)!)
  return [...players, ...guests]
    .map(p => ({player: p, presence: map[p.id]}))
    .filter((x): x is {player: Player; presence: Presence} => !!x.presence && now - x.presence.at < ONLINE_MS)
}

// ---------- Waiting room ----------
// No countdown (teacher, Dec 22): the opening slide shows who has joined, with Play solo and Lobby always ready,
// and a Start button once a second player joins.
export type Waiter = {id: string; since: number}

/** Everyone online who is on this game's opening slide, earliest first. */
export function waitersFor(game: string, map: PresenceMap, now: number): Waiter[] {
  return onlinePlayers(map, now)
    .filter(x => x.presence.where === 'waiting' && x.presence.game === game && typeof x.presence.since === 'number')
    .map(x => ({id: x.player.id, since: x.presence.since as number}))
    .sort((a, b) => a.since - b.since || a.id.localeCompare(b.id))
}
/** Who would play if someone tapped Start now (always includes me). */
export function waitingIds(me: string, mySince: number, waiters: Waiter[]) {
  const list = waiters.some(w => w.id === me) ? waiters : [...waiters, {id: me, since: mySince}].sort((a, b) => a.since - b.since)
  return list.map(w => w.id)
}

/** A game start is posted at games/{game}/start. A new start may replace an old one after 5 seconds. */
export type GameStart = {room: string; players: string[]; at: number}
export const newRoomId = (game: string, at: number, rng = Math.random) => `${game}-${at.toString(36)}-${rng().toString(36).slice(2, 6)}`
export const startIsFree = (current: GameStart | null | undefined, now: number) => !current || now - current.at > 5_000
/** Should this start send me into the room? Only if it lists me and happened after I started waiting. */
export const startIsForMe = (start: GameStart | null | undefined, me: string, mySince: number) =>
  !!start && start.players.includes(me) && start.at >= mySince - 1_000

// ---------- Chat ----------
export type ChatMessage = {from: string; text: string; at: number}
export const CHAT_MAX = 200
export const cleanChat = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX)

// ---------- Cleanup (old data is deleted so the family database stays small) ----------
// The database rules (docs/family-game-room.rules.json) allow deleting only data at least this old.
// The page waits a little longer than the rules so a small clock difference never makes a delete fail.
export const CHAT_KEEP_MS = 7 * 24 * 60 * 60_000 // chat messages: 7 days
export const ROOM_KEEP_MS = 12 * 60 * 60_000 // game rooms: 12 hours after their last move
export const PRESENCE_KEEP_MS = 24 * 60 * 60_000 // "who's online" entries left behind: 1 day
export const CLEANUP_SLACK_MS = 10 * 60_000
export const CLEANUP_EVERY_MS = 60 * 60_000 // each device checks at most once an hour
type Dated = {at?: unknown} | null | undefined
const olderThan = (at: unknown, keep: number, now: number) => typeof at === 'number' && at < now - keep - CLEANUP_SLACK_MS
/** Paths (relative to familyGameRoom/) to delete, as one {path: null} update. */
export function staleData(
  data: {chat?: Record<string, Dated> | null; rooms?: Record<string, {state?: Dated} | null> | null; presence?: Record<string, Dated> | null},
  now: number,
): Record<string, null> {
  const out: Record<string, null> = {}
  for (const [key, m] of Object.entries(data.chat ?? {})) if (olderThan(m?.at, CHAT_KEEP_MS, now)) out[`chat/${key}`] = null
  for (const [id, r] of Object.entries(data.rooms ?? {})) if (olderThan(r?.state?.at, ROOM_KEEP_MS, now)) out[`rooms/${id}`] = null
  for (const [id, p] of Object.entries(data.presence ?? {})) if (olderThan(p?.at, PRESENCE_KEEP_MS, now)) out[`presence/${id}`] = null
  return out
}

// ---------- I Spy: what is on the zoo map ----------
export type Tag =
  | 'brown' | 'gray' | 'black-white' | 'orange' | 'yellow' | 'green' | 'pink' | 'white' | 'red' | 'blue'
  | 'animal' | 'food' | 'four-legs' | 'two-legs' | 'no-legs' | 'can-fly' | 'can-swim' | 'stripes' | 'spots'
  | 'tall' | 'small' | 'wheels' | 'ride' | 'cold' | 'water'

/** clue: finishes "I spy with my little eye something that…"; ask: the yes/no question. */
export const tagWords: Record<Tag, {clue: string; ask: string; group: 'Color' | 'Body' | 'Size' | 'Kind'; short?: string}> = {
  brown: {clue: 'is brown', ask: 'Is it brown?', group: 'Color'},
  gray: {clue: 'is gray', ask: 'Is it gray?', group: 'Color'},
  'black-white': {clue: 'is black and white', ask: 'Is it black and white?', group: 'Color'},
  orange: {clue: 'is orange', ask: 'Is it orange?', group: 'Color'},
  yellow: {clue: 'is yellow', ask: 'Is it yellow?', group: 'Color'},
  green: {clue: 'is green', ask: 'Is it green?', group: 'Color'},
  pink: {clue: 'is pink', ask: 'Is it pink?', group: 'Color'},
  white: {clue: 'is white', ask: 'Is it white?', group: 'Color'},
  red: {clue: 'is red', ask: 'Is it red?', group: 'Color'},
  blue: {clue: 'is blue', ask: 'Is it blue?', group: 'Color'},
  animal: {clue: 'is an animal', ask: 'Is it an animal?', group: 'Kind', short: 'Animal?'},
  food: {clue: 'you can eat', ask: 'Can you eat it?', group: 'Kind', short: 'Eat it?'},
  ride: {clue: 'you can ride', ask: 'Can you ride it?', group: 'Kind', short: 'Ride it?'},
  cold: {clue: 'is cold', ask: 'Is it cold?', group: 'Kind', short: 'Cold?'},
  water: {clue: 'has water in it', ask: 'Does it have water in it?', group: 'Kind', short: 'Water?'},
  wheels: {clue: 'has wheels', ask: 'Does it have wheels?', group: 'Kind', short: 'Wheels?'},
  'four-legs': {clue: 'has four legs', ask: 'Does it have four legs?', group: 'Body', short: '4 legs?'},
  'two-legs': {clue: 'has two legs', ask: 'Does it have two legs?', group: 'Body', short: '2 legs?'},
  'no-legs': {clue: 'has no legs', ask: 'Does it have no legs?', group: 'Body', short: 'No legs?'},
  'can-fly': {clue: 'can fly', ask: 'Can it fly?', group: 'Body', short: 'Fly?'},
  'can-swim': {clue: 'can swim', ask: 'Can it swim?', group: 'Body', short: 'Swim?'},
  stripes: {clue: 'has stripes', ask: 'Does it have stripes?', group: 'Body', short: 'Stripes?'},
  spots: {clue: 'has spots', ask: 'Does it have spots?', group: 'Body', short: 'Spots?'},
  tall: {clue: 'is taller than me', ask: 'Is it taller than me?', group: 'Size', short: 'Taller than me?'},
  small: {clue: 'is smaller than me', ask: 'Is it smaller than me?', group: 'Size', short: 'Smaller than me?'},
}
export const allTags = Object.keys(tagWords) as Tag[]

/** name: the word for the thing (its first letter is a clue); a: "a"/"an"/"" in front of it. x, y: place on the 1000 × 640 map. */
export type ZooItem = {id: string; name: string; a: string; emoji: string; x: number; y: number; tags: Tag[]}
export const zooItems: ZooItem[] = [
  // Savanna
  {id: 'giraffe', name: 'giraffe', a: 'a', emoji: '🦒', x: 225, y: 175, tags: ['yellow', 'brown', 'spots', 'animal', 'four-legs', 'tall']},
  {id: 'zebra', name: 'zebra', a: 'a', emoji: '🦓', x: 335, y: 245, tags: ['black-white', 'stripes', 'animal', 'four-legs', 'tall']},
  {id: 'elephant', name: 'elephant', a: 'an', emoji: '🐘', x: 385, y: 165, tags: ['gray', 'animal', 'four-legs', 'tall']},
  {id: 'rhino', name: 'rhino', a: 'a', emoji: '🦏', x: 215, y: 265, tags: ['gray', 'animal', 'four-legs', 'tall']},
  // Big cats
  {id: 'lion', name: 'lion', a: 'a', emoji: '🦁', x: 640, y: 180, tags: ['yellow', 'animal', 'four-legs']},
  {id: 'tiger', name: 'tiger', a: 'a', emoji: '🐅', x: 770, y: 250, tags: ['orange', 'stripes', 'animal', 'four-legs']},
  // Lake and Monkey Island
  {id: 'flamingo', name: 'flamingo', a: 'a', emoji: '🦩', x: 452, y: 262, tags: ['pink', 'animal', 'two-legs', 'can-fly']},
  {id: 'hippo', name: 'hippo', a: 'a', emoji: '🦛', x: 555, y: 220, tags: ['gray', 'animal', 'four-legs', 'can-swim']},
  {id: 'monkey', name: 'monkey', a: 'a', emoji: '🐒', x: 500, y: 192, tags: ['brown', 'animal']},
  {id: 'crocodile', name: 'crocodile', a: 'a', emoji: '🐊', x: 445, y: 205, tags: ['green', 'animal', 'four-legs', 'can-swim']},
  // Penguin Cove
  {id: 'penguin', name: 'penguin', a: 'a', emoji: '🐧', x: 680, y: 405, tags: ['black-white', 'animal', 'two-legs', 'can-swim', 'small']},
  {id: 'polar-bear', name: 'polar bear', a: 'a', emoji: '🐻‍❄️', x: 785, y: 395, tags: ['white', 'animal', 'four-legs', 'can-swim', 'tall']},
  {id: 'seal', name: 'seal', a: 'a', emoji: '🦭', x: 735, y: 465, tags: ['gray', 'animal', 'can-swim']},
  // Kids' Farm
  {id: 'horse', name: 'horse', a: 'a', emoji: '🐴', x: 225, y: 395, tags: ['brown', 'animal', 'four-legs', 'tall', 'ride']},
  {id: 'goat', name: 'goat', a: 'a', emoji: '🐐', x: 320, y: 460, tags: ['white', 'animal', 'four-legs', 'small']},
  {id: 'pig', name: 'pig', a: 'a', emoji: '🐖', x: 340, y: 385, tags: ['pink', 'animal', 'four-legs', 'small']},
  {id: 'chicken', name: 'chicken', a: 'a', emoji: '🐔', x: 220, y: 465, tags: ['white', 'red', 'animal', 'two-legs', 'small']},
  // Reptile House
  {id: 'snake', name: 'snake', a: 'a', emoji: '🐍', x: 420, y: 400, tags: ['green', 'animal', 'no-legs']},
  {id: 'turtle', name: 'turtle', a: 'a', emoji: '🐢', x: 425, y: 470, tags: ['green', 'animal', 'four-legs', 'can-swim', 'small']},
  // Bird Garden and Butterfly House
  {id: 'parrot', name: 'parrot', a: 'a', emoji: '🦜', x: 395, y: 72, tags: ['red', 'green', 'animal', 'two-legs', 'can-fly', 'small']},
  {id: 'owl', name: 'owl', a: 'an', emoji: '🦉', x: 605, y: 72, tags: ['brown', 'animal', 'two-legs', 'can-fly', 'small']},
  {id: 'butterfly', name: 'butterfly', a: 'a', emoji: '🦋', x: 500, y: 52, tags: ['blue', 'animal', 'can-fly', 'small']},
  // Food, rides and things
  {id: 'ice-cream', name: 'ice cream', a: '', emoji: '🍦', x: 575, y: 585, tags: ['white', 'food', 'cold', 'small']},
  {id: 'popcorn', name: 'popcorn', a: '', emoji: '🍿', x: 425, y: 585, tags: ['white', 'yellow', 'food', 'small']},
  {id: 'pizza', name: 'pizza', a: '', emoji: '🍕', x: 300, y: 570, tags: ['yellow', 'red', 'food', 'small']},
  {id: 'teddy-bear', name: 'teddy bear', a: 'a', emoji: '🧸', x: 700, y: 570, tags: ['brown', 'small']},
  {id: 'carousel', name: 'carousel', a: 'a', emoji: '🎠', x: 140, y: 560, tags: ['ride', 'tall']},
  {id: 'train', name: 'train', a: 'a', emoji: '🚂', x: 120, y: 38, tags: ['wheels', 'ride', 'tall']},
  {id: 'balloon', name: 'balloon', a: 'a', emoji: '🎈', x: 860, y: 560, tags: ['red', 'can-fly', 'small']},
  {id: 'fountain', name: 'fountain', a: 'a', emoji: '⛲', x: 500, y: 330, tags: ['blue', 'water', 'tall']},
]
export const itemById = (id: string | null | undefined) => zooItems.find(i => i.id === id) ?? null
export const itemLabel = (item: ZooItem) => (item.a ? `${item.a} ${item.name}` : item.name)
export const firstLetter = (item: ZooItem) => item.name[0].toUpperCase()

/** A clue is either one of the item's tags or "letter" (starts with its first letter). */
export type Clue = Tag | 'letter'
export function clueText(clue: Clue, item: ZooItem) {
  return clue === 'letter' ? `starts with the letter ${firstLetter(item)}` : tagWords[clue].clue
}
export const spyLine = (clue: Clue, item: ZooItem) => `I spy with my little eye something that ${clueText(clue, item)}!`
/** Is this clue true of that item? (Used to answer questions.) */
export const clueFits = (clue: Clue, item: ZooItem, secret: ZooItem) =>
  clue === 'letter' ? firstLetter(item) === firstLetter(secret) : item.tags.includes(clue)

/** Three clues for the spy to choose from (a, b, c), always true of the item. */
export function clueChoices(item: ZooItem, rng = Math.random): Clue[] {
  const pool: Clue[] = [...item.tags, 'letter']
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 3)
}
export const answerQuestion = (tag: Tag, secret: ZooItem) => secret.tags.includes(tag)

/** A yes/no question: one of the tags, or "letter:H" (Does it start with H?). */
export type QKey = Tag | `letter:${string}`
export const isLetterKey = (k: string): k is `letter:${string}` => k.startsWith('letter:')
/** The short label on a question button (colors show just the color word). */
export const shortText = (k: QKey) => (isLetterKey(k) ? k.slice(7) : tagWords[k].short ?? tagWords[k].ask.replace(/^Is it |\?$/g, ''))
export const askText = (k: QKey) => (isLetterKey(k) ? `Does it start with ${k.slice(7)}?` : tagWords[k].ask)
export const answerKey = (k: QKey, secret: ZooItem) => (isLetterKey(k) ? firstLetter(secret) === k.slice(7) : secret.tags.includes(k))
/** First letters of everything on the map, A to Z. */
export const mapLetters = () => [...new Set(zooItems.map(firstLetter))].sort()

/** Picture clues so pre-readers can use the buttons. Colors are shown as the color itself; a few have no safe picture. */
export const tagIcon: Partial<Record<Tag, string>> = {
  animal: '🐾', food: '🍽️', cold: '❄️', water: '💧', wheels: '🛞',
  'four-legs': '🦵', 'two-legs': '🦵', 'no-legs': '🚫', 'can-fly': '🪽', 'can-swim': '🌊',
  tall: '🧒⬆️', small: '🧒⬇️',
}
export const colorSwatch: Partial<Record<Tag, string>> = {
  brown: '#8a5a2b', gray: '#8c939a', 'black-white': 'linear-gradient(90deg,#111 50%,#fff 50%)', orange: '#f08a1c', yellow: '#f6d32d',
  green: '#3a9a3a', pink: '#f39cc4', white: '#ffffff', red: '#d7263d', blue: '#2f6fc0',
}
/** Question tabs, in the order the teacher asked for (Color, Kind, Body, Size) plus letters. */
export const questionTabs: {id: string; label: string; keys: QKey[]}[] = [
  {id: 'color', label: 'Color', keys: allTags.filter(t => tagWords[t].group === 'Color')},
  {id: 'kind', label: 'Kind', keys: allTags.filter(t => tagWords[t].group === 'Kind')},
  {id: 'body', label: 'Body', keys: allTags.filter(t => tagWords[t].group === 'Body')},
  {id: 'size', label: 'Size', keys: allTags.filter(t => tagWords[t].group === 'Size')},
  {id: 'abc', label: 'ABC', keys: mapLetters().map(l => `letter:${l}` as QKey)},
]

// ---------- I Spy: playing together ----------
export type IspyPhase = 'picking' | 'guessing' | 'found' | 'gave-up'
export type IspyState = {
  round: number
  spy: string // player id
  phase: IspyPhase
  secret: string | null // item id (anyone could peek; there is no security in this family game)
  clues: Clue[]
  finder: string | null
  at: number
}
export type IspyGuess = {by: string; item: string; right: boolean; at: number}
export type IspyQuestion = {by: string; text: string; tag?: QKey | null; answer?: 'yes' | 'no' | null; at: number}

export const firstState = (roster: string[], now: number): IspyState =>
  ({round: 1, spy: roster[0], phase: 'picking', secret: null, clues: [], finder: null, at: now})

/** The next spy is the next person in the roster who is still online (skips people who left). */
export function nextSpy(roster: string[], current: string, online: Set<string>) {
  const start = roster.indexOf(current)
  for (let k = 1; k <= roster.length; k++) {
    const id = roster[(start + k) % roster.length]
    if (online.has(id)) return id
  }
  return current
}
export const nextRound = (s: IspyState, roster: string[], online: Set<string>, now: number): IspyState =>
  ({round: s.round + 1, spy: nextSpy(roster, s.spy, online), phase: 'picking', secret: null, clues: [], finder: null, at: now})

// ---------- I Spy: solo (the computer is the spy) ----------
export type SoloRound = {secret: string; clues: Clue[]; shown: number; wrong: string[]; asked: QKey[]; found: boolean}
export function soloRound(previous: string | null, rng = Math.random): SoloRound {
  const options = zooItems.filter(i => i.id !== previous)
  const item = options[Math.floor(rng() * options.length)]
  return {secret: item.id, clues: clueChoices(item, rng), shown: 1, wrong: [], asked: [], found: false}
}
/** One more clue after 2 and after 4 wrong guesses. */
export const cluesShown = (wrong: number) => Math.min(3, 1 + Math.floor(wrong / 2))
