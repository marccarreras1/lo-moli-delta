/**
 * Foto de la obra superpuesta sobre el visor 3D (semitransparente), para comparar lo construido con el modelo:
 * se encuadra el 3D a mano hasta que coincida con la foto. No se guarda: es solo para la sesión.
 */
import { create } from 'zustand';

export interface FotoSuperpuesta { src: string; titulo: string }

export const useFotoOverlay = create<{
  foto: FotoSuperpuesta | null;
  opacidad: number;
  visible: boolean;
  abrir: (f: FotoSuperpuesta) => void;
  cerrar: () => void;
  set: (p: Partial<{ opacidad: number; visible: boolean }>) => void;
}>((set) => ({
  foto: null,
  opacidad: 0.5,
  visible: true,
  abrir: (foto) => set({ foto, visible: true }),
  cerrar: () => set({ foto: null }),
  set: (p) => set(p),
}));
