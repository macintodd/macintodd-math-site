'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {isActivityPage} from '@/lib/site-navigation'
const links=[{href:'/courses/algebra-2',label:'Algebra 2'},{href:'/courses/precalculus',label:'Precalculus'},{href:'/apps',label:'Practice apps'},{href:'/resources',label:'Resources'}]
export default function SiteNavigation(){
 const path=usePathname(),home=path==='/',activity=isActivityPage(path)
 return <header className="site-navigation" data-kind={activity?'activity':home?'home':'site'}><div className="site-navigation-inner"><Link className="site-home-link" href="/" aria-label="Macintodd home"><span className="site-wordmark">macintodd.net</span></Link><nav aria-label="Main navigation">{links.filter(link=>home?!link.href.startsWith('/courses/'):activity?link.href!=='/resources':true).map(link=>{const selected=path===link.href||path.startsWith(link.href+'/');return <Link key={link.href} href={link.href} aria-current={selected?path===link.href?'page':'location':undefined}>{link.label}</Link>})}</nav></div></header>
}
