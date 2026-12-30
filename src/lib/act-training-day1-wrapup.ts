/** ACT Training Day 1, wrap-up after the shoot-around (teacher request, Dec 30 2026): one full problem solved in Desmos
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
 toA:b('Go to question a','Ir a la pregunta a'),toB:b('Go to question b','Ir a la pregunta b'),toCheck:b('Try one','Prueba una'),
 window:b('Graph settings','Ajustes de la gráfica'),days:b('days','días'),followers:b('followers','seguidores'),
 next:b('Next','Siguiente')
}
/** Each line is typed out; when line i is finished the calculator does step i of that stage. */
export const buildLines=[
 b('Find the start: ==150 followers==. That is [[b]].','Encuentra el inicio: ==150 seguidores==. Esa es la [[b]].'),
 b('Find the rate: ==25 followers== per **day**. That is [[m]], the slope.','Encuentra la razón: ==25 seguidores== por **día**. Esa es la [[m]], la pendiente.'),
 b('[[y]] = number of followers. [[x]] = number of **days**, because the rate is per **day**.','[[y]] = número de seguidores. [[x]] = número de **días**, porque la razón es por **día**.'),
 b('In Desmos, just type [[y = b + mx]] with your numbers: **y = 150 + 25x**','En Desmos, solo escribe [[y = b + mx]] con tus números: **y = 150 + 25x**'),
 b('Can’t see the line? Tap the **wrench** and make x go from 0 to 50 and y from 0 to 1400.','¿No ves la línea? Toca la **llave** y haz que x vaya de 0 a 50 y que y vaya de 0 a 1400.')
]
export const aLines=[
 b('27 days is a number of **days**, so **x = 27**.','27 días es un número de **días**, así que **x = 27**.'),
 b('On the next line, type the same thing with 27 in place of x: **150 + 25(27)**','En la siguiente línea, escribe lo mismo con 27 en lugar de x: **150 + 25(27)**'),
 b('Desmos does the math: ==825 followers==.','Desmos hace la cuenta: ==825 seguidores==.')
]
export const bLines=[
 b('1,000 followers is a number of **followers**, so **y = 1000**.','1,000 seguidores es un número de **seguidores**, así que **y = 1000**.'),
 b('Type **y = 1000** on the next line. It makes a flat line.','Escribe **y = 1000** en la siguiente línea. Sale una línea horizontal.'),
 b('Tap the point where the two lines cross: **(34, 1000)**.','Toca el punto donde se cruzan las dos líneas: **(34, 1000)**.'),
 b('The x tells you the days: ==34 days==.','La x te dice los días: ==34 días==.')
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
