'use client'
import {useState} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {pbCopy as C} from '@/lib/act-playbook'
import {StepLines} from '../act-training-1/Bits'
import './unknowns.css'
/** Typed bullets for a clue slide; the slide's buttons appear after the last line. Whole lines are translated here. */
export default function ClueLines({lines,read,onDone}:{lines:string[];read:boolean;onDone:()=>void}){
 const {translate:show}=useWidgetLanguage(),[all]=useState(read)
 return <div className="pbu-lines" data-no-translate><StepLines key={show(lines[0])} lines={lines.map(show)} next={show(C.next)} all={all||read} onDone={onDone}/></div>
}
