import './hoop.css'
export const metadata={title:'Hoop Shot (beta)',description:'Basketball shooting mini-game on the MacArthur Generals court: tap the floor to place the ball, tap where the top of the arc should be, and shoot from zones 1–5.'}
// The game is a self-contained page in public/games/hoop-shot. Add ?embed=1 to its URL for the review-widget version (still hoop, sound on, no test buttons).
export default function Page(){return <iframe className="standalone-hoop-shot" title="Hoop Shot basketball game" src="/games/hoop-shot/index.html" sandbox="allow-scripts allow-same-origin"/>}
