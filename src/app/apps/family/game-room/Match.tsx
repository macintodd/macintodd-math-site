'use client'
// Memory Match: turn over two cards, find a pair, and go again. Together (take turns) or solo.
import {useEffect, useRef, useState} from 'react'
import type {FamilySync} from '@/lib/family-game-room-sync'
import {playerById, onlinePlayers, type PresenceMap} from '@/lib/family-game-room'
import {
  cardSets, boardSizes, cardBacks, setById, sizeById, sizeFits, faceOf, firstMatchState, startMatch, flip, passTurn, pairsFound, MISS_SHOW_MS,
  type Face, type MatchState,
} from '@/lib/family-match'
import {geometricBurst} from '../../beta/eoc-algebra-2-review/Celebrate'
import {Avatar, useNow} from './GameRoom'
import {say} from './speech'
import Splash from './Splash'

const BACK_KEY = 'macintodd.family-game-room.card-back'
function useCardBack() {
  const [back, setBack] = useState('stars')
  useEffect(() => {try {const b = localStorage.getItem(BACK_KEY); if (b) queueMicrotask(() => setBack(b))} catch {}}, [])
  const choose = (id: string) => {setBack(id); try {localStorage.setItem(BACK_KEY, id)} catch {}}
  return [back, choose] as const
}

// ---------- Card faces ----------
function Dots({n}: {n: number}) {
  // Dice-style dot layouts on a 3×4 grid (positions as [col,row]).
  const layouts: Record<number, [number, number][]> = {
    1: [[1, 1.5]], 2: [[0, 0], [2, 3]], 3: [[0, 0], [1, 1.5], [2, 3]], 4: [[0, 0], [2, 0], [0, 3], [2, 3]], 5: [[0, 0], [2, 0], [1, 1.5], [0, 3], [2, 3]],
    6: [[0, 0], [2, 0], [0, 1.5], [2, 1.5], [0, 3], [2, 3]], 7: [[0, 0], [2, 0], [0, 1.5], [1, 1.5], [2, 1.5], [0, 3], [2, 3]],
    8: [[0, 0], [1, 0], [2, 0], [0, 1.5], [2, 1.5], [0, 3], [1, 3], [2, 3]], 9: [[0, 0], [1, 0], [2, 0], [0, 1.5], [1, 1.5], [2, 1.5], [0, 3], [1, 3], [2, 3]],
    10: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [1, 3], [2, 3]],
  }
  return <svg viewBox="-10 -10 120 150" className="mm-svg" aria-hidden="true">
    {(layouts[n] ?? []).map(([c, r], i) => <circle key={i} cx={c * 50} cy={r * 43} r={13} fill="#d7263d" />)}
  </svg>
}
function Shape({shape, color}: {shape: string; color?: string}) {
  const c = color ?? '#2f6fc0'
  switch (shape) {
    case 'flat-circle': return <svg viewBox="0 0 100 100" className="mm-svg"><circle cx={50} cy={50} r={40} fill={c} /></svg>
    case 'flat-square': return <svg viewBox="0 0 100 100" className="mm-svg"><rect x={12} y={12} width={76} height={76} rx={6} fill={c} /></svg>
    case 'flat-triangle': return <svg viewBox="0 0 100 100" className="mm-svg"><path d="M50 10 L92 88 L8 88 Z" fill={c} strokeLinejoin="round" /></svg>
    case 'triangles': return <svg viewBox="0 0 100 100" className="mm-svg mm-a-spin-slow"><path d="M50 12 L84 70 L16 70 Z" fill="none" stroke="#d7263d" strokeWidth={7} /><path d="M50 88 L16 30 L84 30 Z" fill="none" stroke="#2f6fc0" strokeWidth={7} /></svg>
    case 'circle': return <svg viewBox="0 0 100 100" className="mm-svg"><circle cx={50} cy={50} r={30} fill="#f08a1c" className="mm-a-grow" /></svg>
    case 'rects': return <svg viewBox="0 0 100 100" className="mm-svg">{[0, 1, 2].map(i => <rect key={i} x={10 + i * 28} y={20} width={22} height={60} rx={3} fill={['#2f9a3a', '#7a3fb0', '#f6c400'][i]} className="mm-a-flicker" style={{animationDelay: `${i * 0.25}s`}} />)}</svg>
    case 'square': return <svg viewBox="0 0 100 100" className="mm-svg mm-a-spin"><rect x={25} y={25} width={50} height={50} fill="#13908f" /></svg>
    case 'rings': return <svg viewBox="0 0 100 100" className="mm-svg">{[0, 1, 2].map(i => <circle key={i} cx={50} cy={50} r={14} fill="none" stroke="#2b4fc7" strokeWidth={5} className="mm-a-ripple" style={{animationDelay: `${i * 0.6}s`}} />)}</svg>
    case 'pinwheel': return <svg viewBox="0 0 100 100" className="mm-svg mm-a-spin">{['#d7263d', '#f6c400', '#2f9a3a', '#2f6fc0'].map((f, i) => <path key={i} d="M50 50 L50 10 Q75 20 50 50 Z" fill={f} transform={`rotate(${i * 90} 50 50)`} />)}<circle cx={50} cy={50} r={5} fill="#333" /></svg>
    default: return null
  }
}
export function CardFace({face}: {face: Face}) {
  if (face.dots) return <Dots n={face.dots} />
  if (face.shape) return <Shape shape={face.shape} color={face.color} />
  if (face.text) return <span className={`mm-text${face.text.length === 1 && face.text === face.text.toLowerCase() && /[a-z]/.test(face.text) ? ' mm-lower' : ''}`}>{face.text}</span>
  return <span className={`mm-emoji${face.anim ? ` mm-a-${face.anim}` : ''}`}>{face.emoji}</span>
}

// ---------- Board ----------
function Board({state, back, canFlip, onFlip}: {state: MatchState; back: string; canFlip: boolean; onFlip: (pos: number) => void}) {
  const size = sizeById(state.size), b = cardBacks.find(c => c.id === back) ?? cardBacks[0]
  return <div className="mm-board" style={{'--cols': size.cols, '--rows': size.rows} as React.CSSProperties}>
    {state.deck.map((card, pos) => {
      const up = state.up.includes(pos), matched = !!state.matched[pos], face = faceOf(state.set, card)
      return <button key={pos} type="button" className={`mm-card${up || matched ? ' mm-up' : ''}${matched ? ' mm-matched' : ''}`}
        aria-label={up || matched ? face.label : `Card ${pos + 1}`} disabled={!canFlip || up || matched} onClick={() => onFlip(pos)}>
        <span className="mm-inner">
          <span className="mm-back" style={{background: b.bg}}><span>{b.emoji}</span></span>
          <span className="mm-front">{(up || matched) && <CardFace face={face} />}</span>
        </span>
      </button>
    })}
  </div>
}

function Setup({state, canEdit, onChange, onStart, back, onBack, onLeave, leaveLabel}: {
  state: MatchState; canEdit: boolean; onChange: (s: Partial<MatchState>) => void; onStart: () => void; back: string; onBack: (id: string) => void; onLeave: () => void; leaveLabel: string
}) {
  const set = setById(state.set)
  return <section className="eoc-paper mm-setup">
    <div className="mm-setup-top">
      <h2>{canEdit ? 'Pick your cards' : `${playerById(state.turn)?.name ?? 'The host'} is picking the cards…`}</h2>
      <button type="button" className="eoc-btn gr-leave" onClick={onLeave}>{leaveLabel}</button>
    </div>
    <div className="mm-choice-row" role="group" aria-label="Card pictures">
      {cardSets.map(s => <button key={s.id} type="button" className={`mm-choice${s.id === state.set ? ' mm-on' : ''}`} disabled={!canEdit}
        onClick={() => onChange({set: s.id, size: sizeFits(s, sizeById(state.size)) ? state.size : '4x5'})}>
        <span className="mm-choice-pic">{s.icon}</span>{s.name}
      </button>)}
    </div>
    <div className="mm-choice-row" role="group" aria-label="How many cards">
      {boardSizes.map(z => <button key={z.id} type="button" className={`mm-choice mm-size${z.id === state.size ? ' mm-on' : ''}`} disabled={!canEdit || !sizeFits(set, z)} onClick={() => onChange({size: z.id})}>
        <span className="mm-size-grid" style={{gridTemplateColumns: `repeat(${z.cols},1fr)`}}>{Array.from({length: z.cols * z.rows}, (_, i) => <i key={i} />)}</span>
        {z.rows} × {z.cols}<small>{z.pairs} pairs</small>
      </button>)}
    </div>
    <p className="mm-label">Your card backs <small>(just on this device)</small></p>
    <div className="mm-choice-row mm-backs" role="group" aria-label="Card backs">
      {cardBacks.map(c => <button key={c.id} type="button" className={`mm-back-choice${c.id === back ? ' mm-on' : ''}`} onClick={() => onBack(c.id)} aria-label={c.name}>
        <span className="mm-back" style={{background: c.bg}}><span>{c.emoji}</span></span><small>{c.name}</small>
      </button>)}
    </div>
    {canEdit && <button type="button" className="eoc-btn eoc-btn-go gr-big-btn" onClick={onStart}>Deal the cards!</button>}
  </section>
}

// ---------- Together ----------
type Room = {game: string; roster: string[]; state: MatchState}

export function MatchTogether({sync, me, room, presence, onLeave}: {sync: FamilySync; me: string; room: string; presence: PresenceMap; onLeave: () => void}) {
  const [data, setData] = useState<Room | null>(null)
  const [back, setBack] = useCardBack()
  const [intro, setIntro] = useState(true)
  const now = useNow(500)
  const boardRef = useRef<HTMLDivElement>(null)
  useEffect(() => sync.watch<Room>(`rooms/${room}`, setData), [sync, room])
  const state = data?.state, roster = data?.roster ?? []
  const here = new Set(onlinePlayers(presence, now).filter(x => x.presence.room === room).map(x => x.player.id))
  here.add(me)
  const host = roster.find(id => here.has(id)) ?? roster[0]

  // After a miss, the cards stay up for a moment, then the turn passes (whoever is still here does it if the player left).
  const stuck = !!state && state.phase === 'playing' && state.up.length === 2 && (now - state.at > MISS_SHOW_MS && state.turn === me || now - state.at > MISS_SHOW_MS + 2500)
  useEffect(() => {if (stuck && state) sync.set(`rooms/${room}/state`, passTurn(state, roster, here, sync.now()))})
  const matchedCount = state ? Object.keys(state.matched).length : 0
  useEffect(() => {if (matchedCount) requestAnimationFrame(() => geometricBurst(boardRef.current?.querySelector('.mm-matched:last-of-type') ?? boardRef.current, 14))}, [matchedCount])

  if (!data || !state) return <p className="eoc-muted">Shuffling the cards…</p>
  if (intro) return <div className="mm-wrap"><Splash game="match" onGo={() => setIntro(false)} autoMs={9000} /></div>
  const save = (s: MatchState) => sync.set(`rooms/${room}/state`, s)
  const myTurn = state.turn === me, turnPlayer = playerById(state.turn)
  function onFlip(pos: number) {
    const r = state && flip(state, pos, me, sync.now())
    if (!r) return
    save(r.state)
    if (r.outcome === 'match') {sync.increment(`scores/${me}/matchPairs`, 1); say('A match! Go again.')}
  }
  const ranking = [...roster].sort((a, b) => pairsFound(state, b) - pairsFound(state, a))
  const best = pairsFound(state, ranking[0])
  const winners = ranking.filter(id => pairsFound(state, id) === best)

  if (state.phase === 'setup') return <div className="mm-wrap">
    <Setup state={{...state, turn: host}} canEdit={host === me} back={back} onBack={setBack}
      onChange={c => save({...state, ...c})} onStart={() => save(startMatch({...state, turn: host}, Math.random, sync.now()))} onLeave={onLeave} leaveLabel="Leave" />
  </div>

  return <div className="gr-game mm-game">
    <div ref={boardRef} className="mm-board-wrap">
      <Board state={state} back={back} canFlip={myTurn && state.phase === 'playing'} onFlip={onFlip} />
    </div>
    <aside className="eoc-paper gr-side mm-side">
      <div className="gr-side-top"><p className="gr-round">Memory Match</p><button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Leave</button></div>
      {state.phase === 'playing' && <div className={`mm-turn${myTurn ? ' mm-my-turn' : ''}`}>
        {turnPlayer && <Avatar player={turnPlayer} size={44} />}
        <strong>{myTurn ? 'Your turn!' : `${turnPlayer?.name}'s turn`}</strong>
        <span>{myTurn ? 'Turn over two cards.' : 'Watch closely and remember!'}</span>
      </div>}
      {state.phase === 'done' && <div className="mm-turn mm-my-turn">
        <strong>{winners.length > 1 ? "It's a tie!" : `${winners[0] === me ? 'You' : playerById(winners[0])?.name} won!`}</strong>
        {host === me && <button type="button" className="eoc-btn eoc-btn-go" onClick={() => save({...state, phase: 'setup', turn: host})}>Play again</button>}
      </div>}
      <ul className="mm-scores">
        {ranking.map(id => {const p = playerById(id); return p && <li key={id} className={id === state.turn && state.phase === 'playing' ? 'mm-current' : ''}>
          <Avatar player={p} size={30} faded={!here.has(id)} /><span>{p.name}</span><strong>{pairsFound(state, id)}</strong>
        </li>})}
      </ul>
      {!here.has(state.turn) && state.phase === 'playing' && <button type="button" className="eoc-btn" onClick={() => save(passTurn(state, roster, here, sync.now()))}>Skip {turnPlayer?.name}&apos;s turn</button>}
    </aside>
  </div>
}

// ---------- Solo ----------
export function MatchSolo({sync, me, onLeave}: {sync: FamilySync; me: string; onLeave: () => void}) {
  const [state, setState] = useState<MatchState>(() => firstMatchState([me], 0))
  const [back, setBack] = useCardBack()
  const [intro, setIntro] = useState(true)
  const boardRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {if (timer.current) clearTimeout(timer.current)}, [])
  function onFlip(pos: number) {
    const r = flip(state, pos, me)
    if (!r) return
    setState(r.state)
    if (r.outcome === 'match') {
      requestAnimationFrame(() => geometricBurst(boardRef.current, 14))
      sync.increment(`scores/${me}/matchPairs`, 1)
      say(r.state.phase === 'done' ? 'You found them all!' : 'A match!')
    }
    if (r.outcome === 'miss') timer.current = setTimeout(() => setState(s => ({...s, up: []})), MISS_SHOW_MS)
  }
  if (intro) return <div className="mm-wrap"><Splash game="match-solo" onGo={() => setIntro(false)} autoMs={9000} /></div>
  if (state.phase === 'setup') return <div className="mm-wrap">
    <Setup state={state} canEdit back={back} onBack={setBack} onChange={c => setState(s => ({...s, ...c}))} onStart={() => setState(s => startMatch(s))} onLeave={onLeave} leaveLabel="Lobby" />
  </div>
  const pairs = sizeById(state.size).pairs
  return <div className="gr-game mm-game">
    <div ref={boardRef} className="mm-board-wrap"><Board state={state} back={back} canFlip={state.phase === 'playing'} onFlip={onFlip} /></div>
    <aside className="eoc-paper gr-side mm-side">
      <div className="gr-side-top"><p className="gr-round">Memory Match · solo</p><button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Lobby</button></div>
      <div className="mm-turn mm-my-turn">
        <strong>{state.phase === 'done' ? 'You found them all!' : 'Find the pairs!'}</strong>
        <span>Pairs: {Object.keys(state.matched).length / 2} of {pairs}</span>
        <span>Tries: {state.tries}</span>
      </div>
      {state.phase === 'done' && <button type="button" className="eoc-btn eoc-btn-go" onClick={() => setState(s => ({...s, phase: 'setup'}))}>Play again</button>}
    </aside>
  </div>
}
