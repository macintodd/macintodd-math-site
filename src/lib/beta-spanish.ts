import {preactSpanish,preactTemplate,expandedPreactSpanish,expandedPreactTemplate} from './preact-five-spanish.ts'
import {preactSixSpanish,preactSixTemplate} from './preact-six-ten-spanish.ts'
import {actTrainingSpanish,actTrainingTemplate} from './act-training-spanish.ts'
import {generatedSpanish} from './generated-spanish.ts'
import {interceptSpanish} from './transformation-intercept-spanish.ts'
import {studioSpanish} from './transformation-studio-spanish.ts'
import {guidedDesmosSpanish} from './guided-desmos-spanish.ts'
import {warmupSpanish} from './transformation-warmup-spanish.ts'
import {systemsSpanish} from './systems-spanish.ts'
import {apTestHelpSpanish} from './ap-test-help-spanish.ts'
import {actSpanish} from './act-spanish.ts'
import {compositionSpanish} from './composition-spanish.ts'
import {functionMatchSpanish} from './function-match-spanish.ts'
import {apTestSpanish,apTestUiSpanish,apTestExtraSpanish} from './ap-test-review-spanish.ts'
import {plantSpanish} from './plant-growth-spanish.ts'
import {day2TestSpanish} from './day2-test-practice-spanish.ts'
import {parentLessonSpanish} from './parent-function-lesson-spanish.ts'
import {a2SequenceSpanish,a2SequenceTemplate} from './a2-sequence-spanish.ts'
import {a2ReviewSpanish,a2ReviewTemplate} from './a2-review-spanish.ts'
import {speedReviewSpanish,speedReviewTemplate} from './speed-review-spanish.ts'
import {a2LessonSpanish,a2LessonTemplate} from './a2-lesson-spanish.ts'
import {equationFamilySpanish} from './function-family-equations-spanish.ts'
import {familyGraphSpanish} from './function-family-graphs-spanish.ts'
import {precalcReviewSpanish} from './precalc-review.ts'
import {precalcReviewUiSpanish} from './precalc-review-spanish.ts'
import {day2Spanish} from './day2-review.ts'
import {day2ReviewUiSpanish} from './day2-review-spanish.ts'
import {day1Spanish} from './day1-review.ts'
import {day1ReviewUiSpanish} from './day1-review-spanish.ts'
import {linearWorksheetSpanish} from './linear-worksheet-spanish.ts'
import {parentGraphSpanish} from './parent-graph-spanish.ts'
import {apUnitSpanish} from './ap-unit1b-spanish.ts'
import {rationalSpanish} from './rational-spanish.ts'
import {parallelDrawingSpanish,parallelDrawingTemplate} from './parallel-drawing-spanish.ts'
import {transformationSpanish,transformationConfidence,transformationTemplate} from './transformation-spanish.ts'
import {completionSpanish} from './completion-spanish.ts'
import {parallelClassroomSpanish} from './parallel-classroom-spanish.ts'
import {slopeTwoPointsSpanish} from './slope-two-points-spanish.ts'
import {horizontalVerticalSpanish} from './horizontal-vertical-spanish.ts'
import {scaleSpanish} from './transformation-scale-spanish.ts'
import {equationSpanish,equationTemplate} from './equation-spanish.ts'
/** Reviewed, local classroom translations. Unknown copy stays in English rather than being sent to a service. */
const rows=String.raw`Write the Linear Equation: Parallel and Perpendicular	Escribe la ecuación lineal: rectas paralelas y perpendiculares
← Beta apps	← Aplicaciones beta
PreACT Labs	Laboratorios PreACT
Training Days	Días de entrenamiento
DISCOVER → EXPLAIN → PRACTICE	DESCUBRE → EXPLICA → PRACTICA
Ready to explore?	¿Listo para explorar?
Enter your name and hour, then explore what it means to draw a line through a point parallel to another line. Continue through parallel and perpendicular equation practice.	Escribe tu nombre y tu hora de clase. Después explora cómo trazar una recta que pase por un punto y sea paralela a otra. Luego practica las ecuaciones de rectas paralelas y perpendiculares.
Your name stays visible. Work and results remain local. Save a resume code before leaving.	Tu nombre permanece visible. Tu trabajo y tus resultados se quedan en esta página. Guarda un código para continuar antes de salir.
First name	Nombre
Last name	Apellido
Hour	Hora
Choose	Elige
Begin the discovery →	Comenzar la exploración →
Returning? Enter a resume code	¿Regresas? Escribe tu código para continuar
Resume code	Código para continuar
Continue saved progress	Continuar el progreso guardado
Enter your name and class hour.	Escribe tu nombre y tu hora de clase.
Check your resume code.	Revisa tu código para continuar.
Stop & save	Detener y guardar
Stop & save progress	Detener y guardar el progreso
Copy code	Copiar código
Show image to save to Photos	Mostrar imagen para guardar en Fotos
Download progress card	Descargar tarjeta de progreso
Keep practicing	Seguir practicando
Return to start	Volver al inicio
RESUME CODE	CÓDIGO PARA CONTINUAR
Code copied. Paste it into Notes or a document.	Código copiado. Pégalo en Notas o en un documento.
Code selected. Choose Copy, then paste it into Notes or a document.	Código seleccionado. Elige Copiar y pégalo en Notas o en un documento.
Touch and hold the image below, then choose Save to Photos. You can also take a screenshot.	Mantén presionada la imagen de abajo y elige Guardar en Fotos. También puedes tomar una captura de pantalla.
Touch and hold this image to save it to Photos.	Mantén presionada esta imagen para guardarla en Fotos.
Download requested for Files. In Safari, check Downloads beside the address bar. To save to Photos instead, touch and hold the image below.	Se solicitó la descarga a Archivos. En Safari, revisa Descargas junto a la barra de direcciones. Para guardarla en Fotos, mantén presionada la imagen de abajo.
On iPad:	En el iPad:
Downloads go to Files, not Photos; Safari controls the folder.	Las descargas se guardan en Archivos, no en Fotos; Safari controla la carpeta.
Enter the same name initials and hour, then enter this code to continue.	Escribe las mismas iniciales de tu nombre y apellido y la misma hora de clase; luego escribe este código para continuar.
Keep this card or copy the code before leaving.	Guarda esta tarjeta o copia el código antes de salir.
Keep your code or image before leaving. Enter the same name initials and hour when you return.	Guarda el código o la imagen antes de salir. Al regresar, usa las mismas iniciales y la misma hora de clase.
Completed progress is kept. The current construction or problem starts fresh.	Se conserva el progreso completado. La construcción o el problema actual comienza de nuevo.
SLIDE 1 · YOUR TARGET SKILL	DIAPOSITIVA 1 · TU OBJETIVO
Write the equation of a line through a given point	Escribe la ecuación de una recta que pase por un punto dado
and parallel to a given line.	y sea paralela a una recta dada.
Press Play. Then use your finger or Apple Pencil to draw a straight line through the gold point, parallel to the blue line.	Presiona Reproducir. Después usa tu dedo o el Apple Pencil para trazar una recta que pase por el punto dorado y sea paralela a la recta azul.
You do not need its equation yet. First, explore the direction.	Todavía no necesitas su ecuación. Primero explora la dirección.
Play opening scene ▶	Reproducir la escena inicial ▶
Play	Reproducir
Pause	Pausar
Next scene →	Siguiente escena →
Replay	Repetir
Redraw	Volver a dibujar
Watch the point and given line appear.	Observa cómo aparecen el punto y la recta dada.
A point like this will be given.	Se te dará un punto como este.
A line like this will be given to you.	Se te dará una recta como esta.
A line like this will be given.	Se te dará una recta como esta.
Draw a line through the point that is parallel to the given line.	Traza una recta que pase por el punto y sea paralela a la recta dada.
Draw a long stroke through the gold point. Lift your finger or Pencil to check.	Traza una línea larga que pase por el punto dorado. Levanta el dedo o el lápiz para verificarla.
Draw a longer line so its direction is clear. Start on one side of the gold point and draw through it.	Traza una línea más larga para mostrar su dirección. Empieza a un lado del punto dorado y pasa por él.
Draw through the gold point, following the blue line’s direction.	Dibuja pasando por el punto dorado y siguiendo la dirección de la recta azul.
The new line must go through (6, 7). Redraw your line through the gold point.	La nueva recta debe pasar por (6, 7). Vuelve a dibujarla pasando por el punto dorado.
Your line goes through the point, but its direction is not parallel to the blue line. Match the blue line’s tilt and redraw.	Tu recta pasa por el punto, pero su dirección no es paralela a la recta azul. Iguala la inclinación de la recta azul y vuelve a dibujar.
Correct! Your line goes through (6, 7) and is parallel to the blue line.	¡Correcto! Tu recta pasa por (6, 7) y es paralela a la recta azul.
Drawing interrupted. Try again.	Se interrumpió el dibujo. Inténtalo de nuevo.
Try again. Draw through the gold point.	Inténtalo de nuevo. Dibuja pasando por el punto dorado.
What does parallel mean? →	¿Qué significa paralelas? →
Each square is 1 unit.	Cada cuadro representa 1 unidad.
Given line:	Recta dada:
Given line	Recta dada
━ Given line	━ Recta dada
Your answer	Tu respuesta
Your constructed line	Tu recta construida
Selected points	Puntos seleccionados
SLIDE 2 · PUT IT IN YOUR OWN WORDS	DIAPOSITIVA 2 · EXPLÍCALO CON TUS PALABRAS
What does it mean for two lines to be parallel?	¿Qué significa que dos rectas sean paralelas?
What does parallel mean?	¿Qué significa paralelas?
Look at these two lines and imagine extending them in both directions.	Observa estas dos rectas e imagina que se prolongan en ambas direcciones.
Your explanation	Tu explicación
Describe what you notice about the two lines.	Describe lo que observas en las dos rectas.
Compare my explanation	Comparar mi explicación
Compare with this idea:	Compara tu respuesta con esta idea:
Parallel lines lie in the same plane and never intersect, even if extended in both directions. They keep the same direction and the same distance apart.	Las rectas paralelas están en el mismo plano y nunca se cruzan, aunque se prolonguen en ambas direcciones. Mantienen la misma dirección y la misma distancia entre sí.
For nonvertical lines, we will investigate what that means about their slopes.	Para las rectas no verticales, investigaremos qué significa esto para sus pendientes.
Find parallel pairs →	Encontrar pares de rectas paralelas →
SPOT PARALLEL LINES ·	IDENTIFICA RECTAS PARALELAS ·
Which pair of lines is parallel?	¿Qué par de rectas es paralelo?
Look for two distinct lines that keep the same direction and never meet. Choose their two letters.	Busca dos rectas distintas que mantengan la misma dirección y nunca se crucen. Elige sus dos letras.
Choose exactly two line labels.	Elige exactamente dos letras de rectas.
Correct! Those two lines keep the same direction and never meet.	¡Correcto! Esas dos rectas mantienen la misma dirección y nunca se cruzan.
Not this pair. Parallel lines keep the same direction and the same distance apart. Try another pair.	Ese par no es correcto. Las rectas paralelas mantienen la misma dirección y la misma distancia entre sí. Prueba otro par.
Check parallel pair	Verificar el par paralelo
Next graph →	Siguiente gráfica →
Now find slopes & construct →	Ahora encuentra pendientes y construye →
Line	Recta
DISCOVERY	EXPLORACIÓN
1 · Find the given blue line’s slope.	1 · Encuentra la pendiente de la recta azul dada.
2 · Pick P off the blue line.	2 · Elige P fuera de la recta azul.
4 · Find your new line’s slope.	4 · Encuentra la pendiente de tu nueva recta.
Compare the two slopes.	Compara las dos pendientes.
Original slope	Pendiente original
Second line slope	Pendiente de la segunda recta
Slope of the new line	Pendiente de la nueva recta
Substitution slope	Pendiente para sustituir
Rise	Vertical
Run	Horizontal
Check slope	Verificar pendiente
✓ Given slope:	✓ Pendiente dada:
✓ Original slope:	✓ Pendiente original:
✓ Second line slope:	✓ Pendiente de la segunda recta:
✓ New slope:	✓ Pendiente nueva:
Point removed. Choose another integer intersection.	Punto eliminado. Elige otra intersección con coordenadas enteras.
Choose a first point that is not on the blue line.	Elige un primer punto que no esté en la recta azul.
Now choose a second point. Tap Q again to remove it and its line.	Ahora elige un segundo punto. Toca Q otra vez para eliminarlo junto con su recta.
Tap Q to remove your second point before trying a new one.	Toca Q para eliminar tu segundo punto antes de probar otro.
They are parallel! Now find the slope of your orange line.	¡Son paralelas! Ahora encuentra la pendiente de tu recta naranja.
You made a right angle! Now find the slope of your orange line.	¡Formaste un ángulo recto! Ahora encuentra la pendiente de tu recta naranja.
Try the same rise/run as the blue line.	Prueba el mismo cociente de cambio vertical entre cambio horizontal que tiene la recta azul.
Try swapping rise and run and changing one sign.	Prueba intercambiando el cambio vertical y el horizontal y cambiando un signo.
✓ Original slope checked. Now choose an integer point that is not on the blue line.	✓ Pendiente original verificada. Ahora elige un punto con coordenadas enteras que no esté en la recta azul.
Enter rise and run in the two boxes. Count signed rise/run on the blue line. Use 1 as the run for an integer slope.	Escribe el cambio vertical y el horizontal en las dos casillas. Cuenta con sus signos en la recta azul. Usa 1 en el denominador si la pendiente es un entero.
Both slopes match. Parallel lines keep the same direction and never meet.	Las pendientes son iguales. Las rectas paralelas mantienen la misma dirección y nunca se cruzan.
The slopes multiply to −1. These lines meet at a right angle.	El producto de las pendientes es −1. Estas rectas se cruzan formando un ángulo recto.
Count rise and run from left to right on your orange line. Enter both parts of the fraction and keep the sign.	Cuenta los cambios vertical y horizontal de izquierda a derecha en la recta naranja. Escribe ambas partes de la fracción y conserva el signo.
Not yet? Tap Q again to remove it and the orange line.	¿Todavía no? Toca Q otra vez para eliminarlo junto con la recta naranja.
Yes — check my construction	Sí — verificar mi construcción
Try a second construction →	Probar una segunda construcción →
What can we conclude? →	¿Qué podemos concluir? →
WHAT DID YOU DISCOVER?	¿QUÉ DESCUBRISTE?
What can you conclude about the slope of	¿Qué puedes concluir sobre la pendiente de las rectas
lines?	?
For these nonvertical lines, compare the slope data before choosing your conclusion.	Para estas rectas no verticales, compara los datos de sus pendientes antes de elegir tu conclusión.
Your three correct parallel-line matches	Tus tres pares correctos de rectas paralelas
Three parallel-line examples	Tres ejemplos de rectas paralelas
Graph	Gráfica
· Lines	· Rectas
Different lines. Compare their slopes in every example.	Son rectas distintas. Compara sus pendientes en cada ejemplo.
Parallel lines have equal slopes and different y-intercepts.	Las rectas paralelas tienen pendientes iguales y distintas intersecciones con el eje y.
Parallel slopes are always opposites.	Las pendientes de rectas paralelas siempre son opuestas.
Parallel slopes must multiply to −1.	El producto de las pendientes de rectas paralelas debe ser −1.
Nonvertical perpendicular lines have slopes whose product is −1.	Las rectas perpendiculares no verticales tienen pendientes cuyo producto es −1.
Perpendicular lines always have equal slopes.	Las rectas perpendiculares siempre tienen pendientes iguales.
Perpendicular slopes are opposites, with no need to take reciprocals.	Las pendientes perpendiculares son opuestas y no es necesario tomar los recíprocos.
Exactly. Equal slopes keep the same direction. Different intercepts make distinct lines.	Exacto. Las pendientes iguales mantienen la misma dirección. Las distintas intersecciones con el eje y hacen que las rectas sean diferentes.
Exactly. Swap rise and run and reverse the sign: the slopes are negative reciprocals.	Exacto. Intercambia el cambio vertical y el horizontal y cambia el signo: las pendientes son recíprocas opuestas.
Look back at the two slopes you checked. Were their values equal?	Revisa las dos pendientes que verificaste. ¿Eran iguales sus valores?
Try slopes 2 and −1/2. Their product is −1. Opposites alone, like 2 and −2, do not generally make a right angle.	Prueba con las pendientes 2 y −1/2. Su producto es −1. Ser opuestas, como 2 y −2, no basta para formar un ángulo recto.
Use this slope relationship →	Usar esta relación entre pendientes →
SAME SLOPE, NEW REPRESENTATION ·	MISMA PENDIENTE, OTRA REPRESENTACIÓN ·
What is the slope of a line parallel to this line?	¿Cuál es la pendiente de una recta paralela a esta?
You only need the slope. Do not write a new equation yet.	Solo necesitas la pendiente. Todavía no escribas una ecuación nueva.
Slope of a parallel line	Pendiente de una recta paralela
Check parallel slope	Verificar la pendiente paralela
Show a hint	Mostrar una pista
Next slope question →	Siguiente pregunta de pendiente →
Now write the equation →	Ahora escribe la ecuación →
One supported stretch: find the given line’s slope by rewriting it as y = mx + b. The parallel-line rule stays the same.	Un reto con ayuda: encuentra la pendiente de la recta dada al reescribirla como y = mx + b. La regla de las rectas paralelas no cambia.
Tap an integer point on the blue line to show its coordinates.	Toca un punto de la recta azul con coordenadas enteras para mostrarlas.
Exactly! Once you know this line’s slope, you know the slope of every line parallel to it.	¡Exacto! Cuando conoces la pendiente de esta recta, conoces la de todas las rectas paralelas a ella.
Find the given line’s slope first, then keep that same value and sign. Fill both rise and run boxes. A hint is available if you need it.	Primero encuentra la pendiente de la recta dada y conserva su valor y su signo. Llena las dos casillas de la fracción. Hay una pista disponible si la necesitas.
In y = mx + b, the coefficient of x is m. Keep that slope for a parallel line.	En y = mx + b, el coeficiente de x es m. Conserva esa pendiente para una recta paralela.
Keep the complete coefficient of x, including its negative sign. A parallel line has the same slope.	Conserva el coeficiente completo de x, incluido el signo negativo. Una recta paralela tiene la misma pendiente.
Count rise and run between two integer points on the given line. Every parallel line has that same rise/run ratio.	Cuenta los cambios vertical y horizontal entre dos puntos con coordenadas enteras de la recta dada. Todas las rectas paralelas tienen ese mismo cociente.
Count from left to right. Falling means negative rise. Keep that signed slope for a parallel line.	Cuenta de izquierda a derecha. Si la recta baja, el cambio vertical es negativo. Conserva esa pendiente con su signo para una recta paralela.
Rewrite in slope-intercept form: subtract 2x from both sides, then divide every term by 5. The coefficient of x is the slope; use that same slope for a parallel line.	Reescribe en la forma pendiente-intersección: resta 2x en ambos lados y divide cada término entre 5. El coeficiente de x es la pendiente; usa esa misma pendiente para una recta paralela.
SEE THE PROBLEM ·	OBSERVA EL PROBLEMA ·
Here is a line on a graph.	Aquí hay una recta en una gráfica.
The blue line is the given line. Its equation is:	La recta azul es la recta dada. Su ecuación es:
The new line must pass through this point.	La nueva recta debe pasar por este punto.
Determine the equation of the line that passes through	Determina la ecuación de la recta que pasa por
and is	y es
parallel	paralela
perpendicular	perpendicular
The star marks the given point. It is not on the blue line.	La estrella marca el punto dado. No está en la recta azul.
Parallel lines must have the same slope.	Las rectas paralelas deben tener la misma pendiente.
Since the	Como la
new line	nueva recta
must be parallel to the original line, keep the slope:	debe ser paralela a la original, conserva la pendiente:
The point is fixed; the direction is now fixed too.	El punto es fijo; ahora también lo es la dirección.
The problem is now simpler.	El problema ahora es más sencillo.
Determine the equation of the line with slope	Determina la ecuación de la recta con pendiente
that passes through	que pasa por
Start at the star. Count	Empieza en la estrella. Cuenta
right 4	4 a la derecha
, then	, después
up 1	1 hacia arriba
. This gives another point on the new line.	. Esto da otro punto en la nueva recta.
We need the equation of this line.	Necesitamos la ecuación de esta recta.
The orange line passes through the star and has the same slope as the blue line.	La recta naranja pasa por la estrella y tiene la misma pendiente que la recta azul.
Use the point and slope in:	Usa el punto y la pendiente en:
Next: substitute the quantities, distribute, and isolate y.	Después: sustituye las cantidades, distribuye y despeja y.
Read at your own pace with Next, or play the explanation. The graph and text tell the same story.	Lee a tu ritmo con Siguiente o reproduce la explicación. La gráfica y el texto muestran la misma idea.
← Back	← Atrás
Play explanation	Reproducir explicación
Replay explanation	Repetir explicación
Next explanation →	Siguiente explicación →
Use point-slope form →	Usar la forma punto-pendiente →
New line	Nueva recta
Run 4 →	Avance 4 →
Rise 1 ↑	Vertical 1 ↑
WORKED EXAMPLE · UNSCORED	EJEMPLO GUIADO · SIN CALIFICACIÓN
Find the equation through	Encuentra la ecuación que pasa por
that is	que es
 to:	a:
Read the original slope.	Lee la pendiente original.
Keep the same slope.	Conserva la misma pendiente.
Find the negative reciprocal.	Encuentra el recíproco opuesto.
Use the point, then write y = mx + b.	Usa el punto y escribe y = mx + b.
Substitute the point and slope	Sustituye el punto y la pendiente
The point is	El punto es
. The new slope is	. La nueva pendiente es
. Put each quantity in its place; keep its sign.	. Coloca cada cantidad en su lugar y conserva su signo.
y₁ value	Valor de y₁
x₁ value	Valor de x₁
Check substitution	Verificar sustitución
Fill the point-slope boxes with y₁, the slope, and x₁.	Llena las casillas de la forma punto-pendiente con y₁, la pendiente y x₁.
Use the y-coordinate of the given point for y₁.	Usa la coordenada y del punto dado para y₁.
Use the new line’s verified slope for m.	Usa la pendiente verificada de la nueva recta para m.
Use the x-coordinate of the given point for x₁. Keep each coordinate’s sign; subtraction is already in the formula.	Usa la coordenada x del punto dado para x₁. Conserva el signo de cada coordenada; la resta ya está escrita en la fórmula.
✓ Point-slope form	✓ Forma punto-pendiente
Distribute the slope	Distribuye la pendiente
Multiply the slope by both terms inside the parentheses. Keep the left side unchanged. Type the entire right side, including x.	Multiplica la pendiente por ambos términos del paréntesis. Conserva el lado izquierdo. Escribe todo el lado derecho, incluida la x.
Distributed right-hand expression	Expresión distribuida del lado derecho
Check distribution	Verificar distribución
Multiply the slope by x and by the signed constant inside the parentheses. Enter the entire right-hand expression, including x.	Multiplica la pendiente por x y por la constante con su signo dentro del paréntesis. Escribe toda la expresión del lado derecho, incluida la x.
✓ Distributed	✓ Expresión distribuida
Isolate y	Despeja y
Undo the subtraction beside y and combine the constant terms. Write your final answer in slope-intercept form.	Deshaz la resta junto a y y combina las constantes. Escribe tu respuesta final en la forma pendiente-intersección.
Your complete equation: y = …	Tu ecuación completa: y = …
Check equation	Verificar ecuación
Use slope-intercept form: y = mx + b.	Usa la forma pendiente-intersección: y = mx + b.
Keep x beside the slope: the slope multiplies x.	Mantén la x junto a la pendiente: la pendiente multiplica a x.
Enter your answer before checking.	Escribe tu respuesta antes de verificarla.
You can correct it and check again.	Puedes corregirla y volver a verificar.
✓ Checked. Keep going.	✓ Verificado. Sigue adelante.
✓ Your equation	✓ Tu ecuación
Same slope, different starting place—like two ski tracks that never collide.	Misma pendiente y distinto punto de partida: ¡como dos pistas de esquí que nunca se encuentran!
A perfect right-angle reunion. Your slopes took a turn for the better.	¡Un encuentro en ángulo recto perfecto! Tus pendientes dieron un buen giro.
Review skill & begin practice →	Repasar el objetivo y comenzar la práctica →
Explore perpendicular lines →	Explorar rectas perpendiculares →
Next problem →	Siguiente problema →
Finish & reflect →	Terminar y reflexionar →
Work tools	Herramientas de trabajo
Keypad	Teclado
Scratch work	Borrador
Slope keypad	Teclado de pendiente
Answer keypad	Teclado de respuestas
For slope, enter rise then press / to move to run—or tap the lower box. Use 1 as the run for an integer slope. For the final equation, include y = and x. On the distribution step, enter only the right-hand expression.	Para la pendiente, escribe el cambio vertical y presiona / para ir al denominador, o toca la casilla inferior. Usa 1 como denominador de una pendiente entera. En la ecuación final incluye y = y x. Al distribuir, escribe solo la expresión del lado derecho.
Clear	Borrar
Backspace	Retroceso
Pen	Lápiz
Eraser	Borrador
Undo stroke	Deshacer trazo
Clear scratch work	Borrar los trazos
Use a finger or Apple Pencil. Scratch work stays on this device and clears for the next problem.	Usa el dedo o el Apple Pencil. Tus trazos se quedan en este dispositivo y se borran al pasar al siguiente problema.
Back to answers & keypad	Volver a respuestas y teclado
YOUR TARGET SKILL	TU OBJETIVO
Let’s work one together.	Resolvamos un ejemplo juntos.
Here’s what you’re learning.	Esto es lo que estás aprendiendo.
Begin →	Comenzar →
Skill:	Objetivo:
Write the equation of a line through a given point that is	Escribe la ecuación de una recta que pase por un punto dado y sea
to another line, in slope-intercept form.	a otra recta, en la forma pendiente-intersección.
Keep the original slope.	Conserva la pendiente original.
Use the negative reciprocal of the original slope.	Usa el recíproco opuesto de la pendiente original.
Use the given point in point-slope form, distribute, then isolate y.	Usa el punto dado en la forma punto-pendiente, distribuye y despeja y.
This example is unscored.	Este ejemplo no tiene calificación.
Six practice problems. Help fades as you progress. Correct your work and keep going.	Hay seis problemas de práctica. La ayuda disminuye a medida que avanzas. Corrige tu trabajo y sigue adelante.
PART 1	PARTE 1
PART 2	PARTE 2
LINES	RECTAS
Keep the direction. Change the line.	Conserva la dirección. Cambia la recta.
Turn the direction by a right angle.	Gira la dirección formando un ángulo recto.
READ THIS BEFORE YOU BEGIN	LEE ESTO ANTES DE COMENZAR
First, find a parallel pair in three different graphs. Then determine the slope of a blue line and construct your own parallel line through a point you choose.	Primero encuentra un par de rectas paralelas en tres gráficas. Después determina la pendiente de la recta azul y construye tu propia recta paralela a través del punto que elijas.
Perpendicular lines meet at 90°, a right angle. First find the slope of the blue line. Then construct an orange line and compare the two slopes.	Las rectas perpendiculares se cruzan a 90°, un ángulo recto. Primero encuentra la pendiente de la recta azul. Después construye una recta naranja y compara las dos pendientes.
First, try it with a graph. Every selectable point has integer coordinates.	Primero explora con una gráfica. Todos los puntos que puedes elegir tienen coordenadas enteras.
Explore on the graph →	Explorar en la gráfica →
Start with parallel-line matches →	Comenzar con pares de rectas paralelas →
Your target skill	Tu objetivo
Determine the equation of a line through a given point that is	Determina la ecuación de una recta que pase por un punto dado y sea
to a given line.	a una recta dada.
Read the original slope from the given equation.	Lee la pendiente original de la ecuación dada.
Take the negative reciprocal: flip the fraction and change the sign.	Toma el recíproco opuesto: invierte la fracción y cambia el signo.
Use the given point in	Usa el punto dado en
Distribute and isolate y to write	Distribuye y despeja y para escribir
Special case: a horizontal line and a vertical line are perpendicular. Vertical lines use	Caso especial: una recta horizontal y una vertical son perpendiculares. Las rectas verticales usan
and have undefined slope. This practice uses nonzero, finite slopes so every final answer can be written in slope-intercept form.	y su pendiente no está definida. En esta práctica se usan pendientes finitas distintas de cero para que todas las respuestas puedan escribirse en la forma pendiente-intersección.
Walk through an example →	Resolver un ejemplo guiado →
See the problem on a graph →	Ver el problema en una gráfica →
Completion mastery includes corrected work. First-try success is separate.	El dominio por finalización incluye el trabajo corregido. Los aciertos al primer intento se informan por separado.
Final score:	Puntuación final:
Parallel:	Paralelas:
Parallel	Paralelas
Perpendicular	Perpendiculares
/6 · Perpendicular	/6 · Perpendiculares
/6 · Perpendicular:	/6 · Perpendiculares:
/6 · First try:	/6 · Primer intento:
· Completed	· Completado
Create my results image	Crear mi imagen de resultados
Download scorecard	Descargar tarjeta de resultados
New student / session	Nuevo estudiante / sesión
Corrective retries are part of learning and do not reduce completion credit.	Corregir los errores forma parte del aprendizaje y no reduce el crédito por completar la práctica.
Submit this named, dated scorecard in Google Classroom.	Entrega esta tarjeta con nombre y fecha en Google Classroom.
YOUR REFLECTION	TU REFLEXIÓN
Your reflection	Tu reflexión
Last step · Your reflection	Último paso · Tu reflexión
Answer both questions, then prepare your final scorecard. These ratings do not change your score.	Responde ambas preguntas y prepara tu tarjeta final. Estas valoraciones no cambian tu puntuación.
Include both answers with your name, date, and score in your screenshot.	Incluye ambas respuestas junto con tu nombre, fecha y puntuación en la captura de pantalla.
How independently can you write the equation of a line through a point parallel or perpendicular to a given line?	¿Con cuánta independencia puedes escribir la ecuación de una recta que pase por un punto y sea paralela o perpendicular a una recta dada?
1.	1.
2. How was this widget’s practice for you?	2. ¿Cómo te pareció esta práctica?
How was this widget’s practice for you?	¿Cómo te pareció esta práctica?
1 = I need help · 5 = I can explain it	1 = Necesito ayuda · 5 = Puedo explicarlo
1 = Too easy · 3 = Just right · 5 = Too difficult	1 = Demasiado fácil · 3 = Adecuado · 5 = Demasiado difícil
I need help	Necesito ayuda
I need more practice	Necesito más práctica
I can do some steps	Puedo hacer algunos pasos
I can do it independently	Puedo hacerlo sin ayuda
I can explain it	Puedo explicarlo
Too easy	Demasiado fácil
A little easy	Un poco fácil
Just right	Adecuado
A little difficult	Un poco difícil
Too difficult	Demasiado difícil
Not answered	Sin responder
Edit reflection answers	Editar las respuestas de reflexión
Show my final scorecard	Mostrar mi tarjeta final
Survey answers do not change the score.	Las respuestas de reflexión no cambian la puntuación.
Save or Share Image	Guardar o compartir imagen
Share menu open…	Menú de compartir abierto…
On iPad, choose “Save Image” or “Save to Photos” if offered. You can also touch and hold the image below.	En el iPad, elige “Guardar imagen” o “Guardar en Fotos” si aparece la opción. También puedes mantener presionada la imagen de abajo.
If you saved the image, open Google Classroom and attach it to your assignment.	Si guardaste la imagen, abre Google Classroom y adjúntala a tu tarea.
This browser cannot open the image share menu. Touch and hold the image below, then choose Save to Photos or Save Image.	Este navegador no puede abrir el menú para compartir imágenes. Mantén presionada la imagen de abajo y elige Guardar en Fotos o Guardar imagen.
The menu could not open. Touch and hold the image below to save it instead.	No se pudo abrir el menú. Mantén presionada la imagen de abajo para guardarla.
Touch and hold the image below, then choose Save to Photos or Save Image.	Mantén presionada la imagen de abajo y elige Guardar en Fotos o Guardar imagen.
The graph expanded to give your line room.	La gráfica se amplió para dar espacio a tu recta.
The saved progress is inconsistent.	El progreso guardado no es válido.
Use a resume code from Write the Linear Equation: Parallel and Perpendicular.	Usa un código de Escribe la ecuación lineal: rectas paralelas y perpendiculares.
Check the code: a character is missing or changed.	Revisa el código: falta un carácter o se cambió alguno.
The code check did not match. Copy the whole code again.	No se pudo verificar el código. Vuelve a copiarlo completo.
Use the same name initials and class hour as your saved card.	Usa las mismas iniciales de tu nombre y apellido y la misma hora de clase que en tu tarjeta guardada.
This checkpoint has invalid progress.	Este código contiene un progreso no válido.
Incomplete code.	El código está incompleto.
Invalid saved progress.	El progreso guardado no es válido.
This session is too large to save.	Esta sesión es demasiado larga para guardarla.
Unknown checkpoint extension.	El formato del código no se reconoce.
Saved:	Guardado:
Skill practiced:	Objetivo practicado:
Write the equation of a line through a point parallel or perpendicular to a given line.	Escribir la ecuación de una recta que pase por un punto y sea paralela o perpendicular a una recta dada.
Confidence	Confianza
Difficulty	Dificultad
Scratch pad tools	Herramientas del borrador
Explanation controls	Controles de la explicación
Work tools	Herramientas de trabajo
Discover the slopes. Write the equation.	Descubre las pendientes. Escribe la ecuación.
Do your lines look parallel?	¿Tus rectas parecen paralelas?
Do your lines look perpendicular?	¿Tus rectas parecen perpendiculares?
Read the coefficient of x in the given equation. That is the original slope.	Lee el coeficiente de x en la ecuación dada. Esa es la pendiente original.
Draw a long line through the given point and PARALLEL to the given line.	Dibuja una recta larga que pase por el punto dado y sea PARALELA a la recta dada.
Redraw your line.	Vuelve a dibujar tu recta.
SPOT PARALLEL LINES · THREE IN A ROW	IDENTIFICA PARALELAS · TRES SEGUIDAS
Choose two letters. Look for lines that keep the same direction and never meet.	Elige dos letras. Busca rectas que mantengan la misma dirección y nunca se crucen.
Correct in a row:	Correctas seguidas:
Compare slopes →	Comparar pendientes →
Retry with a new graph	Reintentar con otra gráfica
Not this pair. Parallel lines keep the same direction and the same distance apart. Try a new graph; build three correct in a row.	Este par no es correcto. Las rectas paralelas mantienen la misma dirección y la misma distancia entre sí. Intenta otra gráfica; acierta tres seguidas.
Compare the slope data from the two pairs you just measured. Then complete the statement.	Compara las pendientes de los dos pares que acabas de medir. Luego completa la oración.
Measured pair	Par medido
Blue line:	Recta azul:
Orange line:	Recta naranja:
Parallel lines have	Las rectas paralelas tienen pendientes
slopes.	.
Parallel slope conclusion	Conclusión sobre las pendientes paralelas
Check conclusion	Verificar conclusión
Exactly! Parallel lines have equal slopes. Different intercepts make them different lines.	¡Exacto! Las rectas paralelas tienen pendientes iguales. Sus diferentes intersecciones con el eje y las hacen rectas distintas.
Compare each pair of measured slopes. Are they equal or different? Fill the blank with one word.	Compara las pendientes de cada par. ¿Son iguales o diferentes? Completa el espacio con una palabra.
How do the slopes of parallel lines compare?	¿Cómo se comparan las pendientes de las rectas paralelas?
First, determine the slope of the blue line. Tap integer points on it if that helps.	Primero determina la pendiente de la recta azul. Si te ayuda, toca puntos con coordenadas enteras en ella.
Now determine the slope of the orange parallel line.	Ahora determina la pendiente de la recta naranja paralela.
Write the equation of the orange parallel line in slope-intercept form.	Escribe la ecuación de la recta naranja paralela en la forma pendiente-intersección.
Compare your two measured slopes before continuing.	Compara las dos pendientes que mediste antes de continuar.
✓ Blue-line slope checked. A parallel orange line is now drawn. Determine its slope next.	✓ Pendiente azul verificada. Ahora aparece una recta naranja paralela. Determina su pendiente.
Try again: count signed rise and run between integer points on the blue line. Use 1 for the run of an integer slope.	Intenta otra vez: cuenta el cambio vertical con signo y el cambio horizontal entre puntos enteros de la recta azul. Usa 1 como denominador para una pendiente entera.
✓ Orange-line slope checked. Now write its equation in slope-intercept form.	✓ Pendiente naranja verificada. Ahora escribe su ecuación en la forma pendiente-intersección.
Look at both lines. Count the orange line’s rise and run, or compare its direction with the blue line.	Observa las dos rectas. Cuenta los cambios vertical y horizontal de la recta naranja o compara su dirección con la azul.
Correct! Both lines have the same slope. Your equation describes the orange parallel line.	¡Correcto! Las dos rectas tienen la misma pendiente. Tu ecuación describe la recta naranja paralela.
Use y = mx + b. Keep the measured slope and read the orange line’s y-intercept. Include x beside the slope.	Usa y = mx + b. Conserva la pendiente medida e identifica la intersección de la recta naranja con el eje y. Incluye x junto a la pendiente.
Blue-line slope	Pendiente de la recta azul
Orange-line slope	Pendiente de la recta naranja
Equation of the orange line: y = …	Ecuación de la recta naranja: y = …
✓ Blue slope:	✓ Pendiente azul:
✓ Orange slope:	✓ Pendiente naranja:
Compare a second pair →	Comparar un segundo par →
Enter the given point and verified slope in the boxes beside the keypad.	Ingresa el punto dado y la pendiente verificada en los espacios junto al teclado.
Determine the given line’s slope. A parallel line has that same slope.	Determina la pendiente de la recta dada. Una recta paralela tiene esa misma pendiente.
Ask yourself: What is the slope of the line given? Keep that same slope for a parallel line. A hint is available.	Pregúntate: ¿Cuál es la pendiente de la recta dada? Usa esa misma pendiente para una recta paralela. Hay pistas disponibles.
Hint	Pista
Count rise over run from left to right. A downward change has a negative sign.	Cuenta el cambio vertical sobre el horizontal de izquierda a derecha. Un cambio hacia abajo tiene signo negativo.
Parallel lines have the same slope. For the orange equation, read its y-intercept and use y = mx + b.	Las rectas paralelas tienen la misma pendiente. Para la ecuación naranja, identifica su intersección con el eje y y usa y = mx + b.
For perpendicular slopes, flip the fraction and change its sign.	Para pendientes perpendiculares, invierte la fracción y cambia su signo.
Find the original slope first.	Primero encuentra la pendiente original.
Keep the same slope, including its sign.	Conserva la misma pendiente, incluido su signo.
Flip the slope fraction and change its sign.	Invierte la fracción de la pendiente y cambia su signo.
Use the point in y − y₁ = m(x − x₁). Distribute, then isolate y.	Usa el punto en y − y₁ = m(x − x₁). Distribuye y luego despeja y.
A parallel line has the same slope, including the sign.	Una recta paralela tiene la misma pendiente, incluido el signo.
In y = mx + b, the coefficient multiplying x is the slope.	En y = mx + b, el coeficiente que multiplica a x es la pendiente.
Tap two integer points on the blue line to see their coordinates. Tapping is optional.	Toca dos puntos enteros de la recta azul para ver sus coordenadas. Esto es opcional.
Count from left to right: change in y is rise; change in x is run. A fall gives a negative rise.	Cuenta de izquierda a derecha: el cambio en y es vertical; el cambio en x es horizontal. Una bajada da un cambio vertical negativo.
Rewrite the given line in slope-intercept form.	Reescribe la recta dada en la forma pendiente-intersección.
Subtract 2x from both sides: 5y = −2x + 10.	Resta 2x de ambos lados: 5y = −2x + 10.
Divide every term by 5: y = (−2/5)x + 2.	Divide cada término entre 5: y = (−2/5)x + 2.
Parallel slope conclusion:	Conclusión sobre las pendientes paralelas:
Check	Verificar
All hints shown	Todas las pistas mostradas
Given point and given line.	Punto dado y recta dada.
`;
const normalize=(s:string)=>s.replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
const translations=new Map((actTrainingSpanish.trim()+'\n'+preactSixSpanish.trim()+'\n'+expandedPreactSpanish.trim()+'\n'+preactSpanish.trim()+'\n'+interceptSpanish.trim()+'\n'+studioSpanish.trim()+'\n'+guidedDesmosSpanish.trim()+'\n'+warmupSpanish.trim()+'\n'+systemsSpanish.trim()+'\n'+apTestHelpSpanish.trim()+'\n'+actSpanish.trim()+'\n'+compositionSpanish.trim()+'\n'+functionMatchSpanish.trim()+'\n'+apTestSpanish.trim()+'\n'+apTestUiSpanish.trim()+'\n'+apTestExtraSpanish.trim()+'\n'+transformationSpanish.trim()+'\n'+transformationConfidence.trim()+'\n'+completionSpanish.trim()+'\n'+rows.trim()+'\n'+equationSpanish.trim()+'\n'+scaleSpanish.trim()+'\n'+horizontalVerticalSpanish.trim()+'\n'+slopeTwoPointsSpanish.trim()+'\n'+parallelClassroomSpanish.trim()+'\n'+parallelDrawingSpanish.trim()+'\n'+apUnitSpanish.trim()+'\n'+rationalSpanish.trim()+'\n'+parentGraphSpanish.trim()+'\n'+linearWorksheetSpanish.trim()+'\n'+day2Spanish.trim()+'\n'+day2ReviewUiSpanish.trim()+'\n'+day1Spanish.trim()+'\n'+day1ReviewUiSpanish.trim()+'\n'+precalcReviewSpanish.trim()+'\n'+precalcReviewUiSpanish.trim()+'\n'+familyGraphSpanish.trim()+'\n'+equationFamilySpanish.trim()+'\n'+parentLessonSpanish.trim()+'\n'+a2SequenceSpanish.trim()+'\n'+a2ReviewSpanish.trim()+'\n'+speedReviewSpanish.trim()+'\n'+a2LessonSpanish.trim()+'\n'+day2TestSpanish.trim()+'\n'+plantSpanish.trim()).split('\n').map(row=>{const i=row.indexOf('\t');return [normalize(row.slice(0,i)).toLowerCase(),row.slice(i+1)]}))
export function spanishText(value:string,context=''):string{
 const body=normalize(value);if(!body)return value
 let translated=translations.get(body.toLowerCase())??preactTemplate(body)??expandedPreactTemplate(body)??preactSixTemplate(body)??actTrainingTemplate(body)??generatedSpanish(body)??undefined
 if(/^(parallel|perpendicular)$/i.test(body)){const plural=/\blines\b|\bslopes\b/i.test(context)||body===body.toUpperCase();translated=body.toLowerCase()==='parallel'?(plural?'paralelas':'paralela'):(plural?'perpendiculares':'perpendicular')}
 if(!translated&&body.endsWith(' You can correct it and check again.')){const prefix=body.slice(0,-' You can correct it and check again.'.length),part=spanishText(prefix,context);if(part!==prefix)translated=part+' Puedes corregirla y volver a verificar.'}
 const patterns:[RegExp,(...matches:string[])=>string][]=[
 [/^Hints viewed: (\d+)$/,(_,n)=>`Pistas consultadas: ${n}`],
 [/^Level (\d) · (\d+) correct · streak (\d+) · best (\d+)$/,(_,l,n,s,b)=>`Nivel ${l} · ${n} correctas · racha ${s} · mejor ${b}`],
 [/^Hint ([1-9])$/,(_,n)=>`Pista ${n}`],
 [/^Redraw your line\. (.+)$/,(_,tail)=>`Vuelve a dibujar tu recta. ${spanishText(tail,context)}`],
 [/^The slope is (.+)\. Use that value for the parallel line\.$/,(_,m)=>`La pendiente es ${m}. Usa ese valor para la recta paralela.`],
 [/^The slope is (.+)\. An equivalent fraction is also correct\.$/,(_,m)=>`La pendiente es ${m}. Una fracción equivalente también es correcta.`],
 [/^Parallel slope conclusion: Parallel lines have (.+) slopes\.$/,(_,answer)=>`Conclusión: Las pendientes de las rectas paralelas son iguales. Respuesta: ${answer}.`],
 [/^3 · Pick Q for a (parallel|perpendicular) line through P\.$/,(_,r)=>`3 · Elige Q para una recta ${r==='parallel'?'paralela':'perpendicular'} que pase por P.`],
 [/^Do the lines look (parallel|perpendicular)\? Check your construction, or tap Q to try again\.$/,(_,r)=>`¿Las rectas parecen ${r==='parallel'?'paralelas':'perpendiculares'}? Verifica tu construcción o toca Q para intentarlo de nuevo.`],
 [/^Not (parallel|perpendicular) yet\. (.+)$/,(_,r,tail)=>`Todavía no son ${r==='parallel'?'paralelas':'perpendiculares'}. ${spanishText(tail,context)}`],
 [/^Tap Q to remove your second point and its line, then try again\. (.+)$/,(_,tail)=>`Toca Q para eliminar el segundo punto y su recta; vuelve a intentarlo. ${spanishText(tail,context)}`],
 [/^Check your (matching|negative reciprocal) slope\. Use point-slope form, distribute, and isolate y\.$/,(_,r)=>`Verifica que la pendiente ${r==='matching'?'sea igual':'sea el recíproco opuesto'}. Usa la forma punto-pendiente, distribuye y despeja y.`],
 [/^The original slope is (.+)\. Flip its numerator and denominator, then change its sign\.$/,(_,m)=>`La pendiente original es ${m}. Invierte el numerador y el denominador y cambia el signo.`],
 [/^You found the right line, (.+)! (.+)$/,(_,name,tail)=>`¡Encontraste la recta correcta, ${name}! ${spanishText(tail,context)}`],
 [/^(parallel|perpendicular) practice (\d+\/6) · (guided|slope|independent)$/i,(_,r,n,s)=>`Práctica de ${r.toLowerCase()==='parallel'?'paralelas':'perpendiculares'} ${n} · ${{guided:'guiada',slope:'pendiente',independent:'independiente'}[s.toLowerCase()]}`],
 [/^(parallel|perpendicular) · (\S+) · (example|problem \d+)$/,(_,r,phase,step)=>`${r==='parallel'?'Paralelas':'Perpendiculares'} · ${{intro:'introducción',opening:'escena inicial',meaning:'definición',identify:'identificar',discover:'explorar',conclude:'concluir','slope-only':'pendientes',visual:'explicación visual',lesson:'lección',practice:'práctica',finished:'terminado'}[phase]??phase} · ${step==='example'?'ejemplo':step.replace('problem','problema')}`],
 [/^Parallel (\d+\/6) · Perpendicular (\d+\/6) · First try (\d+)$/,(_,a,b,n)=>`Paralelas ${a} · Perpendiculares ${b} · Primer intento ${n}`],
 [/^Completion score (.+)$/,(_,n)=>`Puntuación por finalización ${n}`],
 [/^Final score: (.+)\/10 completion mastery$/i,(_,n)=>`Puntuación final: ${n}/10 por completar la práctica`],
 [/^Parallel equations completed: (.+)$/,(_,n)=>`Ecuaciones de rectas paralelas completadas: ${n}`],
 [/^Perpendicular equations completed: (.+)$/,(_,n)=>`Ecuaciones de rectas perpendiculares completadas: ${n}`],
 [/^First-try problems: (.+) \| Scored step checks: (.+)$/,(_,n,c)=>`Problemas correctos al primer intento: ${n} | Verificaciones de pasos: ${c}`],
 [/^Hour (.+) \| Completed (.+)$/,(_,n,d)=>`Hora ${n} | Completado ${d}`],
 [/^Hour (.+) · Saved: (.+)$/,(_,n,d)=>`Hora ${n} · Guardado: ${d}`],
 [/^(\d\/5\s*[-—]\s*)(.+)$/,(_,n,tail)=>`${n}${spanishText(tail,context)}`],
 [/^(\d\.) (How independently can you .+)$/,(_,n,q)=>`${n} ${spanishText(q,context)}`],
 [/^(.+) numerator$/,(_,label)=>`${spanishText(label,context)}: numerador`],
 [/^(.+) denominator$/,(_,label)=>`${spanishText(label,context)}: denominador`],
 [/^([A-E]) and ([A-E])$/,(_,a,b)=>`${a} y ${b}`],
 [/^Select line ([A-E])$/,(_,label)=>`Seleccionar recta ${label}`],
 [/^Point (\(.+\))$/,(_,point)=>`Punto ${point}`],
 [/^(Confidence|Difficulty) ([1-5]) of 5$/,(_,kind,n)=>`${kind==='Confidence'?'Confianza':'Dificultad'} ${n} de 5`]
 ]
 if(!translated){const match=body.match(/^Translated (up|down|left|right) (\d+) units?$/i);if(match)translated=`Traslación ${match[2]} ${match[2]==='1'?'unidad':'unidades'} ${({up:'hacia arriba',down:'hacia abajo',left:'hacia la izquierda',right:'hacia la derecha'} as Record<string,string>)[match[1].toLowerCase()]}`}
 if(!translated){const match=body.match(/^([\d./]+) units (up|down|left|right)\.$/);if(match)translated=`${match[1]} unidades ${({up:'hacia arriba',down:'hacia abajo',left:'hacia la izquierda',right:'hacia la derecha'} as Record<string,string>)[match[2]]}.`}
 if(!translated){const match=body.match(/^Multiply vertical distances from k by ([\d./]+)\.$/);if(match)translated=`Multiplica las distancias verticales desde k por ${match[1]}.`}
 if(!translated){const match=body.match(/^Horizontal distances from h multiply by ([\d./]+)\.$/);if(match)translated=`Las distancias horizontales desde h se multiplican por ${match[1]}.`}
 if(!translated)for(const [pattern,replace] of patterns){const match=body.match(pattern);if(match){translated=replace(...match);break}}
 if(!translated&&body.includes('; then ')){const parts=body.split('; then '),next=parts.map(part=>spanishText(part,context));if(next.every((part,i)=>part!==parts[i]))translated=next.map((part,i)=>i?part.charAt(0).toLocaleLowerCase('es')+part.slice(1):part).join('; después ')}
 if(!translated)translated=a2LessonTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated)translated=a2ReviewTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated)translated=speedReviewTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated)translated=a2SequenceTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated)translated=parallelDrawingTemplate(body)
 if(!translated)translated=transformationTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated)translated=equationTemplate(body,chunk=>spanishText(chunk,context))
 if(!translated){const parts=body.split(/(?<=[.!?])\s+(?=[A-Z])/);if(parts.length>1){const next=parts.map(part=>spanishText(part,context));if(next.some((part,i)=>part!==parts[i]))translated=next.join(' ')}}
 if(!translated)return value
 if(/[A-Za-z]/.test(body)&&body===body.toUpperCase())translated=translated.toLocaleUpperCase('es')
 return (value.match(/^\s*/)?.[0]??'')+translated+(value.match(/\s*$/)?.[0]??'')
}
export function hasSpanish(value:string,context=''){return spanishText(value,context)!==value}
