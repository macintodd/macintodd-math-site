'use client'
import Link from 'next/link'
import {dueLabel,xpTitle} from '@/lib/s1-extra-practice'

/** Teacher page for 1st Semester Extra Practice. December 28, 2026: the district allows no Google sign-in at all, so
 *  students no longer sign in and nothing is sent to a server. This page explains how to check work now. */
export default function Teacher(){
 return <main className="eoc-app xp-app xp-teacher">
  <header className="eoc-header"><div><Link href="/apps/beta/s1-extra-practice" className="eoc-back">← Student page</Link><p className="eoc-eyebrow">TEACHER PAGE · DUE {dueLabel.toUpperCase()}</p><div className="eoc-title-row"><h1>{xpTitle}</h1></div></div></header>
  <section className="eoc-paper xp-teacher-body">
   <p className="xp-device-note"><strong>No sign-in, no server.</strong> The district allows no Google sign-in, so students work without signing in and their work is saved only on their own device.</p>
   <h2>How to check a student</h2>
   <ol>
    <li>The student passes all 30 types on the same device.</li>
    <li>They tap <b>Get my completion record</b>, fill in the reflection and save the record picture.</li>
    <li>They show you or turn in that picture. It lists types passed, tries per type and hints used.</li>
   </ol>
   <h2>Teacher mode</h2>
   <p>On the student page, tap <b>Teacher sign-in</b> and enter your teacher code (the same code as the ACT widgets). It unlocks all 30 types and the Reset button on that device.</p>
  </section>
 </main>
}
