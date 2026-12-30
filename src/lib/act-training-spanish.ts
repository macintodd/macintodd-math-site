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
 return null
}
export const actTrainingSpanish=`
Start the Playbook	Empezar el libro de jugadas
Learn linear equations with a tank, spot the parts, earn a basketball round, solve a problem with Desmos, then practice on a screen that looks like the real ACT.	Aprende las ecuaciones lineales con un tanque, encuentra las partes, gana una ronda de básquetbol, resuelve un problema con Desmos y luego practica en una pantalla como la del ACT real.
Find it. Start it. Rate it. Build it.	Encuéntralo. Empiézalo. Mide la razón. Ármalo.
Skip to ACT practice	Ir a la práctica ACT
What you are finding	Lo que buscas
starting amount	cantidad inicial
rate	razón
how many	cuántos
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
Not now	Ahora no
Skip shooting	Saltar los tiros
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
