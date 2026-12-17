// Banco de orientación académica: 18 preguntas, 12 unidades; NO es acreditación.
// Las respuestas correctas están indexadas desde cero.
export const preguntasDiagnostico = [
  {unidad:1, enunciado:'¿Qué imprime este programa?\nnumero = 3\nprint(numero * 2)', opciones:['6','33','numero * 2','Error'], correcta:0, explicacion:'El operador * multiplica dos números.'},
  {unidad:1, enunciado:'¿Qué tipo de dato produce float("2.5")?', opciones:['str','float','bool','list'], correcta:1, explicacion:'float convierte el texto numérico a un valor decimal.'},
  {unidad:2, enunciado:'¿Cuál condición es verdadera si temperatura = 25?', opciones:['temperatura < 20','temperatura == 20','temperatura >= 25','temperatura != 25'], correcta:2, explicacion:'25 es mayor o igual que 25.'},
  {unidad:2, enunciado:'Si a = 3 y b = 6, ¿cuál expresión da True?', opciones:['a > b and b > 0','a < b and b > 0','not (a < b)','a == b'], correcta:1, explicacion:'Ambas comparaciones conectadas por and son verdaderas.'},
  {unidad:3, enunciado:'¿Qué imprime?\nfor i in range(3):\n    print(i)', opciones:['1, 2, 3','0, 1, 2','0, 1, 2, 3','3'], correcta:1, explicacion:'range(3) produce los enteros 0, 1 y 2.'},
  {unidad:3, enunciado:'¿Cuánto vale suma?\nsuma = 0\nfor n in [2, 4, 6]:\n    suma += n', opciones:['3','6','12','24'], correcta:2, explicacion:'Un acumulador suma 2 + 4 + 6 = 12.'},
  {unidad:4, enunciado:'¿Qué devuelve esta función?\ndef cuadrado(x):\n    return x * x\ncuadrado(4)', opciones:['4','8','16','Error'], correcta:2, explicacion:'return devuelve 4 × 4 = 16.'},
  {unidad:5, enunciado:'En NumPy, si a = np.array([1,2,3]), ¿qué produce a * 2?', opciones:['[1,2,3,1,2,3]','[2,4,6]','[3,4,5]','Error'], correcta:1, explicacion:'La multiplicación escalar de un arreglo se aplica elemento a elemento.'},
  {unidad:5, enunciado:'¿Qué forma tiene np.zeros((2, 3))?', opciones:['(3, 2)','(2, 3)','(6,)','(2,)'], correcta:1, explicacion:'Se crean 2 filas y 3 columnas.'},
  {unidad:6, enunciado:'¿Qué función de Matplotlib dibuja puntos x,y conectados por líneas?', opciones:['plt.plot(x,y)','plt.hist(x,y)','plt.savefig(x,y)','plt.close(x,y)'], correcta:0, explicacion:'plt.plot representa una curva a partir de dos secuencias de coordenadas.'},
  {unidad:6, enunciado:'¿Qué instrucción asigna un nombre al eje horizontal?', opciones:['plt.legend("x")','plt.xlabel("Tiempo (s)")','plt.grid("x")','plt.show("x")'], correcta:1, explicacion:'xlabel establece la etiqueta del eje x.'},
  {unidad:7, enunciado:'¿Cuál es el modo apropiado para abrir un archivo CSV existente solo para lectura?', opciones:['"w"','"a"','"r"','"x"'], correcta:2, explicacion:'El modo r permite leer; w lo sobrescribiría.'},
  {unidad:8, enunciado:'Si varias mediciones están muy dispersas, ¿qué indicador suele aumentar?', opciones:['Desviación estándar','Número de columnas','Unidades de la masa','Longitud del nombre'], correcta:0, explicacion:'La desviación estándar cuantifica la dispersión de las observaciones.'},
  {unidad:9, enunciado:'¿Cuál función permite resolver Ax=b en NumPy para una matriz cuadrada no singular?', opciones:['np.linalg.solve(A,b)','np.mean(A,b)','np.linspace(A,b)','np.sort(A,b)'], correcta:0, explicacion:'linalg.solve resuelve el sistema lineal cuando se cumplen sus condiciones.'},
  {unidad:10, enunciado:'¿Qué busca el método de bisección al encontrar una raíz?', opciones:['El máximo de una lista','Un punto donde f(x)=0','La varianza','El área de una figura en 3D'], correcta:1, explicacion:'Bisección reduce un intervalo con cambio de signo para aproximar un cero.'},
  {unidad:10, enunciado:'Para estimar la derivada numérica central de f en x, ¿qué expresión se usa?', opciones:['(f(x+h)+f(x-h))/(2*h)','(f(x+h)-f(x-h))/(2*h)','f(x)/h','f(x+h)*f(x-h)'], correcta:1, explicacion:'La diferencia central aproxima f\u2032(x) con valores a ambos lados de x.'},
  {unidad:11, enunciado:'En el método de Euler para y\u2032=f(t,y), ¿cuál es el siguiente paso?', opciones:['y_n+1 = y_n + h*f(t_n,y_n)','y_n+1 = y_n/h','y_n+1 = f(t_n,y_n)/h','y_n+1 = y_n^2'], correcta:0, explicacion:'Euler avanza usando la pendiente evaluada en el estado actual.'},
  {unidad:12, enunciado:'¿Cuál afirmación describe mejor una simulación de Monte Carlo?', opciones:['Siempre da resultados exactos','Utiliza muestreo aleatorio para estimar magnitudes','Solo funciona con matrices 3D','No requiere comprobar resultados'], correcta:1, explicacion:'Monte Carlo utiliza muestras aleatorias; sus estimaciones tienen incertidumbre.'},
];
export function evaluarDiagnostico(respuestas) {
  const porUnidad = Array.from({length:12}, (_,i)=>({unidad:i+1, aciertos:0, total:0}));
  preguntasDiagnostico.forEach((p,i)=>{
    const registro = porUnidad[p.unidad-1]; registro.total += 1;
    if (respuestas[i] === p.correcta) registro.aciertos += 1;
  });
  const aciertos = porUnidad.reduce((s,x)=>s+x.aciertos,0);
  const todasCorrectas = aciertos === preguntasDiagnostico.length;
  // No penalizar un único descuido en una unidad con una sola pregunta.
  const bloquesRango = [[1,2,3,4],[5,6,7,8],[9,10,11,12]];
  const bloqueParaRepasar = bloquesRango.find(numeros=>{
    const items=porUnidad.filter(u=>numeros.includes(u.unidad));
    const total=items.reduce((v,u)=>v+u.total,0);
    const correctas=items.reduce((v,u)=>v+u.aciertos,0);
    return total && (total-correctas)>=2 && correctas/total<0.75;
  });
  const dudasMayores = porUnidad.find(x=>x.total-x.aciertos>=2);
  const unidadRecomendada = bloqueParaRepasar?.[0] ?? dudasMayores?.unidad ?? (aciertos>=preguntasDiagnostico.length-1?12:5);
  const bloques = [
    {nombre:'Fundamentos de Python',unidades:[1,2,3,4]},
    {nombre:'Python científico',unidades:[5,6,7,8]},
    {nombre:'Física computacional',unidades:[9,10,11,12]},
  ].map(b=>{const items=porUnidad.filter(x=>b.unidades.includes(x.unidad));return {...b,aciertos:items.reduce((s,x)=>s+x.aciertos,0),total:items.reduce((s,x)=>s+x.total,0)};});
  return {aciertos,total:preguntasDiagnostico.length,porUnidad,bloques,unidadRecomendada,todasCorrectas,respuestas};
}
