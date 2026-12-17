import { useEffect, useState } from 'react';
import { unidades, buscarLeccion } from '../data/lecciones/index.js';
import { leerDato, guardarDato, leccionesCompletadas, CLAVES } from '../lib/progresoLocal.js';
import './diagnostico.css';

export default function InicioPersonal({ compacto = false }) {
  const [version,setVersion] = useState(0);
  useEffect(()=>{
    const actualizar=()=>setVersion(n=>n+1);
    window.addEventListener('codephy:progreso',actualizar);
    window.addEventListener('storage',actualizar);
    return ()=>{window.removeEventListener('codephy:progreso',actualizar);window.removeEventListener('storage',actualizar);};
  },[]);
  void version;
  const eleccion=leerDato(CLAVES.bienvenida);
  const ultima=leerDato(CLAVES.ultima);
  const completadas=leccionesCompletadas();
  const diagnostico=leerDato(CLAVES.diagnostico);
  const leccion=ultima?buscarLeccion(ultima):null;
  if(!eleccion && !diagnostico) return <div className="codephy-invitacion" aria-label="Elige tu ruta de aprendizaje">
    <h2>¿Ya sabes programar en Python?</h2>
    <p>Haz un diagnóstico breve para descubrir qué unidad te conviene estudiar o comienza desde los fundamentos. Ambas opciones son gratuitas y opcionales.</p>
    <div className="diagnostico-acciones"><a className="boton boton-principal" href="#/diagnostico">Hacer diagnóstico →</a>
      <a className="boton" href="#/unidad/unidad-1" onClick={()=>guardarDato(CLAVES.bienvenida,'desde-cero')}>Empezar desde cero →</a></div>
  </div>;
  return <div className="codephy-resumen">
    <h2>{compacto?'Tu recorrido':'Continúa aprendiendo'}</h2>
    <p><strong>{completadas.length} de {unidades.reduce((s,u)=>s+u.lecciones.length,0)} lecciones</strong> marcadas como terminadas en este navegador.</p>
    {leccion && <p>Última lección visitada: <a href={`#/leccion/${leccion.id}`}>{leccion.numero} · {leccion.titulo} →</a></p>}
    <div className="diagnostico-acciones">
      {diagnostico ? <a className="boton" href="#/diagnostico">Ver o repetir diagnóstico →</a>
      : <a className="boton" href="#/diagnostico">Hacer diagnóstico opcional →</a>}
      <a className="boton" href="#/aprender">Ver unidades →</a>
    </div>
    <p className="diagnostico-ayuda">El progreso y los borradores se guardan solo en este navegador. No se sincronizan entre dispositivos. <a href="#/mis-datos">Consultar o borrar mis datos</a>.</p>
  </div>;
}
