import { useEffect, useRef, useState } from 'react';
import { preguntasDiagnostico, evaluarDiagnostico } from '../data/diagnostico.js';
import { guardarDato, leerDato, CLAVES } from '../lib/progresoLocal.js';
import './diagnostico.css';

export default function Diagnostico({ unidades }) {
  const [guardado, setGuardado] = useState(()=>leerDato(CLAVES.diagnostico));
  const [enCurso, setEnCurso] = useState(()=>Boolean(leerDato('diagnostico-borrador')));
  const [indice, setIndice] = useState(()=>leerDato('diagnostico-borrador')?.indice||0);
  const [respuestas, setRespuestas] = useState(()=>leerDato('diagnostico-borrador')?.respuestas||{});
  const preguntaRef = useRef(null);
  const [verErrores, setVerErrores] = useState(false);
  useEffect(()=> { if(enCurso) guardarDato('diagnostico-borrador',{indice,respuestas}); },[indice,respuestas,enCurso]);
  const [confirmarRepeticion, setConfirmarRepeticion] = useState(false);
  function comenzar() { setVerErrores(false); setRespuestas({}); setIndice(0); setEnCurso(true); setConfirmarRepeticion(false); }
  function siguiente() {
    if (respuestas[indice] === undefined) return;
    if (indice < preguntasDiagnostico.length - 1) {setIndice(i=>i+1); requestAnimationFrame(()=>{preguntaRef.current?.focus();window.scrollTo({top:0,behavior:'instant'});});}
    else {
      const resultado = evaluarDiagnostico(respuestas);
      const registro = {...resultado,fecha:new Date().toISOString()};
      guardarDato(CLAVES.diagnostico,registro);
      guardarDato('diagnostico-borrador',null);
      guardarDato(CLAVES.bienvenida,'diagnostico');
      setGuardado(registro); setEnCurso(false);
    }
  }
  const pregunta = preguntasDiagnostico[indice];
  const preguntaCodigo = pregunta.enunciado.includes('\n') ? pregunta.enunciado.split('\n') : null;
  const nombres = Object.fromEntries(unidades.map(u=>[u.numero,u.titulo]));
  return <section className="pagina diagnostico-pagina">
    <a href="#/aprender">← Ruta de aprendizaje</a>
    <p className="etiqueta">ORIENTACIÓN · CODEPHY</p><h1>Encuentra tu punto de partida</h1>
    <p>Este diagnóstico opcional dura aproximadamente 5 minutos y tiene 18 preguntas sobre las doce unidades. No califica ni bloquea tu acceso al curso: solo sugiere una ruta según tus respuestas.</p>
    {enCurso ? <div className="tarjeta diagnostico-tarjeta">
      <div className="diagnostico-cabecera"><span>Pregunta {indice+1} de {preguntasDiagnostico.length}</span><span>Unidad {pregunta.unidad}</span></div>
      <div className="diagnostico-barra" role="progressbar" aria-label="Avance del diagnóstico" aria-valuemin={0} aria-valuemax={preguntasDiagnostico.length} aria-valuenow={indice+1}><div style={{width:`${(indice+1)/preguntasDiagnostico.length*100}%`}} /></div>
      <h2 ref={preguntaRef} tabIndex={-1}>Pregunta {indice+1} de {preguntasDiagnostico.length}</h2><p className="diagnostico-pregunta">{preguntaCodigo?preguntaCodigo[0]:pregunta.enunciado}</p>{preguntaCodigo && <pre className="diagnostico-enunciado">{preguntaCodigo.slice(1).join('\n')}</pre>}
      <fieldset className="diagnostico-opciones"><legend className="sr-only">Selecciona una respuesta</legend>
        {pregunta.opciones.map((opcion,i)=><label key={i} className={respuestas[indice]===i?'diagnostico-opcion marcada':'diagnostico-opcion'}>
          <input type="radio" name={'pregunta-'+indice} checked={respuestas[indice]===i} onChange={()=>setRespuestas(prev=>({...prev,[indice]:i}))}/><span>{opcion}</span>
        </label>)}
        <label className={respuestas[indice]===-1?'diagnostico-opcion marcada':'diagnostico-opcion'}><input type="radio" name={'pregunta-'+indice} checked={respuestas[indice]===-1} onChange={()=>setRespuestas(prev=>({...prev,[indice]:-1}))}/><span>No lo sé</span></label>
      </fieldset>
      <p className="diagnostico-ayuda">No necesitas ejecutar los programas. Puedes elegir la respuesta que consideres más adecuada.</p>
      <div className="diagnostico-acciones">
        <button className="boton" type="button" disabled={indice===0} onClick={()=>setIndice(i=>i-1)}>← Anterior</button>
        <button className="boton" type="button" onClick={()=>{guardarDato('diagnostico-borrador',{indice,respuestas});window.location.hash='#/aprender';}}>Guardar y salir</button>
        <button className="boton boton-principal" type="button" disabled={respuestas[indice]===undefined} onClick={siguiente}>{indice===preguntasDiagnostico.length-1?'Ver mi recomendación':'Siguiente →'}</button>
      </div>
    </div> : guardado ? <div className="tarjeta diagnostico-tarjeta" aria-live="polite">
      <p className="etiqueta">TU ORIENTACIÓN</p><h2>{guardado.todasCorrectas?'¡Excelente recorrido!':'Tu ruta recomendada'}</h2>
      <p>Respondiste correctamente <strong>{guardado.aciertos} de {guardado.total}</strong> preguntas. Esta evaluación breve no certifica el dominio de los temas.</p>
      <div className="diagnostico-bloques">{guardado.bloques.map(b=><div key={b.nombre}>
        <div className="diagnostico-cabecera"><strong>{b.nombre}</strong><span>{b.aciertos}/{b.total}</span></div>
        <div className="diagnostico-barra"><div style={{width:`${b.total?b.aciertos/b.total*100:0}%`}} /></div>
      </div>)}</div>
      {guardado.todasCorrectas ? <><p>Conoces las bases evaluadas en este recorrido. Te invitamos a explorar la galería científica y a colaborar compartiendo programas y sugerencias.</p>
        <div className="diagnostico-acciones"><a className="boton boton-principal" href="#/galeria">Explorar galería →</a><a className="boton" href="#/contacto">Colaborar →</a></div></>
      : <><p className="etiqueta">PUNTO DE PARTIDA SUGERIDO</p><h3>Unidad {guardado.unidadRecomendada} · {nombres[guardado.unidadRecomendada]}</h3>
        <p>Es una sugerencia orientativa basada en pocas preguntas por unidad; no limita tus conocimientos. Puedes iniciar ahí o elegir otra unidad libremente.</p>
        <div className="diagnostico-acciones"><a className="boton boton-principal" href={`#/unidad/unidad-${guardado.unidadRecomendada}`}>Abrir unidad recomendada →</a><a className="boton" href="#/aprender">Ver las doce unidades</a></div></>}
      {guardado.respuestas && <div className="diagnostico-repaso"><button className="boton" onClick={()=>setVerErrores(v=>!v)} type="button">{verErrores?'Ocultar explicaciones':'Repasar mis errores'}</button>{verErrores && preguntasDiagnostico.map((p,i)=>guardado.respuestas[i]===p.correcta?null:<article key={i} className="leccion-nota"><strong>Pregunta {i+1} · Unidad {p.unidad}</strong><p>{p.enunciado.split('\n')[0]}</p><p>{guardado.respuestas[i]===-1?'Marcaste «No lo sé».':'Respuesta incorrecta.'} {p.explicacion}</p></article>)}</div>}
      {!confirmarRepeticion ? <button className="boton" type="button" onClick={()=>setConfirmarRepeticion(true)}>Repetir diagnóstico</button>
      : <div className="diagnostico-confirmar" role="group" aria-label="Confirmar repetición"><p>¿Deseas comenzar nuevamente? El resultado guardado se reemplazará al terminar.</p><button className="boton boton-principal" type="button" onClick={comenzar}>Sí, repetir</button><button className="boton" type="button" onClick={()=>setConfirmarRepeticion(false)}>Cancelar</button></div>}
    </div> : <div className="tarjeta diagnostico-tarjeta"><h2>¿Listo para descubrir dónde empezar?</h2><p>Las preguntas avanzan desde variables y ciclos hasta análisis numérico y simulaciones. Puedes guardar y continuar en este navegador cuando quieras.</p><div className="diagnostico-acciones"><button className="boton boton-principal" type="button" onClick={comenzar}>Comenzar diagnóstico →</button><a className="boton" href="#/unidad/unidad-1" onClick={()=>guardarDato(CLAVES.bienvenida,'desde-cero')}>Empezar desde cero</a></div></div>}
  </section>;
}
