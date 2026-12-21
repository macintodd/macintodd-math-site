// Family Game Room: pure logic (no React, no network) so it can be tested with node.
// Who can play, who is online, the 1-minute waiting room, and the I Spy zoo game.

// ---------- The family ----------
export type Player = {id: string; name: string; color: string}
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
export const playerById = (id: string | null | undefined) => players.find(p => p.id === id) ?? null
export const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(-2).toUpperCase()

// ---------- Who is online ----------
/** Each open game sends a heartbeat every 10 seconds. Missing for 30 seconds = offline. */
export const HEARTBEAT_MS = 10_000
export const ONLINE_MS = 30_000
export type Where = 'lobby' | 'waiting' | 'playing'
export type Presence = {at: number; where: Where; game?: string | null; since?: number | null; room?: string | null}
export type PresenceMap = Record<string, Presence | null | undefined>

export function onlinePlayers(map: PresenceMap, now: number) {
  return players
    .map(p => ({player: p, presence: map[p.id]}))
    .filter((x): x is {player: Player; presence: Presence} => !!x.presence && now - x.presence.at < ONLINE_MS)
}

// ---------- Waiting room ----------
export const WAIT_MS = 60_000
/** If someone joins after the minute is up, the game starts 10 seconds after they arrive. */
export const LATE_JOIN_MS = 10_000
export type Waiter = {id: string; since: number}

/** Everyone online who is on this game's opening slide, earliest first. The earliest is the host. */
export function waitersFor(game: string, map: PresenceMap, now: number): Waiter[] {
  return onlinePlayers(map, now)
    .filter(x => x.presence.where === 'waiting' && x.presence.game === game && typeof x.presence.since === 'number')
    .map(x => ({id: x.player.id, since: x.presence.since as number}))
    .sort((a, b) => a.since - b.since || a.id.localeCompare(b.id))
}

export type WaitStatus =
  | {kind: 'alone'; endsAt: number; soloReady: boolean}
  | {kind: 'group'; startsAt: number; host: string; ids: string[]}

/** What the opening slide should show for me. */
export function waitStatus(me: string, mySince: number, waiters: Waiter[], now: number): WaitStatus {
  const ids = waiters.map(w => w.id)
  if (!ids.includes(me)) waiters = [...waiters, {id: me, since: mySince}].sort((a, b) => a.since - b.since)
  if (waiters.length < 2) {
    const endsAt = mySince + WAIT_MS
    return {kind: 'alone', endsAt, soloReady: now >= endsAt}
  }
  const host = waiters[0], latest = Math.max(...waiters.map(w => w.since))
  return {kind: 'group', startsAt: Math.max(host.since + WAIT_MS, latest + LATE_JOIN_MS), host: host.id, ids: waiters.map(w => w.id)}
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

// ---------- I Spy: what is on the zoo map ----------
export type Tag =
  | 'brown' | 'gray' | 'black-white' | 'orange' | 'yellow' | 'green' | 'pink' | 'white' | 'red' | 'blue'
  | 'animal' | 'food' | 'four-legs' | 'two-legs' | 'no-legs' | 'can-fly' | 'can-swim' | 'stripes' | 'spots'
  | 'tall' | 'small' | 'wheels' | 'ride' | 'cold' | 'water'

/** clue: finishes "I spy with my little eye something that…"; ask: the yes/no question. */
export const tagWords: Record<Tag, {clue: string; ask: string; group: 'Color' | 'Body' | 'Size' | 'Kind'}> = {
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
  animal: {clue: 'is an animal', ask: 'Is it an animal?', group: 'Kind'},
  food: {clue: 'you can eat', ask: 'Can you eat it?', group: 'Kind'},
  ride: {clue: 'you can ride', ask: 'Can you ride it?', group: 'Kind'},
  cold: {clue: 'is cold', ask: 'Is it cold?', group: 'Kind'},
  water: {clue: 'has water in it', ask: 'Does it have water in it?', group: 'Kind'},
  wheels: {clue: 'has wheels', ask: 'Does it have wheels?', group: 'Kind'},
  'four-legs': {clue: 'has four legs', ask: 'Does it have four legs?', group: 'Body'},
  'two-legs': {clue: 'has two legs', ask: 'Does it have two legs?', group: 'Body'},
  'no-legs': {clue: 'has no legs', ask: 'Does it have no legs?', group: 'Body'},
  'can-fly': {clue: 'can fly', ask: 'Can it fly?', group: 'Body'},
  'can-swim': {clue: 'can swim', ask: 'Can it swim?', group: 'Body'},
  stripes: {clue: 'has stripes', ask: 'Does it have stripes?', group: 'Body'},
  spots: {clue: 'has spots', ask: 'Does it have spots?', group: 'Body'},
  tall: {clue: 'is taller than me', ask: 'Is it taller than me?', group: 'Size'},
  small: {clue: 'is smaller than me', ask: 'Is it smaller than me?', group: 'Size'},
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

/** Question buttons, grouped (Color, Body, Size, Kind). */
export function questionGroups() {
  const groups: Record<string, Tag[]> = {}
  for (const tag of allTags) (groups[tagWords[tag].group] ??= []).push(tag)
  return groups
}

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
export type IspyQuestion = {by: string; text: string; tag?: Tag | null; answer?: 'yes' | 'no' | null; at: number}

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
export type SoloRound = {secret: string; clues: Clue[]; shown: number; wrong: string[]; asked: Tag[]; found: boolean}
export function soloRound(previous: string | null, rng = Math.random): SoloRound {
  const options = zooItems.filter(i => i.id !== previous)
  const item = options[Math.floor(rng() * options.length)]
  return {secret: item.id, clues: clueChoices(item, rng), shown: 1, wrong: [], asked: [], found: false}
}
/** One more clue after 2 and after 4 wrong guesses. */
export const cluesShown = (wrong: number) => Math.min(3, 1 + Math.floor(wrong / 2))
