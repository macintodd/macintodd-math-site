'use client'
import {concepts,reviewQuestion,ruleForQuestion,typedCorrect,type Question} from '@/lib/eoc-a2-review'
import {a2Topics} from '@/lib/tower-climb'
import {lessonBoardPath} from '@/lib/a2-lesson'
import {Graph,PlaneGraph} from '../eoc-algebra-2-review/Graphs'
import Tools,{RichText} from '../eoc-algebra-2-review/Tools'
import TowerClimb from '../tower-climb/TowerClimb'
import type {ToolsLike,TowerPack} from '../tower-climb/pack'

/** Algebra 2 Tower Climb: the 22 EOC review question types, sorted into topics and Bronze/Silver/Gold doors. */
export const a2TowerSlug='beta/a2-tower-climb',a2TowerTitle='Tower Climb · Algebra 2',a2TowerSection='t',a2TowerGoWidget=7
const pack:TowerPack={
 slug:a2TowerSlug,title:a2TowerTitle,eyebrow:'ALGEBRA 2 · SEMESTER 1 REVIEW GAME',backHref:'/apps/beta',backLabel:'← Beta apps',
 section:a2TowerSection,goWidget:a2TowerGoWidget,boardHref:lessonBoardPath,topics:a2Topics,
 question:(n,seed,version)=>reviewQuestion(n,seed,version),
 typedCorrect:(q,input)=>typedCorrect(q as Question,input),
 concept:n=>concepts[n-1]??'',rule:n=>ruleForQuestion[n-1],
 Graph:Graph as TowerPack['Graph'],Tools:Tools as unknown as ToolsLike,RichText,css:'eoc',
 skill:'Review the semester 1 final: equations, inequalities, absolute value, lines, functions, transformations and parabolas.',
 visual:<PlaneGraph spec={{kind:'plane',range:6,curves:[{kind:'abs',a:1,h:-1,k:-2,tone:'blue',dashed:true},{kind:'abs',a:1,h:2,k:1,tone:'red'}],points:[{x:-1,y:-2},{x:2,y:1}]}} label="Absolute value graph f, dashed, with vertex (-1, -2), and its translation g, solid, 3 right and 3 up with vertex (2, 1)."/>,
}
export default function A2Tower(){return <TowerClimb pack={pack}/>}
