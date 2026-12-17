import AnimacionPython from './AnimacionPython.jsx';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { opcionesMezcladas } from '../lib/opciones.js';
import TextoLegible from './TextoLegible.jsx';
import { leerBorrador, guardarBorrador, borrarBorrador } from '../lib/progresoLocal.js';
import { ejecutarPythonLeccion, detenerPythonLecciones, observarPythonLecciones, prepararPythonLeccion, cargarCSVLeccion } from '../lib/pythonLessonRuntime.js';

// Sólo identificamos los input() con prompts literales utilizados en esta unidad.
// El código que copia el estudiante sigue siendo Python estándar.
function detectarEntradas(codigo) {
  const regex = /\binput\s*\(\s*(?:"([^"]*)"|'([^']*)')?\s*\)/g;
  const halladas = [];
  let match;
  while ((match = regex.exec(codigo))) halladas.push(match[1] ?? match[2] ?? 'Introduce un valor: ');
  return halladas;
}

function PreguntaPrevia({ bloque, onComprobar }) {
  const [respuesta, setRespuesta] = useState('');
  const acierto = Number(respuesta) === bloque.correcta;
  return <div className="prediccion-en-ejemplo">
    <fieldset className="opciones-leccion"><legend>Antes de ejecutar · <TextoLegible texto={bloque.enunciado}/></legend>
      {opcionesMezcladas(bloque).map(({texto,indice:i})=><label className="opcion-leccion" key={i}>
        <input type="radio" name={bloque.id} checked={respuesta===String(i)} onChange={()=>{setRespuesta(String(i));onComprobar?.();}}/><TextoLegible texto={texto}/>
      </label>)}
    </fieldset>
    {respuesta !== '' && <div className={`retroalimentacion ${acierto?'acierto':'reintento'}`} role="status"><strong>{acierto?'¡Correcto!':'Revisa tu razonamiento.'}</strong><p><TextoLegible texto={bloque.explicacion}/></p></div>}
  </div>;
}

export default function EjemploEjecutable({ ejemplo, prediccion }) {
  const esReto = Boolean(ejemplo.reto);
  const archivoRequerido = ejemplo.archivosRequeridos?.[0] || null;
  const [cargandoArchivo, setCargandoArchivo] = useState(false);
  const codigoOriginal = esReto ? '' : ejemplo.codigo;
  const [codigo, setCodigo] = useState(() => { const borrador = leerBorrador(ejemplo.id); return typeof borrador === 'string' ? borrador : codigoOriginal; });
  const [avisoGuardado, setAvisoGuardado] = useState('');
  useEffect(() => {
    // Guardar únicamente cambios del estudiante y después de una pausa al escribir.
    const t = setTimeout(() => {
      if (codigo === codigoOriginal) borrarBorrador(ejemplo.id);
      else if (!guardarBorrador(ejemplo.id, codigo)) setAvisoGuardado('No se pudo guardar el borrador en este navegador.');
    }, 450);
    return () => clearTimeout(t);
  }, [codigo, codigoOriginal, ejemplo.id]);
  function restablecerCodigo() {
    if (!window.confirm(esReto ? '¿Borrar tu solución? Esta acción no se puede deshacer.' : '¿Restablecer el código original? Se perderán tus cambios.')) return;
    borrarBorrador(ejemplo.id); setCodigo(codigoOriginal); setAvisoGuardado('Código restablecido.');
    setResultado(null); setError(''); setConsola(null); setCopiado(false);
  }
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [ejecutando, setEjecutando] = useState(false);
  const [prediccionComprobada, setPrediccionComprobada] = useState(false);
  const [pistasVisibles, setPistasVisibles] = useState(0);
  const [consola, setConsola] = useState(null);
  const [valorEntrada, setValorEntrada] = useState('');
  const entradaRef = useRef(null);
  const editorRef = useRef(null);

  const [preparacion, setPreparacion] = useState(null);
  const [inicioSolicitado, setInicioSolicitado] = useState(false);
  const [ejecutarPendiente, setEjecutarPendiente] = useState(false);
  const [errorPreparacion, setErrorPreparacion] = useState('');
  const [entorno, setEntorno] = useState({ status: 'Python disponible al ejecutar', busy: false, ready: false, uploadedFiles: [] });
  const archivoCargado = Boolean(archivoRequerido && entorno.uploadedFiles?.includes(archivoRequerido.nombre));
  const bibliotecaEnCarga = /\bmatplotlib\b|\bpylab\b/i.test(codigo) ? 'Matplotlib' : /\bscipy\b/i.test(codigo) ? 'SciPy' : /\bsympy\b/i.test(codigo) ? 'SymPy' : /\bpandas\b/i.test(codigo) ? 'Pandas' : /\bnumpy\b|\bnp\./i.test(codigo) ? 'NumPy' : 'Python';
  useEffect(() => observarPythonLecciones(estado => {
    setEntorno(estado);
    if (!estado.ready) setPreparacion(null);
  }), []);
  // No reiniciar preparación por cada pulsación: sólo cuando cambian las bibliotecas.
  // Pyodide se inicia al solicitar la primera ejecución, no al abrir la lección.
  const dependencias = [...new Set((codigo.match(/\b(?:numpy|matplotlib|scipy|sympy|pandas)\b/g) || []))].sort().join(',');
  const tieneCodigo = Boolean(codigo.trim());
  const preparado = entorno.ready && preparacion === dependencias;
  useEffect(() => {
    if (!entorno.ready || !tieneCodigo) return;
    let activo = true;
    const fuente = dependencias.split(',').filter(Boolean).map(lib => `import ${lib}`).join('\n') || 'pass';
    prepararPythonLeccion(fuente).then(() => { if (activo) { setPreparacion(dependencias); setErrorPreparacion(''); } })
      .catch(err => { if (activo) setErrorPreparacion(String(err.message || err)); });
    return () => { activo = false; };
  }, [dependencias, entorno.ready, tieneCodigo]);
  function prepararAlPedirEjecucion() {
    setInicioSolicitado(true);
    if (!entorno.ready) {
      // El worker se crea sólo tras interacción explícita del estudiante.
      prepararPythonLeccion('pass').catch(err => setErrorPreparacion(String(err.message || err)));
    }
  }
  function insertarSimbolo(simbolo) {
    const campo = editorRef.current;
    const inicio = campo?.selectionStart ?? codigo.length;
    const fin = campo?.selectionEnd ?? codigo.length;
    const nuevo = codigo.slice(0,inicio) + simbolo + codigo.slice(fin);
    setCodigo(nuevo); setResultado(null); setConsola(null);
    requestAnimationFrame(()=> {campo?.focus();campo?.setSelectionRange(inicio+simbolo.length,inicio+simbolo.length);});
  }
  function teclaEditor(event) {
    if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault(); insertarSimbolo('    ');
    }
  }
  const indiceEntrada = consola?.indice;
  useEffect(() => { if (indiceEntrada !== undefined) entradaRef.current?.focus(); }, [indiceEntrada]);

  async function cargarArchivo(event) {
    const file = event.target.files?.[0];
    if (!file || !archivoRequerido) return;
    setCargandoArchivo(true); setError('');
    try { await cargarCSVLeccion(file, archivoRequerido); }
    catch (err) { setError(String(err.message || err)); }
    finally { setCargandoArchivo(false); }
  }
  function descargarArchivoGenerado(file) {
    const binary = atob(file.base64);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download=file.name; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(codigo); setCopiado(true); }
    catch { setError('No se pudo copiar automáticamente. Selecciona el código para copiarlo.'); }
  }

  async function ejecutarConEntradas(entradas) {
    setResultado(null); setError(''); setEjecutando(true);
    try { setResultado(await ejecutarPythonLeccion(codigo, entradas)); }
    catch (err) { setError(String(err.message || err)); }
    finally { setEjecutando(false); }
  }

  function empezar() {
    prepararAlPedirEjecucion();
    if (!entorno.ready || !preparado) { setEjecutarPendiente(true); return; }
    setEjecutarPendiente(false);
    if (archivoRequerido && !archivoCargado) { setError(`Carga primero ${archivoRequerido.nombre}.`); return; }
    const prompts = detectarEntradas(codigo);
    setError(''); setResultado(null);
    if (prompts.length) { setConsola({ prompts, indice: 0, valores: [], historial: [] }); setValorEntrada(''); }
    else ejecutarConEntradas([]);
  }

  const ejecutarSolicitud = useEffectEvent(() => empezar());
  useEffect(() => {
    if (!ejecutarPendiente || !entorno.ready || !preparado || entorno.busy) return;
    // Diferir la ejecución hasta que termine el ciclo de preparación.
    const tarea = setTimeout(() => ejecutarSolicitud(), 0);
    return () => clearTimeout(tarea);
  }, [ejecutarPendiente, entorno.ready, preparado, entorno.busy]);

  function enviarEntrada(event) {
    event.preventDefault();
    if (!consola) return;
    const valor = valorEntrada;
    const valores = [...consola.valores, valor];
    const historial = [...consola.historial, { prompt: consola.prompts[consola.indice], valor }];
    setValorEntrada('');
    if (consola.indice+1 < consola.prompts.length) setConsola({ ...consola, indice: consola.indice+1, valores, historial });
    else { setConsola(null); ejecutarConEntradas(valores); }
  }

  const explicacionesError = {
    NameError: 'Se utilizó un nombre que Python no reconoce. Revisa si declaraste la variable y si está bien escrita.',
    SyntaxError: 'Hay un problema de sintaxis. Revisa paréntesis, comillas y los dos puntos al final de las estructuras.',
    IndentationError: 'La sangría no sigue la estructura del programa. Revisa los espacios al inicio de la línea.',
    TypeError: 'La operación recibió un tipo de dato incompatible. Revisa los valores y sus conversiones.',
    ValueError: 'Un valor no tiene el formato o el contenido que la operación necesita.',
    ZeroDivisionError: 'El programa intentó dividir entre cero.',
  };
  const claseError = resultado?.error?.match(/\b(NameError|SyntaxError|IndentationError|TypeError|ValueError|ZeroDivisionError)\b/)?.[1];
  const pistas = ejemplo.pistas || [];
  return <section className={`ejemplo-ejecutable ${esReto?'ejemplo-reto':''}`} aria-label={`${esReto?'Reto':'Ejemplo'}: ${ejemplo.titulo}`}>
    <div className="ejemplo-ejecutable-titulo">
      <div><span className="ejemplo-etiqueta">{esReto?'PRÁCTICA · ':''}{ejemplo.etiquetas?.programacion?.join(' · ') || 'PYTHON'}</span><h3>{ejemplo.titulo}</h3></div>
      <span className="ejemplo-lenguaje">Python</span>
    </div>
    {esReto && <>
      <p className="reto-instruccion"><TextoLegible texto={ejemplo.consigna || 'Escribe una solución a la actividad utilizando las instrucciones que aprendiste.'}/></p>
      <p className="reto-aclaracion">El editor comienza vacío para que escribas tu propia solución. Puedes ejecutar tu código todas las veces que necesites.</p>
      <div className="reto-pistas">
        {pistas.map((pista,i)=> <div key={i}>
          {pistasVisibles > i ? <p><strong>Pista {i+1}:</strong> <TextoLegible texto={pista}/></p> : i===pistasVisibles ? <button type="button" className="boton" onClick={()=>setPistasVisibles(i+1)}>Pista {i+1}</button> : null}
        </div>)}
      </div>
    </>}
    <label className="ejemplo-label" htmlFor={`codigo-${ejemplo.id}`}>{esReto?'Escribe tu solución en Python':'Código editable'}</label>
    <textarea ref={editorRef} className="ejemplo-editor" autoCapitalize="off" autoCorrect="off" autoComplete="off" onKeyDown={teclaEditor} id={`codigo-${ejemplo.id}`} spellCheck="false" value={codigo}
      onChange={e => {setCodigo(e.target.value);setCopiado(false);setConsola(null);setResultado(null);}} rows={esReto?8:Math.min(19,Math.max(5,codigo.split('\n').length+1))}
      placeholder={esReto?'Escribe tu código aquí…':undefined}/>
    <div className="editor-simbolos" role="group" aria-label="Insertar símbolos en el código">{['    ','(',')','[',']',':','"',"'",'#','_','*','**','^'].map((simbolo,i)=><button type="button" key={i} title={simbolo==='    '?'Insertar 4 espacios':`Insertar ${simbolo}`} onClick={()=>insertarSimbolo(simbolo)}>{simbolo==='    '?'⇥':simbolo}</button>)}</div>
    <p className="editor-ayuda">Tab inserta cuatro espacios de sangría. Para salir del editor usa Mayús + Tab.</p>
    <div className="codephy-completada"><button className="boton codephy-restablecer" type="button" onClick={restablecerCodigo}>{esReto ? "Borrar mi solución" : "Restablecer código"}</button><span className="diagnostico-ayuda">Tus cambios se guardan en este navegador.</span></div>
    {avisoGuardado && <p className="diagnostico-ayuda" role="status">{avisoGuardado}</p>}
    {prediccion && !esReto && <PreguntaPrevia bloque={prediccion} onComprobar={()=>setPrediccionComprobada(true)}/>}
    {archivoRequerido && <div className="leccion-archivo">
      <strong>Datos para esta actividad</strong>
      <p>Descarga <code>{archivoRequerido.nombre}</code> y cárgalo en CodePhy. Basta hacerlo una vez: podrás reutilizarlo en otras actividades mientras permanezca activo el entorno Python. Si usas otro entorno, coloca el archivo en su directorio de trabajo (en Google Colab puedes subirlo desde el panel de archivos).</p>
      <a className="boton" href={`${import.meta.env.BASE_URL}datos/${archivoRequerido.nombre}`} download={archivoRequerido.nombre}>↓ Descargar {archivoRequerido.nombre}</a>
      <label className="leccion-archivo-cargar">Cargar archivo en CodePhy <input type="file" accept=".csv,text/csv" onChange={cargarArchivo}/></label>
      <p role="status">{cargandoArchivo ? 'Validando CSV…' : archivoCargado ? 'Archivo cargado y disponible para las actividades que lo requieran.' : 'Debes cargar el archivo para habilitar la ejecución.'}</p>
    </div>}
    <div className="ejemplo-acciones">
      <button className="boton" type="button" disabled={!codigo.trim()} onClick={copiar}><svg className="icono-copiar" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M8 3H17V6H20V20H8V3Z"/><path d="M4 7H6V22H17"/><path d="M17 3V6H20"/></svg> {copiado?'Copiado':'Copiar'}</button>
      <button className="boton boton-principal" type="button" disabled={!codigo.trim() || ejecutando || entorno.busy || Boolean(consola) || (prediccion && !prediccionComprobada) || (archivoRequerido && !archivoCargado)} onClick={empezar}>{ejecutando ? 'Ejecutando…' : !codigo.trim() ? '▶ Ejecutar' : inicioSolicitado && (!entorno.ready || !preparado) ? '◌ Cargando' : '▶ Ejecutar'}</button>
      {ejecutando && <button type="button" className="boton" onClick={()=>{ if(window.confirm('Detener reiniciará Python y se perderán los CSV cargados en esta sesión. ¿Continuar?')) detenerPythonLecciones(); }}>■ Detener</button>}
      {inicioSolicitado && codigo.trim() && (!entorno.ready || !preparado) && !errorPreparacion && <span className="ejemplo-estado" role="status">{!entorno.ready ? 'Iniciando el intérprete Python…' : `Preparando ${bibliotecaEnCarga}…`} La primera carga puede tardar; necesitas conexión a Internet.</span>}
      {errorPreparacion && <span className="ejemplo-estado" role="alert">No se pudo preparar Python: {errorPreparacion}. Comprueba tu conexión y vuelve a cargar la página.</span>}
    </div>
    {prediccion && !prediccionComprobada && <p className="ejemplo-indicacion">Selecciona una respuesta para habilitar «Ejecutar».</p>}
    {consola && <div className="terminal-input" aria-label="Consola de entrada">
      <strong>Consola de Python · Entrada {consola.indice+1} de {consola.prompts.length}</strong>
      {consola.historial.map((entrada,i)=><div className="terminal-historial" key={i}>{entrada.prompt} {entrada.valor}</div>)}
      <form onSubmit={enviarEntrada} className="terminal-fila">
        <label htmlFor={`input-${ejemplo.id}`}>{consola.prompts[consola.indice]}</label>
        <input ref={entradaRef} id={`input-${ejemplo.id}`} value={valorEntrada} autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={e=>setValorEntrada(e.target.value)} autoComplete="off" aria-label={consola.prompts[consola.indice] || 'Valor de entrada'}/>
        <button type="submit" className="boton boton-principal">Enter ↵</button>
      </form>
      <button type="button" className="boton boton-cancelar" onClick={()=>setConsola(null)}>Cancelar ejecución</button>
    </div>}
    {error && <pre className="ejemplo-error" role="alert">{error}</pre>}
    {resultado && <div className="ejemplo-salida" aria-live="polite"><strong>Salida de Python</strong>
      {resultado.stdout && <pre>{resultado.stdout}</pre>}
      {resultado.error && <div className="salida-error-detalle">{claseError && <p className="ejemplo-error-ayuda">{explicacionesError[claseError]}</p>}<pre className="ejemplo-error">{resultado.error}</pre>
        {resultado.errorDetail && <details><summary>Ver detalles técnicos</summary><pre className="ejemplo-error">{resultado.errorDetail}</pre></details>}</div>}
      {!resultado.stdout && !resultado.error && !resultado.plots?.length && !resultado.charts?.length && !resultado.frames?.length && !resultado.files?.length && <p>El programa terminó sin mostrar texto.</p>}
      {(resultado.files||[]).map((file,i)=><button key={i} type="button" className="boton" onClick={()=>descargarArchivoGenerado(file)}>↓ Descargar {file.name}</button>)}
      {!!resultado.frames?.length && <AnimacionPython frames={resultado.frames} />}
      {(resultado.plots||[]).map((grafica,i)=><img key={i} src={`data:image/png;base64,${grafica}`} alt={`Gráfica generada por Python ${i+1}`}/>)}
    </div>}
    {esReto ? <details className="reto-respuesta"><summary>Respuesta de referencia</summary>
      <p>Una posible solución para comparar con la tuya. No se realiza una corrección automática del programa.</p>
      <pre>{ejemplo.codigo}</pre>
      {ejemplo.resultado?.contenido && <><strong>Salida esperada con estos datos:</strong><pre>{ejemplo.resultado.contenido}</pre></>}
    </details> : ejemplo.resultado?.nota && <p className="ejemplo-ayuda">{ejemplo.resultado.nota}</p>}
  </section>;
}
