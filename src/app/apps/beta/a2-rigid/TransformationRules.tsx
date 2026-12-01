import {Math as Formula} from '@/components/Math'

// Flip-side reference card: the teacher's Transformation Rules sheet, typeset so it stays sharp on iPads
const rules:[string,string|null,string][]=[
 ['Vertical translation:',null,String.raw`y=f(x)+\boldsymbol{k}`],
 ['Horizontal translation:',null,String.raw`y=f(x-\boldsymbol{h})`],
 ['Vertical reflection:','(over the x-axis)',String.raw`y=-f(x)`],
 ['Horizontal reflection:','(over the y-axis)',String.raw`y=f(-x)`],
 ['Vertical stretch:',null,String.raw`y=\mathbf{a}\cdot f(x),\ |\mathbf{a}|>\mathbf{1}`],
 ['Vertical shrink:',null,String.raw`y=\mathbf{a}\cdot f(x),\ \mathbf{0}<|\mathbf{a}|<\mathbf{1}`],
 ['Horizontal Dilation:',null,String.raw`y=f(bx)`],
]
export default function TransformationRules(){
 return <section className="a2r-rules" aria-label="Transformation Rules">
  <h2>Transformation Rules</h2>
  <dl>{rules.map(([name,note,tex])=><div key={name}><dt><strong>{name}</strong>{note&&<span>{note}</span>}</dt><dd><Formula>{tex}</Formula>{name==='Horizontal Dilation:'&&<>, <span>by factor</span> <Formula>{String.raw`\dfrac{\mathbf{1}}{\mathbf{b}}`}</Formula></>}</dd></div>)}</dl>
 </section>
}
