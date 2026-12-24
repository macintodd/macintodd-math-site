// Family Game Room: the shared "live" data (who's online, chat, games, scores).
//
// Two ways to run, same interface:
//  • online   — a Firebase Realtime Database that belongs only to the family (config in family-game-room-config.ts).
//  • practice — no server: data is kept in this browser and shared between its tabs (BroadcastChannel).
//               Used until the family Firebase project is set up, and for testing.
//
// Everything lives under one folder, "familyGameRoom/". Paths below are relative to it.
import {familyFirebaseConfig} from './family-game-room-config'

export type Unsub = () => void
export type FamilySync = {
  mode: 'online' | 'practice'
  now(): number
  watch<T>(path: string, cb: (value: T | null) => void): Unsub
  /** Read once (no live updates). */
  read<T>(path: string): Promise<T | null>
  /** Only the newest `count` children (for chat). */
  watchLast<T>(path: string, count: number, cb: (value: Record<string, T> | null) => void): Unsub
  set(path: string, value: unknown): Promise<void>
  /** Several paths at once, e.g. {'a/b': 1, 'c': null}. */
  update(values: Record<string, unknown>): Promise<void>
  push(path: string, value: unknown): Promise<string>
  increment(path: string, by: number): Promise<void>
  /** Write `value` only if `isFree(current)`; true if it was written. Safe when two people press at once. */
  claim<T>(path: string, value: T, isFree: (current: T | null) => boolean): Promise<boolean>
  /** Delete this path if the page closes or the connection drops. */
  removeOnDisconnect(path: string): void
}

const ROOT = 'familyGameRoom'

// ---------- Practice mode (this browser only) ----------
type Tree = Record<string, unknown>
const STORE = 'macintodd.family-game-room.practice-db'
const split = (path: string) => path.split('/').filter(Boolean)
function getAt(tree: unknown, path: string): unknown {
  let node = tree
  for (const k of split(path)) {
    if (!node || typeof node !== 'object') return null
    node = (node as Tree)[k]
  }
  return node ?? null
}
function setAt(tree: Tree, path: string, value: unknown) {
  const keys = split(path), last = keys.pop()
  if (!last) return
  let node = tree
  for (const k of keys) {
    if (!node[k] || typeof node[k] !== 'object') node[k] = {}
    node = node[k] as Tree
  }
  if (value === null || value === undefined) delete node[last]
  else node[last] = JSON.parse(JSON.stringify(value))
}
let lastKeyTime = 0, keyCounter = 0
export function pushKey(now = Date.now()) {
  // Time-ordered keys so chat sorts by key, like Firebase push keys.
  if (now === lastKeyTime) keyCounter++
  else {lastKeyTime = now; keyCounter = 0}
  return now.toString(36).padStart(9, '0') + keyCounter.toString(36).padStart(3, '0') + Math.random().toString(36).slice(2, 6)
}

export function createPracticeSync(): FamilySync {
  const read = (): Tree => {
    try {return JSON.parse(localStorage.getItem(STORE) || '{}') as Tree} catch {return {}}
  }
  let tree = read()
  const listeners = new Set<() => void>()
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(STORE) : null
  const changed = () => listeners.forEach(fn => fn())
  const reload = () => {tree = read(); changed()}
  channel?.addEventListener('message', reload)
  window.addEventListener('storage', e => {if (e.key === STORE) reload()})
  const save = () => {
    try {localStorage.setItem(STORE, JSON.stringify(tree))} catch {}
    channel?.postMessage('changed')
    changed()
  }
  const onClose: string[] = []
  window.addEventListener('pagehide', () => {tree = read(); for (const p of onClose) setAt(tree, p, null); save()})
  const watchWith = <T,>(pick: () => T | null, cb: (v: T | null) => void): Unsub => {
    let last = '\u0000'
    const fire = () => {
      const v = pick(), json = JSON.stringify(v)
      if (json !== last) {last = json; cb(v === undefined ? null : v)}
    }
    listeners.add(fire)
    queueMicrotask(fire)
    return () => {listeners.delete(fire)}
  }
  return {
    mode: 'practice',
    now: () => Date.now(),
    watch: <T,>(path: string, cb: (v: T | null) => void) => watchWith(() => getAt(tree, path) as T | null, cb),
    read: async <T,>(path: string) => {tree = read(); return getAt(tree, path) as T | null},
    watchLast: <T,>(path: string, count: number, cb: (v: Record<string, T> | null) => void) => watchWith(() => {
      const all = getAt(tree, path) as Record<string, T> | null
      if (!all) return null
      return Object.fromEntries(Object.keys(all).sort().slice(-count).map(k => [k, all[k]]))
    }, cb),
    set: async (path, value) => {tree = read(); setAt(tree, path, value); save()},
    update: async values => {tree = read(); for (const [p, v] of Object.entries(values)) setAt(tree, p, v); save()},
    push: async (path, value) => {const key = pushKey(); tree = read(); setAt(tree, `${path}/${key}`, value); save(); return key},
    increment: async (path, by) => {tree = read(); setAt(tree, path, (Number(getAt(tree, path)) || 0) + by); save()},
    claim: async <T,>(path: string, value: T, isFree: (c: T | null) => boolean) => {
      tree = read()
      if (!isFree(getAt(tree, path) as T | null)) return false
      setAt(tree, path, value); save(); return true
    },
    removeOnDisconnect: path => {onClose.push(path)},
  }
}

// ---------- Online mode (family Firebase project) ----------
type Snap = {val: () => unknown}
// Same Firebase script version the rest of the site uses (see src/lib/a2-lesson-board.ts).
const FIREBASE = 'https://www.gstatic.com/firebasejs/13.3.0/'
async function createFirebaseSync(config: Record<string, string>): Promise<FamilySync> {
  const [app, auth, db] = await Promise.all([
    import(/* webpackIgnore: true */ FIREBASE + 'firebase-app.js'),
    import(/* webpackIgnore: true */ FIREBASE + 'firebase-auth.js'),
    import(/* webpackIgnore: true */ FIREBASE + 'firebase-database.js'),
  ])
  const instance = app.initializeApp(config, 'family-game-room')
  const a = auth.getAuth(instance)
  // Anonymous sign-in: no accounts or passwords; the database rules only let signed-in visitors in.
  if (!a.currentUser) await auth.signInAnonymously(a)
  const database = db.getDatabase(instance)
  const ref = (path: string) => db.ref(database, `${ROOT}/${path}`)
  let offset = 0
  db.onValue(db.ref(database, '.info/serverTimeOffset'), (s: Snap) => {offset = Number(s.val()) || 0})
  const now = () => Date.now() + offset
  return {
    mode: 'online',
    now,
    watch: <T,>(path: string, cb: (v: T | null) => void) => db.onValue(ref(path), (s: Snap) => cb((s.val() as T) ?? null)),
    read: async <T,>(path: string) => ((await db.get(ref(path))) as Snap).val() as T | null,
    watchLast: <T,>(path: string, count: number, cb: (v: Record<string, T> | null) => void) =>
      db.onValue(db.query(ref(path), db.orderByKey(), db.limitToLast(count)), (s: Snap) => cb((s.val() as Record<string, T>) ?? null)),
    set: (path, value) => db.set(ref(path), value),
    update: values => db.update(db.ref(database, ROOT), values),
    push: async (path, value) => {const r = db.push(ref(path)); await db.set(r, value); return r.key as string},
    increment: (path, by) => db.set(ref(path), db.increment(by)),
    claim: async <T,>(path: string, value: T, isFree: (c: T | null) => boolean) => {
      const result = await db.runTransaction(ref(path), (current: T | null) => (isFree(current ?? null) ? value : undefined))
      return !!result.committed
    },
    removeOnDisconnect: path => {db.onDisconnect(ref(path)).remove()},
  }
}

type SyncWindow = Window & {__familySyncMode?: 'practice'}
let pending: Promise<FamilySync> | null = null
/** Connect once per page. Falls back to practice mode when no family Firebase config is set (or ?practice=1). */
export function connectFamilySync(): Promise<FamilySync> {
  pending ??= (async () => {
    const forcePractice = (window as SyncWindow).__familySyncMode === 'practice' || new URLSearchParams(location.search).has('practice')
    if (!familyFirebaseConfig || forcePractice) return createPracticeSync()
    return createFirebaseSync(familyFirebaseConfig)
  })()
  pending.catch(() => {pending = null})
  return pending
}
