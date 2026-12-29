'use client'
import {useEffect,useRef,useState} from 'react'
import {codeName,connectActCodes,normalizeCode} from '@/lib/act-codes'

/* Start screen sign-in (teacher plan, Dec 29 2026): the student's own first and last name, then the access code from the
   teacher's printed card. The NAME stays on this device only: it is shown on the widget so teachers can identify students
   walking around the room, and never goes to Firebase. The scoreboards show the code's random code name ("Cosmic Panda");
   the section comes from the code list; scores post under the code. The code is remembered on this device for next time. */
export type CodeIdentity={first:string;last:string;hour:string;code?:string}
const KEY='macintodd.act-code'
type Check='idle'|'checking'|'ok'|'unknown'|'offline'
export default function CodeSignIn({value,onChange,show}:{value:CodeIdentity;onChange:(patch:Partial<CodeIdentity>)=>void;show:(s:string)=>string}){
 const [text,setText]=useState(value.code??''),[check,setCheck]=useState<Check>(value.code&&value.hour?'ok':'idle'),asked=useRef('')
 async function verify(raw:string){
  const code=normalizeCode(raw);if(!code||asked.current===code)return
  asked.current=code;setCheck('checking')
  try{
   const b=await connectActCodes(),found=await b.checkCode(code)
   if(asked.current!==code)return
   if(!found){setCheck('unknown');onChange({hour:'',code:undefined});return}
   localStorage.setItem(KEY,code);setCheck('ok');onChange({hour:found.section,code})
  }catch{
   // Server unreachable: practice still works with the code name; the section is unknown
   if(asked.current!==code)return
   localStorage.setItem(KEY,code);setCheck('offline');onChange({hour:'',code})
  }
 }
 useEffect(()=>{if(value.code)return;void Promise.resolve().then(()=>{const saved=localStorage.getItem(KEY);if(saved){setText(saved);void verify(saved)}})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on the start screen
 },[])
 function type(v:string){const clean=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);setText(clean);if(clean.length<6){asked.current='';if(check!=='idle'){setCheck('idle');onChange({hour:'',code:undefined})}}else void verify(clean)}
 const valid=normalizeCode(text),alias=value.code?codeName(value.code):''
 return <div className="code-signin">
  <div className="skill-welcome-fields code-names">{(['first','last'] as const).map(f=><label key={f}>{show(f==='first'?'First name':'Last name')}
   <input required maxLength={40} autoComplete="off" name={f} value={value[f]} onChange={e=>onChange({[f]:e.target.value})} data-no-translate/></label>)}</div>
  <p className="code-private">{show('Your name stays on this iPad. It is never sent anywhere.')}</p>
  <label htmlFor="act-code">{show('Your access code')}</label>
  <input id="act-code" name="code" value={text} onChange={e=>type(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} inputMode="text" maxLength={8} placeholder="K7QM4P" aria-describedby="act-code-help" data-no-translate/>
  <p id="act-code-help" className={`code-status code-${check}`} role="status">
   {check==='idle'&&(text.length===6&&!valid?show('Codes do not use 0, O, 1, I or L. Check your card.'):show('Type the 6-character code from your card.'))}
   {check==='checking'&&show('Checking…')}
   {check==='ok'&&<>{show('Your scoreboard name')}: <b data-no-translate>{alias}</b>{value.hour&&<> · {show('Section')} <b data-no-translate>{value.hour}</b></>}</>}
   {check==='unknown'&&show('That code is not on the list. Check your card or ask your teacher.')}
   {check==='offline'&&<>{show('Your scoreboard name')}: <b data-no-translate>{alias}</b>. {show('The score server is offline, so scores stay on this device.')}</>}
  </p>
 </div>
}
