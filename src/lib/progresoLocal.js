// CodePhy v0.12.0 — almacenamiento local opcional, sin cuentas ni servidor.
// Nunca se almacenan claves, contraseñas ni archivos CSV en este módulo.
const PREFIJO = 'codephy:v1:';
export const CLAVES = {
  invitacion: 'invitacion', diagnosticoBorrador: 'diagnostico-borrador', bienvenida: 'bienvenida', diagnostico: 'diagnostico', completadas: 'completadas', ultima: 'ultima-leccion',
};
export function leerDato(nombre, respaldo = null) {
  try { const valor = window.localStorage.getItem(PREFIJO + nombre); return valor === null ? respaldo : JSON.parse(valor); }
  catch { return respaldo; }
}
export function guardarDato(nombre, valor) {
  try { window.localStorage.setItem(PREFIJO + nombre, JSON.stringify(valor)); window.dispatchEvent(new Event('codephy:progreso')); return true; }
  catch { return false; }
}
export function borrarDato(nombre) {
  try { window.localStorage.removeItem(PREFIJO + nombre); window.dispatchEvent(new Event('codephy:progreso')); }
  catch { /* almacenamiento deshabilitado */ }
}
export function leerBorrador(id) { return leerDato('codigo:' + id, null); }
export function guardarBorrador(id, codigo) {
  // Límite por editor para no saturar el almacenamiento del navegador.
  if (typeof codigo !== 'string' || codigo.length > 70000) return false;
  return guardarDato('codigo:' + id, codigo);
}
export function borrarBorrador(id) { borrarDato('codigo:' + id); }
export function registrarVisita(leccionId) {
  guardarDato(CLAVES.ultima, leccionId);
}
export function leccionesCompletadas() { return leerDato(CLAVES.completadas, []); }
export function marcarLeccion(leccionId, completada = true) {
  const actuales = new Set(leccionesCompletadas());
  if (completada) actuales.add(leccionId); else actuales.delete(leccionId);
  guardarDato(CLAVES.completadas, [...actuales]);
}

// Administración transparente de los datos de CodePhy (sin tocar otros sitios).
export function resumenDatosLocales() {
  const resumen = { invitacion: false, bienvenida: false, diagnostico: false, diagnosticoBorrador: false, completadas: 0, ultima: false, borradores: 0, bytesAproximados: 0, disponible: true };
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const clave = window.localStorage.key(i);
      if (!clave?.startsWith(PREFIJO)) continue;
      const nombre = clave.slice(PREFIJO.length);
      const valor = window.localStorage.getItem(clave) || '';
      resumen.bytesAproximados += (clave.length + valor.length) * 2;
      if (nombre === CLAVES.invitacion) resumen.invitacion = true;
      else if (nombre === CLAVES.bienvenida) resumen.bienvenida = true;
      else if (nombre === CLAVES.diagnostico) resumen.diagnostico = true;
      else if (nombre === CLAVES.diagnosticoBorrador) resumen.diagnosticoBorrador = valor !== "null";
      else if (nombre === CLAVES.ultima) resumen.ultima = true;
      else if (nombre === CLAVES.completadas) {
        try { const lista = JSON.parse(valor); resumen.completadas = Array.isArray(lista) ? lista.length : 0; } catch { /* dato no válido */ }
      } else if (nombre.startsWith('codigo:')) resumen.borradores += 1;
    }
  } catch { resumen.disponible = false; }
  return resumen;
}
export function borrarDatosLocales(tipo = 'todos') {
  const permite = (nombre) => tipo === 'todos' ||
    (tipo === 'borradores' && nombre.startsWith('codigo:')) ||
    (tipo === 'progreso' && [CLAVES.completadas, CLAVES.ultima, CLAVES.bienvenida, CLAVES.invitacion].includes(nombre)) ||
    (tipo === 'diagnostico' && [CLAVES.diagnostico, CLAVES.diagnosticoBorrador].includes(nombre));
  try {
    const claves = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const clave = window.localStorage.key(i);
      if (clave?.startsWith(PREFIJO) && permite(clave.slice(PREFIJO.length))) claves.push(clave);
    }
    claves.forEach(clave => window.localStorage.removeItem(clave));
    window.dispatchEvent(new Event('codephy:progreso'));
    return true;
  } catch { return false; }
}
