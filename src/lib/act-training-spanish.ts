/** Spanish for the ACT Training Day widgets.
 *  Static interface copy lives in `actTrainingSpanish` (tab-separated, like the other beta tables).
 *  Generated word problems are written in both languages at the moment they are built: `bilingual(en,es)`
 *  records the pair, and `actTrainingTemplate` returns it when the page shows that English text.
 *  Nothing is sent to a translation service. */
const pairs=new Map<string,string>()
const key=(s:string)=>s.replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().toLowerCase()
/** Remember a generated English sentence with its Spanish version; returns the English text. */
export function bilingual(en:string,es:string){pairs.set(key(en),es);return en}
export function actTrainingTemplate(text:string):string|null{
 const found=pairs.get(key(text));if(found)return found
 let m=text.match(/^(\d+) OF (\d+)$/);if(m)return `${m[1]} DE ${m[2]}`
 m=text.match(/^TRAINING DAY (\d+)$/);if(m)return `DÍA DE ENTRENAMIENTO ${m[1]}`
 m=text.match(/^Example (\d) of (\d)$/);if(m)return `Ejemplo ${m[1]} de ${m[2]}`
 m=text.match(/^Step (\d) of (\d)$/);if(m)return `Paso ${m[1]} de ${m[2]}`
 m=text.match(/^Nothing but net! Gold star on question type (\d+)\.$/);if(m)return `¡Limpia, sin tocar el aro! Estrella dorada en el tipo de pregunta ${m[1]}.`
 m=text.match(/^Swish! Your first gold star, question type (\d+)\.$/);if(m)return `¡Adentro! Tu primera estrella dorada, tipo de pregunta ${m[1]}.`
 m=text.match(/^(Fill at )?(\d+) (gallons|gal\/min)$/);if(m)return `${m[1]?'Llenar a ':''}${m[2]} ${m[3]==='gallons'?'galones':'gal/min'}`
 m=text.match(/^Example (\d+)$/);if(m)return `Ejemplo ${m[1]}`
 m=text.match(/^Start at (\d+) gallons\. (Fill|Drain) at (\d+) gal\/min\.$/);if(m)return `Empieza con ${m[1]} galones. ${m[2]==='Fill'?'Llena':'Vacía'} a ${m[3]} gal/min.`
 return null
}
export const actTrainingSpanish=`
The Problem (Defense)	El problema (la defensa)
Trying to keep you from scoring	Intenta impedir que anotes
Slide	Diapositiva
Read the problem. Beat the defense.	Lee el problema. Supera la defensa.
Start the lesson	Comenzar la lección
Explore the tank, then apply what you learn to ACT practice.	Explora el tanque y luego aplica lo aprendido en la práctica del ACT.
Join class room	Unirse a la sala de clase
Class room code (optional)	Código de la sala de clase (opcional)
1. What are we measuring?	1. ¿Qué medimos?
Drink in the tank, in gallons.	Bebida en el tanque, en galones.
2. Find the starting amount.	2. Identifica la cantidad inicial.
Also called the initial amount, base fee, flat fee or base price. It is the y-intercept when the input starts at zero.	También se llama valor inicial, tarifa fija o precio base. Es la intersección con el eje y cuando la entrada es cero.
Empty tank	Tanque vacío
Empty means 0 gallons at minute 0. Other clues: starts at zero, starts at ground level, no starting fee.	Vacío significa 0 galones en el minuto 0. Otras pistas: empieza en cero, empieza a nivel del suelo o no cobra tarifa inicial.
Next: watch the rate	Siguiente: observa la tasa
1. Name the amount and its units.  2. Find the starting amount.	1. Identifica la cantidad y sus unidades. 2. Identifica la cantidad inicial.
3. How fast does it change?	3. ¿Qué tan rápido cambia?
Rate of change is the slope. Look for “per”: gallons per minute, dollars per item, dollars per hour or feet per second.	La tasa de cambio es la pendiente. Busca «por»: galones por minuto, dólares por artículo, dólares por hora o pies por segundo.
Start at 0 gallons. Try each fill rate.	Empieza con 0 galones. Prueba cada tasa de llenado.
Each dot marks one whole minute. Which line rises fastest?	Cada punto marca un minuto entero. ¿Qué recta sube más rápido?
Try two together	Practiquemos dos juntos
What are we measuring? Where does it start? How fast does it change?	¿Qué medimos? ¿Cuál es la cantidad inicial? ¿Qué tan rápido cambia?
What amount are we tracking?	¿Qué cantidad estamos midiendo?
What is the starting amount?	¿Cuál es la cantidad inicial?
What is the rate of change?	¿Cuál es la tasa de cambio?
What units measure the amount we are tracking?	¿En qué unidades medimos la cantidad?
Highlight a clue	Resaltar una pista
Look at the clue and compare it with the answer.	Compara la pista con la respuesta.
Correct in a row:	Correctas seguidas:
Ready for Skill Practice?	¿Listo para practicar?
Practice code	Código de práctica
Open Quick Practice	Abrir la práctica rápida
Quick Practice	Práctica rápida
Enter the code from your teacher. Get at least 7 out of 10 and build a streak of 3 to earn basketball practice.	Escribe el código de tu maestro. Logra al menos 7 de 10 y 3 correctas seguidas para jugar baloncesto.
Check the code on the teacher screen.	Verifica el código en la pantalla del maestro.
This code is not open yet. Check the teacher screen and try again.	Este código aún no está abierto. Revisa la pantalla del maestro y vuelve a intentarlo.
Join your teacher’s class room to use the practice code.	Únete a la sala de clase de tu maestro para usar el código de práctica.
Go to independent ACT practice	Ir a la práctica independiente del ACT
You met the 70% goal.	Alcanzaste la meta del 70 %.
Repeat the skill with a fresh set. Aim for at least 7 out of 10.	Repite la práctica con preguntas nuevas. Intenta lograr al menos 7 de 10.
Try a new set of 10	Probar 10 preguntas nuevas
Build a streak of 3	Lograr 3 correctas seguidas
Play the one-minute basketball round	Jugar un minuto de baloncesto
Basketball Practice	Práctica de baloncesto
Live court	Cancha en directo
No other players on court right now.	No hay otros jugadores en la cancha en este momento.
Tap the floor to place the ball. Drag to aim and lift to shoot.	Toca el piso para colocar el balón. Arrastra para apuntar y suelta para lanzar.
Start one-minute round	Iniciar la ronda de un minuto
Round complete. You can stay to watch the live scores.	Ronda terminada. Puedes quedarte a ver los resultados en directo.
Next: build the equation	Siguiente: construye la ecuación
1. Name the quantity and its units.  2. Find the start.  3. Find the rate.	1. Identifica la cantidad y sus unidades. 2. Identifica el inicio. 3. Identifica la tasa.
4. Build the equation.	4. Construye la ecuación.
Amount now = starting amount + (rate × time)	Cantidad actual = cantidad inicial + (tasa × tiempo)
Use a negative rate when the tank drains. Here, t is the number of minutes.	Usa una tasa negativa cuando el tanque se vacía. Aquí, t es el número de minutos.
Use the dotted lines to read when the tank reaches 50, 75 or 100 gallons.	Usa las líneas punteadas para leer cuándo el tanque alcanza 50, 75 o 100 galones.
Continue to ACT practice	Continuar a la práctica del ACT
Back to the tank lesson	Volver a la lección del tanque
See result	Ver resultado
Live classroom connection is unavailable. You can keep working on the lesson.	La conexión con la sala no está disponible. Puedes seguir con la lección.
The live court feed is unavailable.	La transmisión de la cancha no está disponible.
Live attendance is unavailable.	La lista de asistencia no está disponible.
ACT Training Day 1 · Linear Equations in Context	Día de entrenamiento ACT 1 · Ecuaciones lineales en contexto
ACT TRAINING CAMP · DAY 1	CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 1
ACT PREP	PREPARACIÓN ACT
Same story. Three questions.	La misma historia. Tres preguntas.
Turn a word problem into an equation, solve it, and answer the question that was asked.	Convierte un problema verbal en una ecuación, resuélvela y responde la pregunta que se hizo.
Earn a gold star on all 6 question types.	Gana una estrella dorada en los 6 tipos de pregunta.
Three correct in a row, per type.	Tres correctas seguidas, por tipo.
Start with a 5-minute warm-up, then practice on a screen that looks like the real ACT. A miss resets only that question type’s streak.	Empieza con un calentamiento de 5 minutos y luego practica en una pantalla como la del ACT real. Un error reinicia solo la racha de ese tipo de pregunta.
Start Warm-Up	Empezar calentamiento
Skip to practice	Ir a la práctica
Resume saved practice	Reanudar la práctica guardada
Start over	Empezar de nuevo
Start over and erase the saved practice?	¿Empezar de nuevo y borrar la práctica guardada?
Warm-up: Coach’s Clipboard	Calentamiento: la tabla del entrenador
One story, three questions. Tap Show next step and say each step before you see it.	Una historia, tres preguntas. Toca Mostrar el siguiente paso y di cada paso antes de verlo.
In January, a fitness center had 240 members. Each month after that, it gains 15 new members.	En enero, un gimnasio tenía 240 miembros. Cada mes después de eso, gana 15 miembros nuevos.
How many members will the fitness center have 8 months after January?	¿Cuántos miembros tendrá el gimnasio 8 meses después de enero?
Which function M gives the number of members m months after January?	¿Qué función M da el número de miembros m meses después de enero?
After how many months will the fitness center first have at least 400 members?	¿Después de cuántos meses tendrá el gimnasio por primera vez al menos 400 miembros?
Define the variable.	Define la variable.
Let m be the number of months after January.	Sea m el número de meses después de enero.
Write the equation.	Escribe la ecuación.
Start with 240, then add 15 for every month.	Empieza con 240 y luego suma 15 por cada mes.
Solve.	Resuelve.
Substitute m = 8.	Sustituye m = 8.
Answer the question that was asked.	Responde la pregunta que se hizo.
The fitness center will have 360 members.	El gimnasio tendrá 360 miembros.
Find the starting amount.	Encuentra la cantidad inicial.
240 members in January, when m = 0. A starting amount is added on its own.	240 miembros en enero, cuando m = 0. La cantidad inicial se suma sola.
Find the change for each month.	Encuentra el cambio de cada mes.
15 more members each month. A rate multiplies the variable.	15 miembros más cada mes. Una tasa multiplica la variable.
Put them together.	Júntalas.
Check one value: M(1) = 255 members after 1 month. Correct.	Comprueba un valor: M(1) = 255 miembros después de 1 mes. Correcto.
Write an inequality.	Escribe una desigualdad.
At least 400 means greater than or equal to 400.	Al menos 400 significa mayor o igual que 400.
Subtract 240 from both sides, then divide by 15.	Resta 240 de ambos lados y luego divide entre 15.
Round to a whole month.	Redondea a un mes completo.
Months come in whole numbers, so 10.67 rounds up to 11, not down to 10.	Los meses son números enteros, así que 10.67 se redondea hacia arriba a 11, no hacia abajo a 10.
After 10 months there are 390 members, not enough. After 11 months there are 405. The answer is 11 months.	Después de 10 meses hay 390 miembros, no es suficiente. Después de 11 meses hay 405. La respuesta es 11 meses.
The four steps for every word problem	Los cuatro pasos para todo problema verbal
Define the variable: what does the letter count?	Define la variable: ¿qué cuenta la letra?
Write the equation, inequality or function from the words.	Escribe la ecuación, desigualdad o función a partir de las palabras.
Solve it.	Resuélvela.
Answer the question that was asked, with units, and check that it makes sense.	Responde la pregunta que se hizo, con unidades, y comprueba que tenga sentido.
Show next step	Mostrar el siguiente paso
Next example	Siguiente ejemplo
Previous example	Ejemplo anterior
Start ACT practice	Empezar la práctica ACT
Previous question type	Tipo de pregunta anterior
Next question type	Tipo de pregunta siguiente
Review	Revisar
Bookmark	Marcar
Bookmarked	Marcada
Pointer	Puntero
Calculator	Calculadora
Answer eliminator	Eliminador de respuestas
Hide timer	Ocultar el reloj
Show timer	Mostrar el reloj
Time is up. Keep practicing if you like.	Se acabó el tiempo. Sigue practicando si quieres.
Progress and save	Progreso y guardar
Desmos Graphing Calculator	Calculadora gráfica Desmos
Scratch paper	Papel de borrador
Desmos	Desmos
Close calculator	Cerrar la calculadora
Drag to move the calculator	Arrastra para mover la calculadora
Drag to resize the calculator	Arrastra para cambiar el tamaño de la calculadora
Review your question types	Revisa tus tipos de pregunta
Tap a question type to go to it.	Toca un tipo de pregunta para ir a él.
Close	Cerrar
Check answer	Verificar respuesta
Choose an answer, then check it. Turn on the answer eliminator to cross out choices.	Elige una respuesta y luego verifícala. Activa el eliminador de respuestas para tachar opciones.
Correct! Keep building your streak.	¡Correcto! Sigue construyendo tu racha.
Gold star—three in a row!	¡Estrella dorada: tres seguidas!
A useful miss. Learn it, then try a new question.	Un error útil. Apréndelo y luego intenta una pregunta nueva.
Correct answer	Respuesta correcta
Next question	Siguiente pregunta
Try a new question	Intentar una pregunta nueva
Cross out	Tachar
Restore	Restaurar
Number correct	Número correcto
Misses	Errores
Gold stars	Estrellas doradas
Get grade report	Ver informe de calificación
Stop & resume later	Parar y continuar después
Back to the warm-up	Volver al calentamiento
Six question types. All gold stars!	Seis tipos de pregunta. ¡Todas las estrellas doradas!
Get my completion record	Obtener mi registro de finalización
Training Day 1 champion! All six gold stars.	¡Campeón del día de entrenamiento 1! Las seis estrellas doradas.
Predict a value	Predecir un valor
Choose the model	Elegir el modelo
First time it reaches a goal	Primera vez que alcanza una meta
What the numbers mean	Qué significan los números
Solve in context	Resolver en contexto
Budget inequality	Desigualdad de presupuesto
Skills	Habilidades
Scoring	Puntuación
Special features	Funciones especiales
Six question types from ACT Lesson 1: predict a value, choose the model, first time a goal is reached, what the numbers mean, solve in context and budget inequalities.	Seis tipos de pregunta de la lección ACT 1: predecir un valor, elegir el modelo, primera vez que se alcanza una meta, qué significan los números, resolver en contexto y desigualdades de presupuesto.
Gold stars out of 6. Three correct in a row on a question type earns its permanent gold star. A miss resets only that type’s run.	Estrellas doradas de 6. Tres correctas seguidas en un tipo de pregunta ganan su estrella dorada permanente. Un error reinicia solo la racha de ese tipo.
Worked-example warm-up, then practice on an ACT-style test screen with Review, Bookmark, answer eliminator, a timer and a Desmos window you can drag and resize.	Calentamiento con ejemplos resueltos y luego práctica en una pantalla tipo ACT con Revisar, Marcar, eliminador de respuestas, reloj y una ventana de Desmos que puedes mover y cambiar de tamaño.
Write and solve linear equations, inequalities and functions from word problems.	Escribe y resuelve ecuaciones, desigualdades y funciones lineales a partir de problemas verbales.
Question types mastered	Tipos de pregunta dominados
All six question types secured.	Los seis tipos de pregunta asegurados.
Progress record — more practice is available.	Registro de progreso: hay más práctica disponible.
Desmos could not load. Your questions still work.	Desmos no pudo cargar. Tus preguntas siguen funcionando.
Retry Desmos	Reintentar Desmos
`
