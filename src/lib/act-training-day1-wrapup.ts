/** ACT Training Day 1, wrap-up after the shoot-around (teacher request, Dec 30 2026): one full problem solved in the real Desmos
 *  (write the equation, find a value, find when), then the "entering the practice" screen. Original problem; the marks
 *  (**bold**, ==number with units==, [[math]]) are the same as in act-training-day1-opening.ts. */
import {bilingual as b} from './act-training-spanish.ts'
import {amountAt,type Check,type StorySeg} from './act-training-day1-opening.ts'

export const cat={start:150,rate:25,days:27,goal:1000,xMax:50,yMax:1400}
export const catAt=(x:number)=>amountAt(cat.start,cat.rate,x)
export const catGoalDay=(cat.goal-cat.start)/cat.rate
export const catProblem:StorySeg[]=([
 ['Waffles the cat just got his own channel. He','El gato Waffles acaba de estrenar su propio canal.'],['starts with 150 followers','Empieza con 150 seguidores','start'],['and gains','y gana'],['25 new followers every day.','25 seguidores nuevos cada día.','rate']
] as [string,string,('start'|'rate')?][]).map(([en,es,tag])=>({t:b(en,es),tag}))
export const wrap={
 title:b('Wrap-up: solve a full problem with Desmos','Repaso: resuelve un problema completo con Desmos'),
 qa:b('a) How many followers will Waffles have after 27 days?','a) ¿Cuántos seguidores tendrá Waffles después de 27 días?'),
 qb:b('b) How many days until Waffles has 1,000 followers?','b) ¿Cuántos días faltan para que Waffles tenga 1,000 seguidores?'),
 days:b('days','días'),followers:b('followers','seguidores'),next:b('Next','Siguiente'),or:b('or','o'),
 yourTurn:b('Type it in Desmos','Escríbelo en Desmos'),enter:b('Enter it for me:','Escríbelo por mí:'),seen:b('It is in Desmos!','¡Ya está en Desmos!'),
 wrench:b('Tap the **wrench** at the top right of the graph. Set the x-axis from 0 to 50 and the y-axis from 0 to 1400.','Toca la **llave** arriba a la derecha de la gráfica. Pon el eje x de 0 a 50 y el eje y de 0 a 1400.'),
 pinch:b('**Pinch** with two fingers to zoom out. Then **drag** until you see mostly the first quadrant.','**Pellizca** con dos dedos para alejar. Luego **arrastra** hasta ver casi solo el primer cuadrante.'),
 setWindow:b('Set the window for me','Ajusta la ventana por mí'),windowOk:b('Now you can see the first quadrant!','¡Ahora se ve el primer cuadrante!'),
 showPoint:b('Show the point for me','Muéstrame el punto'),
 answer:b('What does Desmos say?','¿Qué dice Desmos?'),check:b('Check','Revisar'),yes:b('Correct!','¡Correcto!'),
 helpA:b('Not yet. Look at the number next to 150 + 25(27) in Desmos.','Todavía no. Mira el número junto a 150 + 25(27) en Desmos.'),
 helpB:b('Not yet. The point is (days, followers). You want the first number.','Todavía no. El punto es (días, seguidores). Quieres el primer número.'),
 loading:b('Opening Desmos…','Abriendo Desmos…'),failed:b('Desmos could not load. Check the internet and try again.','Desmos no se pudo abrir. Revisa el internet e intenta otra vez.'),retry:b('Try again','Intenta otra vez')
}
export type Entry='line'|'value'|'goal'
/** What each button types into Desmos, one piece at a time, and how it is written on the button. */
export const entries:Record<Entry,{show:string;keys:string[];color:string}>={
 line:{show:'y = 150 + 25x',keys:['y','=','1','5','0','+','2','5','x'],color:'#c74440'},
 value:{show:'150 + 25(27)',keys:['1','5','0','+','2','5','\\left(27\\right)'],color:'#388c46'},
 goal:{show:'y = 1000',keys:['y','=','1','0','0','0'],color:'#2d70b3'}
}
const tidy=(latex:string)=>latex.replace(/\\left|\\right|\\ |\s/g,'').replace(/\\cdot|\\times/g,'*').replace(/f\\?\(x\)=/,'y=')
const typed:Record<Entry,RegExp>={
 line:/^(y=)?(150\+25\*?(x|\(x\))|25\*?(x|\(x\))\+150)$/,
 value:/^([yA]=)?(150\+25(\*?\(27\)|\*27)|25(\*?\(27\)|\*27)\+150)$/,
 goal:/^(y=1000|1000=y)$/
}
/** Did the student type this line (in any of the usual ways)? */
export const isTyped=(e:Entry,latex?:string)=>!!latex&&typed[e].test(tidy(latex))
export type Bounds={left:number;right:number;bottom:number;top:number}
/** Same shape as the finished window (28 to 1), so a plain two-finger pinch is enough to get there. */
export const firstBounds:Bounds={left:-10,right:10,bottom:-280,top:280},goodBounds:Bounds={left:-8,right:cat.xMax,bottom:-90,top:cat.yMax}
/** Mostly the first quadrant, and the point (34, 1000) is on the screen. */
export const windowOk=(w:Bounds)=>w.right>=catGoalDay+1&&w.top>=cat.goal+50&&w.left>=-w.right*.45&&w.left<=1&&w.bottom>=-w.top*.45&&w.bottom<=100

/** One idea per step. The task under the lines has to be done (by the student or by its button) before Next shows. */
export type WrapStep={part:'build'|'a'|'b';lines:string[];task?:{kind:'type';entry:Entry}|{kind:'window'}|{kind:'answer';want:number;unit:string;help:string;point?:boolean}}
export const wrapSteps:WrapStep[]=[
 {part:'build',lines:[
  b('Find the start: ==150 followers==. That is [[b]].','Encuentra el inicio: ==150 seguidores==. Esa es la [[b]].'),
  b('Find the rate: ==25 followers== per **day**. That is [[m]], the slope.','Encuentra la razón: ==25 seguidores== por **día**. Esa es la [[m]], la pendiente.'),
  b('[[y]] = number of followers. [[x]] = number of **days**, because the rate is per **day**.','[[y]] = número de seguidores. [[x]] = número de **días**, porque la razón es por **día**.')]},
 {part:'build',lines:[b('In Desmos, just type [[y = b + mx]] with your numbers: **y = 150 + 25x**','En Desmos, solo escribe [[y = b + mx]] con tus números: **y = 150 + 25x**')],task:{kind:'type',entry:'line'}},
 {part:'build',lines:[b('You only see a small piece of the line. Days and followers are not negative, so you want the **first quadrant**.','Solo ves un pedacito de la línea. Los días y los seguidores no son negativos, así que quieres el **primer cuadrante**.')],task:{kind:'window'}},
 {part:'a',lines:[
  b('27 is a number of **days**, so **x = 27**.','27 es un número de **días**, así que **x = 27**.'),
  b('On the next line in Desmos, put 27 in place of x: **150 + 25(27)**','En la siguiente línea de Desmos, pon 27 en lugar de x: **150 + 25(27)**')],task:{kind:'type',entry:'value'}},
 {part:'a',lines:[b('Desmos does the math for you. Read the answer.','Desmos hace la cuenta por ti. Lee la respuesta.')],task:{kind:'answer',want:catAt(cat.days),unit:wrap.followers,help:wrap.helpA}},
 {part:'b',lines:[
  b('1,000 is a number of **followers**, so **y = 1000**.','1,000 es un número de **seguidores**, así que **y = 1000**.'),
  b('Type **y = 1000** on the next line. It makes a flat line.','Escribe **y = 1000** en la siguiente línea. Sale una línea horizontal.')],task:{kind:'type',entry:'goal'}},
 {part:'b',lines:[
  b('Tap one of the lines. Then tap the **dot where they cross**. That is the **point of intersection**.','Toca una de las líneas. Luego toca el **punto donde se cruzan**. Ese es el **punto de intersección**.')],task:{kind:'answer',want:catGoalDay,unit:wrap.days,help:wrap.helpB,point:true}}
]
export const wrapCheck:Check={id:'wrap',ask:b('How would you use Desmos to find when Waffles has 700 followers?','¿Cómo usarías Desmos para saber cuándo tendrá Waffles 700 seguidores?'),
 choices:[b('Type 150 + 25(700)','Escribir 150 + 25(700)'),b('Type y = 700 and tap where the lines cross','Escribir y = 700 y tocar donde se cruzan las líneas'),b('Type y = 700 + 25x','Escribir y = 700 + 25x'),b('Type x = 700 and tap where the lines cross','Escribir x = 700 y tocar donde se cruzan las líneas')],answer:1,
 right:b('700 is a number of followers, so it is y. The lines cross at (22, 700): 22 days.','700 es un número de seguidores, así que es y. Las líneas se cruzan en (22, 700): 22 días.'),
 help:b('Is 700 a number of days (x) or a number of followers (y)?','¿700 es un número de días (x) o un número de seguidores (y)?')}
export const splash={
 title:b('You are now entering the practice for Linear Equations','Ahora entras a la práctica de ecuaciones lineales'),
 types:b('There are 6 types of problems:','Hay 6 tipos de problemas:'),
 goal:b('Get 3 in a row correct','Contesta 3 seguidas correctas'),star:b('to earn a big gold star','para ganar una gran estrella dorada'),
 all:b('Your mission: earn all 6 gold stars.','Tu misión: gana las 6 estrellas doradas.'),
 miss:b('Miss one? That row of 3 starts over. Read how to solve it and try a new one.','¿Fallaste una? Esa serie de 3 empieza de nuevo. Lee cómo se resuelve y prueba otra.'),
 act:b('The screen looks like the real ACT. Tap the calculator at the top to open Desmos.','La pantalla se parece al ACT real. Toca la calculadora de arriba para abrir Desmos.'),
 start:b('Next: start the practice','Siguiente: empezar la práctica'),
 word:b('My teacher gave me a Skill Practice word','Mi maestro me dio una palabra de práctica de destrezas')
}
