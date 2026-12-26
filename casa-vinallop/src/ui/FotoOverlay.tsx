/** Foto superpuesta sobre el visor 3D con su transparencia regulable (ver state/fotoOverlay). */
import { useFotoOverlay } from '../state/fotoOverlay';
import { Icon } from './icons';

export function FotoOverlay({ bottom }: { bottom: number }) {
  const { foto, opacidad, visible, set, cerrar } = useFotoOverlay();
  if (!foto) return null;
  return (
    <>
      {visible && <img className="foto-overlay" src={foto.src} alt="" aria-hidden style={{ opacity: opacidad }} />}
      <div className="plan-tool-card foto-overlay-card" style={{ bottom }} role="group" aria-label="Comparar con una foto de la obra" data-testid="foto-overlay">
        <span className="foto-overlay-t"><strong>Comparar con la foto</strong> · {foto.titulo}</span>
        <span className="hint">Gira y acerca el modelo hasta que coincida con la foto.</span>
        <label className="foto-overlay-r">
          <span>Foto</span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={opacidad} onChange={(e) => set({ opacidad: Number(e.target.value), visible: true })} aria-label="Transparencia de la foto" />
          <span>Modelo</span>
        </label>
        <div className="sp-actions">
          <button type="button" className="btn" onClick={() => set({ visible: !visible })} data-action="foto-overlay-toggle">{visible ? 'Ocultar la foto' : 'Mostrar la foto'}</button>
          <button type="button" className="btn" onClick={cerrar} data-action="foto-overlay-cerrar"><Icon name="close" size={16} /> Cerrar</button>
        </div>
      </div>
    </>
  );
}
