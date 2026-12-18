'use client'
import Link from 'next/link'
import {Fragment,useEffect,useState} from 'react'
import {dueAt,dueLabel,typeCount,types,xpTitle} from '@/lib/s1-extra-practice'
import {connectXp,fmtTime,reportCsv,reportRows,sessionMinutes,type TeacherData,type XpBackend,type XpUser} from '@/lib/s1-extra-practice-store'

/** Teacher report for 1st Semester Extra Practice. Opens only for a Google account listed in extraPracticeTeachers
 *  (the database rules refuse everyone else). Download the CSV, then delete the records from the server. */
type State='loading'|'signin'|'not-teacher'|'ready'|'error'
export default function Teacher(){
 const [b,setB]=useState<XpBackend|null>(null),[user,setUser]=useState<XpUser|null>(null),[state,setState]=useState<State>('loading'),[data,setData]=useState<TeacherData|null>(null)
 const [msg,setMsg]=useState(''),[open,setOpen]=useState<string|null>(null),[confirm,setConfirm]=useState(''),[onlyDistrict,setOnlyDistrict]=useState(true)

 async function load(back:XpBackend,u:XpUser){
  setUser(u);setMsg('')
  if(!(await back.isTeacher(u.uid))){setState('not-teacher');return}
  try{setData(await back.loadAll());setState('ready')}catch{setState('error');setMsg('The records could not be loaded.')}
 }
 useEffect(()=>{let live=true;connectXp().then(back=>{if(!live)return;setB(back);const u=back.user();if(u)void load(back,u);else setState('signin')}).catch(()=>{if(live){setState('error');setMsg('The sign-in service could not load.')}});return()=>{live=false}},[])
 async function signIn(){if(!b)return;try{await load(b,await b.signIn())}catch{setMsg('Google sign-in did not finish.')}}
 function download(){
  if(!data)return
  const blob=new Blob([reportCsv(data,dueAt)],{type:'text/csv'}),a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=`s1-extra-practice-${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 async function deleteAll(){if(!b||confirm!=='DELETE')return;try{await b.deleteAll();setData({students:{},sessions:{}});setConfirm('');setMsg('All records were deleted from the server.')}catch{setMsg('Delete failed.')}}

 const rows=data?reportRows(data,dueAt).filter(r=>!onlyDistrict||/@dps61\.(net|org)$/i.test(r.email)):[]
 return <main className="eoc-app xp-app xp-teacher">
  <header className="eoc-header"><div><Link href="/apps/beta/s1-extra-practice" className="eoc-back">← Student page</Link><p className="eoc-eyebrow">TEACHER REPORT · DUE {dueLabel.toUpperCase()}</p><div className="eoc-title-row"><h1>{xpTitle}</h1></div></div>
   {user&&<div className="eoc-identity"><strong data-no-translate>{user.name}</strong><span data-no-translate>{user.email}</span><button type="button" className="eoc-btn eoc-btn-small" onClick={async()=>{await b?.signOut();setUser(null);setData(null);setState('signin')}}>Sign out</button></div>}
  </header>
  <section className="eoc-paper xp-teacher-body">
   {state==='loading'&&<p role="status">Loading…</p>}
   {state==='signin'&&<><p>Sign in with the Google account that is set up as the teacher.</p><button type="button" className="xp-google" onClick={signIn}><span>Sign in with Google</span></button></>}
   {state==='not-teacher'&&user&&<div role="alert"><p><strong>This Google account is not set up as the teacher.</strong> To allow it, one time only:</p>
    <ol><li>Open the Firebase console for <b>card-clash-ccb27</b> → Realtime Database → Data.</li><li>Add a child at the top named <code>extraPracticeTeachers</code> (if it is not there).</li><li>Inside it, add the key <code data-no-translate>{user.uid}</code> with the value <code>true</code> (a boolean).</li><li>Reload this page.</li></ol></div>}
   {msg&&<p role="status" className="eoc-error">{msg}</p>}
   {state==='ready'&&data&&<>
    <div className="xp-teacher-tools">
     <p><b>{rows.length}</b> student{rows.length===1?'':'s'} · score = types passed out of {typeCount} · <b>by Jan 8</b> counts types passed before midnight on {dueLabel} (Central); later passes are marked late.</p>
     <label><input type="checkbox" checked={onlyDistrict} onChange={e=>setOnlyDistrict(e.target.checked)}/> Only @dps61 accounts</label>
     <button type="button" className="eoc-btn eoc-btn-go" onClick={download}>Download spreadsheet (CSV)</button>
     <button type="button" className="eoc-btn" onClick={()=>b&&user&&load(b,user)}>Refresh</button>
    </div>
    <div className="xp-table-wrap"><table className="xp-table">
     <thead><tr><th scope="col">Student</th><th scope="col">By Jan 8</th><th scope="col">Now</th><th scope="col">Late</th><th scope="col">Minutes</th><th scope="col">Sign-ins</th><th scope="col">Finished</th><th scope="col">Last active</th><th scope="col">Reflections</th></tr></thead>
     <tbody>{rows.map(r=><Fragment key={r.uid}><tr>
      <th scope="row"><button type="button" className="xp-row-btn" aria-expanded={open===r.uid} onClick={()=>setOpen(open===r.uid?null:r.uid)}>{open===r.uid?'▾':'▸'} <span data-no-translate>{r.name}</span></button><small data-no-translate>{r.email}</small></th>
      <td>{r.passedByDue}/{typeCount}</td><td><b>{r.passedNow}/{typeCount}</b></td><td>{r.late||''}</td><td>{r.minutes}</td><td>{r.sessions.length}</td><td>{fmtTime(r.finishedAt)}</td><td>{fmtTime(r.updatedAt)}</td>
      <td>{r.reflections?`Can do it ${r.reflections.confidence}/5 · Difficulty ${r.reflections.difficulty}/5`:''}</td></tr>
      {open===r.uid&&<tr className="xp-detail"><td colSpan={9}>
       <h3>Tries per type</h3>
       <div className="xp-grid">{r.types.map((t,i)=>{const tries=t?(t.triesToPass??t.tries):0,ok=!!t?.passedAt,late=ok&&t!.passedAt!>dueAt
        return <div key={i} className={`xp-cell ${ok?'xp-cell-pass':''} ${late?'xp-cell-late':''}`} title={types[i].title}><b>{i+1}</b><span>{t?`${tries} ${tries===1?'try':'tries'}`:'—'}</span>{ok&&<small>{late?'late ':''}{fmtTime(t!.passedAt)}</small>}{tries>7&&<em aria-label="more than 7 tries">!</em>}{t&&(t.hints+t.dhints)>0&&<small>{`help ×${t.hints+t.dhints}`}</small>}</div>})}</div>
       <h3>Sign-in log</h3>
       <ul className="xp-sessions">{r.sessions.map((s,i)=><li key={i}>{fmtTime(s.start)} to {fmtTime(s.end??s.last)}{s.end?'':' (last activity)'} · {sessionMinutes(s)} min</li>)}</ul>
      </td></tr>}</Fragment>)}</tbody>
    </table></div>
    <details className="xp-danger"><summary>Delete every record from the server</summary>
     <p>Download the spreadsheet first and save it to your school Google Drive. This removes every student record and sign-in log for this widget from Firebase. It cannot be undone.</p>
     <label>Type DELETE to confirm <input value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="off"/></label>
     <button type="button" className="eoc-btn" disabled={confirm!=='DELETE'} onClick={deleteAll}>Delete all records</button>
    </details>
   </>}
  </section>
 </main>
}
