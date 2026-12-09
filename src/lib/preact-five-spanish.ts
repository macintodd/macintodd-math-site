export const preactSpanish=`
PreACT Practice Lab · Five Skills\tLaboratorio PreACT · Cinco habilidades
Interpret graphs, find simple probabilities, solve linear inequalities, evaluate exponential expressions and identify domains from plotted points.\tInterpreta gráficas, encuentra probabilidades simples, resuelve desigualdades lineales, evalúa expresiones exponenciales e identifica dominios a partir de puntos graficados.
Five skills. Three in a row.\tCinco habilidades. Tres seguidas.
One → Two → Three\tUna → Dos → Tres
Earn a gold star in each skill.\tGana una estrella dorada en cada habilidad.
Three correct in a row, per skill.\tTres respuestas correctas seguidas por habilidad.
A miss resets only the current skill’s streak. Gold already earned stays yours.\tUn error reinicia solo la racha de la habilidad actual. Conservas las estrellas doradas que ya ganaste.
Read a distance–time graph\tInterpreta una gráfica de distancia y tiempo
Simple probability\tProbabilidad simple
Linear inequalities\tDesigualdades lineales
Evaluate an exponential expression\tEvalúa una expresión exponencial
Domain from a point graph\tDominio de una gráfica de puntos
A delivery robot pauses on its route. Which labeled segment shows that it is not moving?\tUn robot de reparto se detiene en su recorrido. ¿Qué segmento etiquetado muestra que no se mueve?
A robot travels away from its charging station and returns. Which segment shows the robot parked?\tUn robot se aleja de su estación de carga y regresa. ¿Qué segmento muestra al robot estacionado?
One item is drawn without looking. What is the probability that it is orange?\tSe saca un objeto sin mirar. ¿Cuál es la probabilidad de que sea naranja?
Each item is equally likely to be chosen. What is the probability of choosing an orange item?\tTodos los objetos tienen la misma probabilidad de ser elegidos. ¿Cuál es la probabilidad de elegir uno naranja?
Choose the solution set for this inequality.\tElige el conjunto solución de esta desigualdad.
Which inequality has the same solutions as the one shown?\t¿Qué desigualdad tiene las mismas soluciones que la mostrada?
Find the output for the given input.\tEncuentra el resultado para la entrada dada.
Evaluate the function at the indicated input.\tEvalúa la función en la entrada indicada.
Use the plotted points to identify the domain of this relation.\tUsa los puntos graficados para identificar el dominio de esta relación.
Which set contains all the input values represented by the five plotted points?\t¿Qué conjunto contiene todas las entradas representadas por los cinco puntos graficados?
A stationary object stays the same distance from its starting point.\tUn objeto detenido permanece a la misma distancia de su punto de partida.
Look for the horizontal segment, not a segment sloping toward or away from the station.\tBusca el segmento horizontal, no uno inclinado que se acerque o aleje de la estación.
Probability is the number of favorable outcomes divided by the total number of outcomes.\tLa probabilidad es el número de resultados favorables dividido entre el total de resultados.
Dividing both sides by a negative number reverses the inequality sign.\tAl dividir ambos lados por un número negativo, se invierte el signo de desigualdad.
Evaluate the power before subtracting it from the outside number.\tEvalúa la potencia antes de restarla del número exterior.
The domain is the set of x-coordinates, read horizontally.\tEl dominio es el conjunto de coordenadas x, que se leen horizontalmente.
List each input once, even when two points share that input.\tEscribe cada entrada una sola vez, aunque dos puntos tengan la misma entrada.
Question type\tTipo de pregunta
Version\tVersión
orange items\tobjetos naranjas
teal items\tobjetos verde azulado
Read the graph. Each replacement uses a new graph.\tLee la gráfica. Cada reemplazo utiliza una gráfica nueva.
Choose one answer, then check. A replacement tests the same skill.\tElige una respuesta y comprueba. El reemplazo evalúa la misma habilidad.
Current streak\tRacha actual
Best\tMejor
Gold secured!\t¡Estrella dorada conseguida!
Gold star—three in a row!\t¡Estrella dorada: tres seguidas!
Correct! Keep building your streak.\t¡Correcto! Sigue aumentando tu racha.
A useful miss. Learn it, then try a replacement.\tUn error útil. Aprende y luego intenta un problema de reemplazo.
Try replacement problem\tIntenta un problema de reemplazo
Next version\tSiguiente versión
Next skill\tSiguiente habilidad
gold\tde oro
gold stars\testrellas doradas
gold stars secured\testrellas doradas conseguidas
Every skill has its own streak. You may move freely between them.\tCada habilidad tiene su propia racha. Puedes moverte libremente entre ellas.
Five gold stars. All five skills secured!\tCinco estrellas doradas. ¡Las cinco habilidades dominadas!
Get my completion record\tObtener mi registro de finalización
Question types mastered\tTipos de preguntas dominados
All five skills secured.\tLas cinco habilidades dominadas.
Progress record — more practice is available.\tRegistro de progreso: puedes seguir practicando.
Resume the saved work or choose Start over.\tReanuda el trabajo guardado o elige Empezar de nuevo.
Start over and erase the saved practice?\t¿Empezar de nuevo y borrar la práctica guardada?
The saved progress has expired. Start a new practice.\tEl progreso guardado venció. Comienza una práctica nueva.
Desmos could not load. Your questions and scratch paper still work.\tDesmos no pudo cargarse. Las preguntas y el papel de trabajo siguen funcionando.
Distance (metres)\tDistancia (metros)
Time (minutes)\tTiempo (minutos)
Five question types: distance–time graphs, probability, inequalities, exponential evaluation and graphical domain.\tCinco tipos: gráficas de distancia y tiempo, probabilidad, desigualdades, evaluación exponencial y dominio gráfico.
Each skill has its own three-correct streak: black at one, blue at two, gold at three. Misses reset only that skill’s current streak; earned gold stays.\tCada habilidad tiene su racha: negra con una correcta, azul con dos y dorada con tres. Los errores reinician solo esa racha; el oro ganado se conserva.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos and seven-day local resume.\tVersiones nuevas tras errores, navegación libre, explicaciones, papel de trabajo, Desmos real y guardado local de siete días.
`
export function preactTemplate(text:string):string|null{
 let m=text.match(/^The distance stays at (\d+) metres from (\d+) to (\d+) minutes\.$/);if(m)return `La distancia permanece en ${m[1]} metros desde el minuto ${m[2]} hasta el ${m[3]}.`
 m=text.match(/^(\d+) orange items out of (\d+) total items\.$/);if(m)return `${m[1]} objetos naranjas de ${m[2]} objetos en total.`
 if(text.startsWith('Collect the variable terms on the left:'))return text.replace('Collect the variable terms on the left:','Agrupa los términos con variable a la izquierda:')
 return null
}
