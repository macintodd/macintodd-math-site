// Coaching text for the Explain tab of PreACT Skills 6–36 (teacher, Dec 28 2026: "How to solve: N ways").
// Method 1 is always the worked solution of the question itself. Desmos and Number Sense are short, skill-level
// strategies that work on every version of that skill (they do not depend on the numbers). Affirmations feed the
// report's "Your reflection" section. Spanish lines are registered below (esRows).
import {esRows} from './generated-spanish.ts'
export type SkillCoach={affirm:string;desmos?:string;sense?:{title:string;steps:string[]}}
const c=(affirm:string,desmos:string|undefined,title?:string,...steps:string[]):SkillCoach=>({affirm,desmos,...(title?{sense:{title,steps}}:{})})

export const roundCoach:Record<string,SkillCoach[]>={
 'preact-six-ten':[
  c('I can find a midpoint or a missing endpoint.','Type the points from your problem and each answer choice. The midpoint sits exactly halfway between the two ends.','Check a choice','Pick a choice and find the point halfway between it and the other given point.','If you land on the given midpoint, that choice is the answer.'),
  c('I can tell which quadrant a point or an intersection is in.','Type the point or the two line equations. See where the point or the crossing lands.','Use the signs','Quadrant I: (+,+). Quadrant II: (−,+). Quadrant III: (−,−). Quadrant IV: (+,−).','Look only at the signs of x and y.'),
  c('I can find angles formed by diameters of a circle.',undefined,'Use 180° and 360°','A straight line (a diameter) makes 180°.','All the way around the center is 360°.','Angles straight across from each other (vertical angles) are equal.'),
  c('I can match a linear inequality to its graph.','Type the inequality from your problem. Desmos shades the solutions and draws a solid or dashed line.','Test a point','Put (0,0) into the inequality. If it is true, the shading covers (0,0).','≤ or ≥: solid line. < or >: dashed line.'),
  c('I can read the correlation in a scatterplot.',undefined,'Look at the trend','Points go up left to right: positive. Points go down: negative. No pattern: close to 0.','Exactly on a straight line: 1 or −1.'),
 ],
 'preact-11-15':[
  c('I can use the diagonals of a parallelogram.',undefined,'Halves are equal','The diagonals of a parallelogram cut each other in half.','So the two pieces of the same diagonal are equal, and the whole diagonal is 2 halves.'),
  c('I can read where a graph increases or decreases.',undefined,'Walk the graph','Move your finger from left to right along the graph.','Going uphill the whole way = increasing. Downhill the whole way = decreasing.'),
  c('I can count overlapping groups.',undefined,'Draw two circles','Draw two overlapping circles. Put the "both" number in the middle first.','Then fill in each circle, and remember people in neither group are outside both circles.'),
  c('I can tell rational numbers from irrational numbers.',undefined,'Perfect squares','The square root of a perfect square (like √49 = 7) is rational.','The square root of a number that is not a perfect square (like √7) is irrational. So is π.'),
  c('I can find the probability of a second pick.',undefined,'One is gone','After the first pick, there is one fewer item in total.','If the first pick was the same kind, that kind also has one fewer.'),
 ],
 'preact-16-20':[
  c('I can rewrite rational expressions.','Graph the expression from the question, then each answer choice. The choice that draws the same graph is the answer.','Pick a number','Choose an easy value, like x = 2.','Work out the original and each choice. The choice that gives the same value is the answer.'),
  c('I can simplify and add square roots.','Type the expression and each choice. The choice with the same decimal value is the answer.','Estimate','Estimate each root (√50 is a little more than 7).','Add the estimates and pick the closest choice.'),
  c('I can solve a radical equation.','Graph y = the left side and y = the right side. Tap where they cross. The x-value is the solution.','Check each choice','Put each choice into the original equation.','The one that makes both sides equal is the answer.'),
  c('I can find powers of i.',undefined,'The pattern of 4','The powers of i repeat: i, −1, −i, 1, then again.','Divide the exponent by 4. Remainder 1 → i, 2 → −1, 3 → −i, 0 → 1.'),
  c('I can solve a system of inequalities from a story.',undefined,'Check the story','Test each choice against every condition in the story.','The right choice makes every condition true.'),
 ],
 'preact-21-25':[
  c('I can find total time from two rates.',undefined,'Part by part','Time = distance ÷ rate. Find the time for each part of the trip.','Add the times. Watch the units (minutes or hours).'),
  c('I can find the third vertex of an equilateral triangle.','Plot the two given vertices and each choice. The right point makes three equal sides.','Halfway line','All three sides are equal, so the third vertex is straight out from the midpoint of the given side.'),
  c('I can find how a new value changes a mean.',undefined,'Total first','Mean × number of values = total.','Change the total (add, remove or replace a value), then divide by the new number of values.'),
  c('I can tell whether a graph is a function.',undefined,'Vertical line test','Imagine a vertical line sliding across the graph.','If it ever hits the graph in 2 places, the graph is NOT a function.'),
  c('I can use sine, cosine and tangent in a right triangle.',undefined,'SOH CAH TOA','Sine = Opposite ÷ Hypotenuse. Cosine = Adjacent ÷ Hypotenuse. Tangent = Opposite ÷ Adjacent.','Label the sides from the given angle, then pick the ratio that uses the side you know and the side you want.'),
 ],
 'preact-26-30':[
  c('I can find angles in isosceles triangles with an angle bisector.',undefined,'Angle facts','In an isosceles triangle, the two base angles are equal.','The angles of a triangle add to 180°. A straight line is 180°. A bisector splits an angle into two equal parts.'),
  c('I can raise a product to a power.',undefined,'Every factor gets the power','Raise each factor to the power: the number and the variable (or the power of 10).','For a power of a power, multiply the exponents.'),
  c('I can translate a graph.','Type the original function and each choice. Compare which graph moved the right way.','Inside and outside','Right h: replace x with (x − h). Left h: (x + h).','Up k: add k at the end. Down k: subtract k.'),
  c('I can find the area of a border.',undefined,'Big minus small','Find the area of the big rectangle and the area of the inside rectangle.','Border area = big − small. The border adds its width on both sides.'),
  c('I can find common multiples.',undefined,'List them','List multiples of the larger number.','Pick the first (or last) one that the other number also divides, in the range the question asks for.'),
 ],
 'preact-31-36':[
  c('I can use congruent polygons.',undefined,'Match the letters','The order of the letters matches the parts: first letter with first letter, and so on.','Matching sides are equal and matching angles are equal.'),
  c('I can find the solutions of a squared equation.','Graph y = the left side and y = the right side. Tap where they cross. The x-values are the solutions.','Undo in reverse','Undo the outside steps first, then take the square root.','Remember both roots: + and −.'),
  c('I can work with a sphere inscribed in a cube.',undefined,'Diameter = edge','The sphere touches all 6 faces, so the sphere’s diameter equals the cube’s edge.','Radius = edge ÷ 2.'),
  c('I can read an exponential model.','Type the model, then use a table to see the value at t = 0, 1, 2, …','Start and multiplier','In a·bᵗ, a is the starting amount and b is what you multiply by each step.','b = 1.25 means 25% growth each step.'),
  c('I can evaluate composite functions.','Type f(x)=… and g(x)=… on two lines, then f(g( )) with the number from your problem. Desmos works it out.','Inside out','Work from the inside out: find the inner function first.','Put that answer into the outer function.'),
  c('I can divide polynomials.','Graph the expression from the question, then each answer choice. The matching graph is the answer.','Pick a number','Choose an easy value, like x = 2 (not one that makes a denominator 0).','Work out the original and each choice. The one with the same value is the answer.'),
 ],
 // ACT Pro Lab · Module 1 (Desmos lines come from proNumberDesmos; none for complex numbers and matrices)
 'act-pro-essentials':[
  c('I can solve percent problems with two steps.',undefined,'Up or down?','Decide first: should the answer be bigger or smaller than the number you start with?','Cross out choices that go the wrong way.'),
  c('I can use rates and make the units match.',undefined,'Say the units out loud','Read each number with its unit: miles, hours, dollars.','Your answer must end in the unit the question asks for.'),
  c('I can use ratios and proportions.',undefined,'Find one','Find the amount for just 1: one share, one inch, one cookie.','Then multiply by how many you need.'),
  c('I can solve area and volume problems with several steps.',undefined,'Draw it','Sketch the shape and write every number on it.','Shade the part the question asks about.'),
  c('I can work with averages and fractions of a whole.',undefined,'Test the choices','Put a choice into the story and see if it works.','Start with a middle number, then go up or down.'),
 ],
 'act-pro-stats':[
  c('I can find averages and compare spread.',undefined,'Is it in the middle?','A mean or median must be between the smallest and largest number.','Cross out choices that are too big or too small.'),
  c('I can read tables, dot plots, box plots and histograms.',undefined,'Read the labels first','Put your finger on the row, bar or dot the question asks about.','Ask: out of how many? That is the bottom number.'),
  c('I can use trend lines, correlation and samples.',undefined,'Tell the story','Say what x and y stand for in your own words.','Does each choice make sense in the story?'),
  c('I can count the ways something can happen.',undefined,'Try a small case','Use only 3 people and list every way.','If trading places makes a new result, order matters.'),
  c('I can find probabilities and expected value.',undefined,'Between 0 and 1','A probability is never more than 1. Cross those choices out.','“And” makes it smaller. “Or” makes it bigger.'),
 ],
 'act-pro-geometry':[
  c('I can find missing angles and sides in triangles.',undefined,'Look at the size','Is the missing part bigger or smaller than the parts you know?','Cross out choices that cannot fit the picture.'),
  c('I can use right triangles and trig ratios.',undefined,'Longest side','The hypotenuse is always the longest side. A leg is always shorter.','Sine and cosine of an acute angle are always less than 1.'),
  c('I can work with angles, arcs and chords in a circle.',undefined,'Part of a whole','Compare the angle to a quarter circle (90°) or a half circle (180°).','The answer should be about the same part of the whole circle.'),
  c('I can find area, surface area and volume.',undefined,'Check the units','Area is in square units. Volume is in cubic units.','Think of a simple box around the shape. Is your answer too big?'),
  c('I can use distance and the equations of circles and ellipses.',undefined,'Make a quick sketch','Plot the points or the center on scratch paper.','Cross out choices in the wrong place or with the wrong size.'),
 ],
 'act-pro-functions':[
  c('I can read and use function notation.',undefined,'Input and output','The number inside the parentheses goes in for x. The answer that comes out is y.','For a function inside a function, start with the inside one.'),
  c('I can find domain and range.',undefined,'Test one number','Pick an easy x value and put it in the function.','If you get a negative under a root, or a zero on the bottom, that x is not allowed.'),
  c('I can move graphs.',undefined,'Follow one point','Pick one point, like the turning point. Ask where it lands.','Put that point in each choice. Only one choice works.'),
  c('I can read the important parts of a function.',undefined,'Is it reasonable?','Ask if the answer should be an x value or a y value.','Cross out choices with the wrong sign or the wrong size.'),
  c('I can use logarithms and sequences.',undefined,'Test small cases','For a sequence, try term 1 and term 2 in each choice.','For a log, put your answer back in. Does the power match?'),
 ],
 'act-pro-algebra':[
  c('I can solve equations and inequalities.',undefined,'Test the choices','Put a choice in for x. If both sides match, it is the answer.','For an inequality, test one easy number from each choice.'),
  c('I can turn a word problem into an equation.',undefined,'Try easy numbers','Pick a choice and act out the story with it.','If the total is too big or too small, move to the next choice.'),
  c('I can solve a system of equations.',undefined,'Test it in both','A solution must work in both equations, not just one.','Read the question again. It may ask for y, or for x + y.'),
  c('I can solve a quadratic equation.',undefined,'Sum and product','For x² + bx + c, the solutions add to the opposite of b.','They multiply to c. Use that to cross out choices fast.'),
  c('I can solve radical and exponential equations.',undefined,'Plug it back in','Put your answer in the original equation. A square root is never negative.','For a percent change, try 1 year first. Is the amount bigger or smaller?'),
 ],
 'act-pro-number':[
  c('I can work with rational exponents.',undefined,'Root first','Take the root first. The numbers stay small.','Then use the power. A negative exponent flips the answer under 1.'),
  c('I can add, subtract and multiply complex numbers.',undefined,'Check one part','Find only the real part first. Cross out every choice with a different real part.','Then find the imaginary part only if you still need it.'),
  c('I can add, subtract and multiply matrices.',undefined,'One spot at a time','Work out only the top left spot. Cross out every choice that does not match.','Then check one more spot. You may not need all of them.'),
  c('I can multiply and divide in scientific notation.',undefined,'Watch the exponent','The choices often share the same front number. The exponent decides.','Count the decimal move and any unit change one at a time.'),
  c('I can combine vectors and find a magnitude.',undefined,'Draw a quick sketch','Draw the arrow: across first, then up or down.','The arrow is the hypotenuse. It is longer than either leg, but shorter than both legs added.'),
 ],
}

esRows(String.raw`I can read and use function notation.	Puedo leer y usar la notación de funciones.
Input and output	Entrada y salida
The number inside the parentheses goes in for x. The answer that comes out is y.	El número dentro del paréntesis va en lugar de x. La respuesta que sale es y.
For a function inside a function, start with the inside one.	En una función dentro de otra, empieza por la de adentro.
I can find domain and range.	Puedo hallar el dominio y el rango.
Test one number	Prueba un número
Pick an easy x value and put it in the function.	Elige un valor fácil de x y ponlo en la función.
If you get a negative under a root, or a zero on the bottom, that x is not allowed.	Si queda un negativo dentro de una raíz, o un cero abajo, esa x no se permite.
I can move graphs.	Puedo mover gráficas.
Follow one point	Sigue un punto
Pick one point, like the turning point. Ask where it lands.	Elige un punto, como el punto donde da vuelta. Pregunta a dónde llega.
Put that point in each choice. Only one choice works.	Pon ese punto en cada opción. Solo una opción funciona.
I can read the important parts of a function.	Puedo leer las partes importantes de una función.
Is it reasonable?	¿Es razonable?
Ask if the answer should be an x value or a y value.	Pregunta si la respuesta debe ser un valor de x o un valor de y.
Cross out choices with the wrong sign or the wrong size.	Tacha las opciones con el signo o el tamaño equivocado.
I can use logarithms and sequences.	Puedo usar logaritmos y sucesiones.
Test small cases	Prueba casos pequeños
For a sequence, try term 1 and term 2 in each choice.	En una sucesión, prueba el término 1 y el término 2 en cada opción.
For a log, put your answer back in. Does the power match?	En un logaritmo, pon tu respuesta de nuevo. ¿Coincide la potencia?
I can solve equations and inequalities.	Puedo resolver ecuaciones y desigualdades.
Test the choices	Prueba las opciones
Put a choice in for x. If both sides match, it is the answer.	Pon una opción en lugar de x. Si ambos lados coinciden, es la respuesta.
For an inequality, test one easy number from each choice.	En una desigualdad, prueba un número fácil de cada opción.
I can turn a word problem into an equation.	Puedo convertir un problema verbal en una ecuación.
Try easy numbers	Prueba números fáciles
Pick a choice and act out the story with it.	Elige una opción y sigue la historia con ella.
If the total is too big or too small, move to the next choice.	Si el total es muy grande o muy pequeño, pasa a la siguiente opción.
I can solve a system of equations.	Puedo resolver un sistema de ecuaciones.
Test it in both	Pruébalo en las dos
A solution must work in both equations, not just one.	Una solución debe funcionar en las dos ecuaciones, no solo en una.
Read the question again. It may ask for y, or for x + y.	Lee la pregunta otra vez. Puede pedir y, o x + y.
I can solve a quadratic equation.	Puedo resolver una ecuación cuadrática.
Sum and product	Suma y producto
For x² + bx + c, the solutions add to the opposite of b.	En x² + bx + c, las soluciones suman el opuesto de b.
They multiply to c. Use that to cross out choices fast.	Multiplicadas dan c. Úsalo para descartar opciones rápido.
I can solve radical and exponential equations.	Puedo resolver ecuaciones con radicales y exponenciales.
Plug it back in	Ponlo de nuevo
Put your answer in the original equation. A square root is never negative.	Pon tu respuesta en la ecuación original. Una raíz cuadrada nunca es negativa.
For a percent change, try 1 year first. Is the amount bigger or smaller?	En un cambio de porcentaje, prueba primero 1 año. ¿La cantidad es mayor o menor?
I can work with rational exponents.	Puedo trabajar con exponentes racionales.
Root first	Primero la raíz
Take the root first. The numbers stay small.	Saca primero la raíz. Los números quedan pequeños.
Then use the power. A negative exponent flips the answer under 1.	Luego usa la potencia. Un exponente negativo pone la respuesta debajo de 1.
I can add, subtract and multiply complex numbers.	Puedo sumar, restar y multiplicar números complejos.
Check one part	Revisa una parte
Find only the real part first. Cross out every choice with a different real part.	Halla primero solo la parte real. Tacha cada opción con otra parte real.
Then find the imaginary part only if you still need it.	Luego halla la parte imaginaria solo si todavía la necesitas.
I can add, subtract and multiply matrices.	Puedo sumar, restar y multiplicar matrices.
One spot at a time	Un lugar a la vez
Work out only the top left spot. Cross out every choice that does not match.	Calcula solo el lugar de arriba a la izquierda. Tacha cada opción que no coincida.
Then check one more spot. You may not need all of them.	Luego revisa otro lugar. Quizás no necesites todos.
I can multiply and divide in scientific notation.	Puedo multiplicar y dividir en notación científica.
Watch the exponent	Fíjate en el exponente
The choices often share the same front number. The exponent decides.	Las opciones suelen tener el mismo número de adelante. El exponente decide.
Count the decimal move and any unit change one at a time.	Cuenta el movimiento del decimal y el cambio de unidades uno por uno.
I can combine vectors and find a magnitude.	Puedo combinar vectores y hallar una magnitud.
Draw a quick sketch	Haz un dibujo rápido
Draw the arrow: across first, then up or down.	Dibuja la flecha: primero a lo ancho, luego arriba o abajo.
The arrow is the hypotenuse. It is longer than either leg, but shorter than both legs added.	La flecha es la hipotenusa. Es más larga que cada cateto, pero más corta que los dos catetos sumados.
I can find a midpoint or a missing endpoint.	Puedo hallar un punto medio o un extremo que falta.
Type the points from your problem and each answer choice. The midpoint sits exactly halfway between the two ends.	Escribe los puntos de tu problema y cada opción. El punto medio queda exactamente a la mitad entre los dos extremos.
Check a choice	Comprueba una opción
Pick a choice and find the point halfway between it and the other given point.	Elige una opción y halla el punto a la mitad entre ella y el otro punto dado.
If you land on the given midpoint, that choice is the answer.	Si llegas al punto medio dado, esa opción es la respuesta.
I can tell which quadrant a point or an intersection is in.	Puedo decir en qué cuadrante está un punto o una intersección.
Type the point or the two line equations. See where the point or the crossing lands.	Escribe el punto o las dos ecuaciones de las rectas. Mira dónde queda el punto o el cruce.
Use the signs	Usa los signos
Quadrant I: (+,+). Quadrant II: (−,+). Quadrant III: (−,−). Quadrant IV: (+,−).	Cuadrante I: (+,+). Cuadrante II: (−,+). Cuadrante III: (−,−). Cuadrante IV: (+,−).
Look only at the signs of x and y.	Mira solo los signos de x y de y.
I can find angles formed by diameters of a circle.	Puedo hallar ángulos formados por diámetros de un círculo.
Use 180° and 360°	Usa 180° y 360°
A straight line (a diameter) makes 180°.	Una línea recta (un diámetro) forma 180°.
All the way around the center is 360°.	Una vuelta completa alrededor del centro es 360°.
Angles straight across from each other (vertical angles) are equal.	Los ángulos opuestos entre sí (ángulos opuestos por el vértice) son iguales.
I can match a linear inequality to its graph.	Puedo relacionar una desigualdad lineal con su gráfica.
Type the inequality from your problem. Desmos shades the solutions and draws a solid or dashed line.	Escribe la desigualdad de tu problema. Desmos sombrea las soluciones y dibuja una línea continua o punteada.
Test a point	Prueba un punto
Put (0,0) into the inequality. If it is true, the shading covers (0,0).	Sustituye (0,0) en la desigualdad. Si es verdadera, el sombreado cubre (0,0).
≤ or ≥: solid line. < or >: dashed line.	≤ o ≥: línea continua. < o >: línea punteada.
I can read the correlation in a scatterplot.	Puedo leer la correlación en un diagrama de dispersión.
Look at the trend	Mira la tendencia
Points go up left to right: positive. Points go down: negative. No pattern: close to 0.	Los puntos suben de izquierda a derecha: positiva. Bajan: negativa. Sin patrón: cerca de 0.
Exactly on a straight line: 1 or −1.	Exactamente sobre una recta: 1 o −1.
I can use the diagonals of a parallelogram.	Puedo usar las diagonales de un paralelogramo.
Halves are equal	Las mitades son iguales
The diagonals of a parallelogram cut each other in half.	Las diagonales de un paralelogramo se cortan por la mitad.
So the two pieces of the same diagonal are equal, and the whole diagonal is 2 halves.	Así que las dos partes de la misma diagonal son iguales, y la diagonal completa es 2 mitades.
I can read where a graph increases or decreases.	Puedo leer dónde una gráfica crece o decrece.
Walk the graph	Recorre la gráfica
Move your finger from left to right along the graph.	Mueve el dedo de izquierda a derecha sobre la gráfica.
Going uphill the whole way = increasing. Downhill the whole way = decreasing.	Subiendo todo el tramo = creciente. Bajando todo el tramo = decreciente.
I can count overlapping groups.	Puedo contar grupos que se superponen.
Draw two circles	Dibuja dos círculos
Draw two overlapping circles. Put the "both" number in the middle first.	Dibuja dos círculos que se superponen. Pon primero en el centro el número de "ambos".
Then fill in each circle, and remember people in neither group are outside both circles.	Luego completa cada círculo, y recuerda que quienes no están en ningún grupo quedan fuera de ambos círculos.
I can tell rational numbers from irrational numbers.	Puedo distinguir los números racionales de los irracionales.
Perfect squares	Cuadrados perfectos
The square root of a perfect square (like √49 = 7) is rational.	La raíz cuadrada de un cuadrado perfecto (como √49 = 7) es racional.
The square root of a number that is not a perfect square (like √7) is irrational. So is π.	La raíz cuadrada de un número que no es cuadrado perfecto (como √7) es irracional. También lo es π.
I can find the probability of a second pick.	Puedo hallar la probabilidad de una segunda selección.
One is gone	Ya falta uno
After the first pick, there is one fewer item in total.	Después de la primera selección, hay un elemento menos en total.
If the first pick was the same kind, that kind also has one fewer.	Si la primera selección fue del mismo tipo, ese tipo también tiene uno menos.
I can rewrite rational expressions.	Puedo reescribir expresiones racionales.
Graph the expression from the question, then each answer choice. The choice that draws the same graph is the answer.	Grafica la expresión de la pregunta y luego cada opción. La opción que dibuja la misma gráfica es la respuesta.
Pick a number	Elige un número
Choose an easy value, like x = 2.	Elige un valor fácil, como x = 2.
Work out the original and each choice. The choice that gives the same value is the answer.	Calcula la original y cada opción. La opción que da el mismo valor es la respuesta.
I can simplify and add square roots.	Puedo simplificar y sumar raíces cuadradas.
Type the expression and each choice. The choice with the same decimal value is the answer.	Escribe la expresión y cada opción. La opción con el mismo valor decimal es la respuesta.
Estimate	Estima
Estimate each root (√50 is a little more than 7).	Estima cada raíz (√50 es un poco más de 7).
Add the estimates and pick the closest choice.	Suma las estimaciones y elige la opción más cercana.
I can solve a radical equation.	Puedo resolver una ecuación con radicales.
Graph y = the left side and y = the right side. Tap where they cross. The x-value is the solution.	Grafica y = el lado izquierdo y y = el lado derecho. Toca donde se cruzan. El valor de x es la solución.
Check each choice	Comprueba cada opción
Put each choice into the original equation.	Sustituye cada opción en la ecuación original.
The one that makes both sides equal is the answer.	La que hace iguales los dos lados es la respuesta.
I can find powers of i.	Puedo hallar potencias de i.
The pattern of 4	El patrón de 4
The powers of i repeat: i, −1, −i, 1, then again.	Las potencias de i se repiten: i, −1, −i, 1, y otra vez.
Divide the exponent by 4. Remainder 1 → i, 2 → −1, 3 → −i, 0 → 1.	Divide el exponente entre 4. Residuo 1 → i, 2 → −1, 3 → −i, 0 → 1.
I can solve a system of inequalities from a story.	Puedo resolver un sistema de desigualdades de una situación.
Check the story	Comprueba la situación
Test each choice against every condition in the story.	Prueba cada opción con cada condición de la situación.
The right choice makes every condition true.	La opción correcta cumple todas las condiciones.
I can find total time from two rates.	Puedo hallar el tiempo total a partir de dos ritmos.
Part by part	Parte por parte
Time = distance ÷ rate. Find the time for each part of the trip.	Tiempo = distancia ÷ ritmo. Halla el tiempo de cada parte del recorrido.
Add the times. Watch the units (minutes or hours).	Suma los tiempos. Cuida las unidades (minutos u horas).
I can find the third vertex of an equilateral triangle.	Puedo hallar el tercer vértice de un triángulo equilátero.
Plot the two given vertices and each choice. The right point makes three equal sides.	Marca los dos vértices dados y cada opción. El punto correcto forma tres lados iguales.
Halfway line	Línea a la mitad
All three sides are equal, so the third vertex is straight out from the midpoint of the given side.	Los tres lados son iguales, así que el tercer vértice está en línea recta desde el punto medio del lado dado.
I can find how a new value changes a mean.	Puedo hallar cómo cambia una media con un valor nuevo.
Total first	Primero el total
Mean × number of values = total.	Media × número de valores = total.
Change the total (add, remove or replace a value), then divide by the new number of values.	Cambia el total (agrega, quita o reemplaza un valor) y luego divide entre el nuevo número de valores.
I can tell whether a graph is a function.	Puedo decir si una gráfica es una función.
Vertical line test	Prueba de la recta vertical
Imagine a vertical line sliding across the graph.	Imagina una recta vertical que se desliza por la gráfica.
If it ever hits the graph in 2 places, the graph is NOT a function.	Si alguna vez toca la gráfica en 2 lugares, la gráfica NO es una función.
I can use sine, cosine and tangent in a right triangle.	Puedo usar seno, coseno y tangente en un triángulo rectángulo.
SOH CAH TOA	SOH CAH TOA
Sine = Opposite ÷ Hypotenuse. Cosine = Adjacent ÷ Hypotenuse. Tangent = Opposite ÷ Adjacent.	Seno = Opuesto ÷ Hipotenusa. Coseno = Adyacente ÷ Hipotenusa. Tangente = Opuesto ÷ Adyacente.
Label the sides from the given angle, then pick the ratio that uses the side you know and the side you want.	Nombra los lados desde el ángulo dado y elige la razón que usa el lado que conoces y el que buscas.
I can find angles in isosceles triangles with an angle bisector.	Puedo hallar ángulos en triángulos isósceles con una bisectriz.
Angle facts	Datos de ángulos
In an isosceles triangle, the two base angles are equal.	En un triángulo isósceles, los dos ángulos de la base son iguales.
The angles of a triangle add to 180°. A straight line is 180°. A bisector splits an angle into two equal parts.	Los ángulos de un triángulo suman 180°. Una línea recta mide 180°. Una bisectriz divide un ángulo en dos partes iguales.
I can raise a product to a power.	Puedo elevar un producto a una potencia.
Every factor gets the power	Cada factor recibe la potencia
Raise each factor to the power: the number and the variable (or the power of 10).	Eleva cada factor a la potencia: el número y la variable (o la potencia de 10).
For a power of a power, multiply the exponents.	Para una potencia de una potencia, multiplica los exponentes.
I can translate a graph.	Puedo trasladar una gráfica.
Type the original function and each choice. Compare which graph moved the right way.	Escribe la función original y cada opción. Compara qué gráfica se movió en la dirección correcta.
Inside and outside	Dentro y fuera
Right h: replace x with (x − h). Left h: (x + h).	Derecha h: cambia x por (x − h). Izquierda h: (x + h).
Up k: add k at the end. Down k: subtract k.	Arriba k: suma k al final. Abajo k: resta k.
I can find the area of a border.	Puedo hallar el área de un borde.
Big minus small	Grande menos pequeño
Find the area of the big rectangle and the area of the inside rectangle.	Halla el área del rectángulo grande y el área del rectángulo interior.
Border area = big − small. The border adds its width on both sides.	Área del borde = grande − pequeño. El borde suma su ancho en ambos lados.
I can find common multiples.	Puedo hallar múltiplos comunes.
List them	Haz una lista
List multiples of the larger number.	Haz una lista de múltiplos del número mayor.
Pick the first (or last) one that the other number also divides, in the range the question asks for.	Elige el primero (o el último) que el otro número también divide, en el rango que pide la pregunta.
I can use congruent polygons.	Puedo usar polígonos congruentes.
Match the letters	Relaciona las letras
The order of the letters matches the parts: first letter with first letter, and so on.	El orden de las letras relaciona las partes: primera letra con primera letra, y así sucesivamente.
Matching sides are equal and matching angles are equal.	Los lados correspondientes son iguales y los ángulos correspondientes son iguales.
I can find the solutions of a squared equation.	Puedo hallar las soluciones de una ecuación con un cuadrado.
Graph y = the left side and y = the right side. Tap where they cross. The x-values are the solutions.	Grafica y = el lado izquierdo y y = el lado derecho. Toca donde se cruzan. Los valores de x son las soluciones.
Undo in reverse	Deshaz en orden inverso
Undo the outside steps first, then take the square root.	Deshaz primero los pasos de afuera y luego saca la raíz cuadrada.
Remember both roots: + and −.	Recuerda las dos raíces: + y −.
I can work with a sphere inscribed in a cube.	Puedo trabajar con una esfera inscrita en un cubo.
Diameter = edge	Diámetro = arista
The sphere touches all 6 faces, so the sphere’s diameter equals the cube’s edge.	La esfera toca las 6 caras, así que el diámetro de la esfera es igual a la arista del cubo.
Radius = edge ÷ 2.	Radio = arista ÷ 2.
I can read an exponential model.	Puedo leer un modelo exponencial.
Type the model, then use a table to see the value at t = 0, 1, 2, …	Escribe el modelo y usa una tabla para ver el valor en t = 0, 1, 2, …
Start and multiplier	Inicio y multiplicador
In a·bᵗ, a is the starting amount and b is what you multiply by each step.	En a·bᵗ, a es la cantidad inicial y b es lo que multiplicas en cada paso.
b = 1.25 means 25% growth each step.	b = 1.25 significa un crecimiento del 25% en cada paso.
I can evaluate composite functions.	Puedo evaluar funciones compuestas.
Type f(x)=… and g(x)=… on two lines, then f(g( )) with the number from your problem. Desmos works it out.	Escribe f(x)=… y g(x)=… en dos líneas y luego f(g( )) con el número de tu problema. Desmos lo calcula.
Inside out	De adentro hacia afuera
Work from the inside out: find the inner function first.	Trabaja de adentro hacia afuera: primero halla la función interior.
Put that answer into the outer function.	Pon esa respuesta en la función exterior.
I can divide polynomials.	Puedo dividir polinomios.
Graph the expression from the question, then each answer choice. The matching graph is the answer.	Grafica la expresión de la pregunta y luego cada opción. La gráfica que coincide es la respuesta.
Choose an easy value, like x = 2 (not one that makes a denominator 0).	Elige un valor fácil, como x = 2 (no uno que haga 0 un denominador).
Work out the original and each choice. The one with the same value is the answer.	Calcula la original y cada opción. La que tiene el mismo valor es la respuesta.
Step by step	Paso a paso
I can find missing angles and sides in triangles.	Puedo hallar ángulos y lados que faltan en triángulos.
Look at the size	Mira el tamaño
Is the missing part bigger or smaller than the parts you know?	¿La parte que falta es más grande o más pequeña que las que conoces?
Cross out choices that cannot fit the picture.	Tacha las opciones que no pueden ir con el dibujo.
I can use right triangles and trig ratios.	Puedo usar triángulos rectángulos y razones trigonométricas.
Longest side	El lado más largo
The hypotenuse is always the longest side. A leg is always shorter.	La hipotenusa siempre es el lado más largo. Un cateto siempre es más corto.
Sine and cosine of an acute angle are always less than 1.	El seno y el coseno de un ángulo agudo siempre son menores que 1.
I can work with angles, arcs and chords in a circle.	Puedo trabajar con ángulos, arcos y cuerdas en un círculo.
Part of a whole	Parte de un entero
Compare the angle to a quarter circle (90°) or a half circle (180°).	Compara el ángulo con un cuarto de círculo (90°) o medio círculo (180°).
The answer should be about the same part of the whole circle.	La respuesta debe ser más o menos la misma parte del círculo completo.
I can find area, surface area and volume.	Puedo hallar área, área de superficie y volumen.
Check the units	Revisa las unidades
Area is in square units. Volume is in cubic units.	El área está en unidades cuadradas. El volumen está en unidades cúbicas.
Think of a simple box around the shape. Is your answer too big?	Imagina una caja sencilla alrededor de la figura. ¿Es demasiado grande tu respuesta?
I can use distance and the equations of circles and ellipses.	Puedo usar la distancia y las ecuaciones de círculos y elipses.
Make a quick sketch	Haz un dibujo rápido
Plot the points or the center on scratch paper.	Marca los puntos o el centro en el papel borrador.
Cross out choices in the wrong place or with the wrong size.	Tacha las opciones en el lugar equivocado o con el tamaño equivocado.
I can find averages and compare spread.	Puedo hallar promedios y comparar la dispersión.
Is it in the middle?	¿Está en el medio?
A mean or median must be between the smallest and largest number.	Una media o mediana debe estar entre el número más pequeño y el más grande.
Cross out choices that are too big or too small.	Tacha las opciones que son demasiado grandes o demasiado pequeñas.
I can read tables, dot plots, box plots and histograms.	Puedo leer tablas, diagramas de puntos, diagramas de caja e histogramas.
Read the labels first	Primero lee los rótulos
Put your finger on the row, bar or dot the question asks about.	Pon el dedo en la fila, barra o punto que pide la pregunta.
Ask: out of how many? That is the bottom number.	Pregunta: ¿de cuántos? Ese es el número de abajo.
I can use trend lines, correlation and samples.	Puedo usar rectas de tendencia, correlación y muestras.
Tell the story	Cuenta la historia
Say what x and y stand for in your own words.	Di con tus propias palabras qué representan x y y.
Does each choice make sense in the story?	¿Tiene sentido cada opción en la historia?
I can count the ways something can happen.	Puedo contar las formas en que algo puede pasar.
Try a small case	Prueba un caso pequeño
Use only 3 people and list every way.	Usa solo 3 personas y haz una lista de todas las formas.
If trading places makes a new result, order matters.	Si cambiar de lugar da un resultado nuevo, el orden importa.
I can find probabilities and expected value.	Puedo hallar probabilidades y el valor esperado.
Between 0 and 1	Entre 0 y 1
A probability is never more than 1. Cross those choices out.	Una probabilidad nunca es mayor que 1. Tacha esas opciones.
“And” makes it smaller. “Or” makes it bigger.	“Y” la hace más pequeña. “O” la hace más grande.
I can solve percent problems with two steps.	Puedo resolver problemas de porcentaje de dos pasos.
Up or down?	¿Sube o baja?
Decide first: should the answer be bigger or smaller than the number you start with?	Decide primero: ¿la respuesta debe ser mayor o menor que el número con el que empiezas?
Cross out choices that go the wrong way.	Tacha las opciones que van en la dirección equivocada.
I can use rates and make the units match.	Puedo usar tasas y hacer que las unidades coincidan.
Say the units out loud	Di las unidades en voz alta
Read each number with its unit: miles, hours, dollars.	Lee cada número con su unidad: millas, horas, dólares.
Your answer must end in the unit the question asks for.	Tu respuesta debe terminar en la unidad que pide la pregunta.
I can use ratios and proportions.	Puedo usar razones y proporciones.
Find one	Halla uno
Find the amount for just 1: one share, one inch, one cookie.	Halla la cantidad para solo 1: una parte, una pulgada, una galleta.
Then multiply by how many you need.	Luego multiplica por cuántos necesitas.
I can solve area and volume problems with several steps.	Puedo resolver problemas de área y volumen de varios pasos.
Draw it	Dibújalo
Sketch the shape and write every number on it.	Dibuja la figura y escribe todos los números en ella.
Shade the part the question asks about.	Sombrea la parte que pide la pregunta.
I can work with averages and fractions of a whole.	Puedo trabajar con promedios y fracciones de un total.
Test the choices	Prueba las opciones
Put a choice into the story and see if it works.	Pon una opción en la historia y mira si funciona.
Start with a middle number, then go up or down.	Empieza con un número del medio y luego sube o baja.
Open Desmos	Abrir Desmos
Goal: 3 correct in a row per skill	Meta: 3 correctas seguidas por habilidad`)
