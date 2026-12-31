/** Back is rarely needed (teacher, Dec 31 2026): a small arrow in the top right corner of the box, far from Next. */
export default function BackArrow({label,onClick}:{label:string;onClick:()=>void}){return <button type="button" className="actp-back" aria-label={label} title={label} onClick={onClick}><span aria-hidden="true">←</span></button>}
