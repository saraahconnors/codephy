// Orden estable por pregunta, sin alterar los índices originales del contenido.
export function opcionesMezcladas(bloque) {
  const id = String(bloque.id || bloque.enunciado || 'prediccion');
  let semilla = 2166136261;
  for (const caracter of id) semilla = Math.imul(semilla ^ caracter.charCodeAt(0), 16777619) >>> 0;
  const opciones = bloque.opciones.map((texto, indice) => ({texto, indice}));
  for (let i = opciones.length - 1; i > 0; i--) {
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    const j = semilla % (i + 1);
    [opciones[i], opciones[j]] = [opciones[j], opciones[i]];
  }
  return opciones;
}
