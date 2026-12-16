import type {ComponentType,ReactNode} from 'react'
import type {Topic} from '@/lib/tower-climb'

/** What Tower Climb needs from a course's question library (the EOC review generators). */
export type TowerQuestion={id:string;prompt:string;graph?:unknown;table?:{rowLabels:[string,string];columns:[string[],string[]]}
 choices:{text?:string;graph?:unknown}[];answer:number;typed?:{value:number;label:string;unit?:string}
 solution:string[];desmos?:string[];desmosHints?:string[]}

export type ToolsLike=ComponentType<{tab:'desmos'|'scratch'|'keypad'|'rules'|'save';onTab:(tab:'desmos'|'scratch'|'keypad'|'rules'|'save')=>void;readOnly:boolean;revision:number
 desmos:unknown;onDesmos:(s:unknown)=>void;problemLatex?:string[]
 scratch:{id:number;erase:boolean;path:string}[];onScratch:(s:{id:number;erase:boolean;path:string}[])=>void;scratchKey:string
 typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean
 rule:any;save:ReactNode;desmosLocked?:boolean}>

export type TowerPack={
 slug:string;title:string;eyebrow:string;backHref:string;backLabel:string
 /** Leaderboard section (a2LessonBoard) and go-word widget number. */
 section:string;goWidget:number;boardHref:string
 topics:Topic[]
 question:(n:number,seed:number,version:number)=>TowerQuestion
 typedCorrect:(q:TowerQuestion,input:string)=>boolean
 concept:(n:number)=>string
 rule:(n:number)=>unknown
 /** True when Desmos is not allowed for this question type (AP calculator rules). */
 desmosLocked?:(n:number)=>boolean
 Graph:ComponentType<{spec:never;small?:boolean}>
 Tools:ToolsLike
 RichText:ComponentType<{text:string}>
 /** Prefix of the course review's CSS classes (eoc or apc). */
 css:'eoc'|'apc'
 /** Extra root class that defines the course review's CSS variables (apc-app for AP Precalc). */
 rootClass?:string
 skill:string;visual:ReactNode
}
