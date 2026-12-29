'use client'
import {useEffect,useRef,useState} from 'react'
import {codeName,connectActCodes,normalizeCode} from '@/lib/act-codes'

/* Student access code on the start screen (teacher plan, Dec 29 2026). Replaces first name / last name / class hour.
   The code comes from the teacher's printed card. The widget shows the student's random code name ("Cosmic Panda") and
   section; scores post under the code. The code is remembered on this device for next time. */
export type CodeIdentity={first:string;last:string;hour:string;code?:string}
const KEY='macintodd.act-code'
type Check='idle'|'checking'|'ok'|'unknown'|'offline'
export default function CodeSignIn({value,onChange,show}:{value:CodeIdentity;onChange:(next:CodeIdentity)=>void;show:(s:string)=>string}){
 const [text,setText]=useState(value.code??''),[check,setCheck]=useState<Check>(value.code&&value.first?'ok':'idle'),asked=useRef('')
 async function verify(raw:string){
  const code=normalizeCode(raw);if(!code||asked.current===code)return
  asked.current=code;setCheck('checking')
  try{
   const b=await connectActCodes(),found=await b.checkCode(code)
   if(asked.current!==code)return
   if(!found){setCheck('unknown');onChange({first:'',last:'',hour:''});return}
   localStorage.setItem(KEY,code);setCheck('ok');onChange({first:codeName(code),last:'',hour:found.section,code})
  }catch{
   // Server unreachable: practice still works with the code name; the section is unknown
   if(asked.current!==code)return
   localStorage.setItem(KEY,code);setCheck('offline');onChange({first:codeName(code),last:'',hour:'',code})
  }
 }
 useEffect(()=>{if(value.code)return;void Promise.resolve().then(()=>{const saved=localStorage.getItem(KEY);if(saved){setText(saved);void verify(saved)}})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on the start screen
 },[])
 function type(v:string){const clean=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);setText(clean);if(clean.length<6){asked.current='';if(check!=='idle'){setCheck('idle');onChange({first:'',last:'',hour:''})}}else void verify(clean)}
 const valid=normalizeCode(text)
 return <div className="code-signin">
  <label htmlFor="act-code">{show('Your access code')}</label>
  <input id="act-code" name="code" value={text} onChange={e=>type(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} inputMode="text" maxLength={8} placeholder="K7QM4P" aria-describedby="act-code-help" data-no-translate/>
  <p id="act-code-help" className={`code-status code-${check}`} role="status">
   {check==='idle'&&(text.length===6&&!valid?show('Codes do not use 0, O, 1, I or L. Check your card.'):show('Type the 6-character code from your card.'))}
   {check==='checking'&&show('Checking…')}
   {check==='ok'&&<>{show('You are')} <b data-no-translate>{value.first}</b>{value.hour&&<> · {show('Section')} <b data-no-translate>{value.hour}</b></>}</>}
   {check==='unknown'&&show('That code is not on the list. Check your card or ask your teacher.')}
   {check==='offline'&&<>{show('You are')} <b data-no-translate>{value.first}</b>. {show('The score server is offline, so scores stay on this device.')}</>}
  </p>
 </div>
}
