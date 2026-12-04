'use client'
import {usePathname} from 'next/navigation'
import type {ReactNode} from 'react'
import {isActivityPage} from '@/lib/site-navigation'
/** Styling boundary for the page title/navigation; no widget state or event handlers. */
export default function ActivityPageShell({children}:{children:ReactNode}){const path=usePathname();return <div data-activity={path.replace(/^\/apps\//,'')} className={isActivityPage(path)?'activity-page-shell':'apps-hub-shell'}>{children}</div>}
