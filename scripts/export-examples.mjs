import { lecciones } from '../src/data/lecciones/index.js';
import { ejemplosGaleria } from '../src/data/galeria.js';
const examples = lecciones.flatMap(l => l.secciones.flatMap(s => s.bloques.filter(b => b.tipo === 'ejemplo').map(b => b.ejemplo)));
examples.push(...ejemplosGaleria.filter(e => !e.origenLeccion));
process.stdout.write(JSON.stringify(examples.map(({id,codigo}) => ({id,codigo}))));
