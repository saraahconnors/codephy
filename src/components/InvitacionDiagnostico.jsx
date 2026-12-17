import { useEffect, useRef } from 'react';
import { leerDato, guardarDato, CLAVES } from '../lib/progresoLocal.js';
import './diagnostico.css';
let vistaEnSesion = false;
export default function InvitacionDiagnostico({ruta}) {
  const dialogo = useRef(null);
  useEffect(()=> {
    if (!['/', '/aprender'].includes(ruta) || vistaEnSesion || leerDato(CLAVES.invitacion) || leerDato(CLAVES.bienvenida) || leerDato(CLAVES.diagnostico)) return;
    const temporizador = setTimeout(()=> { if(dialogo.current && !dialogo.current.open){dialogo.current.showModal();vistaEnSesion=true;} }, 1200);
    return ()=>clearTimeout(temporizador);
  }, [ruta]);
  const cerrar=()=> {guardarDato(CLAVES.invitacion,'vista');vistaEnSesion=true;dialogo.current?.close();};
  return <dialog ref={dialogo} className="invitacion-modal" aria-labelledby="invitacion-titulo" onCancel={cerrar}>
    <button className="invitacion-cerrar" type="button" aria-label="Cerrar invitación" onClick={cerrar}>✕</button>
    <p className="etiqueta">TU RUTA DE APRENDIZAJE</p><h2 id="invitacion-titulo">¿Por dónde empiezo?</h2>
    <p>Responde 18 preguntas (aproximadamente 5 minutos) y te sugerimos por dónde comenzar. No es una calificación y no necesitas cuenta.</p>
    <div className="invitacion-opciones"><a className="boton boton-principal" href="#/diagnostico" onClick={cerrar}>Hacer diagnóstico</a><a className="boton" href="#/unidad/unidad-1" onClick={()=>{guardarDato(CLAVES.bienvenida,'desde-cero');cerrar();}}>Empezar desde cero</a><button className="boton invitacion-despues" type="button" onClick={cerrar}>Ahora no</button></div>
  </dialog>;
}
