import { useEffect, useState } from 'react';

export default function AnimacionPython({ frames }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fps, setFps] = useState(5);
  const [framesAnteriores, setFramesAnteriores] = useState(frames);
  if (frames !== framesAnteriores) {
    setFramesAnteriores(frames);
    setFrame(0);
    setPlaying(false);
  }
  useEffect(() => {
    if (!playing || !frames.length) return undefined;
    const timer = setInterval(() => setFrame(v => (v + 1) % frames.length), 1000 / fps);
    return () => clearInterval(timer);
  }, [playing, fps, frames]);
  return <div className="laboratorio-animacion">
    <h3>Animación generada por Python</h3>
    <img src={`data:image/png;base64,${frames[frame]}`} alt={`Fotograma ${frame + 1} de ${frames.length}`} />
    <div className="laboratorio-controles">
      <button type="button" className="boton" onClick={() => setPlaying(v => !v)}>{playing ? 'Ⅱ Pausar' : '▶ Reproducir'}</button>
      <label>Fotograma {frame + 1}/{frames.length}<input type="range" min="0" max={frames.length - 1} value={frame} onChange={e => { setPlaying(false); setFrame(Number(e.target.value)); }} /></label>
      <label>Velocidad <select value={fps} onChange={e => setFps(Number(e.target.value))}><option value="2">2 fps</option><option value="5">5 fps</option><option value="10">10 fps</option></select></label>
    </div>
  </div>;
}
