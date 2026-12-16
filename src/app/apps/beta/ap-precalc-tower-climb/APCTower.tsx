'use client'
import {concepts,firstCalculatorQuestion,reviewQuestion,ruleForQuestion,typedCorrect,type Question} from '@/lib/ap-precalc-eoc-review'
import {apcTopics} from '@/lib/tower-climb'
import {lessonBoardPath} from '@/lib/a2-lesson'
import {Graph,PlaneGraph} from '../ap-precalc-eoc-review/Graphs'
import Tools,{RichText,type ToolProps} from '../ap-precalc-eoc-review/Tools'
import TowerClimb from '../tower-climb/TowerClimb'
import type {ToolsLike,TowerPack} from '../tower-climb/pack'

/** AP Precalculus Tower Climb: the 20 AP EOC review question types (flippedmath 1.1–1.12B), sorted into topics and doors.
 *  Desmos follows the exam: it opens only on the calculator-section question types (18–20). */
export const apcTowerSlug='beta/ap-precalc-tower-climb',apcTowerTitle='Tower Climb · AP Precalculus',apcTowerSection='p',apcTowerGoWidget=8
const locked=(n:number)=>n<firstCalculatorQuestion
const APCTools=((p:Omit<ToolProps,'desmosOpen'>&{desmosLocked?:boolean})=><Tools {...p} desmosOpen={!p.desmosLocked}/>) as unknown as ToolsLike
const pack:TowerPack={
 slug:apcTowerSlug,title:apcTowerTitle,eyebrow:'AP PRECALCULUS · UNIT 1 REVIEW GAME',backHref:'/apps/beta',backLabel:'← Beta apps',
 section:apcTowerSection,goWidget:apcTowerGoWidget,boardHref:lessonBoardPath,topics:apcTopics,
 question:(n,seed,version)=>reviewQuestion(n,seed,version),
 typedCorrect:(q,input)=>typedCorrect(q as Question,input),
 concept:n=>concepts[n-1]??'',rule:n=>ruleForQuestion[n-1],desmosLocked:locked,
 Graph:Graph as TowerPack['Graph'],Tools:APCTools,RichText,css:'apc',rootClass:'apc-app',
 skill:'Review AP Precalculus 1.1–1.12: rates of change, polynomial and rational functions, and transformations.',
 visual:<PlaneGraph spec={{kind:'plane',x:[-4,4],y:[-6,6],curves:[{kind:'poly',coef:[0,-3,0,1],from:-3,to:3,tone:'blue'}],points:[{x:-1,y:2},{x:1,y:-2}]}} label="The cubic y = x cubed minus 3x, with a relative maximum at (-1, 2) and a relative minimum at (1, -2)."/>,
}
export default function APCTower(){return <TowerClimb pack={pack}/>}
