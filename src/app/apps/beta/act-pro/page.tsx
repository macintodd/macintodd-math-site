import Link from 'next/link'
import {actProTitle,proModules} from '@/lib/act-pro'
import './act-pro.css'
export const metadata={title:'ACT Pro Lab',description:'Six ACT math modules that follow the ACT reporting categories.'}
/** ACT Pro Lab start page: six modules in ACT's own categories. Modules without an href are not built yet. */
export default function ActPro(){return <main className="shell pro-hub">
 <p className="pro-eyebrow">45 questions · 50 minutes · 4 choices</p>
 <h1>{actProTitle}</h1>
 <p className="pro-lead">Pick a module. The big number is how many you’ll see on the real ACT.</p>
 <ol className="pro-grid">{proModules.map(m=>{const body=<><span className="pro-count"><b>{m.items}</b><small>questions</small></span><span className="pro-text"><span className="pro-n">Module {m.n}</span><strong>{m.name}</strong><span>{m.skills}</span></span><span className="pro-go">{m.href?'Start':'Coming soon'}</span></>
  return <li key={m.n}>{m.href?<Link className="pro-card" href={m.href}>{body}</Link>:<div className="pro-card pro-off">{body}</div>}</li>})}</ol>
 <p className="pro-note">Modules 1–5 cover 80% of the scored questions. The other 20% is Integrating Essential Skills: percents, rates, area and averages in multi-step problems. That is in Mixed Review, a timed test: 45 questions in 50 minutes, or 25 in 28.</p>
 <p><Link href="/apps/beta">← Beta apps</Link></p>
</main>}
