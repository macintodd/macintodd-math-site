import BilingualWidget from '@/components/practice/BilingualWidget'
import Game from './Game'
import {matchTitle} from '@/lib/function-match'
import './game.css'
export const metadata={title:matchTitle}
export default function Page(){return <BilingualWidget spanishFirst><div className="fm-root"><Game/></div></BilingualWidget>}
