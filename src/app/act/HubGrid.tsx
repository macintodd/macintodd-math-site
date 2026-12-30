import Link from 'next/link'
import type {HubCard} from '@/lib/act-hub'
import '../apps/beta/act-pro/act-pro.css'
/** Start-page cards in the ACT Pro start page's look, shared by macintodd.net/act and its PreACT and Training Day pages. */
export default function HubGrid({eyebrow,title,lead,cards,children}:{eyebrow:string;title:string;lead:string;cards:readonly HubCard[];children?:React.ReactNode}){return <div className="shell pro-hub">
 <p className="pro-eyebrow">{eyebrow}</p>
 <h1>{title}</h1>
 <p className="pro-lead">{lead}</p>
 <ol className="pro-grid">{cards.map(c=><li key={c.href}><Link className="pro-card" href={c.href}><span className={`pro-count ${c.big.length>2?'pro-count-range':''}`}><b>{c.big}</b><small>{c.small}</small></span><span className="pro-text"><span className="pro-n">{c.eyebrow}</span><strong>{c.name}</strong><span>{c.text}</span></span><span className="pro-go">Start</span></Link></li>)}</ol>
 {children}
</div>}
