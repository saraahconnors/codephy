import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { unidades, lecciones } from '../src/data/lecciones/index.js';
import { ejemplosGaleria } from '../src/data/galeria.js';

const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const text = v => typeof v === 'string' && v.trim().length > 0;
function unique(items, label) {
  const seen = new Set();
  for (const item of items) {
    check(text(item.id), `${label}: identificador ausente`);
    check(!seen.has(item.id), `${label}: ID duplicado ${item.id}`);
    seen.add(item.id);
  }
  return seen;
}
const unitIds = unique(unidades, 'Unidades');
const lessonIds = unique(lecciones, 'Lecciones');
const examples = [], questions = [];
const references = [];
for (const u of unidades) {
  check(text(u.titulo), `${u.id}: titulo ausente`);
  for (const id of u.lecciones) {
    references.push({id});
    check(lessonIds.has(id), `${u.id}: leccion inexistente ${id}`);
    check(lecciones.find(l => l.id === id)?.unidadId === u.id, `${id}: unidad inconsistente`);
  }
}
const registered = unique(references, 'Registro de unidades');
for (const l of lecciones) {
  check(unitIds.has(l.unidadId) && registered.has(l.id), `${l.id}: leccion sin unidad registrada`);
  check(text(l.titulo) && text(l.modulo) && l.objetivos?.length > 0, `${l.id}: metadatos incompletos`);
  check(l.secciones?.length > 0, `${l.id}: sin secciones`);
  unique(l.secciones, l.id);
  for (const s of l.secciones) {
    check(s.bloques?.length > 0, `${l.id}/${s.id}: sin bloques`);
    for (const b of s.bloques) {
      check(['texto','nota','ecuacion','lista','pasos','tabla','pregunta','ejemplo'].includes(b.tipo), `${l.id}: tipo desconocido ${b.tipo}`);
      if (b.tipo === 'ejemplo') {
        const e = b.ejemplo;
        examples.push(e);
        check(text(e.titulo) && text(e.codigo) && !!e.resultado?.tipo, `${e.id}: ejemplo incompleto`);
        for (const file of e.archivosRequeridos || []) {
          check(text(file.nombre) && /^[a-zA-Z0-9_.-]+$/.test(file.nombre) && existsSync(new URL(`../public/datos/${file.nombre}`, import.meta.url)), `${e.id}: archivo requerido inexistente ${file.nombre}`);
        }
        check(!(e.reto && e.etiquetas?.galeria), `${e.id}: reto marcado para galeria`);
      }
      if (b.tipo === 'pregunta') {
        questions.push(b);
        check(text(b.enunciado) && Array.isArray(b.opciones) && Number.isInteger(b.correcta) && b.correcta >= 0 && b.correcta < b.opciones.length, `${b.id}: pregunta invalida`);
      }
    }
  }
}
const exampleIds = unique(examples, 'Ejemplos');
unique(questions, 'Preguntas');
const galleryIds = unique(ejemplosGaleria, 'Galeria');
for (const e of ejemplosGaleria) {
  check(text(e.titulo) && text(e.codigo) && !!e.resultado, `${e.id}: galeria incompleta`);
  if (e.origenLeccion) check(exampleIds.has(e.id) && lessonIds.has(e.leccionId) && lecciones.find(l => l.id === e.leccionId)?.secciones.some(s => s.bloques.some(b => b.ejemplo?.id === e.id)), `${e.id}: origen de galeria incorrecto`);
  else check(!exampleIds.has(e.id), `${e.id}: ID independiente colisiona con leccion`);
}
for (const e of examples) if (e.etiquetas?.galeria && !e.reto) check(galleryIds.has(e.id), `${e.id}: no aparece en galeria`);
assert.equal(errors.length, 0, errors.join('\n'));
console.log(`Contenido valido: ${unidades.length} unidades, ${lecciones.length} lecciones, ${examples.length} ejemplos, ${questions.length} preguntas, ${ejemplosGaleria.length} entradas de galeria.`);
