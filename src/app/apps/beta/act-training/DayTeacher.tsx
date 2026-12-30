'use client'
import {useState} from 'react'
import Link from 'next/link'
import {goWord,localDateKey} from '@/lib/a2-go-word'
import {actSections} from '@/lib/act-day-word'
/** Shared teacher page for Training Days 2–8: the Skill Practice word (date + section + widget number, so student
 *  widgets check it with no server) and the widget information kept off the student screen. */
export default function DayTeacher({day,title,info,widget}:{day:number;title:string;info:{label:string;value:string}[];widget:number}){
 const [hour,setHour]=useState(''),[shown,setShown]=useState<{word:string;hour:string}|null>(null)
 return <main className="act-app actl-teacher">
  <p className="act-eyebrow">TEACHER · ACT TRAINING DAY {day}</p><h1>{title}</h1>
  <section className="act-paper actl-teacher-card"><h2>Skill Practice</h2><p>When the class reaches Skill Practice (after Beat the Defense), choose the section and press the button. Students type the word to open their 10-question set (70% to pass, a new set if not).</p>
   <div className="act-actions"><label>Section <select value={hour} onChange={e=>{setHour(e.target.value);setShown(null)}}><option value="">Choose</option>{actSections.map(x=><option key={x}>{x}</option>)}</select></label>
    {shown?<button type="button" className="act-btn" onClick={()=>setShown(null)}>Hide</button>:<button type="button" className="act-btn act-btn-go act-btn-big" disabled={!hour} onClick={()=>setShown({hour,word:goWord(localDateKey(),hour,widget)})}>Skill Practice</button>}</div>
   <p className="actl-teacher-word" aria-live="polite">{shown?<><strong>{shown.word}</strong><span>Section {shown.hour} · today only</span></>:<span>The word appears here in large letters.</span>}</p></section>
  <section className="act-paper actl-teacher-card"><h2>About this widget</h2><ul>{info.map(i=><li key={i.label}><b>{i.label}: </b>{i.value}</li>)}</ul>
   <p className="act-muted">Coming with the team league: a live monitor (who is on and which slide), help requests with problem highlighting, and live basketball scores.</p></section>
  <Link className="act-back" href={`/apps/beta/act-training-${day}`}>← Student widget</Link>
 </main>
}
