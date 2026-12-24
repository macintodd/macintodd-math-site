'use client'
// Family Game Room: choose who you are, see who's online, chat, and pick a game together.
import {useEffect, useMemo, useRef, useState} from 'react'
import {connectFamilySync, type FamilySync} from '@/lib/family-game-room-sync'
import {
  players, playerById, initials, onlinePlayers, HEARTBEAT_MS, cleanChat, waitersFor, waitingIds, startIsFree, startIsForMe, newGuestId,
  firstState, newRoomId, staleData, CLEANUP_EVERY_MS, type Player, type PresenceMap, type Presence, type ChatMessage, type GameStart,
} from '@/lib/family-game-room'
import {IspyTogether, IspySolo} from './Ispy'
import {MatchTogether, MatchSolo} from './Match'
import {DrawTogether, DrawSolo} from './Draw'
import {firstMatchState} from '@/lib/family-match'
import {firstDrawState} from '@/lib/family-draw'

// The name you picked is remembered in this browser only (no password; anyone can tap "Not me").
const ME_KEY = 'macintodd.family-game-room.me'
const readMe = () => {try {return localStorage.getItem(ME_KEY)} catch {return null}}
const writeMe = (id: string | null) => {try {if (id) localStorage.setItem(ME_KEY, id); else localStorage.removeItem(ME_KEY)} catch {}}

export type View = {kind: 'lobby'} | {kind: 'waiting'; game: string; since: number} | {kind: 'play'; game: string; room: string} | {kind: 'solo'; game: string}
export const games = [
  {id: 'ispy', name: 'I Spy at the Zoo', emoji: '🔎', blurb: 'One person secretly picks an animal or thing on the zoo map. Everyone else asks questions and taps to guess.', ready: true},
  {id: 'match', name: 'Memory Match', emoji: '🃏', blurb: 'Turn over two cards to find a pair. Find one and you go again! Animals, silly moving pictures, shapes, numbers and letters.', ready: true},
  {id: 'draw', name: 'Draw & Guess', emoji: '🖍️', blurb: 'One person draws a secret word. Everyone else watches and gets one guess.', ready: true},
]
/** What a new shared game room starts with. */
function newRoom(game: string, ids: string[], at: number) {
  if (game === 'match') return {game, roster: ids, state: firstMatchState(ids, at)}
  if (game === 'draw') return {game, roster: ids, state: firstDrawState(ids, at)}
  return {game, roster: ids, state: firstState(ids, at)}
}

export function Avatar({player, size = 40, faded}: {player: Player; size?: number; faded?: boolean}) {
  return <span className={`gr-avatar${faded ? ' gr-faded' : ''}`} style={{background: player.color, width: size, height: size, fontSize: size * 0.4}} aria-hidden="true">{player.emoji ? <span className="gr-avatar-emoji">{player.emoji}</span> : initials(player.name)}</span>
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t)}, [ms])
  return now
}

export default function GameRoom() {
  const [me, setMe] = useState<string | null>(null)
  const [stage, setStage] = useState<'loading' | 'pick' | 'verify' | 'room'>('loading')
  useEffect(() => {
    const saved = playerById(readMe())
    queueMicrotask(() => {setMe(saved?.id ?? null); setStage(saved ? 'verify' : 'pick')})
  }, [])
  const notMe = () => {writeMe(null); setMe(null); setStage('pick')}
  const player = playerById(me)

  return <main className="eoc-app gr-app">
    <header className="eoc-header gr-header">
      <div>
        <p className="eoc-eyebrow">FAMILY GAME ROOM</p>
        <div className="eoc-title-row"><h1>Let&apos;s Play Together</h1></div>
      </div>
      {player && stage === 'room' && <div className="gr-me">
        <Avatar player={player} size={44} />
        <div><strong>{player.name}</strong><button type="button" className="gr-link" onClick={notMe}>Not me</button></div>
      </div>}
    </header>
    {stage === 'pick' && <PickScreen onPick={id => {writeMe(id); setMe(id); setStage('room')}} />}
    {stage === 'verify' && player && <section className="eoc-paper gr-verify">
      <Avatar player={player} size={110} />
      <h2>Are you {player.name}?</h2>
      <button type="button" className="eoc-btn eoc-btn-go gr-big-btn" onClick={() => setStage('room')}>Yes, that&apos;s me!</button>
      <button type="button" className="gr-link gr-notme" onClick={notMe}>Not me</button>
    </section>}
    {stage === 'room' && me && <Room me={me} />}
  </main>
}

function PickScreen({onPick}: {onPick: (id: string) => void}) {
  return <section className="eoc-paper gr-pick">
    <h2>Who are you?</h2>
    <p className="eoc-muted">Tap your name. This iPad or computer will remember you next time.</p>
    <div className="gr-pick-grid">
      {players.map(p => <button key={p.id} type="button" className="gr-pick-btn" onClick={() => onPick(p.id)}>
        <Avatar player={p} size={56} /><span>{p.name}</span>
      </button>)}
      <button type="button" className="gr-pick-btn gr-guest-btn" onClick={() => onPick(newGuestId())}>
        <span className="gr-avatar gr-guest-pic" aria-hidden="true">🌦️</span><span>Guest</span><small>You get a color and a weather name</small>
      </button>
    </div>
  </section>
}

function Room({me}: {me: string}) {
  const [sync, setSync] = useState<FamilySync | null>(null)
  const [error, setError] = useState('')
  const [view, setView] = useState<View>({kind: 'lobby'})
  const [presence, setPresence] = useState<PresenceMap>({})
  useEffect(() => {connectFamilySync().then(setSync, e => setError(String(e?.message ?? e)))}, [])
  useEffect(() => sync?.watch<PresenceMap>('presence', v => setPresence(v ?? {})), [sync])

  // Heartbeat: tell everyone I'm here and where I am (lobby, waiting for a game, or playing).
  const here: Presence = useMemo(() => {
    const at = 0
    if (view.kind === 'waiting') return {at, where: 'waiting', game: view.game, since: view.since, room: null}
    if (view.kind === 'play') return {at, where: 'playing', game: view.game, since: null, room: view.room}
    if (view.kind === 'solo') return {at, where: 'playing', game: view.game, since: null, room: null}
    return {at, where: 'lobby', game: null, since: null, room: null}
  }, [view])
  useEffect(() => {
    if (!sync) return
    const beat = () => {sync.set(`presence/${me}`, {...here, at: sync.now()})}
    beat()
    sync.removeOnDisconnect(`presence/${me}`)
    const t = setInterval(beat, HEARTBEAT_MS)
    return () => clearInterval(t)
  }, [sync, me, here])

  useEffect(() => {if (sync) void cleanUpOldData(sync)}, [sync])

  if (error) return <p className="eoc-error">Couldn&apos;t connect to the game room ({error}). Check the internet and reload.</p>
  if (!sync) return <p className="eoc-muted">Connecting…</p>
  const back = () => setView({kind: 'lobby'})
  return <>
    {sync.mode === 'practice' && <p className="gr-practice-note">Practice mode: the online game room isn&apos;t set up yet, so this only connects tabs on this device.</p>}
    {view.kind === 'lobby' && <Lobby sync={sync} me={me} presence={presence} onGame={game => setView({kind: 'waiting', game, since: sync.now()})} />}
    {view.kind === 'waiting' && <Waiting sync={sync} me={me} presence={presence} game={view.game} since={view.since} onStart={room => setView({kind: 'play', game: view.game, room})} onSolo={() => setView({kind: 'solo', game: view.game})} onBack={back} />}
    {view.kind === 'play' && view.game === 'ispy' && <IspyTogether sync={sync} me={me} room={view.room} presence={presence} onLeave={back} onSolo={() => setView({kind: 'solo', game: 'ispy'})} />}
    {view.kind === 'play' && view.game === 'match' && <MatchTogether sync={sync} me={me} room={view.room} presence={presence} onLeave={back} />}
    {view.kind === 'play' && view.game === 'draw' && <DrawTogether sync={sync} me={me} room={view.room} presence={presence} onLeave={back} />}
    {view.kind === 'solo' && view.game === 'ispy' && <IspySolo sync={sync} me={me} onLeave={back} />}
    {view.kind === 'solo' && view.game === 'match' && <MatchSolo sync={sync} me={me} onLeave={back} />}
    {view.kind === 'solo' && view.game === 'draw' && <DrawSolo sync={sync} me={me} onLeave={back} />}
  </>
}

/** Delete old chat, finished game rooms and left-behind presence (at most once an hour per device; failures are ignored). */
async function cleanUpOldData(sync: FamilySync) {
  const KEY = 'macintodd.family-game-room.cleanup'
  try {
    const last = Number(localStorage.getItem(KEY)) || 0
    if (Date.now() - last < CLEANUP_EVERY_MS) return
    localStorage.setItem(KEY, String(Date.now()))
  } catch {}
  try {
    const [chat, rooms, presence] = await Promise.all([sync.read<Record<string, ChatMessage>>('chat'), sync.read<Record<string, {state?: {at?: number}}>>('rooms'), sync.read<PresenceMap>('presence')])
    const stale = staleData({chat, rooms, presence}, sync.now())
    if (Object.keys(stale).length) await sync.update(stale)
  } catch {}
}

const whereText = (p: Presence) => p.where === 'waiting' ? `Waiting to play ${games.find(g => g.id === p.game)?.name ?? 'a game'}` : p.where === 'playing' ? (p.room ? 'Playing a game' : 'Playing solo') : 'In the lobby'

function Lobby({sync, me, presence, onGame}: {sync: FamilySync; me: string; presence: PresenceMap; onGame: (game: string) => void}) {
  const now = useNow(5000)
  const online = onlinePlayers(presence, now)
  const [scores, setScores] = useState<Record<string, Record<string, number>>>({})
  useEffect(() => sync.watch<typeof scores>('scores', v => setScores(v ?? {})), [sync])
  const known = [...players, ...Object.keys(scores).map(id => playerById(id)).filter((p): p is Player => !!p?.guest)]
  const top = known.map(p => {const s = scores[p.id] ?? {}; return {p, spy: (s.ispyFinds ?? 0) + (s.ispySolo ?? 0), pairs: s.matchPairs ?? 0, draw: s.drawPoints ?? 0}})
    .map(x => ({...x, total: x.spy + x.pairs + x.draw})).filter(x => x.total > 0).sort((a, b) => b.total - a.total).slice(0, 6)

  return <div className="gr-lobby">
    <section className="eoc-paper gr-online">
      <h2>Who&apos;s here</h2>
      <ul className="gr-people">
        {online.map(({player, presence: p}) => <li key={player.id}>
          <Avatar player={player} size={36} />
          <div><strong>{player.name}{player.id === me ? ' (you)' : ''}</strong><span>{whereText(p)}</span></div>
        </li>)}
      </ul>
      {online.length <= 1 && <p className="eoc-muted">Nobody else is here yet. You can still play solo!</p>}
      {top.length > 0 && <>
        <h3>Game stars</h3>
        <ol className="gr-scores">{top.map(({p, spy, pairs, draw}) => <li key={p.id}><Avatar player={p} size={24} /> {p.name} <span>🔎 {spy} · 🃏 {pairs} · 🖍️ {draw}</span></li>)}</ol>
      </>}
    </section>
    <section className="eoc-paper gr-games">
      <h2>Pick a game</h2>
      <p className="eoc-muted">To play together, everyone taps the same game.</p>
      {games.map(g => {
        const waiting = online.filter(x => x.presence.where === 'waiting' && x.presence.game === g.id)
        return <button key={g.id} type="button" className="gr-game-card" disabled={!g.ready} onClick={() => onGame(g.id)}>
          <span className="gr-game-emoji" aria-hidden="true">{g.emoji}</span>
          <span className="gr-game-text"><strong>{g.name}</strong><span>{g.blurb}</span>
            {waiting.length > 0 && <em>{waiting.map(w => w.player.name).join(', ')} {waiting.length === 1 ? 'is' : 'are'} waiting!</em>}
          </span>
        </button>
      })}
    </section>
    <Chat sync={sync} me={me} />
  </div>
}

function Chat({sync, me}: {sync: FamilySync; me: string}) {
  const [messages, setMessages] = useState<[string, ChatMessage][]>([])
  const [text, setText] = useState('')
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => sync.watchLast<ChatMessage>('chat', 60, v => setMessages(Object.entries(v ?? {}).sort(([a], [b]) => a.localeCompare(b)))), [sync])
  useEffect(() => {const l = listRef.current; if (l) l.scrollTop = l.scrollHeight}, [messages])
  const send = (raw: string) => {
    const clean = cleanChat(raw)
    if (!clean) return
    sync.push('chat', {from: me, text: clean, at: sync.now()} satisfies ChatMessage)
    setText('')
  }
  return <section className="eoc-paper gr-chat">
    <h2>Chat</h2>
    <ol ref={listRef} className="gr-chat-list" aria-live="polite">
      {messages.length === 0 && <li className="eoc-muted">Say hi to the family!</li>}
      {messages.map(([key, m]) => {
        const who = playerById(m.from)
        return <li key={key} className={m.from === me ? 'gr-mine' : ''}>
          {who && <Avatar player={who} size={26} />}
          <div><strong>{who?.name ?? 'Someone'}</strong><p>{m.text}</p></div>
        </li>
      })}
    </ol>
    <div className="gr-quick">{['👋', '😂', '❤️', '🎉', '👍', '🦁'].map(e => <button key={e} type="button" onClick={() => send(e)} aria-label={`Send ${e}`}>{e}</button>)}</div>
    <form className="gr-chat-form" onSubmit={e => {e.preventDefault(); send(text)}}>
      <input value={text} onChange={e => setText(e.target.value)} maxLength={200} placeholder="Type a message" aria-label="Chat message" />
      <button type="submit" className="eoc-btn eoc-btn-go">Send</button>
    </form>
  </section>
}

function Waiting({sync, me, presence, game, since, onStart, onSolo, onBack}: {
  sync: FamilySync; me: string; presence: PresenceMap; game: string; since: number
  onStart: (room: string) => void; onSolo: () => void; onBack: () => void
}) {
  useNow(1000) // refresh who is here
  const info = games.find(g => g.id === game)!
  const ids = waitingIds(me, since, waitersFor(game, presence, sync.now()))
  const [start, setStart] = useState<GameStart | null>(null)
  useEffect(() => sync.watch<GameStart>(`games/${game}/start`, setStart), [sync, game])
  useEffect(() => {if (startIsForMe(start, me, since)) onStart(start!.room)}, [start, me, since, onStart])

  const starting = useRef(false)
  const begin = async (list: string[]) => {
    if (starting.current) return
    starting.current = true
    const at = sync.now(), room = newRoomId(game, at)
    const ok = await sync.claim<GameStart>(`games/${game}/start`, {room, players: list, at}, cur => startIsFree(cur, at))
    if (ok) await sync.set(`rooms/${room}`, newRoom(game, list, at))
    starting.current = false
  }
  const together = ids.length >= 2
  return <section className="eoc-paper gr-waiting">
    <p className="gr-waiting-game"><span aria-hidden="true">{info.emoji}</span> {info.name}</p>
    <h2>{together ? 'Ready to play together!' : 'Play now, or wait for family'}</h2>
    <p className="eoc-muted">{together ? 'Tap Start when everyone is here.' : 'Anyone who taps this game in the lobby shows up here.'}</p>
    <ul className="gr-waiting-people">
      {ids.map(id => {const p = playerById(id); return p && <li key={id}><Avatar player={p} size={56} /><span>{p.name}</span></li>})}
    </ul>
    <div className="gr-waiting-buttons">
      {together && <button type="button" className="eoc-btn eoc-btn-go gr-big-btn" onClick={() => begin(ids)}>Start with {ids.length} players</button>}
      <button type="button" className={`eoc-btn gr-big-btn${together ? '' : ' eoc-btn-go'}`} onClick={onSolo}>Play solo</button>
      <button type="button" className="eoc-btn gr-big-btn" onClick={onBack}>Lobby</button>
    </div>
  </section>
}
