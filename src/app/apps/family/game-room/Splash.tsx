'use client'
// "How to play" screen shown in big letters before each game starts (read aloud too).
import {useEffect, useRef, type ReactNode} from 'react'
import {say} from './speech'

export const howTo: Record<string, {title: string; emoji: string; steps: string[]}> = {
  ispy: {title: 'I Spy at the Zoo', emoji: '🔎', steps: ['The spy picks something on the zoo map.', 'Listen to the clue.', 'Ask questions, then tap to guess!']},
  'ispy-solo': {title: 'I Spy at the Zoo', emoji: '🔎', steps: ['The zoo picks something secret.', 'Listen to the clue.', 'Ask questions, then tap to guess!']},
  match: {title: 'Memory Match', emoji: '🃏', steps: ['Tap two cards.', 'Same picture? Keep them and go again!', 'Different? Next player’s turn.']},
  'match-solo': {title: 'Memory Match', emoji: '🃏', steps: ['Tap two cards.', 'Same picture? You keep them!', 'Find all the pairs.']},
  draw: {title: 'Draw & Guess', emoji: '🖍️', steps: ['Draw the object you are given.', 'Other players guess what it is.']},
  'draw-solo': {title: 'Draw & Guess', emoji: '🖍️', steps: ['Draw the object you are given.', 'Tap “I’m done!” when you finish.']},
}

export default function Splash({game, onGo, goLabel = "Let's play!", waiting, autoMs, children}: {
  game: string; onGo?: () => void; goLabel?: string; waiting?: string; autoMs?: number; children?: ReactNode
}) {
  const info = howTo[game]
  // Keep it brief: some games move on by themselves after a few seconds.
  const go = useRef(onGo)
  useEffect(() => {go.current = onGo})
  const canGo = !!onGo
  useEffect(() => {if (!autoMs || !canGo) return; const t = setTimeout(() => go.current?.(), autoMs); return () => clearTimeout(t)}, [autoMs, canGo])
  const spoken = useRef(false)
  useEffect(() => {
    if (spoken.current || !info) return
    spoken.current = true
    say(`${info.title}. ${info.steps.map((s, i) => `${i + 1}. ${s}`).join(' ')}`)
  }, [info])
  if (!info) return null
  return <section className="eoc-paper gr-splash" aria-label={`How to play ${info.title}`}>
    <p className="gr-splash-title"><span aria-hidden="true">{info.emoji}</span> {info.title}</p>
    <ol className="gr-splash-steps">{info.steps.map((s, i) => <li key={i}><b>{i + 1}</b><span>{s}</span></li>)}</ol>
    {children}
    {onGo ? <button type="button" className="eoc-btn eoc-btn-go gr-big-btn gr-splash-go" onClick={onGo}>{goLabel}</button>
      : waiting && <p className="gr-hint">{waiting}</p>}
  </section>
}
