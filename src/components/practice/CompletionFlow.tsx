'use client'
import {useEffect,useRef,useState} from 'react'
import type {CompletionDisplayState} from '@/lib/mathboard/display-mirror'
import Link from 'next/link'
import {classTimeSvg,schoolStamp,type ReportTiming} from '@/lib/class-time-report'
import {reportInfo} from '@/lib/scorecard'
import {useWidgetLanguage} from './BilingualWidget'
import {confidenceLabels,difficultyLabels,usePracticeReflection} from './PracticeReflection'
import SkillGoal from './SkillGoal'
import ScoreImageActions from './ScoreImageActions'
import './completion.css'
export type CompletionStat={label:string;value:string|number}
type Props={timing?:ReportTiming;slug:string;name:string;hour:string;completedAt?:string|number;score:string;stats:CompletionStat[];details?:string[];onReturn:()=>void;onSave?:()=>void;onImageSaved?:()=>void;headline?:string[];submissionInstructions?:string[];autoCreate?:boolean;readOnly?:boolean;mirror?:CompletionDisplayState|null;onMirrorChange?:(state:CompletionDisplayState)=>void;beforeRecord?:(reflection:{confidence:number;difficulty:number;question:string})=>Promise<string[]|void>}
/** All records are generated on this device. No student information is uploaded. */
export default function CompletionFlow({timing,slug,name,hour,completedAt,score,stats,details=[],onReturn,onSave,onImageSaved,headline=[],submissionInstructions=[],autoCreate=false,readOnly=false,mirror=null,onMirrorChange,beforeRecord}:Props){
 const {translate:t,displayText,language}=useWidgetLanguage(),show=displayText??t,info=reportInfo(slug)
 const [fallbackStamp]=useState(()=>new Date().toLocaleString()),stamp=completedAt?typeof completedAt==='number'?new Date(completedAt).toLocaleString():/^\d{4}-\d\d-\d\dT/.test(completedAt)?new Date(completedAt).toLocaleString():completedAt:fallbackStamp,identity=`${name}|${hour}|${stamp}`
 const [localRecord,setRecord]=useState<{image:string;language:string;identity:string}|null>(mirror?.record??null),[localNotice,setNotice]=useState(mirror?.notice??false),[localError,setError]=useState(mirror?.error??''),[notes,setNotes]=useState<string[]>([]),[busy,setBusy]=useState(false)
 const localReflection=usePracticeReflection(slug,identity,()=>setRecord(null),mirror)
 const reflection=readOnly&&mirror?{...localReflection,confidence:mirror.confidence,difficulty:mirror.difficulty}:localReflection,record=readOnly?mirror?.record??null:localRecord,notice=readOnly?mirror?.notice??false:localNotice,error=readOnly?mirror?.error??'':localError
 useEffect(()=>{if(readOnly||!onMirrorChange)return;onMirrorChange({confidence:localReflection.confidence,difficulty:localReflection.difficulty,record:localRecord,notice:localNotice,error:localError})},[readOnly,onMirrorChange,localReflection.confidence,localReflection.difficulty,localRecord,localNotice,localError])
 const recordGeneration=useRef({value:0})
 useEffect(()=>{const counter=recordGeneration.current;counter.value++;return()=>{counter.value++}},[reflection.confidence,reflection.difficulty,identity,language,timing?.startedAt,timing?.endedAt])
 const final=record?.language===language&&record.identity===identity?record:null
 async function createRecord(){
  if(readOnly)return
  if(!reflection.confidence||!reflection.difficulty){setNotice(true);return}
  const generation=recordGeneration.current.value
  // Optional step before the image (e.g. sending the result to MathBoard); its status lines are printed on the record.
  let extra:string[]=notes
  if(beforeRecord){if(busy)return;setBusy(true);try{extra=(await beforeRecord({confidence:reflection.confidence,difficulty:reflection.difficulty,question:reflection.question}))??[]}catch{extra=[]}finally{setBusy(false)}setNotes(extra)}
  if(generation!==recordGeneration.current.value)return
  try{
   const canvas=document.createElement('canvas');canvas.width=1500
   const context=canvas.getContext('2d');if(!context)throw Error('Canvas unavailable');const ctx:CanvasRenderingContext2D=context
   const rows:{text:string;x:number;y:number;size:number;color:string;bold:boolean;width:number}[]=[]
   function block(text:string,x:number,y:number,width:number,size:number,color='#111111',bold=false){ctx.font=`${bold?'bold ':''}${size}px Arial`;let line='';for(const word of text.split(/\s+/)){const next=line?`${line} ${word}`:word;if(line&&ctx.measureText(next).width>width){rows.push({text:line,x,y,size,color,bold,width});y+=size*1.4;line=word}else line=next}rows.push({text:line,x,y,size,color,bold,width});return y+size*1.5}
   let left=block(t(info.title),60,75,870,40,'#174d8c',true)
   left=block(`${t('Skill practiced:')} ${t(info.skill)}`,60,left+18,870,30,'#174d8c')
   // Optional large headline lines (for example the lesson section and its access code), in the final-score color
   headline.forEach((line,i)=>{left=block(t(line),60,left+(i?6:40),870,i?30:36,'#087366',true)})
   if(headline.length)left+=24
   let right=block(name,1010,75,430,36,'#653d91',true)
   right=block(`${t('Class hour')} ${hour}`,1010,right,430,24)
   right=block(stamp,1010,right,430,23)
   right=block(`${t('Final score')}: ${score}`,1010,right+12,430,36,'#087366',true)
   for(const stat of stats)right=block(`${t(stat.label)}: ${stat.value}`,1010,right,430,23)
   let y=Math.max(left,right)+50
   let timelineImage:HTMLImageElement|null=null,timelineY=0
   if(timing){y=block(`${t('Started')}: ${schoolStamp(timing.startedAt)}`,60,y,1380,25);y=block(`${t('Ended')}: ${schoolStamp(timing.endedAt)}`,60,y,1380,25);const chart=classTimeSvg(timing,hour,t);timelineY=y;timelineImage=new Image();timelineImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(chart.svg);await timelineImage.decode();y+=chart.height+24}
   y=block(t('Completion Record'),60,y,1380,32,'#174d8c',true)
   if(submissionInstructions.length){y=block(t('Turn in two things:'),60,y+20,1380,28,'#111111',true);for(const instruction of submissionInstructions)y=block(t(instruction),60,y+12,1380,26)}
   y=block(`1. ${t(reflection.question)}`,60,y+24,1380,30,'#111111',true)
   y=block(`${reflection.confidence}/5 — ${t(confidenceLabels[reflection.confidence-1])}`,60,y+4,1380,29)
   y=block(`2. ${t('How was this widget’s practice for you?')}`,60,y+32,1380,30,'#111111',true)
   y=block(`${reflection.difficulty}/5 — ${t(difficultyLabels[reflection.difficulty-1])}`,60,y+4,1380,29)
   for(const detail of [...details,...extra])y=block(t(detail),60,y+20,1380,23)
   canvas.height=Math.ceil(y+65);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1500,canvas.height);ctx.fillStyle='#174d8c';ctx.fillRect(0,0,1500,12)
   for(const row of rows){ctx.fillStyle=row.color;ctx.font=`${row.bold?'bold ':''}${row.size}px Arial`;ctx.fillText(row.text,row.x,row.y,row.width)}
   if(timelineImage)ctx.drawImage(timelineImage,60,timelineY,1380,timelineImage.height)
   if(generation!==recordGeneration.current.value)return
   setRecord({image:canvas.toDataURL('image/png'),language,identity});setError('')
  }catch{setError(t('The completion image could not be created. Please try again.'))}
 }
 // Deliberately run after each render: only a restored, rated record with no local image is prepared.
 useEffect(()=>{let active=true;if(autoCreate&&!readOnly&&!localRecord&&reflection.confidence&&reflection.difficulty)void Promise.resolve().then(()=>{if(active)createRecord()});return()=>{active=false}})
 function rating(kind:'confidence'|'difficulty'){
  const value=reflection[kind],labels=kind==='confidence'?confidenceLabels:difficultyLabels
  if(readOnly)return <p className="completion-rating-label">{'★'.repeat(value)}{'☆'.repeat(5-value)} · {value}/5 {value?show(labels[value-1]):''}</p>
  return <><div className="completion-stars" role="group" aria-label={show(kind==='confidence'?'Confidence rating':'Difficulty rating')}>{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={`${n}: ${show(labels[n-1])}`} aria-pressed={value===n} onClick={()=>reflection.rate(kind,n)}><span aria-hidden="true">{n<=value?'★':'☆'}</span><small>{n}</small></button>)}</div><p className="completion-rating-label">{value?`${value}/5 — ${show(labels[value-1])}`:show(kind==='confidence'?'1 = I need help · 5 = I can explain it':'1 = Too easy · 3 = Just right · 5 = Too difficult')}</p></>
 }
 return <main className={`completion-flow ${readOnly?'lp-external-display':''}`} inert={readOnly?true:undefined}><Link href="/apps">{show('← Practice apps')}</Link>{onSave&&<button type="button" className="completion-save" onClick={()=>{if(!readOnly)onSave()}}>{show('Stop & save progress')}</button>}{final?<section className="completion-record" aria-label={show('Completion Record')}><h1>{show('Completion Record')}</h1><p className="completion-instruction">{show('Save this final record. Open Google Classroom, attach the saved image, and turn it in.')}</p>{submissionInstructions.length>0&&<section className="completion-submission"><h2>{show('Turn in two things:')}</h2><ol>{submissionInstructions.map(text=><li key={text}>{show(text)}</li>)}</ol></section>}<div className="completion-actions"><ScoreImageActions image={final.image} filename={`${slug.replace(/\//g,'-')}-completion.png`} buttonLabel={show('Press to save image')} onSaved={onImageSaved}/><button type="button" onClick={()=>{if(!readOnly)onReturn()}}>{show('Return to practice')}</button></div>
 {notes.map(note=><p key={note} className="completion-note">{show(note)}</p>)}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img className="completion-image" src={final.image} alt={show('Final completion record including student name, date, time, score, and both reflection answers')}/></section>:<><header className="completion-header"><div><h1>{show(info.title)}</h1><p className="completion-skill"><b>{show('Skill practiced:')}</b> {show(info.skill)}</p>{headline.map((line,i)=><p key={i} className={`completion-headline ${i?'completion-headline-small':''}`}>{show(line)}</p>)}</div><aside className="completion-summary"><strong data-no-translate>{name}</strong><span>{show('Class hour')} {hour}</span><span data-no-translate>{stamp}</span><b className="completion-score">{show('Final score')}: {score}</b>{stats.map((stat,i)=><span key={i}>{show(stat.label)}: {stat.value}</span>)}</aside></header>{submissionInstructions.length>0&&<section className="completion-submission"><h2>{show('Turn in two things:')}</h2><ol>{submissionInstructions.map(text=><li key={text}>{show(text)}</li>)}</ol></section>}{timing&&<section className="completion-timing"><p><b>{show('Started')}:</b> <span data-no-translate>{schoolStamp(timing.startedAt)}</span></p><p><b>{show('Ended')}:</b> <span data-no-translate>{schoolStamp(timing.endedAt)}</span></p><div dangerouslySetInnerHTML={{__html:classTimeSvg(timing,hour,t).svg}}/></section>}<section className="completion-reflection"><h2>{show('Last step · Your reflection')}</h2><p>{show('Rate both questions. Then get the single completion record you will turn in.')}</p><button className="completion-continue" type="button" onClick={()=>{if(!readOnly)onReturn()}}>{show('Continue practice')}</button><div><h3>1. {show(reflection.question)}</h3>{rating('confidence')}</div><div><h3>2. {show('How was this widget’s practice for you?')}</h3>{rating('difficulty')}</div><button className="completion-primary" type="button" disabled={busy} onClick={createRecord}>{show(busy?'Sending to MathBoard…':'Get Completion Record')}</button>{error&&<p role="alert">{error}</p>}</section></>}{notice&&<SkillGoal readOnly={readOnly} headingText={show('Rate your skill and the practice before you can submit.')} eyebrow={show('Last step · Your reflection')} buttonLabel={show('Return to reflection')} onContinue={()=>setNotice(false)}><p>{show('Rate both questions. Then get the single completion record you will turn in.')}</p></SkillGoal>}</main>
}
