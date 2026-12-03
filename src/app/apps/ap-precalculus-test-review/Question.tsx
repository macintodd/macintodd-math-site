import {Math as Formula} from '@/components/Math'
import type {ReviewQuestion} from '@/lib/ap-test-review'
import RationalGraph from '../ap-rational-practice/RationalGraph'

export function QuestionContent({q,math,show}:{q:ReviewQuestion;math:(s:string)=>string;show:(s:string)=>string}){return <>{q.given&&<Formula display>{math(q.given)}</Formula>}{q.graph&&<RationalGraph model={q.graph}/ >}{q.table&&<table className="apt-table"><thead><tr><th><Formula>{q.id==='model-regression'?'t':'x'}</Formula></th><th><Formula>{q.id==='model-regression'?'M(t)':'f(x)'}</Formula></th></tr></thead><tbody>{q.table.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{show(cell)}</td>)}</tr>)}</tbody></table>}</>}
export function Question(props:{q:ReviewQuestion;math:(s:string)=>string;show:(s:string)=>string}){return <><h2>{props.show(props.q.stem)}</h2><QuestionContent {...props}/></>}
