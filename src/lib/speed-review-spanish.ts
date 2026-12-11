/** Spanish for Speed Review (whole-page Español with tap-to-English). Shared review strings live in a2-review-spanish.ts. */
export const speedReviewSpanish=String.raw`
Speed Review	Repaso rápido
ALGEBRA 2 · UNIT 1B REVIEW	ÁLGEBRA 2 · REPASO DE LA UNIDAD 1B
Every test skill. One minute.	Todas las destrezas de la prueba. Un minuto.
Review parent functions, transformations and writing g(x)	Repasa funciones base, transformaciones y cómo escribir g(x)
A translation 4 units to the left	Una traslación de 4 unidades hacia la izquierda
A mix of every Unit 1B test question type except systems. Misses cost time, not points. A paused round does not count for the leaderboard.	Una mezcla de todos los tipos de preguntas de la prueba de la Unidad 1B excepto sistemas. Los errores cuestan tiempo, no puntos. Una ronda pausada no cuenta para la tabla de posiciones.
How Speed Review works	Cómo funciona el Repaso rápido
Answer as many review questions as you can in 60 seconds. Every question is multiple choice.	Responde todas las preguntas de repaso que puedas en 60 segundos. Todas las preguntas son de opción múltiple.
Questions mix parent functions, function families, transformations from graphs and equations, and writing g(x).	Las preguntas mezclan funciones base, familias de funciones, transformaciones a partir de gráficas y ecuaciones, y cómo escribir g(x).
Each correct answer is 1 point. A miss shows the right answer for a moment, then the next question.	Cada respuesta correcta vale 1 punto. Un error muestra la respuesta correcta por un momento y luego la siguiente pregunta.
Pause stops the clock so you can talk through a question. You can resume, but a paused round does not count for the leaderboard.	Pausa detiene el reloj para que puedas comentar una pregunta. Puedes continuar, pero una ronda pausada no cuenta para la tabla de posiciones.
Time! This round was paused, so it does not count for the leaderboard.	¡Tiempo! Esta ronda se pausó, así que no cuenta para la tabla de posiciones.
Time! Practice round complete.	¡Tiempo! Ronda de práctica terminada.
Paused. The clock is stopped. This round no longer counts for the leaderboard; you can still finish it.	En pausa. El reloj está detenido. Esta ronda ya no cuenta para la tabla de posiciones; todavía puedes terminarla.
Paused. The clock is stopped.	En pausa. El reloj está detenido.
This round was paused, so it will not count for the leaderboard.	Esta ronda se pausó, así que no contará para la tabla de posiciones.
PRACTICE	PRÁCTICA
LEADERBOARD	TABLA DE POSICIONES
NOT RANKED	SIN CLASIFICAR
❚❚ Pause	❚❚ Pausa
▶ Resume	▶ Continuar
Choose the answer	Elige la respuesta
Why	Por qué
Best leaderboard round	Mejor ronda en la tabla de posiciones
None	Ninguna
60-second rounds of mixed Unit 1B review: parent functions and families, transformations from graphs and equations, and writing g(x).	Rondas de 60 segundos de repaso mixto de la Unidad 1B: funciones base y familias, transformaciones a partir de gráficas y ecuaciones, y cómo escribir g(x).
Paused rounds do not count as leaderboard records.	Las rondas pausadas no cuentan como récords en la tabla de posiciones.
Unit 1B test review without systems: function families, parent graphs and values, transformations from graphs and equations (b = 1), stretches and shrinks, and writing g(x) from a described transformation of f.	Repaso de la prueba de la Unidad 1B sin sistemas: familias de funciones, gráficas y valores de las funciones base, transformaciones a partir de gráficas y ecuaciones (b = 1), estiramientos y compresiones, y cómo escribir g(x) a partir de una transformación descrita de f.
1 point per correct answer in 60 seconds; best streak shown. Every question is multiple choice. Misses cost time, not points.	1 punto por respuesta correcta en 60 segundos; se muestra la mejor racha. Todas las preguntas son de opción múltiple. Los errores cuestan tiempo, no puntos.
Teacher go word (widget 6) starts the class together; anonymous badge on the Transformations leaderboard; Pause stops the clock for a discussion, and a paused round is removed from the leaderboard when it ends; practice round any time.	La palabra de inicio del maestro (widget 6) hace que toda la clase empiece a la vez; insignia anónima en la tabla de posiciones de Transformaciones; Pausa detiene el reloj para comentar, y una ronda pausada se quita de la tabla de posiciones cuando termina; ronda de práctica cuando quieras.
Describe the transformation from the parent function to g.	Describe la transformación de la función base a g.
Which graph shows g (solid) with its parent function (dashed)?	¿Qué gráfica muestra g (continua) con su función base (discontinua)?
g(x) = −f(x): every y-value changes sign, including the constant.	g(x) = −f(x): cada valor de y cambia de signo, incluida la constante.
g(x) = f(−x): replace every x with −x.	g(x) = f(−x): reemplaza cada x por −x.
Family from an equation	Familia a partir de una ecuación
Family from a graph	Familia a partir de una gráfica
Parent functions	Funciones base
Transformations from a graph	Transformaciones a partir de una gráfica
Stretch, shrink or reflection	Estiramiento, compresión o reflexión
Graph of a stretch or shrink	Gráfica de un estiramiento o una compresión
Transformations from an equation	Transformaciones a partir de una ecuación
Constant and linear translations	Traslaciones de funciones constantes y lineales
Write g(x)	Escribe g(x)
`
const dir:Record<string,string>={up:'hacia arriba',down:'hacia abajo',left:'hacia la izquierda',right:'hacia la derecha'}
const u=(n:string)=>`${n} ${n==='1'?'unidad':'unidades'}`
/** Generated prompts and explanations. */
export function speedReviewTemplate(body:string,tr:(text:string)=>string):string|undefined{
 const rules:[RegExp,(...m:string[])=>string][]=[
  [/^Write a function g whose graph is a translation (\d+) units? to the (left|right) of the graph of f\.$/,(_,n,d)=>`Escribe una función g cuya gráfica sea una traslación de ${u(n)} ${dir[d]} de la gráfica de f.`],
  [/^Write a function g whose graph is a translation (\d+) units? (up|down) from the graph of f\.$/,(_,n,d)=>`Escribe una función g cuya gráfica sea una traslación de ${u(n)} ${dir[d]} de la gráfica de f.`],
  [/^Write a function g whose graph is a reflection in the (x|y)-axis of the graph of f\.$/,(_,a)=>`Escribe una función g cuya gráfica sea una reflexión de la gráfica de f respecto al eje ${a}.`],
  [/^Write a function g whose graph is a vertical (stretch|shrink) of the graph of f by a factor of (\S+)\.$/,(_,k,n)=>`Escribe una función g cuya gráfica sea ${k==='stretch'?'un estiramiento':'una compresión'} vertical de la gráfica de f por un factor de ${n}.`],
  [/^Replace x with x ([−+]) (\d+): inside goes the opposite way\.$/,(_,s,n)=>`Reemplaza x por x ${s} ${n}: adentro va al revés.`],
  [/^Add (-?\d+) to the whole function: outside does what it says\.$/,(_,n)=>`Suma ${n} a toda la función: afuera hace lo que dice.`],
  [/^g\(x\) = (\S+) · f\(x\): multiply the whole function, including the constant\.$/,(_,n)=>`g(x) = ${n} · f(x): multiplica toda la función, incluida la constante.`],
  [/^The constant parent is f\(x\) = 1\. From 1 to (-?\d+) is (\d+) units? (up|down)\.$/,(_,c,n,d)=>`La función constante base es f(x) = 1. De 1 a ${c} hay ${u(n)} ${dir[d]}.`],
  [/^Outside does what it says: ([−+]) (\d+) moves the line (up|down)\.$/,(_,s,n,d)=>`Afuera hace lo que dice: ${s} ${n} mueve la recta ${dir[d]}.`],
  [/^Question (\d+) · (.+)$/,(_,n,k)=>`Pregunta ${n} · ${tr(k)}`],
  [/^(\d+) points? \(paused, not ranked\)$/,(_,n)=>`${n} ${n==='1'?'punto':'puntos'} (pausada, sin clasificar)`],
 ]
 for(const [re,f] of rules){const m=body.match(re);if(m)return f(...m)}
 return undefined
}
