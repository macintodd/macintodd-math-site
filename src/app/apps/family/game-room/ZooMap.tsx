'use client'
// An original, cartoon zoo map (paths, animal areas, snack stands, gift shop, train). Every animal or thing is a button.
import {zooItems, itemLabel} from '@/lib/family-game-room'

type Props = {
  onPick?: (id: string) => void
  disabled?: boolean
  wrong?: string[] // items already guessed wrong (shown with an X)
  found?: string | null // the answer, once found (gold ring)
  chosen?: string | null // the spy's own pick (only on the spy's screen)
}

const trees: [number, number, number][] = [
  [60, 175, 22], [70, 260, 18], [55, 420, 20], [945, 120, 22], [935, 280, 18], [950, 430, 20], [300, 90, 14], [700, 90, 14],
  [160, 300, 12], [420, 290, 12], [580, 300, 12], [840, 300, 12], [460, 520, 13], [540, 520, 13], [250, 610, 14], [760, 615, 14],
  [600, 360, 12], [400, 350, 12], [880, 500, 15], [110, 500, 15],
]

function Zone({x, y, w, h, fill, label, lx, ly}: {x: number; y: number; w: number; h: number; fill: string; label: string; lx?: number; ly?: number}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={26} fill={fill} stroke="#7a5b33" strokeWidth={3} strokeDasharray="10 5" />
    <text x={lx ?? x + w / 2} y={ly ?? y + 22} className="gr-zone-label">{label}</text>
  </g>
}
function Building({x, y, w, h, fill, roof, label}: {x: number; y: number; w: number; h: number; fill: string; roof: string; label: string}) {
  return <g>
    <rect x={x} y={y + 10} width={w} height={h - 10} rx={5} fill={fill} stroke="#5b4326" strokeWidth={2.5} />
    <path d={`M${x - 6} ${y + 14} L${x + w / 2} ${y - 8} L${x + w + 6} ${y + 14} Z`} fill={roof} stroke="#5b4326" strokeWidth={2.5} strokeLinejoin="round" />
    <text x={x + w / 2} y={y + h + 16} className="gr-building-label">{label}</text>
  </g>
}

export default function ZooMap({onPick, disabled, wrong = [], found, chosen}: Props) {
  return <svg className="gr-map" viewBox="0 0 1000 640" role="group" aria-label="Zoo map: tap an animal or thing">
    {/* grass and train track around the edge */}
    <rect width={1000} height={640} rx={24} fill="#b5dc8f" />
    <rect x={18} y={18} width={964} height={604} rx={30} fill="none" stroke="#8a6a44" strokeWidth={8} />
    <rect x={18} y={18} width={964} height={604} rx={30} fill="none" stroke="#e9d9b8" strokeWidth={3} strokeDasharray="4 12" />

    {/* walking paths */}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path id="gr-paths" d="M500 640 L500 520 C300 520 140 470 135 330 C130 180 300 95 500 95 C700 95 870 180 865 330 C860 470 700 520 500 520 M500 520 L500 330 M135 330 L440 330 M560 330 L865 330" stroke="#c9a874" strokeWidth={30} />
      <path d="M500 640 L500 520 C300 520 140 470 135 330 C130 180 300 95 500 95 C700 95 870 180 865 330 C860 470 700 520 500 520 M500 520 L500 330 M135 330 L440 330 M560 330 L865 330" stroke="#ecd9b0" strokeWidth={22} />
    </g>

    {/* animal areas */}
    <Zone x={160} y={125} w={280} h={180} fill="#e8cf8f" label="Savanna" />
    <Zone x={570} y={125} w={270} h={180} fill="#d9b77a" label="Big Cats" />
    <Zone x={620} y={350} w={220} h={150} fill="#cfe8f3" label="Penguin Cove" />
    <Zone x={160} y={350} w={220} h={150} fill="#d8e9a8" label="Kids' Farm" />
    {/* penguin pool */}
    <path d="M650 430 C660 380 760 370 770 420 C780 470 700 490 680 480 C660 472 645 460 650 430 Z" fill="#7cc3e6" stroke="#3b8fb8" strokeWidth={2.5} />

    {/* lake with Monkey Island */}
    <ellipse cx={500} cy={205} rx={88} ry={80} fill="#7cc3e6" stroke="#3b8fb8" strokeWidth={3} />
    <ellipse cx={500} cy={200} rx={30} ry={22} fill="#9ccf6c" stroke="#5b8a3a" strokeWidth={2} />
    <text x={500} y={140} className="gr-zone-label gr-lake-label">Monkey Lake</text>

    {/* fountain plaza */}
    <circle cx={500} cy={330} r={40} fill="#e3d3ad" stroke="#b8975f" strokeWidth={3} />

    {/* buildings */}
    <Building x={392} y={365} w={60} h={44} fill="#c9e3a0" roof="#5d8a3a" label="Reptile House" />
    <Building x={460} y={30} w={80} h={40} fill="#f3d7f0" roof="#b05aa8" label="" />
    <text x={500} y={88} className="gr-building-label">Butterfly House</text>
    <Building x={268} y={540} w={64} h={42} fill="#fde3a7" roof="#e07b1c" label="Safari Snacks" />
    <Building x={668} y={540} w={64} h={42} fill="#d8e6fb" roof="#2f6fc0" label="Zoo Treasures" />
    <Building x={60} y={58} w={70} h={34} fill="#efe1c9" roof="#8a5a2b" label="Train Station" />
    {/* bird garden hedges */}
    <path d="M350 60 C370 40 420 40 440 60 M560 60 C580 40 630 40 650 60" stroke="#4e8a3a" strokeWidth={10} fill="none" strokeLinecap="round" />
    <text x={395} y={108} className="gr-building-label">Bird Garden</text>
    <text x={605} y={108} className="gr-building-label">Bird Garden</text>
    {/* carts and the gate */}
    <circle cx={425} cy={585} r={22} fill="#fff4d6" stroke="#c9a874" strokeWidth={2} />
    <circle cx={575} cy={585} r={22} fill="#fff4d6" stroke="#c9a874" strokeWidth={2} />
    <rect x={455} y={596} width={90} height={26} rx={6} fill="#8a5a2b" stroke="#5b4326" strokeWidth={2} />
    <text x={500} y={614} className="gr-gate-label">MAIN GATE</text>

    {/* decorative trees (not part of the game) */}
    {trees.map(([x, y, r], i) => <g key={i} aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill="#4f9a45" stroke="#2f6e2a" strokeWidth={2} />
      <circle cx={x - r / 3} cy={y - r / 3} r={r / 3} fill="#6fbb5a" />
    </g>)}

    {/* the things you can spy */}
    {zooItems.map(item => {
      const isWrong = wrong.includes(item.id), isFound = found === item.id, isChosen = chosen === item.id
      return <g key={item.id} className={`gr-item${isWrong ? ' gr-item-wrong' : ''}${isFound ? ' gr-item-found' : ''}${isChosen ? ' gr-item-chosen' : ''}`}
        role="button" tabIndex={disabled ? -1 : 0} aria-label={itemLabel(item)} aria-disabled={disabled || undefined}
        onClick={() => {if (!disabled) onPick?.(item.id)}}
        onKeyDown={e => {if (!disabled && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); onPick?.(item.id)}}}>
        <circle cx={item.x} cy={item.y} r={28} className="gr-item-hit" />
        <text x={item.x} y={item.y + 14} className="gr-item-emoji">{item.emoji}</text>
        {isWrong && <path d={`M${item.x - 18} ${item.y - 18} L${item.x + 18} ${item.y + 18} M${item.x + 18} ${item.y - 18} L${item.x - 18} ${item.y + 18}`} className="gr-item-x" />}
      </g>
    })}
  </svg>
}
