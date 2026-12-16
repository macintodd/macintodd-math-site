/** Tower Climb (teacher request, December 16, 2026): a competitive, individual review game.
 *  The student picks a topic, then before every question picks a door: Bronze (+1 floor), Silver (+2) or Gold (+3).
 *  Correct answers climb; 3 in a row doubles the climb and 5 in a row triples it. A miss costs a heart and slides the
 *  climber down 2 floors, never below the last landing (every 10 floors).
 *  Every 30 floors (floors 30, 60, 90…) a rest stop gives back a heart.
 *  High up the air gets thin: Bronze doors close at floor 25 and Silver doors at floor 50.
 *  Three misses end the run. Score = the highest floor reached. Pure logic, no React, so node tests can import it. */

export type Tier='bronze'|'silver'|'gold'
export const tiers:readonly Tier[]=['bronze','silver','gold']
export const tierNames:Record<Tier,string>={bronze:'Bronze',silver:'Silver',gold:'Gold'}
export const tierFloors:Record<Tier,number>={bronze:1,silver:2,gold:3}
export const maxHearts=3,landingEvery=10,restStopEvery=30,slideOnMiss=2
/** The leaderboard rules accept at most 300 points. */
export const maxFloor=300
/** Doors that close as the climber gets higher. */
export const bronzeClosesAt=25,silverClosesAt=50

export type Topic={id:string;name:string;blurb:string;types:Record<Tier,number[]>}

/* ---------- Algebra 2: the 22 EOC review generators, grouped by topic and difficulty ---------- */
const a2Base:Topic[]=[
 {id:'equations',name:'Equations & Inequalities',blurb:'Multi-step equations, formulas, inequalities and absolute value',
  types:{bronze:[12],silver:[1,6,9],gold:[7,11]}},
 {id:'lines',name:'Lines & Slope',blurb:'Slope, graphing lines, parallel and perpendicular, linear models',
  types:{bronze:[2,16],silver:[8],gold:[18]}},
 {id:'functions',name:'Functions & Transformations',blurb:'Function notation, parent functions, transformations',
  types:{bronze:[5,10],silver:[3],gold:[19,20,21]}},
 {id:'parabolas',name:'Parabolas',blurb:'Vertex form, intercepts, maximums and minimums, falling objects',
  types:{bronze:[13,15],silver:[4],gold:[14,17,22]}},
]
function mixed(list:Topic[]):Topic{
 const all=(t:Tier)=>list.flatMap(x=>x.types[t]).sort((a,b)=>a-b)
 return {id:'mixed',name:'Mixed: Everything',blurb:'Every topic, shuffled together',types:{bronze:all('bronze'),silver:all('silver'),gold:all('gold')}}
}
export const a2Topics:Topic[]=[...a2Base,mixed(a2Base)]

/* ---------- AP Precalculus: the 20 AP EOC review generators (flippedmath 1.1–1.12B), grouped by topic and difficulty ---------- */
const apcBase:Topic[]=[
 {id:'rates',name:'Rates of Change',blurb:'1.1–1.4: change in tandem, average rate of change, linear vs quadratic, concavity',
  types:{bronze:[16],silver:[3,10],gold:[18,20]}},
 {id:'polynomials',name:'Polynomial Functions',blurb:'1.4–1.6 and 1.11: zeros, end behavior, sign charts, division',
  types:{bronze:[4],silver:[2,5,15],gold:[1,17]}},
 {id:'rational',name:'Rational Functions',blurb:'1.7–1.10: end behavior, zeros, vertical asymptotes and holes',
  types:{bronze:[6,8],silver:[9,14],gold:[11,19]}},
 {id:'transformations',name:'Transformations',blurb:'1.12: additive and multiplicative transformations',
  types:{bronze:[12],silver:[7],gold:[13]}},
]
export const apcTopics:Topic[]=[...apcBase,mixed(apcBase)]

/* ---------- Game state ---------- */
export type Climb={floor:number;top:number;hearts:number;streak:number;bestStreak:number;answered:number;correct:number
 /** Per tier: [answered, correct] */
 byTier:Record<Tier,[number,number]>;over:boolean}
export const freshClimb=():Climb=>({floor:0,top:0,hearts:maxHearts,streak:0,bestStreak:0,answered:0,correct:0,byTier:{bronze:[0,0],silver:[0,0],gold:[0,0]},over:false})

/** Combo multiplier for an answer that makes the streak this long: 3–4 in a row ×2, 5 or more ×3. */
export const comboFor=(streak:number)=>streak>=5?3:streak>=3?2:1
/** The highest landing at or below a floor. The climber can never slide below the highest landing reached. */
export const landingOf=(floor:number)=>Math.floor(floor/landingEvery)*landingEvery
export const isRestStop=(floor:number)=>floor>0&&floor%restStopEvery===0
export function doorOpen(t:Tier,floor:number){return t==='gold'||t==='silver'&&floor<silverClosesAt||t==='bronze'&&floor<bronzeClosesAt}

export type Outcome={climb:Climb;gained:number;combo:number;slid:number;landings:number[];heartBack:boolean;newTop:boolean}
export function answer(c:Climb,tier:Tier,right:boolean):Outcome{
 if(c.over)return {climb:c,gained:0,combo:1,slid:0,landings:[],heartBack:false,newTop:false}
 const byTier={...c.byTier,[tier]:[c.byTier[tier][0]+1,c.byTier[tier][1]+(right?1:0)] as [number,number]}
 if(right){
  const streak=c.streak+1,combo=comboFor(streak),gained=tierFloors[tier]*combo,floor=Math.min(maxFloor,c.floor+gained),top=Math.max(c.top,floor)
  // Landings passed for the first time this run (above the old top); each rest stop among them gives back one heart
  const landings:number[]=[];for(let L=landingOf(c.top)+landingEvery;L<=landingOf(top)&&L>0;L+=landingEvery)landings.push(L)
  const hearts=Math.min(maxHearts,c.hearts+landings.filter(isRestStop).length)
  return {climb:{...c,floor,top,hearts,streak,bestStreak:Math.max(c.bestStreak,streak),answered:c.answered+1,correct:c.correct+1,byTier},gained:floor-c.floor,combo,slid:0,landings,heartBack:hearts>c.hearts,newTop:top>c.top}
 }
 const floor=Math.max(landingOf(c.top),c.floor-slideOnMiss),hearts=c.hearts-1
 return {climb:{...c,floor,hearts,streak:0,answered:c.answered+1,byTier,over:hearts<=0},gained:0,combo:1,slid:c.floor-floor,landings:[],heartBack:false,newTop:false}
}

/* ---------- Zones: the scenery changes every 10 floors ---------- */
export type Zone={name:string;sky:[string,string];ink:string;sticker:string;emoji:string}
export const zones:Zone[]=[
 {name:'The Garden',sky:['#e8f4d9','#fdf6e3'],ink:'#2f6b4f',sticker:'Sprout',emoji:'🌱'},
 {name:'The Library',sky:['#f3e3c4','#fbf1dc'],ink:'#7a4a1c',sticker:'Book Worm',emoji:'📚'},
 {name:'The Clock Room',sky:['#e9dccb','#f6ecdd'],ink:'#6b4b2a',sticker:'Gears',emoji:'⚙️'},
 {name:'The Observatory',sky:['#d6e4f5','#eef4fb'],ink:'#244d7a',sticker:'Telescope',emoji:'🔭'},
 {name:'The Cloud Deck',sky:['#cfe8fb','#f2f9ff'],ink:'#1f5fa8',sticker:'Cloud Hopper',emoji:'☁️'},
 {name:'The Thunder Loft',sky:['#c9c6e8','#e9e7f7'],ink:'#433a8a',sticker:'Lightning',emoji:'⚡'},
 {name:'The Aurora',sky:['#bfe9df','#e3d7f5'],ink:'#1d6b62',sticker:'Aurora',emoji:'🌌'},
 {name:'The Moon Dock',sky:['#3b4a7a','#6c7bb0'],ink:'#f3eede',sticker:'Moon Walker',emoji:'🌙'},
 {name:'The Star Field',sky:['#1f2350','#41477f'],ink:'#ffe9a8',sticker:'Shooting Star',emoji:'🌠'},
 {name:'The Galaxy Crown',sky:['#120f2e','#3a1f5c'],ink:'#ffd76a',sticker:'Crown',emoji:'👑'},
]
export const zoneOf=(floor:number)=>zones[Math.min(zones.length-1,Math.floor(floor/landingEvery))]

/* ---------- Sticker book ---------- */
export type StickerId=string
export type Sticker={id:StickerId;name:string;emoji:string;how:string;rare?:boolean}
export const stickers:Sticker[]=[
 ...zones.map((z,i)=>({id:`zone-${i}`,name:z.sticker,emoji:z.emoji,how:i===0?'Start your first climb.':`Reach floor ${i*landingEvery} (${z.name}).`})),
 {id:'combo-3',name:'Double Jump',emoji:'🦘',how:'Get 3 in a row (×2 climb).'},
 {id:'combo-5',name:'Rocket Boots',emoji:'🚀',how:'Get 5 in a row (×3 climb).'},
 {id:'combo-10',name:'Unstoppable',emoji:'🔥',how:'Get 10 in a row.'},
 {id:'gold-5',name:'Gold Digger',emoji:'⛏️',how:'Answer 5 Gold questions correctly in one climb.'},
 {id:'comeback',name:'Comeback Kid',emoji:'💪',how:'Reach a new landing with only 1 heart left.'},
 {id:'perfect-10',name:'Flawless',emoji:'💎',how:'Reach floor 10 without a miss.'},
 {id:'rare-owl',name:'Golden Owl',emoji:'🦉',how:'A rare surprise. Keep climbing!',rare:true},
 {id:'rare-dragon',name:'Tiny Dragon',emoji:'🐉',how:'A rare surprise. Keep climbing!',rare:true},
 {id:'rare-unicorn',name:'Math Unicorn',emoji:'🦄',how:'A rare surprise. Keep climbing!',rare:true},
]
/** Rare stickers can drop after a correct Gold answer (about 1 in 12). */
export const rareChance=1/12
/** Stickers earned by this answer (not already owned). rng is used only for the rare drop. */
export function stickersFor(before:Climb,o:Outcome,tier:Tier,right:boolean,owned:ReadonlySet<StickerId>,rng:()=>number):StickerId[]{
 const out:StickerId[]=[],add=(id:StickerId)=>{if(!owned.has(id)&&!out.includes(id))out.push(id)},c=o.climb
 for(const L of o.landings)add(`zone-${Math.min(zones.length-1,L/landingEvery)}`)
 if(right){
  if(c.streak>=3)add('combo-3');if(c.streak>=5)add('combo-5');if(c.streak>=10)add('combo-10')
  if(c.byTier.gold[1]>=5)add('gold-5')
  if(o.landings.length&&before.hearts===1)add('comeback')
  if(o.landings.includes(10)&&c.answered===c.correct)add('perfect-10')
  if(tier==='gold'&&rng()<rareChance){const rare=stickers.filter(s=>s.rare&&!owned.has(s.id)&&!out.includes(s.id));if(rare.length)out.push(rare[Math.floor(rng()*rare.length)].id)}
 }
 return out
}

/** Pick a question type for a topic and tier, avoiding an immediate repeat of the last type when possible. */
export function pickType(topic:Topic,tier:Tier,last:number|null,rng:()=>number){
 const pool=topic.types[tier],choices=pool.length>1?pool.filter(n=>n!==last):pool
 return choices[Math.floor(rng()*choices.length)]
}

export const towerInfo=[
 {label:'Skills',value:'Review by topic or mixed: every question type from the semester 1 final review, sorted into Bronze (easier), Silver and Gold (hardest) questions.'},
 {label:'Scoring',value:'Highest floor reached. Bronze, Silver and Gold questions climb 1, 2 and 3 floors; 3 in a row doubles the climb and 5 in a row triples it. Three misses end the climb.'},
 {label:'Special Features',value:'Choose-your-risk doors, hearts, landings every 10 floors and a heart back every 30, ten zones to reach, a sticker book with rare surprises, teacher go word and an anonymous class leaderboard, free Desmos hints, Desmos, scratch paper and a keypad.'},
] as const
