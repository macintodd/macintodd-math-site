// Tap & Add: touch-point addition for young learners (beta demo, December 21, 2026).
// Digit shapes and touch points are drawn on a 100 × 140 grid. Digits 1–5 have single points (one tap each).
// Digits 6–9 use double points (a ringed dot that is tapped twice), so 6 = 3 double, 7 = 3 double + 1 single,
// 8 = 4 double, 9 = 4 double + 1 single. Point positions are this widget's own placement on its own digit shapes.

export const tapAddTitle='Tap & Add'
export const tapAddInfo=[
 {label:'Skills',value:'Adding two one-digit numbers by tapping the touch points on big numbers and counting on.'},
 {label:'Scoring',value:'Unscored demonstration. Each correct sum earns one part for the reward builder.'},
 {label:'Special Features',value:'Number line follows every tap; pick your own numbers; build a monster truck or decorate a room.'},
] as const

export type TouchPoint={x:number;y:number;double?:boolean}
export type DigitShape={path:string;points:TouchPoint[]}

export const digitShapes:Record<number,DigitShape>={
 1:{path:'M34 34 L52 16 L52 126',points:[{x:52,y:22}]},
 2:{path:'M22 44 C22 6 80 6 79 44 C78 72 26 98 22 126 L82 126',points:[{x:23,y:42},{x:80,y:126}]},
 3:{path:'M22 32 C30 6 80 8 77 38 C75 60 54 66 44 67 C58 67 82 74 79 100 C76 134 28 134 21 110',points:[{x:23,y:30},{x:45,y:67},{x:22,y:110}]},
 4:{path:'M64 126 L64 14 L18 92 L86 92',points:[{x:64,y:18},{x:20,y:90},{x:84,y:92},{x:64,y:122}]},
 5:{path:'M76 16 L33 16 L29 62 C48 48 82 54 81 90 C80 130 30 132 21 108',points:[{x:76,y:16},{x:33,y:16},{x:29,y:60},{x:81,y:92},{x:22,y:108}]},
 6:{path:'M72 18 C42 26 22 58 22 94 C22 126 80 130 79 93 C78 60 30 62 23 92',points:[{x:57,y:27,double:true},{x:24,y:100,double:true},{x:78,y:92,double:true}]},
 7:{path:'M18 16 L82 16 L42 126',points:[{x:20,y:16},{x:80,y:16,double:true},{x:62,y:71,double:true},{x:43,y:122,double:true}]},
 8:{path:'M50 66 C12 60 14 12 50 12 C86 12 88 60 50 66 C6 72 8 130 50 130 C92 130 94 72 50 66 Z',points:[{x:23,y:38,double:true},{x:77,y:38,double:true},{x:18,y:102,double:true},{x:82,y:102,double:true}]},
 9:{path:'M78 48 C78 14 22 14 23 47 C24 80 78 80 78 48 L78 126',points:[{x:24,y:47,double:true},{x:50,y:72,double:true},{x:78,y:30,double:true},{x:78,y:92,double:true},{x:78,y:122}]},
}

/** Total taps a digit needs (double points count twice). */
export const tapsFor=(n:number)=>digitShapes[n].points.reduce((s,p)=>s+(p.double?2:1),0)

export type Level='five'|'nine'
export const levelMax:Record<Level,number>={five:5,nine:9}
/** A new problem; avoids repeating the previous one. */
export function nextProblem(level:Level,prev?:{top:number;bottom:number},rand=Math.random):{top:number;bottom:number}{
 const max=levelMax[level]
 for(let tries=0;tries<20;tries++){
  const top=1+Math.floor(rand()*max),bottom=1+Math.floor(rand()*max)
  if(!prev||prev.top!==top||prev.bottom!==bottom)return{top,bottom}
 }
 return{top:1,bottom:1}
}

// Reward builder: one part per correct answer. Each slot is filled once with one of its choices.
export type Project='truck'|'room'
export type Slot={id:string;label:string;choices:readonly string[]}
export const projects:Record<Project,{title:string;done:string;slots:readonly Slot[]}>={
 truck:{title:'Monster Truck',done:'Your monster truck is ready to roll!',slots:[
  {id:'body',label:'Body',choices:['Red','Blue','Green']},
  {id:'wheels',label:'Wheels',choices:['Mud','Chrome','Glow']},
  {id:'springs',label:'Springs',choices:['Yellow','Purple','Orange']},
  {id:'decal',label:'Sticker',choices:['Flames','Stars','Lightning']},
  {id:'lights',label:'Lights',choices:['Roof lights','Headlights','Both']},
  {id:'exhaust',label:'Pipes',choices:['Silver','Gold','Black']},
  {id:'flag',label:'Flag',choices:['Checkered','Pirate','Star']},
 ]},
 room:{title:'My Room',done:'Your room is all decorated!',slots:[
  {id:'walls',label:'Walls',choices:['Sky blue','Mint','Peach']},
  {id:'floor',label:'Floor',choices:['Wood','Carpet','Tiles']},
  {id:'window',label:'Window',choices:['Sunny','Night sky','Rainbow']},
  {id:'bed',label:'Bed',choices:['Race car','Princess','Bunk']},
  {id:'rug',label:'Rug',choices:['Round','Stripes','Star']},
  {id:'lamp',label:'Lamp',choices:['Moon','Rocket','Flower']},
  {id:'poster',label:'Poster',choices:['Dinosaur','Planets','Soccer']},
  {id:'pet',label:'Pet',choices:['Cat','Puppy','Fish tank']},
 ]},
}
