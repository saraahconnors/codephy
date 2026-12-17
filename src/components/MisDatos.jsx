import { useEffect, useState } from 'react';
import { borrarDatosLocales, resumenDatosLocales } from '../lib/progresoLocal.js';
import './diagnostico.css';

export default function MisDatos() {
  const [resumen, setResumen] = useState(resumenDatosLocales);
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    const actualizar = () => setResumen(resumenDatosLocales());
    window.addEventListener('storage', actualizar);
    window.addEventListener('codephy:progreso', actualizar);
    return () => {
      window.removeEventListener('storage', actualizar);
      window.removeEventListener('codephy:progreso', actualizar);
    };
  }, []);
  function borrar(tipo, descripcion) {
    if (!window.confirm(`¿Eliminar ${descripcion}? Esta acción no se puede deshacer.`)) return;
    if (!borrarDatosLocales(tipo)) {
      setAviso('No fue posible borrar los datos. Comprueba los permisos de almacenamiento del navegador.');
      return;
    }
    // Recargar evita que un editor todavía abierto vuelva a guardar un borrador eliminado.
    window.location.reload();
  }
  return <section className="pagina mis-datos">
    <p className="etiqueta">PRIVACIDAD Y PREFERENCIAS</p>
    <h1>Mis datos en CodePhy</h1>
    <p>CodePhy guarda tu diagnóstico, progreso y borradores <strong>en este navegador</strong> mediante almacenamiento local. No hace falta crear una cuenta. No se sincronizan con otros dispositivos y se pueden perder si borras los datos del navegador.</p>
    <div className="tarjeta mis-datos-panel">
      <h2>Información almacenada</h2>
      {!resumen.disponible ? <p role="alert">El navegador no permite consultar el almacenamiento local.</p> : <ul>
        <li>Diagnóstico: <strong>{resumen.diagnostico ? 'Guardado' : 'Sin guardar'}</strong></li>
        <li>Diagnóstico sin terminar: <strong>{resumen.diagnosticoBorrador ? 'Guardado' : 'Sin guardar'}</strong></li>
        <li>Lecciones marcadas como terminadas: <strong>{resumen.completadas}</strong></li>
        <li>Última lección: <strong>{resumen.ultima ? 'Guardada' : 'Sin guardar'}</strong></li>
        <li>Borradores de código: <strong>{resumen.borradores}</strong></li>
        <li>Preferencia de inicio (diagnóstico o desde cero): <strong>{resumen.bienvenida || resumen.invitacion ? 'Guardada' : 'Sin guardar'}</strong></li>
      </ul>}
      <p className="diagnostico-ayuda">Tu código se ejecuta en este navegador; CodePhy utiliza bibliotecas descargadas desde jsDelivr y fuentes de Google. Las entradas de consola y los CSV cargados no se guardan en el almacenamiento local.</p>
      <p className="diagnostico-ayuda">Espacio aproximado: {(resumen.bytesAproximados/1024).toFixed(1)} KB.</p>
    </div>
    <div className="tarjeta mis-datos-panel">
      <h2>Eliminar información</h2>
      <p>Elige exactamente qué deseas borrar. No se modificarán archivos del proyecto ni el almacenamiento de otros sitios.</p>
      <div className="diagnostico-acciones">
        <button className="boton" type="button" disabled={!resumen.borradores} onClick={() => borrar('borradores', 'todos tus borradores de código')}>Borrar borradores</button>
        <button className="boton" type="button" disabled={!resumen.completadas && !resumen.ultima && !resumen.bienvenida && !resumen.invitacion} onClick={() => borrar('progreso', 'tu progreso, última lección y elección inicial')}>Borrar progreso</button>
        <button className="boton" type="button" disabled={!resumen.diagnostico && !resumen.diagnosticoBorrador} onClick={() => borrar('diagnostico', 'el resultado del diagnóstico')}>Borrar diagnóstico</button>
        <button className="boton boton-peligro" type="button" onClick={() => borrar('todos', 'todos los datos locales de CodePhy')}>Borrar todo</button>
      </div>
      {aviso && <p role="alert">{aviso}</p>}
    </div>
    <p><a href="#/">← Volver al inicio</a></p>
  </section>;
}
