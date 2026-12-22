'use client'
// Draw & Guess: one person draws a secret word, everyone else gets one guess from a list. Together or solo (draw for fun).
import {useEffect, useRef, useState} from 'react'
import type {FamilySync} from '@/lib/family-game-room-sync'
import {playerById, onlinePlayers, type PresenceMap} from '@/lib/family-game-room'
import {
  REVEAL_MS, emojiFor, newDrawRound, nextDrawer, roundOver, drawPoints, pickWord, timerChoices,
  type DrawState, type DrawGuess, type Stroke,
} from '@/lib/family-draw'
import {geometricBurst} from '../../beta/eoc-algebra-2-review/Celebrate'
import {Avatar, useNow} from './GameRoom'
import {say} from './speech'
import Splash from './Splash'

const W = 1000, H = 800 // drawing coordinates (5:4, close to the space beside the side panel on an iPad)
const palette = ['#222222', '#d7263d', '#f08a1c', '#f6c400', '#2f9a3a', '#2f6fc0', '#7a3fb0', '#8a5a2b', '#f39cc4', '#ffffff']
const widths = [{w: 6, label: 'Thin'}, {w: 16, label: 'Medium'}, {w: 34, label: 'Thick'}]

// ---------- Canvas ----------
function DrawCanvas({strokes, canDraw, color, width, onStroke}: {strokes: Stroke[]; canDraw: boolean; color: string; width: number; onStroke: (s: Stroke) => void}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useRef<{p: number[]; sent: number; last: number} | null>(null)
  // Draw everything that has been sent (and anything still being drawn on this device).
  function paint() {
    const cv = ref.current, ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    let start = 0
    strokes.forEach((s, i) => {if (s.clear) start = i + 1})
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    const line = (s: Stroke) => {
      if (!s.p || s.p.length < 2) return
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.fillStyle = s.c
      if (s.p.length === 2) {ctx.beginPath(); ctx.arc(s.p[0], s.p[1], s.w / 2, 0, Math.PI * 2); ctx.fill(); return}
      ctx.beginPath(); ctx.moveTo(s.p[0], s.p[1])
      for (let i = 2; i < s.p.length; i += 2) ctx.lineTo(s.p[i], s.p[i + 1])
      ctx.stroke()
    }
    strokes.slice(start).forEach(line)
    if (live.current) line({c: color, w: width, p: live.current.p.slice(live.current.sent)})
  }
  useEffect(paint)
  const point = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]
  }
  // Send the line in short pieces so others see it appear while it is being drawn.
  const flush = (force = false) => {
    const l = live.current
    if (!l) return
    const pts = l.p.slice(l.sent)
    if (pts.length >= 2 && (force || Date.now() - l.last > 200)) {
      onStroke({c: color, w: width, p: pts})
      l.sent = Math.max(0, l.p.length - 2); l.last = Date.now()
    }
  }
  return <canvas ref={ref} width={W} height={H} className={`dg-canvas${canDraw ? ' dg-can-draw' : ''}`} aria-label={canDraw ? 'Drawing area' : 'The drawing'}
    onPointerDown={e => {if (!canDraw) return; e.currentTarget.setPointerCapture(e.pointerId); live.current = {p: point(e), sent: 0, last: Date.now()}; paint()}}
    onPointerMove={e => {if (!live.current) return; live.current.p.push(...point(e)); paint(); flush()}}
    onPointerUp={() => {flush(true); live.current = null}}
    onPointerCancel={() => {flush(true); live.current = null}} />
}

function Timer({start, ms, now}: {start: number; ms: number; now: number}) {
  if (!ms) return <div className="dg-timer dg-no-timer"><span>No timer · draw as long as you like</span></div>
  const left = Math.max(0, start + ms - now), secs = Math.ceil(left / 1000)
  return <div className={`dg-timer${secs <= 10 ? ' dg-timer-low' : ''}`} role="timer">
    <div className="dg-timer-bar" style={{width: `${(left / ms) * 100}%`}} />
    <span>⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>
  </div>
}
function TimerPicker({value, onPick, disabled}: {value: number; onPick: (ms: number) => void; disabled?: boolean}) {
  return <div className="dg-timer-pick" role="group" aria-label="Drawing timer">
    {timerChoices.map(t => <button key={t.ms} type="button" disabled={disabled} className={`mm-choice${t.ms === value ? ' mm-on' : ''}`} onClick={() => onPick(t.ms)}>
      <span className="mm-choice-pic">{t.ms === 0 ? '♾️' : '⏱'}</span>{t.label}
    </button>)}
  </div>
}

function Tools({color, setColor, width, setWidth, onClear}: {color: string; setColor: (c: string) => void; width: number; setWidth: (w: number) => void; onClear: () => void}) {
  return <div className="dg-tools">
    <div className="dg-colors">{palette.map(c => <button key={c} type="button" aria-label={`Color ${c}`} className={`dg-color${c === color ? ' dg-on' : ''}`} style={{background: c}} onClick={() => setColor(c)} />)}</div>
    <div className="dg-widths">
      {widths.map(x => <button key={x.w} type="button" aria-label={x.label} className={`dg-width${x.w === width ? ' dg-on' : ''}`} onClick={() => setWidth(x.w)}><i style={{width: x.w / 1.6 + 4, height: x.w / 1.6 + 4}} /></button>)}
      <button type="button" className="eoc-btn dg-clear" onClick={onClear}>🧽 Clear</button>
    </div>
  </div>
}

// ---------- Together ----------
type Round = {guesses?: Record<string, DrawGuess>; strokes?: Record<string, Stroke>}
type Room = {game: string; roster: string[]; state: DrawState; scores?: Record<string, number>; rounds?: Record<string, Round>}

export function DrawTogether({sync, me, room, presence, onLeave}: {sync: FamilySync; me: string; room: string; presence: PresenceMap; onLeave: () => void}) {
  const [data, setData] = useState<Room | null>(null)
  const [color, setColor] = useState(palette[0]), [width, setWidth] = useState(widths[1].w)
  const now = useNow(250)
  const wrapRef = useRef<HTMLDivElement>(null)
  useEffect(() => sync.watch<Room>(`rooms/${room}`, setData), [sync, room])
  const state = data?.state, roster = data?.roster ?? []
  const here = new Set(onlinePlayers(presence, now).filter(x => x.presence.room === room).map(x => x.player.id))
  here.add(me)
  const round: Round = (state && data?.rounds?.[String(state.round)]) || {}
  const guesses = round.guesses ?? {}
  const strokes = Object.entries(round.strokes ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([, s]) => s)
  // The drawer runs the clock; if the drawer left, the first person still here does.
  const leader = state && here.has(state.drawer) ? state.drawer : roster.find(id => here.has(id))
  const tNow = sync.now()
  const over = !!state && roundOver(state, guesses, roster, here, tNow)
  const nextDue = !!state && state.phase === 'reveal' && tNow - state.at > REVEAL_MS
  const busy = useRef('')
  useEffect(() => {
    if (!state || leader !== me) return
    const key = `${state.round}:${state.phase}`
    if (over && busy.current !== key) {
      busy.current = key
      reveal()
    }
    if (nextDue && busy.current !== key) {
      busy.current = key
      sync.set(`rooms/${room}/state`, newDrawRound(roster, nextDrawer(roster, state.drawer, here), state.round + 1, state.used, sync.now(), state.timerMs))
    }
  })
  function reveal() {
    if (!state || state.phase !== 'drawing') return
    const {points} = drawPoints(state, guesses)
    sync.update({[`rooms/${room}/state/phase`]: 'reveal', [`rooms/${room}/state/at`]: sync.now()})
    for (const [id, n] of Object.entries(points)) {sync.increment(`rooms/${room}/scores/${id}`, n); sync.increment(`scores/${id}/drawPoints`, n)}
  }
  // Cheer when the answer is shown.
  const phase = state?.phase, roundNo = state?.round
  useEffect(() => {
    if (phase !== 'reveal' || !state) return
    const mine = guesses[me]
    say(`It was ${state.word}!`)
    if (mine?.choice === state.word || (state.drawer === me && drawPoints(state, guesses).right.length)) requestAnimationFrame(() => geometricBurst(wrapRef.current, 24))
  }, [phase, roundNo]) // eslint-disable-line react-hooks/exhaustive-deps
  // Tell the drawer their word.
  useEffect(() => {if (phase === 'drawing' && state?.drawer === me) say(`Draw: ${state.word}!`)}, [phase, roundNo]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!data || !state) return <p className="eoc-muted">Getting the crayons…</p>
  if (state.phase === 'intro') {
    const host = roster.find(id => here.has(id)) ?? roster[0], isHost = host === me
    return <div className="mm-wrap">
      <Splash game="draw" onGo={isHost ? () => sync.set(`rooms/${room}/state`, newDrawRound(roster, nextDrawer(roster, state.drawer, here), 1, [], sync.now(), state.timerMs)) : undefined}
        waiting={`Waiting for ${playerById(host)?.name} to start…`}>
        <p className="gr-hint">{isHost ? 'Pick the drawing timer:' : 'Drawing timer:'}</p>
        <TimerPicker value={state.timerMs} disabled={!isHost} onPick={ms => sync.set(`rooms/${room}/state/timerMs`, ms)} />
      </Splash>
      <button type="button" className="eoc-btn" onClick={onLeave}>Leave</button>
    </div>
  }
  const rBase = `rooms/${room}/rounds/${state.round}`
  const isDrawer = state.drawer === me, drawer = playerById(state.drawer)
  const myGuess = guesses[me]
  const addStroke = (s: Stroke) => {sync.push(`${rBase}/strokes`, s)}
  const guess = (choice: string) => {if (!myGuess && !isDrawer && state.phase === 'drawing') sync.set(`${rBase}/guesses/${me}`, {choice, at: sync.now()} satisfies DrawGuess)}
  const result = state.phase === 'reveal' ? drawPoints(state, guesses) : null

  return <div className="gr-game dg-game" ref={wrapRef}>
    <div className="dg-stage">
      <DrawCanvas strokes={strokes} canDraw={isDrawer && state.phase === 'drawing'} color={color} width={width} onStroke={addStroke} />
      {state.phase === 'drawing' && <Timer start={state.at} ms={state.timerMs} now={tNow} />}
    </div>
    <aside className="eoc-paper gr-side dg-side">
      <div className="gr-side-top">
        <ul className="gr-roster">{roster.map(id => {const p = playerById(id); return p && <li key={id} className={id === state.drawer ? 'gr-is-spy' : ''}>
          <Avatar player={p} size={30} faded={!here.has(id)} /><span>{p.name.split(' ').slice(-1)[0]}{id === state.drawer ? ' ✏️' : guesses[id] ? ' ✔' : ''}</span><strong>{data.scores?.[id] ?? 0}</strong>
        </li>})}</ul>
        <button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Leave</button>
      </div>
      <p className="gr-round">Round {state.round}</p>
      {state.phase === 'drawing' && (isDrawer ? <>
        <div className="dg-word">
          <span className="dg-word-pic">{emojiFor(state.word)}</span>
          <div><small>Draw this! Shh, it&apos;s a secret.</small><strong>{state.word}</strong></div>
        </div>
        <Tools color={color} setColor={setColor} width={width} setWidth={setWidth} onClear={() => addStroke({c: '', w: 0, p: [], clear: true})} />
        <button type="button" className="gr-link" onClick={reveal}>Done? Show everyone the answer</button>
      </> : <>
        <h2>{drawer?.name} is drawing…</h2>
        <p className="gr-hint">{myGuess ? `You picked ${myGuess.choice}. Wait for the others!` : 'What is it? You get one guess!'}</p>
        <div className="dg-choices">
          {state.choices.map(c => <button key={c} type="button" className={`dg-choice${myGuess?.choice === c ? ' dg-on' : ''}`} disabled={!!myGuess} onClick={() => guess(c)}>
            <span>{emojiFor(c)}</span>{c}
          </button>)}
        </div>
      </>)}
      {state.phase === 'reveal' && result && <div className="gr-done">
        <span className="gr-secret-emoji">{emojiFor(state.word)}</span>
        <h2>It was {state.word}!</h2>
        <p>{result.right.length ? `${result.right.map(id => id === me ? 'You' : playerById(id)?.name).join(', ')} got it!` : 'Nobody guessed it this time.'}</p>
        <p className="gr-hint">Next drawer: {playerById(nextDrawer(roster, state.drawer, here))?.name}</p>
      </div>}
    </aside>
  </div>
}

// ---------- Solo: draw for fun ----------
export function DrawSolo({sync, me, onLeave}: {sync: FamilySync; me: string; onLeave: () => void}) {
  const [word, setWord] = useState(() => pickWord([]))
  const [used, setUsed] = useState<string[]>([])
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [timerMs, setTimerMs] = useState(60_000)
  const [intro, setIntro] = useState(true)
  const [done, setDone] = useState(false)
  const [color, setColor] = useState(palette[0]), [width, setWidth] = useState(widths[1].w)
  const now = useNow(250)
  const wrapRef = useRef<HTMLDivElement>(null)
  const timeUp = !intro && timerMs > 0 && now - startedAt >= timerMs
  useEffect(() => {if (!intro) say(`Draw: ${word}!`)}, [word, intro])
  function finish() {
    setDone(true)
    requestAnimationFrame(() => geometricBurst(wrapRef.current, 24))
    say('What a great drawing!')
    sync.increment(`scores/${me}/drawSolo`, 1)
  }
  function next() {
    const nextUsed = [...used, word].slice(-20)
    setUsed(nextUsed); setWord(pickWord(nextUsed)); setStrokes([]); setDone(false); setStartedAt(Date.now())
  }
  const finished = done || timeUp
  if (intro) return <div className="mm-wrap">
    <Splash game="draw-solo" onGo={() => {setIntro(false); setStartedAt(Date.now())}}>
      <p className="gr-hint">Pick the drawing timer:</p>
      <TimerPicker value={timerMs} onPick={setTimerMs} />
    </Splash>
    <button type="button" className="eoc-btn" onClick={onLeave}>Lobby</button>
  </div>
  return <div className="gr-game dg-game" ref={wrapRef}>
    <div className="dg-stage">
      <DrawCanvas strokes={strokes} canDraw={!finished} color={color} width={width} onStroke={s => setStrokes(list => [...list, s])} />
      {!finished && <Timer start={startedAt} ms={timerMs} now={now} />}
    </div>
    <aside className="eoc-paper gr-side dg-side">
      <div className="gr-side-top"><p className="gr-round">Draw & Guess · solo</p><button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Lobby</button></div>
      <div className="dg-word"><span className="dg-word-pic">{emojiFor(word)}</span><div><small>Draw this!</small><strong>{word}</strong></div></div>
      {!finished && <Tools color={color} setColor={setColor} width={width} setWidth={setWidth} onClear={() => setStrokes(list => [...list, {c: '', w: 0, p: [], clear: true}])} />}
      {!finished ? <button type="button" className="eoc-btn eoc-btn-go gr-big-btn" onClick={finish}>I&apos;m done!</button>
        : <div className="gr-done"><h2>{done ? 'Great drawing!' : "Time's up!"}</h2>
          <button type="button" className="eoc-btn eoc-btn-go gr-big-btn" onClick={next}>Next word</button></div>}
    </aside>
  </div>
}
