'use client'
// I Spy at the Zoo: together (one person is the spy) or solo (the computer is the spy).
import {useEffect, useRef, useState} from 'react'
import type {FamilySync} from '@/lib/family-game-room-sync'
import {
  playerById, onlinePlayers, itemById, itemLabel, spyLine, clueChoices, clueText, questionGroups, tagWords, answerQuestion,
  nextRound, soloRound, cluesShown,
  type IspyState, type IspyGuess, type IspyQuestion, type PresenceMap, type Clue, type Tag, type SoloRound,
} from '@/lib/family-game-room'
import {CorrectStamp, geometricBurst} from '../../beta/eoc-algebra-2-review/Celebrate'
import ZooMap from './ZooMap'
import {Avatar, useNow} from './GameRoom'

const FOUND_PAUSE_MS = 6000

function say(text: string, on: boolean) {
  if (!on || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1; u.pitch = 1.1; window.speechSynthesis.speak(u)} catch {}
}

function SoundButton({on, toggle}: {on: boolean; toggle: () => void}) {
  return <button type="button" className={`eoc-btn gr-sound${on ? ' gr-on' : ''}`} onClick={toggle} aria-pressed={on} aria-label="Read clues out loud">{on ? '🔊' : '🔈'}</button>
}

function SpyBubble({lines, onSpeak}: {lines: string[]; onSpeak: () => void}) {
  return <div className="gr-bubble" aria-live="polite">
    {lines.map((l, i) => <p key={i}>{i > 0 && <span className="gr-bubble-more">And… </span>}{l}</p>)}
    <button type="button" className="gr-link" onClick={onSpeak}>Read it to me</button>
  </div>
}

function QuestionButtons({onAsk, asked}: {onAsk: (tag: Tag) => void; asked: Tag[]}) {
  const groups = questionGroups()
  return <details className="gr-questions" open>
    <summary>Ask a question</summary>
    {Object.entries(groups).map(([name, tags]) => <div key={name} className="gr-q-row">
      <span>{name}</span>
      {tags.map(t => <button key={t} type="button" disabled={asked.includes(t)} onClick={() => onAsk(t)}>{tagWords[t].ask}</button>)}
    </div>)}
  </details>
}

// ---------------- Together ----------------
type Room = {game: string; roster: string[]; state: IspyState; scores?: Record<string, number>; rounds?: Record<string, {guesses?: Record<string, IspyGuess>; questions?: Record<string, IspyQuestion>}>}

export function IspyTogether({sync, me, room, presence, onLeave, onSolo}: {
  sync: FamilySync; me: string; room: string; presence: PresenceMap; onLeave: () => void; onSolo: () => void
}) {
  const [data, setData] = useState<Room | null>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const [choices, setChoices] = useState<Clue[]>([])
  const [typed, setTyped] = useState('')
  const [sound, setSound] = useState(true)
  const now = useNow(500)
  const mapRef = useRef<HTMLDivElement>(null)
  useEffect(() => sync.watch<Room>(`rooms/${room}`, setData), [sync, room])

  const state = data?.state
  const roster = data?.roster ?? []
  const round = data?.rounds?.[String(state?.round ?? 0)] ?? {}
  const guesses = Object.entries(round.guesses ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([, g]) => g)
  const questions = Object.entries(round.questions ?? {}).sort(([a], [b]) => a.localeCompare(b))
  const secret = itemById(state?.secret)
  const spy = playerById(state?.spy)
  const isSpy = state?.spy === me
  const here = new Set(onlinePlayers(presence, now).filter(x => x.presence.room === room).map(x => x.player.id))
  here.add(me)
  const lines = secret && state ? state.clues.map(c => spyLine(c, secret)) : []

  // Read each new clue out loud.
  const spoken = useRef('')
  useEffect(() => {
    const key = `${state?.round}:${lines.length}`
    if (state?.phase === 'guessing' && lines.length && spoken.current !== key) {spoken.current = key; if (!isSpy) say(lines[lines.length - 1], sound)}
  })
  // A new round clears the spy's private pick.
  const roundNo = state?.round
  useEffect(() => {queueMicrotask(() => {setChosen(null); setChoices([])})}, [roundNo])
  // Celebrate when it's found.
  const [stamp, setStamp] = useState(0)
  const phase = state?.phase
  useEffect(() => {if (phase === 'found') {queueMicrotask(() => setStamp(k => k + 1)); requestAnimationFrame(() => geometricBurst(mapRef.current, 30))}}, [phase, roundNo])
  // The finder (or the spy, after giving up) moves everyone to the next round after a short pause.
  const advanceBy = state?.phase === 'found' ? state.finder : state?.phase === 'gave-up' ? state.spy : null
  const due = !!state && advanceBy === me && now - state.at > FOUND_PAUSE_MS
  useEffect(() => {if (due && state) nextRoundNow()})

  if (!data || !state) return <p className="eoc-muted">Getting the zoo ready…</p>

  const base = `rooms/${room}`, rBase = `${base}/rounds/${state.round}`
  function nextRoundNow() {
    if (!state) return
    sync.set(`${base}/state`, nextRound(state, roster, here, sync.now()))
  }
  function pick(id: string) {
    if (!state) return
    if (isSpy && state.phase === 'picking') {
      const item = itemById(id)!
      setChosen(id); setChoices(clueChoices(item))
      return
    }
    if (!isSpy && state.phase === 'guessing' && secret && !guesses.some(g => g.item === id)) {
      const right = id === secret.id, at = sync.now()
      sync.push(`${rBase}/guesses`, {by: me, item: id, right, at} satisfies IspyGuess)
      if (right) {
        sync.update({[`${base}/state/phase`]: 'found', [`${base}/state/finder`]: me, [`${base}/state/at`]: at})
        sync.increment(`${base}/scores/${me}`, 1)
        sync.increment(`scores/${me}/ispyFinds`, 1)
      }
    }
  }
  function chooseClue(clue: Clue) {
    if (!chosen) return
    if (state) sync.set(`${base}/state`, {...state, phase: 'guessing', secret: chosen, clues: [clue], at: sync.now()} satisfies IspyState)
  }
  function addClue(clue: Clue) {sync.set(`${base}/state/clues`, [...(state?.clues ?? []), clue])}
  function giveUp() {sync.update({[`${base}/state/phase`]: 'gave-up', [`${base}/state/at`]: sync.now()})}
  function ask(text: string, tag?: Tag) {
    const clean = text.replace(/\s+/g, ' ').trim().slice(0, 120)
    if (!clean) return
    sync.push(`${rBase}/questions`, {by: me, text: clean, tag: tag ?? null, answer: null, at: sync.now()} satisfies IspyQuestion)
    setTyped('')
  }
  const answer = (key: string, a: 'yes' | 'no') => sync.set(`${rBase}/questions/${key}/answer`, a)

  const wrong = guesses.filter(g => !g.right).map(g => g.item)
  const done = state.phase === 'found' || state.phase === 'gave-up'
  const finder = playerById(state.finder)
  const othersHere = roster.filter(id => id !== me && here.has(id))
  const moreClues = secret ? [...secret.tags, 'letter' as const].filter(c => !state.clues.includes(c)).slice(0, 3) : []
  const askedTags = questions.map(([, q]) => q.tag).filter((t): t is Tag => !!t)

  return <div className="gr-game">
    <div className="gr-map-wrap" ref={mapRef}>
      <ZooMap onPick={pick} disabled={done || (isSpy ? state.phase !== 'picking' : state.phase !== 'guessing')}
        wrong={wrong} found={done ? state.secret : null} chosen={isSpy ? (chosen ?? state.secret) : null} />
      {stamp > 0 && state.phase === 'found' && <CorrectStamp key={stamp} label="FOUND IT!" />}
    </div>
    <aside className="eoc-paper gr-side">
      <div className="gr-side-top">
        <ul className="gr-roster">
          {roster.map(id => {const p = playerById(id); return p && <li key={id} className={id === state.spy ? 'gr-is-spy' : ''}>
            <Avatar player={p} size={30} faded={!here.has(id)} />
            <span>{p.name.split(' ').slice(-1)[0]}{id === state.spy ? ' 🔎' : ''}</span>
            <strong>{data.scores?.[id] ?? 0}</strong>
          </li>})}
        </ul>
        <SoundButton on={sound} toggle={() => setSound(s => !s)} />
      </div>
      <p className="gr-round">Round {state.round}</p>

      {othersHere.length === 0 && <div className="gr-alone">
        <p>Everyone else has left the game.</p>
        <button type="button" className="eoc-btn eoc-btn-go" onClick={onSolo}>Keep playing solo</button>
      </div>}

      {state.phase === 'picking' && (isSpy ? <>
        <h2>You&apos;re the spy!</h2>
        {!chosen && <p className="gr-hint">Tap something on the zoo map. Don&apos;t tell anyone what it is!</p>}
        {chosen && <>
          <div className="gr-secret"><span className="gr-secret-emoji">{itemById(chosen)!.emoji}</span><span>You picked <strong>{itemLabel(itemById(chosen)!)}</strong></span></div>
          <p className="gr-hint">Choose your clue:</p>
          <div className="gr-clue-choices">
            {choices.map((c, i) => <button key={c} type="button" className="eoc-btn gr-clue-btn" onClick={() => chooseClue(c)}>
              <b>{'abc'[i]}.</b> Something that {clueText(c, itemById(chosen)!)}
            </button>)}
          </div>
          <button type="button" className="gr-link" onClick={() => {setChosen(null); setChoices([])}}>Pick something else</button>
        </>}
      </> : <>
        <h2>{spy?.name} is the spy</h2>
        <p className="gr-hint">{spy?.name} is secretly picking something on the map… 👀</p>
      </>)}

      {state.phase === 'guessing' && secret && <>
        <SpyBubble lines={lines} onSpeak={() => say(lines.join(' '), true)} />
        {isSpy ? <>
          <div className="gr-secret gr-secret-small"><span className="gr-secret-emoji">{secret.emoji}</span><span>Your secret: <strong>{itemLabel(secret)}</strong></span></div>
          {moreClues.length > 0 && <div className="gr-more-clues"><span>Give another clue:</span>
            {moreClues.map(c => <button key={c} type="button" onClick={() => addClue(c)}>Something that {clueText(c, secret)}</button>)}
          </div>}
        </> : <p className="gr-hint">Tap the map to guess. Ask questions to get more clues!</p>}

        <ol className="gr-qa">
          {questions.map(([key, q]) => {const who = playerById(q.by); return <li key={key}>
            <span><b>{who?.name}:</b> {q.text}</span>
            {q.answer ? <em className={q.answer === 'yes' ? 'gr-yes' : 'gr-no'}>{q.answer === 'yes' ? 'Yes!' : 'No'}</em>
              : isSpy ? <span className="gr-answer-btns">
                <button type="button" onClick={() => answer(key, 'yes')}>Yes</button>
                <button type="button" onClick={() => answer(key, 'no')}>No</button>
                {q.tag && <small>(Hint: {answerQuestion(q.tag, secret) ? 'yes' : 'no'})</small>}
              </span> : <em className="gr-wait">waiting…</em>}
          </li>})}
          {guesses.filter(g => !g.right).map((g, i) => <li key={`g${i}`} className="gr-guess-line">
            <span><b>{playerById(g.by)?.name}</b> guessed {itemById(g.item)?.emoji} {itemById(g.item)?.name}</span><em className="gr-no">Nope</em>
          </li>)}
        </ol>
        {!isSpy && <>
          <QuestionButtons asked={askedTags} onAsk={t => ask(tagWords[t].ask, t)} />
          <form className="gr-chat-form" onSubmit={e => {e.preventDefault(); ask(typed)}}>
            <input value={typed} onChange={e => setTyped(e.target.value)} maxLength={120} placeholder="Or type a yes/no question" aria-label="Your question" />
            <button type="submit" className="eoc-btn">Ask</button>
          </form>
        </>}
        {isSpy && <button type="button" className="gr-link" onClick={giveUp}>Nobody can find it? Show everyone</button>}
      </>}

      {done && secret && <div className="gr-done">
        <span className="gr-secret-emoji">{secret.emoji}</span>
        <h2>{state.phase === 'found' ? `${finder?.id === me ? 'You' : finder?.name} found it!` : 'Here it is!'}</h2>
        <p>It was <strong>{itemLabel(secret)}</strong>.</p>
        <button type="button" className="eoc-btn eoc-btn-go" onClick={nextRoundNow}>Next round</button>
      </div>}

      <button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Leave game</button>
    </aside>
  </div>
}

// ---------------- Solo ----------------
export function IspySolo({sync, me, onLeave}: {sync: FamilySync; me: string; onLeave: () => void}) {
  const [r, setR] = useState<SoloRound>(() => soloRound(null))
  const [finds, setFinds] = useState(0)
  const [sound, setSound] = useState(true)
  const [stamp, setStamp] = useState(0)
  const [gaveUp, setGaveUp] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  const secret = itemById(r.secret)!
  const shown = r.found ? r.clues.length : cluesShown(r.wrong.length)
  const lines = r.clues.slice(0, shown).map(c => spyLine(c, secret))
  const spoken = useRef('')
  useEffect(() => {
    const key = `${r.secret}:${shown}`
    if (!r.found && spoken.current !== key) {spoken.current = key; say(lines[lines.length - 1], sound)}
  })

  function guess(id: string) {
    if (r.found || r.wrong.includes(id)) return
    if (id === r.secret) {
      setR({...r, found: true}); setFinds(f => f + 1); setStamp(k => k + 1)
      requestAnimationFrame(() => geometricBurst(mapRef.current, 30))
      say(`Yes! You found ${itemLabel(secret)}!`, sound)
      sync.increment(`scores/${me}/ispySolo`, 1)
    } else {
      setR({...r, wrong: [...r.wrong, id]})
      say('Not that one. Try again!', sound)
    }
  }
  const ask = (tag: Tag) => {if (!r.asked.includes(tag)) setR({...r, asked: [...r.asked, tag]})}
  const player = playerById(me)

  return <div className="gr-game">
    <div className="gr-map-wrap" ref={mapRef}>
      <ZooMap onPick={guess} disabled={r.found} wrong={r.wrong} found={r.found ? r.secret : null} />
      {stamp > 0 && r.found && <CorrectStamp key={stamp} label="FOUND IT!" />}
    </div>
    <aside className="eoc-paper gr-side">
      <div className="gr-side-top">
        <p className="gr-solo-score">{player && <Avatar player={player} size={30} />} Found: <strong>{finds}</strong></p>
        <SoundButton on={sound} toggle={() => setSound(s => !s)} />
      </div>
      <p className="gr-round">Solo · the zoo is the spy</p>
      {!r.found ? <>
        <SpyBubble lines={lines} onSpeak={() => say(lines.join(' '), true)} />
        <p className="gr-hint">Tap the map to guess.{shown < 3 ? ' Every 2 misses gets you another clue.' : ''}</p>
        <ol className="gr-qa">
          {r.asked.map(t => <li key={t}><span>{tagWords[t].ask}</span><em className={answerQuestion(t, secret) ? 'gr-yes' : 'gr-no'}>{answerQuestion(t, secret) ? 'Yes!' : 'No'}</em></li>)}
        </ol>
        <QuestionButtons asked={r.asked} onAsk={ask} />
        {r.wrong.length >= 6 && <button type="button" className="gr-link" onClick={() => {setR({...r, found: true}); setGaveUp(true)}}>Show me the answer</button>}
      </> : <div className="gr-done">
        <span className="gr-secret-emoji">{secret.emoji}</span>
        <h2>{gaveUp ? 'Here it is!' : 'You found it!'}</h2>
        <p>It was <strong>{itemLabel(secret)}</strong>{gaveUp ? '.' : r.wrong.length ? ` (${r.wrong.length + 1} guesses)` : ' on the first try!'}</p>
        <button type="button" className="eoc-btn eoc-btn-go" onClick={() => {setR(soloRound(r.secret)); setStamp(0); setGaveUp(false)}}>Play again</button>
      </div>}
      <button type="button" className="eoc-btn gr-leave" onClick={onLeave}>Back to lobby</button>
    </aside>
  </div>
}
