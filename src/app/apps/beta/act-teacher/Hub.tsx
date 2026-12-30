'use client'
import {useEffect,useState} from 'react'
import {actTeachers,codeSummary,connectActCodes,parseCodeList,scoresCsv,type ActCodesBackend,type CodeRow,type StudentCode,type TeacherId} from '@/lib/act-codes'
import {skillsCsv} from '@/lib/act-skills'

/* ACT Teacher Hub (teacher plan, Dec 29 2026). Each teacher signs in with their own teacher code (checked by the Firebase
   rules, not on the device), pastes the "Codes for app (no names)" list from their Google Sheet, and later downloads
   scores to import back into that sheet. No student names ever come here. */
const SESSION='act-teacher-hub'
export default function Hub(){
 const [backend,setBackend]=useState<ActCodesBackend|null>(null),[status,setStatus]=useState<'connecting'|'ready'|'offline'>('connecting')
 const [teacher,setTeacher]=useState<TeacherId|null>(null),[pick,setPick]=useState<TeacherId>('todd'),[code,setCode]=useState(''),[error,setError]=useState('')
 const [paste,setPaste]=useState(''),[preview,setPreview]=useState<{rows:CodeRow[];bad:string[]}|null>(null),[codes,setCodes]=useState<Record<string,StudentCode>|null>(null),[note,setNote]=useState(''),[scoreNote,setScoreNote]=useState(''),[skillNote,setSkillNote]=useState(''),[busy,setBusy]=useState(false)

 useEffect(()=>{let live=true
  connectActCodes().then(async b=>{if(!live)return;setBackend(b);setStatus('ready')
   const saved=sessionStorage.getItem(SESSION) as TeacherId|null
   if(saved)try{setCodes(await b.listCodes());setTeacher(saved)}catch{sessionStorage.removeItem(SESSION)}
  }).catch(()=>{if(live)setStatus('offline')})
  return()=>{live=false}},[])

 async function signIn(){if(!backend||busy)return;setBusy(true);setError('')
  const ok=await backend.signInTeacher(pick,code)
  if(ok){sessionStorage.setItem(SESSION,pick);setTeacher(pick);setCode('');try{setCodes(await backend.listCodes())}catch{setCodes({})}}
  else setError('That teacher code does not match. Check the code and the name, then try again.')
  setBusy(false)}
 async function signOut(){sessionStorage.removeItem(SESSION);setTeacher(null);setCodes(null);setPreview(null);setPaste('');await backend?.signOutTeacher().catch(()=>{})}
 async function save(){if(!backend||!preview?.rows.length||busy)return;setBusy(true);setNote('')
  try{await backend.saveCodes(preview.rows);setCodes(await backend.listCodes());setNote(`Saved ${preview.rows.length} code${preview.rows.length===1?'':'s'}. Students can use them now.`);setPreview(null);setPaste('')}
  catch{setNote('Could not save. Check your connection and that the Firebase rules are published, then try again.')}
  setBusy(false)}

 function saveFile(name:string,csv:string){const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download=`${name}-${new Date().toISOString().slice(0,10)}.csv`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 async function downloadSkills(){if(!backend||busy)return;setBusy(true);setSkillNote('')
  try{const [list,tree]=await Promise.all([backend.listCodes(),backend.listSkills()]),n=Object.keys(tree).length
   if(n){saveFile('act-skill-data',skillsCsv(list,tree));setSkillNote(`Downloaded skill data for ${n} student${n===1?'':'s'}. In your sheet choose Access codes › Analyze data and pick this file.`)}
   else setSkillNote('No skill data yet. It starts when a student with an access code checks an answer.')
  }catch{setSkillNote('Could not download. Check your connection and that the Firebase rules are published.')}
  setBusy(false)}

 async function download(){if(!backend||busy)return;setBusy(true);setScoreNote('')
  try{
   const [list,progress]=await Promise.all([backend.listCodes(),backend.listProgress()])
   saveFile('preact-scores',scoresCsv(list,progress))
   setScoreNote(`Downloaded scores for ${Object.keys(list).length} codes. In your sheet choose Access codes › Import scores and pick this file.`)
  }catch{setScoreNote('Could not download. Check your connection and that the Firebase rules are published.')}
  setBusy(false)}

 const name=actTeachers.find(t=>t.id===teacher)?.name
 if(status!=='ready'||!teacher)return <main className="hub">
  <header className="hub-head"><p className="hub-eyebrow">PREACT MARCH MADNESS</p><h1>Teacher Hub</h1></header>
  <section className="hub-card hub-signin">
   <h2>Teacher sign-in</h2>
   {status==='connecting'&&<p className="hub-muted">Connecting…</p>}
   {status==='offline'&&<p className="hub-error" role="alert">Can’t reach the score server. Check the internet connection and reload.</p>}
   {status==='ready'&&<form onSubmit={e=>{e.preventDefault();void signIn()}}>
    <label>Teacher<select value={pick} onChange={e=>setPick(e.target.value as TeacherId)}>{actTeachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
    <label>Teacher code<input value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX"/></label>
    <button type="submit" className="hub-btn hub-go" disabled={busy||!code.trim()}>{busy?'Checking…':'Sign in'}</button>
    {error&&<p className="hub-error" role="alert">{error}</p>}
   </form>}
  </section>
 </main>

 const summary=codes?codeSummary(codes):[]
 return <main className="hub">
  <header className="hub-head"><div><p className="hub-eyebrow">PREACT MARCH MADNESS</p><h1>Teacher Hub · {name}</h1></div><button type="button" className="hub-btn" onClick={()=>void signOut()}>Sign out</button></header>
  <section className="hub-card">
   <h2>1. Add student codes</h2>
   <p>In your Google Sheet choose <b>Access codes › Make code list for the app (no names)</b>. Copy everything on that tab and paste it here.</p>
   <textarea value={paste} onChange={e=>{setPaste(e.target.value);setPreview(null);setNote('')}} rows={8} spellCheck={false} placeholder={'Access code\tSection\tTeacher\nK7QM4P\t2\tTodd'}/>
   <div className="hub-actions">
    <button type="button" className="hub-btn" disabled={!paste.trim()} onClick={()=>setPreview(parseCodeList(paste,teacher))}>Check the list</button>
    {preview&&preview.rows.length>0&&<button type="button" className="hub-btn hub-go" disabled={busy} onClick={()=>void save()}>{busy?'Saving…':`Save ${preview.rows.length} code${preview.rows.length===1?'':'s'}`}</button>}
   </div>
   {preview&&<p className={preview.bad.length?'hub-warn':'hub-ok'}>{preview.rows.length} code{preview.rows.length===1?'':'s'} ready.{preview.bad.length?` ${preview.bad.length} line${preview.bad.length===1?'':'s'} skipped (not a code): ${preview.bad.slice(0,3).join(' · ')}${preview.bad.length>3?' …':''}`:''}</p>}
   {note&&<p className="hub-ok" role="status">{note}</p>}
  </section>
  <section className="hub-card">
   <h2>2. Codes saved</h2>
   {!summary.length?<p className="hub-muted">No codes yet.</p>:<table className="hub-table"><thead><tr><th>Teacher</th><th>Section</th><th>Codes</th></tr></thead><tbody>{summary.map(r=><tr key={r.teacher+r.section}><td>{actTeachers.find(t=>t.id===r.teacher)?.name??r.teacher}</td><td>{r.section}</td><td>{r.count}</td></tr>)}</tbody></table>}
   <p className="hub-muted">Total: {Object.keys(codes??{}).length}</p>
  </section>
  <section className="hub-card">
   <h2>3. Download scores</h2>
   <p>Downloads a scores file (no names). In your Google Sheet choose <b>Access codes › Import scores</b> and pick the file: scores land next to each student’s name, with a header saying what each number is.</p>
   <button type="button" className="hub-btn hub-go" disabled={busy} onClick={()=>void download()}>{busy?'Working…':'Download scores'}</button>
   {scoreNote&&<p className="hub-ok" role="status">{scoreNote}</p>}
  </section>
  <section className="hub-card">
   <h2>4. See who needs help with what</h2>
   <p>Downloads tries, misses and hints for every problem type (no names). In your Google Sheet choose <b>Access codes › Analyze data</b> and pick the file.</p>
   <button type="button" className="hub-btn hub-go" disabled={busy} onClick={()=>void downloadSkills()}>{busy?'Working…':'Download skill data'}</button>
   {skillNote&&<p className="hub-ok" role="status">{skillNote}</p>}
  </section>
 </main>
}
